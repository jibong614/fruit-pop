'use strict';
(() => {
  const banner = document.querySelector('#pwa-install-banner');
  if (!banner) return;
  const installButton = document.querySelector('#pwa-install-action');
  const externalButton = document.querySelector('#pwa-external-action');
  const menuInstallButton = document.querySelector('#install-game');
  const closeButton = document.querySelector('#pwa-install-close');
  const installHelp = document.querySelector('#pwa-install-help');
  const installMessage = document.querySelector('#pwa-install-message');
  const installHint = document.querySelector('#install-hint');
  const DISMISSED_KEY = 'fruit-pop-install-banner-dismissed';
  const EXTERNAL_ATTEMPT_KEY = 'fruit-pop-kakao-external-attempted';
  const params = new URLSearchParams(location.search);
  const isKakaoInApp = /KAKAOTALK/i.test(navigator.userAgent);
  const isAndroid = /android/i.test(navigator.userAgent);
  let installPrompt = null;
  let isInstalled = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function hideMenuInstall(){
    if (menuInstallButton) menuInstallButton.hidden = true;
    if (installHint) installHint.hidden = true;
  }
  if (isInstalled) hideMenuInstall();

  function wasDismissed(){
    try { return sessionStorage.getItem(DISMISSED_KEY) === 'yes'; }
    catch { return false; }
  }
  function showBanner(force = false){
    if (!isInstalled && (force || !wasDismissed())) banner.hidden = false;
  }
  function hideBanner(dismiss = false){
    banner.hidden = true;
    if (dismiss) {
      try { sessionStorage.setItem(DISMISSED_KEY, 'yes'); }
      catch {}
    }
  }
  function setKakaoInstructions(){
    installMessage.innerHTML = '<span class="pwa-install-icon" aria-hidden="true">🌐</span> 카카오톡에서 열렸어요. 외부 브라우저에서 열어 설치할 수 있어요.';
    installHelp.textContent = isAndroid
      ? '자동으로 열리지 않으면 카카오톡 오른쪽 아래 메뉴에서 ‘다른 브라우저로 열기’를 선택하세요.'
      : '자동으로 열리지 않으면 화면 위 주소 표시줄을 눌러 ‘다른 브라우저로 열기’를 선택하세요.';
    installHelp.hidden = false;
    externalButton.hidden = false;
    installButton.hidden = true;
  }
  function openExternalBrowser(){
    const target = new URL(location.href);
    target.searchParams.set('fruitpop_external', '1');
    const kakaoExternalUrl = `kakaotalk://web/openExternal?url=${encodeURIComponent(target.href)}`;
    showBanner(true);
    try { location.href = kakaoExternalUrl; }
    catch (error) { console.info('카카오톡 외부 브라우저 자동 열기를 사용할 수 없습니다.', error); }
  }
  function setInstallInstructions(){
    if (isAppleMobile) {
      installHelp.textContent = 'Safari의 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 선택하세요.';
    } else if (isAndroid) {
      installHelp.textContent = '브라우저 메뉴(⋮)에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요.';
    } else {
      installHelp.textContent = '브라우저 주소 표시줄의 설치 아이콘 또는 브라우저 메뉴에서 설치할 수 있어요.';
    }
    installHelp.hidden = false;
    showBanner(true);
  }
  async function requestInstall(){
    if (!installPrompt) {
      setInstallInstructions();
      return;
    }
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    await prompt.userChoice;
    hideBanner();
  }

  if (isKakaoInApp && !isInstalled) {
    setKakaoInstructions();
    showBanner(true);
    const alreadyAttempted = params.get('fruitpop_external') === '1'
      || (() => { try { return sessionStorage.getItem(EXTERNAL_ATTEMPT_KEY) === 'yes'; } catch { return false; } })();
    if (!alreadyAttempted) {
      try { sessionStorage.setItem(EXTERNAL_ATTEMPT_KEY, 'yes'); } catch {}
      window.setTimeout(openExternalBrowser, 250);
    }
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if (!isKakaoInApp) {
      installHelp.hidden = true;
      window.setTimeout(() => showBanner(), 900);
    }
  });
  if (isAppleMobile && !isInstalled && !isKakaoInApp) window.setTimeout(() => showBanner(), 1400);

  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    installPrompt = null;
    hideBanner();
    hideMenuInstall();
  });
  installButton?.addEventListener('click', requestInstall);
  externalButton?.addEventListener('click', openExternalBrowser);
  menuInstallButton?.addEventListener('click', () => {
    if (isKakaoInApp) {
      setKakaoInstructions();
      openExternalBrowser();
      return;
    }
    void requestInstall();
  });
  closeButton?.addEventListener('click', () => hideBanner(true));

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname.endsWith('.localhost'))) {
    let hadController = Boolean(navigator.serviceWorker.controller);
    let refreshPending = false;
    let refreshing = false;
    const gameScreen = document.querySelector('#game-screen');
    const refreshWhenSafe = () => {
      if (!refreshPending || refreshing || document.visibilityState === 'hidden') return;
      if (gameScreen && !gameScreen.hidden) return;
      refreshing = true;
      location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) {
        hadController = Boolean(navigator.serviceWorker.controller);
        return;
      }
      refreshPending = true;
      refreshWhenSafe();
    });
    document.addEventListener('visibilitychange', refreshWhenSafe);
    if (gameScreen && 'MutationObserver' in window) {
      new MutationObserver(refreshWhenSafe).observe(gameScreen, {attributes: true, attributeFilter: ['hidden']});
    }
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('./sw.js', {scope: './'});
        await registration.update();
      } catch (error) {
        console.warn('PWA 오프라인 저장을 시작하지 못했습니다.', error);
      }
    });
  }
})();
