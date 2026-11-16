(() => {
  const landing = document.querySelector('#wx-landing');
  const desktop = landing.querySelector('[data-window="2"]');
  const mobile = landing.querySelector('#wx-deck-mobile');
  const svgNS = desktop.namespaceURI;
  let transition;

  async function openDeck(source) {
    if (transition) return;

    const isDesktop = source === desktop;
    const frame = source.querySelector(isDesktop ? '.wx-hit' : 'rect:nth-child(2)');
    const rect = frame.getBoundingClientRect();
    const viewport = document.documentElement;
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const scale = Math.max(width / rect.width, height / rect.height) * (isDesktop ? 1.025 : 1);
    const dx = width / 2 - (rect.left + rect.width / 2);
    const dy = height / 2 - (rect.top + rect.height / 2);
    const zoom = document.createElementNS(svgNS, 'svg');
    zoom.setAttribute('viewBox', isDesktop ? '1100 68 400 396' : '68 78 624 494');
    zoom.setAttribute('aria-hidden', 'true');
    zoom.classList.add('wx-deck-zoom');
    Object.assign(zoom.style, {
      left: rect.left + 'px',
      top: rect.top + 'px',
      width: rect.width + 'px',
      height: rect.height + 'px'
    });

    const artwork = source.cloneNode(true);
    artwork.removeAttribute('transform');
    artwork.removeAttribute('id');
    artwork.removeAttribute('tabindex');
    if (isDesktop) {
      const scene = document.createElementNS(svgNS, 'use');
      scene.setAttribute('href', '#wx-landing-scene');
      scene.setAttribute('x', '480');
      zoom.append(scene, artwork);
    } else {
      zoom.append(...artwork.children);
    }

    const backdrop = document.createElement('div');
    backdrop.className = 'wx-deck-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.append(backdrop, zoom);
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500;
    const timing = { duration, easing: 'ease-in', fill: 'forwards' };
    const animations = [
      zoom.animate([{ transform: 'none' }, { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + scale + ')' }], timing),
      backdrop.animate([{ backgroundColor: 'transparent' }, { backgroundColor: '#000' }], timing),
      landing.animate([{ opacity: 1 }, { opacity: 0 }], timing)
    ];
    transition = { backdrop, zoom, animations };
    await animations[0].finished;
    location.assign('clearcue-deck.html');
  }

  landing.addEventListener('click', event => {
    const source = event.target.closest('[data-window="2"], #wx-deck-mobile');
    if (!source && !transition) return;
    if (source === mobile && !transition) {
      const rect = mobile.querySelector('rect:nth-child(2)').getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (source) openDeck(source);
  }, true);

  landing.addEventListener('keydown', event => {
    const source = event.target.closest('[data-window="2"], #wx-deck-mobile');
    if (event.key !== 'Enter' || !source) return;
    event.preventDefault();
    event.stopPropagation();
    openDeck(source);
  }, true);

  addEventListener('pageshow', () => {
    if (!transition) return;
    transition.animations.forEach(animation => animation.cancel());
    transition.backdrop.remove();
    transition.zoom.remove();
    transition = undefined;
  });
})();
