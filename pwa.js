'use strict';
(() => {
  const banner = document.querySelector('#pwa-install-banner');
  if (!banner) return;
  const installButton = document.querySelector('#pwa-install-action');
  const closeButton = document.querySelector('#pwa-install-close');
  const installHelp = document.querySelector('#pwa-install-help');
  const DISMISSED_KEY = 'fruit-pop-install-banner-dismissed';
  let installPrompt = null;
  let isInstalled = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function wasDismissed(){
    try { return sessionStorage.getItem(DISMISSED_KEY) === 'yes'; }
    catch { return false; }
  }
  function showBanner(){
    if (!isInstalled && !wasDismissed()) banner.hidden = false;
  }
  function hideBanner(dismiss = false){
    banner.hidden = true;
    if (dismiss) {
      try { sessionStorage.setItem(DISMISSED_KEY, 'yes'); }
      catch {}
    }
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    installHelp.hidden = true;
    window.setTimeout(showBanner, 900);
  });
  if (isAppleMobile && !isInstalled) window.setTimeout(showBanner, 1400);

  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    installPrompt = null;
    hideBanner();
  });
  installButton?.addEventListener('click', async () => {
    if (!installPrompt) {
      if (isAppleMobile) installHelp.hidden = false;
      return;
    }
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    await prompt.userChoice;
    hideBanner();
  });
  closeButton?.addEventListener('click', () => hideBanner(true));

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname.endsWith('.localhost'))) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(error => console.warn('PWA 오프라인 저장을 시작하지 못했습니다.', error)));
  }
})();
