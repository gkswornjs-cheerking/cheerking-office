/* ⚡ 치어킹사옥 공통 실행 큐 (Cloudflare Workers /queue) — 리뉴얼 2단계 (2026-12-26)
   ────────────────────────────────────────────────────────────────────────────
   · 저장소: 치부장·치킹이 Cloudflare Worker 의 KV (회의방과 같은 Worker, 키 'queue')
   · 오가는 길: 이 페이지는 미니앱 백엔드 api/queue 로만 오간다.
       - 방 주소·토큰은 localStorage 의 ck_exec_room_api · ck_exec_room_token (화면에만 있음)
       - 토큰이 없으면(공개 PWA 뷰어) 공개 조회만 — 질문 본문·답변·결과 링크는 오지 않는다
   · 항목 모양: { id, type:'execute'|'question'|'dismiss', title, owner, text,
                  status:'요청됨'|'배정됨'|'작업중'|'완료'|'보관', answer, resultUrl,
                  cardId, updatedAt }
   · 카드마다 [실행 / 질문 / 빼기] 버튼:
       [실행] → type execute · status 요청됨 저장 → 배지 '배정됨(담당)'
       [질문] → type question · text 질문내용 저장 → 카드 아래 '답변 대기중'
       [빼기] → type dismiss · status 보관 저장 → 화면에서 즉시 숨김
   · 치킹이 15분 감시(check_queue.py)가 status '요청됨'·미답변 질문을 읽어 처리한다. */
