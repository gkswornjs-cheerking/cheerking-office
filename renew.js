/* ══════════════════════════════════════════════════════════════════════
   치어킹사옥 — 리뉴얼 3단계 새 화면 (2026-12-26)
   · 딥블랙 · 큰 글씨 · 폴드 1열/2열 반응형
   · 위→아래: 헤더 → 슬림 1줄 전광판 → 움직이는 6인 로스터 → 오늘 결정·실행 카드
   · 하단 고정 탭 4개: 오늘·실행 / 채널 현황 / 회의방 / 더보기
   · 뒤로가기: history.pushState · popstate (탭 · 팝업 · 풀스크린 방)
   · 기존 동작 재사용: CFOQueue(api/queue · 실행/질문/빼기) · OFFICE_SHOWTIME ·
     OFFICE_SCENE.face · CFO_LEGACY(임원진 회의방 · 정산·수익실 · AI 티 검사기) ·
     CFO_SNS(9채널) · CFO_PUB(오늘 발행)
   · 2026-12-26 대표님 지시: 더보기·옛 바로가기에서 영화방(영화감독실) 메뉴 숨김,
     회의방·더보기 오른쪽 아래 '사옥 바로가기' 플로팅 버튼 추가, 요약 PPT 링크 고정 href화
   ══════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.__CK3__) return;
  window.__CK3__ = true;

  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function lsGet(k, d){ try{ var v = localStorage.getItem(k); return v == null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); return true; }catch(e){ return false; } }
  function lsJson(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function todayYmd(){
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function toast(msg, warn){
    if (window.CFOQueue && CFOQueue.toast){ try{ CFOQueue.toast(msg, warn); return; }catch(e){} }
    var el = $('#toast'); if (!el) return;
    el.textContent = msg;
    el.className = 'toast on' + (warn ? ' warn' : '');
    if (toast._t) clearTimeout(toast._t);
    toast._t = setTimeout(function(){ el.className = 'toast'; }, 2600);
  }

  /* 이모지 제거 (화면 글씨에서 이모지를 모두 걷어낸다) */
  function stripEmoji(s){
    s = String(s == null ? '' : s);
    s = s.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
    s = s.replace(/[\u2600-\u27BF\u2B00-\u2BFF\u2300-\u23FF\uFE0F\u200D\u20E3\u2190-\u21FF]/g, '');
    return s.replace(/\s+/g, ' ').trim();
  }
  function shortTitle(s, n){
    s = String(s == null ? '' : s);
    n = n || 26;
    return s.length > n ? s.slice(0, n).replace(/\s+$/, '') + '…' : s;
  }
  /* 제목 겹침(대괄호 주제어)만 떼고 첫 문장을 짧게 */
  function titleOf(s){
    var t = stripEmoji(s);
    t = t.replace(/^\[[^\]]{1,20}\]\s*/, '');
    return t;
  }

  /* 마감(날짜·시각) — 문장에서 시간이 붙은 표현만 골라 낸다 */
  function detectDue(text){
    var t = String(text == null ? '' : text);
    var m = t.match(/(\d{1,2}\/\d{1,2})\s*(\d{1,2}:\d{2})/);
    if (m) return m[1] + ' ' + m[2];
    m = t.match(/마감[^0-9]{0,10}(\d{1,2}\/\d{1,2}(?:\s*\d{1,2}:\d{2})?)/);
    if (m) return m[1];
    m = t.match(/(오늘|내일|모레)\s*(\d{1,2}:\d{2})/);
    if (m) return m[1] + ' ' + m[2];
    m = t.match(/(\d{4}-\d{2}-\d{2})(?:\s+(\d{1,2}:\d{2}))?/);
    if (m) return m[1].slice(5).replace('-', '/') + (m[2] ? ' ' + m[2] : '');
    m = t.match(/까지[^.\n]{0,16}?(\d{1,2}\/\d{1,2})/);
    if (m) return m[1];
    if (/(^|\s)오늘(\s|$|,|\.)/.test(t)) return '오늘';
    return '';
  }

  var TEAM = [
    { id: 'chiking',   name: '치킹이', role: '부대표' },
    { id: 'chisiljang', name: '치실장', role: '과장' },
    { id: 'chipro',    name: '치프로', role: '과장' },
    { id: 'chikeuli',  name: '치클이', role: '막내' },
    { id: 'chibiseo',  name: '치비서', role: '차장' },
    { id: 'chibujang', name: '치부장', role: '본부장' }
  ];
  var WHO_NAME = { chiking: '치킹이', chisiljang: '치실장', chipro: '치프로', chikeuli: '치클이', chibiseo: '치비서', chibujang: '치부장' };

  var HS = {
    asOf: '',            /* api/load as_of */
    approvals: [],       /* [{id, raw, title, owner, detail}] */
    runs: [],            /* [{id, raw, title, owner, detail}] */
    target: '',          /* 질문 대상 카드 id */
    tab: 'today',
    sheet: '',
    bound: false
  };
  var MEET_SEEN = 'ck3_meet_seen';

  /* ── 데이터 읽기 ─────────────────────────────────────────── */
  function readApprovals(){
    var data = lsJson('ck_pending_approvals', null);
    var items = (data && data.items) || [];
    var out = [];
    for (var i = 0; i < items.length; i++){
      var it = items[i];
      if (!it) continue;
      var raw = it.title || it.text || '';
      if (!raw) continue;
      var cid = (window.CFOQueue) ? CFOQueue.cardId('ceo', raw) : '';
      var title = titleOf(raw);
      out.push({ id: cid, raw: raw, title: title, owner: it.who || '', detail: it.detail || '', tag: it.tag || '' });
    }
    return out;
  }
  function readRuns(){
    var arr = lsJson('ck_idea_runs', []);
    if (!Array.isArray(arr)) arr = [];
    var out = [];
    for (var i = 0; i < arr.length; i++){
      var r = arr[i];
      if (!r || !r.text) continue;
      if (r.status === '보관' || r.status === '완료') continue;
      var rid = (window.CFOQueue) ? CFOQueue.cardId('run', String(r.id)) : '';
      out.push({
        id: rid, raw: r.text, title: titleOf(r.text),
        owner: r.byName || WHO_NAME[r.by] || '',
        detail: r.note || ''
      });
    }
    return out;
  }
  function readState(){
    HS.approvals = readApprovals();
    HS.runs = readRuns();
  }
  function allCards(){
    var out = [];
    for (var i = 0; i < HS.approvals.length; i++) out.push(HS.approvals[i]);
    for (var j = 0; j < HS.runs.length; j++) out.push(HS.runs[j]);
    return out;
  }
  function cardById(id){
    var all = allCards();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function qSummary(id){
    if (window.CFOQueue && CFOQueue.summary) return CFOQueue.summary(id) || {};
    return {};
  }
  /* 보관(빼기) · 완료 카드는 기본 숨김 */
  function visibleCards(){
    var all = allCards(), out = [];
    for (var i = 0; i < all.length; i++){
      var s = qSummary(all[i].id);
      if (s.dismissed) continue;
      if (s.execute && s.execute.status === '완료') continue;
      out.push(all[i]);
    }
    return out;
  }

  /* ── 헤더: 동기화 시각 ───────────────────────────────────── */
  function syncTimeText(){
    var st = lsGet('ck_state_stamp', '');
    if (/^\d{8}-\d{4}$/.test(st)) return st.slice(9, 11) + ':' + st.slice(11, 13);
    if (HS.asOf){
      var m = String(HS.asOf).match(/(\d{1,2}:\d{2})/);
      if (m) return m[1];
    }
    var meta = lsJson('ck_board_meta', null);
    if (meta && meta.stamp){
      var m2 = String(meta.stamp).match(/(\d{1,2}:\d{2})/);
      if (m2) return m2[1];
    }
    return '--:--';
  }
  function renderSync(){
    var el = $('#ck3Sync');
    if (el) el.textContent = '동기화 ' + syncTimeText();
  }

  /* ── 2. 슬림 1줄 전광판 바 ───────────────────────────────── */
  function tickerNumOf(r){
    var m = String(r.main || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var nums = m.match(/[\d,]+/g);
    if (nums && nums.length) return nums[0];
    if (/개설|대기/.test(m)) return '대기';
    if (/미확인/.test(m)) return '–';
    return '–';
  }
  function tickerHTML(){
    var parts = [];
    var S = window.CFO_SNS;
    if (S && S.rows && S.rows.length){
      var off = [], bat = [];
      for (var i = 0; i < S.rows.length; i++){
        var r = S.rows[i];
        var span = '<span class="ck3-tk"><i>' + esc(r.plat) + '</i><b>' + esc(tickerNumOf(r)) + '</b></span>';
        if (r.grp === 'official') off.push(span); else bat.push(span);
      }
      parts.push('<span class="ck3-tk-g">공식 5채널</span>');
      for (var a = 0; a < off.length; a++) parts.push(off[a]);
      parts.push('<span class="ck3-tk-sep">|</span>');
      parts.push('<span class="ck3-tk-g">치어킹받네 4채널</span>');
      for (var b = 0; b < bat.length; b++) parts.push(bat[b]);
      parts.push('<span class="ck3-tk-sep">|</span>');
    }
    var today = lsJson('ck_ceo_today', null);
    var miss = (today && today.miss) ? stripEmoji(today.miss) : '미제출: 없음';
    if (miss.indexOf('미제출') === 0) miss = '오늘 ' + miss;
    parts.push('<span class="ck3-tk-miss">' + esc(miss) + '</span>');
    return parts.join('');
  }
  function renderTicker(){
    var track = $('#ck3TickerTrack');
    if (!track) return;
    var one = tickerHTML();
    track.innerHTML = '<span class="ck3-ticker-seq">' + one + '</span>' +
                      '<span class="ck3-ticker-seq" aria-hidden="true">' + one + '</span>';
  }

  /* ── 3. 움직이는 캐릭터 팀 로스터 ────────────────────────── */
  function faceHTML(id){
    if (window.OFFICE_SCENE && OFFICE_SCENE.face){
      try{ return OFFICE_SCENE.face(id, 'ck3-face'); }catch(e){}
    }
    return '';
  }
  function buildRoster(){
    var host = $('#ck3Roster');
    if (!host) return;
    var h = '';
    for (var i = 0; i < TEAM.length; i++){
      var t = TEAM[i];
      h += '<button class="ck3-who" type="button" data-ck3-who="' + t.id + '" aria-label="' + t.name + ' — 진행·대기 건수 보기">' +
             '<span class="ck3-who-av">' + faceHTML(t.id) + '</span>' +
             '<span class="ck3-who-name">' + esc(t.name) + '</span>' +
           '</button>';
    }
    host.innerHTML = h;
  }
  function dedupe(arr){
    var out = [], seen = {};
    for (var i = 0; i < arr.length; i++){
      if (!arr[i] || seen[arr[i]]) continue;
      seen[arr[i]] = 1; out.push(arr[i]);
    }
    return out;
  }
  function queueItems(){
    if (!window.CFOQueue) return [];
    try{ return (CFOQueue.state().items) || []; }catch(e){ return []; }
  }
  /* 그 담당의 진행·대기 — 결재 대기 + 실행요청 + 실행 큐(배정됨/작업중/요청됨/질문) */
  function teamStats(name){
    var doing = [], waiting = [], i;
    for (i = 0; i < HS.runs.length; i++){
      if (HS.runs[i].owner === name) doing.push(shortTitle(HS.runs[i].title, 30));
    }
    var vis = visibleCards();
    for (i = 0; i < vis.length; i++){
      var c = vis[i];
      if (String(c.owner || '').indexOf(name) >= 0 && HS.approvals.indexOf(c) >= 0) waiting.push(shortTitle(c.title, 30));
    }
    var items = queueItems();
    for (i = 0; i < items.length; i++){
      var x = items[i];
      if (!x || String(x.owner || '').indexOf(name) < 0) continue;
      if (x.type === 'execute' && x.status !== '보관' && x.status !== '완료'){
        var tt = shortTitle(titleOf(x.title || ''), 30);
        if (x.status === '작업중' || x.status === '배정됨') doing.push(tt);
        else waiting.push(tt);
      } else if (x.type === 'question' && x.status !== '보관' && !x.answer && !x.hasAnswer){
        waiting.push('질문 · ' + shortTitle(titleOf(x.title || ''), 24));
      }
    }
    return { doing: dedupe(doing), waiting: dedupe(waiting) };
  }
  function roleOf(name){
    var today = lsJson('ck_ceo_today', null);
    var rs = (today && today.roles) || [];
    for (var i = 0; i < rs.length; i++){
      if (rs[i] && rs[i].who === name){
        var s = stripEmoji(rs[i].role || '');
        if (rs[i].when) s += ' · ' + stripEmoji(rs[i].when);
        return s;
      }
    }
    return '';
  }
  function teamOf(who){
    for (var i = 0; i < TEAM.length; i++) if (TEAM[i].id === who) return TEAM[i];
    return null;
  }
  function renderSheet(who){
    var t = teamOf(who);
    if (!t) return;
    var av = $('#ck3SheetAv'); if (av) av.innerHTML = faceHTML(t.id);
    var nm = $('#ck3SheetName'); if (nm) nm.textContent = t.name;
    var rl = $('#ck3SheetRole'); if (rl) rl.textContent = roleOf(t.name) || t.role;
    var st = teamStats(t.name);
    var sum = $('#ck3SheetSum');
    if (sum){
      sum.innerHTML = '<span><b>' + st.doing.length + '</b> 진행</span>' +
                      '<span><b>' + st.waiting.length + '</b> 대기</span>';
    }
    var list = $('#ck3SheetList');
    if (list){
      var h = '';
      for (var i = 0; i < st.doing.length; i++) h += '<li><i class="is-doing">진행</i><span>' + esc(st.doing[i]) + '</span></li>';
      for (var j = 0; j < st.waiting.length; j++) h += '<li><i class="is-wait">대기</i><span>' + esc(st.waiting[j]) + '</span></li>';
      if (!h) h = '<li class="ck3-sheet-none">지금 맡아 챙기는 일이 없어요</li>';
      list.innerHTML = h;
    }
  }
  function openSheet(who, fromPop){
    if (!teamOf(who)) return;
    HS.sheet = who;
    renderSheet(who);
    var el = $('#ck3Sheet'); if (el) el.hidden = false;
    if (!fromPop){
      try{ if (!(history.state && history.state.ck3 === 'sheet')) history.pushState({ ck3: 'sheet', who: who }, ''); }catch(e){}
    }
  }
  function closeSheet(fromPop){
    var el = $('#ck3Sheet');
    if (!el || el.hidden) return;
    el.hidden = true; HS.sheet = '';
    if (!fromPop){
      try{ if (history.state && history.state.ck3 === 'sheet') history.back(); }catch(e){}
    }
  }

  /* ── 4. 오늘 결정 · 실행 카드 ────────────────────────────── */
  function badgeOf(id){
    var s = qSummary(id);
    var ex = s.execute;
    if (ex && ex.status === '작업중') return { label: '작업중', cls: 'is-work' };
    /* [실행]을 누르면 큐에 요청됨으로 들어가고 바로 '배정됨'으로 보인다 (2단계 규칙과 같음) */
    if (ex && (ex.status === '배정됨' || ex.status === '요청됨')) return { label: '배정됨', cls: 'is-assign' };
    return { label: '요청됨', cls: 'is-req' };
  }
  function cardHTML(c){
    var s = qSummary(c.id);
    var bd = badgeOf(c.id);
    var due = detectDue(c.title) || detectDue(c.detail);
    var meta = '담당 ' + (c.owner || '미정') + ' · ' + (due ? '마감 ' + due : '마감 미정');
    var h = '<article class="ck3-card' + (HS.target === c.id ? ' is-target' : '') + '" data-ck3-card="' + esc(c.id) + '">' +
      '<div class="ck3-card-top">' +
        '<h3 class="ck3-card-t" title="' + esc(c.title) + '">' + esc(c.title) + '</h3>' +
        '<span class="ck3-badge ' + bd.cls + '">' + bd.label + '</span>' +
      '</div>' +
      '<p class="ck3-card-meta">' + esc(meta) + '</p>' +
      '<div class="ck3-card-btns">' +
        '<button type="button" class="ck3-btn ck3-btn-go" data-ck3-act="execute" data-ck3-id="' + esc(c.id) + '">실행</button>' +
        '<button type="button" class="ck3-btn" data-ck3-act="question" data-ck3-id="' + esc(c.id) + '">질문</button>' +
        '<button type="button" class="ck3-btn" data-ck3-act="dismiss" data-ck3-id="' + esc(c.id) + '">빼기</button>' +
      '</div>';
    var q = s.question;
    if (q){
      if (q.answer) h += '<p class="ck3-card-q done"><b>답변</b>' + esc(q.answer) + '</p>';
      else if (q.hasAnswer) h += '<p class="ck3-card-q done"><b>답변 완료</b>원문은 피클 앱에서</p>';
      else h += '<p class="ck3-card-q wait"><b>답변 대기중</b>' + (q.text ? esc(q.text) : '') + '</p>';
    }
    h += '</article>';
    return h;
  }
  function updateAskTarget(){
    var vis = visibleCards();
    var found = false;
    for (var i = 0; i < vis.length; i++) if (vis[i].id === HS.target) found = true;
    if (!found) HS.target = vis.length ? vis[0].id : '';
    var el = $('#ck3AskTo');
    if (el){
      var c = HS.target ? cardById(HS.target) : null;
      el.textContent = c ? ('질문 대상 · ' + shortTitle(c.title, 28)) : '질문할 카드가 없어요';
    }
  }
  function renderToday(){
    readState();
    /* PPT 버튼 — 최신 핵심 요약 PPT 1개만 (회의록 링크 없음)
       2026-12-26 수정: Pickle 미니앱은 '파일에 직접 적힌 plain <a href="https://…">'만 연다.
       그래서 index.html 의 #ck3Ppt 에 PPT 주소를 정적으로 박아 두고, 여기서는
       ck_ceo_today.ppt.url 이 다를 때만 갈아 끼운다 (스크립트로만 만든 링크는 안 열리던 문제). */
    var today = lsJson('ck_ceo_today', null);
    var ppt = (today && today.ppt) || {};
    var a = $('#ck3Ppt');
    if (a){
      var curHref = String(a.getAttribute('href') || '');
      var stUrl = (ppt.url && /^https?:\/\//i.test(String(ppt.url))) ? String(ppt.url) : '';
      if (stUrl && stUrl !== curHref) a.setAttribute('href', stUrl);
      var okHref = /^https?:\/\//i.test(String(a.getAttribute('href') || ''));
      a.hidden = !okHref;
      if (okHref){
        a.textContent = '핵심 요약 PPT 열기';
        a.title = ppt.title || '최신 핵심 요약 PPT';
      }
    }
    /* 실행 큐 카드 정보 등록 */
    var all = allCards();
    for (var i = 0; i < all.length; i++){
      if (window.CFOQueue) CFOQueue.remember(all[i].id, { title: all[i].raw, owner: all[i].owner, text: all[i].detail });
    }
    var vis = visibleCards();
    var host = $('#ck3Cards');
    if (host){
      if (!vis.length){
        host.innerHTML = '<p class="ck3-empty">지금 결정할 일이 없어요 — 모두 처리했어요</p>';
      } else {
        var h = '';
        for (var j = 0; j < vis.length; j++) h += cardHTML(vis[j]);
        host.innerHTML = h;
      }
    }
    updateAskTarget();
    /* 묶은 카드도 다시 그릴 때 is-target 표시가 맞도록 */
    var cards = $$('#ck3Cards .ck3-card');
    for (var k = 0; k < cards.length; k++){
      cards[k].classList.toggle('is-target', cards[k].getAttribute('data-ck3-card') === HS.target);
    }
  }

  /* ── 탭2: 채널 현황 (SNS 예약·전광판실 + 흥행 전광판) ──────── */
  function stripTags(s){
    return String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  }
  function todayPubRows(){
    var out = [];
    var P = window.CFO_PUB;
    if (!P || !P.channels) return out;
    var now = new Date();
    var dow = (now.getDay() + 6) % 7;   /* 0=월 … 6=일 */
    var ymd = todayYmd();
    var label = { done: '완료', todo: '예정', miss: '미완료' };
    for (var i = 0; i < P.channels.length; i++){
      var ch = P.channels[i];
      var slot = null;
      for (var j = 0; j < ch.slots.length; j++) if (ch.slots[j].dow === dow) slot = ch.slots[j];
      if (!slot) continue;
      var key = 'ck_pub_' + ch.id + '_' + ymd;
      var st = lsGet(key, '');
      if (st !== 'todo' && st !== 'done' && st !== 'miss') st = (P.def && P.def[key]) || 'todo';
      out.push({
        name: ch.name, who: ch.who, lab: slot.lab, state: st,
        stateLabel: label[st] || st,
        note: (P.note && P.note[key]) || ''
      });
    }
    return out;
  }
  function chRowHTML(r){
    var main = String(r.main || '').replace(/<br\s*\/?>/gi, ' · ');
    var res = stripTags(r.reserve);
    if (!res) res = '미확인';
    return '<div class="ck3-ch">' +
      '<div class="ck3-ch-top"><span class="ck3-ch-plat">' + esc(r.plat) + '</span><span class="ck3-ch-hd">' + esc(r.handle) + '</span></div>' +
      '<div class="ck3-ch-main">' + main + '</div>' +
      (r.latest ? '<p class="ck3-ch-sub">' + esc(stripTags(r.latest)) + '</p>' : '') +
      '<p class="ck3-ch-res">다음 예약 · ' + esc(res) + '</p>' +
    '</div>';
  }
  function renderChannels(){
    var host = $('#ck3PaneChannels');
    if (!host) return;
    var h = '<div class="ck3-sec-h"><h2 class="ck3-sec-t">채널 현황</h2><span class="ck3-asof">SNS 예약·전광판실</span></div>';

    /* ① 오늘 발행 — 완료 / 예정 / 미완료 */
    var rows = todayPubRows();
    var cnt = { done: 0, todo: 0, miss: 0 };
    for (var i = 0; i < rows.length; i++){ if (cnt[rows[i].state] != null) cnt[rows[i].state]++; }
    h += '<section class="ck3-block" aria-label="오늘 발행 현황">' +
      '<div class="ck3-block-h"><h3 class="ck3-block-t">오늘 발행</h3><span class="ck3-block-sub">' +
        esc(todayYmd().slice(5).replace('-', '/')) + ' · 완료 ' + cnt.done + ' · 예정 ' + cnt.todo + ' · 미완료 ' + cnt.miss + '</span></div>' +
      '<div class="ck3-pub-list">';
    if (!rows.length){
      h += '<p class="ck3-empty">오늘 예정된 발행이 없어요</p>';
    } else {
      for (var j = 0; j < rows.length; j++){
        var r = rows[j];
        var bcls = r.state === 'done' ? 'is-work' : (r.state === 'miss' ? 'is-req' : 'is-assign');
        h += '<div class="ck3-pub">' +
          '<div class="ck3-pub-top"><span class="ck3-pub-n">' + esc(r.name) + '</span>' +
            '<span class="ck3-pub-who">' + esc(r.who) + '</span>' +
            '<span class="ck3-badge ' + bcls + '">' + esc(r.stateLabel) + '</span></div>' +
          (r.note ? '<p class="ck3-pub-note">' + esc(stripEmoji(r.note)) + '</p>' : '') +
        '</div>';
      }
    }
    h += '</div></section>';

    /* ② 9채널 실측 숫자 — 공식 5 + 치어킹받네 4 */
    var S = window.CFO_SNS;
    h += '<section class="ck3-block" aria-label="9채널 실측 숫자">' +
      '<div class="ck3-block-h"><h3 class="ck3-block-t">9채널 실측 숫자</h3><span class="ck3-block-sub">실측 ' + esc((S && S.asof) || '') + '</span></div>';
    if (S && S.rows && S.rows.length){
      var off = [], bat = [];
      for (var k = 0; k < S.rows.length; k++){ if (S.rows[k].grp === 'official') off.push(S.rows[k]); else bat.push(S.rows[k]); }
      h += '<div class="ck3-grp-h">공식 치어킹코리아 ' + off.length + '채널</div><div class="ck3-chs">';
      for (var a = 0; a < off.length; a++) h += chRowHTML(off[a]);
      h += '</div><div class="ck3-grp-h">치어킹받네 ' + bat.length + '채널</div><div class="ck3-chs">';
      for (var b = 0; b < bat.length; b++) h += chRowHTML(bat[b]);
      h += '</div>';
    } else {
      h += '<p class="ck3-empty">채널 숫자를 불러오지 못했어요</p>';
    }
    h += '</section>';

    /* ③ 게시 문구 복사 */
    h += '<section class="ck3-block" aria-label="게시 문구 복사">' +
      '<div class="ck3-block-h"><h3 class="ck3-block-t">게시 문구 복사</h3><span class="ck3-block-sub">모든 공식 게시물 공통</span></div>' +
      '<div class="ck3-cap">' +
        '<div class="ck3-cap-h"><span class="ck3-cap-l">고정 첫 줄</span>' +
          '<button type="button" class="ck3-cap-btn" data-ck3-copy="ck3Cap1">복사</button></div>' +
        '<p class="ck3-cap-tx" id="ck3Cap1">' + esc('\uD83D\uDCE3 응원단장 한재권의 …') + '</p>' +
      '</div>' +
      '<div class="ck3-cap">' +
        '<div class="ck3-cap-h"><span class="ck3-cap-l">고정 댓글</span>' +
          '<button type="button" class="ck3-cap-btn" data-ck3-copy="ck3Cap2">복사</button></div>' +
        '<p class="ck3-cap-tx" id="ck3Cap2">' + esc('\uD83D\uDE06 보고 싶은 응원단장님이나 영상 아이디어가 있다면 댓글로 편하게 남겨 주세요! 너무 어려운 것만 아니면 뭐든 찍어 올게요!') + '</p>' +
      '</div>' +
      '<p class="ck3-pub-note">' + esc((S && S.rule) ? ('규칙 · ' + stripEmoji(S.rule)) : '') + '</p>' +
    '</section>';

    /* ④ 흥행 전광판 — 핵심 3줄 + 크게 보기 */
    var top = lsJson('ck_board_top', null), grow = lsJson('ck_board_growth', null), rec = lsJson('ck_board_record', null);
    h += '<section class="ck3-block" aria-label="흥행 전광판">' +
      '<div class="ck3-block-h"><h3 class="ck3-block-t">흥행 전광판</h3><span class="ck3-block-sub">공식 채널 실측만</span></div>' +
      '<div class="ck3-board-nums">';
    var bn = [top, grow, rec];
    for (var n = 0; n < bn.length; n++){
      var o = bn[n]; if (!o) continue;
      h += '<div class="ck3-board-num"><i>' + esc(o.label || '') + '</i><b>' + esc(o.value || '') + '</b>' +
           (o.sub ? '<span>' + esc(stripEmoji(o.sub)) + '</span>' : '') + '</div>';
    }
    h += '</div>' +
      '<button type="button" class="ck3-wide-btn" data-ck3-open="showtime">흥행 전광판 크게 보기</button>' +
    '</section>';

    host.innerHTML = h;
  }

  /* ── 탭4: 더보기 ─────────────────────────────────────────── */
  function renderMore(){
    var host = $('#ck3PaneMore');
    if (!host) return;
    var chev = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    /* 2026-12-26 대표님 지시: AI 영화감독실(영화방) 메뉴는 숨김 — 화면(#directorFull)·저장 키(ck_film_*)는 아카이브로 보존 */
    var items = [
      { key: 'finance', t: '정산·수익실', d: '월 1회 정산 — 공개 PWA에선 금액 비공개' },
      { key: 'aitick', t: 'AI 티 검사기', d: '별도 도구 — 초안을 붙여 넣으면 사람다움 점수' }
    ];
    var h = '<div class="ck3-sec-h"><h2 class="ck3-sec-t">더보기</h2><span class="ck3-asof">가끔 쓰는 방 · 도구</span></div><div class="ck3-more-list">';
    for (var i = 0; i < items.length; i++){
      h += '<button type="button" class="ck3-more" data-ck3-more="' + items[i].key + '">' +
        '<span class="ck3-more-tx"><b>' + esc(items[i].t) + '</b><span>' + esc(items[i].d) + '</span></span>' +
        '<span class="ck3-more-go">' + chev + '</span>' +
      '</button>';
    }
    h += '</div>';
    host.innerHTML = h;
  }

  /* ── 탭 이동 · history.pushState / popstate ─────────────── */
  function showTab(tab){
    if (tab !== 'today' && tab !== 'channels' && tab !== 'more') tab = 'today';
    HS.tab = tab;
    var panes = $$('.ck3-pane');
    for (var i = 0; i < panes.length; i++) panes[i].hidden = panes[i].getAttribute('data-ck3-pane') !== tab;
    var tabs = $$('.ck3-tab');
    for (var j = 0; j < tabs.length; j++){
      var on = tabs[j].getAttribute('data-ck3-tab') === tab;
      tabs[j].classList.toggle('on', on);
      tabs[j].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    var main = $('#ck3Main'); if (main) main.scrollTop = 0;
    if (tab === 'channels') renderChannels();
    if (tab === 'more') renderMore();
    updateHomeFab();
  }
  function goTab(tab){
    if (tab === 'meeting'){ openMeeting(); return; }
    if (tab === HS.tab){ var m = $('#ck3Main'); if (m) m.scrollTop = 0; return; }
    showTab(tab);
    try{ history.pushState({ ck3: tab === 'today' ? 'home' : 'tab', tab: tab }, ''); }catch(e){}
  }

  /* ── 회의방 (기존 Cloudflare Workers 임원진 회의방) ──────── */
  function latestExecMsgId(){
    var a = lsJson('ck_exec_room_msgs', []);
    if (!Array.isArray(a) || !a.length) return '';
    var m = a[a.length - 1];
    return String((m && (m.id || m.at)) || '');
  }
  function updateMeetDot(){
    var dot = $('#ck3MeetDot');
    if (!dot) return;
    var last = latestExecMsgId();
    var seen = lsGet(MEET_SEEN, '');
    dot.hidden = !last || last === seen;
  }
  function openMeeting(){
    var last = latestExecMsgId();
    if (last) lsSet(MEET_SEEN, last);
    updateMeetDot();
    if (window.CFO_LEGACY && CFO_LEGACY.openExec){ try{ CFO_LEGACY.openExec(); return; }catch(e){} }
    var b = document.querySelector('[data-perf-exec]');
    if (b) b.click();
  }
  function openShowtime(){
    if (window.OFFICE_SHOWTIME && OFFICE_SHOWTIME.open){ try{ OFFICE_SHOWTIME.open(); return; }catch(e){} }
    var b = document.getElementById('btnShowtime'); if (b) b.click();
  }
  function openFinance(){
    if (window.CFO_LEGACY && CFO_LEGACY.openRoom){ try{ CFO_LEGACY.openRoom('finance'); return; }catch(e){} }
    var b = document.querySelector('.chiproom[data-room="finance"]'); if (b) b.click();
  }
  function openAiTick(){
    if (window.CFO_LEGACY && CFO_LEGACY.openAiTick){ try{ CFO_LEGACY.openAiTick(); return; }catch(e){} }
    var b = document.getElementById('opsAiTickBtn'); if (b) b.click();
  }

  /* ── 🏠 사옥 바로가기 플로팅 버튼 (2026-12-26 대표님 지시) ─────────
     · 메인 '오늘·실행' 홈이 아닌 모든 탭(채널 현황 · 회의방 · 더보기)의 오른쪽 아래에 표시
       (회의방은 오버레이 #execFull 위 — 입력바 바로 위에 뜬다)
     · 오늘·실행 메인 홈에서만 숨김 · 풀스크린 방(전광판·정산·AI 티 등)이 덮고 있을 때도 숨김
     · 누르면 회의방 오버레이를 깔끔히 닫고 메인 홈(오늘·실행)으로 즉시 복귀 */
  var HOME_FAB_OVERLAYS = ['execFull', 'schedFull', 'chatFull', 'perfFull', 'snsFull', 'financeFull', 'opsFull', 'aiTickFull', 'showtimeFull', 'directorFull'];
  function homeFabInExec(){
    var ex = document.getElementById('execFull');
    return !!(ex && !ex.hidden);
  }
  function placeHomeFab(){
    var fab = $('#ck3HomeFab'); if (!fab) return;
    if (!homeFabInExec()){ fab.style.bottom = ''; return; }
    var ex = document.getElementById('execFull');
    var bar = ex.querySelector('.ex-inputbar');
    var pend = document.getElementById('execPending');
    var h = (bar ? bar.offsetHeight : 56) + ((pend && !pend.hidden) ? pend.offsetHeight : 0);
    fab.style.bottom = Math.round(h + 12) + 'px';
  }
  function updateHomeFab(){
    var fab = $('#ck3HomeFab'); if (!fab) return;
    var inExec = homeFabInExec();
    var show = inExec;
    if (!inExec && HS.tab !== 'today' && !HS.sheet){
      var blocked = false;
      for (var i = 0; i < HOME_FAB_OVERLAYS.length; i++){
        var el = document.getElementById(HOME_FAB_OVERLAYS[i]);
        if (el && !el.hidden) blocked = true;
      }
      if (!blocked) show = true;
    }
    fab.hidden = !show;
    if (show) placeHomeFab();
  }
  function goHomeFab(){
    if (homeFabInExec()){
      if (window.CFO_LEGACY && CFO_LEGACY.closeExecSilent){ try{ CFO_LEGACY.closeExecSilent(); }catch(e){} }
      else { var ex = document.getElementById('execFull'); if (ex) ex.hidden = true; }
    }
    if (HS.sheet) closeSheet(true);
    showTab('today');
    var main = $('#ck3Main'); if (main) main.scrollTop = 0;
    try{ history.replaceState({ ck3: 'home' }, ''); }catch(e){}
    updateHomeFab();
    toast('사옥 홈으로 돌아왔어요');
  }

  /* ── 복사 (앱 웹뷰에서도 되게 textarea + execCommand — 안 되면 길게 눌러 선택하도록 안내) ── */
  function copyText(txt, msg){
    txt = String(txt == null ? '' : txt);
    var done = function(){ toast(msg || '복사했어요 — 붙여넣기만 하세요'); };
    var ok = false;
    try{
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
      document.body.appendChild(ta);
      ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length);
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    }catch(e){ ok = false; }
    if (ok) done(); else toast('복사가 막혔어요 — 글자를 길게 눌러 선택해 주세요', true);
  }

  /* ── 실행 / 질문 / 빼기 ──────────────────────────────────── */
  function onCardsClick(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-ck3-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-ck3-act');
    var id = b.getAttribute('data-ck3-id') || '';
    var card = cardById(id);
    if (!card) return;
    if (!window.CFOQueue){ toast('실행 큐를 불러오지 못했어요 — 잠시 뒤 다시 눌러 주세요', true); return; }
    if (act === 'execute'){
      if (b.disabled) return;
      b.disabled = true;
      CFOQueue.execute(id).then(function(){
        toast('실행 요청을 큐에 넣었어요 — 배정됨(' + (card.owner || '담당') + ')');
      }).catch(function(){}).then(function(){ b.disabled = false; });
    } else if (act === 'question'){
      HS.target = id;
      updateAskTarget();
      var cards = $$('#ck3Cards .ck3-card');
      for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('is-target', cards[i].getAttribute('data-ck3-card') === id);
      var inp = $('#ck3AskInput');
      if (inp){
        try{ inp.focus(); }catch(err){}
        try{ inp.scrollIntoView({ block: 'nearest' }); }catch(err2){}
      }
    } else if (act === 'dismiss'){
      if (b.disabled) return;
      b.disabled = true;
      CFOQueue.dismiss(id).then(function(){
        toast('큐에서 빼서 보관했어요');
      }).catch(function(){}).then(function(){ b.disabled = false; });
    }
  }
  function onAskSubmit(e){
    if (e && e.preventDefault) e.preventDefault();
    var inp = $('#ck3AskInput');
    var txt = inp ? String(inp.value || '').trim() : '';
    if (!window.CFOQueue){ toast('질문 큐를 불러오지 못했어요 — 잠시 뒤 다시 눌러 주세요', true); return; }
    if (!HS.target){ toast('질문할 카드를 먼저 골라 주세요', true); return; }
    if (!txt){ toast('질문을 한 줄로 적어 주세요', true); if (inp) inp.focus(); return; }
    inp.value = '';
    CFOQueue.question(HS.target, txt).then(function(){
      toast('질문을 보냈어요 — 답변 대기중');
    }).catch(function(){});
  }

  /* ── 새로고침 ────────────────────────────────────────────── */
  function onRefresh(){
    var btn = $('#ck3Refresh');
    if (window.cfoHardRefresh){ if (btn) btn.classList.add('spin'); window.cfoHardRefresh(); return; }
    if (btn) btn.classList.add('spin');
    fetch('api/refresh', { cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(j){
        if (btn) btn.classList.remove('spin');
        if (j && j.as_of) HS.asOf = j.as_of;
        renderSync();
        renderTicker();
        renderToday();
        if (HS.tab === 'channels') renderChannels();
        if (window.CFOQueue) CFOQueue.refresh();
        toast('최신으로 새 불러왔어요');
      })
      .catch(function(){
        if (btn) btn.classList.remove('spin');
        toast('새로 불러오지 못했어요 — 잠시 뒤 다시 눌러 주세요', true);
      });
  }

  /* ── 이벤트 묶기 ─────────────────────────────────────────── */
  function bind(){
    if (HS.bound) return;
    HS.bound = true;

    var tabs = $$('.ck3-tab');
    for (var i = 0; i < tabs.length; i++){
      (function(b){
        b.addEventListener('click', function(){ goTab(b.getAttribute('data-ck3-tab')); });
      })(tabs[i]);
    }
    var ticker = $('#ck3Ticker');
    if (ticker) ticker.addEventListener('click', function(){ goTab('channels'); });
    var roster = $('#ck3Roster');
    if (roster) roster.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('[data-ck3-who]') : null;
      if (b) openSheet(b.getAttribute('data-ck3-who'));
    });
    var cards = $('#ck3Cards');
    if (cards) cards.addEventListener('click', onCardsClick);
    var form = $('#ck3AskForm');
    if (form) form.addEventListener('submit', onAskSubmit);
    var inp = $('#ck3AskInput');
    if (inp) inp.addEventListener('keydown', function(e){
      if (e.key === 'Enter'){ e.preventDefault(); onAskSubmit(e); }
    });
    var sheet = $('#ck3Sheet');
    if (sheet) sheet.addEventListener('click', function(e){
      if (e.target === sheet || (e.target && e.target.id === 'ck3SheetClose')) closeSheet();
    });
    var refresh = $('#ck3Refresh');
    if (refresh) refresh.addEventListener('click', onRefresh);
    var channels = $('#ck3PaneChannels');
    if (channels) channels.addEventListener('click', function(e){
      var t = e.target;
      if (!t || !t.closest) return;
      var cp = t.closest('[data-ck3-copy]');
      if (cp){
        var el = document.getElementById(cp.getAttribute('data-ck3-copy'));
        copyText(el ? (el.textContent || '').trim() : '', '복사했어요 — 붙여넣기만 하세요');
        return;
      }
      var ob = t.closest('[data-ck3-open]');
      if (ob && ob.getAttribute('data-ck3-open') === 'showtime'){ openShowtime(); return; }
    });
    var more = $('#ck3PaneMore');
    if (more) more.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('[data-ck3-more]') : null;
      if (!b) return;
      var k = b.getAttribute('data-ck3-more');
      if (k === 'finance') openFinance();
      else if (k === 'aitick') openAiTick();
    });

    /* 🏠 사옥 바로가기 플로팅 버튼 — 누르면 회의방 오버레이를 닫고 메인 홈(오늘·실행)으로 즉시 복귀 */
    var homeFab = $('#ck3HomeFab');
    if (homeFab) homeFab.addEventListener('click', goHomeFab);
    /* 회의방·풀스크린 방이 열리고 닫히면(hidden 속성 변화) 버튼을 다시 판단 */
    try{
      var mo = new MutationObserver(function(){ updateHomeFab(); });
      var watch = HOME_FAB_OVERLAYS.slice(); watch.push('ck3Sheet', 'execPending');
      for (var w = 0; w < watch.length; w++){
        var we = document.getElementById(watch[w]);
        if (we) mo.observe(we, { attributes: true, attributeFilter: ['hidden'] });
      }
    }catch(e){}
    /* 입력창이 커지거나 키보드가 올라오면 회의방 버튼 위치를 다시 맞춘다 */
    var exText = document.getElementById('execText');
    if (exText){
      exText.addEventListener('input', function(){ if (homeFabInExec()) placeHomeFab(); });
      exText.addEventListener('focus', function(){ setTimeout(placeHomeFab, 120); });
    }
    window.addEventListener('resize', function(){ if (homeFabInExec()) placeHomeFab(); });
    if (window.visualViewport){ try{ window.visualViewport.addEventListener('resize', function(){ if (homeFabInExec()) placeHomeFab(); }); }catch(e){} }

    /* 뒤로가기: 탭·팝업·이전 화면으로 돌아온다 (앱이 바로 닫히지 않게) */
    window.addEventListener('popstate', function(){
      var st = history.state || {};
      if (st.ck3 === 'sheet' && st.who){ openSheet(st.who, true); return; }
      if (HS.sheet) closeSheet(true);
      if (st.ck3 === 'tab' && st.tab){ showTab(st.tab); }
      else if (st.ck3 === 'home'){ showTab('today'); }
      else if (!st.ck3){
        /* 기존 풀스크린 방(cfoRoom · cfoExec · cfoShowtime …) 이 열려 있던 자리라면 탭은 그대로 둔다 */
        if (!st.cfoRoom && !st.cfoExec && !st.cfoShowtime && !st.cfoDirector && !st.cfoAiTick) showTab('today');
      }
    });

    /* 실행 큐가 바뀌면 카드·로스터·팝업을 다시 그린다 */
    if (window.CFOQueue && CFOQueue.subscribe){
      CFOQueue.subscribe(function(){
        try{
          renderToday();
          if (HS.sheet) renderSheet(HS.sheet);
          updateMeetDot();
        }catch(e){}
      });
    }
    window.addEventListener('storage', function(e){
      if (!e) return;
      if (e.key === 'ck_exec_room_msgs' || e.key === MEET_SEEN){ updateMeetDot(); return; }
      if (e.key === 'ck_pending_approvals' || e.key === 'ck_idea_runs' || e.key === 'ck_ceo_today'){
        renderTicker(); renderToday(); if (HS.sheet) renderSheet(HS.sheet);
      }
    });
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'visible'){ updateMeetDot(); renderSync(); }
    });
    setInterval(updateMeetDot, 15000);
  }

  function loadOfficeMeta(){
    fetch('api/load', { cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(j){
        if (j && j.as_of){
          HS.asOf = j.as_of;
          renderSync();
        }
      })
      .catch(function(){});
  }

  function boot(){
    try{ history.replaceState({ ck3: 'home' }, ''); }catch(e){}
    readState();
    buildRoster();
    renderTicker();
    renderSync();
    renderToday();
    bind();
    loadOfficeMeta();
    updateMeetDot();
    if (document.getElementById('ck3PaneChannels')) renderChannels();
    if (document.getElementById('ck3PaneMore')) renderMore();
    updateHomeFab();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
