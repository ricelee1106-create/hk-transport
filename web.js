/* 香港交通網站版：service worker 註冊、加到主畫面提示、離線提示 */
(function () {
  'use strict';
  // Android APK download assembled in-browser from base64 text chunks
  // (apk-part-N.txt) so updates can be pushed as UTF-8 text only.
  const APK_PART_COUNT = 3;
  const APK_SHA256 = 'c07bca9f33da02e0e71b912ebd44158941294e821a5af430eafe0e65cd7c9036';
  const APK_WEB_VERSION = '2.11-web.2';
  let apkDownloading = false;
  async function downloadApk(statusEl, btn) {
    if (apkDownloading) return;
    apkDownloading = true;
    const oldText = btn ? btn.textContent : '';
    const say = t => {
      if (statusEl) { statusEl.textContent = t;
        statusEl.classList.remove('hidden'); }
      if (btn) btn.textContent = t;
    };
    try {
      let b64 = '';
      for (let i = 1; i <= APK_PART_COUNT; i++) {
        say('準備緊下載…（' + i + '/' + APK_PART_COUNT + '）');
        const r = await fetch('apk-part-' + i + '.txt?v=' +
          encodeURIComponent(APK_WEB_VERSION), { cache: 'no-store' });
        if (!r.ok) throw new Error('part ' + i + ' HTTP ' + r.status);
        b64 += (await r.text()).replace(/\s+/g, '');
      }
      say('準備緊下載…核對檔案中');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (window.crypto && crypto.subtle && crypto.subtle.digest) {
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const hex = Array.from(new Uint8Array(digest))
          .map(x => x.toString(16).padStart(2, '0')).join('');
        if (hex !== APK_SHA256)
          throw new Error('檔案指紋唔啱，可能未更新完成');
      }
      const blob = new Blob([bytes],
        { type: 'application/vnd.android.package-archive' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'hk-transport.apk';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      say('✅ 已準備好下載，㩒安裝就得。');
      if (btn) setTimeout(() => { btn.textContent = oldText; }, 4000);
    } catch (e) {
      say('⚠️ 下載唔到：' + (e && e.message ? e.message : '網絡問題') +
        '。請檢查網絡，稍後再㩒一次下載掣重試。');
      if (btn) setTimeout(() => { btn.textContent = oldText; }, 4000);
    } finally { apkDownloading = false; }
  }
  const apkBtn = document.getElementById('apk-link');
  if (apkBtn) apkBtn.addEventListener('click', () =>
    downloadApk(document.getElementById('apk-dl-status'), apkBtn));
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
      '<button type="button" class="btn small primary" id="apk-banner-btn">' +
      '下載 App 版</button>' +
      '<button class="dismiss" aria-label="唔使喇">✕</button>';
    apkBar.classList.remove('hidden');
    apkBar.querySelector('.dismiss').onclick = () => {
      localStorage.setItem('apkBannerDismissedAt', String(Date.now()));
      apkBar.classList.add('hidden');
    };
    const bannerBtn = document.getElementById('apk-banner-btn');
    if (bannerBtn) bannerBtn.onclick = () => downloadApk(null, bannerBtn);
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
