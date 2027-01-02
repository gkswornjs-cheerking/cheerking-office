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
  /* 2026-12-30 대표님 지시: 화면에 백틱·마크다운 기호·화살표·cr 같은 축약어가 그대로 찍히지 않게 방어 정제 */
  function plainText(s){
    var t = String(s == null ? '' : s);
    t = t.replace(/`+/g, '').replace(/\*\*|__/g, '');
    t = t.replace(/^\s{0,3}#{1,6}\s*/gm, '');
    t = t.replace(/\s*(?:→|⇒|➔|➜|⟶)\s*/g, '에서 ');
    t = t.replace(/(\d[\d,\.]*)\s*cr\b/g, '$1 크레딧');
    t = t.replace(/[ \t]{2,}/g, ' ');
    return t.replace(/^\s+|\s+$/g, '');
  }
  function esc(s){
    return plainText(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /* 2026-12-30: href 등 URL 속성값 전용 — plainText() 정제를 타지 않는 순수 HTML 속성 이스케이프.
     (URL 의 '__'·'**'·'#'·'→'·'cr' 를 건드리면 드라이브 링크가 깨진다) */
  function escAttr(s){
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
  /* 2026-12-30 대표님 지시: 글자 수 자르기(…) 없음 — 전문을 그대로 보여 준다 */
  function shortTitle(s, n){
    return String(s == null ? '' : s);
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
    target: '',          /* 질문 대상 카드 id (선택된 카드) */
    askOpen: false,      /* 하단 질문 입력 바 펼침 — 카드를 선택했을 때만 true */
    detail: '',          /* 📋 상세 팝업에 열린 카드 id */
    detailScroll: 0,     /* 상세 팝업 열기 전 #ck3Main 스크롤 위치 (뒤로가기 복귀용) */
    detailExit: false,   /* 닫기(back) 로 들어온 popstate 를 '상세 닫힘'으로 처리하는 표식 */
    focusAsk: false,     /* 상세 팝업에서 [질문] → 닫고 질문 입력칸으로 포커스 */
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
      out.push({ id: cid, kind: 'approval', raw: raw, title: title, owner: it.who || '', detail: it.detail || '', tag: it.tag || '',
                 summary: it.summary || it.desc || it.note || '', status: it.status || '',
                 url: it.url || it.link || it.href || '', updatedAt: it.updatedAt || it.updated_at || '' });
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
        id: rid, kind: 'run', raw: r.text, title: titleOf(r.text),
        owner: r.byName || WHO_NAME[r.by] || '',
        detail: r.note || '',
        summary: r.summary || r.desc || '',
        status: r.status || '',
        question: r.question || '',
        answer: r.answer || '',
        url: r.url || r.link || r.resultUrl || '',
        updatedAt: r.updatedAt || '',
        requestedAt: r.requestedAt || '',
        tag: r.tag || ''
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
    /* 2026-12-29 대표님 지시: 헤더 '동기화' 시각은 옛 state 저장시각(19:36)이 아니라
       지금 화면에 뜀 최신 공통업무판(board)의 기준 시각을 보여 준다. */
    var bd = (typeof BD !== 'undefined' && BD && BD.data) ? String(BD.data.stamp || '') : '';
    var mb = bd.match(/(\d{1,2}):(\d{2})/);
    if (mb) return mb[1] + ':' + mb[2];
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
    var nums = m.match(/[\d,]+(?:\.\d+)?/g);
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
  /* ── 2026-12-26 카드 가독성 4건 ───────────────────────────────
     · 제목 2줄 말줄임 해제 · 1~2줄 요약 · 질문 바 선택 시만 · 카드 탭 → 큰 상세 팝업 */
  function cleanText(s){
    return String(s == null ? '' : s).replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
  }
  /* 괄호 밖의 ' · ' 기준으로 나눈다 — 상세 팝업의 목록 줄 */
  function splitTop(s){
    s = String(s == null ? '' : s);
    var out = [], buf = '', depth = 0, i, ch;
    for (i = 0; i < s.length; i++){
      ch = s.charAt(i);
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
      if (depth === 0 && s.substr(i, 3) === ' · '){ out.push(buf); buf = ''; i += 2; continue; }
      buf += ch;
    }
    if (buf) out.push(buf);
    var res = [];
    for (i = 0; i < out.length; i++){ var t = cleanText(out[i]); if (t) res.push(t); }
    return res;
  }
  /* 이모지(서로게이트 쌍·변형선택자)만 가볍게 걷어낸다 — 화살표(→)·괄호 등 글자는 그대로 둔다 */
  function stripEmojiSoft(s){
    s = String(s == null ? '' : s);
    s = s.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
    s = s.replace(/[\uFE0F\u200D\u20E3]/g, '');
    return s.replace(/ {2,}/g, ' ').trim();
  }
  /* 실행요청 진행 메모(note)를 '· YYYY-MM-DD HH:MM' 앞에서 기록별로 끊는다 */
  function parseNote(note){
    var txt = String(note || '').replace(/\r/g, '');
    var re = /[·•]?\s*(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})\s*:?/g, m, marks = [];
    while ((m = re.exec(txt))) marks.push({ start: m.index, end: m.index + m[0].length, at: m[1].slice(5).replace('-', '/') + ' ' + m[2] });
    var out = [], i;
    if (!marks.length){
      var rawLines = txt.split(/\n+/).map(function(x){ return cleanText(x).replace(/^[·•-]\s*/, ''); }).filter(Boolean);
      for (i = 0; i < rawLines.length; i++) out.push({ at: '', text: stripEmojiSoft(rawLines[i]) });
      return out;
    }
    if (marks[0].start > 0){
      var pre = cleanText(txt.slice(0, marks[0].start)).replace(/^[·•-]\s*/, '');
      if (pre) out.push({ at: '', text: stripEmojiSoft(pre) });
    }
    for (i = 0; i < marks.length; i++){
      var seg = txt.slice(marks[i].end, i + 1 < marks.length ? marks[i + 1].start : txt.length);
      var t = cleanText(seg).replace(/^[\s:·-]+/, '');
      out.push({ at: marks[i].at, text: stripEmojiSoft(t) });
    }
    return out;
  }
  /* 실행요청 진행 메모(note)에서 가장 최근 기록 한 줄을 뽑는다 */
  function latestNote(note){
    var recs = parseNote(note);
    if (!recs.length) return { at: '', text: '' };
    return recs[recs.length - 1];
  }
  /* 카드 제목 아래 1~2줄 핵심 요약 — 실제 state 데이터에서만 뽑는다 (허위 내용 금지) */
  function summaryOf(c){
    var src = '';
    if (c.kind === 'run'){
      if (c.summary) src = c.summary;
      else {
        var ln = latestNote(c.detail);
        if (ln.text) src = (c.status ? c.status + ' · ' : '') + (ln.at ? ln.at + ' — ' : '') + ln.text;
        else if (c.status) src = c.status + ' — 상세 메모가 아직 없어요';
      }
    } else {
      src = c.summary || c.detail || '';
    }
    if (!src && c.answer) src = '답변 · ' + c.answer;
    if (!src && c.status) src = c.status + ' — 상세 메모가 아직 없어요';
    if (!src) src = '상세 메모가 아직 없어요 — 카드를 눌러 확인하세요';
    return stripEmojiSoft(cleanText(src));
  }
  /* 카드·상세 팝업의 관련 링크(URL) — http(s) 주소만 */
  function collectLinks(c){
    var out = [], seen = {};
    function add(u){
      u = String(u || '').replace(/[.,;)\]]+$/, '');
      if (!/^https?:\/\//i.test(u)) return;
      if (seen[u]) return;
      seen[u] = 1; out.push(u);
    }
    add(c.url);
    var texts = [c.detail, c.summary, c.raw, c.answer, c.question], i, m, t, re;
    for (i = 0; i < texts.length; i++){
      t = String(texts[i] || '');
      re = /https?:\/\/[^\s<>"']+/g;
      while ((m = re.exec(t))) add(m[0]);
    }
    return out;
  }
  function hostOf(u){
    return String(u || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '');
  }
  function highlightTarget(){
    var cards = $$('#ck3Cards .ck3-card');
    for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('is-target', cards[i].getAttribute('data-ck3-card') === HS.target);
  }

  function cardHTML(c){
    var s = qSummary(c.id);
    var bd = badgeOf(c.id);
    var due = detectDue(c.title) || detectDue(c.detail);
    var meta = (c.status && c.status !== bd.label ? c.status + ' · ' : '') +
               '담당 ' + (c.owner || '미정') + ' · ' + (due ? '마감 ' + due : '마감 미정');
    var h = '<article class="ck3-card' + (HS.target === c.id ? ' is-target' : '') + '" data-ck3-card="' + esc(c.id) + '">' +
      '<div class="ck3-card-top">' +
        '<h3 class="ck3-card-t">' + esc(c.title) + '</h3>' +
        '<span class="ck3-badge ' + bd.cls + '">' + bd.label + '</span>' +
      '</div>' +
      '<p class="ck3-card-sum">' + esc(summaryOf(c)) + '</p>' +
      '<div class="ck3-card-metarow">' +
        '<p class="ck3-card-meta">' + esc(meta) + '</p>' +
        '<span class="ck3-card-more" aria-hidden="true">자세히 ›</span>' +
      '</div>' +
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
  /* 하단 질문 입력 바 — 카드를 선택([질문] 또는 카드를 누름)했을 때만 보인다 · 평소 숨김 */
  function updateAskTarget(){
    var vis = visibleCards();
    var found = false;
    for (var i = 0; i < vis.length; i++) if (vis[i].id === HS.target) found = true;
    if (!found){ HS.target = ''; HS.askOpen = false; }
    var show = !!(HS.askOpen && HS.target);
    var wrap = $('#ck3AskWrap');
    if (wrap) wrap.hidden = !show;
    var el = $('#ck3AskTo');
    if (el){
      var c = show ? cardById(HS.target) : null;
      el.textContent = c ? ('질문 대상 · ' + c.title) : '';
    }
  }

  /* ── 📋 카드 상세 팝업 (2026-12-26 대표님 지시: "상세설명이 크게 뜨게 해줘 누르면") ──
     · 카드 본문을 누르면 화면 90% 바텀시트 — 전체 제목 · 상태/담당 배지 · 상세 본문 · 관련 링크
     · 하단 큰 [실행 / 질문 / 빼기] · [닫기] X · 배경 탭 · 안드로이드 뒤로가기(pushState/popstate)
     · 뒤로가기로 닫히면 직전 '오늘·실행' 화면으로 스크롤 위치까지 그대로 복귀 */
  function renderDetail(){
    var id = HS.detail; if (!id) return;
    var c = cardById(id); if (!c) return;
    var s = qSummary(c.id);
    var bd = badgeOf(c.id);
    var due = detectDue(c.title) || detectDue(c.detail);
    var badge = $('#ck3DetailBadge');
    if (badge){ badge.className = 'ck3-badge ' + bd.cls; badge.textContent = bd.label; }
    var tt = $('#ck3DetailTitle'); if (tt) tt.textContent = c.title;
    /* ② 상태/담당 배지 */
    var chips = [];
    if (c.status) chips.push('<span class="ck3-detail-chip">' + esc(c.status) + '</span>');
    chips.push('<span class="ck3-detail-chip is-owner">담당 ' + esc(c.owner || '미정') + '</span>');
    chips.push('<span class="ck3-detail-chip">' + esc(due ? '마감 ' + due : '마감 미정') + '</span>');
    if (c.tag) chips.push('<span class="ck3-detail-chip">' + esc(c.tag) + '</span>');
    var up = String(c.updatedAt || '').match(/(\d{4})-(\d{2})-(\d{2})[T ](\d{2}:\d{2})/);
    if (up) chips.push('<span class="ck3-detail-chip">최신 ' + esc(up[2] + '/' + up[3] + ' ' + up[4]) + '</span>');
    var ch = $('#ck3DetailChips'); if (ch) ch.innerHTML = chips.join('');
    /* ③ 상세 설명 본문 */
    var dh = '';
    var rawDetail = String(c.detail || '').trim();
    if (c.kind === 'run' && rawDetail){
      var lines = parseNote(rawDetail);
      dh += '<p class="ck3-detail-label">진행 메모 (' + lines.length + '건)</p>';
      if (lines.length){
        dh += '<ul class="ck3-detail-list ck3-detail-log">';
        for (var i = 0; i < lines.length; i++){
          var ln = lines[i];
          var latest = (i === lines.length - 1) ? ' is-latest' : '';
          if (ln.at) dh += '<li class="' + latest.trim() + '"><b>' + esc(ln.at) + '</b>' + esc(ln.text) + '</li>';
          else dh += '<li class="' + latest.trim() + '">' + esc(ln.text) + '</li>';
        }
        dh += '</ul>';
      }
    } else if (rawDetail){
      var parts = splitTop(rawDetail);
      dh += '<p class="ck3-detail-label">상세 내용</p>';
      if (parts.length > 1){
        dh += '<ul class="ck3-detail-list">';
        for (var j = 0; j < parts.length; j++) dh += '<li>' + esc(stripEmojiSoft(parts[j])) + '</li>';
        dh += '</ul>';
      } else {
        dh += '<p class="ck3-detail-p">' + esc(stripEmojiSoft(rawDetail)) + '</p>';
      }
    } else {
      dh += '<p class="ck3-detail-label">상세 내용</p>' +
            '<p class="ck3-detail-p">아직 적힌 상세 내용이 없어요 — [질문]으로 담당에게 물어보세요.</p>';
    }
    if (c.question) dh += '<div class="ck3-detail-q"><b>질문</b>' + esc(c.question) + '</div>';
    if (c.answer) dh += '<div class="ck3-detail-q done"><b>답변</b>' + esc(c.answer) + '</div>';
    var q = s.question;
    if (q){
      if (q.answer) dh += '<div class="ck3-detail-q done"><b>내 질문 · 답변</b>' + esc(q.answer) + '</div>';
      else if (q.hasAnswer) dh += '<div class="ck3-detail-q done"><b>내 질문 · 답변 완료</b>원문은 피클 앱에서 확인해요</div>';
      else dh += '<div class="ck3-detail-q wait"><b>내 질문 · 답변 대기중</b>' + (q.text ? esc(q.text) : '') + '</div>';
    }
    var de = $('#ck3DetailDesc'); if (de) de.innerHTML = dh;
    /* ④ 관련 링크 — URL 이 있을 때만 (공개 PWA 문서 ID 가림은 빌드 scrub_links 가 그대로 적용) */
    var links = collectLinks(c);
    var lh = '';
    if (links.length){
      lh += '<p class="ck3-detail-label">관련 링크</p>';
      for (var k = 0; k < links.length; k++){
        lh += '<a class="ck3-detail-link" href="' + escAttr(links[k]) + '" target="_blank" rel="noopener noreferrer">' +
                '<span class="lk-t"><b>관련 링크 열기</b><span>' + esc(hostOf(links[k])) + '</span></span>' +
                '<span class="lk-go" aria-hidden="true">↗</span></a>';
      }
    }
    var le = $('#ck3DetailLinks'); if (le) le.innerHTML = lh;
    /* ⑤ 하단 큰 [실행 / 질문 / 빼기] */
    var acts = ['ck3DetailGo', 'ck3DetailAsk', 'ck3DetailDrop'];
    for (var a = 0; a < acts.length; a++){
      var ab = document.getElementById(acts[a]);
      if (ab) ab.setAttribute('data-ck3-id', c.id);
    }
  }
  function openDetail(id, fromPop){
    var c = cardById(id); if (!c) return;
    var main = $('#ck3Main');
    if (!HS.detail && main) HS.detailScroll = main.scrollTop || 0;
    HS.detail = id;
    HS.target = id; HS.askOpen = true;
    renderDetail();
    var el = $('#ck3Detail'); if (el) el.hidden = false;
    var sc = $('#ck3DetailScroll'); if (sc) sc.scrollTop = 0;
    highlightTarget();
    updateAskTarget();
    if (!fromPop){
      try{ history.pushState({ ck3: 'detail', ck3DetailModal: true, id: id }, ''); }catch(e){}
    }
  }
  function closeDetail(fromPop){
    var el = $('#ck3Detail');
    var open = !!HS.detail || (el && !el.hidden);
    if (!open) return;
    if (el) el.hidden = true;
    HS.detail = '';
    if (!fromPop){
      try{
        if (history.state && history.state.ck3 === 'detail'){
          HS.detailExit = true;
          history.back();
          return;
        }
      }catch(e){}
      restoreAfterDetail(history.state || {});
    }
  }
  function restoreAfterDetail(st){
    var main = $('#ck3Main');
    var y = HS.detailScroll || 0;
    st = st || {};
    if (st.ck3 === 'tab' && st.tab){ showTab(st.tab); }
    else if (st.ck3 === 'home'){ showTab('today'); }
    else if (!st.ck3){
      if (!st.cfoRoom && !st.cfoExec && !st.cfoShowtime && !st.cfoDirector && !st.cfoAiTick) showTab('today');
    }
    if (main) main.scrollTop = y;
    HS.detailScroll = 0;
    if (HS.focusAsk){
      HS.focusAsk = false;
      var inp = $('#ck3AskInput');
      if (inp){
        setTimeout(function(){
          try{ inp.focus(); }catch(e){}
          try{ inp.scrollIntoView({ block: 'nearest' }); }catch(e2){}
        }, 30);
      }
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
    highlightTarget();
    /* 상세 팝업이 열려 있으면 내용·배지도 같이 갱신 */
    if (HS.detail) renderDetail();
  }

  /* ── 탭2: 채널 현황 (2027-01-02 대표님 지시 개편 · 같은 날 증감 자동계산 보강) ──
     · 맨 위: 전날 대비 3줄 요약 카드 (1. 달라진 것 / 2. 오른 것 / 3. 모자란 것)
     · 오늘 발행: 1줄 배지 4건 (CFO_PUB 의 오늘 상태·메모)
     · 9채널: 2열 작은 타일 (채널명 · 숫자 · 전날 대비 ▲/▼ 증감 · 기준일)
     · 흥행 전광판은 통째로 뺐고, '게시 문구 복사'는 더보기 탭으로 옮겼다 (renderMore)
     · 데이터: state ck_ch_live — 없으면 아래 CH_LIVE_DEFAULT (2027-01-02 10:02~10:04 시트 채널현황 실측)
         · 11:10 · 18:10 동기화 때 시트 '채널현황' 실측을 api/board.channels 로 읽어 타일에 덮어쓴다 (chBoardMerge)
         · state ck_ch_snaps = { "YYYY-MM-DD": { "asof": "…", "vals": { "yt_ck": {"followers":…,"views":…}, … } } }
           날짜별 스냅샷 — 11:10·18:10 동기화(refresh_snapshots.py → channel_snaps.py)가 그날 실측을 쌓는다
     · 증감(2027-01-02 대표님 지시): 오늘 스냅샷의 팔로워 − 그 전날 스냅샷의 팔로워 를 자동 계산해
         ▲ +N명 / ▼ -N명 / 0명 으로 타일 + 3줄 요약에 띄운다.
         비교할 전날 스냅샷이 없으면(오늘 1/2) null → '—' (숫자를 지어내지 않는다). */
  var CH_LIVE_DEFAULT = {
    asof: '2027-01-02 10:04',
    base: '2027-01-02',
    source: '치비서 실측 (시트 채널현황)',
    /* 2027-01-02: 7채널 실측은 10:02~10:04에 다 들어왔다 — 남은 건 네이버 클립·블로그 2곳 공개 수치뿐 */
    pending: { seven: '', two: '네이버 클립·블로그 공개 수치 확인 전' },
    summary: {
      changed: '공식 「이런 시절이 있었네 03탄」 · @치어킹받네3D 「몇 살이냐고요? 무대사 버전」 새 공개 (1/1 19:00 · 7채널)',
      up: '',
      short: '네이버 클립·블로그 2곳 공개 수치 확인 전'
    },
    tiles: [
      { id: 'yt_ck', grp: 'official', plat: '유튜브', handle: '@치어킹코리아',
        main: '팔로워 6,170명', sub: '누적 1,770,808회 · 오늘 발행 0 · 실측(공개 구독 반올림)',
        delta: '', dir: 'none', asof: '2027-01-02 10:04' },
      { id: 'ig_ck', grp: 'official', plat: '인스타', handle: '@cheerking_korea',
        main: '팔로워 3,663명', sub: '오늘 발행 0 · 부분 실측',
        delta: '', dir: 'none', asof: '2027-01-02 10:03' },
      { id: 'th_ck', grp: 'official', plat: '스레드', handle: '@cheerking_korea',
        main: '팔로워 790명', sub: '오늘 발행 0 · 부분 실측',
        delta: '', dir: 'none', asof: '2027-01-02 10:02' },
      { id: 'clip_ck', grp: 'official', plat: '네이버 클립', handle: '@cheerking_korea',
        main: '미집계', sub: '공개 수치 확인 전',
        delta: '—', dir: 'none', asof: '' },
      { id: 'blog_ck', grp: 'official', plat: '네이버 블로그', handle: '단체아이디',
        main: '미집계', sub: '공개 수치 확인 전',
        delta: '—', dir: 'none', asof: '' },
      { id: 'yt_batne', grp: 'batne', plat: '유튜브', handle: '@치어킹받네3D',
        main: '누적 40회', sub: '누적 40회 · 오늘 발행 0 · 부분 실측',
        delta: '', dir: 'none', asof: '2027-01-02 10:04' },
      { id: 'ig_batne', grp: 'batne', plat: '인스타', handle: '@cheerking_batne',
        main: '팔로워 161명', sub: '오늘 발행 0 · 부분 실측',
        delta: '', dir: 'none', asof: '2027-01-02 10:03' },
      { id: 'th_batne', grp: 'batne', plat: '스레드', handle: '@cheerking_batne',
        main: '팔로워 4명', sub: '오늘 발행 0 · 부분 실측',
        delta: '', dir: 'none', asof: '2027-01-02 10:03' },
      { id: 'tt_batne', grp: 'batne', plat: '틱톡', handle: '@.cheerking',
        main: '팔로워 0명', sub: '오늘 발행 0 · 부분 실측',
        delta: '', dir: 'none', asof: '2027-01-02 10:02' }
    ]
  };
  function chLive(){
    var o = lsJson('ck_ch_live', null);
    if (o && o.tiles && o.tiles.length) return o;
    return CH_LIVE_DEFAULT;
  }
  /* 숫자 꺼내기 — "6170" · "+29" · "▲ +29명" · "-3회" → 숫자 (없거나 숫자가 아니면 null) */
  function chNumOf(v){
    if (typeof v === 'number') return isFinite(v) ? v : null;
    var s = String(v == null ? '' : v).replace(/[\s,]/g, '').replace(/[▲△]/g, '+').replace(/▼/g, '-').replace(/[−–—]/g, '-').replace(/(명|회|편)$/g, '');
    s = s.replace(/^\++/, '+').replace(/^-+/, '-');
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(s)) return null;
    return Number(s);
  }
  /* 증감 표기 — 2027-01-02 대표님 지시: ▲ +N명 / ▼ -N명 / 0명 */
  function chDeltaText(d, unit){
    if (d > 0) return '▲ +' + chFmt(d) + unit;
    if (d < 0) return '▼ -' + chFmt(d) + unit;
    return '0' + unit;
  }
  function chDirOf(d){ return d > 0 ? 'up' : (d < 0 ? 'down' : 'none'); }
  function chShortDate(ymd){
    var m = String(ymd || '').match(/^\d{4}-(\d{2})-(\d{2})$/);
    return m ? (Number(m[1]) + '/' + Number(m[2])) : String(ymd || '');
  }
  /* 내일 날짜 M/D — KST 기준 (스냅샷이 아직 없을 때 '내일(M/D)부터 자동 표시' 문구에 쓴다) */
  function chTomorrowMD(){
    var d = new Date(Date.now() + 9 * 3600 * 1000 + 24 * 3600 * 1000);
    return (d.getUTCMonth() + 1) + '/' + d.getUTCDate();
  }
  function chName(t){
    var who = (t && t.grp === 'official') ? '공식' : '받네';
    return who + ' ' + ((t && t.plat) || '');
  }
  /* 2027-01-02: 시트 '채널현황' 탭에 치비서 7채널 실측이 올라오면 자동 반영 (api/board 의 channels)
     · 시트에 '전일대비 구독·팔로워 / 전일대비 누적조회'가 적혀 있으면 그 숫자를 ▲ +N명 / ▼ -N명 / 0명 으로
     · 적혀 있지 않으면 '' → 타일은 '—' (지난 측정 때의 옛 증감 숫자를 그대로 남기지 않는다) */
  function chBoardMerge(live){
    var b = (BD && BD.data && BD.data.channels) || null;
    if (!b || !b.rows || !b.rows.length) return live;
    var byTile = {}, n = 0, asof = '';
    for (var i = 0; i < b.rows.length; i++){
      var r = b.rows[i];
      if (!r || !r.measured || !r.tile) continue;
      byTile[r.tile] = r;
      var at = r.date ? (r.date + (r.measureAt ? ' ' + r.measureAt : '')) : (r.measureAt || '');
      if (at > asof) asof = at;
      n++;
    }
    if (!n) return live;
    var out = {
      asof: asof || live.asof, base: live.base,
      source: '시트 채널현황 실측',
      pending: live.pending, summary: live.summary, tiles: []
    };
    var tiles = live.tiles || [];
    for (var t = 0; t < tiles.length; t++){
      var tile = tiles[t], r2 = byTile[tile.id];
      if (!r2){ out.tiles.push(tile); continue; }
      var nt = JSON.parse(JSON.stringify(tile));
      var foll = chNumOf(r2.followers), views = chNumOf(r2.views);
      if (foll !== null) nt.main = '팔로워 ' + chFmt(foll) + '명';
      else if (views !== null) nt.main = '누적 ' + chFmt(views) + '회';
      var subs = [];
      if (views !== null) subs.push('누적 ' + chFmt(views) + '회');
      if (r2.todayPub) subs.push('오늘 발행 ' + r2.todayPub);
      if (r2.status) subs.push(r2.status);
      if (subs.length) nt.sub = subs.join(' · ');
      nt.delta = ''; nt.dir = 'none';
      var df = chNumOf(r2.dFollowers), dv = chNumOf(r2.dViews);
      if (df !== null){ nt.delta = chDeltaText(df, '명'); nt.dir = chDirOf(df); }
      else if (dv !== null){ nt.delta = chDeltaText(dv, '회'); nt.dir = chDirOf(dv); }
      nt.asof = r2.date ? (r2.date + (r2.measureAt ? ' ' + r2.measureAt : '')) : (r2.measureAt || tile.asof || '');
      out.tiles.push(nt);
    }
    return out;
  }
  function chSnaps(){
    var o = lsJson('ck_ch_snaps', null);
    return (o && typeof o === 'object' && !(o instanceof Array)) ? o : {};
  }
  function chFmt(n){
    var s = String(Math.abs(Number(n)));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function chShortAsOf(s){
    var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}:\d{2}))?/);
    if (!m) return String(s || '');
    return Number(m[2]) + '/' + Number(m[3]) + (m[4] ? ' ' + m[4] : '');
  }
  /* 스냅샷(ck_ch_snaps)으로 전날 대비 증감 계산 — 비교할 전날 스냅샷이 있을 때만. 없으면 null
     · 순서: 팔로워(명) 먼저 → 없으면 누적 조회(회)
     · 오늘 스냅샷(snaps[base])과 그보다 앞선 가장 최근 날짜 스냅샷의 같은 숫자를 뺀다 = '오늘 팔로워 − 전일 팔로워' */
  var CH_SNAP_METRICS = [['followers', '명'], ['views', '회']];
  function chSnapDelta(t, snaps, base){
    if (!t || !t.id || !snaps || !base) return null;
    var dates = [], k;
    for (k in snaps){ if (Object.prototype.hasOwnProperty.call(snaps, k) && /^\d{4}-\d{2}-\d{2}$/.test(k)) dates.push(k); }
    dates.sort();
    var prevKey = '';
    for (var i = 0; i < dates.length; i++){ if (dates[i] < base) prevKey = dates[i]; }
    if (!prevKey || !snaps[base] || !snaps[base].vals) return null;
    var cur = snaps[base].vals[t.id] || {};
    var old = (snaps[prevKey].vals || {})[t.id] || {};
    for (var j = 0; j < CH_SNAP_METRICS.length; j++){
      var f = CH_SNAP_METRICS[j][0];
      if (typeof cur[f] !== 'number' || typeof old[f] !== 'number') continue;
      var d = cur[f] - old[f];
      return { d: d, text: chDeltaText(d, CH_SNAP_METRICS[j][1]), dir: chDirOf(d), key: f, prevKey: prevKey, prev: old[f], cur: cur[f] };
    }
    return null;
  }
  /* 상단 3줄 요약 — 스냅샷 증감이 계산되면 그 숫자(▲ +N명 / ▼ -N명 / 0명)로 2·3번 줄을 다시 만든다.
     계산된 증감이 하나도 없으면(오늘 1/2 — 비교할 어제 값 없음) 2번 줄은 '비교할 어제 값 없음 — 내일(1/3)부터 자동 표시' */
  function chSummaryOf(live, snaps, base){
    var s = (live && live.summary) || {};
    var tiles = (live && live.tiles) || [];
    var ups = [], downs = [], zeros = [], miss = [], any = false, prevKey = '';
    for (var i = 0; i < tiles.length; i++){
      var t = tiles[i];
      var dd = chSnapDelta(t, snaps, base);
      if (dd){
        any = true; if (dd.prevKey) prevKey = dd.prevKey;
        if (dd.d > 0) ups.push(chName(t) + ' ' + dd.text);
        else if (dd.d < 0) downs.push(chName(t) + ' ' + dd.text);
        else zeros.push(chName(t));
      }
      if (/^미집계/.test(String(t.main || ''))) miss.push(chName(t));
    }
    var shortTxt = s.short || (miss.length ? '미집계 — ' + miss.join(', ') : '모자란 채널 없음');
    if (!any){
      return {
        changed: s.changed || '',
        up: '비교할 어제 값 없음 — 내일(' + chTomorrowMD() + ')부터 자동 표시',
        short: shortTxt
      };
    }
    var l3 = shortTxt ? [shortTxt] : [];
    if (downs.length) l3.push(downs.join(' · '));
    if (zeros.length) l3.push('그대로 0명: ' + zeros.join(', '));
    return {
      changed: s.changed || ('전일(' + chShortDate(prevKey) + ') 대비 ' + (ups.length + downs.length + zeros.length) + '개 채널 비교'),
      up: ups.length ? ups.join(' · ') : '오른 채널 없음',
      short: l3.join(' · ')
    };
  }
  function chTileHTML(t, snaps, base){
    var delta = String(t.delta || ''), dir = String(t.dir || 'none');
    var sd = chSnapDelta(t, snaps, base);
    if (sd){ delta = sd.text; dir = sd.dir; }
    var cls = dir === 'up' ? ' is-up' : (dir === 'down' ? ' is-down' : '');
    var unk = /^미집계/.test(String(t.main || ''));
    return '<article class="ch-tile' + cls + (unk ? ' is-unk' : '') + '" data-ch-id="' + escAttr(t.id || '') + '">' +
      '<div class="ch-t-top"><b class="ch-t-name">' + esc(t.plat || '') + '</b><span class="ch-t-hd">' + esc(t.handle || '') + '</span></div>' +
      '<div class="ch-t-num">' + esc(t.main || '-') + '</div>' +
      (t.sub ? '<div class="ch-t-sub">' + esc(t.sub) + '</div>' : '') +
      '<div class="ch-t-foot"><span class="ch-t-delta">' + esc(delta || '—') + '</span>' +
        (unk ? '' : '<span class="ch-t-asof">기준 ' + esc(chShortAsOf(t.asof || '')) + '</span>') +
      '</div>' +
    '</article>';
  }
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
    var label = { done: '완료', todo: '예정', miss: '미완료', wait: '확인 대기' };
    for (var i = 0; i < P.channels.length; i++){
      var ch = P.channels[i];
      var slot = null;
      for (var j = 0; j < ch.slots.length; j++) if (ch.slots[j].dow === dow) slot = ch.slots[j];
      var key = 'ck_pub_' + ch.id + '_' + ymd;
      var st = lsGet(key, '');
      if (st !== 'todo' && st !== 'done' && st !== 'miss' && st !== 'wait') st = (P.def && P.def[key]) || '';
      /* 2026-12-29: 주간 고정 칸이 없는 채널(예: 치어킹코리아 공식 4채널)은
         오늘 상태·메모가 명시된 날에만 보인다 */
      if (!slot && !st && !(P.note && P.note[key])) continue;
      if (st !== 'todo' && st !== 'done' && st !== 'miss' && st !== 'wait') st = 'todo';
      out.push({
        name: ch.name, who: ch.who, lab: (slot && slot.lab) || ch.meta || '', state: st,
        stateLabel: label[st] || st,
        note: (P.note && P.note[key]) || ''
      });
    }
    return out;
  }
  function renderChannels(){
    var host = $('#ck3PaneChannels');
    if (!host) return;
    var live = chLive();
    /* 2027-01-02: 시트 '채널현황' 탭에 치비서 실측이 올라와 있으면 그 값을 우선 반영 */
    live = chBoardMerge(live);
    var snaps = chSnaps();
    /* 오늘(KST) 스냅샷이 있으면 오늘 ↔ 그 전날 스냅샷을 비교한다. 없으면 live.base (오늘 1/2 은 비교할 전날이 없어 '—') */
    var today = todayYmd();
    var base = snaps[today] ? today : String(live.base || today);
    var h = '<div class="ck3-sec-h"><h2 class="ck3-sec-t">채널 현황</h2><span class="ck3-asof">실측 ' + esc(live.asof || '') + '</span></div>';

    /* ① 전날 대비 3줄 요약 카드 — 스냅샷 증감이 계산되면 그 숫자로 다시 만든다 */
    var sm = chSummaryOf(live, snaps, base);
    h += '<section class="ch-sum" aria-label="전날 대비 요약">' +
      '<div class="ch-sum-h"><b>전날 대비 요약</b><span>' + esc(live.asof ? ('실측 ' + live.asof) : '') + '</span></div>' +
      '<ol class="ch-sum-l">' +
        '<li><i>1</i><div><b>달라진 것</b><span>' + esc(sm.changed) + '</span></div></li>' +
        '<li><i>2</i><div><b>오른 것</b><span>' + esc(sm.up) + '</span></div></li>' +
        '<li><i>3</i><div><b>모자란 것</b><span>' + esc(sm.short) + '</span></div></li>' +
      '</ol>' +
    '</section>';

    /* ② 오늘 발행 — 4건을 1줄 배지로 압축 */
    var rows = todayPubRows();
    var cnt = { done: 0, todo: 0, miss: 0, wait: 0 };
    for (var i = 0; i < rows.length; i++){ if (cnt[rows[i].state] != null) cnt[rows[i].state]++; }
    h += '<section class="ck3-block" aria-label="오늘 발행 현황">' +
      '<div class="ck3-block-h"><h3 class="ck3-block-t">오늘 발행</h3><span class="ck3-block-sub">' +
        esc(todayYmd().slice(5).replace('-', '/')) + ' · 완료 ' + cnt.done + ' · 예정 ' + cnt.todo + ' · 미완료 ' + cnt.miss +
        (cnt.wait ? ' · 확인 대기 ' + cnt.wait : '') + '</span></div>';
    if (!rows.length){
      h += '<p class="ck3-empty">오늘 예정된 발행이 없어요</p>';
    } else {
      h += '<div class="ch-pub1" aria-label="오늘 발행 상태">';
      for (var j = 0; j < rows.length; j++){
        var r = rows[j];
        var bcls = r.state === 'done' ? 'is-work' : (r.state === 'miss' ? 'is-req' : (r.state === 'wait' ? 'is-wait' : 'is-assign'));
        h += '<span class="ch-pb"><b>' + esc(r.name) + '</b><em class="ck3-badge ' + bcls + '">' + esc(r.stateLabel) + '</em></span>';
      }
      h += '</div>';
      var notes = [];
      for (var n = 0; n < rows.length; n++){
        if (rows[n].note && rows[n].state !== 'done') notes.push(rows[n].name + ' · ' + stripEmoji(rows[n].note));
      }
      if (notes.length) h += '<p class="ch-pubnote">' + esc(notes.join(' / ')) + '</p>';
    }
    h += '</section>';

    /* ③ 9채널 — 큰 카드 대신 2열 작은 타일 (채널명 · 숫자 · 전날 대비 ▲/▼ 증감 · 기준일) */
    var tiles = live.tiles || [];
    var off = [], bat = [];
    for (var a = 0; a < tiles.length; a++){ if (tiles[a].grp === 'official') off.push(tiles[a]); else bat.push(tiles[a]); }
    h += '<section class="ck3-block" aria-label="9채널 실측 숫자">' +
      '<div class="ck3-block-h"><h3 class="ck3-block-t">9채널</h3><span class="ck3-block-sub">' +
        esc(live.source || '') + '</span></div>';
    if (!tiles.length){
      h += '<p class="ck3-empty">채널 숫자를 불러오지 못했어요</p>';
    } else {
      h += '<div class="ch-grp">공식 치어킹코리아 ' + off.length + '채널</div><div class="ch-grid">';
      for (var b = 0; b < off.length; b++) h += chTileHTML(off[b], snaps, base);
      h += '</div><div class="ch-grp">치어킹받네 ' + bat.length + '채널</div><div class="ch-grid">';
      for (var c = 0; c < bat.length; c++) h += chTileHTML(bat[c], snaps, base);
      h += '</div>';
      /* 하단 안내 — 2027-01-02: 이미 7채널 실측이 10:02~10:04에 다 들어왔으므로 옛 '반영 대기' 문구를 지운다.
         비교할 전날 스냅샷이 없으면 '내일(1/3)부터 전일 대비 증감 자동 표시', 계산되면 그 스냅샷 날짜를 밝힌다 */
      var anyDelta = false, prevKey = '';
      for (var q = 0; q < tiles.length; q++){
        var qd = chSnapDelta(tiles[q], snaps, base);
        if (qd){ anyDelta = true; prevKey = qd.prevKey || ''; break; }
      }
      h += '<p class="ch-foot">' + esc('수치는 치비서 실측 그대로 · ' +
        (anyDelta ? ('전일 대비 증감은 전일(' + chShortDate(prevKey) + ') 스냅샷과 비교해 자동 계산') : ('내일(' + chTomorrowMD() + ')부터 전일 대비 증감 자동 표시')) +
        ' · 네이버 클립·블로그 2곳 공개 수치 확인 전') + '</p>';
    }
    h += '</section>';

    host.innerHTML = h;
  }

  /* ══════════════════════════════════════════════════════════════════════
     📋 공통업무판 (2026-12-28 대표님 확정 — 하단 1번 칸 '공통업무판' 이 기본 첫 화면)
     · 데이터: fetch('api/board')
         - 피클 미니앱: 시트를 그때그때 읽는다 (gog 읽기 전용 · 2분 캐시)
         - 공개 PWA: 배포 때 구운 data/board.json 스냅샷
     · 4탭: 결재함(기본) · 업무현황 · 숫자판 · 아이디어 (2026-12-28 아이디어 탭 추가 · 2027-01-02 '할 일'→'업무현황')
     · 결재함 [승인] / [보완 필요]: 이 기기(localStorage)에 먼저 적고,
         - 피클 앱(방 토큰 있음): Workers 실행 큐에도 기록
         - Apps Script 자동 반영 주소(ck_board_sync_url)가 있으면 구글 시트에도 기록
         - 누르면 카드 상단에 큰 배지 ✅ 승인 완료 / 🛠 보완 요청 완료 (2026-12-28 대표님 확정)
         - 그 아래 작은 글씨로 사실만: '시트 자동 반영 완료' 또는 '치킹이가 시트에 반영 예정'
         - 옛 저장값 decision:'보류' 도 화면에는 '🛠 보완 요청 완료'로 호환 표시
     · 기존 '오늘 결정·실행' 실행 큐(#ck3QueueSec · 실행/질문/빼기)는 토글로 그대로 보존
     ══════════════════════════════════════════════════════════════════════ */
  var BD = {
    data: null, tab: 'approve', cat: 'all', status: 'all',
    full: false, queue: false, loading: false, err: ''
  };
  var BD_DEC_KEY = 'ck_board_decisions';
  /* 2026-12-29 🏛️ 지원사업 '검토중' 카드 [승인 · 준비 시작] 로컬 기록 (평소대로 기기에 먼저 적는다) */
  var GT_AP_KEY = 'ck_grant_approvals';
  var BD_SYNC_KEY = 'ck_board_sync_url';
  var BD_CAT_LABEL = { money: '돈 쓰는 일', send: '밖으로 보내는 일', sns: 'SNS에 올리는 일', inner: '내부 결정' };
  var BD_CAT_ICON = { money: '💰', send: '📤', sns: '📱', inner: '📋' };
  var BD_ST_CLS = { '승인대기': 'is-wait', '검수중': 'is-check', '할일': 'is-todo', '실행완료': 'is-done', '보류': 'is-hold', '작업중': 'is-work', '진행중': 'is-work' };
  var BD_STATUS_ORDER = ['승인대기', '검수중', '진행중', '작업중', '할일', '실행완료', '보류'];

  /* ══════════════════════════════════════════════════════════════════════
     ④ 아이디어 탭 (2026-12-28 대표님 지시 — 공통업무판 4번째 탭)
     · 데이터: localStorage 의 ck_idea_* 카드 + api/load 의 회의실 문서 제안(ideas)
       - 카드 모양·저장 키는 예전 업무상황실(ops.js) 과 100% 같다:
           ck_idea_<id> 카드 · ck_idea_runs(실행요청 배열) · ck_idea_details(관심 아이디어 배열)
     · 🚀 이거 실행 → ck_idea_runs 에 '실행 요청됨' 추가 + 카드 숨김(hiddenByRun) + ck_idea_run
     · ✍️ 대표님의견 → ck_idea_details 에 kind:'ask' 추가 + 카드 숨김(hiddenByDetail) + ck_idea_ask
     · 🗑️ 빼기 → 한 번 더 확인 → 카드 hidden:true
     · 문서 제안과 저장본이 같은 글이면(docKey = 본문 해시) 한 장만 보인다.
     ══════════════════════════════════════════════════════════════════════ */
  var IDEA = { doc: [], list: [], byId: {} };
  var IDEA_PREFIX = 'ck_idea_';
  var IDEA_RESERVED = { run: 1, runs: 1, ask: 1, detail: 1, details: 1 };
  var IDEA_STATUS = ['아이디어', '검토중', '실행'];
  var IDEA_PROPOSERS = [
    { id: 'ceo', name: '대표님', color: '#8B5A33' },
    { id: 'chiking', name: '치킹이', color: '#F472B6' },
    { id: 'chibujang', name: '치부장', color: '#3B82F6' },
    { id: 'chibiseo', name: '치비서', color: '#10B981' },
    { id: 'chipro', name: '치프로', color: '#D97706' },
    { id: 'chisiljang', name: '치실장', color: '#8B5CF6' },
    { id: 'chikeuli', name: '치클이', color: '#E87A5D' }
  ];
  var IDEA_LEGACY_PROPOSERS = [
    { id: 'chirongi', name: '치록이', color: '#5B5BD6' }
  ];

  function ideaKeyOf(text){
    var s = String(text || '').replace(/\s+/g, ' ').trim(), h = 0;
    for (var i = 0; i < s.length; i++){ h = (h * 31 + s.charCodeAt(i)) | 0; }
    return 'h' + (h >>> 0).toString(36);
  }
  function ideaProposerOf(obj){
    if (!obj) return null;
    var keys = [obj.by, obj.ai], i, j;
    for (i = 0; i < keys.length; i++){
      var k = String(keys[i] || '').trim();
      if (!k) continue;
      for (j = 0; j < IDEA_PROPOSERS.length; j++) if (IDEA_PROPOSERS[j].id === k || IDEA_PROPOSERS[j].name === k) return IDEA_PROPOSERS[j];
      for (j = 0; j < IDEA_LEGACY_PROPOSERS.length; j++) if (IDEA_LEGACY_PROPOSERS[j].id === k || IDEA_LEGACY_PROPOSERS[j].name === k) return IDEA_LEGACY_PROPOSERS[j];
    }
    var nm = String(obj.name || obj.title || '');
    for (i = 0; i < IDEA_PROPOSERS.length; i++) if (nm.indexOf(IDEA_PROPOSERS[i].name) >= 0) return IDEA_PROPOSERS[i];
    for (i = 0; i < IDEA_LEGACY_PROPOSERS.length; i++) if (nm.indexOf(IDEA_LEGACY_PROPOSERS[i].name) >= 0) return IDEA_LEGACY_PROPOSERS[i];
    return null;
  }
  function ideaWhoOf(it){
    var p = ideaProposerOf(it);
    return { id: p ? p.id : '', name: p ? p.name : String((it && it.name) || '회의실'), color: p ? p.color : '#94A3B8' };
  }
  function ideaIdentOf(o){
    if (!o) return '';
    return String(o.docKey || '').trim() || ideaKeyOf(o.text);
  }
  function ideaEntries(){
    var out = [];
    try{
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (!k || k.indexOf(IDEA_PREFIX) !== 0) continue;
        var suffix = k.slice(IDEA_PREFIX.length);
        if (IDEA_RESERVED[suffix]) continue;
        var o = null;
        try{ o = JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ o = null; }
        if (!o || typeof o !== 'object' || Object.prototype.toString.call(o) === '[object Array]' || !o.text) continue;
        out.push({ key: k, rec: o, ident: ideaIdentOf(o) });
      }
    }catch(e){}
    return out;
  }
  function ideaEntryOf(it){
    if (!it) return null;
    var list = ideaEntries(), i;
    var ident = it.docKey || ideaKeyOf(it.text);
    var text = String(it.text || '').trim();
    for (i = 0; i < list.length; i++) if (it.id && list[i].rec.id === it.id) return list[i];
    for (i = 0; i < list.length; i++) if (list[i].ident === ident) return list[i];
    for (i = 0; i < list.length; i++) if (String(list[i].rec.text || '').trim() === text) return list[i];
    return null;
  }
  function ideaSaveItem(o, key){
    if (!o || !o.text) return null;
    if (!o.id) o.id = 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
    if (!key){
      var e = ideaEntryOf(o);
      key = e ? e.key : (IDEA_PREFIX + o.id);
    }
    lsSet(key, JSON.stringify(o));
    return o;
  }
  /* 카드 하나를 손본다 — 없으면 처음 저장한다. over.hidden 이면 같은 아이디어의 다른 칸까지 함께 숨긴다 */
  function ideaTouch(it, over){
    if (!it) return null;
    var text = String(it.text || '').trim();
    if (!text) return null;
    var ident = it.docKey || ideaKeyOf(text);
    var hit = ideaEntryOf(it), o, key;
    if (hit){
      o = hit.rec;
      key = hit.key;
      if (it.docKey && !o.docKey) o.docKey = it.docKey;
    } else {
      o = {
        id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        by: it.by || '',
        cat: it.cat || '',
        status: it.status || IDEA_STATUS[0],
        text: text,
        made: it.made || new Date().toISOString()
      };
      if (it.docKey || it.doc) o.docKey = it.docKey || ident;
      key = IDEA_PREFIX + o.id;
    }
    if (over){ for (var k in over){ if (Object.prototype.hasOwnProperty.call(over, k)) o[k] = over[k]; } }
    ideaSaveItem(o, key);
    if (over && over.hidden){
      var byRun = Object.prototype.hasOwnProperty.call(over, 'hiddenByRun');
      var byDetail = Object.prototype.hasOwnProperty.call(over, 'hiddenByDetail');
      var hk = ideaKeyOf(text);
      ideaEntries().forEach(function(e2){
        if (e2.key === key || e2.rec.hidden) return;
        if (e2.ident !== ident && ideaKeyOf(e2.rec.text) !== hk) return;
        e2.rec.hidden = true;
        if (byRun) e2.rec.hiddenByRun = over.hiddenByRun;
        if (byDetail) e2.rec.hiddenByDetail = over.hiddenByDetail;
        ideaSaveItem(e2.rec, e2.key);
      });
    }
    return o;
  }

  /* ── 🚀 실행요청(ck_idea_runs) 읽기 — ops.js normalizeRun 과 같은 규칙 ── */
  function ideaRawRuns(){
    var raw = lsGet('ck_idea_runs', '');
    if (!raw) return [];
    try{
      var a = JSON.parse(raw);
      return Array.isArray(a) ? a.filter(function(x){ return x && typeof x === 'object'; }) : [];
    }catch(e){ return []; }
  }
  function ideaSaveRuns(arr){ lsSet('ck_idea_runs', JSON.stringify(arr || [])); }
  function ideaNormalizeRun(o, i){
    if (!o || typeof o !== 'object') return null;
    var text = String(o.text || o.idea || o.title || '').trim();
    if (!text) return null;
    var st = String(o.status || '').trim(), status = '실행 요청됨';
    if (st === '보관' || /보관|보류|archive/i.test(st)) status = '보관';
    else if (st === '완료' || st === '✅ 실행 완료' || /완료|done/i.test(st)) status = '완료';
    else if (st === '진행중' || /진행|progress/i.test(st)) status = '진행중';
    var fk = String(o.fromKind || 'idea').trim();
    return {
      id: String(o.id || ('rn' + i)), by: String(o.by || ''), byName: String(o.byName || ''),
      text: text, status: status, note: String(o.note || '').trim(),
      requestedAt: String(o.requestedAt || o.ts || o.made || ''),
      updatedAt: String(o.updatedAt || o.requestedAt || o.ts || ''),
      fromKind: (fk === 'detail' || fk === 'ask') ? fk : 'idea',
      question: String(o.question || '').trim(),
      answer: String(o.answer || o.detail || o.explanation || '').trim(),
      ideaId: String(o.ideaId || ''), docKey: String(o.docKey || ''),
      ideaKey: String(o.ideaKey || ideaKeyOf(text))
    };
  }
  function ideaRunKeySet(){
    var set = {}, raw = ideaRawRuns();
    for (var i = 0; i < raw.length; i++){
      var n = ideaNormalizeRun(raw[i], i);
      if (!n) continue;
      if (n.ideaKey) set[n.ideaKey] = 1;
      if (n.docKey) set[n.docKey] = 1;
      if (n.ideaId) set[n.ideaId] = 1;
      set[ideaKeyOf(n.text)] = 1;
    }
    return set;
  }
  function ideaInRunSet(it, runSet){
    if (!it || !runSet) return false;
    var hk = ideaKeyOf(it.text);
    return !!(runSet[hk] || (it.docKey && runSet[it.docKey]) || (it.id && runSet[it.id]));
  }

  /* ── 회의실 문서 제안(api/load ideas) → 저장본과 같은 모양 ── */
  function ideaDocItems(){
    var out = [], seen = {};
    (IDEA.doc || []).forEach(function(d){
      var raw = String((d && d.text) || '').replace(/\s+/g, ' ').trim();
      if (!raw) return;
      /* app.py 가 앞 160자 기준 해시(d.docKey)를 내려 준다 — 다시 쓴 원문에서도 옛 저장 카드·숨김 표시와 짝이 유지된다 */
      var key = String((d && d.docKey) || '').trim() || ideaKeyOf(raw);
      if (seen[key]) return;
      seen[key] = 1;
      var p = ideaProposerOf(d);
      out.push({
        id: 'd' + key, docKey: key, doc: true,
        by: p ? p.id : '',
        name: p ? p.name : String(d.name || d.title || '회의실'),
        cat: '', status: IDEA_STATUS[0], text: String((d && d.text) || ''),
        made: String(d.modifiedTime || '')
      });
    });
    return out;
  }
  /* 저장본 + 문서 제안을 하나로 합친 목록 — 숨긴 것(hidden)과 이미 실행요청에 오른 것은 뺀다 (ops.js ideaAll 과 같은 규칙) */
  function ideaAll(){
    var list = ideaEntries();
    var hidden = {}, byKey = {}, out = [], shown = {};
    list.forEach(function(e){
      var hk = ideaKeyOf(e.rec.text);
      if (e.rec.hidden){ hidden[e.ident] = 1; hidden[hk] = 1; }
      if (e.rec.docKey) byKey[String(e.rec.docKey)] = 1;
      byKey[e.ident] = 1;
      byKey[hk] = 1;
    });
    list.forEach(function(e){
      if (hidden[e.ident]) return;
      if (shown[e.ident]) return;
      shown[e.ident] = 1;
      out.push(e.rec);
    });
    ideaDocItems().forEach(function(d){
      if (hidden[d.docKey] || byKey[d.docKey] || shown[d.docKey]) return;
      shown[d.docKey] = 1;
      out.push(d);
    });
    out.sort(function(a, b){ return String(b.made || '').localeCompare(String(a.made || '')); });
    var runSet = ideaRunKeySet();
    out = out.filter(function(it){ return !ideaInRunSet(it, runSet); });
    return out;
  }

  /* ── 🚀 이거 실행 — ck_idea_runs 에 '실행 요청됨' 저장 (ops.js addRunFromIdea 와 같은 모양) ── */
  function ideaAddRun(ri){
    if (!ri) return null;
    var now = new Date().toISOString();
    var who = ideaWhoOf(ri);
    var text = String(ri.text || '').trim();
    if (!text) return null;
    var key = ideaKeyOf(text);
    var p = ideaProposerOf(ri);
    var raw = ideaRawRuns(), foundIdx = -1, i, n;
    for (i = 0; i < raw.length; i++){
      n = ideaNormalizeRun(raw[i], i);
      if (n && n.ideaKey === key){ foundIdx = i; break; }
    }
    var item;
    if (foundIdx >= 0){
      item = raw[foundIdx];
      if (!item.id) item.id = 'rn' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
      item.by = p ? p.id : (ri.by || item.by || '');
      item.byName = who.name;
      item.text = text;
      item.status = '실행 요청됨';
      item.requestedAt = now;
      item.updatedAt = now;
      item.ideaKey = key;
    } else {
      item = {
        id: 'rn' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        by: p ? p.id : (ri.by || ''),
        byName: who.name,
        text: text,
        status: '실행 요청됨',
        note: '',
        requestedAt: now,
        updatedAt: now,
        fromKind: 'idea',
        question: '',
        answer: '',
        ideaId: '',
        docKey: '',
        ideaKey: key
      };
      raw.push(item);
    }
    var touched = ideaTouch(ri, { hidden: true, hiddenByRun: item.id });
    if (touched){
      item.ideaId = touched.id;
      item.docKey = touched.docKey || (ri.docKey || key);
    }
    ideaSaveRuns(raw);
    try{ lsSet('ck_idea_run', JSON.stringify({ by: who.name, text: text, ts: now })); }catch(e){}
    return item;
  }

  /* ── ✍️ 대표님의견 — ck_idea_details 에 kind:'ask' 추가 (ops.js addDetailFromIdea 와 같은 모양) ── */
  function ideaRawDetails(){
    var raw = lsGet('ck_idea_details', '');
    if (!raw) return [];
    try{
      var a = JSON.parse(raw);
      return Array.isArray(a) ? a.filter(function(x){ return x && typeof x === 'object'; }) : [];
    }catch(e){ return []; }
  }
  function ideaSaveDetails(arr){ lsSet('ck_idea_details', JSON.stringify(arr || [])); }
  function ideaNormalizeDetail(o, i){
    if (!o || typeof o !== 'object') return null;
    var text = String(o.text || o.idea || o.title || '').trim();
    if (!text) return null;
    var answer = String(o.answer || o.detail || o.explanation || '').trim();
    var st = String(o.status || '').trim();
    var done = (st === '답변 완료' || st === '완료' || st === 'answered' || !!answer);
    return {
      id: String(o.id || ('dt' + i)), by: String(o.by || ''), byName: String(o.byName || ''),
      text: text, kind: o.kind === 'ask' ? 'ask' : 'detail',
      question: String(o.question || '').trim(), answer: answer,
      status: done ? '답변 완료' : '답변 대기',
      requestedAt: String(o.requestedAt || o.ts || o.made || ''),
      answeredAt: String(o.answeredAt || ''),
      ideaId: String(o.ideaId || ''), docKey: String(o.docKey || ''),
      ideaKey: String(o.ideaKey || ideaKeyOf(text))
    };
  }
  function ideaAddDetail(ri, kind, question){
    if (!ri) return null;
    var now = new Date().toISOString();
    var who = ideaWhoOf(ri);
    var text = String(ri.text || '').trim();
    if (!text) return null;
    var key = ideaKeyOf(text);
    var p = ideaProposerOf(ri);
    var raw = ideaRawDetails(), foundIdx = -1, i, n;
    for (i = 0; i < raw.length; i++){
      n = ideaNormalizeDetail(raw[i], i);
      if (!n) continue;
      if (n.ideaKey === key && n.kind === kind && n.status !== '답변 완료'){ foundIdx = i; break; }
    }
    var item;
    if (foundIdx >= 0){
      item = raw[foundIdx];
      if (!item.id) item.id = 'dt' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
      item.by = p ? p.id : (ri.by || item.by || '');
      item.byName = who.name;
      item.text = text;
      item.kind = kind;
      if (question !== undefined && question !== null && question !== '') item.question = question;
      item.status = '답변 대기';
      item.requestedAt = now;
      item.answeredAt = '';
      item.ideaKey = key;
    } else {
      item = {
        id: 'dt' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        by: p ? p.id : (ri.by || ''),
        byName: who.name,
        text: text,
        kind: kind,
        question: question || '',
        status: '답변 대기',
        answer: '',
        requestedAt: now,
        answeredAt: '',
        ideaKey: key
      };
      raw.push(item);
    }
    var touched = ideaTouch(ri, { hidden: true, hiddenByDetail: item.id });
    if (touched){
      item.ideaId = touched.id;
      item.docKey = touched.docKey || (ri.docKey || key);
    }
    ideaSaveDetails(raw);
    try{
      if (kind === 'ask') lsSet('ck_idea_ask', JSON.stringify({ by: who.name, text: text, question: question || '', ts: now }));
      else lsSet('ck_idea_detail', JSON.stringify({ by: who.name, text: text, ts: now }));
    }catch(e){}
    return item;
  }

  /* prompt: 링크 — Pickle 앱이 '치킹이에게 보내기' 시트를 띄운다 (ops.js sendRunPrompt 와 같음) */
  function ideaPrompt(msg){
    try{
      var a = document.createElement('a');
      a.setAttribute('href', 'prompt:' + msg);
      a.setAttribute('aria-hidden', 'true');
      a.tabIndex = -1;
      a.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){ if (a.parentNode) a.parentNode.removeChild(a); }, 1200);
    }catch(e){}
    return msg;
  }
  function ideaRunPromptText(text){
    /* 2026-12-30: 자세히 쓴 카드는 첫 줄(제목)만 요청 문구로 쓴다 — 본문 문장 중간이 잘리지 않게 */
    var full = String(text || '').replace(/\r/g, '');
    var nl = full.indexOf('\n');
    if (nl > 0) full = full.slice(0, nl);
    var t = full.replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim();
    var cut = t.split(/\s+[—–\-]\s+/)[0];
    if (cut && cut.length >= 4) t = cut;
    var max = 95;   /* '상황실 실행 요청: ' + 제목 + ' 바로 배정해서 시작해 줘' ≤ 120자 */
    if (t.length > max){
      t = t.slice(0, max - 1).replace(/\s+\S*$/, '');
      t = t.replace(/[\s…]+$/, '') + '…';
    }
    return '상황실 실행 요청: ' + (t || '실행 요청') + ' 바로 배정해서 시작해 줘';
  }

  /* ── 카드 그리기 (말줄임·접기 없음 · 전체 내용 그대로 · 큰 글씨) ──
     2026-12-30 대표님 지시: 아이디어 원문을 제목 한 줄 + '무엇을 하나요?' 같은 항목별 문단으로
     나눠서, 카드 첫 화면에서 처음부터 끝까지 다 보이게 그린다. */
  function ideaBodyHTML(body){
    var blocks = String(body || '').split(/\n\s*\n/);
    var out = '';
    for (var i = 0; i < blocks.length; i++){
      var lines = blocks[i].split('\n');
      var h = '', any = false;
      for (var j = 0; j < lines.length; j++){
        var ln = String(lines[j] || '').replace(/^\s+|\s+$/g, '');
        if (!ln) continue;
        any = true;
        if (ln.length <= 24 && /\?$/.test(ln)) h += '<b class="bd-idea-q">' + esc(ln) + '</b>';
        else h += '<span class="bd-idea-p">' + esc(ln) + '</span>';
      }
      if (any) out += '<div class="bd-idea-blk">' + h + '</div>';
    }
    return out;
  }
  function ideaCardHTML(it){
    var who = ideaWhoOf(it);
    var isDoc = !!it.doc;
    var txt = plainText(it.text).replace(/\r\n?/g, '\n');
    var nl = txt.indexOf('\n');
    var title = nl >= 0 ? txt.slice(0, nl).trim() : '';
    var body = nl >= 0 ? txt.slice(nl + 1).replace(/^\n+/, '') : txt;
    return '<article class="bd-card bd-idea' + (isDoc ? ' is-doc' : '') + '" data-bd-iid="' + esc(it.id) + '">' +
      '<div class="bd-idea-top">' +
        '<span class="bd-idea-who" style="--c:' + esc(who.color) + '"><i class="bd-idea-dot" aria-hidden="true"></i>' + esc(who.name) + '</span>' +
        (isDoc ? '<span class="bd-idea-src">회의실 문서 제안</span>' : '') +
      '</div>' +
      (title ? '<h3 class="bd-idea-title">' + esc(title) + '</h3>' : '') +
      '<div class="bd-idea-txt">' + ideaBodyHTML(body) + '</div>' +
      '<div class="bd-idea-acts">' +
        '<button type="button" class="bd-ibtn bd-ibtn-run" data-bd-iact="run">🚀 이거 실행</button>' +
        '<button type="button" class="bd-ibtn" data-bd-iact="ask-open">✍️ 대표님의견</button>' +
        '<button type="button" class="bd-ibtn bd-ibtn-del" data-bd-iact="hide">🗑️ 빼기</button>' +
      '</div>' +
      '<div class="bd-ia-ask">' +
        '<textarea class="bd-ia-in" rows="2" placeholder="대표님 의견이나 지시를 남겨 주세요" aria-label="대표님 의견"></textarea>' +
        '<div class="bd-ia-row">' +
          '<button type="button" class="bd-ibtn bd-ibtn-run" data-bd-iact="ask-send">📨 의견 보내기</button>' +
          '<button type="button" class="bd-ibtn" data-bd-iact="ask-cancel">취소</button>' +
        '</div>' +
      '</div>' +
      '<div class="bd-ia-confirm" role="group" aria-label="빼기 확인">' +
        '<p class="bd-ia-cq"><b>🗑️ 이 아이디어를 목록에서 뺄까요?</b><span>확인을 누르면 아이디어 목록에서 사라져요.</span></p>' +
        '<div class="bd-ia-row">' +
          '<button type="button" class="bd-ibtn bd-ibtn-yes" data-bd-iact="hide-yes">🗑️ 빼기</button>' +
          '<button type="button" class="bd-ibtn" data-bd-iact="hide-no">취소</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }
  function renderIdeasPane(){
    var host = $('#bdIdeasList');
    if (!host) return;
    var all = ideaAll();
    var byId = {};
    for (var i = 0; i < all.length; i++) byId[all[i].id] = all[i];
    IDEA.list = all;
    IDEA.byId = byId;
    var nb = $('#bdNIdeas');
    if (nb) nb.textContent = String(all.length);
    var sum = $('#bdIdeasSum');
    if (sum){
      var docN = 0;
      for (var j = 0; j < all.length; j++) if (all[j].doc) docN++;
      sum.textContent = '아이디어 ' + all.length + '개' + (docN ? (' · 회의실 문서 제안 ' + docN + '개 포함') : '');
    }
    if (!all.length){
      host.innerHTML = '<p class="bd-empty">아직 보여 줄 아이디어가 없어요.</p>';
      return;
    }
    var h = '';
    for (var k = 0; k < all.length; k++) h += ideaCardHTML(all[k]);
    host.innerHTML = h;
  }
  /* 아이디어 카드 안 버튼 — bdRoot 클릭 위임에서 부른다 */
  function ideaOnClick(t){
    var btn = t.closest('[data-bd-iact]');
    if (!btn) return false;
    var card = btn.closest('.bd-idea');
    var it = card ? IDEA.byId[card.getAttribute('data-bd-iid') || ''] : null;
    var act = btn.getAttribute('data-bd-iact') || '';
    if (act === 'run'){
      if (!it) return true;
      var runItem = ideaAddRun(it);
      if (!runItem){ toast('실행 요청을 저장하지 못했어요', true); return true; }
      renderIdeasPane();
      ideaPrompt(ideaRunPromptText(it.text));
      toast('🚀 실행 요청됨 — 치킹이에게 보내는 시트가 떴어요');
      return true;
    }
    if (act === 'ask-open'){
      if (!card) return true;
      var was = card.classList.contains('is-asking');
      card.classList.remove('is-confirming');
      card.classList.toggle('is-asking', !was);
      if (!was){ var q = card.querySelector('.bd-ia-in'); if (q) try{ q.focus(); }catch(e){} }
      return true;
    }
    if (act === 'ask-cancel'){ if (card) card.classList.remove('is-asking'); return true; }
    if (act === 'ask-send'){
      if (!card || !it) return true;
      var qv = String((card.querySelector('.bd-ia-in') || {}).value || '').trim();
      if (!qv){
        toast('대표님 의견을 먼저 적어 주세요', true);
        var qi = card.querySelector('.bd-ia-in'); if (qi) try{ qi.focus(); }catch(e){}
        return true;
      }
      var ad = ideaAddDetail(it, 'ask', qv);
      if (!ad){ toast('의견을 저장하지 못했어요', true); return true; }
      renderIdeasPane();
      ideaPrompt('치어킹 AI팀 회의실 아이디어에 대해 방금 적은 대표님 의견 반영해 줘!');
      toast('📌 대표님의견 보냈어요 — 치킹이가 답변을 준비할게요');
      return true;
    }
    if (act === 'hide'){
      if (!card) return true;
      card.classList.remove('is-asking');
      card.classList.toggle('is-confirming');
      return true;
    }
    if (act === 'hide-no'){ if (card) card.classList.remove('is-confirming'); return true; }
    if (act === 'hide-yes'){
      if (!it) return true;
      if (!ideaTouch(it, { hidden: true })){ toast('빼지 못했어요', true); return true; }
      renderIdeasPane();
      toast('🗑️ 목록에서 뺐어요');
      return true;
    }
    return true;
  }

  function bdFindApproval(id){
    var list = (BD.data && BD.data.approvals) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function bdDecisionsLoad(){
    var o = lsJson(BD_DEC_KEY, {});
    return (o && typeof o === 'object') ? o : {};
  }
  function bdDecisionsSave(o){
    try{ lsSet(BD_DEC_KEY, JSON.stringify(o || {})); }catch(e){}
  }
  /* 2026-12-28 대표님 확정: '보류' 대신 '보완 필요'. 옛 저장값 '보류'도 '보완 필요'로 맞춰 읽는다. */
  var BD_DEC_OK = '승인';
  var BD_DEC_FIX = '보완 필요';
  function bdDecNorm(dec){
    var v = String(dec == null ? '' : dec).trim();
    if (v === BD_DEC_OK) return BD_DEC_OK;
    if (v === '보류' || v === '보완 필요' || v === '보완') return BD_DEC_FIX;
    return '';
  }
  function bdDecBig(dec){
    return dec === BD_DEC_OK ? '✅ 승인 완료' : '🛠 보완 요청 완료';
  }
  function bdDecTime(iso){
    try{
      var dt = new Date(iso);
      if (isNaN(dt.getTime())) return '';
      var hh = dt.getHours(), mm = dt.getMinutes();
      return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    }catch(e){ return ''; }
  }
  /* 링크 칸: https://... 주소는 말줄임 없이 큰 버튼 [📎 파일 열기 ↗] 로 (여러 개면 각각 버튼) */
  function bdLinkHTML(url){
    var raw = String(url == null ? '' : url).trim();
    if (!raw) return '<span class="bd-none">-</span>';
    var re = /https?:\/\/[^\s<>"']+/gi;
    var urls = [], m;
    while ((m = re.exec(raw)) !== null){
      var u = m[0].replace(/[)\].,;]+$/, '');
      if (u) urls.push(u);
    }
    if (!urls.length) return '<span class="bd-plain">' + esc(raw) + '</span>';
    var rest = raw.replace(re, ' ').replace(/\s+/g, ' ').trim();
    var h = '<div class="bd-filelinks">';
    for (var i = 0; i < urls.length; i++){
      var label = urls.length > 1 ? ('📎 파일 열기 ' + (i + 1) + ' ↗') : '📎 파일 열기 ↗';
      h += '<a class="bd-filebtn" href="' + escAttr(urls[i]) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    }
    h += '</div>';
    if (rest) h += '<span class="bd-plain bd-linkrest">' + esc(rest) + '</span>';
    return h;
  }
  function bdKV(k, vHTML, cls){
    return '<div class="bd-kv-row' + (cls ? ' ' + cls : '') + '"><dt>' + esc(k) + '</dt><dd>' + vHTML + '</dd></div>';
  }
  function bdCatBadge(cat){
    var c = BD_CAT_LABEL[cat] ? cat : 'inner';
    return '<span class="bd-cat bd-cat-' + c + '">' + BD_CAT_ICON[c] + ' ' + esc(BD_CAT_LABEL[c]) + '</span>';
  }
  function bdStBadge(status){
    var cls = BD_ST_CLS[status] || 'is-todo';
    return '<span class="bd-st ' + cls + '">' + esc(status || '-') + '</span>';
  }

  /* ── ① 결재함 ─────────────────────────────────────────── */
  /* 2026-12-30 대표님 지시: 결재함은 '아직 결정 안 한 대기 카드'만 보여 준다.
     끝난 카드(✅ 승인 완료 · 🛠 보완 요청 완료 · 실행완료)는 결재함에 표시하지 않는다 (데이터는 시트·기기 기록에 보존).
     최종 상태 = eff (이 기기 기록 || 시트 결정) — bdApprovalCard · 분리 · 탭 배지가 모두 같은 기준을 쓴다. */
  function bdApprovalState(a){
    var decs = BD.decisions || {};
    var d = decs[a.id] || null;
    var sheetDec = String(a.decision == null ? '대기' : a.decision).trim() || '대기';
    var localNorm = d ? bdDecNorm(d.decision) : '';
    var sheetNorm = bdDecNorm(sheetDec);
    return { d: d, sheetDec: sheetDec, localNorm: localNorm, sheetNorm: sheetNorm, eff: localNorm || sheetNorm };
  }
  function bdApprovalPending(a){
    var st = bdApprovalState(a);
    if (st.eff) return false;
    /* 2026-12-30: 시트에 이미 '대기'가 아닌 결정(실행완료·반려 등)이 적혀 있으면 처리 끝난 건으로 본다 (보기 전용 팀 페이지와 같은 기준) */
    var sd = String(st.sheetDec || '').trim();
    return !sd || sd === '대기';
  }
  function bdApprovalCard(a){
    var st = bdApprovalState(a);
    var d = st.d, sheetDec = st.sheetDec, sheetNorm = st.sheetNorm, eff = st.eff;
    var okSel = eff === BD_DEC_OK;
    var fixSel = eff === BD_DEC_FIX;
    var decHTML = '';
    if (eff){
      /* 시트 반영 여부: 이 기기 기록의 sheet:true 이거나, 시트에 같은 결정이 이미 적혀 있으면 완료 */
      var reflected = !!(d && d.sheet) || !!(sheetNorm && sheetNorm === eff);
      var sub = reflected ? '시트 자동 반영 완료' : '치킹이가 시트에 반영 예정';
      if (d && d.queue) sub += ' · 실행 큐 기록됨';
      if (d && d.at){ var tm = bdDecTime(d.at); if (tm) sub += ' · ' + tm; }
      decHTML = '<div class="bd-decbig ' + (okSel ? 'is-ok' : 'is-hold') + '" role="status">' + bdDecBig(eff) + '</div>' +
        '<div class="bd-decsub">' + esc(sub) + '</div>';
    } else {
      var sc = (sheetDec === '대기') ? 'is-wait' : 'is-hold';
      decHTML = '<span class="bd-dec ' + sc + '">' + (sheetDec === '대기' ? '⏳ 승인 대기' : ('시트: ' + esc(sheetDec))) + '</span>';
    }
    return '<article class="bd-card bd-ap" data-bd-id="' + esc(a.id) + '">' +
      '<div class="bd-card-top"><span class="bd-id">' + esc(a.id) + '</span>' + bdCatBadge(a.cat) + '</div>' +
      '<h3 class="bd-card-t">' + esc(a.title) + '</h3>' +
      '<div class="bd-decrow' + (eff ? ' is-decided' : '') + '">' + decHTML + '</div>' +
      '<dl class="bd-kv">' +
        bdKV('무엇', esc(a.summary || '-'), 'is-main') +
        bdKV('비용', esc(a.cost || '-'), 'is-main') +
        bdKV('마감', esc(a.due || '-'), 'is-main') +
        bdKV('링크', bdLinkHTML(a.link), 'is-main') +
      '</dl>' +
      '<dl class="bd-kv bd-kv-sub">' +
        bdKV('발송·대상/범위', esc(a.scope || '-')) +
        bdKV('비고', esc(a.note || '-')) +
      '</dl>' +
      '<div class="bd-acts">' +
        '<button type="button" class="bd-btn bd-ok' + (okSel ? ' on' : '') + '" data-bd-decide="' + BD_DEC_OK + '" data-bd-id="' + esc(a.id) + '"' +
          (okSel ? ' aria-pressed="true" disabled' : ' aria-pressed="false"') + '>' + (okSel ? '✅ 승인 완료' : '승인') + '</button>' +
        '<button type="button" class="bd-btn bd-hold' + (fixSel ? ' on' : '') + '" data-bd-decide="' + BD_DEC_FIX + '" data-bd-id="' + esc(a.id) + '"' +
          (fixSel ? ' aria-pressed="true" disabled' : ' aria-pressed="false"') + '>' + (fixSel ? '🛠 보완 요청 완료' : '보완 필요') + '</button>' +
      '</div>' +
    '</article>';
  }
  function renderApprovalPane(){
    var host = $('#bdApproveList');
    var chips = $('#bdCatChips');
    if (!host) return;
    var data = BD.data;
    if (!data){
      host.innerHTML = '<p class="bd-empty">' + esc(BD.err || '시트를 읽는 중…') + '</p>';
      if (chips) chips.innerHTML = '';
      return;
    }
    var all = data.approvals || [];
    var cats = data.cats || [];
    if (chips){
      var ch = '<button type="button" class="bd-chip' + (BD.cat === 'all' ? ' on' : '') + '" data-bd-cat="all">전체 <b>' + all.length + '</b></button>';
      for (var i = 0; i < cats.length; i++){
        var c = cats[i];
        ch += '<button type="button" class="bd-chip' + (BD.cat === c.key ? ' on' : '') + (c.count ? '' : ' is-zero') + '" data-bd-cat="' + esc(c.key) + '">' +
              BD_CAT_ICON[c.key] + ' ' + esc(c.label) + ' <b>' + c.count + '</b></button>';
      }
      chips.innerHTML = ch;
    }
    var list = [];
    for (var j = 0; j < all.length; j++){
      if (BD.cat === 'all' || all[j].cat === BD.cat) list.push(all[j]);
    }
    if (!list.length){
      host.innerHTML = '<p class="bd-empty bd-empty-wide">' + (all.length ? '이 종류에 해당하는 결재는 없어요' : '시트에 올라온 결재가 없어요') + '</p>';
    } else {
      /* 2026-12-30 대표님 지시: 결재함에는 오직 '대표님 승인을 기다리는 대기 건'만 보여 준다.
         이미 승인 완료·보완 요청 완료·처리 끝난 건은 결재함에 펼치지 않는다.
         (데이터 삭제 아님 — 구글 시트와 기기 기록 ck_board_decisions, 할 일·숫자판·아이디어에는 그대로 남아 있다) */
      var pend = [], allPend = 0;
      for (var k = 0; k < list.length; k++){
        if (bdApprovalPending(list[k])) pend.push(list[k]);
      }
      for (var q = 0; q < all.length; q++){ if (bdApprovalPending(all[q])) allPend++; }
      var h = '';
      if (pend.length){
        for (var m = 0; m < pend.length; m++) h += bdApprovalCard(pend[m]);
      } else {
        h += '<p class="bd-empty bd-empty-wide bd-empty-done">' +
             (allPend ? '이 종류에 대기 중인 결재는 없어요' : '🎉 지금 결재 대기 중인 건이 없어요!') + '</p>';
      }
      host.innerHTML = h;
    }
    var note = $('#bdSyncNote');
    if (note){
      var url = lsGet(BD_SYNC_KEY, '');
      if (url){
        note.textContent = '승인·보완 필요를 누르면 이 기기에 먼저 적고, 구글 시트에도 바로 적어요.';
      } else {
        note.textContent = '승인·보완 필요를 누르면 이 기기에 먼저 적혀요. 구글 시트 자동 반영은 아직 연결 전이라 "치킹이가 시트에 반영 예정"으로 표시돼요.';
      }
    }
    var sb = $('#bdSyncSet');
    if (sb) sb.textContent = lsGet(BD_SYNC_KEY, '') ? '시트 자동 반영 주소 바꾸기' : '시트 자동 반영 주소 넣기';
  }

  function bdSetSyncOpen(on){
    var f = $('#bdSyncForm');
    if (f) f.hidden = !on;
    if (on){
      var inp = $('#bdSyncInput');
      if (inp){ inp.value = lsGet(BD_SYNC_KEY, ''); try{ inp.focus(); }catch(e){} }
    }
  }
  function bdSaveSyncUrl(e){
    if (e && e.preventDefault) e.preventDefault();
    var inp = $('#bdSyncInput');
    var v = inp ? String(inp.value || '').trim() : '';
    if (v && !/^https:\/\//i.test(v)){ toast('https:// 로 시작하는 주소를 넣어 주세요', true); return; }
    lsSet(BD_SYNC_KEY, v);
    bdSetSyncOpen(false);
    renderApprovalPane();
    toast(v ? '시트 자동 반영 주소를 저장했어요' : '시트 자동 반영 주소를 비웠어요');
  }

  function bdPostSheet(a, d){
    var url = lsGet(BD_SYNC_KEY, '');
    if (!url) return;
    try{
      fetch(url, {
        method: 'POST', redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ id: a.id, decision: d.decision, title: a.title, at: d.at, by: '대표님' })
      }).then(function(r){ return r.json(); }).then(function(j){
        if (j && j.ok){
          d.sheet = true; bdDecisionsSave(BD.decisions); renderApprovalPane();
          toast('구글 시트에 적었어요 — ' + a.id);
        } else {
          toast('시트 자동 반영은 아직 안 됐어요 — 반영 대기로 남겨 둘게요', true);
        }
      }).catch(function(){
        toast('시트 자동 반영은 아직 안 됐어요 — 반영 대기로 남겨 둘게요', true);
      });
    }catch(e){}
  }
  /* 피클 앱(방 토큰 있는 기기)에서만 — 치어킹사옥 Workers 실행 큐에 남긴다 */
  function bdPostQueue(a, decision){
    var api = lsGet('ck_exec_room_api', ''), tok = lsGet('ck_exec_room_token', '');
    if (!api || !tok) return Promise.resolve(false);
    var title = '[대표님 ' + decision + '] ' + a.id + ' ' + a.title;
    var text = (a.summary || '') + ' · 마감 ' + (a.due || '-') + ' · 비용 ' + (a.cost || '-');
    return fetch('api/queue', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', type: 'execute', title: title, owner: '치킹이', text: text, cardId: 'board:' + a.id, api: api, token: tok })
    }).then(function(r){ return (r && typeof r.json === 'function') ? r.json() : r; }).then(function(j){
      return !!(j && j.ok && j.connected !== false);
    }).catch(function(){ return false; });
  }
  function bdApplyDecision(id, decision){
    var a = bdFindApproval(id);
    if (!a) return;
    decision = bdDecNorm(decision) || decision;
    var d = BD.decisions[id] || {};
    d.decision = decision;
    d.at = new Date().toISOString();
    d.sheet = false;
    delete d.queue;
    delete d.notice;
    BD.decisions[id] = d;
    bdDecisionsSave(BD.decisions);
    bdCounts();
    renderApprovalPane();
    toast(decision === BD_DEC_OK ? ('✅ 승인 완료 — ' + id) : ('🛠 보완 요청 완료 — ' + id));
    bdPostSheet(a, d);
    bdPostQueue(a, decision).then(function(ok){
      if (ok){ d.queue = true; bdDecisionsSave(BD.decisions); renderApprovalPane(); }
    });
    /* 2027-01-02: [승인] 이면 치패밀리 회의방 상단 1줄 알림을 백엔드에 대기로 남긴다 (실패해도 승인은 그대로) */
    if (decision === BD_DEC_OK) bdPostNotice(a, d);
  }
  /* 🗂 결재함 [승인] → 치패밀리 회의방 상단 `[승인완료 — 착수 요청]` 1줄 (2027-01-02 대표님 지시)
     · 백엔드 POST api/board-notice → DATA_DIR/board_doc_notices.json 에 '대기 알림'만 남긴다
       (미니앱 백엔드는 플랫폼이 읽기 전용이라 문서에 직접 못 씀)
     · 15분 감시(⚡-치어킹사옥-실행-큐-15분-감시)가 깨어나 post_board_notices.py 로 문서 머리글 아래에 끼워 넣는다
     · 같은 승인 ID 는 백엔드가 한 번만 받는다 · 실패는 조용히 무시(승인 막지 않음) */
  function bdOwnerOf(a){
    if (!a) return '';
    if (a.owner) return String(a.owner);
    var tasks = (BD.data && BD.data.tasks) || [];
    for (var i = 0; i < tasks.length; i++){
      if (tasks[i] && tasks[i].id === a.id && tasks[i].owner) return String(tasks[i].owner);
    }
    return '';
  }
  function bdPostNotice(a, d){
    if (!a || !a.id || !d) return Promise.resolve(false);
    try{
      return fetch('api/board-notice', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: a.id, decision: d.decision, title: a.title || '', owner: bdOwnerOf(a), at: d.at || '' })
      }).then(function(r){ return (r && typeof r.json === 'function') ? r.json() : r; }).then(function(j){
        if (j && j.ok && (j.queued || j.duplicate)){
          d.notice = true; bdDecisionsSave(BD.decisions); return true;
        }
        return false;
      }).catch(function(){ return false; });
    }catch(e){ return Promise.resolve(false); }
  }

  /* ── ② 업무현황 ─────────────────────────────────────── */
  function bdPersonHTML(p){
    var done = p.done
      ? '<p class="bd-pl bd-pl-done"><i>끝난 것</i><span>' + esc(p.done.title) + '</span></p>'
      : '<p class="bd-pl bd-pl-done"><i>끝난 것</i><span class="bd-none">오늘 끝낸 일은 없어요</span></p>';
    var blk = p.blocked
      ? '<p class="bd-pl bd-pl-blk"><i>막힌 것</i><span>' + esc(p.blocked.title) + ' — ' + esc(p.blocked.plain) + '</span></p>'
      : '<p class="bd-pl bd-pl-blk"><i>막힌 것</i><span class="bd-none">막힌 일 없어요</span></p>';
    return '<div class="bd-person">' +
      '<div class="bd-person-h"><b>' + esc(p.name) + '</b><span>' + p.doneCount + '개 끝냄 · ' + p.openCount + '개 남음</span></div>' +
      done + blk +
    '</div>';
  }
  function bdTaskCard(t){
    /* 2026-12-29: 업무현황 목록에는 그대로 두고, 지원사업 카드만 금색 테두리·🏛 배지·안내줄로 분명하게 표시 */
    var isGt = String(t.kind || '').indexOf('지원사업') >= 0;
    return '<article class="bd-card bd-task' + (isGt ? ' bd-task-grant' : '') + '" data-bd-task="' + esc(t.id) + '">' +
      '<div class="bd-card-top"><span class="bd-id">' + esc(t.id) + '</span>' + bdStBadge(t.status) +
        '<span class="bd-kind' + (isGt ? ' bd-kind-grant' : '') + '">' + (isGt ? '🏛 ' : '') + esc(t.kind || '') + '</span></div>' +
      (isGt ? '<p class="bd-gt-hint">🏛 지원사업 카드 — ‘지원사업’ 탭에 모아 보여요</p>' : '') +
      '<h3 class="bd-card-t">' + esc(t.title) + '</h3>' +
      '<dl class="bd-kv">' +
        bdKV('담당', esc(t.owner || '-'), 'is-main') +
        bdKV('다음 인계', esc(t.next || '-'), 'is-main') +
        bdKV('마감', esc(t.due || '-'), 'is-main') +
        bdKV('메모', esc(t.memo || '-'), 'is-main') +
        bdKV('결과물·링크', bdLinkHTML(t.link), 'is-main') +
      '</dl>' +
    '</article>';
  }
  function renderTodayPane(){
    var host = $('#bdTaskList');
    if (!host) return;
    var data = BD.data;
    if (!data){
      host.innerHTML = '<p class="bd-empty">' + esc(BD.err || '시트를 읽는 중…') + '</p>';
      return;
    }
    var people = data.people || [];
    var ph = $('#bdPeople');
    if (ph){
      var hp = '';
      for (var i = 0; i < people.length; i++) hp += bdPersonHTML(people[i]);
      ph.innerHTML = hp;
    }
    var tasks = data.tasks || [];
    var sc = data.statusCounts || {};
    var chips = $('#bdStatusChips');
    if (chips){
      var ch = '<button type="button" class="bd-chip' + (BD.status === 'all' ? ' on' : '') + '" data-bd-status="all">전체 <b>' + tasks.length + '</b></button>';
      for (var s = 0; s < BD_STATUS_ORDER.length; s++){
        var st = BD_STATUS_ORDER[s];
        var n = sc[st] || 0;
        /* 2026-12-29 버그 수정: '진행중' 칩 누락 → 0건이 아닌 상태는 순서대로 모두 표시 (합계 = 전체) */
        if (!n) continue;
        ch += '<button type="button" class="bd-chip' + (BD.status === st ? ' on' : '') + (n ? '' : ' is-zero') + '" data-bd-status="' + esc(st) + '">' +
              esc(st) + ' <b>' + n + '</b></button>';
      }
      chips.innerHTML = ch;
    }
    var list = [];
    for (var j = 0; j < tasks.length; j++){
      if (BD.status === 'all' || tasks[j].status === BD.status) list.push(tasks[j]);
    }
    if (!list.length){
      host.innerHTML = '<p class="bd-empty">이 상태의 업무는 없어요</p>';
    } else {
      var h = '';
      for (var k = 0; k < list.length; k++) h += bdTaskCard(list[k]);
      host.innerHTML = h;
    }
    var tc = $('#bdTaskCount');
    if (tc && tasks.length) tc.textContent = tasks[0].id + ' ~ ' + tasks[tasks.length - 1].id + ' · ' + tasks.length + '건';
  }

  /* ── ③ 숫자판 ─────────────────────────────────────────── */
  /* 2027-01-02 대표님 지시: B13:B18(아카데미·공연 실적)이 비었거나 '미집계'면 '미집계'만 띄우지 않고
     '입력 대기 중 · 실측 입력 전 (초기값)' 안내 1줄을 보여 준다. */
  var BD_WAIT_NOTE = '입력 대기 중 · 실측 입력 전 (초기값)';
  function bdNumMissing(cur){
    var c = String(cur == null ? '' : cur).trim();
    return !c || /^미집계/.test(c) || c === '-' || c === '—';
  }
  function bdNumTile(m){
    var cur = m.current == null ? '' : String(m.current).trim();
    var miss = bdNumMissing(cur);
    var big = miss ? '입력 대기 중' : cur;
    return '<div class="bd-num' + (miss ? ' is-wait' : '') + '">' +
      '<span class="bd-num-k">' + esc(m.name) + '</span>' +
      '<b class="bd-num-v' + (miss ? ' is-miss' : '') + '">' + esc(big) + '</b>' +
      (miss ? '<span class="bd-num-wait">' + esc(BD_WAIT_NOTE) + '</span>' : '') +
      '<span class="bd-num-t"><em>목표</em> ' + esc(m.target || '-') + '</span>' +
      '<span class="bd-num-n">' + esc(m.note || '') + '</span>' +
    '</div>';
  }
  function renderNumbersPane(){
    var host = $('#bdNumbers');
    if (!host) return;
    var data = BD.data;
    if (!data){
      host.innerHTML = '<p class="bd-empty">' + esc(BD.err || '시트를 읽는 중…') + '</p>';
      return;
    }
    var r = data.receipt || {};
    var ms = r.metrics || [];
    var grp = { academy: [], show: [], etc: [] };
    for (var i = 0; i < ms.length; i++){
      (grp[ms[i].group] || grp.etc).push(ms[i]);
    }
    var h = '';
    var missN = 0;
    for (var q = 0; q < ms.length; q++){ if (bdNumMissing(ms[q].current)) missN++; }
    if (missN) h += '<p class="bd-waitnote" role="note">' + esc(BD_WAIT_NOTE + ' — 아카데미·공연 실적 ' + missN + '개 항목은 아직 실측이 입력되지 않았어요 (집계: 치킹이 · 최종보고: 치실장)') + '</p>';
    h += '<section class="bd-block"><h2 class="bd-h2">아카데미</h2><div class="bd-nums">';
    if (grp.academy.length){ for (var a = 0; a < grp.academy.length; a++) h += bdNumTile(grp.academy[a]); }
    else h += '<p class="bd-empty">아카데미 숫자 항목이 아직 없어요</p>';
    h += '</div></section>';

    h += '<section class="bd-block"><h2 class="bd-h2">공연</h2><div class="bd-nums">';
    if (grp.show.length){ for (var b = 0; b < grp.show.length; b++) h += bdNumTile(grp.show[b]); }
    else h += '<p class="bd-empty">공연 숫자 항목이 아직 없어요</p>';
    h += '</div></section>';

    if (grp.etc.length){
      h += '<section class="bd-block"><h3 class="bd-h3">그 밖의 숫자</h3><div class="bd-nums">';
      for (var c = 0; c < grp.etc.length; c++) h += bdNumTile(grp.etc[c]);
      h += '</div></section>';
    }

    /* 18시 퇴근영수증 — 전체 (생략 없이 전부) */
    h += '<section class="bd-block"><h3 class="bd-h3">18시 퇴근영수증 — 전체</h3>';
    var counts = r.counts || [];
    if (counts.length){
      h += '<div class="bd-counts">';
      for (var k = 0; k < counts.length; k++){
        h += '<div class="bd-count"><span class="bd-count-k">' + esc(counts[k].label) + '</span>' +
             '<b class="bd-count-v">' + esc(counts[k].count) + '</b>' +
             '<span class="bd-count-n">' + esc(counts[k].note) + '</span></div>';
      }
      h += '</div>';
    }
    if (r.metrics_title) h += '<p class="bd-src">' + esc(r.metrics_title) + '</p>';
    if (ms.length){
      h += '<div class="bd-mlist">';
      for (var m = 0; m < ms.length; m++){
        h += '<div class="bd-mrow"><b>' + esc(ms[m].name) + '</b>' +
             '<span class="bd-mnow">현재 ' + esc(bdNumMissing(ms[m].current) ? BD_WAIT_NOTE : ms[m].current) + ' · 목표 ' + esc(ms[m].target || '-') + '</span>' +
             '<span class="bd-mnote">' + esc(ms[m].note || '') + '</span></div>';
      }
      h += '</div>';
    }
    if (r.guide_title) h += '<p class="bd-src">' + esc(r.guide_title) + '</p>';
    var guide = r.guide || [];
    for (var g = 0; g < guide.length; g++){
      h += '<div class="bd-grow"><b>' + esc(guide[g].label) + '</b><span>' + esc(guide[g].value) + '</span></div>';
    }
    h += '</section>';
    host.innerHTML = h;
  }

  /* ── 🏛️ 탭3: 지원사업 (2027-01-02 개편 — 시트 '지원사업' 탭 전체 그대로) ─────────
     · 데이터: api/board 의 grants (office_board.parse_grants 가 시트 지원사업 탭 10건을 그대로 읽어 옴)
         시트 열: 공고ID · 사업명 · 기관 · 마감일 · 상태 · 담당 · 사업계획서/증빙서류 진행 · 링크 · 비고
     · 상태별(시트 상태값 그대로: 검토중 · 모니터링 · 예정 …)로 전부 표시 · 신규 공고 검색 없음
     · '검토중' 카드의 [승인 · 준비 시작] 은 비고에 적힌 오늘_업무판 업무ID(예: CK-1229-GRANT-1)와
       연결해 기존 결재 흐름(기기 기록 + 실행 큐 api/queue · 외부 신청·제출은 자동 실행 안 함)을 그대로 쓴다. */
  var GT_STATUS_ORDER = ['검토중', '보류', '제외', '모니터링', '예정'];
  var GT_STATUS_META = {
    '검토중':   { sub: '지금 검토 중인 공고 — 승인 전 내부 준비만', empty: '검토중인 지원사업 공고가 없어요' },
    '보류':     { sub: '대표님이 잠시 보류한 공고', empty: '보류한 공고가 없어요' },
    '제외':     { sub: '대표님이 패스(제외)한 공고', empty: '제외한 공고가 없어요' },
    '모니터링': { sub: '이어서 지켜보는 사업', empty: '모니터링 중인 사업이 없어요' },
    '예정':     { sub: '앞으로 열리는 공고 — 일정 확인', empty: '예정된 공고가 없어요' }
  };
  function escRaw(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function gtDueKey(o){
    var d = String(o && o.due || '');
    return /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : '9999-99-99';
  }
  function gtDDayInfo(due){
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(due || ''));
    if (!m) return null;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var n = Math.round((d - today) / 86400000);
    if (n === 0) return { text: '오늘 마감', soon: true };
    if (n > 0) return { text: 'D-' + n + ' 마감', soon: n <= 3 };
    return { text: '마감 지남', soon: false };
  }
  /* 시트 지원사업 행 비고의 "오늘_업무판 CK-1229-GRANT-1 연동" 에서 업무ID 를 찾아 그 업무와 연결 */
  function gtGrantLinkTask(g){
    var m = String((g && g.note) || '').match(/CK-[A-Z0-9][A-Z0-9-]*/);
    if (!m) return null;
    var list = (BD.data && BD.data.tasks) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === m[0]) return list[i];
    return null;
  }
  function gtCard(g, idx){
    var st = gtEffectiveStatus(g);
    var dd = gtDDayInfo(g.due);
    if (dd && dd.text === '마감 지남') dd = null;   /* 모니터링처럼 기한이 지난 줄은 D-day 배지를 안 단다 (마감일 값은 그대로 보임) */
    var kcls = /검토중/.test(st) ? ' is-review' : (/보류/.test(st) ? ' is-hold' : (/제외/.test(st) ? ' is-pass' : (/모니터링/.test(st) ? ' is-mon' : (/예정/.test(st) ? ' is-plan' : ''))));
    var task = /검토중/.test(st) ? gtGrantLinkTask(g) : null;
    var h = '<article class="bd-card gt-card' + kcls + '" data-gt-id="' + escAttr(g.id || '') + '">' +
      '<div class="bd-card-top">' +
        '<span class="bd-id">' + escRaw(g.id || '') + '</span>' +
        '<span class="bd-st gt-st' + kcls + '">' + escRaw(st || '-') + '</span>' +
        (dd ? '<span class="gt-dd' + (dd.soon ? ' is-soon' : '') + '">' + esc(dd.text) + '</span>' : '') +
      '</div>' +
      '<h3 class="bd-card-t">' + escRaw(g.title || '-') + '</h3>' +
      '<dl class="bd-kv">' +
        bdKV('기관', escRaw(g.org || '-'), 'is-main') +
        bdKV('마감일', escRaw(g.due || '-'), 'is-main') +
        bdKV('담당', escRaw(g.owner || '-'), 'is-main') +
      '</dl>' +
      '<dl class="bd-kv bd-kv-sub">' +
        bdKV('사업계획서·증빙서류 진행', escRaw(g.progress || '-')) +
        bdKV('비고', escRaw(g.note || '-')) +
      '</dl>' +
      (g.link ? '<div class="gt-linkwrap">' + bdLinkHTML(g.link) + '</div>' : '') +
      gtActionsHTML(g, task) +
    '</article>';
    return h;
  }
  /* 2027-01-02 대표님 지시: '검토중' 상세 카드에 [승인 · 준비 시작] 옆에 [보류] · [패스(제외)] 버튼과
     선택적 사유 1줄 메모 칸. 보류·패스는 시트 '지원사업' 탭 상태를 바꿔 검토중 목록에서 뺀다. */
  function gtFindGrant(id){
    var gs = (BD.data && BD.data.grants) || [];
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  function gtEffectiveStatus(g){
    var d = g ? gtApprovalOf(g.id) : null;
    if (d && (d.decision === '보류' || d.decision === '제외')) return d.decision;
    return String((g && g.status) || '').trim() || '기타';
  }
  function gtMemoOf(id){
    var els = document.querySelectorAll('[data-gt-memo]');
    for (var i = 0; i < els.length; i++){
      if (els[i].getAttribute('data-gt-memo') === id) return String(els[i].value || '').trim().slice(0, 120);
    }
    return '';
  }
  function gtPostDecision(id, decision, memo){
    return fetch('api/grant-decision', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: id, decision: decision, memo: memo || '' })
    }).then(function(r){ return (r && typeof r.json === 'function') ? r.json() : r; })
      .catch(function(){ return { ok: false, error: '연결이 안 돼요' }; });
  }
  function gtApplyHoldPass(id, decision){
    var g = gtFindGrant(id);
    if (!g) return;
    decision = (decision === '제외' || decision === '패스(제외)') ? '제외' : '보류';
    var memo = gtMemoOf(id);
    var d = gtApprovalOf(id) || {};
    d.decision = decision;
    d.memo = memo;
    d.by = '대표님';
    d.at = new Date().toISOString();
    d.sheet = false;
    BD.gtApprovals[id] = d;
    gtApprovalsSave(BD.gtApprovals);
    renderGrantPane();
    toast((decision === '보류' ? '⏸ 보류 — ' : '⏭️ 패스(제외) — ') + id + ' · 시트에 반영하는 중…');
    gtPostDecision(id, decision, memo).then(function(j){
      if (j && j.ok){
        d.sheet = true;
        d.sheetStatus = j.newStatus || decision;
        if (j.message) d.message = j.message;
        gtApprovalsSave(BD.gtApprovals);
        /* 화면 데이터도 바로 바꿔 검토중 목록에서 빼고, 서버는 api/board 캐시를 비웠다 */
        g.status = d.sheetStatus;
        if (j.note) g.note = j.note;
        renderGrantPane();
        toast('시트에 반영했어요 — ' + id + ' → ' + d.sheetStatus);
      } else {
        toast('기기에 기록됐어요 — 피클 앱에서 시트로 반영돼요', true);
      }
    });
  }
  function gtHoldPassHTML(g, d){
    var tm = bdDecTime(d && d.at);
    var word = (d && d.decision === '제외') ? '⏭️ 패스(제외)' : '⏸ 보류';
    var sub = (d && d.memo) ? ('사유: ' + d.memo) : '사유 메모 없음';
    var ex = (d && d.sheet) ? ('시트 지원사업 탭 상태 → ' + (d.sheetStatus || d.decision) + ' · 검토중에서 뺐어요')
                            : '기기에 기록됨 — 피클 앱에서 시트로 반영돼요';
    return '<div class="gt-appr"><div class="gt-appr-done gt-decided is-' + ((d && d.decision === '제외') ? 'pass' : 'hold') + '" role="status">' +
      '<b>' + esc(word) + ' — 검토중에서 빠졌어요</b>' +
      '<span>' + esc(sub) + '</span>' +
      '<span class="gt-appr-sub">' + esc(ex + (tm ? ' · ' + tm : '')) + '</span>' +
    '</div></div>';
  }
  function gtActionsHTML(g, task){
    var id = (g && g.id) || '';
    var d = gtApprovalOf(id);
    if (d && (d.decision === '보류' || d.decision === '제외')) return gtHoldPassHTML(g, d);
    if (task) return gtApproveHTML(task, id);
    if (!/검토중/.test(String(g && g.status || ''))) return '';
    return '<div class="gt-appr">' + gtMemoHTML(id) +
      '<div class="gt-actrow gt-actrow-2">' +
        '<button type="button" class="gt-holdbtn" data-gt-hold="' + escAttr(id) + '" aria-label="' + escAttr(id + ' ' + (g.title || '') + ' — 보류') + '">⏸ 보류</button>' +
        '<button type="button" class="gt-passbtn" data-gt-pass="' + escAttr(id) + '" aria-label="' + escAttr(id + ' ' + (g.title || '') + ' — 패스(제외)') + '">⏭️ 패스(제외)</button>' +
      '</div>' +
      gtActNoteHTML() +
    '</div>';
  }
  function gtMemoHTML(id){
    return '<input type="text" class="gt-memo" data-gt-memo="' + escAttr(id) + '" maxlength="120" autocomplete="off" ' +
      'placeholder="사유 한 줄 메모 (선택 · 비고에 적힘)" aria-label="' + escAttr(id + ' 사유 한 줄 메모') + '">';
  }
  function gtActNoteHTML(){
    return '<p class="gt-actnote">보류·패스(제외)를 누르면 시트 지원사업 탭 상태가 바뀌고 검토중 목록에서 빠져요. 외부 신청·제출·발송은 하지 않아요.</p>';
  }
  /* ── 🏛️ 지원사업 '검토중' 카드 → [승인 · 준비 시작] (2026-12-29 대표님 확정) ── */
  function gtApprovalsLoad(){
    var o = lsJson(GT_AP_KEY, {});
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  }
  function gtApprovalsSave(o){
    try{ lsSet(GT_AP_KEY, JSON.stringify(o || {})); }catch(e){}
  }
  function gtFindTask(id){
    var list = (BD.data && BD.data.tasks) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function gtApprovalOf(id){
    var o = (BD.gtApprovals || {})[id];
    return (o && typeof o === 'object') ? o : null;
  }
  function gtPostApproveQueue(t, d){
    /* 결재함 bdPostQueue 와 같은 통로 — 방 토큰이 있는 피클 앱에서만 실제로 전달된다 */
    var api = lsGet('ck_exec_room_api', ''), tok = lsGet('ck_exec_room_token', '');
    if (!api || !tok) return Promise.resolve(false);
    var title = '[대표님 승인 · 지원사업 준비 시작] ' + t.id + ' ' + (t.title || '');
    var text = '대표님 승인 · 지원사업 준비 시작 → 작업중 전환 및 치프로 배정 요청 · 담당 ' + (t.owner || '-') +
               ' · 마감 ' + (t.due || '-') + ' · 외부 신청·제출·발송 금지(내부 준비만)';
    return fetch('api/queue', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', type: 'execute', title: title, owner: '치프로', text: text, cardId: 'board:' + t.id, api: api, token: tok })
    }).then(function(r){ return (r && typeof r.json === 'function') ? r.json() : r; }).then(function(j){
      return !!(j && j.ok && j.connected !== false);
    }).catch(function(){ return false; });
  }
  function gtApplyApprove(id){
    var t = gtFindTask(id);
    if (!t) return;
    var d = gtApprovalOf(id) || {};
    d.decision = '승인 · 준비 시작';
    d.by = '대표님';
    d.at = new Date().toISOString();
    d.queue = false;
    BD.gtApprovals[id] = d;
    gtApprovalsSave(BD.gtApprovals);
    renderGrantPane();
    toast('✅ 승인됨 · 작업 요청됨 — ' + id);
    gtPostApproveQueue(t, d).then(function(ok){
      if (ok){ d.queue = true; gtApprovalsSave(BD.gtApprovals); renderGrantPane(); }
    });
  }
  function gtApproveHTML(o, grantId){
    var id = o.id || '';
    var d = gtApprovalOf(id);
    if (d){
      var tm = bdDecTime(d.at);
      var sub = '대표님 승인 · 지원사업 준비 시작 → 작업중 전환 및 치프로 배정 요청';
      var ex = (d.queue ? '실행 큐 기록됨(치프로)' : '기기에 기록됨 — 피클 앱에서 실행 큐로 전달') + (tm ? ' · ' + tm : '');
      return '<div class="gt-appr"><div class="gt-appr-done" role="status">' +
        '<b>✅ 승인됨 · 작업 요청됨</b>' +
        '<span>' + esc(sub) + '</span>' +
        '<span class="gt-appr-sub">' + esc(ex) + '</span>' +
      '</div></div>';
    }
    var gid = grantId || gtGrantIdOfTask(o);
    return '<div class="gt-appr">' + gtMemoHTML(gid) +
      '<div class="gt-actrow">' +
        '<button type="button" class="gt-appr-btn" data-gt-approve="' + esc(id) + '" aria-label="' + esc(id + ' ' + (o.title || '') + ' — 승인 · 준비 시작 (작업중 전환 및 치프로 배정 요청)') + '">✅ 승인 · 준비 시작</button>' +
        (gid ? '<button type="button" class="gt-holdbtn" data-gt-hold="' + escAttr(gid) + '" aria-label="' + escAttr(gid + ' — 보류') + '">⏸ 보류</button>' +
        '<button type="button" class="gt-passbtn" data-gt-pass="' + escAttr(gid) + '" aria-label="' + escAttr(gid + ' — 패스(제외)') + '">⏭️ 패스(제외)</button>' : '') +
      '</div>' +
      gtActNoteHTML() +
    '</div>';
  }
  /* 업무 카드(오늘_업무판)와 연결된 지원사업 공고ID — 시트 지원사업 비고의 CK-… 업무ID 로 찾는다 */
  function gtGrantIdOfTask(o){
    var tid = (o && o.id) || '';
    var gs = (BD.data && BD.data.grants) || [];
    for (var i = 0; i < gs.length; i++){
      if (String(gs[i].note || '').indexOf(tid) >= 0) return gs[i].id;
    }
    return '';
  }
  function renderGrantPane(){
    var host = $('#gtList');
    if (!host) return;
    var data = BD.data;
    if (!data){
      host.innerHTML = '<p class="bd-empty">' + esc(BD.err || '시트를 읽는 중…') + '</p>';
      return;
    }
    var grants = data.grants;
    if (!grants || !grants.length){
      host.innerHTML = '<p class="bd-empty">' + esc(data.grantsMissing ? '지원사업 탭을 읽지 못했어요 — 잠시 뒤 다시 눌러 주세요' : '시트 지원사업 탭에 올라온 공고가 없어요') + '</p>';
      return;
    }
    var groups = [], byKey = {};
    for (var i = 0; i < grants.length; i++){
      var st = gtEffectiveStatus(grants[i]) || '기타';
      if (!byKey[st]){ byKey[st] = { key: st, items: [] }; groups.push(byKey[st]); }
      byKey[st].items.push(grants[i]);
    }
    groups.sort(function(a, b){
      var ia = GT_STATUS_ORDER.indexOf(a.key), ib = GT_STATUS_ORDER.indexOf(b.key);
      if (ia < 0) ia = 99;
      if (ib < 0) ib = 99;
      if (ia !== ib) return ia - ib;
      return a.key < b.key ? -1 : 1;
    });
    var counts = [];
    for (var c = 0; c < groups.length; c++) counts.push(groups[c].key + ' ' + groups[c].items.length);
    var h = '<p class="gt-sum">시트 지원사업 탭 ' + grants.length + '건 · ' + escRaw(counts.join(' · ')) + '</p>';
    for (var g = 0; g < groups.length; g++){
      var G = groups[g], meta = GT_STATUS_META[G.key] || { sub: '시트 상태값 그대로', empty: '' };
      G.items.sort(function(a, b){
        var da = gtDueKey(a), db = gtDueKey(b);
        if (da !== db) return da < db ? -1 : 1;
        return String(a.id || '').localeCompare(String(b.id || ''));
      });
      h += '<section class="gt-group" data-gt-group="' + escAttr(G.key) + '">' +
           '<div class="gt-gh"><h2>' + escRaw(G.key) + '<em class="gt-gn">' + G.items.length + '</em></h2>' +
           '<span class="gt-gs">' + esc(meta.sub) + '</span></div>' +
           '<div class="bd-list gt-list">';
      for (var n = 0; n < G.items.length; n++) h += gtCard(G.items[n], n);
      h += '</div></section>';
    }
    host.innerHTML = h;
  }

  /* ── 공통업무판 탭 전환 · 렌더 ──────────────────────────── */
  /* 2027-01-02 대표님 지시: 결재함 대기(대표님_승인대기함 '대기') 수와 업무판 승인대기(오늘_업무판 '승인대기') 수가
     다를 때만 사옥 상단에 불일치 경고 1줄을 자동으로 뜨게 한다 (같으면 숨김) */
  function bdUpdateMismatch(){
    var el = document.getElementById('ck3Mismatch');
    if (!el) return;
    var d = BD.data;
    if (!d || !d.mismatch){ el.hidden = true; el.textContent = ''; return; }
    var a = (d.approvalPendingCount == null ? '-' : d.approvalPendingCount);
    var t = (d.taskWaitingCount == null ? '-' : d.taskWaitingCount);
    el.textContent = '⚠️ 결재함·업무판 불일치 — 결재함 대기 ' + a + '건 ≠ 업무판 승인대기 ' + t + '건 · 시트를 맞춰 주세요';
    el.hidden = false;
  }
  function bdCounts(){
    var d = BD.data;
    if (!d) return;
    /* 2026-12-29 대표님 지시: 결재함 탭 배지는 '대기' 건수만 (0건이면 0) */
    var ap = d.approvals || [], pend = 0;
    for (var i = 0; i < ap.length; i++){ if (bdApprovalPending(ap[i])) pend++; }
    var na = $('#bdNApprove'); if (na) na.textContent = String(pend);
    var nt = $('#bdNToday'); if (nt) nt.textContent = String((d.tasks || []).length);
  }
  function bdStampText(){
    var d = BD.data;
    if (!d) return BD.err || '시트 읽는 중…';
    var live = d.source === 'live';
    var where = live ? '시트 실시간' : '저장된 시트 사본';
    return where + ' · 시트 기준 ' + (d.stamp || '-') + (d.stale ? ' · 잠시 옛 값' : '');
  }
  function bdShowTab(tab){
    if (tab !== 'approve' && tab !== 'today' && tab !== 'numbers' && tab !== 'ideas') tab = 'approve';
    BD.tab = tab;
    if (tab === 'ideas') renderIdeasPane();
    var panes = $$('.bd-pane');
    for (var i = 0; i < panes.length; i++) panes[i].hidden = panes[i].getAttribute('data-bd-pane') !== tab;
    var tabs = $$('.bd-tab');
    for (var j = 0; j < tabs.length; j++){
      var on = tabs[j].getAttribute('data-bd-tab') === tab;
      tabs[j].classList.toggle('on', on);
      tabs[j].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    var main = $('#ck3Main');
    if (main) main.scrollTop = 0;
  }
  function renderBoard(){
    BD.decisions = bdDecisionsLoad();
    BD.gtApprovals = gtApprovalsLoad();
    bdCounts();
    var st = $('#bdStamp'); if (st) st.textContent = bdStampText();
    var d = BD.data;
    if (d){
      if (BD.cat !== 'all'){
        var okc = false, cats = d.cats || [];
        for (var i = 0; i < cats.length; i++) if (cats[i].key === BD.cat) okc = true;
        if (!okc) BD.cat = 'all';
      }
      if (BD.status !== 'all' && !(d.statusCounts || {})[BD.status]) BD.status = 'all';
    }
    renderApprovalPane();
    renderTodayPane();
    renderNumbersPane();
    renderIdeasPane();
    renderGrantPane();
    bdUpdateMismatch();
    bdShowTab(BD.tab);
  }
  function loadBoard(force){
    if (BD.loading) return;
    BD.loading = true;
    BD.err = '';
    var url = 'api/board' + (force ? '?refresh=1' : '');
    var p;
    try{ p = fetch(url, { cache: 'no-store' }); }catch(e){ p = Promise.reject(e); }
    /* 공개 PWA(pwa-static.js)의 fetch 는 api/... 를 이미 JSON 객체로 돌려준다 — Response 인 척도 받는다 */
    p.then(function(r){ return (r && typeof r.json === 'function') ? r.json() : r; }).then(function(j){
      BD.loading = false;
      if (j && j.ok !== false){
        BD.data = j;
        BD.err = '';
        renderBoard();
        renderSync();
      } else {
        BD.err = (j && j.error) || '시트를 읽지 못했어요';
        if (!BD.data) renderBoard(); else toast(BD.err, true);
      }
    }).catch(function(){
      BD.loading = false;
      BD.err = '시트를 읽지 못했어요 — 잠시 뒤 다시 눌러 주세요';
      if (!BD.data) renderBoard(); else toast(BD.err, true);
    });
  }

  /* ── 전체화면(확대) · 기존 실행 큐 보기 ─────────────────── */
  function bdSetFull(on){
    BD.full = !!on;
    if (document.body && document.body.classList) document.body.classList.toggle('bd-full', BD.full);
    var b = $('#bdFullBtn');
    if (b){
      b.textContent = BD.full ? '✕ 돌아가기' : '전체화면';
      b.setAttribute('aria-pressed', BD.full ? 'true' : 'false');
      b.setAttribute('aria-label', BD.full ? '전체화면 닫고 돌아가기' : '전체화면으로 크게 보기');
    }
  }
  function bdOpenQueue(on){
    BD.queue = !!on;
    var root = $('#bdRoot'), qs = $('#ck3QueueSec'), tg = $('#bdQueueToggle');
    if (root) root.hidden = BD.queue;
    if (qs) qs.hidden = !BD.queue;
    if (tg) tg.setAttribute('aria-expanded', BD.queue ? 'true' : 'false');
    if (BD.queue) bdSetFull(false);
    var main = $('#ck3Main'); if (main) main.scrollTop = 0;
    updateHomeFab();
  }

  /* ── 탭4: 더보기 ─────────────────────────────────────────── */
  function renderMore(){
    var host = $('#ck3PaneMore');
    if (!host) return;
    /* 2026-12-29 상단 초간단 다이어트: 공통업무판 도구줄(#bdTop — 원본 시트 크게 열기 · 새로고침 · 전체화면)을
       이 '더보기' 안으로 옮겨 단다. 노드를 옮기므로 기존 버튼 리스너(bind)는 그대로 살아 있다. */
    var tools = document.getElementById('bdTop');
    if (tools && tools.parentNode) tools.parentNode.removeChild(tools);
    var chev = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    /* 2026-12-26 대표님 지시: AI 영화감독실(영화방) 메뉴는 숨김 — 화면(#directorFull)·저장 키(ck_film_*)는 아카이브로 보존 */
    var items = [
      { key: 'queue', t: '[보관용] 기존 실행 큐', d: '보관용 — 2026-12-26 옛 화면 그대로 (평소엔 공통업무판을 써요)' },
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
    /* 2027-01-02 대표님 지시: '게시 문구 복사' 카드를 채널 현황에서 이 더보기 탭으로 옮겨 단다 (복사 기능 그대로) */
    var S = window.CFO_SNS;
    h += '<section class="ck3-block ck3-capbox" id="ck3CapBox" aria-label="게시 문구 복사">' +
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
      (S && S.rule ? '<p class="ck3-pub-note">' + esc('규칙 · ' + stripEmoji(S.rule)) + '</p>' : '') +
    '</section>';
    h += '<div class="ck3-more-tools" id="bdMoreTools"><div class="ck3-sec-h"><h2 class="ck3-sec-t">공통업무판 도구</h2><span class="ck3-asof">원본 시트 · 새로고침 · 전체화면</span></div></div>';
    host.innerHTML = h;
    var box = document.getElementById('bdMoreTools');
    if (box && tools){
      tools.hidden = false;
      box.appendChild(tools);
    }
  }

  /* ── 탭 이동 · history.pushState / popstate ─────────────── */
  function showTab(tab){
    if (tab !== 'today' && tab !== 'channels' && tab !== 'grant' && tab !== 'more') tab = 'today';
    if (tab !== 'today' && BD.full) bdSetFull(false);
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
    if (tab === 'grant') renderGrantPane();
    if (tab === 'more') renderMore();
    updateHomeFab();
  }
  function goTab(tab){
    if (tab === 'meeting'){ openMeeting(); return; }
    if (tab === HS.tab){
      if (tab === 'today' && BD.queue){ bdOpenQueue(false); bdShowTab(BD.tab); return; }
      var m = $('#ck3Main'); if (m) m.scrollTop = 0; return;
    }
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
    /* 2026-12-29 대표님 지시: 오른쪽 아래 '사옥 바로가기' 버튼이 카드 맨 아래 [📎 파일 열기]를 반쯤 가림 →
       화면에서는 항상 숨긴다 (가운데 CK 치어킹사옥 로고와 '더보기' 탭에서 이미 열림 · 코드·동작은 보존) */
    show = false;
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
    bdOpenQueue(false);
    bdSetFull(false);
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
    var inDetail = !!(b.closest && b.closest('#ck3Detail'));
    if (!window.CFOQueue){ toast('실행 큐를 불러오지 못했어요 — 잠시 뒤 다시 눌러 주세요', true); return; }
    if (act === 'execute'){
      if (b.disabled) return;
      b.disabled = true;
      CFOQueue.execute(id).then(function(){
        toast('실행 요청을 큐에 넣었어요 — 배정됨(' + (card.owner || '담당') + ')');
      }).catch(function(){}).then(function(){ b.disabled = false; });
    } else if (act === 'question'){
      HS.target = id; HS.askOpen = true;
      updateAskTarget();
      highlightTarget();
      /* 상세 팝업에서 [질문]을 누르면 팝업을 닫고(뒤로가기 복귀) 질문 입력칸으로 포커스 */
      if (inDetail){ HS.focusAsk = true; closeDetail(); return; }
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
        if (inDetail) closeDetail();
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
        loadBoard(true);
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
    /* 카드: [실행/질문/빼기] 버튼은 그대로 동작, 그 밖의 카드 본문을 누르면 큰 상세 팝업 */
    var cards = $('#ck3Cards');
    if (cards) cards.addEventListener('click', function(e){
      var t = e.target;
      if (t && t.closest && t.closest('[data-ck3-act]')){ onCardsClick(e); return; }
      if (t && t.closest && t.closest('a')) return;
      var art = (t && t.closest) ? t.closest('.ck3-card') : null;
      if (art){
        var cid = art.getAttribute('data-ck3-card') || '';
        if (cid) openDetail(cid);
      }
    });
    /* 📋 상세 팝업 — 배경 탭 · [닫기] X · [실행/질문/빼기] */
    var detailEl = $('#ck3Detail');
    if (detailEl) detailEl.addEventListener('click', function(e){
      var t = e.target;
      if (t === detailEl){ closeDetail(); return; }
      if (t && t.closest && t.closest('#ck3DetailClose')){ closeDetail(); return; }
      if (t && t.closest && t.closest('[data-ck3-act]')){ onCardsClick(e); return; }
    });
    /* 질문 입력 바 접기 — 선택 해제하고 다시 숨김 */
    var askClose = $('#ck3AskClose');
    if (askClose) askClose.addEventListener('click', function(){
      HS.askOpen = false; HS.target = '';
      updateAskTarget(); highlightTarget();
    });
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
      var mt = e.target;
      if (!mt || !mt.closest) return;
      var mcp = mt.closest('[data-ck3-copy]');
      if (mcp){
        var mel = document.getElementById(mcp.getAttribute('data-ck3-copy'));
        copyText(mel ? (mel.textContent || '').trim() : '', '복사했어요 — 붙여넣기만 하세요');
        return;
      }
      var b = mt.closest('[data-ck3-more]');
      if (!b) return;
      var k = b.getAttribute('data-ck3-more');
      if (k === 'finance') openFinance();
      else if (k === 'aitick') openAiTick();
      else if (k === 'queue'){ goTab('today'); bdOpenQueue(true); }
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
      /* 📋 상세 팝업이 열려 있었다면 — 닫기만 하고 직전 '오늘·실행' 화면·스크롤 위치로 복귀 (다른 탭·화면으로 튀지 않는다) */
      if (HS.detail || HS.detailExit){
        HS.detailExit = false;
        if (HS.detail) closeDetail(true);
        restoreAfterDetail(st);
        return;
      }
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
          if (HS.detail) renderDetail();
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
      if (e.key && e.key.indexOf('ck_idea_') === 0) renderIdeasPane();
      if (e.key === GT_AP_KEY) renderGrantPane();
    });
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'visible'){ updateMeetDot(); renderSync(); }
    });
    /* 📋 공통업무판 — 3탭 · 분류/상태 칩 · 승인/보완 필요 · 전체화면 · 기존 실행 큐 */
    var bdRoot = $('#bdRoot');
    if (bdRoot) bdRoot.addEventListener('click', function(e){
      var t = e.target; if (!t || !t.closest) return;
      var tb = t.closest('[data-bd-tab]');
      if (tb){ bdShowTab(tb.getAttribute('data-bd-tab')); return; }
      var cchip = t.closest('[data-bd-cat]');
      if (cchip){ BD.cat = cchip.getAttribute('data-bd-cat') || 'all'; renderApprovalPane(); return; }
      var schip = t.closest('[data-bd-status]');
      if (schip){ BD.status = schip.getAttribute('data-bd-status') || 'all'; renderTodayPane(); return; }
      if (t.closest('[data-bd-iact]')){ ideaOnClick(t); return; }
      var dec = t.closest('[data-bd-decide]');
      if (dec){ bdApplyDecision(dec.getAttribute('data-bd-id') || '', dec.getAttribute('data-bd-decide') || ''); return; }
    });
    /* 🏛 지원사업 탭 — '검토중' 카드 맨 아래 [승인 · 준비 시작] (2026-12-29 대표님 확정) */
    var gtPane = $('#ck3PaneGrant');
    if (gtPane) gtPane.addEventListener('click', function(e){
      var t = e.target; if (!t || !t.closest) return;
      var gb = t.closest('[data-gt-approve]');
      if (gb){ gtApplyApprove(gb.getAttribute('data-gt-approve') || ''); return; }
      var hb = t.closest('[data-gt-hold]');
      if (hb){
        var hid = hb.getAttribute('data-gt-hold') || '';
        if (hid) gtApplyHoldPass(hid, '보류');
        return;
      }
      var pb = t.closest('[data-gt-pass]');
      if (pb){
        var pid = pb.getAttribute('data-gt-pass') || '';
        if (pid) gtApplyHoldPass(pid, '제외');
        return;
      }
    });
    var bdRefreshBtn = $('#bdRefresh');
    if (bdRefreshBtn) bdRefreshBtn.addEventListener('click', function(){ loadBoard(true); toast('시트를 다시 읽는 중…'); });
    var bdFullBtn = $('#bdFullBtn');
    if (bdFullBtn) bdFullBtn.addEventListener('click', function(){
      /* 전체화면은 '더보기 → 공통업무판 도구'에서 연다 → 공통업무판 탭으로 옮긴 뒤 전체화면 */
      var on = !BD.full;
      if (on && HS.tab !== 'today') showTab('today');
      bdSetFull(on);
    });
    var bdFullExit = $('#bdFullExit');
    if (bdFullExit) bdFullExit.addEventListener('click', function(){ bdSetFull(false); });
    var bdQBtn = $('#bdQueueToggle');
    if (bdQBtn) bdQBtn.addEventListener('click', function(){ bdOpenQueue(true); });
    var bdBackBtn = $('#bdBackBtn');
    if (bdBackBtn) bdBackBtn.addEventListener('click', function(){ bdOpenQueue(false); });
    var bdSyncBtn = $('#bdSyncSet');
    if (bdSyncBtn) bdSyncBtn.addEventListener('click', function(){ bdSetSyncOpen($('#bdSyncForm') ? $('#bdSyncForm').hidden : true); });
    var bdSyncForm = $('#bdSyncForm');
    if (bdSyncForm) bdSyncForm.addEventListener('submit', bdSaveSyncUrl);
    setInterval(updateMeetDot, 15000);
  }

  /* 🧹 2027-01-02 대표님 지시: 상단 미니미 줄 제거 — 걷는 트랙(.ck-walk-track)이 없어졌으니
     fitWalk 는 트랙이 있을 때만 계산하고 없으면 그냥 빠져나온다 (resize 리스너도 그대로 안전) */
  function fitWalk(){
    var w = document.getElementById('ckWalk');
    if (!w) return;
    var tr = w.querySelector('.ck-walk-track');
    if (!tr) return;
    var ww = tr.clientWidth || w.clientWidth || 0;
    var amp = Math.max(12, ww - 16 - 58 - 3 * 68);
    try{ w.style.setProperty('--wk-amp', amp + 'px'); }catch(e){}
  }

  function loadOfficeMeta(){
    fetch('api/load', { cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(j){
        if (j && j.as_of){
          HS.asOf = j.as_of;
          renderSync();
        }
        /* ④ 아이디어 탭 — 회의실 문서에서 모은 제안(ideas). 공개 PWA 스냅샷은 빈 목록(비공개) */
        if (j && (j.ideas || j.doc_ideas)){
          IDEA.doc = j.doc_ideas || j.ideas || [];
          renderIdeasPane();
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
    renderBoard();
    loadBoard(false);
    loadOfficeMeta();
    updateMeetDot();
    if (document.getElementById('ck3PaneChannels')) renderChannels();
    if (document.getElementById('ck3PaneMore')) renderMore();
    updateHomeFab();
    fitWalk();
    window.addEventListener('resize', fitWalk);
    window.addEventListener('orientationchange', function(){ setTimeout(fitWalk, 120); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
