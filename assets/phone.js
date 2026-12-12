'use strict';
const form = document.getElementById('join');
const code = document.getElementById('code');
const status = document.getElementById('phone-status');
const messages = document.getElementById('messages');
let session = null, timer = 0, lastItems = '';
async function poll() {
  if (!session) return;
  try {
    const response = await fetch('/api/messages?code=' + session.code, {headers:{'X-Viewer-Token':session.viewer}});
    if (!response.ok) {
      session = null;
      form.hidden = false;
      status.textContent = '連線已失效，請重新輸入配對碼。';
      return;
    }
    const data = await response.json();
    status.textContent = data.items.length ? '已連線・收到 ' + data.items.length + ' 則旅程資訊' : '已連線，等待車窗送來資訊。';
    const serialized = JSON.stringify(data.items);
    if (serialized !== lastItems) {
      lastItems = serialized;
      messages.replaceChildren();
      for (const item of data.items) {
        const card = document.createElement('article');
        card.className = 'phone-notification';
        const title = document.createElement('h2');
        title.textContent = item.title;
        const category = document.createElement('small');
        category.textContent = {info:'景點資訊',food:'美食',photo:'拍照'}[item.topic] || '';
        const content = document.createElement('p');
        content.textContent = item.text;
        const address = document.createElement('p');
        address.textContent = item.address;
        card.append(category,title);
        if (item.image) {
          const image = document.createElement('img');
          image.src = item.image;
          image.alt = item.title;
          card.append(image);
        }
        const map = document.createElement('a');
        map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('台北 ' + item.title + ' ' + item.address);
        map.target = '_blank';
        map.rel = 'noopener';
        map.textContent = '在地圖查看位置 ↗';
        card.append(content,address,map);
        messages.append(card);
      }
    }
  } catch {
    status.textContent = '正在重新連線，請保持手機和展示電腦在同一個網路。';
  } finally {
    if (session) timer = setTimeout(poll, 1500);
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  clearTimeout(timer);
  try {
    const response = await fetch('/api/pair', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code.value.trim()})});
    if (!response.ok) throw Error('Invalid code');
    session = await response.json();
    form.hidden = true;
    lastItems = '';
    poll();
  } catch {
    status.textContent = '配對失敗，請確認代碼與網路後再試。';
  }
});
code.value = (new URLSearchParams(location.search).get('code') || '').toUpperCase();
if (/^[A-F0-9]{6}$/.test(code.value)) form.requestSubmit();
window.addEventListener('pagehide', () => { session = null; clearTimeout(timer); });
