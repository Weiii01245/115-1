(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const forcePlay = new URLSearchParams(location.search).get('intro') === '1';
  try {
    if (!forcePlay && sessionStorage.getItem('wx-intro-seen')) return;
    sessionStorage.setItem('wx-intro-seen', '1');
  } catch {
    // The intro can still play when the browser blocks storage.
  }

  const intro = document.createElement('div');
  intro.className = 'wx-opening';
  intro.setAttribute('aria-hidden', 'true');

  const logo = new Image();
  logo.className = 'wx-opening-logo';
  logo.alt = '';
  logo.src = 'assets/logo.png';
  intro.append(logo);

  const handlers = new AbortController();
  const options = { capture: true, signal: handlers.signal };
  const landing = document.querySelector('#wx-landing');
  landing.inert = true;
  const finish = () => {
    handlers.abort();
    intro.remove();
    landing.inert = false;
  };
  const skip = event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    finish();
  };
  window.addEventListener('click', skip, options);
  window.addEventListener('keydown', skip, options);
  intro.addEventListener('animationend', event => {
    if (event.target === intro) finish();
  });
  document.body.append(intro);
})();
