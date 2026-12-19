'use strict';

(() => {
  const button = document.getElementById('connect-pot');
  const status = document.getElementById('pot-status');
  const output = document.getElementById('pot-value');
  const reverse = document.getElementById('pot-reverse');
  const minButton = document.getElementById('pot-min');
  const maxButton = document.getElementById('pot-max');
  let port = null;
  let reader = null;
  let readTask = null;
  let disconnectRequested = false;
  let raw = null;
  let minimum = 0;
  let maximum = 1023;
  let lastApplied = null;
  let pending = null;
  let timer = 0;

  function schedule(value) {
    pending = value;
    if (timer) return;
    timer = setTimeout(applyPending, 80);
  }

  function applyPending() {
    timer = 0;
    if (!port || pending === null) return;
    const video = document.getElementById('footage');
    if (video.seeking) {
      schedule(pending);
      return;
    }
    if (window.setDadaochengProgress(pending, 1023)) {
      lastApplied = pending;
      pending = null;
    } else {
      schedule(pending);
    }
  }

  function acceptValue(value, force = false) {
    const firstReading = raw === null;
    raw = value;
    if (firstReading) status.textContent = '已收到旋鈕數值。轉動探索街景，停住即可查看景點。';
    if (Math.abs(maximum - minimum) < 20) {
      status.textContent = '起點與終點太接近，請把旋鈕轉到另一端後重新設定。';
      return;
    }
    let normalized = Math.max(0, Math.min(1, (value - minimum) / (maximum - minimum)));
    if (reverse.checked) normalized = 1 - normalized;
    const mapped = Math.round(normalized * 1023);
    output.textContent = 'A0 ' + value + ' · ' + Math.round(normalized * 100) + '%';
    minButton.disabled = maxButton.disabled = false;
    // A small dead band keeps a stationary knob from interrupting normal playback.
    if (force || lastApplied === null || Math.abs(mapped - lastApplied) >= 3) schedule(mapped);
  }

  async function readValues(connectedPort, activeReader) {
    const decoder = new TextDecoder();
    let buffer = '';
    try {
      while (true) {
        const {value, done} = await activeReader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream: true});
        const lines = buffer.split('\n');
        buffer = lines.pop();
        if (buffer.length > 64) throw new Error('Invalid serial data');
        for (const line of lines) {
          const text = line.trim();
          if (!/^\d{1,4}$/.test(text)) continue;
          const number = Number(text);
          if (number <= 1023) acceptValue(number);
        }
      }
    } catch {
      status.textContent = '讀取中斷。請確認 USB 與接線，再按連接重試。';
    } finally {
      activeReader.releaseLock();
      try { await connectedPort.close(); } catch {}
      if (port === connectedPort) {
        port = reader = readTask = null;
        clearTimeout(timer);
        timer = 0;
        pending = lastApplied = raw = null;
        minButton.disabled = maxButton.disabled = true;
        button.disabled = false;
        button.textContent = '連接 Arduino 旋鈕';
        output.textContent = '尚未連接';
        status.textContent = disconnectRequested ? '已中斷連線，可重新連接。' : '裝置已離線，請重新連接 Arduino。';
      }
    }
  }

  button.addEventListener('click', async () => {
    button.disabled = true;
    if (port) {
      disconnectRequested = true;
      try { await reader.cancel(); } catch {}
      await readTask;
      return;
    }
    let selectedPort = null;
    try {
      selectedPort = await navigator.serial.requestPort();
      await selectedPort.open({baudRate: 115200});
      const selectedReader = selectedPort.readable.getReader();
      port = selectedPort;
      reader = selectedReader;
      disconnectRequested = false;
      button.textContent = '中斷 Arduino 連線';
      status.textContent = '已連接，等待旋鈕數值。若沒有反應，請確認已上傳 Arduino 程式。';
      readTask = readValues(port, reader);
    } catch (error) {
      if (selectedPort?.readable && !port) {
        try { await selectedPort.close(); } catch {}
      }
      status.textContent = error.name === 'NotFoundError'
        ? '尚未選擇裝置，可再按一次連接。'
        : '無法開啟連接埠。請關閉 Arduino IDE 的序列監控視窗，確認 USB 已連接後重試。';
    } finally {
      button.disabled = false;
    }
  });
  minButton.addEventListener('click', () => {
    if (raw === null) return;
    minimum = raw;
    status.textContent = '已設定起點。請轉到另一端，再按「設為終點」。';
    acceptValue(raw, true);
  });
  maxButton.addEventListener('click', () => {
    if (raw === null) return;
    maximum = raw;
    status.textContent = '已設定旋鈕範圍，可以開始展示。';
    acceptValue(raw, true);
  });
  reverse.addEventListener('change', () => { if (raw !== null) acceptValue(raw, true); });
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    if (reader) reader.cancel().catch(() => {});
  });
  if (!('serial' in navigator) || !window.isSecureContext) {
    button.disabled = true;
    status.textContent = '請用電腦版 Chrome 開啟 HTTPS 展示網址，或用 localhost 啟動展示。';
  }
})();
