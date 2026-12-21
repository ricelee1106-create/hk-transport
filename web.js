/* 香港交通網站版：service worker 註冊、加到主畫面提示、離線提示 */
(function () {
  'use strict';
  // offline banner
  const off = document.getElementById('offline-banner');
  const syncOff = () => { if (off) off.classList.toggle('hidden', navigator.onLine); };
  window.addEventListener('online', syncOff);
  window.addEventListener('offline', syncOff);
  syncOff();

  // service worker + AUTOMATIC update (v2.7): 米 missed the old
  // 「有新版本・即刻更新」 banner and didn't know to tap it, so a new
  // version now applies itself: wait until the page is visible and
  // the user is not typing / reading route detail, then
  // skipWaiting + reload exactly once. After the reload a brief
  // 「已自動更新到新版本」 toast confirms it. No tap needed, ever.
  const updateBar = document.getElementById('update-banner');
  const showBar = text => {
    if (!updateBar) return;
    updateBar.textContent = text;
    updateBar.classList.remove('hidden');
  };
  try {
    if (sessionStorage.getItem('hkJustAutoUpdated')) {
      sessionStorage.removeItem('hkJustAutoUpdated');
      showBar('✅ 已自動更新到新版本，唔使㩒任何掣，照用就得。');
      setTimeout(() => updateBar && updateBar.classList.add('hidden'), 6000);
    }
  } catch (e) { /* private mode: skip toast */ }
  if ('serviceWorker' in navigator) {
    let applying = false, reloaded = false;
    const reloadOnce = () => {
      if (reloaded) return;
      // Loop guard: never auto-reload twice within 30 seconds.
      try {
        const last = Number(sessionStorage.getItem('hkAutoReloadAt') || 0);
        if (Date.now() - last < 30000) return;
        sessionStorage.setItem('hkAutoReloadAt', String(Date.now()));
        sessionStorage.setItem('hkJustAutoUpdated', '1');
      } catch (e) { /* still reload once via flag above */ }
      reloaded = true;
      location.reload();
    };
    const userBusy = () => {
      if (document.visibilityState === 'hidden') return true;
      const a = document.activeElement;
      if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' ||
                a.tagName === 'SELECT')) return true;
      const detail = document.getElementById('route-detail');
      if (detail && !detail.classList.contains('hidden')) return true;
      return false;
    };
    const applyUpdate = worker => {
      if (!worker || applying) return;
      applying = true;
      showBar('🆕 有新版本，自動更新緊…唔使㩒任何掣');
      let waited = 0;
      const tick = () => {
        if (!userBusy() || waited >= 600000) {
          worker.postMessage('SKIP_WAITING');
          // Fallback if controllerchange never fires.
          setTimeout(reloadOnce, 4000);
          return;
        }
        waited += 1000;
        setTimeout(tick, 1000);
      };
      tick();
    };
    navigator.serviceWorker.register('sw.js').then(reg => {
      if (reg.waiting && navigator.serviceWorker.controller)
        applyUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller)
            applyUpdate(w);
        });
      });
      const check = () => reg.update().catch(() => {});
      check();
      setInterval(check, 900000); // every 15 min while page stays open
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (applying) reloadOnce();
    });
  }

  // Android APK download card: iOS sees add-to-home guidance instead
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua);
  const isAndroid = /Android/.test(ua);
  if (isIOS) {
    const dl = document.getElementById('apk-download');
    const note = document.getElementById('apk-ios-note');
    if (dl) dl.classList.add('hidden');
    if (note) note.classList.remove('hidden');
  }
  const standalone = (window.matchMedia &&
    window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  // Android-only app download banner (dismissible, once per 30 days;
  // takes the place of the install banner so the two never stack)
  const apkBar = document.getElementById('apk-banner');
  const apkDismissed = Number(localStorage.getItem('apkBannerDismissedAt') || 0);
  if (isAndroid && apkBar && !standalone &&
      Date.now() - apkDismissed >= 30 * 86400000) {
    apkBar.innerHTML = '📱 Android 用戶：可以下載 App 版，多咗桌面小工具' +
      '同閂頁都響嘅提醒，唔夠 1MB、免費。' +
      '<a class="btn small primary" href="hk-transport.apk" download>' +
      '下載 App 版</a>' +
      '<button class="dismiss" aria-label="唔使喇">✕</button>';
    apkBar.classList.remove('hidden');
    apkBar.querySelector('.dismiss').onclick = () => {
      localStorage.setItem('apkBannerDismissedAt', String(Date.now()));
      apkBar.classList.add('hidden');
    };
    return;
  }

  // add-to-home-screen guidance (dismissible, shown once per 30 days)
  const KEY = 'installBannerDismissedAt';
  const dismissed = Number(localStorage.getItem(KEY) || 0);
  const bar = document.getElementById('install-banner');
  if (!bar || standalone || Date.now() - dismissed < 30 * 86400000) return;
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
