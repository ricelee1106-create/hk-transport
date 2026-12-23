/* © 2026 米等車（RICE LEE）版權所有。官方網站：https://ricelee1106-create.github.io/hk-transport/
   未經授權不得複製、改作、冒充或作商業用途／收費轉售。 */
/* 米等車網站版：service worker 註冊、加到主畫面提示、離線提示 */
(function () {
  'use strict';
  try { console.log('%c© 2026 米等車（RICE LEE）版權所有\n官方網站：https://ricelee1106-create.github.io/hk-transport/\n未經授權不得複製、改作、冒充或作商業用途／收費轉售。', 'color:#047857;font-weight:bold'); } catch (e) {}
  // Android APK download assembled in-browser from base64 text chunks
  // (apk-part-N.txt) so updates can be pushed as UTF-8 text only.
  const APK_PART_COUNT = 5;
  const APK_SHA256 = '9c502331d6eda8029bb2806f3e269e70580151c97216680816dadcfd5283a08c';
  const APK_WEB_VERSION = '2.82-web.1';
  let apkDownloading = false;
  async function downloadApk(statusEl, btn) {
    if (apkDownloading) return;
    apkDownloading = true;
    try {
      if (window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({ path: 'apk-download',
          title: 'Android APK download', event: true });
    } catch (e) {}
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

  // service worker + AUTOMATIC update (v2.16 reliable version).
  // Root causes fixed vs v2.7-v2.15: (1) register() default
  // updateViaCache let GitHub Pages' HTTP cache serve a stale
  // sw.js; (2) updatefound could fire before the listener was
  // attached and reg.installing was never re-checked, so the new
  // worker was missed until some later reload; (3) busy deferral
  // (typing/detail) could wait 10 minutes; (4) one precache file
  // failing killed the whole SW install; (5) cache-first code
  // files masked fresh releases. Now: updateViaCache:'none',
  // watch waiting+installing on every check, deferral capped at
  // 30s, version.txt self-check with manual force button.
  const RUNNING_VERSION = '2.82-web.1';
  const updateBar = document.getElementById('update-banner');
  const showBar = text => {
    if (!updateBar) return;
    updateBar.textContent = text;
    updateBar.classList.remove('hidden');
  };
  const showUpdateBar = serverVersion => {
    if (!updateBar) return;
    updateBar.innerHTML = '🆕 有新版本 v' + serverVersion +
      '，自動更新緊… <button type="button" class="btn small primary" ' +
      'id="btn-force-update">㩒更新</button>';
    updateBar.classList.remove('hidden');
    const b = document.getElementById('btn-force-update');
    if (b) b.onclick = () => forceUpdate(true);
  };
  try {
    if (sessionStorage.getItem('hkJustAutoUpdated')) {
      sessionStorage.removeItem('hkJustAutoUpdated');
      showBar('✅ 已自動更新到新版本，唔使㩒任何掣，照用就得。');
      setTimeout(() => updateBar && updateBar.classList.add('hidden'), 6000);
    }
  } catch (e) { /* private mode: skip toast */ }

  let swReg = null, applying = false, reloaded = false;
  const hadController = ('serviceWorker' in navigator) &&
    !!navigator.serviceWorker.controller;
  const userBusy = () => {
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' ||
              a.tagName === 'SELECT') && a.value) return true;
    const detail = document.getElementById('route-detail');
    if (detail && !detail.classList.contains('hidden')) return true;
    return false;
  };
  // Run fn when idle, but NEVER defer more than capMs.
  const whenIdle = (fn, capMs) => {
    let waited = 0;
    const tick = () => {
      if (!userBusy() || waited >= capMs) { fn(); return; }
      waited += 500;
      setTimeout(tick, 500);
    };
    tick();
  };
  const reloadOnce = () => {
    if (reloaded) return;
    try {
      const last = Number(sessionStorage.getItem('hkAutoReloadAt') || 0);
      if (Date.now() - last < 15000) return; // loop guard
      sessionStorage.setItem('hkAutoReloadAt', String(Date.now()));
      sessionStorage.setItem('hkJustAutoUpdated', '1');
    } catch (e) { /* still reload once via flag */ }
    reloaded = true;
    location.reload();
  };
  const applyWorker = worker => {
    if (!worker || applying) return;
    applying = true;
    showBar('🆕 有新版本，自動更新緊…唔使㩒任何掣');
    whenIdle(() => {
      try { worker.postMessage('SKIP_WAITING'); } catch (e) {}
      setTimeout(reloadOnce, 3000); // fallback if no controllerchange
    }, 30000);
  };
  // Nuclear option: unregister SW + drop our caches + reload.
  // localStorage (favourites/history/theme) is NOT touched.
  async function forceUpdate(manual) {
    showBar('🆕 更新緊…唔使㩒任何掣');
    try {
      if (swReg) {
        await swReg.update().catch(() => {});
        if (swReg.waiting) { applyWorker(swReg.waiting); return; }
      }
    } catch (e) {}
    whenIdle(async () => {
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister().catch(() => {})));
        }
        if (window.caches) {
          const keys = await caches.keys();
          await Promise.all(keys.filter(k => k.startsWith('hk-transport-'))
            .map(k => caches.delete(k)));
        }
      } catch (e) {}
      reloaded = false;
      try { sessionStorage.removeItem('hkAutoReloadAt'); } catch (e) {}
      reloadOnce();
    }, manual ? 0 : 30000);
  }
  const setUpdateStatus = t => {
    const el = document.getElementById('web-update-status');
    if (el) { el.textContent = t; el.classList.remove('hidden'); }
  };
  let checkingVersion = false;
  async function checkVersion(manual) {
    if (checkingVersion || !navigator.onLine) {
      if (manual && !navigator.onLine)
        setUpdateStatus('📴 而家冇網絡，檢查唔到更新，連返網再試。');
      return;
    }
    checkingVersion = true;
    try {
      const r = await fetch('version.txt?r=' + Date.now(),
        { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const server = (await r.text()).trim();
      if (server && server !== RUNNING_VERSION) {
        showUpdateBar(server);
        setUpdateStatus('🆕 有新版本 v' + server + '，更新緊…');
        // Auto-apply once per server version per session; if we
        // already tried and are still old, leave the button only
        // (no reload loop). Manual tap always forces.
        let tried = '';
        try { tried = sessionStorage.getItem('hkUpdateTriedFor') || ''; }
        catch (e) {}
        if (manual || tried !== server) {
          try { sessionStorage.setItem('hkUpdateTriedFor', server); }
          catch (e) {}
          setTimeout(() => forceUpdate(manual), manual ? 0 : 3000);
        }
      } else if (manual) {
        setUpdateStatus('✅ 已經係最新版（v' + RUNNING_VERSION + '）。');
      }
    } catch (e) {
      if (manual)
        setUpdateStatus('⚠️ 檢查唔到更新（網絡問題），稍後再試。');
    } finally { checkingVersion = false; }
  }
  const verEl = document.getElementById('web-version-current');
  if (verEl) verEl.textContent = '而家用緊網站版 v' + RUNNING_VERSION;
  const checkBtn = document.getElementById('btn-check-update');
  if (checkBtn) checkBtn.addEventListener('click', () => {
    setUpdateStatus('檢查緊有冇新版本…');
    if (swReg) swReg.update().catch(() => {});
    checkVersion(true);
  });

  if ('serviceWorker' in navigator) {
    const watchWorker = w => {
      if (!w) return;
      if (w.state === 'installed' && navigator.serviceWorker.controller)
        applyWorker(w);
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller)
          applyWorker(w);
      });
    };
    const watchReg = reg => {
      swReg = reg;
      if (reg.waiting && navigator.serviceWorker.controller)
        applyWorker(reg.waiting);
      watchWorker(reg.installing); // may already be installing
    };
    navigator.serviceWorker.register('sw.js',
      { updateViaCache: 'none' }).then(reg => {
      watchReg(reg);
      reg.addEventListener('updatefound', () => watchWorker(reg.installing));
      const check = () => {
        reg.update().then(() => watchReg(reg)).catch(() => {});
        checkVersion(false);
      };
      check();
      setInterval(check, 900000); // every 15 min while page stays open
      // v2.61: explicit daily check just after midnight if left open
      // (opening the page after midnight already runs check() above).
      const armMidnight = () => {
        const next = new Date(); next.setHours(24, 0, 5, 0);
        setTimeout(() => { check(); armMidnight(); },
          Math.min(next.getTime() - Date.now(), 2147483647));
      };
      armMidnight();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
      window.addEventListener('online', check);
    }).catch(() => { checkVersion(false); });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) whenIdle(reloadOnce, 30000);
    });
  } else {
    checkVersion(false);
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
  // top banner; add-to-home prompt is a separate bottom sheet)
  const apkBar = document.getElementById('apk-banner');
  const apkDismissed = Number(localStorage.getItem('apkBannerDismissedAt') || 0);
  if (isAndroid && apkBar && !standalone &&
      Date.now() - apkDismissed >= 30 * 86400000) {
    apkBar.innerHTML = '📱 Android 用戶：可以下載 App 版，多咗桌面小工具' +
      '同閂頁都響嘅提醒，免費。' +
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
  }

  // v2.52 add-to-home prompt: only after first successful search,
  // bottom sheet above tab bar, dismiss snoozes 14 days, never when
  // already installed (standalone). Android: beforeinstallprompt
  // one-tap button. iPhone: Share -> Add to Home Screen guidance.
  const KEY = 'installBannerDismissedAt';
  const SNOOZE = 14 * 86400000;
  let deferred = null, searched = false, shown = false;
  const snoozed = () =>
    Date.now() - Number(localStorage.getItem(KEY) || 0) < SNOOZE;
  function maybeShowInstall() {
    if (shown || !searched || standalone || snoozed()) return;
    if (!deferred && !isIOS) return; // wait for Android prompt event
    shown = true;
    const el = document.createElement('div');
    el.id = 'install-prompt';
    el.setAttribute('role', 'dialog');
    el.innerHTML =
      '<div class="ip-text"><div class="ip-title">' +
      '📲 加到主畫面，下次一㩒就開到</div>' +
      '<div class="ip-sub">' + (isIOS
        ? 'iPhone：㩒 Safari 下面「分享」掣 →「加入主畫面」，桌面就會有「米等車」圖示。'
        : '同 app 一樣，仲可以離線開，唔使再搵返條連結。') +
      '</div></div><div class="ip-actions">' +
      (deferred
        ? '<button type="button" class="btn small primary" id="btn-install">加入</button>'
        : '') +
      '<button type="button" class="ip-dismiss">唔使喇</button></div>';
    document.body.appendChild(el);
    const dismiss = () => {
      localStorage.setItem(KEY, String(Date.now()));
      el.remove();
    };
    el.querySelector('.ip-dismiss').onclick = dismiss;
    const addBtn = document.getElementById('btn-install');
    if (addBtn) addBtn.onclick = async () => {
      el.remove();
      localStorage.setItem(KEY, String(Date.now()));
      if (deferred) { deferred.prompt(); deferred = null; }
    };
  }
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    maybeShowInstall();
  });
  window.addEventListener('appinstalled', () => {
    localStorage.setItem(KEY, String(Date.now()));
    const el = document.getElementById('install-prompt');
    if (el) el.remove();
  });
  window.addEventListener('hk:search-success', () => {
    searched = true;
    // small delay so results land first; prompt never blocks search
    setTimeout(maybeShowInstall, 600);
  });
})();
