/* 香港交通網站版：service worker 註冊、加到主畫面提示、離線提示 */
(function () {
  'use strict';
  // offline banner
  const off = document.getElementById('offline-banner');
  const syncOff = () => { if (off) off.classList.toggle('hidden', navigator.onLine); };
  window.addEventListener('online', syncOff);
  window.addEventListener('offline', syncOff);
  syncOff();

  // service worker + update prompt
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(reg => {
      const showUpdate = worker => {
        const bar = document.getElementById('update-banner');
        if (!bar || !worker) return;
        bar.classList.remove('hidden');
        document.getElementById('btn-update-now').onclick = () => {
          worker.postMessage('SKIP_WAITING');
        };
      };
      if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller)
            showUpdate(w);
        });
      });
      setInterval(() => reg.update().catch(() => {}), 3600000);
    }).catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!reloaded) { reloaded = true; location.reload(); }
    });
  }

  // add-to-home-screen guidance (dismissible, shown once per 30 days)
  const KEY = 'installBannerDismissedAt';
  const dismissed = Number(localStorage.getItem(KEY) || 0);
  const standalone = (window.matchMedia &&
    window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
  const bar = document.getElementById('install-banner');
  if (!bar || standalone || Date.now() - dismissed < 30 * 86400000) return;
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua);
  let deferred = null;
  const show = html => {
    bar.innerHTML = html +
      '<button class="dismiss" aria-label="唔使喇">✕</button>';
    bar.classList.remove('hidden');
    bar.querySelector('.dismiss').onclick = () => {
      localStorage.setItem(KEY, String(Date.now()));
      bar.classList.add('hidden');
    };
  };
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    show('📲 加「香港交通」去主畫面，開出嚟同 app 一樣，仲可以離線開。' +
      '<button class="btn small primary" id="btn-install">加到主畫面</button>');
    document.getElementById('btn-install').onclick = async () => {
      bar.classList.add('hidden');
      localStorage.setItem(KEY, String(Date.now()));
      if (deferred) { deferred.prompt(); deferred = null; }
    };
  });
  if (isIOS) {
    setTimeout(() => show('📲 iPhone 加去主畫面：㩒 Safari 下面「分享」掣 →' +
      '「加入主畫面」，桌面就會有「香港交通」圖示，開出嚟同 app 一樣。'), 2500);
  }
})();
