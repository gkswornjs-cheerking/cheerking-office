/* CHEER FAMILY AI OFFICE — GitHub Pages 뷰어 모드 (정적 빌드 전용 껍데기)

   백엔드(Flask) 없이 GitHub Pages 에 올라간 판이라, 이 파일이 세 가지를 맡는다.
     1) api/... 호출을 data/*.json 스냅샷으로 돌려 준다 (쓰기는 안내 문구로 막는다)
     2) 개인 사무실 앱(치부장=Muse, 치비서=ChatGPT, 치실장=Gemini) 바로 열기
     3) 화면 위에 "뷰어 모드" 안내 한 줄 · 홈 화면에 추가 · 서비스워커 등록

   미니앱 원본(app.js · ops.js · scene.js)은 한 줄도 고치지 않는다. */
(function(){
  'use strict';
  if (window.__CFO_VIEWER__) return;
  window.__CFO_VIEWER__ = true;

  var VIEWER_MSG = 'GitHub Pages 뷰어 모드예요 — 쓰기·회의 기록·실시간 동기화는 피클 앱의 치어킹사옥에서 해 주세요.';
  var NOTE_KEY = 'cf_pwa_note_off';

  /* ── 1. api/... → data/*.json ───────────────────────────── */
  var SNAPSHOT = {
    'api/load': 'data/load.json?v=20261231-2213',
    'api/refresh': 'data/load.json?v=20261231-2213',
    'api/reports': 'data/load.json?v=20261231-2213',
    'api/meeting': 'data/meeting.json?v=20261231-2213',
    'api/meeting/pending': 'data/meeting.json?v=20261231-2213',
    'api/queue': 'data/queue.json',
    'api/board': 'data/board.json?v=20261231-2213'
  };
  var nativeFetch = (typeof window.fetch === 'function') ? window.fetch.bind(window) : null;

  function jsonResponse(obj){
    var body = JSON.stringify(obj);
    if (window.Response && window.Blob) {
      try {
        return Promise.resolve(new Response(body, {
          status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' }
        }));
      } catch (e) {}
    }
    return Promise.resolve({
      ok: true, status: 200,
      json: function(){ return Promise.resolve(obj); },
      text: function(){ return Promise.resolve(body); }
    });
  }

  window.fetch = function(input, init){
    var url = (typeof input === 'string') ? input : ((input && input.url) || '');
    var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    var path = String(url).split('?')[0].replace(/^\.?\//, '');
    if (path.indexOf('api/') !== 0) {
      return nativeFetch ? nativeFetch(input, init) : jsonResponse({});
    }
    /* 회의에 말 걸기·결정·회의 끝·사진 올리기는 서버가 있어야 한다 */
    if (method !== 'GET') return jsonResponse({ ok: false, error: VIEWER_MSG });
    var file = SNAPSHOT[path.replace(/\/+$/, '')];
    if (!file || !nativeFetch) return jsonResponse({ ok: false, error: VIEWER_MSG });
    return nativeFetch(file, { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('snapshot'); return r.json(); })
      .catch(function(){
        return { ok: false, error: '저장된 화면을 읽지 못했어요 — 연결을 확인한 뒤 다시 열어 주세요' };
      });
  };

  /* ── 2. 개인 사무실 앱 바로 열기 ─────────────────────────── */
  var INTENT_MUSE = 'intent://#Intent;package=com.facebook.hatch;S.browser_fallback_url=https%3A%2F%2Fmuse.ai;end';
  var INTENT_GEMINI = 'intent://#Intent;package=com.google.android.apps.bard;S.browser_fallback_url=https%3A%2F%2Fgemini.google.com;end';
  var APPS = {
    chibujang: { label: 'Muse', scheme: 'hatch://', intent: INTENT_MUSE, web: 'https://muse.ai/' },
    chibiseo:  { label: 'ChatGPT', web: 'https://chatgpt.com/dots', fallback: 'https://chatgpt.com/' },
    chisiljang:{ label: 'Gemini', intent: INTENT_GEMINI, web: 'https://gemini.google.com/' }
  };

  function isAndroid(){ return /Android/i.test(navigator.userAgent || ''); }
  function go(url){ try { location.href = url; } catch (e) {} }
  function newTab(url){
    try {
      var w = window.open(url, '_blank');
      if (w) { try { w.opener = null; } catch (e) {} return true; }
    } catch (e) {}
    return false;
  }
  function launchScheme(scheme, web){
    var t0 = Date.now();
    var a = document.createElement('a');
    a.href = scheme;
    a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch (e) {}
    setTimeout(function(){ if (a.parentNode) a.parentNode.removeChild(a); }, 900);
    setTimeout(function(){
      if (document.visibilityState === 'hidden') return;   /* 앱이 열렸다 */
      if (Date.now() - t0 > 4000) return;
      if (web) go(web);                                   /* 1.5초 안에 안 열리면 웹으로 */
    }, 1500);
  }
  function sheetOpen(cfg, viaIntent){
    var old = document.getElementById('pwaSheet');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.id = 'pwaSheet';
    d.innerHTML =
      '<div class="box">' +
        '<h3>' + cfg.label + ' 앱이 바로 열리지 않았어요</h3>' +
        '<p>' + (viaIntent
          ? '앱이 깔려 있으면 화면을 넘어가며 앱이 열립니다. 웹으로 열어 두고 쓰셔도 됩니다.'
          : '이 브라우저에서는 앱을 직접 부를 수 없어 웹으로 엽니다.') + '</p>' +
        '<a class="b gold" href="' + cfg.web + '" target="_blank" rel="noopener">웹으로 열기 · ' + cfg.label + '</a>' +
        '<button class="b" id="pwaSheetClose">닫기</button>' +
      '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function(e){
      if (e.target === d || (e.target && e.target.id === 'pwaSheetClose')){
        if (d.parentNode) d.parentNode.removeChild(d);
      }
    });
  }
  function launchApp(kind){
    var cfg = APPS[kind];
    if (!cfg) return false;
    if (kind === 'chibiseo'){
      if (!newTab(cfg.web)) go(cfg.web);
      return true;
    }
    if (isAndroid() && cfg.intent){
      /* 크롬이 앱을 열고, 없으면 browser_fallback_url 로 넘어간다 */
      go(cfg.intent);
      return true;
    }
    if (cfg.scheme){
      launchScheme(cfg.scheme, cfg.web);
      return true;
    }
    if (!newTab(cfg.web)) go(cfg.web);
    return true;
  }

  /* 앱 버튼은 app.js 보다 먼저 가로챈다 (치부장·치비서·치실장) */
  document.addEventListener('click', function(e){
    var t = e.target;
    var el = (t && t.closest) ? t.closest('[data-app]') : null;
    if (!el) return;
    var kind = el.getAttribute('data-app');
    if (!APPS[kind]) return;                 /* 치킹이(pickle://)는 원래 동작에 맡긴다 */
    e.preventDefault();
    e.stopPropagation();
    launchApp(kind);
  }, true);

  /* ── 3. 안내 한 줄 · 토스트 · 설치 · 서비스워커 ───────────── */
  var toastT = null;
  function pwaToast(msg){
    var el = document.getElementById('pwaToast');
    if (!el){
      el = document.createElement('div');
      el.id = 'pwaToast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'on';
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function(){ el.className = ''; }, 3200);
  }
  window.cfoToast = pwaToast;

  var deferredPrompt = null;
  function noteBar(){
    /* 2026-12-26 리뉴얼 3단계 새 화면(#ck3App)에서는 헤더(.ck3-head) 아래에, 예전 화면(.left)에서는 .topbar 아래에 */
    var left = document.querySelector('#ck3App') || document.querySelector('.left');
    if (!left || document.getElementById('pwaNote')) return;
    var bar = document.createElement('div');
    bar.id = 'pwaNote';
    bar.className = 'pwa-note';
    bar.innerHTML =
      '<i class="dot"></i>' +
      '<span class="tx"><b>뷰어 모드</b> — 일정·보고·회의 기록은 피클 앱 <b>치어킹사옥</b>에서 쓰고, ' +
      '여기서는 열어 보기만 합니다.</span>' +
      '<a class="add" href="pickle://mini-app?id=9fbac8ea-2343-4489-975b-0a087a044a20" data-allow-pickle="1" style="text-decoration:none">피클 사옥 열기 ↗</a>' +
      '<button class="add" id="pwaInstall" hidden>홈 화면에</button>' +
      '<button class="nx" id="pwaNoteX" aria-label="안내 닫기">✕</button>';
    /* 2026-12-29 상단 다이어트: 헤더(.ck3-head)가 없어졌으니 미니미 워킹 레인(.ck-walk) 아래에 단다 */
    var top = left.querySelector('.ck3-head') || left.querySelector('.ck-walk') || left.querySelector('.topbar');
    if (top && top.nextSibling) left.insertBefore(bar, top.nextSibling);
    else left.insertBefore(bar, left.firstChild);

    var off = false;
    try { off = sessionStorage.getItem(NOTE_KEY) === '1'; } catch (e) {}
    if (off) bar.hidden = true;

    var x = document.getElementById('pwaNoteX');
    if (x) x.addEventListener('click', function(){
      bar.hidden = true;
      try { sessionStorage.setItem(NOTE_KEY, '1'); } catch (e) {}
    });
    var ib = document.getElementById('pwaInstall');
    if (ib) ib.addEventListener('click', function(){
      if (!deferredPrompt){
        pwaToast('브라우저 오른쪽 위 메뉴에서 “홈 화면에 추가”를 눌러 주세요');
        return;
      }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function(){ deferredPrompt = null; ib.hidden = true; });
    });
    refreshNote();
  }
  function refreshNote(){
    var bar = document.getElementById('pwaNote');
    if (!bar) return;
    var tx = bar.querySelector('.tx');
    var off = (navigator.onLine === false);
    bar.className = 'pwa-note' + (off ? ' off' : '');
    if (off){
      tx.innerHTML = '<b>오프라인</b> — 담아 둔 화면과 이 기기에 적어 둔 메모·지시문은 그대로 열립니다.';
    } else {
      tx.innerHTML = '<b>뷰어 모드</b> — 일정·보고·회의 기록은 피클 앱 <b>치어킹사옥</b>에서 쓰고, ' +
        '여기서는 열어 보기만 합니다.';
    }
  }

  function bindRest(){
    window.addEventListener('online', refreshNote);
    window.addEventListener('offline', refreshNote);
    window.addEventListener('beforeinstallprompt', function(e){
      e.preventDefault();
      deferredPrompt = e;
      var ib = document.getElementById('pwaInstall');
      if (ib) ib.hidden = false;
    });
    window.addEventListener('appinstalled', function(){
      var ib = document.getElementById('pwaInstall');
      if (ib) ib.hidden = true;
      pwaToast('홈 화면에 추가되었습니다 — 아이콘으로 바로 열 수 있어요');
    });
    document.addEventListener('click', function(e){
      var t = e.target;
      if (!t || !t.closest) return;
      var a = t.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (/^prompt:/i.test(href)){
        e.preventDefault();
        pwaToast('이 버튼은 피클 앱 안에서 동작해요 — 치어킹사옥 미니앱에서 눌러 주세요');
        return;
      }
      if (/^pickle:\/\//i.test(href) && !a.hasAttribute('data-allow-pickle')){
        e.preventDefault();
        pwaToast('이 링크는 피클 앱에서만 열립니다');
      }
    }, false);

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0){
      window.addEventListener('load', function(){
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function(reg){
          if (reg && reg.update) reg.update();
        }).catch(function(){});
      });
    }
  }

  /* ── 4. 강제 새로고침 — 정적 PWA 의 ↻ 버튼 ─────────────────
     서비스워커 캐시를 비우고, data/load.json?t=... · data/state.json?t=... 를 새로 받아 둔 뒤
     새 주소(?t=)로 페이지를 다시 연다. 새 배포의 HTML·JS·CSS 가 standalone 앱에서도 바로 뜬다. */
  window.cfoHardRefresh = function(){
    var bust = String(Date.now());
    try {
      var btn = document.getElementById('refreshBtn');
      if (btn) btn.classList.add('spin');
      pwaToast('최신 버전을 새로 불러오는 중…');
    } catch (e) {}

    var clear = (window.caches && caches.keys)
      ? caches.keys().then(function(keys){
          return Promise.all(keys.map(function(k){ return caches.delete(k); }));
        }).catch(function(){})
      : Promise.resolve();

    var upd = (navigator.serviceWorker && navigator.serviceWorker.getRegistration)
      ? navigator.serviceWorker.getRegistration().then(function(reg){
          if (reg && reg.update) return reg.update();
        }).catch(function(){})
      : Promise.resolve();

    var state = nativeFetch
      ? nativeFetch('data/state.json?t=' + bust, { cache: 'no-store' })
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(s){
            if (!s || !s.values) return;
            for (var k in s.values){ if (Object.prototype.hasOwnProperty.call(s.values, k)) localStorage.setItem(k, s.values[k]); }
            localStorage.setItem('ck_state_stamp', s.stamp || bust);
          }).catch(function(){})
      : Promise.resolve();

    var load = nativeFetch
      ? nativeFetch('data/load.json?t=' + bust, { cache: 'no-store' })
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(j){ if (j) window.initialData = j; })
          .catch(function(){})
      : Promise.resolve();

    return Promise.all([clear, upd, state, load]).then(function(){
      var u = location.pathname + '?t=' + bust;
      try { location.replace(u); } catch (e) { try { location.reload(); } catch (e2) {} }
    });
  };

  function boot(){
    noteBar();
    bindRest();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
