'use strict';
(() => {
  const dialog = document.querySelector('#install-dialog');
  if (!dialog) return;
  const confirmButton = document.querySelector('#install-confirm');
  const laterButton = document.querySelector('#install-later');
  const message = document.querySelector('#install-message');
  let installPrompt = null;
  let isInstalled = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent) && !isInstalled;

  function showInstallQuestion() {
    if (isInstalled || sessionStorage.getItem('fruit-pop-install-asked') === 'yes') return;
    sessionStorage.setItem('fruit-pop-install-asked', 'yes');
    if (isAppleMobile && !installPrompt) {
      message.textContent = '공유 버튼을 누른 뒤 “홈 화면에 추가”를 선택하면 바탕화면에서 바로 실행할 수 있어요.';
      confirmButton.textContent = '확인';
    }
    if (!dialog.open) dialog.showModal();
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if (confirmButton) confirmButton.textContent = '과일팡 설치하기(바탕화면 바로가기)';
    window.setTimeout(showInstallQuestion, 900);
  });
  if (isAppleMobile) window.setTimeout(showInstallQuestion, 1400);
  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    installPrompt = null;
    if (dialog.open) dialog.close();
  });
  confirmButton?.addEventListener('click', async () => {
    if (!installPrompt) {
      dialog.close();
      return;
    }
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    await prompt.userChoice;
    dialog.close();
  });
  laterButton?.addEventListener('click', () => dialog.close());

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname.endsWith('.localhost'))) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(error => console.warn('PWA 오프라인 저장을 시작하지 못했습니다.', error)));
  }
})();
