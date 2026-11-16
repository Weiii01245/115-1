const desktopWindows = document.querySelector('#wx-interactive-windows');
const firstWindow = desktopWindows.querySelector('[data-window="1"]');
const firstMobilePane = document.querySelector('#wx-mobile-tiles .wx-pane');

for (const container of [firstWindow, firstMobilePane]) {
  const windowArea = container.querySelector('.wx-window') ?? container;
  const dismissHint = () => {
    if (matchMedia('(hover: hover)').matches) {
      container.classList.add('window-hint-dismissed');
    }
  };

  windowArea.addEventListener('wheel', dismissHint, { passive: true });
  windowArea.addEventListener('click', dismissHint, { capture: true });
  windowArea.addEventListener('pointerleave', () => {
    container.classList.remove('window-hint-dismissed');
  });
}

// The homepage script appends a hit area above the SVG link.
const presentationWindow = desktopWindows.querySelector('[data-window="2"]');
presentationWindow.append(presentationWindow.querySelector('.window-hint'));