(function(){
  'use strict';
  if (window.CFOQueue) return;

  var API_KEY = 'ck_exec_room_api';
  var TOK_KEY = 'ck_exec_room_token';
  var POLL_MS = 20000;

  var S = { items: [], connected: false, loaded: false, loading: false, err: '', at: 0 };
  var subs = [];
  var cards = {};
  var timer = null;
  var toastT = null;

  function ls(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function cred(){
    var api = ls(API_KEY), token = ls(TOK_KEY);
    return (api && token) ? { api: api, token: token } : null;
  }
  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function hash(s){
    var h = 5381; s = String(s || '');
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function ts(v){ var t = Date.parse(v || ''); return isNaN(t) ? 0 : t; }
  var lastSig = '';
  function emit(){ try{ lastSig = JSON.stringify(S.items); }catch(e){} for (var i = 0; i < subs.length; i++){ try{ subs[i](); }catch(e){} } }
  function toast(msg, warn){
    if (typeof window.cfoToast === 'function'){ try{ window.cfoToast(msg, warn); return; }catch(e){} }
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast on' + (warn ? ' warn' : '');
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function(){ el.className = 'toast'; }, 2400);
  }

  /* ── 카드 식별자 ─────────────────────────────────────────── */
  function cardId(prefix, text){ return prefix + ':' + hash(text); }
  function remember(id, card){ if (id && card) cards[id] = card; }
  function cardOf(id){ return cards[id] || { title: '', owner: '', text: '' }; }

  /* ── 목록 받기 ───────────────────────────────────────────── */
  function applyList(j){
    var items = (j && Array.isArray(j.items)) ? j.items.filter(function(x){ return x && typeof x === 'object'; }) : [];
    var sig = JSON.stringify(items);
    var first = !S.loaded;
    S.items = items;
    S.connected = !!(j && j.connected !== false);
    S.err = '';
    S.loaded = true;
    S.at = Date.now();
    /* 20초마다 돌아도 바뀐 게 없으면 다시 그리지 않는다 (질문 입력칸이 칠해지지 않게) */
    if (first || sig !== lastSig) emit();
  }

  function refresh(){
    if (S.loading) return;
    S.loading = true;
    var c = cred();
    if (c){
      /* 미니앱: 토큰을 본문에 담아 전체 필드로 조회 */
      fetch('api/queue', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list', api: c.api, token: c.token, status: 'all' })
      }).then(function(r){ return r.json(); }).then(function(j){
        S.loading = false;
        if (j && j.ok){ applyList(j); }
        else { S.err = (j && j.error) || '큐를 읽지 못했어요'; S.loaded = true; emit(); }
      }).catch(function(){
        S.loading = false; S.err = '연결이 잠깐 끊겼어요'; S.loaded = true; emit();
      });
    } else {
      /* 공개 PWA 뷰어: 대중 공개용 최소 필드 스냅샷 (api/queue → data/queue.json) */
      fetch('api/queue', { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(j){
        S.loading = false;
        if (j && j.ok){ applyList({ items: j.items || [], connected: false }); }
        else { S.loaded = true; emit(); }
      }).catch(function(){ S.loading = false; S.loaded = true; emit(); });
    }
  }

  function post(payload){
    var c = cred();
    if (c){ payload.api = c.api; payload.token = c.token; }
    return fetch('api/queue', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function(r){ return r.json(); }).then(function(j){
      if (!j || !j.ok) throw new Error((j && j.error) || '큐에 저장하지 못했어요');
      if (j.connected === false && !j.item) throw new Error('방 연결이 아직 없어요 — 잠시 뒤 다시 눌러 주세요');
      return j;
    });
  }

  /* ── 로컬(낙관적) 반영 ───────────────────────────────────── */
  function localId(){ return 'local-' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36); }
  function putLocal(item){
    var out = [];
    for (var i = 0; i < S.items.length; i++){
      if (S.items[i] && S.items[i].id !== item.id) out.push(S.items[i]);
    }
    out.push(item);
    S.items = out;
    emit();
  }
  function dropLocal(id){
    S.items = S.items.filter(function(x){ return x && x.id !== id; });
    emit();
  }

  /* ── 세 가지 동작 ────────────────────────────────────────── */
  function execute(id){
    var card = cardOf(id);
    var tmp = { id: localId(), type: 'execute', title: card.title, owner: card.owner, text: card.text || '',
                status: '요청됨', answer: '', resultUrl: '', cardId: id, updatedAt: new Date().toISOString(), local: true };
    putLocal(tmp);
    return post({ action: 'create', type: 'execute', title: card.title, owner: card.owner, text: card.text || '', cardId: id })
      .then(function(j){ dropLocal(tmp.id); if (j.item) putLocal(j.item); return j.item; })
      .catch(function(err){ dropLocal(tmp.id); toast(msgOf(err), true); throw err; });
  }

  function question(id, text){
    var card = cardOf(id);
    var txt = String(text == null ? '' : text).trim();
    if (!txt){ return Promise.reject(new Error('질문을 한 줄로 적어 주세요')); }
    var tmp = { id: localId(), type: 'question', title: card.title, owner: card.owner, text: txt,
                status: '요청됨', answer: '', resultUrl: '', cardId: id, updatedAt: new Date().toISOString(), local: true };
    putLocal(tmp);
    return post({ action: 'create', type: 'question', title: card.title, owner: card.owner, text: txt, cardId: id })
      .then(function(j){ dropLocal(tmp.id); if (j.item) putLocal(j.item); return j.item; })
      .catch(function(err){ dropLocal(tmp.id); toast(msgOf(err), true); throw err; });
  }

  function dismiss(id){
    var card = cardOf(id);
    var tmp = { id: localId(), type: 'dismiss', title: card.title, owner: card.owner, text: '',
                status: '보관', answer: '', resultUrl: '', cardId: id, updatedAt: new Date().toISOString(), local: true };
    putLocal(tmp);
    return post({ action: 'create', type: 'dismiss', title: card.title, owner: card.owner, text: '', cardId: id })
      .then(function(j){ dropLocal(tmp.id); if (j.item) putLocal(j.item); return j.item; })
      .catch(function(err){ dropLocal(tmp.id); toast(msgOf(err), true); throw err; });
  }

  function msgOf(err){
    var m = (err && err.message) || String(err || '');
    if (/GitHub Pages 뷰어|뷰어 모드|viewer/i.test(m)) return '실행·질문·빼기는 피클 앱 치어킹사옥에서 눌러 주세요';
    if (/Failed to fetch|NetworkError|network/i.test(m)) return '연결이 잠깐 끊겼어요 — 잠시 뒤 다시 눌러 주세요';
    return m || '큐에 저장하지 못했어요';
  }

  /* ── 카드 하나의 큐 상태 ────────────────────────────────────
     같은 cardId 로 저장된 항목 중 최신 것들로 지금 화면 상태를 만든다. */
  function summary(id){
    var list = S.items.filter(function(x){ return x && x.cardId === id; });
    var dis = null, ex = null, q = null;
    for (var i = 0; i < list.length; i++){
      var x = list[i], t = ts(x.updatedAt);
      if (x.type === 'dismiss' && x.status === '보관'){ if (!dis || t >= ts(dis.updatedAt)) dis = x; }
      else if (x.type === 'execute' && x.status !== '보관'){ if (!ex || t >= ts(ex.updatedAt)) ex = x; }
      else if (x.type === 'question' && x.status !== '보관'){ if (!q || t >= ts(q.updatedAt)) q = x; }
    }
    /* 빼기(보관)가 실행·질문보다 뒤(최신)면 카드를 숨긴다 */
    var dt = dis ? ts(dis.updatedAt) : 0;
    var dismissed = !!(dis && dt >= (ex ? ts(ex.updatedAt) : 0) && dt >= (q ? ts(q.updatedAt) : 0));
    return { dismissed: dismissed, execute: ex, question: q };
  }
  function isDismissed(id){ return summary(id).dismissed; }

  function stLabel(x){
    if (!x) return '';
    if (x.type === 'question') return (x.answer || x.hasAnswer) ? '답변 완료' : '답변 대기중';
    var owner = x.owner ? ('(' + x.owner + ')') : '';
    if (x.status === '요청됨' || x.status === '배정됨') return '배정됨' + owner;
    if (x.status === '작업중') return '작업중' + (x.owner ? ' · ' + x.owner : '');
    if (x.status === '완료') return '완료';
    if (x.status === '보관') return '보관';
    return x.status || '';
  }
  function stCls(x){
    if (x.type === 'question') return (x.answer || x.hasAnswer) ? 'done' : 'wait';
    if (x.status === '작업중') return 'work';
    if (x.status === '완료') return 'done';
    if (x.status === '배정됨') return 'assign2';
    return 'assign';
  }

  /* 카드 아래에 붙는 큐 한 덩어리 (배지 · [실행/질문/빼기] · 질문 입력칸 · 답변 줄) */
  function barHTML(id){
    var sm = summary(id);
    var cid = esc(id);
    var h = '<div class="qz-bar" data-qz-card="' + cid + '">';
    if (sm.execute){
      h += '<span class="qz-badge ' + stCls(sm.execute) + '" data-qz-st="' + esc(sm.execute.status) + '">' + esc(stLabel(sm.execute)) + '</span>';
      if (sm.execute.status === '완료' && sm.execute.resultUrl){
        h += ' <a class="qz-res" href="' + esc(sm.execute.resultUrl) + '" target="_blank" rel="noopener">결과 열기</a>';
      }
    }
    h += '<span class="qz-btns">' +
         '<button type="button" class="qz-btn qz-go' + (sm.execute && sm.execute.status !== '완료' ? ' on' : '') + '" data-qz-act="execute" data-qz-card="' + cid + '">실행</button>' +
         '<button type="button" class="qz-btn qz-askbtn' + (sm.question && !(sm.question.answer || sm.question.hasAnswer) ? ' on' : '') + '" data-qz-act="question" data-qz-card="' + cid + '">질문</button>' +
         '<button type="button" class="qz-btn qz-drop" data-qz-act="dismiss" data-qz-card="' + cid + '">빼기</button>' +
         '</span></div>';
    h += '<div class="qz-inline" data-qz-inline="' + cid + '" hidden>' +
         '<input type="text" class="qz-input" maxlength="300" placeholder="질문을 한 줄로 적어 주세요" aria-label="질문 입력">' +
         '<button type="button" class="qz-send" data-qz-act="question-send" data-qz-card="' + cid + '">보내기</button>' +
         '</div>';
    var q = sm.question;
    if (q){
      if (q.answer){
        h += '<div class="qz-ans done"><b>답변</b> ' + esc(q.answer) + '</div>';
      } else if (q.hasAnswer){
        h += '<div class="qz-ans done"><b>답변 완료</b> · 원문은 피클 앱에서</div>';
      } else {
        h += '<div class="qz-ans wait"><b>답변 대기중</b>' + (q.text ? ' · ' + esc(q.text) : '') + '</div>';
      }
    }
    return h;
  }

  /* 컨테이너 클릭 위임 — app.js(대표님실) · ops.js(업무상황실) 둘 다 이걸 부른다 */
  function onClick(e){
    var t = e.target;
    var btn = (t && t.closest) ? t.closest('[data-qz-act]') : null;
    if (!btn) return false;
    var act = btn.getAttribute('data-qz-act');
    var id = btn.getAttribute('data-qz-card') || '';
    if (!id) return true;
    if (act === 'execute'){
      execute(id).then(function(){ toast('실행 요청을 큐에 넣었어요 — 배정됨(' + (cardOf(id).owner || '담당') + ')'); }).catch(function(){});
      return true;
    }
    if (act === 'question'){
      var box = btn.closest('.qz-bar') ? btn.closest('.qz-bar').parentNode.querySelector('[data-qz-inline="' + cssEsc(id) + '"]') : null;
      if (!box){
        box = document.querySelector('[data-qz-inline="' + cssEsc(id) + '"]');
      }
      if (box){
        box.hidden = !box.hidden;
        if (!box.hidden){ var inp = box.querySelector('.qz-input'); if (inp) setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 30); }
      }
      return true;
    }
    if (act === 'question-send'){
      var ib = btn.closest('.qz-inline');
      var input = ib ? ib.querySelector('.qz-input') : null;
      var txt = input ? String(input.value || '').trim() : '';
      if (!txt){ if (input) input.focus(); toast('질문을 한 줄로 적어 주세요', true); return true; }
      if (input) input.value = '';
      if (ib) ib.hidden = true;
      question(id, txt).then(function(){ toast('질문을 보냈어요 — 답변 대기중'); }).catch(function(){});
      return true;
    }
    if (act === 'dismiss'){
      dismiss(id).then(function(){ toast('큐에서 빼서 보관했어요'); }).catch(function(){});
      return true;
    }
    return true;
  }
  function cssEsc(s){ return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }

  /* ── 구독·시작 ───────────────────────────────────────────── */
  function subscribe(fn){ if (typeof fn === 'function'){ subs.push(fn); } }
  function start(){
    if (timer) clearInterval(timer);
    timer = setInterval(function(){ if (document.visibilityState !== 'hidden') refresh(); }, POLL_MS);
    document.addEventListener('visibilitychange', function(){ if (document.visibilityState !== 'hidden') refresh(); });
    window.addEventListener('storage', function(e){
      if (e && (e.key === API_KEY || e.key === TOK_KEY)) refresh();
    });
    refresh();
  }

  window.CFOQueue = {
    cardId: cardId, remember: remember, cardOf: cardOf,
    refresh: refresh, subscribe: subscribe, start: start,
    execute: execute, question: question, dismiss: dismiss,
    summary: summary, isDismissed: isDismissed, barHTML: barHTML,
    onClick: onClick, toast: toast,
    state: function(){ return { items: S.items, connected: S.connected, loaded: S.loaded, err: S.err, at: S.at }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
