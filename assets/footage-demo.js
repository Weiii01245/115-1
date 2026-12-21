'use strict';

(() => {
  // The exported clip starts at 20.2s. Landmark times remain in source seconds.
  const sourceOffset = 20.2;
  const clipDuration = 54.8;
  const stops = [
    {
      id: 'yongle', start: 23.2, end: 30, name: '永樂市場',
      copy: '從布料市場認識大稻埕。看向建築正面，紅色的「永樂布業商場」招牌就在窗外。',
      look: '建築正面紅色的「永樂布業商場」招牌。',
      speech: '永樂市場。看向建築正面，找找紅色的布業商場招牌。'
    },
    {
      id: 'theatre', start: 33.9, end: 40, name: '大稻埕戲苑',
      copy: '目光往上移，找找永樂市場建築上的「大稻埕戲苑」招牌。沿途的文化場館，也藏在熟悉的街景裡。',
      look: '騎樓上方白底黑字的「大稻埕戲苑」招牌。',
      speech: '大稻埕戲苑。抬頭找找騎樓上方，白底黑字的戲苑招牌。'
    },
    {
      id: 'xiahai', start: 62, end: 75, name: '霞海城隍廟',
      copy: '轉向街邊的廟宇。先看屋脊的曲線，再找出「台北霞海城隍廟」廟額，感受廟埕與街區相連的日常。',
      look: '彎曲的屋脊，以及紫紅底、金黃色字的廟額。',
      speech: '霞海城隍廟。先看彎曲的屋脊，再找找金黃色的廟名，感受廟埕與街區相連的日常。'
    }
  ];
  const $ = id => document.getElementById(id);
  const video = $('footage');
  const storageKey = 'clearcue-dadaocheng-saved-v1';
  let ready = false;
  let started = false;
  let activeId = '';
  let guideId = '';
  let phase = '';
  let frameId = 0;
  let saved = [];
  const visited = new Set();
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(value)) saved = value.filter(id => typeof id === 'string');
  } catch {}

  function timeText(seconds, decimal = false) {
    const tenths = Math.round(Math.max(0, seconds) * 10);
    const minutes = String(Math.floor(tenths / 600)).padStart(2, '0');
    const remainder = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
    return minutes + ':' + remainder + (decimal ? '.' + tenths % 10 : '');
  }

  function stopVoice() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  function narrate(stop) {
    stopVoice();
    if (!$('auto-voice').checked || !stop || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(stop.speech);
    utterance.lang = 'zh-TW';
    utterance.rate = 1;
    utterance.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error)) $('status').textContent = '語音暫時無法播放，可閱讀右側介紹。';
    };
    speechSynthesis.speak(utterance);
  }

  function renderSaved() {
    const stop = stops.find(item => item.id === guideId);
    const isSaved = stop && saved.includes(stop.id);
    $('save').disabled = !ready || !stop;
    $('save').textContent = isSaved ? '已收藏 · 點擊取消' : '收藏這個景點';
    $('save').setAttribute('aria-pressed', String(Boolean(isSaved)));
    const count = stops.filter(item => saved.includes(item.id)).length;
    $('saved-count').textContent = count ? '已收藏 ' + count + ' 個實拍景點。' : '收藏保存在這台裝置。';
  }

  function render() {
    const time = Number(video.currentTime) || 0;
    const sourceTime = Math.round((time + sourceOffset) * 1000) / 1000;
    const active = stops.find(stop => sourceTime >= stop.start && sourceTime < stop.end);
    const upcoming = stops.find(stop => sourceTime < stop.start);
    const ending = video.ended || time >= clipDuration - .015;
    const selected = active || upcoming || stops[stops.length - 1];
    const nextPhase = ending ? 'end' : active ? 'passing' : upcoming && upcoming.start - sourceTime <= 3 ? 'upcoming' : 'street';
    const nextId = active?.id || '';
    if (nextId !== activeId) {
      activeId = nextId;
      stopVoice();
      if (active) {
        visited.add(active.id);
        if (!video.paused) narrate(active);
      }
    }
    if (guideId !== selected.id || phase !== nextPhase) {
      guideId = selected.id;
      phase = nextPhase;
      const phaseText = { passing: '正在經過 · 看看窗外', upcoming: '即將經過 · 先看介紹', street: '沿途街景 · 下一景點', end: '旅程完成' }[phase];
      $('guide-phase').textContent = phaseText;
      $('guide-name').textContent = selected.name;
      $('guide-copy').textContent = selected.copy;
      $('look-for').textContent = selected.look;
      $('scene-phase').textContent = phaseText;
      $('scene-name').textContent = selected.name;
      $('scene-caption').dataset.phase = phase;
      $('scene-caption').hidden = !['passing', 'upcoming'].includes(phase);
      $('stop-count').textContent = '已經過 ' + visited.size + ' / 3';
      renderSaved();
    }
    const landmarkProgress = active ? (sourceTime - active.start) / (active.end - active.start) : 0;
    $('scene-caption').style.setProperty('--landmark-progress', String(landmarkProgress));
    $('clock').textContent = timeText(time) + ' / ' + timeText(clipDuration, true);
    $('source-clock').textContent = '原片 ' + timeText(sourceTime, true);
    $('progress').value = String(time);
    $('progress').setAttribute('aria-valuetext', timeText(time, true) + '，' + (active ? active.name : ending ? '旅程完成' : '沿途街景'));
    $('play').textContent = ending ? '重新播放' : video.paused ? '播放導覽' : '暫停';
    $('play').setAttribute('aria-pressed', String(!video.paused));
    $('end-screen').hidden = !ending || !started;
    $('next').disabled = !ready || !upcoming;
    for (const stop of stops) {
      document.querySelector('[data-chapter="' + stop.id + '"]').setAttribute('aria-current', String(stop.id === activeId));
      const row = document.querySelector('[data-stop="' + stop.id + '"]');
      row.setAttribute('aria-current', String(stop.id === activeId));
      row.dataset.visited = String(visited.has(stop.id));
    }
  }

  function pause() {
    video.pause();
    cancelAnimationFrame(frameId);
    stopVoice();
    render();
  }

  function frame() {
    render();
    if (!video.paused && !video.ended) frameId = requestAnimationFrame(frame);
  }

  async function play() {
    if (!ready) return;
    if (video.ended || video.currentTime >= clipDuration - .015) {
      video.currentTime = 0;
      activeId = '';
      visited.clear();
    }
    started = true;
    $('start-screen').hidden = true;
    $('status').textContent = '可點選下方景點，直接跳到對應的實拍畫面。';
    try {
      await video.play();
    } catch {
      $('status').textContent = '播放尚未開始，請再按一次播放導覽。';
      render();
    }
  }

  function seek(seconds) {
    if (!ready || !Number.isFinite(seconds)) return;
    started = true;
    $('start-screen').hidden = true;
    stopVoice();
    activeId = '';
    video.currentTime = Math.max(0, Math.min(clipDuration, seconds));
    render();
  }

  for (const stop of stops) {
    const mark = document.createElement('span');
    mark.style.left = (stop.start - sourceOffset) / clipDuration * 100 + '%';
    mark.style.width = (stop.end - stop.start) / clipDuration * 100 + '%';
    $('segment-marks').append(mark);
    document.querySelector('[data-chapter="' + stop.id + '"]').addEventListener('click', () => {
      seek(stop.start - sourceOffset);
      play();
    });
  }
  $('start').addEventListener('click', play);
  $('play').addEventListener('click', () => video.paused ? play() : pause());
  $('restart').addEventListener('click', play);
  $('next').addEventListener('click', () => {
    const next = stops.find(stop => stop.start > video.currentTime + sourceOffset + .05);
    if (next) { seek(next.start - sourceOffset); play(); }
  });
  $('progress').addEventListener('input', event => seek(Number(event.target.value)));
  window.setDadaochengProgress = (value, maximum = 1023) => {
    const number = Number(value), max = Number(maximum);
    if (!ready || !Number.isFinite(number) || !Number.isFinite(max) || max <= 0) return false;
    pause();
    seek(Math.max(0, Math.min(1, number / max)) * clipDuration);
    return true;
  };
  $('auto-voice').addEventListener('change', () => {
    if (!video.paused) narrate(stops.find(stop => stop.id === activeId));
    else stopVoice();
  });
  if (!('speechSynthesis' in window)) {
    $('auto-voice').disabled = true;
    $('auto-voice').parentElement.title = '此瀏覽器未提供語音合成。';
  }
  $('save').addEventListener('click', () => {
    if (!guideId) return;
    saved = saved.includes(guideId) ? saved.filter(id => id !== guideId) : [...saved, guideId];
    renderSaved();
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      $('status').textContent = '已更新這台裝置的景點收藏。';
    } catch {
      $('status').textContent = '已更新本次頁面的收藏，瀏覽器暫時無法長期儲存。';
    }
  });
  $('fullscreen').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      $('status').textContent = '此瀏覽器未允許全螢幕，可用瀏覽器的全螢幕功能展示。';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    $('fullscreen').textContent = document.fullscreenElement ? '離開全螢幕' : '全螢幕展示';
  });
  $('back').addEventListener('click', event => {
    pause();
    if (window.parent !== window) {
      event.preventDefault();
      window.parent.postMessage({ type: 'clearcue-route-exit' }, location.protocol === 'file:' ? '*' : location.origin);
    }
  });
  window.addEventListener('message', event => {
    if (window.parent === window || event.source !== window.parent || event.origin !== location.origin) return;
    if (event.data?.type === 'clearcue-route-pause') pause();
    if (event.data?.type === 'clearcue-route-progress') {
      const value = Number(event.data.value), maximum = Number(event.data.maximum);
      if (Number.isFinite(value) && Number.isFinite(maximum) && maximum > 0) {
        pause();
        seek(value / maximum * clipDuration);
      }
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  document.addEventListener('keydown', event => {
    if ($('pot-menu').matches(':popover-open')) return;
    if (event.key === 'Escape' && !document.fullscreenElement) { $('back').click(); return; }
    if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest('button,a,input,select,textarea')) return;
    if (event.code === 'Space') {
      event.preventDefault();
      video.paused ? play() : pause();
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      seek(video.currentTime + (event.key === 'ArrowRight' ? 3 : -3));
    }
  });
  video.addEventListener('loadedmetadata', () => {
    if (!Number.isFinite(video.duration) || video.duration < clipDuration - .1) {
      $('status').textContent = '影片長度與展示時間軸不符，請重新載入完整影片。';
      return;
    }
    ready = true;
    $('scene').setAttribute('aria-busy', 'false');
    document.querySelectorAll('#start,#play,#progress,[data-chapter]').forEach(node => { node.disabled = false; });
    $('start').textContent = '開始實拍導覽 →';
    $('status').textContent = '展示約 55 秒。按下播放，景點介紹會跟著實拍畫面出現。';
    render();
    renderSaved();
  });
  video.addEventListener('play', () => {
    cancelAnimationFrame(frameId);
    frame();
    narrate(stops.find(stop => stop.id === activeId));
  });
  video.addEventListener('pause', () => { cancelAnimationFrame(frameId); stopVoice(); render(); });
  video.addEventListener('ended', () => { pause(); $('buffering').hidden = true; $('status').textContent = '導覽播放完成，可重新播放或回看任一景點。'; });
  video.addEventListener('seeked', render);
  video.addEventListener('timeupdate', render);
  video.addEventListener('waiting', () => { $('buffering').hidden = !started || video.paused; });
  video.addEventListener('playing', () => { $('buffering').hidden = true; });
  video.addEventListener('canplay', () => { $('buffering').hidden = true; });
  function showLoadError() {
    ready = false;
    pause();
    $('scene').setAttribute('aria-busy', 'false');
    $('buffering').hidden = true;
    $('start').textContent = '影片暫時無法載入';
    document.querySelectorAll('#start,#play,#next,#progress,[data-chapter]').forEach(node => { node.disabled = true; });
    renderSaved();
    $('status').textContent = '實拍影片無法讀取，請重新整理頁面，或確認 assets/dadaocheng-footage.mp4 已完整下載。';
  }
  video.addEventListener('error', showLoadError);
  video.querySelector('source').addEventListener('error', showLoadError);
  renderSaved();
})();
