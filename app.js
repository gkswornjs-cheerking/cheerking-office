/* CHEER FAMILY AI OFFICE — 화면 동작 */
(function(){
  'use strict';

  var D = window.initialData || {};
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s){
    /* 2026-12-30 대표님 지시: 화면에 백틱·마크다운 기호·화살표·cr 축약어가 그대로 찍히지 않게 방어 정제 */
    var t = String(s == null ? '' : s);
    t = t.replace(/`+/g, '').replace(/\*\*|__/g, '').replace(/^\s{0,3}#{1,6}\s*/gm, '')
         .replace(/\s*(?:→|⇒|➔|➜|⟶)\s*/g, '에서 ').replace(/(\d[\d,\.]*)\s*cr\b/g, '$1 크레딧');
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* 2026-12-30: href 등 URL 속성값 전용 — plainText 정제를 타지 않는 순수 HTML 속성 이스케이프 */
  function escAttr(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function lsGet(k, d){ try{ var v = localStorage.getItem(k); return v == null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); return true; }catch(e){ return false; } }
  function lsJson(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }

  var K = {
    staff: 'cf_staff_list',
    meetingUrl: 'cf_meeting_url',
    notes: 'cf_lounge_notes',
    meetingState: 'cf_meeting_state',
    meetingMsgs: 'cf_meeting_msgs',
    decideOpen: 'cf_meeting_decide_open'
  };
  var CMD = [
    ['cmdAll', 'cf_cmd_all', 'savedAll'],
    ['cmdChiking', 'cf_cmd_chiking', 'savedChiking'],
    ['cmdChibiseo', 'cf_cmd_chibiseo', 'savedChibiseo'],
    ['cmdChibujang', 'cf_cmd_chibujang', 'savedChibujang'],
    ['cmdMeeting', 'cf_meeting_call', 'savedMeeting'],
    ['cmdStudio', 'cf_content_req', 'savedStudio']
  ];
  /* 2026-12-23 치클이 입사 — 대표(한재권) → 부대표(치킹이) → 본부장(치부장) → 차장(치비서) → 과장(치프로·치실장) → 막내(치클이) */
  var DEFAULT_STAFF = [
    { id:'chiking', name:'치킹이', role:'부대표', duty:'AI 피클 · 총괄 조율 · 블로그 전담 · 일정·예매·세무·공고·사옥', engine:'Pickle', color:'#D8678C', icon:'🐣', url:'' },
    { id:'chibujang', name:'치부장', role:'본부장', duty:'Muse · 공식 인스타·스레드 전담 · 영상·이미지 제작 · 영업', engine:'Muse', color:'#3F6FB5', icon:'🎬', url:'' },
    { id:'chibiseo', name:'치비서', role:'차장', duty:'GPT(Codex 겸임) · 유튜브(치어킹코리아·치어킹받네) 전담 · 카피·BGM', engine:'GPT', color:'#2E8B6F', icon:'🧠', url:'https://chatgpt.com/dots' },
    { id:'chipro', name:'치프로', role:'과장', duty:'클로드 · 전사 회의 전면 참여 · 입찰·대형 제안서·법률·랜딩페이지 기획', engine:'Claude', color:'#C9652E', icon:'🦊', url:'' },
    { id:'chisiljang', name:'치실장', role:'과장', duty:'제미나이 · 영상 콘티 · B2B · 드라이브 자료 선별', engine:'Gemini', color:'#7C5CC4', icon:'🌟', url:'' },
    { id:'chikeuli', name:'치클이', role:'막내', duty:'Claude Duet · 영업 메일 회신 체크 · 기획안·제안서(영문 포함) 초안 · 회의실 요약 · 사전 질문지', engine:'Claude Duet', color:'#E87A5D', icon:'🎶', url:'' }
  ];
  var COLORS = ['#D8678C','#2E8B6F','#3F6FB5','#7C5CC4','#D9A441','#C0763A','#3E8E9E','#5A5F6B'];
  var WHO = {
    me:{ name:'대표님', color:'#5A6B84', icon:'👤' },
    chiking:{ name:'치킹이', color:'#D8678C', icon:'🐣' },
    chibiseo:{ name:'치비서', color:'#2E8B6F', icon:'🧠' },
    chibujang:{ name:'치부장', color:'#3F6FB5', icon:'🎬' },
    chipro:{ name:'치프로', color:'#C9652E', icon:'🦊' },
    chisiljang:{ name:'치실장', color:'#7C5CC4', icon:'🌟' },
    chikeuli:{ name:'치클이', color:'#E87A5D', icon:'🎶' },
    chirongi:{ name:'치록이', color:'#4141B0', icon:'🐈‍⬛' },   /* 2026-12-23 퇴사 — 옛 기록 표시용 */
    doc:{ name:'회의록', color:'#A8977F', icon:'📄' }
  };

  var S = {
    staff:null, notes:null, reports:{}, events:[], docs:[], media:[],
    editing:null, color:COLORS[0], room:null, lastFetch:0, called:false
  };
  var M = {
    msgs:[], media:[], sources:[], seq:0, open:true, tab:'talk',
    expanded:{}, busy:false, poll:null, docUrl:'', pending:0,
    decisions:[], decisionsOpen:0, summary:null, summariesPending:0, decideOpen:true, deciding:false
  };
  var OPS = { tab:'report', rptOpen:{}, ideaFilter:'', taskFilter:'', ideaCache:{} };
  var TASK_STATUS = ['진행중', '완료', '대기'];
  var TASK_SEED = [
    { id:'chiking-1', ai:'chiking', status:'진행중', title:'매일 오전 10:00 아침 브리핑', memo:'자동 진행중 · 업무·일정·메일 요약 보고' },
    { id:'chiking-2', ai:'chiking', status:'진행중', title:'매일 13:00 블로그 포스팅 (화·금 치어킹 공식 블로그 링크 포함)', memo:'자동 진행중 · 구글 블로그 발행 + 네이버 초안·이미지 준비' },
    { id:'chiking-3', ai:'chiking', status:'진행중', title:'유튜브(월·수·금 19:00 쇼츠) · 공식 인스타(화·목·일 19:00) 발행 감시', memo:'채널 전담 이관 · 유튜브=치비서, 공식 인스타·스레드=치부장 (치킹이는 확인·보고)' },
    { id:'chiking-4', ai:'chiking', status:'진행중', title:'평일 09:00 나라장터·지자체 행사 공고 감시', memo:'자동 진행중 · 새 공고가 뜨면 요약 + 제안 기획안 초안까지 보고' },
    { id:'chiking-5', ai:'chiking', status:'진행중', title:'1월 원정 이동 항공권 특가 감시', memo:'자동 진행중 · 매일 10:00·20:00 조회, 값이 내려가면 알림' },
    { id:'chiking-6', ai:'chiking', status:'대기', title:'센터 대관 공개 전환 확인', memo:'대기 이유 · 시설 사진과 저녁 시간표를 아직 못 받아 비공개 상태' },
    { id:'chibiseo-1', ai:'chibiseo', status:'완료', title:'영업 제안 메일 2건 발송', memo:'완료됨 · 실제 발송 확인' },
    { id:'chibiseo-2', ai:'chibiseo', status:'완료', title:'회사소개서·아카데미소개서 문구 다듬기', memo:'완료됨 · 회사 자료실에 수정본 저장' },
    { id:'chibujang-1', ai:'chibujang', status:'완료', title:'결혼식 주니어 공연 릴스/쇼츠 완성본', memo:'완료됨 · 드라이브 폴더 업로드 끝' },
    { id:'chibujang-2', ai:'chibujang', status:'진행중', title:'공연 10초 클립 기반 60초 홍보 영상 제작', memo:'진행중 · 드라이브 원본 동기화 후 이어 붙이기' },
    { id:'chisiljang-1', ai:'chisiljang', status:'진행중', title:'영상 콘티 · B2B 설계 · 기존 드라이브 자료 선별', memo:'진행중 · 치실장(과장) 담당' }
  ];
  var PROPOSERS = [
    { id:'ceo', name:'대표님', color:'#8B5A33' },
    { id:'chiking', name:'치킹이', color:'#D8678C' },
    { id:'chibiseo', name:'치비서', color:'#2E8B6F' },
    { id:'chibujang', name:'치부장', color:'#3F6FB5' },
    { id:'chipro', name:'치프로', color:'#C9652E' },
    { id:'chisiljang', name:'치실장', color:'#7C5CC4' },
    { id:'chikeuli', name:'치클이', color:'#E87A5D' }
  ];
  /* 2026-12-23 퇴사한 치록이 — 옛 아이디어·기록의 제안자 표시용(새 제안자 목록에는 넣지 않는다) */
  var LEGACY_PROPOSERS = [
    { id:'chirongi', name:'치록이', color:'#5B5BD6' }
  ];

  function todayISO(){
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function hhmm(iso){
    if (!iso) return '';
    var s = String(iso);
    if (s.length <= 10) return '종일';
    var p = s.split('T');
    if (p.length < 2) return '';
    return p[1].slice(0, 5);
  }
  function dayLabel(iso){
    var s = String(iso || '');
    var d = s.slice(5, 10).replace('-', '.');
    return d || '';
  }

  var toastT = null;
  function toast(msg, warn){
    var el = $('#toast');
    el.textContent = msg;
    el.className = 'toast on' + (warn ? ' warn' : '');
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function(){ el.className = 'toast'; }, 2400);
  }

  /* 클립보드 복사 — 앱 웹뷰에서 navigator.clipboard 가 막혀도 되게 두 길을 둔다 */
  function clipFallback(t, done){
    var ta = document.createElement('textarea');
    ta.value = t;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(ta);
    var ok = false;
    try{
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, t.length);
      ok = document.execCommand('copy');
    }catch(e){ ok = false; }
    document.body.removeChild(ta);
    if (ok) done();
    else toast('복사가 막혔어요 — 글자를 길게 눌러 선택해 주세요', true);
  }
  function copyClip(t, msg){
    if (!t) return;
    var done = function(){ toast(msg || '복사했어요 — 붙여넣기만 하세요'); };
    try{
      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(t).then(done, function(){ clipFallback(t, done); });
        return;
      }
    }catch(e){}
    clipFallback(t, done);
  }

  /* ───────────── 직원 ───────────── */
  function staffList(){
    if (!S.staff){
      var v = lsJson(K.staff, null);
      S.staff = (v && v.length ? v : DEFAULT_STAFF.slice());
    }
    return S.staff;
  }
  function staffOf(id){
    var l = staffList(), i;
    for (i = 0; i < l.length; i++){ if (l[i].id === id) return l[i]; }
    return null;
  }

  /* ───────────── 평면도 ───────────── */
  function badges(){
    var b = {};
    if (decideItems().length) b.ceo = decideItems().length;
    if (todayEvents().length) b.ceo = (b.ceo || 0) + todayEvents().length;
    return b;
  }
  function state_docsCount(){ return S.docs.length; }
  function meetingPending(){
    return (M.pending || 0) + (M.decisionsOpen || 0) + (M.summariesPending || 0);
  }

  function buildPlan(){
    var host = $('#planLayer');
    if (!host || !window.OFFICE_SCENE) return;
    host.innerHTML = window.OFFICE_SCENE.build(staffList(), badges(), S.room);
    var vb = window.OFFICE_SCENE.VB;
    $('#scene').setAttribute('viewBox', vb
      ? (vb.x + ' ' + vb.y + ' ' + vb.w + ' ' + vb.h)
      : ('-8 -8 ' + (window.OFFICE_SCENE.PLAN_W + 16) + ' ' + (window.OFFICE_SCENE.PLAN_H + 22)));
  }
  function buildLegend(){
    /* 2026-12-21 2×2 4방 개편 — 숨긴 방(hidden)은 메뉴에서도 뺀다.
       하단 큰 탭 4개: 01 대표님실 · 02 업무상황실 · 03 SNS 예약·전광판실 · 04 정산·수익실
       (2026-12-24: 03 음악 스튜디오 → SNS 예약·전광판실) */
    var rooms = window.OFFICE_SCENE.ROOMS.filter(function(r){ return !r.deco && !r.hidden; });
    rooms.sort(function(a, b){ return (a.no || '').localeCompare(b.no || ''); });
    $('#legend').innerHTML = rooms.map(function(r){
      return '<button class="chiproom" type="button" data-room="' + r.id + '">' +
        '<span class="no">' + esc(r.no) + '</span>' +
        '<span class="tabtx">' + esc(r.tab || r.name) + '</span>' +
        '<span class="dot"></span></button>';
    }).join('');
  }
  function updateLegend(){
    var b = badges();
    $$('.chiproom').forEach(function(el){
      var id = el.getAttribute('data-room');
      el.classList.toggle('has', !!b[id]);
      el.classList.toggle('on', S.room === id);
    });
  }

  /* ───────────── 패널 ───────────── */
  function roomOf(id){
    var rs = window.OFFICE_SCENE.ROOMS, i;
    for (i = 0; i < rs.length; i++){ if (rs[i].id === id) return rs[i]; }
    return null;
  }
  var skipNextPop = false;
  function pushRoomHistory(id){
    try {
      if (window.history && window.history.pushState){
        if (window.history.state && window.history.state.cfoRoom){
          window.history.replaceState({ cfoRoom: id }, '');
        } else {
          window.history.pushState({ cfoRoom: id }, '');
        }
      }
    } catch (e) {}
  }
  function popRoomHistory(){
    try {
      if (window.history && window.history.state && window.history.state.cfoRoom){
        skipNextPop = true;
        window.history.back();
      }
    } catch (e) {}
  }
  window.addEventListener('popstate', function(){
    if (skipNextPop){ skipNextPop = false; return; }
    var exf = document.getElementById('execFull');
    if (exf && !exf.hidden){ closeExec(true); return; }
    var atf = document.getElementById('aiTickFull');
    if (atf && !atf.hidden){ closeAiTick(true); return; }
    var sf = document.getElementById('schedFull');
    if (sf && !sf.hidden){ closeSchedule(true); return; }
    if (S.room){
      /* 🏟️ 흥행 전광판·🎬 AI 영화감독실을 방 위에 열었다 닫을 때 돌아오는 popstate 는 방을 닫지 않는다
         (닫힐 때 history.state 가 지금 방 상태 그대로 돌아온다) */
      if (window.history && window.history.state && window.history.state.cfoRoom === S.room) return;
      closeFull(true);
      closePanel(true);
    }
  });

  function openRoom(id){
    /* 2026-12-21 2×2 4방 개편: 평면도·하단 탭에 있는 4개 방만 연다 (숨긴 방은 무시) */
    var r = roomOf(id);
    if (!r || r.hidden) return;
    pushRoomHistory(id);
    S.room = id;
    if (id === 'meeting' || id === 'ops' || id === 'sns' || id === 'finance'){
      buildPlan();
      updateLegend();
      openFull(id);
      return;
    }
    var cf = $('#chatFull'), of = $('#opsFull'), snf = $('#snsFull'), ff = $('#financeFull');
    if (cf) cf.hidden = true;
    if (of) of.hidden = true;
    if (snf) snf.hidden = true;
    if (ff) ff.hidden = true;
    $('#panelNo').textContent = r.no;
    $('#panelName').textContent = (r.emoji ? r.emoji + ' ' : '') + r.name;
    $('#panelEn').textContent = r.en;
    $$('.sec').forEach(function(s){ s.classList.toggle('on', s.getAttribute('data-room') === id); });
    $('#panel').classList.add('open');
    $('#panel').scrollTop = 0;
    $('#scrim').classList.add('on');
    if ($('#panelEmpty')) $('#panelEmpty').style.display = 'none';
    if (id === 'staff') renderStaff();
    if (id === 'studio') renderStudioPublish();
    if (id === 'ceo') renderCEO();
    if (id === 'chiking') renderChikingRoom();
    if (id === 'chibujang') renderChibujangRoom();
    buildPlan();
    updateLegend();
  }

  /* 🏆 전 직원 성과실 · ⑥ 업무상황실 · 📺 SNS 예약·전광판실 · B1 정산·수익실은
     반쪽 시트가 아니라 화면 전체를 채우는 방으로 연다 */
  function openFull(which){
    closePanel(true);
    S.room = which;
    buildPlan();
    updateLegend();
    var chat = $('#chatFull'), ops = $('#opsFull'), perf = $('#perfFull'),
        sns = $('#snsFull'), fin = $('#financeFull');
    if (chat) chat.hidden = true;              /* 2층 대화형 회의실은 폐기 — 대화는 4층 👑 임원진 회의방 */
    if (ops) ops.hidden = (which !== 'ops');
    if (perf) perf.hidden = (which !== 'meeting');
    if (sns) sns.hidden = (which !== 'sns');
    if (fin) fin.hidden = (which !== 'finance');
    if (which === 'meeting'){
      renderPerf();
      var pb = $('#perfBody');
      if (pb) pb.scrollTop = 0;
    } else if (which === 'ops'){
      if (window.__opsBoot) window.__opsBoot(D);
    } else if (which === 'sns'){
      renderSns();
      var sb = $('#snsBody');
      if (sb) sb.scrollTop = 0;
    } else if (which === 'finance'){
      FI_MONTH = 'dec';          /* 방을 열면 항상 최신 달(26년 12월)부터 — 11월은 방 안 탭으로 */
      renderFinance();
      var fb = $('#financeBody');
      if (fb) fb.scrollTop = 0;
    }
  }
  function closeFull(fromPop){
    var chat = $('#chatFull'), ops = $('#opsFull'), perf = $('#perfFull'),
        sns = $('#snsFull'), fin = $('#financeFull');
    if (chat) chat.hidden = true;
    if (ops) ops.hidden = true;
    if (perf) perf.hidden = true;
    if (sns) sns.hidden = true;
    if (fin) fin.hidden = true;
    var menu = $('#chatMenu'); if (menu) menu.hidden = true;
    S.room = null;
    buildPlan();
    updateLegend();
    if (!fromPop) popRoomHistory();
  }
  function closePanel(fromPop){
    $('#panel').classList.remove('open');
    $('#scrim').classList.remove('on');
    S.room = null;
    buildPlan();
    updateLegend();
    if (window.matchMedia && window.matchMedia('(min-width: 880px)').matches && $('#panelEmpty')){
      $('#panelEmpty').style.display = '';
    }
    if (!fromPop) popRoomHistory();
  }

  /* ───────────── 보고·일정·문서 ───────────── */
  function todayEvents(){
    var t = D.today || todayISO(), out = [], i;
    for (i = 0; i < S.events.length; i++){ if (S.events[i].date === t) out.push(S.events[i]); }
    return out;
  }
  function reportList(){
    var order = ['chiking', 'chibujang', 'chibiseo', 'chipro', 'chisiljang', 'chikeuli'], out = [], i, r;
    for (i = 0; i < order.length; i++){ r = S.reports[order[i]]; if (r) out.push(r); }
    return out;
  }
  function doingItems(){ return reportList().filter(function(r){ return r.doing; }); }
  function decideItems(){ return reportList().filter(function(r){ return r.decide && r.decide !== '없음'; }); }

  /* 업무상황실 🚀 실행요청(ck_idea_runs) 중 '진행중' 건수 — 2026-12-21
     대표님실 '진행 중' 카운터가 AI 보고서(doing) 2건만 세던 것을 실제 실행요청 기준으로 맞춘다.
     보관·완료·실행 요청됨은 빼고, ops.js normalizeRun 과 같은 규칙으로 상태 문자열을 분류한다. */
  function ceoDoingRuns(){
    var raw = lsGet('ck_idea_runs', '');
    if (!raw) return 0;
    try {
      var arr = JSON.parse(raw);
      if (!arr || !arr.length) return 0;
      var n = 0;
      for (var i = 0; i < arr.length; i++){
        var o = arr[i];
        var st = String((o && o.status) || '');
        if (st === '보관' || /보관|보류|archive/i.test(st)) continue;
        if (st === '완료' || /완료|done/i.test(st)) continue;
        if (st === '진행중' || /진행|progress/i.test(st)) n++;
      }
      return n;
    } catch(e){ return 0; }
  }

  function bullet(el, items, who){
    if (!el) return;
    if (!items || !items.length){ el.innerHTML = '<li class="empty">표시할 내용이 없어요</li>'; return; }
    el.innerHTML = items.map(function(t){
      return '<li>' + (who ? '<span class="who">' + esc(who) + '</span>' : '') + esc(t) + '</li>';
    }).join('');
  }
  function renderStats(){
    $('#statEvents').textContent = todayEvents().length;
    $('#statDoing').textContent = ceoDoingRuns();
    $('#statDecide').textContent = ceoApprovalItems().length;
    $('#statDocs').textContent = S.docs.length;
    var t = D.today || todayISO();
    var wd = ['일','월','화','수','목','금','토'][new Date(t + 'T00:00:00').getDay()];
    $('#brandDate').textContent = t.slice(5).replace('-', '/') + ' (' + wd + ')';
    if (D.as_of) $('#hint').textContent = '보고 ' + D.as_of;
    ceoUpdateTabCounts();
  }

  /* ══════════════════════════════════════════════════════════════
     🪑 대표님실 큰 카테고리 버튼 4개 (2026-12-21 개편)
     · 📅 내 일정 · ✍️ 결재 대기 · 📦 어제의 결과물 · 👑 회의 보고
     · 처음 열면 '내 일정' 하나만 보이고, 누른 버튼의 섹션 하나만 펼친다
     · 마지막으로 본 탭은 이 기기 세션(sessionStorage 'ck_ceo_tab')에만 기억한다
       (localStorage 저장값은 건드리지 않는다 — 미니앱 state 그대로)
     ══════════════════════════════════════════════════════════════ */
  var CEO_TAB_KEY = 'ck_ceo_tab';
  var CEO_TABS = ['today', 'sched', 'approve', 'report', 'meeting'];
  var CEO_TAB_BTN = { today:'ceoTabToday', sched:'ceoTabSched', approve:'ceoTabApprove', report:'ceoTabReport', meeting:'ceoTabMeeting' };
  var CEO_TAB_PANE = { today:'ceoBlockToday', sched:'ceoBlockSched', approve:'ceoBlockApprove', report:'ceoBlockReport', meeting:'ceoBlockMeeting' };
  var CEO_TAB_N = { today:'ceoTabTodayN', sched:'ceoTabSchedN', approve:'ceoTabApproveN', report:'ceoTabReportN', meeting:'ceoTabMeetingN' };

  function ceoTabGet(){
    var v = '';
    try{ v = sessionStorage.getItem(CEO_TAB_KEY) || ''; }catch(e){}
    return CEO_TABS.indexOf(v) >= 0 ? v : 'today';
  }
  function ceoTabApply(id, scrollTop){
    if (CEO_TABS.indexOf(id) < 0) id = 'today';
    try{ sessionStorage.setItem(CEO_TAB_KEY, id); }catch(e){}
    CEO_TABS.forEach(function(t){
      var b = document.getElementById(CEO_TAB_BTN[t]);
      var p = document.getElementById(CEO_TAB_PANE[t]);
      var on = (t === id);
      if (b){ b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; }
      if (p) p.classList.toggle('on', on);
    });
    if (scrollTop){
      var panel = $('#panel');
      if (panel) panel.scrollTop = 0;
    }
  }
  /* 카테고리 버튼 건수 배지 — 지금 화면 데이터에서 센다 */
  function ceoEventCount(){
    var t = D.today || todayISO();
    var n = 0;
    for (var i = 0; i < S.events.length; i++){
      var e = S.events[i];
      if (e && e.date && e.date >= t) n++;
    }
    return n;
  }
  function ceoReportItems(){
    var data = ceoStateJson(CEO_REPORT_KEY, CEO_YESTERDAY_DEFAULT);
    return ((data && data.items) || []).filter(function(it){ return it && it.title; });
  }
  function ceoMeetCount(){
    if (window.__CFO_VIEWER__) return 0;
    var order = ['chiking', 'chibujang', 'chibiseo', 'chipro', 'chisiljang', 'chikeuli'];
    var n = 0;
    order.forEach(function(ai){
      var r = S.reports[ai] || {};
      var done = (r.done || []).filter(function(x){ return x; }).map(function(x){ return ceoMeetClean(x, 110); })
        .filter(function(x){ return !!x; });
      var doing = r.doing ? ceoMeetClean(r.doing, 90) : '';
      if (done.length || doing) n++;
    });
    n += ceoMeetMsgs().length;
    return n;
  }
  function ceoUpdateTabCounts(){
    var c = {
      today: ceoTodayPending(),
      sched: ceoEventCount(),
      approve: ceoApprovalItems().length,
      report: ceoReportItems().length,
      meeting: ceoMeetCount()
    };
    CEO_TABS.forEach(function(t){
      var el = document.getElementById(CEO_TAB_N[t]);
      if (el) el.textContent = String(c[t]);
      var b = document.getElementById(CEO_TAB_BTN[t]);
      if (b){
        var lab = b.querySelector('.ceo-tab-t');
        b.setAttribute('aria-label', (lab ? lab.textContent : '') + ' ' + c[t] + '건');
      }
    });
  }
  function ceoTabBind(){
    var host = document.getElementById('ceoTabs');
    if (!host || host.__bound) return;
    host.__bound = true;
    host.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('.ceo-tab') : null;
      if (!b) return;
      ceoTabApply(b.getAttribute('data-ceo-tab'), true);
    });
    host.addEventListener('keydown', function(e){
      var b = e.target.closest ? e.target.closest('.ceo-tab') : null;
      if (!b) return;
      var i = CEO_TABS.indexOf(b.getAttribute('data-ceo-tab'));
      var next = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % CEO_TABS.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i + CEO_TABS.length - 1) % CEO_TABS.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = CEO_TABS.length - 1;
      if (next < 0) return;
      e.preventDefault();
      var id = CEO_TABS[next];
      ceoTabApply(id, true);
      var nb = document.getElementById(CEO_TAB_BTN[id]);
      if (nb) nb.focus();
    });
  }
  function renderCEO(){
    /* ⓪ 오늘 확인(2026-12-25 개편) · ① 내 개인 스케줄 · ② 결재 대기 항목 · ③ 어제의 결과물 정리 보고 · ④ 전 직원 회의 결과 보고
       + 큰 카테고리 버튼 5개(탭): 누른 것 하나만 펼쳐 보인다 */
    renderStats();
    ceoTabBind();
    renderCeoTabToday();
    renderCeoCal();
    renderCeoApprovals();
    renderCeoReport();
    renderCeoMeetingReport();
    ceoTabApply(ceoTabGet(), false);
    ceoUpdateTabCounts();
  }

  /* ══════════════════════════════════════════════════════════════
     🏢 01 대표님실 — ① 내 개인 스케줄 · ② 결재 대기 항목 · ③ 어제의 결과물 정리 보고
     · ① 은 기존 달력 연동 일정(api/load 의 events)을 오늘·다음 일정으로 펼친다
     · ② ③ 은 사옥 state 키(ck_pending_approvals · ck_yesterday_report)를 먼저 읽고,
       없으면 app.js 기본값을 그린다 (매일 동기화가 state 값을 새 값으로 덮어쓴다)
     ══════════════════════════════════════════════════════════════ */
  var CEO_APPROVAL_KEY = 'ck_pending_approvals';
  var CEO_REPORT_KEY = 'ck_yesterday_report';

  var CEO_APPROVALS_DEFAULT = {
    as_of: '2026-12-19',
    items: [
      { tag: '금액', title: '신년회 3옵션 · 팀빌딩 체험 클래스 단가 4개 숫자',
        detail: '치프로 제안서 문안은 완성 — A·B·C 옵션과 팀빌딩 체험 클래스 금액 4칸만 비어 있음', who: '치프로 · 치킹이' },
      { tag: '일정', title: '12/20 19:00 공식 인스타 슬롯 순서',
        detail: '크리스마스본 ↔ 프로응원단장 투표형 v3 — 어느 쪽을 먼저 올릴지', who: '치부장' },
      { tag: '홈페이지', title: '새 홈페이지 남은 3가지',
        detail: "김정석 두 명 구분 · '국내 최초' 표현 완화 · 회사소개서 버튼 문구", who: '치부장' },
      { tag: '표기', title: "'SK나이츠 전담 주니어' 표기 범위",
        detail: '게시 전 계약·표기 허용 범위를 어디까지로 쓸지', who: '치프로 · 치부장' },
      { tag: '유튜브', title: '오늘(12/19) 19:00 공식 유튜브 긴 영상 슬롯',
        detail: "'응원단장의 잠실 경기일' 3분 브이로그 — 잠실 촬영본으로 새 촬영 없이 올려도 될지", who: '치비서' },
      { tag: '스토리', title: "'다시 시작' 스토리 배치일",
        detail: '언제 올릴지 날짜 한 번만 정하면 됨', who: '치부장' }
    ]
  };

  var CEO_YESTERDAY_DEFAULT = {
    date: '2026-12-18',
    weekday: '금',
    lead: '어제 하루 동안 실제로 완성·확정된 결과물만 모았습니다.',
    items: [
      { icon: '🌐', title: '새 홈페이지 cheerkingkorea.com 개통',
        points: ['cheerkingkorea.com · www 도메인 개통 (Cloudflare 네임서버 연결)',
                 '옛 아이웹 주소 → 0초 리다이렉트로 새 홈페이지 연결',
                 '이벤트 배너 클릭 → 본문 대신 모달 팝업으로 전환'],
        link: 'https://cheerkingkorea.com/', linkLabel: 'cheerkingkorea.com 열기' },
      { icon: '🎬', title: '잠실 경기 쇼츠·릴스 제작',
        points: ['잠실 서울 삼성 vs 소노 경기 촬영본(영상 8·사진 3) + 퇴근 2컷 정리',
                 '9:16 세로 쇼츠·릴스 완성품 제작·전달 — v2는 퇴근 2컷을 더한 판'],
        metric: 'v1 25.8초 → v2 29.8초' },
      { icon: '🏛️', title: '영문 거주자증명서 발급 · 애드센스 싱가포르 세금 최종 승인',
        points: ['영문 거주자증명서 발급 → 애드센스 싱가포르 세금 정보에 제출',
                 "15:03 '싱가포르 세금 정보가 승인되었습니다' 메일 확인"] },
      { icon: '✂️', title: '아이웹 1GB 호스팅 자동결제 해지',
        points: ['월 자동결제 → 기간별결제로 전환, 등록 카드 삭제 (2027-01-04 만료 · 위약금 없음)',
                 '보안서버 인증서는 1회성 수동 결제 상품임을 확인'] },
      { icon: '📱', title: '네이버 클립 · 쇼핑커넥트 개설 · 블로그 아카데미 리뉴얼',
        points: ['네이버 클립 @cheerking_korea 개설 · 첫 영상 업로드',
                 '쇼핑커넥트 승인 · 네이버 블로그를 치어킹아카데미 중심으로 리뉴얼'] },
      { icon: '💸', title: '26년 11월 통합 정산 확정',
        points: ['응원단장·고수·치어리더·아카데미 4개 부문 합산 → 고정비 차감',
                 '최종 회사 순이익 확정 · 정산·수익실 화면에 반영'] }
    ],
    foot: '2026-12-18 기준 · 매일 동기화 때 어제 결과물로 새로 정리됩니다'
  };

  function ceoStateJson(key, fallback){
    var raw = lsGet(key, '');
    if (!raw) return fallback;
    try {
      var v = JSON.parse(raw);
      if (v && typeof v === 'object') return v;
    } catch(e){}
    return fallback;
  }
  /* ══════════════════════════════════════════════════════════════
     ✅ ⓪ 오늘 확인 (2026-12-25 대표님실 구조 개편) — 대표님이 오늘 볼 것 1칸
     · state 키 ck_ceo_today: checklist · ppt · engine · rule · roles · miss
     · 체크 표시는 항목별로 공용 저장값 ck_ceo_check 에 남긴다 (기기 간 동일)
     ══════════════════════════════════════════════════════════════ */
  var CEO_TODAY_KEY = 'ck_ceo_today';
  var CEO_CHECK_KEY = 'ck_ceo_check';
  var CEO_TODAY_DEFAULT = { as_of: '', checklist: [], ppt: null, engine: [], rule: '', roles: [], miss: '' };

  function ceoTodayData(){
    return ceoStateJson(CEO_TODAY_KEY, CEO_TODAY_DEFAULT);
  }
  function ceoTodayChecks(){
    var v = lsJson(CEO_CHECK_KEY, {});
    return (v && typeof v === 'object') ? v : {};
  }
  function ceoTodayPending(){
    var data = ceoTodayData(), ck = ceoTodayChecks(), n = 0;
    (data.checklist || []).forEach(function(it){ if (it && it.id && !ck[it.id]) n++; });
    return n;
  }
  function renderCeoTabToday(){
    var data = ceoTodayData();
    var asof = $('#ceoTodayAsOf');
    if (asof) asof.textContent = data.as_of ? ('기준 ' + data.as_of) : '';
    var ppt = data.ppt || {};
    var a = $('#ceoTodayPpt'), sub = $('#ceoTodayPptSub');
    if (a){
      if (ppt.url && /^https?:\/\//i.test(String(ppt.url))){
        a.href = ppt.url; a.style.display = '';
        a.textContent = '📊 ' + (ppt.label || '최신 요약 PPT 바로 열기');
      } else {
        a.style.display = 'none';
      }
    }
    if (sub) sub.textContent = ppt.title ? (ppt.title + (ppt.note ? ' · ' + ppt.note : '')) : '';
    var host = $('#ceoTodayChecks');
    if (host){
      var ck = ceoTodayChecks();
      var items = (data.checklist || []).filter(function(it){ return it && it.text; });
      if (!items.length){
        host.innerHTML = '<p class="ceo-empty">오늘 확인할 항목이 없어요</p>';
      } else {
        host.innerHTML = items.map(function(it){
          var id = String(it.id || it.text);
          var on = !!ck[id];
          return '<label class="ceo-tick p' + (it.pri || 2) + (on ? ' on' : '') + '">' +
            '<input type="checkbox" data-ceo-check="' + esc(id) + '"' + (on ? ' checked' : '') + '>' +
            '<span class="ceo-tick-box" aria-hidden="true">' + (on ? '✔' : '') + '</span>' +
            '<span class="ceo-tick-b">' +
              '<span class="ceo-tick-top"><b class="ceo-tick-pri">' + (it.pri ? (it.pri + '순위') : '') + '</b>' +
                (it.when ? '<span class="ceo-tick-when">' + esc(it.when) + '</span>' : '') + '</span>' +
              '<span class="ceo-tick-t">' + esc(it.text) + '</span>' +
              (it.note ? '<span class="ceo-tick-n">' + esc(it.note) + '</span>' : '') +
            '</span>' +
          '</label>';
        }).join('');
      }
      if (!host.__bound){
        host.__bound = true;
        host.addEventListener('change', function(e){
          var cb = e.target;
          if (!cb || !cb.getAttribute || !cb.getAttribute('data-ceo-check')) return;
          var id = cb.getAttribute('data-ceo-check');
          var c = ceoTodayChecks();
          c[id] = !!cb.checked;
          lsSet(CEO_CHECK_KEY, JSON.stringify(c));
          renderCeoTabToday();
          ceoUpdateTabCounts();
        });
      }
    }
    var eng = $('#ceoTodayEngine');
    if (eng){
      var es = (data.engine || []).filter(function(x){ return x && x.name; });
      eng.innerHTML = es.length ? es.map(function(x){
        return '<div class="ceo-eng-i"><span class="ceo-eng-n">' + esc(x.no || '') + '</span>' +
          '<span class="ceo-eng-b"><b>' + esc(x.name) + '</b>' + (x.desc ? '<i>' + esc(x.desc) + '</i>' : '') + '</span></div>';
      }).join('') : '<p class="ceo-empty">3단 수익 엔진이 아직 없어요</p>';
    }
    var rule = $('#ceoTodayRule');
    if (rule) rule.textContent = data.rule || '';
    var rl = $('#ceoTodayRoles');
    if (rl){
      var rs = (data.roles || []).filter(function(x){ return x && x.who; });
      rl.innerHTML = rs.length ? rs.map(function(x){
        return '<div class="ceo-role-i"><b class="ceo-role-w">' + esc(x.who) + '</b>' +
          '<span class="ceo-role-r">' + esc(x.role || '') + '</span>' +
          '<span class="ceo-role-t">' + esc(x.when || '') + '</span></div>';
      }).join('') : '';
    }
    var ms = $('#ceoTodayMiss');
    if (ms) ms.textContent = data.miss || '';
  }
  /* ⚡ 공통 실행 큐(Workers /queue) 카드 열쇠 — 결재 항목 제목으로 만든 고정 id (2026-12-26 2단계) */
  function ceoApprovalCardId(it){
    return (window.CFOQueue && it) ? CFOQueue.cardId('ceo', it.title || it.text || '') : '';
  }
  function ceoApprovalItems(){
    var data = ceoStateJson(CEO_APPROVAL_KEY, CEO_APPROVALS_DEFAULT);
    return ((data && data.items) || []).filter(function(it){
      if (!it || !(it.title || it.text)) return false;
      /* 큐에서 '빼기(type dismiss · 보관)'를 누른 카드는 화면에서 즉시 숨긴다 */
      if (window.CFOQueue && CFOQueue.isDismissed(ceoApprovalCardId(it))) return false;
      return true;
    });
  }
  function renderCeoApprovals(){
    var box = $('#ceoApprovals');
    if (!box) return;
    var items = ceoApprovalItems();
    var n = $('#ceoApproveN');
    if (n) n.textContent = items.length;
    if (!items.length){
      box.innerHTML = '<p class="ceo-empty">지금 대표님 결정을 기다리는 항목이 없어요</p>';
      return;
    }
    box.innerHTML = items.map(function(it, i){
      var cid = ceoApprovalCardId(it);
      if (cid && window.CFOQueue){
        CFOQueue.remember(cid, { title: it.title || it.text || '', owner: it.who || '', text: it.detail || '' });
      }
      return '<article class="ceo-ap" data-qz-card="' + esc(cid) + '">' +
        '<span class="ceo-ap-n" aria-hidden="true">' + (i + 1) + '</span>' +
        '<div class="ceo-ap-b">' +
          (it.tag ? '<span class="ceo-ap-tag">' + esc(it.tag) + '</span>' : '') +
          '<b class="ceo-ap-t">' + esc(it.title || it.text || '') + '</b>' +
          (it.detail ? '<p class="ceo-ap-d">' + esc(it.detail) + '</p>' : '') +
          (it.who ? '<span class="ceo-ap-w">물어본 곳 · ' + esc(it.who) + '</span>' : '') +
          (cid && window.CFOQueue ? '<div class="qz-wrap">' + CFOQueue.barHTML(cid) + '</div>' : '') +
        '</div>' +
      '</article>';
    }).join('');
    if (window.CFOQueue && !box.__qzBound){
      box.__qzBound = true;
      box.addEventListener('click', function(e){ CFOQueue.onClick(e); });
      box.addEventListener('keydown', function(e){
        if (e.key !== 'Enter') return;
        var inp = e.target;
        if (!inp || !inp.classList || !inp.classList.contains('qz-input')) return;
        var ib = inp.closest ? inp.closest('.qz-inline') : null;
        var send = ib ? ib.querySelector('[data-qz-act="question-send"]') : null;
        if (send){ e.preventDefault(); send.click(); }
      });
    }
  }
  if (window.CFOQueue){
    CFOQueue.subscribe(function(){
      try {
        renderCeoApprovals();
        ceoUpdateTabCounts();
        var sd = $('#statDecide');
        if (sd) sd.textContent = ceoApprovalItems().length;
      } catch(e){}
    });
  }
  function renderCeoReport(){
    var box = $('#ceoReportList');
    if (!box) return;
    var data = ceoStateJson(CEO_REPORT_KEY, CEO_YESTERDAY_DEFAULT);
    var items = ceoReportItems();
    var wd = data.weekday || '';
    if (!wd && data.date){
      try { wd = CAL_WD[new Date(data.date + 'T00:00:00').getDay()]; } catch(e){}
    }
    var dt = $('#ceoRepDate');
    if (dt) dt.textContent = data.date ? String(data.date).replace(/-/g, '.') + (wd ? ' (' + wd + ')' : '') : '';
    var ld = $('#ceoRepLead');
    if (ld) ld.textContent = data.lead || '';
    if (!items.length){
      box.innerHTML = '<li class="ceo-empty">어제 정리된 결과물이 아직 없어요</li>';
      return;
    }
    box.innerHTML = items.map(function(it, i){
      var pts = (it.points && it.points.length) ? it.points : (it.detail ? [it.detail] : []);
      var link = '';
      if (it.link && /^https?:\/\//i.test(String(it.link))){
        var lab = it.linkLabel || String(it.link).replace(/^https?:\/\//i, '').replace(/\/$/, '');
        link = '<a class="ceo-rep-link" href="' + escAttr(it.link) + '" target="_blank" rel="noopener noreferrer">' + esc(lab) + ' ↗</a>';
      }
      return '<li class="ceo-rep">' +
        '<span class="ceo-rep-n" aria-hidden="true">' + (i + 1) + '</span>' +
        '<div class="ceo-rep-b">' +
          '<div class="ceo-rep-h"><span class="ceo-rep-ico" aria-hidden="true">' + esc(it.icon || '✅') + '</span>' +
            '<b class="ceo-rep-t">' + esc(it.title) + '</b></div>' +
          (it.metric ? '<span class="ceo-rep-m">' + esc(it.metric) + '</span>' : '') +
          (pts.length ? '<ul class="ceo-rep-pts">' + pts.map(function(p){ return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
          link +
        '</div>' +
      '</li>';
    }).join('');
    var ft = $('#ceoRepFoot');
    if (ft) ft.textContent = data.foot || '';
  }
  /* ══════════════════════════════════════════════════════════════
     🗣️ 대표님실 ④ 전 직원 회의 결과 보고 (2026-12-21 2×2 4방 개편)
     · 2026-12-21: 방 타일·탭에서 뺀 👑 임원진 회의방의 보고·합의를 대표님실 안으로 통합했다
       ① 오늘 회의 합의 3줄 요약 (M.summary · api/meeting)
       ② 6인 AI 직원 일일 보고 (S.reports · 치어킹회의실 문서)
       ③ 회의방 최근 보고·합의 (EX.msgs · ck_exec_room_msgs)
     · 대외비(특정 인물 이름)가 든 줄은 화면에 내보내지 않는다
     ══════════════════════════════════════════════════════════════ */
  /* 대외비 줄(특정 인물 이름·'대외비' 표시가 든 줄)은 화면에 내보내지 않는다 — 공개 코드에 이름을 그대로 적지 않는다 */
  var CEO_MEET_HIDE = new RegExp(String.fromCharCode(0xBC15, 0xC2B9, 0xAC74) + '|대외비');
  function ceoMeetClean(t, n){
    var v = String(t == null ? '' : t).replace(/\*\*|__/g, '').replace(/\s+/g, ' ').trim();
    if (CEO_MEET_HIDE.test(v)) return '';
    if (n && v.length > n) v = v.slice(0, n).replace(/\s+$/, '') + '…';
    return v;
  }
  function ceoMeetWhen(iso){
    var d = exDateOf(iso);
    if (!d) return '';
    var t = (D && D.today) || todayISO();
    var dk = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    var hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (dk === t) return hm;
    return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + hm;
  }
  function ceoMeetMsgs(){
    /* 회의방 대화(ck_exec_room_msgs)에서 최근 보고·합의만 추린다 (대외비 줄 제외) */
    var out = [], seen = {};
    var list = Array.isArray(EX.msgs) ? EX.msgs : [];
    for (var i = list.length - 1; i >= 0 && out.length < 24; i--){
      var m = list[i];
      if (!m || typeof m !== 'object') continue;
      var who = exResolveWho(m);
      if (who === 'other') continue;
      var raw = String(m.text == null ? '' : m.text);
      var txt = ceoMeetClean(exStripTag(who, raw), 190);
      if (!txt) continue;
      var key = (exTime(m.at) || '') + '|' + txt.slice(0, 40);
      if (seen[key]) continue;
      seen[key] = 1;
      out.push({ who: who, name: (EX_WHO[who] && EX_WHO[who].tag) || m.name || '', text: txt,
                 at: m.at, when: ceoMeetWhen(m.at) });
    }
    return out;
  }
  function renderCeoMeetingReport(){
    var teamBox = $('#ceoMeetTeam');
    if (!teamBox) return;

    /* ① 오늘 회의 합의 3줄 요약 */
    var sumBox = $('#ceoMeetSummary');
    if (sumBox){
      var sm = M.summary;
      var sd = sm ? ceoMeetClean(sm.decide || '', 220) : '';
      var sa = sm ? ceoMeetClean(sm.assign || '', 220) : '';
      var su = sm ? ceoMeetClean(sm.due || '', 220) : '';
      if (sd || sa || su){
        sumBox.innerHTML = '<div class="ceo-ms-sum">' +
          '<div class="ceo-ms-sumh">📌 오늘 회의 합의</div>' +
          (sd ? '<div class="ceo-ms-suml"><b>결정</b><span>' + esc(sd) + '</span></div>' : '') +
          (sa ? '<div class="ceo-ms-suml"><b>담당</b><span>' + esc(sa) + '</span></div>' : '') +
          (su ? '<div class="ceo-ms-suml"><b>마감</b><span>' + esc(su) + '</span></div>' : '') +
          '</div>';
      } else {
        sumBox.innerHTML = '';
      }
    }

    /* ② 전 직원 6인 일일 보고 (치어킹회의실 문서 → api/load reports) — 여섯 명을 빠짐없이 보여 준다 */
    var viewer = !!window.__CFO_VIEWER__;
    var order = ['chiking', 'chibujang', 'chibiseo', 'chipro', 'chisiljang', 'chikeuli'];
    var cards = [], asOf = '';
    if (viewer){
      teamBox.innerHTML = '<p class="ceo-empty">전 직원 회의 보고 원문은 피클 앱 치어킹사옥에서 보여요</p>';
    } else {
      order.forEach(function(ai){
        var r = S.reports[ai] || {};
        var st = staffOf(ai) || WHO[ai] || {};
        var nm = st.name || r.name || ai;
        var done = (r.done || []).filter(function(x){ return x; }).map(function(x){ return ceoMeetClean(x, 110); })
          .filter(function(x){ return !!x; });
        var doing = r.doing ? ceoMeetClean(r.doing, 90) : '';
        if (r.modified && (!asOf || String(r.modified) > asOf)) asOf = String(r.modified);
        var when = r.modified ? String(r.modified).slice(5, 16) : '';
        cards.push('<article class="ceo-ms-card' + ((done.length || doing) ? '' : ' none') + '" data-ai="' + esc(ai) + '">' +
          '<div class="ceo-ms-top">' +
            '<span class="ceo-ms-face" aria-hidden="true">' + faceOf(ai) + '</span>' +
            '<span class="ex-nm ex-nm-' + esc(ai) + '">' + esc(nm) + '</span>' +
            '<span class="ceo-ms-when">' + esc(when) + '</span>' +
          '</div>' +
          (done.length ? '<ul class="ceo-ms-done">' + done.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
          (doing ? '<p class="ceo-ms-more"><b>🔄 진행</b> ' + esc(doing) + '</p>' : '') +
          ((done.length || doing) ? '' : '<p class="ceo-ms-none">오늘 보고가 아직 올라오지 않았어요</p>') +
        '</article>');
      });
      teamBox.innerHTML = cards.join('');
    }

    /* ③ 회의방 최근 보고·합의 (기존 👑 임원진 회의방 대화 — 방 화면 대신 여기에) */
    var logBox = $('#ceoMeetLog');
    if (logBox){
      var msgs = ceoMeetMsgs();
      if (!msgs.length){
        logBox.innerHTML = '<li class="ceo-ms-empty">' + (viewer ? '회의방 최근 보고는 피클 앱 치어킹사옥에서 보여요' : '회의방에 아직 새 보고가 없어요') + '</li>';
      } else {
        var head = msgs.slice(0, 6), rest = msgs.slice(6);
        var li = function(m){
          return '<li class="ceo-ms-msg">' +
            '<div class="ceo-ms-mh"><span class="ex-nm ex-nm-' + esc(m.who) + '">' + esc(m.name) + '</span>' +
              '<span class="ceo-ms-when">' + esc(m.when) + '</span></div>' +
            '<p class="ceo-ms-mt">' + esc(m.text) + '</p></li>';
        };
        logBox.innerHTML = head.map(li).join('') +
          (rest.length
            ? '<li class="ceo-ms-moreli"><details class="ceo-ms-details"><summary>회의방 보고 더 보기 — 최근 ' + msgs.length + '건</summary>' +
              '<ol class="ceo-ms-morelist">' + rest.map(li).join('') + '</ol></details></li>'
            : '');
      }
    }
    var sub = $('#ceoMeetAsOf');
    if (sub) sub.textContent = asOf ? '보고 ' + asOf.slice(5) : '';
    var lead = $('#ceoMeetLead');
    if (lead) lead.textContent = '전 직원이 모여 회의한 결과와 회의방 보고·합의를 한눈에 모았습니다.';
    ceoUpdateTabCounts();   /* 👑 회의 보고 버튼 건수 배지 갱신 */
  }

  /* ══════════════════════════════════════════════════════════════
     📅 대표님 일정 — 01 대표님실 안에 바로 펼쳐지는 달력
     · S.events(api/load 의 events: 오늘부터 7일)를 달력에 찍는다
     · 날짜를 누르면 그 날 일정이 바로 아래에 펼쳐진다
     ══════════════════════════════════════════════════════════════ */
  var CAL_WD = ['일', '월', '화', '수', '목', '금', '토'];
  var CAL = { month: '', sel: '' };

  function calToday(){ return D.today || todayISO(); }
  function calInit(){
    var t = calToday();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(CAL.sel)) CAL.sel = t;
    if (!/^\d{4}-\d{2}$/.test(CAL.month)) CAL.month = CAL.sel.slice(0, 7);
  }
  function calEventsOn(iso){
    var out = [], i, e;
    for (i = 0; i < S.events.length; i++){
      e = S.events[i];
      if (e && e.date === iso) out.push(e);
    }
    out.sort(function(a, b){
      var aa = a.allDay ? '' : String(a.time || '');
      var bb = b.allDay ? '' : String(b.time || '');
      return aa === bb ? 0 : (aa < bb ? -1 : 1);
    });
    return out;
  }
  function calEvHTML(e){
    var tm = e.allDay ? '종일' : (e.time || '–');
    return '<div class="cal-ev"><span class="tm">' + esc(tm) + '</span><span class="tx">' +
      esc(e.summary || '(제목 없음)') +
      (e.location ? '<span class="lc">📍 ' + esc(e.location) + '</span>' : '') + '</span></div>';
  }
  function calDayLabel(iso){
    var d = new Date(iso + 'T00:00:00');
    return iso.slice(5).replace('-', '.') + ' (' + CAL_WD[d.getDay()] + ')';
  }
  function renderCeoCal(){
    calInit();
    var grid = $('#calGrid');
    if (!grid) return;
    var y = parseInt(CAL.month.slice(0, 4), 10);
    var m = parseInt(CAL.month.slice(5, 7), 10);
    var lead = new Date(y, m - 1, 1).getDay();
    var last = new Date(y, m, 0).getDate();
    var prevLast = new Date(y, m - 1, 0).getDate();
    var rows = Math.ceil((lead + last) / 7);
    var today = calToday();
    var html = '', i;
    for (i = 0; i < rows * 7; i++){
      var dn, mm = m, yy = y, out = false;
      if (i < lead){ dn = prevLast - lead + 1 + i; mm = m - 1; out = true; }
      else if (i >= lead + last){ dn = i - lead - last + 1; mm = m + 1; out = true; }
      else { dn = i - lead + 1; }
      var dObj = new Date(yy, mm - 1, dn);
      var iso = dObj.getFullYear() + '-' + pad(dObj.getMonth() + 1) + '-' + pad(dObj.getDate());
      var n = calEventsOn(iso).length;
      html += '<button type="button" class="cal-d' + (out ? ' out' : '') +
        (iso === today ? ' today' : '') + (iso === CAL.sel ? ' sel' : '') +
        (n ? ' has' : '') + '" data-cal="' + iso + '"' +
        ' aria-label="' + esc(calDayLabel(iso) + (n ? ' 일정 ' + n + '건' : '')) + '">' +
        dn + (n ? '<i class="cal-dot"' + (n > 1 ? ' data-n="' + n + '"' : '') + '></i>' : '') + '</button>';
    }
    grid.innerHTML = html;
    var mt = $('#calMonth');
    if (mt) mt.textContent = y + '년 ' + m + '월';
    var box = $('#calDay');
    if (box){
      var evs = calEventsOn(CAL.sel);
      box.innerHTML = '<div class="cal-day-h"><b>' + esc(calDayLabel(CAL.sel)) + '</b>' +
        (CAL.sel === today ? '<span class="cal-today">오늘</span>' : '') +
        '<span class="cal-n">' + (evs.length ? evs.length + '건' : '비어 있음') + '</span></div>' +
        (evs.length ? evs.map(calEvHTML).join('')
          : '<p class="cal-empty">일정 원문은 피클 앱 치어킹사옥의 대표님실에서 보여요</p>');
    }
    renderCeoAgenda();
  }
  /* ① 내 개인 스케줄 — 오늘 일정은 위에 크게, 다가오는 일정은 날짜별로 한눈에 */
  function ceoDayAdd(iso, days){
    var d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function renderCeoAgenda(){
    var t = calToday();
    var tag = $('#calTodayDate');
    if (tag) tag.textContent = calDayLabel(t);
    var todayBox = $('#ceoSchedToday');
    if (todayBox){
      var evs = todayEvents();
      todayBox.innerHTML = evs.length ? evs.map(calEvHTML).join('')
        : '<p class="cal-empty">오늘은 등록된 일정이 없어요.</p>';
    }
    var host = $('#ceoSchedUpcoming');
    if (!host) return;
    var tomorrow = ceoDayAdd(t, 1);
    var order = [], byDate = {}, i, e, dt;
    for (i = 0; i < S.events.length; i++){
      e = S.events[i]; dt = e && e.date;
      if (!dt || dt <= t) continue;
      if (!byDate[dt]){ byDate[dt] = []; order.push(dt); }
      byDate[dt].push(e);
    }
    order.sort();
    var total = 0, html = '';
    order.forEach(function(day){
      html += '<div class="day"><div class="day-h"><span class="d">' + esc(calDayLabel(day)) + '</span>' +
        (day === tomorrow ? '<span class="t">내일</span>' : '') + '</div>';
      byDate[day].forEach(function(ev){
        total++;
        html += '<div class="ev"><span class="tm">' + esc(ev.allDay ? '종일' : (ev.time || '–')) + '</span><span class="tx">' +
          esc(ev.summary || '') + (ev.location ? '<span class="lc">📍 ' + esc(ev.location) + '</span>' : '') + '</span></div>';
      });
      html += '</div>';
    });
    host.innerHTML = html || '<p class="mini-1 empty">이번 주 일정 원문은 피클 앱 치어킹사옥에서 보여요</p>';
    var n = $('#ceoUpN');
    if (n) n.textContent = total ? total + '건' : '';
  }

  /* ══════════════════════════════════════════════════════════════
     🌸 부대표 치킹이방 — ① 치킹이 자동 예약·루틴 현황 · ② 바로 톡하기
     · 실제 scheduled-actions 목록을 정리한 기본값. ck_chiking_routines 로 덮어쓸 수 있다
     ══════════════════════════════════════════════════════════════ */
  var CK_ROUTINES_KEY = 'ck_chiking_routines';
  var CK_ROUTINES_DEFAULT = {
    as_of: '2026-12-19',
    groups: [
      { title: '매일 · 평일 정기 루틴', items: [
        { icon: '✍️', title: '매일 13:00 블로그 포스팅 준비', note: '네이버·구글 블로그 초안과 자동 발행 준비' },
        { icon: '📋', title: '04:30 · 12:10 · 22:10 치어킹회의실 브리핑', note: 'AI팀 보고 정리·회의실 문서 동기화' },
        { icon: '🧹', title: '매일 08:30 Gmail 광고 메일 정리', note: '홍보·광고 메일 보관·라벨 정리 (삭제 안 함)' },
        { icon: '📎', title: '매일 09:30 네이버 클립 크리에이터 모집 감시', note: '2027 상반기 모집 공고 새 글 확인' },
        { icon: '📣', title: '평일 09:00 나라장터·지자체 공고 감시', note: '공연·치어리딩 공고 요약 + 제안 초안' },
        { icon: '📈', title: '평일 15:40 고영·레몬헬스케어 장마감 브리핑', note: '보유 2종목 마감 흐름·대응 포인트' },
        { icon: '👑', title: '2시간마다 임원진 회의방 연동', note: '새 글 확인 · 대표님 글 오면 바로 처리' },
        { icon: '☀️', title: '매일 10:00 아침 브리핑', note: '오늘 일정·메일·시킨 일 한 번에' }
      ]},
      { title: '예정된 한 번짜리', items: [
        { icon: '🧾', title: '12/20 10:00 에스컴(현대캐피탈·고수) 12월 전자세금계산서 발행', note: '12/21 10:00까지 전달 예정' },
        { icon: '🧾', title: '12/29 10:00 월말 전자세금계산서', note: '12월 발행할 거래처 확인' },
        { icon: '📸', title: '김포 센터 사진 보강·대관 공개 확인', note: '대기 — 사진·시간표 받으면 공개 전환' }
      ]},
      { title: '장래 일정', items: [
        { icon: '🚗', title: '2027-01-16 · 01-27 자동차세 연납 신청', note: '연납 기간 두 번 알림' },
        { icon: '💰', title: '2027-05-03 장려금 대상 확인', note: '근로·자녀장려금 정기신청 기간' },
        { icon: '🔔', title: '2027-06-07 Google AI Pro 해지 확인', note: '무료 체험 종료 전 해지 점검' }
      ]}
    ]
  };
  function renderChikingRoom(){
    var host = $('#ckRoutines');
    if (!host) return;
    var data = ceoStateJson(CK_ROUTINES_KEY, CK_ROUTINES_DEFAULT);
    var groups = (data && data.groups) || [];
    var html = '';
    groups.forEach(function(g){
      if (!g || !g.items || !g.items.length) return;
      html += '<div class="ck-gr-h">' + esc(g.title || '') + '</div><ul class="ck-list">';
      g.items.forEach(function(it){
        html += '<li class="ck-item"><span class="em" aria-hidden="true">' + esc(it.icon || '•') + '</span>' +
          '<span class="tx"><b>' + esc(it.title || '') + '</b>' +
          (it.note ? '<span>' + esc(it.note) + '</span>' : '') + '</span></li>';
      });
      html += '</ul>';
    });
    host.innerHTML = html || '<p class="ceo-empty">등록된 자동 예약·루틴이 아직 없어요</p>';
  }
  /* 바로 톡하기 — pickle:// 로 피클 앱(채팅) 열기. 앱이 안 열리면 안내 시트에 한 줄 남기기(prompt:) */
  function ckTalkSheet(){
    var old = $('#ckTalkSheet');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.id = 'ckTalkSheet';
    d.className = 'ck-sheet';
    d.innerHTML = '<div class="ck-sheet-card" role="dialog" aria-modal="true" aria-labelledby="ckTalkTitle">' +
      '<h4 id="ckTalkTitle">💬 치킹이에게 바로 톡하기</h4>' +
      '<p>피클 앱이 아직 안 열렸어요. 피클 앱을 열고 <b>채팅 탭</b>에서 치킹이에게 말을 걸어 주세요. ' +
      '아니면 아래 <b>한 줄 남기기</b>를 눌러 이 사옥 화면에서 바로 보내도 돼요.</p>' +
      '<a class="btn gold" id="ckTalkPrompt" href="prompt:치어킹사옥 치킹이방에서 왔어 — 치킹이야, ">✍️ 치킹이에게 한 줄 남기기</a>' +
      '<button class="btn ghost" type="button" id="ckTalkClose">닫기</button>' +
    '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function(e){
      if (e.target === d || (e.target && e.target.id === 'ckTalkClose')){
        if (d.parentNode) d.parentNode.removeChild(d);
      }
    });
  }
  function bindCkTalk(){
    var btn = $('#ckTalkBtn');
    if (!btn) return;
    btn.addEventListener('click', function(e){
      e.preventDefault();
      var t0 = Date.now();
      tryScheme('pickle://');
      setTimeout(function(){
        var hidden = (document.visibilityState === 'hidden') || (Date.now() - t0 > 4000);
        if (!hidden) ckTalkSheet();
      }, 1500);
    });
  }

  /* ══════════════════════════════════════════════════════════════
     🧸 치부장방 — ① 공식 인스타·스레드 다음 업로드 예정 · ② 영업 메일 114곳 회신 현황
     · ck_chibujang_uploads · ck_chibujang_mail 로 덮어쓸 수 있다
     ══════════════════════════════════════════════════════════════ */
  var CB_UPLOADS_KEY = 'ck_chibujang_uploads';
  var CB_MAIL_KEY = 'ck_chibujang_mail';
  var CB_UPLOADS_DEFAULT = {
    note: '#치어킹코리아 중심 · 개인 전용 태그 제외 · 게시 전 대표님 승인 필수',
    items: [
      { date: '12/20 (일) 19:00', channel: '인스타 · 스레드', state: '미게시', tone: '',
        title: "v4 캐러셀('사나이 김제현의 변신 3단계') — 대표님 승인 전이라 미게시",
        detail: '12/22(화) 19:00 순연 후보 — 대표님 확인 대기 · 승인하면 게시 전 승인 카드 안내 후 게시' },
      { date: '12/22 (화) 19:00', channel: '인스타 · 스레드', state: '대본 준비 완료', tone: 'ok',
        title: '주니어 무대 하이라이트 릴스',
        detail: '치프로 대본 준비 완료 — 아이들 얼굴은 공개 동의 확인된 컷만, 투표·순위 없이 전원 주인공' },
      { date: '12/24 (목) 19:00', channel: '인스타 · 스레드', state: '대본 준비 완료', tone: 'ok',
        title: '크리스마스 응원 선물 릴스',
        detail: '치프로 대본 준비 완료 — 크리스마스본은 18:30 준비 후 19:00 게시' }
    ]
  };
  var CB_MAIL_DEFAULT = {
    as_of: '2026-12-21 기준',
    boxes: [
      { label: '회신 받음', value: 1, unit: '곳', tone: 'rep', note: '아티스트 등록 완료 회신 1곳' },
      { label: '미회신', value: 4, unit: '곳', tone: 'norep', note: '12/14~15 제안 5곳 중 4곳 답장 없음' },
      { label: '발송 완료', value: 10, unit: '곳', tone: 'sent', note: '12/18 첫 10곳 — 회신 대기 중' },
      { label: '보류', value: 1, unit: '건', tone: 'hold', note: '1차 후속 — 114곳 전체 발송 뒤로 보류' }
    ],
    next: '오늘 09:30 다음 10곳(11~20번째) 발송 예약 — 114곳 중 10곳 발송 완료, 하루 10곳씩 약 12일 · 12/22 09:30 응원단장 사회자 메일 첫 10곳',
    steps: [
      { label: '1단계 · 순차 발송', state: '진행 중', tone: 'run', detail: '매일 10:00 다음 10곳 초안 보고 → 대표님 승인 후 발송 · ?utm=mail-N 링크로 유입 집계' },
      { label: '2단계 · 후속 템플릿', state: '준비 중', tone: '', detail: '답장이 오면 30분 안에 보낼 3옵션 견적표 1장 + 사례 영상 1개 — 치프로가 답장 유형 3가지(관심·예산·일정) 템플릿 문서 작업 중' },
      { label: '1차 후속 메일', state: '보류', tone: 'mute', detail: '114곳 전체 발송이 끝난 뒤 초안 보고 — 그 전에는 따로 여쭙지 않음' }
    ],
    extra: '참고 · 치비서가 따로 보낸 축제 제안 1건은 발송 완료 · 회신 대기 (12/22 10:30 확인 예정)'
  };
  function renderChibujangRoom(){
    var up = $('#cbUploads');
    if (up){
      var ud = ceoStateJson(CB_UPLOADS_KEY, CB_UPLOADS_DEFAULT);
      var items = (ud && ud.items) || [];
      up.innerHTML = items.length ? items.map(function(it){
        return '<article class="cb-upc">' +
          '<div class="cb-upc-top">' +
            '<span class="cb-date">' + esc(it.date || '') + '</span>' +
            (it.channel ? '<span class="cb-chan">' + esc(it.channel) + '</span>' : '') +
            (it.state ? '<span class="cb-state' + (it.tone ? ' ' + esc(it.tone) : '') + '">' + esc(it.state) + '</span>' : '') +
          '</div>' +
          '<b class="cb-t">' + esc(it.title || '') + '</b>' +
          (it.detail ? '<p>' + esc(it.detail) + '</p>' : '') +
        '</article>';
      }).join('') : '<p class="ceo-empty">예정된 업로드가 아직 없어요</p>';
      var un = $('#cbUploadNote');
      if (un) un.textContent = (ud && ud.note) || '';
    }
    var sum = $('#cbMailSum');
    if (sum){
      var md = ceoStateJson(CB_MAIL_KEY, CB_MAIL_DEFAULT);
      var asof = $('#cbMailAsOf'); if (asof) asof.textContent = (md && md.as_of) || '';
      var bx = (md && md.boxes) || [];
      sum.innerHTML = bx.map(function(b){
        return '<div class="cb-mbox' + (b.tone ? ' ' + esc(b.tone) : '') + '"><b>' + esc(String(b.value)) +
          '<em>' + esc(b.unit || '') + '</em></b><span>' + esc(b.label || '') + '</span>' +
          (b.note ? '<i>' + esc(b.note) + '</i>' : '') + '</div>';
      }).join('');
      var nx = $('#cbMailNext'); if (nx) nx.textContent = (md && md.next) || '';
      var st = $('#cbMailSteps');
      if (st) st.innerHTML = ((md && md.steps) || []).map(function(s2){
        return '<li class="cb-step"><span class="cb-state' + (s2.tone ? ' ' + esc(s2.tone) : '') + '">' + esc(s2.state || '') + '</span>' +
          '<span class="cb-step-b"><b>' + esc(s2.label || '') + '</b>' + (s2.detail ? '<span>' + esc(s2.detail) + '</span>' : '') + '</span></li>';
      }).join('');
      var ex = $('#cbMailExtra'); if (ex) ex.textContent = (md && md.extra) || '';
    }
  }

  /* ══════════════════════════════════════════════════════════════
     🏆 전 직원 성과실 — 6인 AI 직원 성적표
     · 할 일 보드(완료/진행/대기) · 아이디어 보드 · 업무보고(최근 한 일)를
       ops.js 의 window.__opsPerf() 에서 받아 한 장씩 카드로 찍는다
     ══════════════════════════════════════════════════════════════ */
  function perfData(){
    try { return (window.__opsPerf && window.__opsPerf()) || null; } catch (e) { return null; }
  }
  function perfCard(st, s){
    var done = s.done || 0, doing = s.doing || 0, ideas = s.ideas || 0, wait = s.wait || 0;
    var rep = S.reports[st.id] || {};
    var repDone = (rep.done || []).filter(function(x){ return !!x; });
    var lines = repDone.slice(0, 2);
    if (!lines.length) lines = (s.latest || []).slice(0, 2);
    var empty = '';
    if (!lines.length){
      if (s.doingTitle) empty = '<span class="none">🔄 ' + esc(s.doingTitle) + ' 진행 중</span>';
      else if (s.ideaTop) empty = '<span class="none">💡 ' + esc(s.ideaTop) + '</span>';
      else empty = '<span class="none">아직 보고된 성과가 없어요</span>';
    }
    var total = done + doing;
    var rate = total ? Math.round(done / total * 100) : 0;
    return '<article class="pf-card" style="--c:' + esc(st.color || '#D9A441') + '">' +
      '<div class="pf-top">' +
        '<span class="pf-face">' + faceOf(st.id) + '</span>' +
        '<span class="pf-who"><b>' + esc(st.name) + '</b><i>' + esc(st.role || '') + '</i></span>' +
        '<span class="pf-eng">' + esc(st.engine || st.icon || '') + '</span>' +
      '</div>' +
      '<div class="pf-nums">' +
        '<span class="n-done"><b>' + done + '</b>완료</span>' +
        '<span class="n-run"><b>' + doing + '</b>진행</span>' +
        '<span class="n-wait"><b>' + wait + '</b>대기</span>' +
        '<span class="n-idea"><b>' + ideas + '</b>아이디어</span>' +
      '</div>' +
      '<div class="pf-bar" title="진행 대비 완료 ' + rate + '%"><i style="width:' + Math.max(rate, 3) + '%"></i></div>' +
      '<p class="pf-latest">' + (lines.length
        ? '✅ ' + esc(lines[0]) + (lines[1] ? '<span class="sub">✅ ' + esc(lines[1]) + '</span>' : '')
        : empty) + '</p>' +
      '<p class="pf-duty">' + esc(st.duty || '') + '</p>' +
    '</article>';
  }
  function renderPerf(){
    var grid = $('#pfGrid');
    if (!grid) return;
    var perf = perfData();
    var map = {};
    ((perf && perf.staff) || []).forEach(function(x){ if (x && x.ai) map[x.ai] = x; });
    var staff = staffList();
    var totalDone = 0, totalDoing = 0, totalIdeas = 0;
    var cards = staff.map(function(st){
      var s = map[st.id] || {};
      totalDone += s.done || 0;
      totalDoing += s.doing || 0;
      totalIdeas += s.ideas || 0;
      return perfCard(st, s);
    });
    grid.innerHTML = cards.join('');
    var sum = $('#pfSum');
    if (sum){
      sum.innerHTML = '<div class="pf-sum-in">' +
        '<div class="pf-s"><b>' + totalDone + '</b><span>총 완료 업무</span></div>' +
        '<div class="pf-s"><b>' + totalIdeas + '</b><span>총 아이디어</span></div>' +
        '<div class="pf-s"><b>' + staff.length + '</b><span>가동 인원</span></div>' +
        '</div>' +
        '<p class="pf-asof">' + esc((D.today || todayISO()).replace(/-/g, '.')) +
          ' 기준 · 할 일 보드 ' + (perf ? (perf.tasks || 0) : 0) + '건 · 아이디어 보드 ' + (perf ? (perf.ideas || 0) : 0) + '건' +
          (D.as_of ? ' · 보고 ' + esc(D.as_of) : '') + '</p>' +
        (totalDoing ? '<p class="pf-runline">지금 ' + totalDoing + '건이 진행 중이에요</p>' : '');
    }
    var sub = $('#perfSub');
    if (sub) sub.textContent = perf ? '6인 AI 직원 성적표 · 업무 ' + (perf.tasks || 0) + '건 · 아이디어 ' + (perf.ideas || 0) + '건' : '6인 AI 직원 성적표';
    var foot = $('#pfFoot');
    if (foot){
      foot.innerHTML = '<p class="pf-note">실시간 대화는 4층 <b>👑 임원진 회의방</b>에서 이어집니다. 이 방은 6명이 각각 무엇을 얼마나 해냈는지 모아 보는 성적표예요.</p>' +
        '<div class="pf-links">' +
          '<button class="chip gold" type="button" data-perf-exec>👑 임원진 회의방 열기</button>' +
          '<a class="pf-doc" href="https://docs.google.com/document/u/0/" target="_blank" rel="noopener">📄 치패밀리 회의방 회의록 ↗</a>' +
        '</div>' +
        (perf ? '' : '<p class="pf-note warn">집계를 아직 불러오지 못했어요 — 새로고침을 눌러 주세요.</p>');
    }
  }

  /* ══════════════════════════════════════════════════════════════
     📺 SNS 예약·전광판실 — 2026-12-24 음악 스튜디오 자리 교체
     · 맨 위: 전 채널 한눈에 — 공식 치어킹코리아 5채널 + 치어킹받네 4채널 예약·중복 현황
       (치어킹받네 = 2026-12-24 06:51 실측 스냅샷 · 공식 치어킹코리아 = 흥행 전광판 ck_board_* 실측값 그대로)
     · 바로 아래: 예약 교체·시간 변경 3단계 안전 규칙 한 줄 배너
     · 그 아래: 🏟️ 흥행 전광판(ck_board_*) 한눈에 수치 + 크게 보기 버튼
     · 표 숫자는 고정 스냅샷(SNS_ROWS) — 바뀌면 그 한 줄만 고치면 된다.
     ══════════════════════════════════════════════════════════════ */
  /* 2027-01-02 개편: 1/1 21:00 치비서 성과훅DB 실측만 · 확인 안 된 채널은 미집계 · 12/24~12/29 옛 값·지나간 12/29 예약 삭제 */
  var SNS_ASOF = '2027-01-01 21:00';
  var SNS_GROUPS = {
    official: { label:'🏢 공식 치어킹코리아', note:'유튜브·스레드 1/1 21:00 치비서 실측 · 인스타·클립·블로그는 미집계' },
    batne:    { label:'🎬 치어킹받네', note:'유튜브 @치어킹받네3D 1/1 21:00 치비서 실측 · 인스타·스레드·틱톡은 미집계 · 치킹이 전담' }
  };
  var SNS_ROWS = [
    /* ── 공식 치어킹코리아 — 유튜브·스레드 2027-01-01 21:00 치비서 실측 (CK-CB-0101-21H) ── */
    { grp:'official', id:'yt_ck', plat:'유튜브', cls:'yt', handle:'@치어킹코리아',
      main:'구독자 <b>6.17천명</b>', latest:'공개 <b>107편 (+1)</b> · 누적 조회 <b>1,770,729회 (+1,547)</b> · 1/1 21:00 치비서 실측',
      reserve:'<span class="sn-unk">미확인</span>', badge:'', badgeCls:'',
      dup:'–', dupOff:true, warn:'' },
    { grp:'official', id:'ig_ck', plat:'인스타', cls:'ig', handle:'@cheerking_korea',
      main:'팔로워 <span class="sn-unk">미집계</span>', latest:'공식 인스타 미연결 · 조회·팔로워 미확인 (1/1 21시 DB)',
      reserve:'<span class="sn-unk">미확인</span>', badge:'', badgeCls:'',
      dup:'–', dupOff:true, warn:'' },
    { grp:'official', id:'th_ck', plat:'스레드', cls:'th', handle:'@cheerking_korea',
      main:'팔로워 <b>790</b>', latest:'기간 조회 <b>2,904회 (+181 · 일간 아님)</b> · 좋아요 102(+3) · 링크 22 · 1/1 21:00 치비서 실측',
      reserve:'<span class="sn-unk">미확인</span>', badge:'', badgeCls:'',
      dup:'–', dupOff:true, warn:'' },
    { grp:'official', id:'clip_ck', plat:'네이버 클립', cls:'nv', handle:'@cheerking_korea',
      main:'팔로워 <span class="sn-unk">미집계</span>', latest:'최동환 총괄팀장님 전달분 발행 회신 대기 · 수치 미확인',
      reserve:'<span class="sn-unk">미확인</span>', badge:'', badgeCls:'',
      dup:'–', dupOff:true, warn:'' },
    { grp:'official', id:'blog_ck', plat:'네이버 블로그', cls:'nv', handle:'단체아이디',
      main:'<span class="sn-unk">미집계</span>', latest:'최동환 총괄팀장님 발행 · 수치 미확인',
      reserve:'<span class="sn-unk">미확인</span>', badge:'', badgeCls:'',
      dup:'–', dupOff:true, warn:'' },
    /* ── 치어킹받네 4채널 — 유튜브 @치어킹받네3D 1/1 21:00 치비서 실측, 나머지 3채널 미집계 ── */
    { grp:'batne', id:'yt', plat:'유튜브', cls:'yt', handle:'@치어킹받네3D',
      main:'누적 <b>39회</b><br>공개 <b>3편</b>', latest:'누적 조회 <b>39회 (+17)</b> · 1/1 21:00 치비서 실측 · 구독자·좋아요 미표시',
      reserve:'<b>1/2 19:00 예정</b>', badge:'', badgeCls:'',
      dup:'0', warn:'' },
    { grp:'batne', id:'ig', plat:'인스타', cls:'ig', handle:'@cheerking_batne',
      main:'팔로워 <span class="sn-unk">미집계</span>', latest:'이번 실측 없음 (1/1 21시 DB)',
      reserve:'<b>1/2 19:00 예정</b>', badge:'', badgeCls:'',
      dup:'0', warn:'' },
    { grp:'batne', id:'th', plat:'스레드', cls:'th', handle:'@cheerking_batne',
      main:'팔로워 <span class="sn-unk">미집계</span>', latest:'이번 실측 없음 (1/1 21시 DB)',
      reserve:'<b>1/2 19:00 예정</b>', badge:'', badgeCls:'',
      dup:'0', warn:'' },
    { grp:'batne', id:'tt', plat:'틱톡', cls:'tt', handle:'@.cheerking',
      main:'영상 <span class="sn-unk">미집계</span>', latest:'이번 실측 없음 (1/1 21시 DB)',
      reserve:'<b>1/2 19:00 예정</b>', badge:'', badgeCls:'',
      dup:'0', warn:'' }
  ];
  var SNS_RULE = '① 기존 예약 확인 · ② 기존 예약 수정/취소 먼저 · ③ _구버전 격리 + 여기 1줄 갱신';
  /* 2026-12-26 리뉴얼 3단계 — 새 화면(renew.js)의 '채널 현황' 탭이 9채널 실측 줄을 그대로 읽는다 */
  window.CFO_SNS = { rows: SNS_ROWS, groups: SNS_GROUPS, asof: SNS_ASOF, rule: SNS_RULE };

  /* 🏟️ 흥행 전광판 수치 — showtime.js 의 ck_board_* 읽기를 그대로 빌려 쓴다 */
  function snsBoardNums(){
    var out = [];
    var S = window.OFFICE_SHOWTIME;
    if (!S || !S.board) return out;
    var B = S.board(), order = S.order || [];
    for (var i = 0; i < order.length; i++){
      var c = B[order[i]] || {};
      out.push({ key:order[i], plat:c.platform || '', name:c.name || '',
                 primary:c.primary, unit:c.primaryUnit || '', status:c.status || 'pending' });
    }
    return out;
  }

  function renderSns(){
    var host = $('#snsBody'); if (!host) return;
    var h = '<div class="sn-wrap">';

    /* ① 전 채널 한눈에 — 공식 치어킹코리아 + 치어킹받네 예약·중복 현황 표 */
    h += '<section class="sn-sec sn-top" aria-label="공식 치어킹코리아·치어킹받네 전 채널 예약·중복 현황">' +
         '<div class="sn-sec-h"><h3>📱 전 채널 한눈에</h3><span class="sn-asof">실측 ' + esc(SNS_ASOF) + '</span></div>' +
         '<table class="sn-table">' +
         '<thead><tr><th>채널</th><th>핵심 수치 · 최신</th><th>다음 예약</th><th>중복</th></tr></thead>';
    var curGrp = '';
    SNS_ROWS.forEach(function(r){
      if (r.grp !== curGrp){
        if (curGrp) h += '</tbody>';
        curGrp = r.grp;
        var g = SNS_GROUPS[curGrp] || { label: curGrp, note: '' };
        h += '<tbody class="sn-gbody ' + esc(curGrp) + '">' +
             '<tr class="sn-grp ' + esc(curGrp) + '"><th colspan="4" scope="colgroup">' + esc(g.label) +
               (g.note ? ' <em>' + esc(g.note) + '</em>' : '') + '</th></tr>';
      }
      h += '<tr class="sn-row ' + r.cls + '">' +
           '<th scope="row"><span class="sn-plat ' + r.cls + '">' + esc(r.plat) + '</span>' +
             '<span class="sn-hd">' + esc(r.handle) + '</span></th>' +
           '<td><div class="sn-main">' + r.main + '</div>' +
             (r.latest ? '<div class="sn-latest">' + r.latest + '</div>' : '') + '</td>' +
           '<td><div class="sn-res">' + r.reserve + '</div>' +
             (r.badge ? '<span class="sn-badge ' + r.badgeCls + '">' + esc(r.badge) + '</span>' : '') + '</td>' +
           '<td class="sn-dup' + (r.dupOff ? ' off' : '') + '">' + esc(r.dup) + '</td></tr>';
      if (r.warn) h += '<tr class="sn-warnrow"><td colspan="4">' + esc(r.warn) + '</td></tr>';
    });
    if (curGrp) h += '</tbody>';
    h += '</table>' +
         '<p class="sn-foot">1/2 19:00 치어킹받네 《포도 12알, 소원 12개》(둥탁이×02) 예정 · 4채널 공개(치킹이 전담)</p>' +
         '</section>';

    /* ② 예약 교체·시간 변경 3단계 안전 규칙 — 한 줄 배너 */
    h += '<section class="sn-rule" aria-label="예약 교체·시간 변경 3단계 안전 규칙">' +
         '<b>🛡️ 예약 교체·시간 변경 3단계 안전 규칙</b>' +
         '<span>' + esc(SNS_RULE) + '</span>' +
         '</section>';

    /* ③ 🏟️ 흥행 전광판 — 한눈에 수치 + 크게 보기 */
    var nums = snsBoardNums();
    h += '<section class="sn-sec sn-board" aria-label="흥행 전광판">' +
         '<div class="sn-sec-h"><h3>🏟️ 흥행 전광판</h3><span class="sn-asof">공식 채널 ' + (nums.length || 6) + '곳 · 실측만</span></div>';
    if (nums.length){
      h += '<div class="sn-nums">';
      nums.forEach(function(c){
        var dim = (c.primary == null || c.primary === '');
        h += '<span class="sn-numc"><i>' + esc(c.plat) + '</i><b>' + esc(c.name) + '</b>' +
             '<em' + (dim ? ' class="dim"' : '') + '>' + esc(dim ? '미확인' : (c.primary + c.unit)) + '</em></span>';
      });
      h += '</div>';
    }
    h += '<button type="button" class="sn-open" id="snsOpenBoard">🏟️ 흥행 전광판 크게 보기 <span aria-hidden="true">›</span></button>' +
         '</section>';

    h += '</div>';
    host.innerHTML = h;
  }

  /* ══════════════════════════════════════════════════════════════
     🎧 지하 1층 음악 스튜디오 — 구단 응원가 · Suno 작업방
     · AI팀(치부장·치비서·치프로)이 짠 가사 + Suno 영문 스타일 프롬프트를
       카드로 보여 주고, [📋 프롬프트 복사]·[📋 가사 복사] 한 번으로
       폰에서 Suno 앱에 붙여넣게 한다
     · 새 곡 요청은 ck_song_req_<시각> 키로 한 건씩 저장한다
     ══════════════════════════════════════════════════════════════ */
  var MU_REQ = 'ck_song_req_';
  /* 곡 카드 상태(⭐ 저장 · ✖️ 패스 · 🔄 재요청) — 한 곡당 키 하나. 미니앱 저장값(localStorage)으로 서버에도 남는다 */
  var MU_CARD = 'ck_mu_card_';
  var MU_VIEW = 'ck_mu_view';        /* 지금 보고 있는 카드 필터(all·star·pass) — 이 기기만 */
  /* 곡마다 대표님이 직접 적는 의견(피드백 메모) — 한 곡당 키 하나 · 미니앱 state 로 서버에도 남는다
     ck_mu_note_<곡id> = {"text":"…","at":"YYYYMMDDHHmm","by":"대표님"}
     아직 저장하지 않은 입력은 이 기기만: sessionStorage ck_mu_draft_<곡id> */
  var MU_NOTE = 'ck_mu_note_';
  var MU_NOTE_DR = 'ck_mu_draft_';
  var MU_TEAM = ['치킹이', '치부장', '치비서', '치프로', '치실장', '치클이'];
  /* 대표님 취향(👍 취향저격 / 👎 패스) — 한 곡당 키 하나: ck_mu_taste_<곡id> = {"taste":"like"|"pass","at":"YYYYMMDDHHmm","by":"대표님"}
     예전 ck_mu_card_<곡id>.pass 만 있고 taste 키가 없는 곡은 'pass'로 읽는다 — 기존 저장값은 그대로 보존 */
  var MU_TASTE = 'ck_mu_taste_';
  /* 미리듣기 플레이어 상태(듣던 곡·버전·위치) — 다시 그려도 이어 듣게 화면 메모리에만 둔다 */
  var MU_PLAY = { id:'', idx:0, playing:false, time:0 };
  /* 공개 PWA(깃허브 페이지)에서는 거래처·금액을 싣지 않는다 — pwa-static.js 가 세우는 표시 */
  var VIEWER = !!window.__CFO_VIEWER__;
  var MU_DRAFTS = [
    {
      id:'bears', who:'치부장', whoC:'#3F6FB5', title:'두산 베어스 2027 응원가', author:'치부장', creator:'치부장',
      temp:'가칭 「다시, 잠실」', mood:'웅장한 락 · 남성 떼창 · 128 BPM', state:'음원 A/B',
      audioUrls:[{label:'A', src:'bears_A.mp3', len:'0:53'}, {label:'B', src:'bears_B.mp3', len:'1:12'}],
      lyric:'[Verse]\n잠실의 밤이 붉게 물들면\n우리 가슴이 다시 뛴다\n지난겨울 눈물은 접어 두고\n오늘을 향해 달려 보자\n\n[Chorus]\n가자 가자 두산 가자\n마지막 아웃까지\n목이 터져라 외쳐 보자\n영원한 우리 베어스\n\n[Bridge]\n넘어져도 다시 일어나\n한 팀이 된 이 밤\n\n[Outro]\n두산! 두산! 두산!',
      prompt:'Korean baseball stadium anthem, [Genre: Rock] [Mood: Powerful] [Mood: Energetic], 128 BPM, male gang vocals chanting in unison, brass section, driving electric guitar riff, drum machine with stadium claps, big singalong chorus hook, crowd ambience, anthemic uplifting build, 90-second edit, clean broadcast mix'
    },
    {
      id:'junior', who:'치비서', whoC:'#2E8B6F', title:'SK나이츠 주니어 응원곡', author:'치비서', creator:'치비서',
      temp:'가칭 「점프 업」', mood:'밝은 K-pop · 여성 보컬 · 118 BPM', state:'음원 A/B',
      audioUrls:[{label:'A', src:'junior_A.mp3', len:'0:35'}, {label:'B', src:'junior_B.mp3', len:'0:48'}],
      lyric:'[Verse]\n교복 대신 유니폼 입고\n오늘도 코트 위로 달려가\n떨리는 손끝 꼭 잡고서\n하나 둘 셋 하고 외쳐 봐\n\n[Chorus]\n점프 업 더 높이 점프 업\n우리 함께라면 두렵지 않아\n점프 업 다 같이 점프 업\n빛나는 오늘의 주인공\n\n[Bridge]\n넘어져도 웃으면서\n다시 뛰는 우리야\n\n[Outro]\n나이츠 주니어! 점프 업!',
      prompt:'Bright Korean K-pop cheer song for junior cheerleaders, [Genre: K-pop] [Mood: Uplifting] [Mood: Playful], 118 BPM, soft female vocals with kids gang chorus, synth bass, punchy 808 drums, hand claps, bright piano stabs, catchy two-line hook, cheerful and confident, radio-clean mix, 60-second edit'
    },
    {
      id:'jingles', who:'치프로', whoC:'#C9652E', title:'치어킹받네 시그니처 징글', author:'치프로', creator:'치프로',
      temp:'쇼츠 오프닝 15초', mood:'펑키 EDM · 짧은 로고송', state:'음원 A/B',
      audioUrls:[{label:'A', src:'jingles_A.mp3', len:'0:14'}, {label:'B', src:'jingles_B.mp3', len:'0:15'}],
      lyric:'[Intro]\n치어킹! 받네!\n\n[Chorus]\n한 번 보면 웃음이 나\n두 번 보면 못 참겠지\n치어킹 받네 (받네!)\n오늘도 받아 버려\n\n[End]\n치어킹 받네!',
      prompt:'15-second K-pop jingle for a shorts intro, [Genre: EDM] [Mood: Playful], funky synth bass, 808 drums, bright female shout vocal, one-word chant hook, punchy drop at 0:08, quick logo sting ending, tight broadcast-clean mix'
    },
    {
      id:'clap2', who:'치킹이', whoC:'#D8678C', title:'치어킹 오리지널 경기장 응원가 「두 번 박수」', author:'치킹이', creator:'치킹이',
      temp:'어느 홈팀 경기장에서나 쓰는 응원가', mood:'스타디움 락 · 2박 박수 떼창 · 124 BPM', state:'음원 A/B',
      audioUrls:[{label:'A', src:'clap2_A.mp3', len:'1:31'}, {label:'B', src:'clap2_B.mp3', len:'1:32'}],
      lyric:'[Intro]\n짝짝! 짝짝! 두 번 박수!\n\n[Verse]\n우리 팀이 왔다 와!\n끝까지 간다 간다!\n목소리 높여 높여!\n다 같이 외친다 이야!\n\n[Chorus]\n짝짝! 짝짝! 박수 두 번!\n짝짝! 짝짝! 한 번 더!\n이기자 이기자 우리 팀!\n오늘도 함성으로 이긴다!\n\n[Bridge]\n지고 있어도 웃는다\n끝나는 순간까지\n너와 나 우리는 하나\n함성으로 이긴다!\n\n[Chorus]\n짝짝! 짝짝! 박수 두 번!\n짝짝! 짝짝! 한 번 더!\n이기자 이기자 우리 팀!\n오늘도 함성으로 이긴다!\n\n[Outro]\n짝짝! 짝짝! 두 번 박수!\n짝짝! 짝짝! 한 번 더!\n우리 팀! 최고!',
      prompt:'Korean stadium cheer chant (응원가), [Genre: Stadium Rock + Brass Band] [Mood: Energetic, Powerful, Celebratory], 124 BPM, male group gang vocals shouting in unison, call-and-response chants, constant 2-beat clap pattern (clap-clap!), stomping feet, brass stabs, big arena drums, crowd ambience and whistles, short repeated singalong chorus hook, 90-second edit, clean loud stadium mix'
    },
    {
      id:"oneuldo", who:"치부장", whoC:"#3F6FB5", title:"구장 응원가 「오늘도 구장은 우리 편」", author:"치부장", creator:"치부장",
      temp:"구장 현장 · 록/팝펑크 스타디움 앤섬", mood:"스타디움 록 · 140 BPM · 남성 리드+관중 떼창", state:"음원 A/B",
      audioUrls:[{label:"A", src:"oneuldo_A.mp3", len:"2:00"}, {label:"B", src:"oneuldo_B.mp3", len:"3:00"}],
      lyric:"[Intro, drum hits, crowd chant]\n오늘도! 구장은! 우리 편!\n일어나! 소리 질러! 치어킹!\n\n[Verse, male vocal]\n불이 켜진 구장에 모인 사람들\n오늘 하루 기다린 이 순간\n손에 든 응원봉, 가슴은 두근\n우리 목소리로 채워 가자\n\n[Pre-Chorus, building]\n북소리가 울리면 자리에서 일어나\n옆 사람 손잡고 하나가 돼\n망설이지 마, 지금이 시작이야\n목소리 높여 외쳐 봐\n\n[Chorus, crowd singalong]\n오늘도 구장은 우리 편\n우리 함성이 승리를 부른다\n일어나 소리 질러 치어킹\n끝까지 함께 달려가자\n오늘도 구장은 우리 편\n우리 응원이 힘이 된다\n손을 들어 박자 맞춰\n하나 돼서 외쳐 보자\n\n[Post-Chorus Chant, call and response]\n오늘도! 오늘도!\n구장은! 구장은!\n우리 편! 우리 편!\n치어킹! 치어킹! 치어킹!\n\n[Verse]\n힘든 순간 와도 고개 숙이지 마\n우리 뒤엔 응원이 있어\n한 번 더 외치면 흐름이 바뀐다\n이 구장의 주인공은 우리\n\n[Pre-Chorus, building]\n북소리가 울리면 자리에서 일어나\n옆 사람 손잡고 하나가 돼\n망설이지 마, 지금이 시작이야\n목소리 높여 외쳐 봐\n\n[Chorus, crowd singalong]\n오늘도 구장은 우리 편\n우리 함성이 승리를 부른다\n일어나 소리 질러 치어킹\n끝까지 함께 달려가자\n오늘도 구장은 우리 편\n우리 응원이 힘이 된다\n손을 들어 박자 맞춰\n하나 돼서 외쳐 보자\n\n[Bridge, call and response]\n누가 이긴다? 우리가 이긴다!\n누가 외친다? 우리가 외친다!\n마지막까지? 끝까지 간다!\n치어킹! 치어킹! 승리하자!\n\n[Final Chorus, bigger crowd]\n오늘도 구장은 우리 편\n우리 함성이 승리를 부른다\n일어나 소리 질러 치어킹\n끝까지 함께 달려가자\n오늘도 구장은 우리 편\n우리 응원이 힘이 된다\n손을 들어 박자 맞춰\n하나 돼서 외쳐 보자\n\n[Outro, drums and claps, chant]\n오늘도! 구장은! 우리 편!\n일어나! 소리 질러! 치어킹!\n오늘도! 구장은! 우리 편!\n치어킹! 승리하자!",
      prompt:"Korean stadium rock anthem, pop-punk, 140 BPM, short 4-second drum intro, powerful male lead vocal in comfortable mid range, massive crowd chanting in Korean, call and response between cheer leader and crowd, driving drums, punchy electric guitars, hand claps on the chant, drum hits before every chant cue, simple repetitive singalong chorus, energetic and uplifting, no trot, no excessive screaming, no high falsetto, Korean lyrics only"
    },
    {
      id:"jumpck", who:"치프로", whoC:"#C9652E", title:"아카데미 홍보송 「점프! 치어킹」", author:"치프로", creator:"치프로",
      temp:"치어킹 아카데미(마포·김포) · 주니어 홍보송", mood:"밝은 K-pop 키즈 응원가 · 128 BPM · 여성 리드+아이들 코러스", state:"음원 A/B",
      audioUrls:[{label:"A", src:"jumpck_A.mp3", len:"1:30"}, {label:"B", src:"jumpck_B.mp3", len:"1:29"}],
      lyric:"[Intro · 함성]\n하나! 둘! 셋! 치어킹!\n\n[Verse]\n운동화 끈 꽉 묶고\n거울 앞에 쫙 서면\n떨리던 내 마음도\n박수 한 번에 쿵쿵쿵\n\n[Pre-Chorus]\n손은 머리 위로 (짝! 짝!)\n발은 힘껏 굴러 (쿵! 쿵!)\n\n[Chorus]\n점프! 점프! 높이 높이\n오늘은 내가 주인공\n점프! 점프! 같이 같이\n치어킹에서 반짝반짝\n\n[Bridge · 코치와 아이들 주고받기]\n(코치) 할 수 있니? (아이들) 할 수 있어!\n(코치) 같이 갈래? (아이들) 같이 가자!\n(코치) 소리 질러! (아이들) 와아아!\n\n[Chorus]\n점프! 점프! 높이 높이\n오늘은 내가 주인공\n점프! 점프! 같이 같이\n치어킹에서 반짝반짝\n\n[Outro · 함성]\n마포에서 김포까지\n치어킹! 점프! (와아!)",
      prompt:"90-second edit, bright K-pop kids cheer anthem, 128 BPM, major key, punchy pop drums, handclaps on 2 and 4, brass stabs, bouncy synth bass, energetic female lead vocal with kids group chorus, call-and-response chant in the bridge, crowd shouts and cheers, Korean lyrics, short shout intro, big final chorus, clean ending"
    },
    {
      id:"firststage", who:"치비서", whoC:"#2E8B6F", title:"주니어 응원가 「우리의 첫 무대」", author:"치비서", creator:"치비서",
      temp:"치어킹 아카데미 주니어 · 첫 무대", mood:"밝은 스카록·팝펑크 · 144 BPM · 남성 리드+단체 떼창", state:"음원 A/B",
      audioUrls:[{label:"A", src:"firststage_A.mp3", len:"1:28"}, {label:"B", src:"firststage_B.mp3", len:"1:28"}],
      lyric:"[Intro – 드럼 4박, 박수 2회]\n하나! 둘!\n함께 가자!\n\n[Verse]\n처음 내딛는 작은 한 걸음\n두근두근 떨려도 괜찮아\n옆에 있는 너의 손을 잡고\n우리 함께 크게 외쳐 봐\n\n[Chorus]\n손을 높이! 짝짝!\n웃어 봐! 짝짝!\n우리의 첫 무대 빛나는 순간\n하나 되는 우리, 함께 뛰어 봐\n치어킹! 치어킹! 파이팅!\n\n[Call & Response]\n리드: 준비됐나요?\n모두: 준비됐어요!\n리드: 누가 최고?\n모두: 우리가 최고!\n짝짝! 짝짝! 파이팅!\n\n[Final Chorus]\n손을 높이! 짝짝!\n웃어 봐! 짝짝!\n우리의 첫 무대 빛나는 순간\n오늘의 우리, 더 크게 빛나\n치어킹! 치어킹! 파이팅!\n\n[Outro]\n하나, 둘! 치어킹!",
      prompt:"90-second Korean junior cheerleading arena anthem, bright ska-rock and pop-punk, 144 BPM in a comfortable mid-range key, 4-second count-in with a punchy live drum fill and two handclaps, clear warm energetic adult male lead vocal, simple group call-and-response with cheerful crowd chants, bouncy offbeat electric guitars, melodic bass, crisp snare, short brass accents, big sing-along chorus, choreography-friendly four-count rhythm, strong clean final hit. No screaming, no trot, no excessive distortion, no long solos, no fade-out. Lyrics must remain entirely in Korean, with clear pronunciation and room between chant responses."
    }
  ];
  /* ── 🎶 치어킹 마스코트 11곡(0~10번, 22트랙) — Suno 공개 공유 링크(/s/…)만 걸어 두는 카드 ──
     2026-12-22: 대표님 "음악실에 링크만 걸어주고 · A 누르면 A링크 · B 누르면 B링크 · 공개링크로"(다운로드 0회 유지).
     · ▶ A / ▶ B 버튼 = share_url(https://suno.com/s/…) 공개 링크를 새 창으로 연다. 다운로드는 하지 않는다.
     · 확정 표시는 곡당 키 하나: ck_mu_pick_<id> = {"pick":"A"|"B"|"again","at":"YYYYMMDDHHmm","by":"대표님"}
       (🎯 A 확정 · 🎯 B 확정 · 🔄 다시 — 같은 버튼을 다시 누르면 해제). 확정된 곡만 나중에 Suno 에서 1회 다운로드.
     · 한 줄 메모는 기존 곡과 같은 ck_mu_note_<id> 키를 쓴다(대표님 의견 규칙 그대로).
     · 원본: work/suno-11/report.json (치어킹 마스코트 11곡 일괄 생성 보고, 2026-12-22) */
  var MU_PICK = 'ck_mu_pick_';
  var MU_MASCOT = [
    { id:"mask0", idx:0, emoji:"🎶", name:"공통 주제곡", title:"0. 치어킹! 다 같이 점프!", who:"치킹이", mood:"공통 주제곡 · 150 BPM 팝록·스카 · 남성 리드 + 아이들 코러스", A:{"url": "https://suno.com/s/btW5ifNtnPEePMpT", "len": "0:43"}, B:{"url": "https://suno.com/s/CNa0gvasswE5A9v5", "len": "0:44"}, lyric:"[Intro]\n하나 둘 셋 넷!\n치어킹! 출동!\n[Chorus]\n치어 치어 치어킹!\n치어 치어 치어킹!\n손뼉 짝짝 발은 쿵쿵\n다 같이 점프 점프!\n[Verse]\n열 마리 친구들 모여라\n웃고 뛰고 소리 질러!\n오늘도 내일도 신나게\n우리가 너를 응원해!\n[Final Hook]\n치어 치어 치어킹!\n치어 치어 치어킹!\n손뼉 짝짝 발은 쿵쿵\n다 같이 점프 점프!\n치어킹!", prompt:"30-second original Korean mascot team theme song for a fun cheer animation series, 150 BPM bright pop-rock and ska, instant 4-beat cheer count-in, catchy repeated four-note melody, playful charismatic male lead with joyful mixed children's group chorus, driving stadium drums, punchy brass, bright electric guitars, bouncing bass, handclaps, short whistle. Easy clap-clap, stomp-stomp, jump-jump dance hook, joyful energetic sing-along for all ages. Clear Korean words and pronunciation, Korean lyrics only. Target 30 seconds with a loud clean final chant, no long intro or fade-out." },
    { id:"mask1", idx:1, emoji:"🐥", name:"치둥이", title:"1. 치둥이 - 삐삐! 치둥이 대장", who:"치킹이", mood:"치둥이 · 148 BPM 스카록 스타디움 챈트 · 남성 리드 + 아이들 에코", A:{"url": "https://suno.com/s/liwzwiOLezuSQHDl", "len": "0:35"}, B:{"url": "https://suno.com/s/oo6fH9M8jAs2E2o3", "len": "0:30"}, lyric:"[Intro]\n삐삐삐! 치둥이!\n[Chorus]\n치둥 치둥 치둥이!\n우리들의 치둥이!\n삐삐 삐삐 모여라\n짝짝 쿵쿵 다 같이!\n[Hook]\n앞으로 한 발! 뒤로 한 발!\n두 손 높이 치둥이!\n치둥 치둥 치둥이!\n치둥이 대장 최고야!", prompt:"148 BPM bright ska-rock stadium mascot chant, warm confident playful male lead, children’s group echo, gold whistle motif, punchy brass, crunchy upbeat guitars, marching drums and claps. Strong repeatable four-note hook, one forward step, one backward step. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask2", idx:2, emoji:"🐰", name:"몽카", title:"2. 몽카 - 몽몽 몽카 폼폼", who:"치킹이", mood:"몽카 · 142 BPM 버블검 팝 · 여성 리드 + 아이들 에코", A:{"url": "https://suno.com/s/sxtlo4KR4aqOrFHe", "len": "0:30"}, B:{"url": "https://suno.com/s/j7lxhicohjN3VEUZ", "len": "0:30"}, lyric:"[Intro]\n몽몽! 몽카!\n[Chorus]\n몽몽 몽몽 몽카야\n왼쪽 샤샤 오른쪽 샤샤\n몽몽 몽몽 몽카야\n빙글빙글 하트 뿅!\n[Hook]\n웃어 봐요 방긋방긋\n두 손 들어 샤샤샤\n몽몽 몽몽 몽카야\n우리 모두 하트 뿅!", prompt:"142 BPM sparkling bubblegum pop, light brass, glockenspiel, bouncy bass, cheerful sweet female lead and kids’ group echo, shining pom-pom swishes. Bright gentle uplifting melody, easy left-right dance and heart gesture. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask3", idx:3, emoji:"🐱", name:"다토리", title:"3. 다토리 - 다토리 폴짝!", who:"치킹이", mood:"다토리 · 156 BPM 점프업 팝펑크·스카 · 여성 리드 + 아이들 챈트", A:{"url": "https://suno.com/s/1z8vp2Qn82dz4f3A", "len": "0:25"}, B:{"url": "https://suno.com/s/U4bfTCMzzWsIg9Vx", "len": "0:28"}, lyric:"[Intro]\n톡톡! 다토리!\n[Chorus]\n다다 다다 다토리!\n톡톡 톡톡 두 손 높이\n다다 다다 다토리!\n폴짝 폴짝 점프 점프!\n[Hook]\n왼쪽 톡! 오른쪽 톡!\n하늘까지 쭉쭉쭉!\n다다 다다 다토리!\n폴짝 폴짝 한 번 더!", prompt:"156 BPM energetic jump-up pop punk and playful ska, bright female lead, children’s chants, springy bass, drum rolls, inflatable cheer-stick taps, crisp claps. Short rising melody that cues safe small jumps. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask4", idx:4, emoji:"🦁", name:"표로스", title:"4. 표로스 - 표로스 와! 와!", who:"치킹이", mood:"표로스 · 138 BPM 펑크록 힙합 스타디움 챈트 · 남성 리드 + 아이들 응답", A:{"url": "https://suno.com/s/UGf6nTD8YK3VQk5Z", "len": "0:21"}, B:{"url": "https://suno.com/s/0HJNZaO079Eba9Fy", "len": "0:20"}, lyric:"[Intro]\n쉿! 표로스!\n[Chorus]\n표로 표로 표로스!\n두 손 모아 와! 와!\n표로 표로 표로스!\n멋지게 척! 와! 와!\n[Hook]\n조용조용 쉿쉿쉿\n지금부터 소리 질러!\n표로 표로 표로스!\n와! 와! 표로스!", prompt:"138 BPM cool hip-hop funk-rock stadium chant, charismatic deep male lead, playful kids’ crowd responses, tight bass riff, clean electric guitar, golden brass megaphone motif, punchy claps. Cool quiet-to-loud contrast, bold clean rhythmic hook. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask5", idx:5, emoji:"🦖", name:"디쿵", title:"5. 디쿵 - 디쿵디쿵 웃어봐", who:"치킹이", mood:"디쿵 · 145 BPM 카툰 팝록 · 남성 리드 + 아이들 코러스", A:{"url": "https://suno.com/s/pLr8Tg0jwVZCFXLF", "len": "0:30"}, B:{"url": "https://suno.com/s/w2lHlTIR57GyFsPu", "len": "0:30"}, lyric:"[Intro]\n쿵! 디쿵!\n[Chorus]\n디쿵 디쿵 디쿵이!\n쿵쿵 쿵쿵 웃어 봐\n디쿵 디쿵 디쿵이!\n피켓 번쩍 엄지 척!\n[Hook]\n작은 공룡 큰 응원\n활짝 웃고 한 번 더\n디쿵 디쿵 디쿵이!\n쿵쿵 쿵쿵 엄지 척!", prompt:"145 BPM cheerful cartoon pop-rock with funky brass, rounded playful male vocal, kids’ backing chorus, bouncy tom drums and cartoon stomp effects, bright guitar. Sunny positive dinosaur dance, strong stomp-stomp-thumb-up rhythm. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask6", idx:6, emoji:"🧸", name:"빵쿤이", title:"6. 빵쿤이 - 빵쿤이 빙글빙글", who:"치킹이", mood:"빵쿤이 · 144 BPM 스카펑크 · 남성 리드 + 그룹 챈트", A:{"url": "https://suno.com/s/UZVFjvifIIYgigFH", "len": "0:24"}, B:{"url": "https://suno.com/s/R4TbEgw4VNpPyOi2", "len": "0:32"}, lyric:"[Intro]\n빵빵! 빵쿤이!\n[Chorus]\n빵쿤 빵쿤 빵쿤이!\n빙글빙글 돌려 봐\n빵쿤 빵쿤 빵쿤이!\n왼쪽 오른쪽 흔들어!\n[Hook]\n타월 들고 신나게\n우하하하 웃어 봐!\n빵쿤 빵쿤 빵쿤이!\n빙글빙글 한 번 더!", prompt:"144 BPM mischievous bounce ska-funk, smiling cheeky male lead, group chants, syncopated guitar, slap bass, brass, playful towel-whoosh accents and handclaps. Groovy circular dance hook. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask7", idx:7, emoji:"🦆", name:"꽥덕이", title:"7. 꽥덕이 - 꽥꽥 빵빵", who:"치킹이", mood:"꽥덕이 · 148 BPM 힙합 바운스·스카팝 · 남성 토크싱잉 + 아이들 응답", A:{"url": "https://suno.com/s/AP8JCTayGv6saMTe", "len": "0:16"}, B:{"url": "https://suno.com/s/vE7Wo35l7NXdti1D", "len": "0:30"}, lyric:"[Intro]\n꽥꽥! 빵빵!\n[Chorus]\n꽥덕 꽥덕 꽥덕이!\n꽥꽥 빵빵 신난다!\n꽥덕 꽥덕 꽥덕이!\n어깨 들썩 빵빵빵!\n[Hook]\n왼쪽 꽥! 오른쪽 꽥!\n모두 함께 꽥꽥꽥!\n꽥덕 꽥덕 꽥덕이!\n꽥꽥 빵빵 야호!", prompt:"148 BPM playful hip-hop bounce and ska-pop crossover, rhythmic cheeky male talk-singing, children's answer chants, funky bass, snare claps, clean short toy air-horn and duck quack motifs. Super catchy shoulder dance. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask8", idx:8, emoji:"🐻", name:"토리나", title:"8. 토리나 - 토리나 뿅뿅", who:"치킹이", mood:"토리나 · 150 BPM 댄스팝 응원가 · 여성 리드 + 아이들 에코", A:{"url": "https://suno.com/s/CjVR7byswDXeAGA1", "len": "0:30"}, B:{"url": "https://suno.com/s/98ELMtD7jv58BG7D", "len": "0:29"}, lyric:"[Intro]\n하나 둘! 토리나!\n[Chorus]\n토리 토리 토리나!\n손가락 하늘로 뿅!\n토리 토리 토리나!\n왼쪽 오른쪽 뿅뿅!\n[Hook]\n살랑살랑 흔들고\n두 손 높이 반짝반짝!\n토리 토리 토리나!\n뿅뿅뿅! 토리나!", prompt:"150 BPM cheerful dance-pop cheerleader anthem, cute confident female lead, children's echoes, sparkling synths, bright brass, claps, bouncing bass, pop-rock drums and playful sparkle effects. Simple side-to-side dance and pointing up. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask9", idx:9, emoji:"🥁", name:"둥탁이", title:"9. 둥탁이 - 둥탁둥탁 둥탁이", who:"치킹이", mood:"둥탁이 · 140 BPM 드럼라인·마칭 · 남성 리드 + 아이들 주고받기", A:{"url": "https://suno.com/s/ndopGqX0ZOLCIqGs", "len": "0:34"}, B:{"url": "https://suno.com/s/HkP4WmFDHJNVq60G", "len": "0:20"}, lyric:"[Intro]\n둥! 탁! 둥탁이!\n[Chorus]\n둥탁 둥탁 둥탁이!\n둥둥 탁탁 북을 쳐\n둥탁 둥탁 둥탁이!\n무릎 둥둥 손뼉 탁!\n[Hook]\n둥 둥 탁! 둥 둥 탁!\n모두 따라 둥 둥 탁!\n둥탁 둥탁 둥탁이!\n둥 둥 탁! 야호!", prompt:"140 BPM upbeat stadium drumline and marching percussion, endearing mellow male lead, kids’ call-and-response, warm tuba-like bass, bright brass, playful snare and bass drum. Drum motif is the main hook: boom boom clap, boom boom clap. Strong percussion dance. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." },
    { id:"mask10", idx:10, emoji:"🚩", name:"여루비", title:"10. 여루비 - 여루비 펄럭펄럭", who:"치킹이", mood:"여루비 · 150 BPM 팝스카 마칭 앤섬 · 여성 리드 + 아이들 에코", A:{"url": "https://suno.com/s/hM5scVuJjpm8d5H9", "len": "0:30"}, B:{"url": "https://suno.com/s/5NSkLdqNkTyUSuYl", "len": "0:30"}, lyric:"[Intro]\n펄럭! 여루비!\n[Chorus]\n여루 여루 여루비!\n깃발 높이 펄럭펄럭\n여루 여루 여루비!\n앞으로 씩씩하게!\n[Hook]\n왼쪽 펄럭 오른쪽 펄럭\n함께 가자 하나 둘!\n여루 여루 여루비!\n펄럭펄럭 출발!", prompt:"150 BPM adventurous pop-ska marching anthem, bright brave female lead, children’s group echo, heroic playful brass fanfare, brisk marching drums, bouncing guitars and flag-whoosh effects. Uplifting easy flag-waving dance. Original 30-second Korean mascot dance jingle for kids, instantly memorable and easy to imitate. Begin the vocal hook within 1 second, simple four-bar melody and repeated hook, crisp pronunciation of the mascot name, Korean lyrics only. Cute but not babyish, upbeat real stadium cheer vibe. 30-second target, short intro, clean final hit, no long instrumental breaks or fade-out." }
  ];
  function muMascot(id){
    for (var i = 0; i < MU_MASCOT.length; i++){ if (MU_MASCOT[i].id === id) return MU_MASCOT[i]; }
    return null;
  }
  /* 확정 표시 — ck_mu_pick_<id> = {"pick":"A"|"B"|"again","at":"YYYYMMDDHHmm","by":"대표님"} (곡당 키 하나) */
  function muPickGet(id){
    var v = lsJson(MU_PICK + id, null);
    if (v && typeof v === 'object' && (v.pick === 'A' || v.pick === 'B' || v.pick === 'again')) return { pick:v.pick, at:String(v.at || '') };
    if (v === 'A' || v === 'B' || v === 'again') return { pick:v, at:'' };
    return { pick:'', at:'' };
  }
  function muPickSet(id, v){
    if (v !== 'A' && v !== 'B' && v !== 'again') return '';
    var cur = muPickGet(id).pick;
    if (cur === v){ try{ localStorage.removeItem(MU_PICK + id); }catch(e){} return ''; }
    lsSet(MU_PICK + id, JSON.stringify({ pick:v, at:muNow(), by:'대표님' }));
    return v;
  }
  function muMascotMemoHTML(m){
    var n = muNoteGet(m.id);
    var draft = muNoteDraft(m.id);
    var val = (draft == null) ? n.text : draft;
    var dirty = (draft != null) && (draft !== n.text);
    return '<div class="mu-mmemo' + (n.text ? ' on' : '') + '">' +
      '<input class="mu-mmi" id="muMemo-' + esc(m.id) + '" data-memo="' + esc(m.id) + '" type="text" value="' + esc(val) + '" ' +
        'placeholder="한 줄 메모 · 예) A 확정, 가사 수정" autocomplete="off">' +
      '<button class="mu-mms' + (dirty ? ' dirty' : '') + '" type="button" data-memo-save="' + esc(m.id) + '">💬 저장</button>' +
      (n.text ? '<button class="mu-mmd" type="button" data-memo-del="' + esc(m.id) + '" aria-label="메모 지우기">✕</button>' : '') +
    '</div>' +
    (n.text ? '<p class="mu-mmn">📌 ' + esc(muNoteWhen(n.at)) + ' 저장' + (dirty ? ' · 고친 내용 저장 전' : '') + '</p>' : '');
  }
  function muMascotHTML(){
    var nA = 0, nB = 0, nAgain = 0;
    MU_MASCOT.forEach(function(m){
      var pk = muPickGet(m.id).pick;
      if (pk === 'A') nA++; else if (pk === 'B') nB++; else if (pk === 'again') nAgain++;
    });
    var html = '<div class="mu-sec" id="muMascotSec"><b>🎶 치어킹 마스코트 11곡</b><span>Suno 공개 공유 링크 · A 누르면 A · B 누르면 B</span></div>' +
      '<p class="mu-mlead">듣고 싶은 곡의 <b>▶ A</b> · <b>▶ B</b> 를 누르면 <b>Suno 공개 링크</b>가 새 창으로 열려요. 맘에 드는 버전은 <b>🎯 A 확정</b> · <b>🎯 B 확정</b>을 눌러 두면 그 버전만 나중에 받습니다. 마음에 안 들면 <b>🔄 다시</b>.</p>' +
      '<div class="mu-mstat">' +
        '<span>🎯 A 확정 <b>' + nA + '</b></span>' +
        '<span>🎯 B 확정 <b>' + nB + '</b></span>' +
        '<span>🔄 다시 <b>' + nAgain + '</b></span>' +
        '<span>🎧 미정 <b>' + (MU_MASCOT.length - nA - nB - nAgain) + '</b></span>' +
      '</div>';
    MU_MASCOT.forEach(function(m){
      var p = muPickGet(m.id), pick = p.pick;
      var flag = pick === 'A' ? '🎯 A 확정' : (pick === 'B' ? '🎯 B 확정' : (pick === 'again' ? '🔄 다시' : ''));
      html += '<article class="mu-mcard' + (pick === 'A' ? ' pa' : '') + (pick === 'B' ? ' pb' : '') + (pick === 'again' ? ' pr' : '') + '" data-mascot="' + esc(m.id) + '">' +
        '<div class="mu-mtop">' +
          '<span class="mu-memoji" aria-hidden="true">' + m.emoji + '</span>' +
          '<div class="mu-mtt">' +
            '<h3 class="mu-mtitle">' + esc(m.title) + '</h3>' +
            '<p class="mu-mmood">' + esc(m.mood) + '</p>' +
          '</div>' +
          (flag ? '<span class="mu-mflag ' + pick.toLowerCase() + '">' + flag + '</span>' : '') +
        '</div>' +
        '<div class="mu-mab">' +
          '<a class="mu-mbtn a' + (pick === 'A' ? ' on' : '') + '" href="' + escAttr(m.A.url) + '" target="_blank" rel="noopener noreferrer" data-murl="' + esc(m.id) + ':A" aria-label="' + esc(m.title + ' A 버전 듣기 ' + m.A.len) + '">' +
            '<span class="mu-mk">▶ A</span><span class="mu-mt">듣기</span><i>' + esc(m.A.len) + '</i></a>' +
          '<a class="mu-mbtn b' + (pick === 'B' ? ' on' : '') + '" href="' + escAttr(m.B.url) + '" target="_blank" rel="noopener noreferrer" data-murl="' + esc(m.id) + ':B" aria-label="' + esc(m.title + ' B 버전 듣기 ' + m.B.len) + '">' +
            '<span class="mu-mk">▶ B</span><span class="mu-mt">듣기</span><i>' + esc(m.B.len) + '</i></a>' +
        '</div>' +
        '<div class="mu-mpick" role="group" aria-label="확정 선택">' +
          '<button class="mu-mp a' + (pick === 'A' ? ' on' : '') + '" type="button" data-mpick="' + esc(m.id) + '" data-val="A" aria-pressed="' + (pick === 'A' ? 'true' : 'false') + '">🎯 A 확정</button>' +
          '<button class="mu-mp b' + (pick === 'B' ? ' on' : '') + '" type="button" data-mpick="' + esc(m.id) + '" data-val="B" aria-pressed="' + (pick === 'B' ? 'true' : 'false') + '">🎯 B 확정</button>' +
          '<button class="mu-mp r' + (pick === 'again' ? ' on' : '') + '" type="button" data-mpick="' + esc(m.id) + '" data-val="again" aria-pressed="' + (pick === 'again' ? 'true' : 'false') + '">🔄 다시</button>' +
        '</div>' +
        muMascotMemoHTML(m) +
        '<details class="mu-mly"><summary>📝 가사 · 스타일 보기</summary>' +
          '<pre class="mu-txt">' + esc(m.lyric) + '</pre>' +
          '<button class="mu-btn mu-mcopy" type="button" data-song="' + esc(m.id) + '" data-kind="lyric">📋 가사 복사</button>' +
        '</details>' +
      '</article>';
    });
    return html;
  }
  var MU_TRACKS = [];
  function muDraft(id){
    for (var i = 0; i < MU_DRAFTS.length; i++){ if (MU_DRAFTS[i].id === id) return MU_DRAFTS[i]; }
    return null;
  }
  function muNow(){
    var n = new Date();
    return '' + n.getFullYear() + pad(n.getMonth() + 1) + pad(n.getDate()) + pad(n.getHours()) + pad(n.getMinutes());
  }
  function muCardState(id){
    var s = lsJson(MU_CARD + id, null);
    return (s && typeof s === 'object') ? s : {};
  }
  function muCardPatch(id, patch){
    var s = muCardState(id);
    for (var k in patch){ if (Object.prototype.hasOwnProperty.call(patch, k)) s[k] = patch[k]; }
    lsSet(MU_CARD + id, JSON.stringify(s));
    return s;
  }
  /* ── 대표님 취향(👍 취향저격 / 👎 패스) ─────────────────────────
     ck_mu_taste_<곡id> 에 {"taste":"like"|"pass","at":"YYYYMMDDHHmm","by":"대표님"} 로 저장(미니앱 state 에도 남는다).
     같은 버튼을 한 번 더 누르면 키를 지워 선택을 푼다. 'pass' 로 고르면 기존 ck_mu_card_<곡id>.pass 도 true 로 맞춰
     예전 필터·통계와 그대로 호환된다. 예전에 pass:true 만 있던 곡은 taste 키가 없어도 'pass' 로 읽는다. */
  function muTasteGet(id){
    var v = lsJson(MU_TASTE + id, null);
    if (v && typeof v === 'object'){
      if (v.taste === 'like' || v.taste === 'pass') return v.taste;
    } else if (v === 'like' || v === 'pass'){
      return v;
    }
    return muCardState(id).pass ? 'pass' : '';
  }
  /* 패스한 곡인지 — 취향 키가 'pass' 이거나 예전 카드 상태 pass:true 이면 패스.
     🎚 전체 탭에서는 패스한 곡을 숨기고 👎 패스 탭에서만 되돌리기로 보여 준다. */
  function muIsPassed(id){
    return muTasteGet(id) === 'pass' || !!muCardState(id).pass;
  }
  function muTasteAt(id){
    var v = lsJson(MU_TASTE + id, null);
    return (v && typeof v === 'object' && v.at) ? String(v.at) : '';
  }
  function muTasteSet(id, t){
    if (t !== 'like' && t !== 'pass') return muTasteGet(id);
    var cur = muTasteGet(id);
    if (cur === t){
      try{ localStorage.removeItem(MU_TASTE + id); }catch(e){}
      muCardPatch(id, { pass: false });
      return '';
    }
    lsSet(MU_TASTE + id, JSON.stringify({ taste:t, at:muNow(), by:'대표님' }));
    muCardPatch(id, { pass: (t === 'pass') });
    return t;
  }
  /* ── 원작자 이름표 배지 — 업무상황실·임원진 회의방과 같은 모양 ──
     15px 굵은 AI별 컬러 배지 + 24px 원형 캐릭터 얼굴(OFFICE_SCENE.face).
     새 곡 데이터에 author / lyricsBy / creator 같은 필드가 들어오면 자동으로 읽고,
     없으면 기존 who(초안 작성자)를 원작으로 보여 준다. */
  var MU_AI = {
    '치킹이':'chiking', 'chiking':'chiking',
    '치부장':'chibujang', 'chibujang':'chibujang',
    '치비서':'chibiseo', 'chibiseo':'chibiseo',
    '치프로':'chipro', 'chipro':'chipro',
    '치과장':'chisiljang', '치실장':'chisiljang', 'chisiljang':'chisiljang',
    '치클이':'chikeuli', 'chikeuli':'chikeuli',
    '치록이':'chirongi', 'chirongi':'chirongi',
    '대표님':'ceo', '한재권':'ceo', 'ceo':'ceo', 'me':'ceo'
  };
  var MU_EMO = { ceo:'👤', chiking:'🌸', chibujang:'🎬', chibiseo:'☁️', chipro:'🦊', chisiljang:'⭐', chikeuli:'🎶', chirongi:'🐈‍⬛', other:'🎵' };
  function muBadgeKey(name){
    var s = String(name == null ? '' : name).trim();
    if (!s) return 'other';
    if (MU_AI[s]) return MU_AI[s];
    for (var nm in MU_AI){
      if (Object.prototype.hasOwnProperty.call(MU_AI, nm) && nm.length >= 2 && s.indexOf(nm) >= 0) return MU_AI[nm];
    }
    return 'other';
  }
  function muBadgeFace(key){
    try{
      if (key !== 'other' && window.OFFICE_SCENE && window.OFFICE_SCENE.face){
        var f = window.OFFICE_SCENE.face(key);
        if (f) return f;
      }
    }catch(e){}
    return '<span class="mu-emo">' + (MU_EMO[key] || MU_EMO.other) + '</span>';
  }
  function muBadgeHTML(name, cls){
    var key = muBadgeKey(name);
    var label = String(name == null ? '' : name).trim() || '공동';
    return '<span class="mu-nm mu-nm-' + key + (cls ? ' ' + cls : '') + '">' +
      '<span class="mu-av mu-av-' + key + '" aria-hidden="true">' + muBadgeFace(key) + '</span>' +
      esc(label) + '</span>';
  }
  /* author / lyricsBy / creator ... — 문자열("치부장", "치부장·치비서", "공동") · 배열 · 객체({name|who|id}) 모두 받는다 */
  function muNameList(v){
    var out = [];
    if (v == null) return out;
    if (Object.prototype.toString.call(v) === '[object Array]'){
      for (var i = 0; i < v.length; i++) out = out.concat(muNameList(v[i]));
      return out;
    }
    if (typeof v === 'object'){
      return muNameList(v.name || v.who || v.by || v.id || '');
    }
    var s = String(v).replace(/\s+/g, ' ').trim();
    if (!s) return out;
    var parts = s.split(/\s*(?:[·,/&+×])\s*/);
    for (var j = 0; j < parts.length; j++){
      var p = parts[j].replace(/^공동\s*/, '').trim();
      if (p && p !== '공동' && out.indexOf(p) < 0) out.push(p);
    }
    return out;
  }
  function muJointFlag(v){
    if (v == null) return false;
    if (Object.prototype.toString.call(v) === '[object Array]') return v.length > 1;
    return String(v).indexOf('공동') >= 0 || /[·,&+×]/.test(String(v));
  }
  /* 원작(가사·아이디어 제안) · 제작(프롬프트·음원) — author/lyricsBy/ideaBy, creator/producer/madeBy */
  function muOrigParts(d){
    var aRaw = (d.author != null) ? d.author : (d.lyricsBy != null ? d.lyricsBy : (d.ideaBy != null ? d.ideaBy : (d.writer != null ? d.writer : d.lyricist)));
    var cRaw = (d.creator != null) ? d.creator : (d.producer != null ? d.producer : (d.madeBy != null ? d.madeBy : d.composedBy));
    var a = muNameList(aRaw), c = muNameList(cRaw);
    var aJoint = muJointFlag(aRaw), cJoint = muJointFlag(cRaw);
    var aGiven = (aRaw != null && String(aRaw).replace(/\s+/g, ' ').trim() !== '');
    if (!a.length && !c.length){
      if (!aGiven) a = muNameList(d.who);
      if (!a.length) a = ['공동'];
    }
    return { a:a, c:c, aJoint:aJoint, cJoint:cJoint };
  }
  function muLeadAuthor(d){
    var p = muOrigParts(d);
    return (p.a[0]) || (p.c[0]) || '공동';
  }
  function muOrigHTML(d){
    var p = muOrigParts(d), a = p.a, c = p.c;
    var same = (a.length && c.length && a.join('|') === c.join('|'));
    var rows = [];
    if (a.length) rows.push({ k: same ? '원작·제작' : '원작', names:a, joint: (p.aJoint || (same && p.cJoint)) });
    if (c.length && !same) rows.push({ k:'제작', names:c, joint: p.cJoint });
    var html = '<div class="mu-orig">';
    for (var i = 0; i < rows.length; i++){
      var names = rows[i].names;
      html += '<div class="mu-orig-row">' +
        '<span class="mu-orig-k">' + rows[i].k + '</span>' +
        names.map(function(n){ return muBadgeHTML(n); }).join('') +
        ((rows[i].joint && !(names.length === 1 && names[0] === '공동')) ? '<span class="mu-joint">공동</span>' : '') +
      '</div>';
    }
    return html + '</div>';
  }
  /* 곡 카드 아래 — 👍 취향저격 / 👎 패스 토글 */
  function muTasteHTML(d){
    var t = muTasteGet(d.id);
    return '<div class="mu-taste" role="group" aria-label="대표님 취향 선택">' +
      '<button class="mu-taste-btn like' + (t === 'like' ? ' on' : '') + '" type="button" data-taste="like" data-song="' + esc(d.id) + '" aria-pressed="' + (t === 'like' ? 'true' : 'false') + '">👍 취향저격</button>' +
      '<button class="mu-taste-btn pass' + (t === 'pass' ? ' on' : '') + '" type="button" data-taste="pass" data-song="' + esc(d.id) + '" aria-pressed="' + (t === 'pass' ? 'true' : 'false') + '">👎 패스</button>' +
    '</div>';
  }
  /* ── 대표님 의견(곡별 피드백 메모) ───────────────────────────── */
  function muNoteGet(id){
    var v = lsJson(MU_NOTE + id, null);
    if (!v) return { text:'', at:'' };
    if (typeof v === 'string') return { text:String(v), at:'' };
    return { text:String(v.text || ''), at:String(v.at || '') };
  }
  function muNoteDraft(id){
    try{ var v = sessionStorage.getItem(MU_NOTE_DR + id); return v == null ? null : v; }catch(e){ return null; }
  }
  function muNoteDraftSet(id, v){
    try{
      if (v) sessionStorage.setItem(MU_NOTE_DR + id, v);
      else sessionStorage.removeItem(MU_NOTE_DR + id);
    }catch(e){}
  }
  function muNoteWhen(at){
    var s = String(at || '');
    if (s.length >= 12) return s.slice(4, 6) + '/' + s.slice(6, 8) + ' ' + s.slice(8, 10) + ':' + s.slice(10, 12);
    return '';
  }
  function muNoteN(){
    return MU_DRAFTS.filter(function(d){ return !!muNoteGet(d.id).text; }).length;
  }
  /* 카드 맨 아래 — 대표님 의견 입력칸 + [💬 의견 저장]. 저장된 의견이 있으면 금색 메모 상자로 바뀐다 */
  function muMemoHTML(d){
    var n = muNoteGet(d.id);
    var draft = muNoteDraft(d.id);
    var val = (draft == null) ? n.text : draft;
    var dirty = (draft != null) && (draft !== n.text);
    var room = !VIEWER && exCfgOk();
    return '<div class="mu-memo' + (n.text ? ' on' : '') + '">' +
      '<div class="mu-memo-h">' +
        '<b>💬 대표님 의견</b>' +
        (n.text ? '<span class="mu-memo-at">📌 ' + esc(muNoteWhen(n.at)) + ' 저장' + (dirty ? ' · 고친 내용 저장 전' : '') + '</span>'
                : '<span class="mu-memo-at">비워 두면 그대로 갑니다</span>') +
      '</div>' +
      '<textarea class="mu-memo-ta" id="muMemo-' + esc(d.id) + '" data-memo="' + esc(d.id) + '" rows="3" ' +
        'placeholder="예: A버전 좋음, 1분 30초로 늘려줘 / 가사 여기 수정...">' + esc(val) + '</textarea>' +
      '<div class="mu-memo-btns">' +
        '<button class="mu-memo-save' + (dirty ? ' dirty' : '') + '" type="button" data-memo-save="' + esc(d.id) + '">💬 의견 저장</button>' +
        (n.text ? '<button class="mu-memo-del" type="button" data-memo-del="' + esc(d.id) + '">지우기</button>' : '') +
        (n.text && room ? '<button class="mu-memo-room" type="button" data-memo-room="' + esc(d.id) + '">👑 회의방에 알리기</button>' : '') +
      '</div>' +
      (n.text && VIEWER ? '<p class="mu-memo-ft">이 브라우저에만 저장됩니다 — 팀까지 보내려면 피클 앱 치어킹사옥에서 저장해 주세요.</p>' : '') +
    '</div>';
  }
  function muMemoSave(id){
    var d = muDraft(id) || muMascot(id);
    var ta = document.getElementById('muMemo-' + id);
    if (!d || !ta) return;
    var text = String(ta.value || '').replace(/\s+$/, '');
    if (!text){
      if (muNoteGet(id).text){ muMemoClear(id, true); return; }
      toast('의견을 먼저 적어 주세요', true);
      ta.focus();
      return;
    }
    var ok = lsSet(MU_NOTE + id, JSON.stringify({ text:text, at:muNow(), by:'대표님' }));
    muNoteDraftSet(id, '');
    renderMusic();
    toast(ok ? '💬 의견을 저장했어요 — 다음 회의·브리핑 때 ' + (d.who || 'AI팀') + '에게 전달됩니다'
             : '저장하지 못했어요 — 잠시 뒤 다시 눌러 주세요', !ok);
  }
  function muMemoClear(id, quiet){
    try{ localStorage.removeItem(MU_NOTE + id); }catch(e){}
    muNoteDraftSet(id, '');
    renderMusic();
    if (!quiet) toast('의견을 지웠어요');
  }
  /* 저장한 의견을 임원진 회의방(치킹이·치부장)으로 한 줄 보낸다 — 연결된 경우에만 버튼이 보인다 */
  function muMemoToRoom(id){
    var d = muDraft(id), n = muNoteGet(id);
    if (!d || !n.text) return;
    var body = '💬 음악실 대표님 의견 · ' + d.title + (d.temp ? ' (' + d.temp + ')' : '') + ' — ' + n.text;
    EX.msgs.push({
      id:'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      who:'me', name:'대표님', text:body, at:new Date().toISOString(), sent:false, sid:'', err:''
    });
    exSaveMsgs();
    if (exCfgOk()){ exFlush(); toast('👑 임원진 회의방으로 보냈어요'); }
    else toast('회의방 연결 전이라 대기열에 담아 두었어요 — 연결되면 보내집니다');
  }
  function muView(){
    var v = '';
    try{ v = sessionStorage.getItem(MU_VIEW) || ''; }catch(e){}
    return (v === 'like' || v === 'star' || v === 'pass') ? v : 'all';
  }
  function muViewSet(v){
    try{ sessionStorage.setItem(MU_VIEW, v); }catch(e){}
  }
  /* 오늘의 1일 1곡 — 그 직원의 카드가 올라와 있으면 ✅, 없거나 🔄 재요청(새 버전 대기)이면 ⏳ */
  function muDaily(){
    return MU_TEAM.map(function(who){
      var mine = MU_DRAFTS.filter(function(d){ return d.who === who; });
      var live = mine.filter(function(d){ return !muCardState(d.id).again; });
      return { who:who, st:(live.length ? 'ok' : 'wait'), n:mine.length };
    });
  }
  function muDailyHTML(daily){
    var done = daily.filter(function(x){ return x.st === 'ok'; }).length;
    return '<div class="mu-daily">' +
      '<div class="mu-daily-h"><b>📤 오늘의 1일 1곡</b><span>' + done + '/' + daily.length + ' 제출</span></div>' +
      '<div class="mu-daily-l">' + daily.map(function(x){
        return '<span class="mu-d' + (x.st === 'ok' ? ' ok' : '') + '" title="' + esc(x.who) +
          (x.st === 'ok' ? ' · 카드 올라옴' : ' · 아직 카드 없음 · 재요청 대기') + '">' +
          '<i>' + esc(x.who) + '</i>' + (x.st === 'ok' ? '✅' : '⏳') + '</span>';
      }).join('') + '</div>' +
      '<p class="mu-daily-n">카드가 올라온 직원은 ✅ · 🔄 재요청하면 다시 ⏳로 돌아갑니다</p>' +
    '</div>';
  }
  function muChip(v, label, n){
    return '<button class="mu-chip' + (muView() === v ? ' on' : '') + '" type="button" data-view="' + v + '">' +
      label + ' <b>' + n + '</b></button>';
  }
  /* 음원 카드 — Suno 1회 생성 = A·B 2버전. audioUrls 배열(또는 audioUrl/audio)을 그대로 읽어
     카드 안에 큰 재생 버튼(58px) · 진행바 · 시간 · 버전 선택 버튼을 그린다.
     소리는 여전히 <audio> 로 낸다(iPhone 앱에서도 재생되게) — 화면에는 숨기고 버튼으로 조작한다. */
  function muAudioList(d){
    var list = [];
    if (Object.prototype.toString.call(d.audioUrls) === '[object Array]'){
      list = d.audioUrls.filter(function(x){ return x && x.src; });
    } else if (d.audioUrl || d.audio){
      list = [{ label:'', src:(d.audioUrl || d.audio) }];
    }
    return list;
  }
  function muFmt(sec){
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    return Math.floor(sec / 60) + ':' + pad(sec % 60);
  }
  function muAudioHTML(d){
    var list = muAudioList(d);
    if (!list.length){
      return '<div class="mu-audio"><span class="mu-audio-l">▶ 미리듣기</span>' +
        '<p class="mu-aud-na">수노에서 음원 생성 후 연결하면 여기서 바로 들을 수 있어요.</p></div>';
    }
    var cur = (MU_PLAY.id === d.id && MU_PLAY.idx >= 0 && MU_PLAY.idx < list.length) ? MU_PLAY.idx : 0;
    var x = list[cur];
    var playing = (MU_PLAY.id === d.id && MU_PLAY.playing);
    var t0 = (MU_PLAY.id === d.id) ? (MU_PLAY.time || 0) : 0;
    var html = '<div class="mu-audio on">' +
      '<div class="mu-audio-h"><span class="mu-audio-l">▶ 미리듣기</span>' +
        '<span class="mu-audio-meta">' + esc(x.label ? x.label + ' 버전' : '음원') + (x.len ? ' · ' + esc(x.len) : '') + '</span></div>';
    if (list.length > 1){
      html += '<div class="mu-ver" role="tablist" aria-label="버전 선택">' + list.map(function(v, i){
        return '<button class="mu-ver-btn' + (i === cur ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (i === cur ? 'true' : 'false') + '" ' +
          'data-ver="' + esc(d.id) + ':' + i + '">' +
          (v.label ? esc(v.label) + ' 버전' : '음원 ' + (i + 1)) + (v.len ? ' <i>' + esc(v.len) + '</i>' : '') + '</button>';
      }).join('') + '</div>';
    }
    var pct = 0;
    if (t0 > 0 && x.len && /^\d+:\d+$/.test(x.len)){
      var lp = x.len.split(':'); pct = Math.max(0, Math.min(100, t0 / (parseInt(lp[0], 10) * 60 + parseInt(lp[1], 10)) * 100));
    }
    html += '<div class="mu-player' + (playing ? ' playing' : '') + '" data-player="' + esc(d.id) + '" data-cur="' + cur + '">' +
      '<button class="mu-play" type="button" data-play="' + esc(d.id) + '" aria-label="' + (playing ? '일시정지' : '재생') + '">' + (playing ? '⏸' : '▶') + '</button>' +
      '<div class="mu-pl-main">' +
        '<input class="mu-seek" type="range" min="0" max="1000" step="1" value="' + Math.round(pct * 10) + '" data-seek="' + esc(d.id) + '" aria-label="재생 위치" style="--p:' + pct.toFixed(1) + '%">' +
        '<div class="mu-times"><b data-curtime="' + esc(d.id) + '">' + muFmt(t0) + '</b><span class="mu-sl">/</span><span data-durtime="' + esc(d.id) + '">' + esc(x.len || '0:00') + '</span></div>' +
      '</div>' +
      '<audio class="mu-aud" data-audio="' + esc(d.id) + '" preload="metadata" src="' + esc(x.src) + '"></audio>' +
    '</div></div>';
    return html;
  }
  function muAudioEl(id){
    return document.querySelector('#musicBody audio[data-audio="' + id + '"]');
  }
  function muPaintPlayer(id){
    var au = muAudioEl(id);
    if (!au) return;
    var wrap = au.parentNode;
    var btn = wrap.querySelector('[data-play]');
    var seek = wrap.querySelector('.mu-seek');
    var ct = wrap.querySelector('[data-curtime]');
    var dt = wrap.querySelector('[data-durtime]');
    var on = (MU_PLAY.id === id) && !au.paused && !au.ended;
    if (btn){ btn.textContent = on ? '⏸' : '▶'; btn.setAttribute('aria-label', on ? '일시정지' : '재생'); }
    if (wrap.classList) wrap.classList.toggle('playing', on);
    var dur = (isFinite(au.duration) && au.duration > 0) ? au.duration : 0;
    var cur = au.currentTime || 0;
    if (ct) ct.textContent = muFmt(cur);
    if (dt && dur > 0) dt.textContent = muFmt(dur);
    if (seek){
      if (dur > 0){
        var pct = Math.max(0, Math.min(100, cur / dur * 100));
        if (document.activeElement !== seek) seek.value = Math.round(pct * 10);
        seek.style.setProperty('--p', pct.toFixed(1) + '%');
      }
    }
  }
  function muBindAudio(au){
    if (!au || au._muBound) return;
    au._muBound = true;
    var id = au.getAttribute('data-audio');
    au.addEventListener('loadedmetadata', function(){ muPaintPlayer(id); });
    au.addEventListener('timeupdate', function(){
      if (MU_PLAY.id === id){ MU_PLAY.time = au.currentTime; muPaintPlayer(id); }
    });
    au.addEventListener('play', function(){ muPaintPlayer(id); });
    au.addEventListener('pause', function(){
      if (MU_PLAY.id === id && !au.ended) MU_PLAY.playing = false;
      muPaintPlayer(id);
    });
    au.addEventListener('ended', function(){
      if (MU_PLAY.id === id){ MU_PLAY.playing = false; MU_PLAY.time = 0; }
      muPaintPlayer(id);
    });
    au.addEventListener('error', function(){
      if (MU_PLAY.id === id) MU_PLAY.playing = false;
      var wrap = au.parentNode;
      if (wrap && !wrap.querySelector('.mu-err')){
        var p = document.createElement('p');
        p.className = 'mu-err';
        p.textContent = '이 음원을 불러오지 못했어요.';
        wrap.appendChild(p);
      }
    });
  }
  /* 다시 그린 뒤에도 듣던 곡·버전·위치 그대로 이어 듣게 */
  function muRestorePlayers(){
    var auds = document.querySelectorAll('#musicBody audio[data-audio]');
    for (var i = 0; i < auds.length; i++) muBindAudio(auds[i]);
    if (!MU_PLAY.id) return;
    var au = muAudioEl(MU_PLAY.id);
    if (!au){ MU_PLAY = { id:'', idx:0, playing:false, time:0 }; return; }
    var t0 = MU_PLAY.time || 0;
    if (t0 > 0){
      var seekTo = function(){ try{ au.currentTime = t0; }catch(e){} };
      if (au.readyState >= 1) seekTo();
      else au.addEventListener('loadedmetadata', seekTo, { once:true });
    }
    if (MU_PLAY.playing){
      var pr = null;
      try{ pr = au.play(); }catch(e){}
      if (pr && pr.catch) pr.catch(function(){ MU_PLAY.playing = false; muPaintPlayer(MU_PLAY.id); });
    }
    muPaintPlayer(MU_PLAY.id);
  }
  function muTogglePlay(id){
    var au = muAudioEl(id);
    if (!au) return;
    var wrap = au.parentNode;
    var auds = document.querySelectorAll('#musicBody audio[data-audio]');
    if (MU_PLAY.id === id && !au.paused){
      MU_PLAY.playing = false; MU_PLAY.time = au.currentTime;
      au.pause();
      muPaintPlayer(id);
      return;
    }
    for (var i = 0; i < auds.length; i++){ if (auds[i] !== au){ try{ auds[i].pause(); }catch(e){} } }
    var cur = parseInt(wrap.getAttribute('data-cur') || '0', 10) || 0;
    if (MU_PLAY.id !== id) MU_PLAY = { id:id, idx:cur, playing:true, time:0 };
    else { MU_PLAY.idx = cur; MU_PLAY.playing = true; }
    var pr = null;
    try{ pr = au.play(); }catch(e){}
    if (pr && pr.catch) pr.catch(function(){ MU_PLAY.playing = false; muPaintPlayer(id); toast('소리를 재생하지 못했어요 — 폰 음량을 확인해 주세요', true); });
    muPaintPlayer(id);
  }
  function muPickVersion(id, idx){
    var d = muDraft(id);
    if (!d) return;
    var list = muAudioList(d);
    if (!list.length) return;
    idx = Math.max(0, Math.min(list.length - 1, idx));
    MU_PLAY = { id:id, idx:idx, playing:true, time:0 };
    renderMusic();   /* 다시 그린 뒤 muRestorePlayers 가 고른 버전을 바로 재생한다 */
  }
  function muReqs(){
    var out = [];
    try{
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (!k || k.indexOf(MU_REQ) !== 0) continue;
        var v = lsJson(k, null);
        if (!v) continue;
        out.push({ key:k, at:k.slice(MU_REQ.length), team:v.team || '', memo:v.memo || '' });
      }
    }catch(e){}
    out.sort(function(a, b){ return a.at < b.at ? 1 : (a.at > b.at ? -1 : 0); });
    return out;
  }
  function muReqHTML(){
    var list = muReqs();
    if (!list.length) return '<p class="mu-empty">아직 적어 둔 새 곡 요청이 없어요. 구단명과 분위기만 적으면 여기에 쌓입니다.</p>';
    return list.map(function(r){
      var d = String(r.at);
      var when = d.length >= 12 ? (d.slice(4, 6) + '/' + d.slice(6, 8) + ' ' + d.slice(8, 10) + ':' + d.slice(10, 12)) : '';
      return '<div class="mu-req"><span class="tx"><b>' + esc(r.team || '(구단명 없음)') + '</b>' +
        (r.memo ? '<i>' + esc(r.memo) + '</i>' : '') +
        '<span class="dt">' + esc(when) + ' 접수</span></span>' +
        '<button class="mu-del" type="button" data-req-del="' + esc(r.key) + '" aria-label="이 요청 지우기">✕</button></div>';
    }).join('');
  }
  function renderMusic(){
    var host = $('#musicBody');
    if (!host) return;
    var view = muView();
    var html = '';
    /* 공개 PWA 에서는 거래처·금액을 빼고 상태만 (MU_TRACKS 자체도 빌드에서 비운다) */
    var tracks = VIEWER ? [
      { em:'🎵', nm:'구단 응원타임 음원 수신', mt:'수신·회신 완료 · 거래처·금액은 피클 앱에서', badge:'완료', cls:'ok' },
      { em:'🎼', nm:'응원곡 5곳 수신', mt:'편곡 의향 확인 답장 대기', badge:'답장 대기', cls:'wait' },
      { em:'💽', nm:'음악 정액 정산', mt:'11월 정산 반영', badge:'정산', cls:'ok' },
      { em:'🔊', nm:'음향 정액 정산', mt:'11월 정산 반영', badge:'정산', cls:'ok' }
    ] : MU_TRACKS;

    var starN = 0, passN = 0, againN = 0, likeN = 0, activeN = 0;
    MU_DRAFTS.forEach(function(d){
      var s = muCardState(d.id);
      if (s.save) starN++;
      if (s.again) againN++;
      var t0 = muTasteGet(d.id);
      if (muIsPassed(d.id)) passN++;
      else activeN++;
      if (t0 === 'like') likeN++;
    });
    var daily = muDaily();

    html += '<div class="mu-hero">' +
      '<h2>🎧 응원가 · 오프닝 제작 작업방</h2>' +
      '<p>맨 위 <b>🎶 치어킹 마스코트 11곡</b>은 <b>▶ A</b> · <b>▶ B</b> 버튼을 누르면 Suno 공개 공유 링크가 새 창으로 바로 열립니다(다운로드 0회 — 링크만 연결). 아래 카드는 맨 위 <b>큼지막한 이름표</b>가 그 곡의 <b>원작(가사·아이디어·제작)</b>입니다. 카드 안 <b>▶ 미리듣기</b>로 바로 듣고, <b>👍 취향저격</b> · <b>👎 패스</b>를 눌러 대표님 취향을 남겨 주세요. 끌리는 곡은 <b>⭐ 저장</b>, 다시 뽑을 곡은 <b>🔄 더 뽑아보기</b>, 고칠 점은 카드 아래 <b>💬 대표님 의견</b>에 적으면 팀이 읽고 반영합니다.</p>' +
      '<div class="mu-stats">' +
        '<div class="mu-s"><b>' + MU_DRAFTS.length + '</b><span>가사·프롬프트 초안</span></div>' +
        '<div class="mu-s"><b>' + likeN + '</b><span>👍 취향저격</span></div>' +
        '<div class="mu-s"><b>' + starN + '</b><span>⭐ 저장</span></div>' +
        '<div class="mu-s"><b>' + againN + '</b><span>🔄 재요청</span></div>' +
      '</div>' +
      muDailyHTML(daily) +
    '</div>';

    html += muMascotHTML();
    html += '<div class="mu-sec"><b>🎚 Suno 작업 카드</b><span>원작 이름표 · 💬 대표님 의견 ' + muNoteN() + '/' + MU_DRAFTS.length + '</span></div>';
    html += '<div class="mu-filter">' +
      muChip('all', '🎚 전체', activeN) +
      muChip('like', '👍 취향저격', likeN) +
      muChip('star', '⭐ 저장', starN) +
      muChip('pass', '👎 패스', passN) +
    '</div>';

    var shown = MU_DRAFTS.filter(function(d){
      var s = muCardState(d.id);
      var tv = muTasteGet(d.id);
      var passed = muIsPassed(d.id);
      if (view === 'like') return tv === 'like' && !passed;
      if (view === 'star') return !!s.save && !passed;
      if (view === 'pass') return passed;
      return !passed;   /* 🎚 전체 — 패스한 곡은 숨기고 활성 곡만 (패스 목록은 👎 패스 탭에서 되돌리기) */
    });
    if (!shown.length){
      html += '<p class="mu-empty">' + (view === 'like'
        ? '👍 취향저격한 곡이 아직 없어요 — 카드에서 👍 취향저격을 눌러 보세요.'
        : (view === 'star'
          ? '⭐ 저장한 곡이 아직 없어요 — 카드에서 ⭐ 저장을 눌러 모아 보세요.'
          : (view === 'pass' ? '👎 패스한 곡이 없어요.'
            : (passN ? '🎚 전체에 볼 수 있는 곡이 없어요 — 👎 패스 탭에서 되돌릴 수 있어요.' : '카드가 아직 없어요.')))) + '</p>';
    }
    shown.forEach(function(d){
      var st = muCardState(d.id);
      var taste = muTasteGet(d.id);
      if (view === 'pass'){
        html += '<div class="mu-passed">' +
          '<span class="tx"><b>' + esc(d.title) + '</b>' +
          '<span class="mu-passed-by">' + muBadgeHTML(muLeadAuthor(d)) + '<i>패스함</i></span></span>' +
          '<button class="mu-btn sm" type="button" data-card="' + d.id + '" data-act="unpass">되돌리기</button>' +
        '</div>';
        return;
      }
      html += '<article class="mu-card' + (st.save ? ' star' : '') + (st.again ? ' again' : '') + (taste === 'like' ? ' liked' : '') + (taste === 'pass' ? ' passed' : '') + '">' +
        '<div class="mu-card-top">' + muOrigHTML(d) + '<span class="mu-state">' + esc(d.state) + '</span></div>' +
        '<h3 class="mu-title">' + esc(d.title) + '</h3>' +
        '<p class="mu-mood">' + esc(d.temp) + ' · ' + esc(d.mood) + '</p>' +
        ((st.save || st.again || taste || muNoteGet(d.id).text) ? '<div class="mu-flags">' +
          (taste === 'like' ? '<span class="mu-flag like">👍 취향저격</span>' : '') +
          (taste === 'pass' ? '<span class="mu-flag pass">👎 패스</span>' : '') +
          (st.save ? '<span class="mu-flag star">⭐ 저장됨</span>' : '') +
          (st.again ? '<span class="mu-flag again">🔄 재요청됨</span>' : '') +
          (muNoteGet(d.id).text ? '<span class="mu-flag memo">💬 의견 있음</span>' : '') + '</div>' : '') +
        muAudioHTML(d) +
        muTasteHTML(d) +
        '<p class="mu-lab">가사</p>' +
        '<pre class="mu-txt">' + esc(d.lyric) + '</pre>' +
        '<p class="mu-lab">Suno 스타일 프롬프트</p>' +
        '<pre class="mu-txt pr">' + esc(d.prompt) + '</pre>' +
        '<div class="mu-btns mu-act">' +
          '<button class="mu-btn star' + (st.save ? ' on' : '') + '" type="button" data-card="' + d.id + '" data-act="star">' +
            (st.save ? '⭐ 저장됨' : '⭐ 저장') + '</button>' +
          '<button class="mu-btn again' + (st.again ? ' on' : '') + '" type="button" data-card="' + d.id + '" data-act="again">' +
            (st.again ? '🔄 재요청됨' : '🔄 더 뽑아보기') + '</button>' +
        '</div>' +
        '<div class="mu-btns">' +
          '<button class="mu-btn" type="button" data-song="' + d.id + '" data-kind="prompt">📋 프롬프트 복사</button>' +
          '<button class="mu-btn" type="button" data-song="' + d.id + '" data-kind="lyric">📋 가사 복사</button>' +
        '</div>' +
        muMemoHTML(d) +
      '</article>';
    });

    html += '<div class="mu-sec"><b>📦 응원곡 현황</b><span>수신·정산 실데이터</span></div>';
    tracks.forEach(function(t){
      html += '<div class="mu-row"><span class="em">' + t.em + '</span>' +
        '<span class="tx"><span class="nm">' + esc(t.nm) + '</span>' +
        '<span class="mt">' + esc(t.mt) + '</span></span>' +
        '<span class="mu-badge ' + t.cls + '">' + esc(t.badge) + '</span></div>';
    });

    html += '<div class="mu-sec"><b>✍️ 새 곡 요청</b><span>구단명·분위기만 적으면 저장됩니다</span></div>';
    html += '<div class="mu-form">' +
      '<input class="mu-inp" id="muTeam" type="text" placeholder="구단명 · 예) 두산 베어스 2027" autocomplete="off">' +
      '<textarea class="mu-ta" id="muMemo" placeholder="분위기·메모 · 예) 여성 보컬, 빠른 템포, 후렴 떼창"></textarea>' +
      '<button class="mu-save" type="button" id="muSave">＋ 새 곡 요청 저장</button>' +
      '</div>';
    html += '<div id="muReqList">' + muReqHTML() + '</div>';
    html += '<p class="mu-note"><b>👍 취향저격</b> · <b>👎 패스</b>는 곡마다 <b>ck_mu_taste_(곡id)</b> 에 따로 저장되어 다음 응원가 제작의 취향 참고값이 됩니다(패스한 곡은 🎚 전체 탭에서 숨겨지고 👎 패스 탭의 되돌리기로 다시 올림). <b>⭐ 저장</b>한 곡은 ⭐ 저장 탭에, <b>🔄 더 뽑아보기</b>는 재요청됨으로 남아 다음 회의·동기화 때 AI팀이 새 버전을 뽑습니다. <b>💬 대표님 의견</b>은 곡 카드마다 한 칸씩 적어 두면 그대로 저장되고, 다음 회의·브리핑 때 담당이 읽고 반영합니다. 프롬프트 복사가 막히면 글자를 길게 눌러 선택해 주세요.</p>';
    host.innerHTML = html;
    muRestorePlayers();
    var sub = $('#musicSub');
    if (sub) sub.textContent = '👍 ' + likeN + ' · ⭐ ' + starN + ' · 🔄 ' + againN;
  }
  function muSaveReq(){
    var t = $('#muTeam'), m = $('#muMemo');
    if (!t || !m) return;
    var team = (t.value || '').trim(), memo = (m.value || '').trim();
    if (!team && !memo){ toast('구단명이나 메모를 먼저 적어 주세요', true); t.focus(); return; }
    var now = new Date();
    var at = '' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) +
      pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
    lsSet(MU_REQ + at, JSON.stringify({ team:team, memo:memo, at:at }));
    t.value = ''; m.value = '';
    var box = $('#muReqList');
    if (box) box.innerHTML = muReqHTML();
    toast('새 곡 요청을 저장했어요');
  }

  /* ══════════════════════════════════════════════════════════════
     💸 지하 1층 정산·수익실 — 26년 12월(기본) · 26년 11월 통합 정산 + 개인 수익 파이프라인
     (응원단장·고수·치어리더·아카데미 합산 → 고정비 차감 최종 순이익.
      · 26년 12월: downloads/2026-12_치어킹코리아_통합정산_검증본_v4.xlsx (2027-01-01 마감 · 자동 대조 OK)
      · 26년 11월: downloads/26년 11월 통합 정산내역서(응원단장·고수·치어리더 자동템플릿).xlsx
        드라이브  · 0_통합_월간요약 기준 · 원본 수치 그대로 보존)
     ══════════════════════════════════════════════════════════════ */
  var FI_SHEET = 'https://docs.google.com/document/u/0/';
  var FI_SHEET_ALL = 'https://docs.google.com/document/u/0/';
  /* 26년 11월 통합 정산 금액 — 공개 PWA 빌드(build_pwa.py)가 이 블록을 null 로 지운다 */
  var FI_NOV = null;
  /* 26년 12월 통합 정산(v4 · 2027-01-01 마감) 금액 — 공개 PWA 빌드(build_pwa.py)가 null 로 지운다
     원본: downloads/2026-12_치어킹코리아_통합정산_검증본_v4.xlsx (시트1↔시트2 자동 대조 OK · 차이 0원)
     · 아카데미 수납(부가세 포함)은 대표님 확인(2026-12-30 · 결제선생 12월) 값 — 아래 academy* 칸
     · 고정비는 11월 확인분 그대로(12월 확정 전) · 강사료 12월분은 아직 미확정 */
  var FI_DEC = null;
  var FI_TOP = [];
  /* 26년 12월 회사 마진 톱 5 — v4 1_단장행사_내역 L열 + KB 23경기 별도 920,000 */
  var FI_DEC_TOP = [];
  var FI_VENDORS = [];
  function won(v){ return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* 정산·수익실에서 지금 보고 있는 달 — 방을 열 때마다 26년 12월(최신)로 시작한다 (openFull 에서 'dec' 로 되돌림) */
  var FI_MONTH = 'dec';
  function renderFinance(){
    var host = $('#financeBody');
    if (!host) return;
    var isNov = (FI_MONTH === 'nov');
    var F = VIEWER ? null : (isNov ? FI_NOV : FI_DEC), html = '';   /* 공개 PWA 는 금액을 그리지 않는다 */

    /* 금액 한 칸 — 공개 PWA(VIEWER)에서는 FI_NOV·FI_DEC 이 비어 있어 숫자 대신 — 를 그린다 */
    function step(cls, k, note, v, sub){
      return '<div class="fi-step ' + cls + '">' +
        '<span class="k">' + k + (note ? '<i>' + note + '</i>' : '') + '</span>' +
        '<b>' + v + '</b>' +
        (sub ? '<span class="s">' + sub + '</span>' : '') +
      '</div>';
    }
    function parts(list){
      return list.map(function(p){ return p[0] + ' ' + won(p[1]); }).join(' · ');
    }
    function rate(a, b){ return b ? (a / b * 100).toFixed(1) : '0.0'; }   /* 소수 한 자리 % 문자열 */

    /* ── 월 전환 탭 — 26년 12월(기본 · 최신) ↔ 26년 11월 ── */
    html += '<div class="fi-ms" role="tablist" aria-label="정산 월 선택">' +
      '<button class="fi-mt' + (isNov ? '' : ' on') + '" type="button" role="tab" aria-selected="' + (isNov ? 'false' : 'true') + '" data-fi-month="dec">26년 12월</button>' +
      '<button class="fi-mt' + (isNov ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (isNov ? 'true' : 'false') + '" data-fi-month="nov">26년 11월</button>' +
    '</div>';

    if (isNov){
      /* ── 26년 11월 통합 정산 — 입금 → 지급 → 현장 총이익 → 고정비 → 최종 순이익 ── */
      html += '<div class="fi-hero">' +
        '<h2>26년 11월 통합 정산내역서</h2>' +
        '<p>응원단장 · 고수 · 치어리더 · 아카데미 4개 사업 합산 · 3.3% 원천징수 / 업체 부가세 10% 반영한 세전 기준</p>' +
        '<div class="fi-flow">' +
          step('in', '총 회사 입금액', '', F ? won(F.inAmt) + '원' : '—', F ? parts(F.inParts) : '') +
          '<div class="fi-op">−</div>' +
          step('pay', '총 지급 (세전)', '', F ? won(F.payAmt) + '원' : '—',
               F ? '실지급 ' + won(F.netAmt) + ' · 원천징수 3.3% ' + won(F.taxAmt) + ' · 업체 부가세 10% ' + won(F.vatAmt) : '') +
          '<div class="fi-op">=</div>' +
          step('gross', '현장 총이익', '고정비 전', F ? won(F.grossAmt) + '원' : '—', F ? '마진율 ' + F.grossRate + '%' : '') +
          '<div class="fi-op">−</div>' +
          step('pay', '월간 고정비', '', F ? won(F.fixedAmt) + '원' : '—', F ? parts(F.fixedParts) : '') +
          '<div class="fi-op">=</div>' +
          step('final', '최종 회사 순이익', '', F ? won(F.profitAmt) + '원' : '—', F ? '순이익률 ' + F.profitRate + '%' : '') +
        '</div>' +
        (F
          ? '<div class="fi-margin"><div class="lab">최종 순이익률 <b>' + F.profitRate + '%</b>' +
              '<span>최종 순이익 ÷ 총 입금</span></div>' +
              '<div class="fi-bar"><i style="width:' + F.profitRate + '%"></i></div></div>' +
            '<p class="fi-note">아카데미 부가세 ' + won(F.vatAcademyAmt) + '원까지 빼면 <b>' + won(F.profitAltAmt) +
              '원 (' + F.profitAltRate + '%)</b> — 부가세는 내는 돈이라 두 계산을 함께 봅니다. ' +
              '공과금·관리비·4대보험(회사부담)·세무기장료는 아직 0원이라, 채우면 순이익이 그만큼 줄어요.</p>'
          : '<p class="fi-foot">금액은 공개 페이지에 싣지 않습니다 — 피클 앱 치어킹사옥의 💸 정산·수익실에서 보세요.</p>') +
      '</div>';

      if (!VIEWER && FI_TOP.length){
        var maxV = FI_TOP[0].v || 1;
        html += '<div class="fi-sec"><b>📈 응원단장 마진 톱 5</b><span>구단·행사별 회사 마진</span></div>';
        html += '<div class="fi-card">';
        FI_TOP.forEach(function(t){
          html += '<div class="fi-mrow"><span class="nm">' + esc(t.nm) + '</span>' +
            '<span class="bb"><i style="width:' + Math.round(t.v / maxV * 100) + '%"></i></span>' +
            '<span class="vl">' + won(t.v) + '원</span></div>';
        });
        html += '<p class="fi-warn">맨 아래는 <b>지급이 입금보다 큰 구단</b> — 입금 50만인데 지급이 100만이라 마이너스예요(원본 지급합계 35만 오기를 100만으로 바로잡은 값).</p>';
        html += '</div>';
      }

      html += '<div class="fi-sec"><b>🏢 거래처 매칭</b><span>약칭 → 정식 상호 · 사업자번호</span></div>';
      html += '<div class="fi-card"><div class="fi-vsum"><span class="big">16 / 16</span>' +
        '<span class="tag">정식 상호 확정</span></div>';
      if (VIEWER){
        html += '<p class="fi-foot">거래처 상호·사업자번호는 공개 페이지에 싣지 않습니다 — 피클 앱에서 확인하세요.</p>';
      } else {
        html += '<p class="fi-foot">12월 29일 세금계산서 발행 때 홈택스 거래처 조회로 이메일만 채우면 됩니다.</p>' +
          '<div class="fi-vend">';
        FI_VENDORS.forEach(function(v){
          html += '<div class="fi-v"><span class="ab">' + esc(v[0]) + '</span>' +
            '<span class="of">' + esc(v[1]) + (v[3] ? ' <span class="ck">· ' + esc(v[3]) + '</span>' : '') + '</span>' +
            '<span class="no">' + esc(v[2]) + '</span></div>';
        });
        html += '</div>';
      }
      html += '</div>';
    } else {
      /* ── 26년 12월 통합 정산 (v4 · 2027-01-01 마감) — 입금 → 지급 → 현장 총이익 → 고정비 → 잠정 순이익 ── */
      html += '<div class="fi-hero">' +
        '<h2>26년 12월 통합 정산내역서</h2>' +
        '<p>응원단장 · 고수 · 치어리더 · KB 23경기 · 아카데미(결제선생) 합산 · 2027-01-01 마감 v4 · 3.3% 원천징수 / 업체 부가세 10% 반영</p>' +
        '<div class="fi-flow">' +
          step('in', '총 회사 입금액', '', F ? won(F.inAmt) + '원' : '—', F ? parts(F.inParts) : '') +
          '<div class="fi-op">−</div>' +
          step('pay', '총 지급 (세전)', '아카데미 강사료 제외', F ? won(F.payAmt) + '원' : '—',
               F ? '일반 대행 ' + won(F.genPay) + ' + KB 23경기 ' + won(F.kb.pay) + ' · 실지급 ' + won(F.netAmt) +
                   ' · 원천징수 3.3% ' + won(F.taxAmt) + ' · 업체 부가세 10% ' + won(F.vatAmt) : '') +
          '<div class="fi-op">=</div>' +
          step('gross', '현장 총이익', '고정비 전 · 강사료 전', F ? won(F.grossAmt) + '원' : '—',
               F ? '마진율 ' + rate(F.grossAmt, F.inAmt) + '% · 대행 마진 ' + won(F.genMargin + F.kb.margin) + ' (KB 포함) + 아카데미 수납 ' + won(F.academyAmt) : '') +
          '<div class="fi-op">−</div>' +
          step('pay', '월간 고정비', '11월 기준 · 12월 확정 전', F ? won(F.fixedAmt) + '원' : '—', F ? parts(F.fixedParts) : '') +
          '<div class="fi-op">=</div>' +
          step('final', '최종 회사 순이익 (잠정)', '강사료·부가세 전', F ? won(F.profitAmt) + '원' : '—',
               F ? '순이익률 ' + rate(F.profitAmt, F.inAmt) + '% · 잠정값' : '') +
        '</div>' +
        (F
          ? '<div class="fi-margin"><div class="lab">잠정 순이익률 <b>' + rate(F.profitAmt, F.inAmt) + '%</b>' +
              '<span>최종 순이익 ÷ 총 입금</span></div>' +
              '<div class="fi-bar"><i style="width:' + rate(F.profitAmt, F.inAmt) + '%"></i></div></div>' +
            '<p class="fi-note">아직 빠지지 않은 돈이 있어요. <b>아카데미 부가세 ' + won(F.academyVat) + '원</b>을 빼면 <b>' + won(F.profitVatAmt) +
              '원 (' + rate(F.profitVatAmt, F.inAmt) + '%)</b>, <b>12월 강사료</b>는 아직 미확정이라 빠지지 않았어요 — 11월 강사료 ' +
              won(F.wageNovAmt) + '원을 그대로 대입하면 <b>' + won(F.profitNovPayAmt) + '원 (' + rate(F.profitNovPayAmt, F.inAmt) + '%)</b>. ' +
              '고정비는 11월 확인분 기준이고, 공과금·관리비·4대보험(회사부담)·세무기장료는 아직 0원이에요.</p>' +
            '<p class="fi-ok">✅ 원본 검산: 시트1 ↔ 시트2 자동 대조 OK (차이 0원) · ' + esc(F.src) + '</p>'
          : '<p class="fi-foot">금액은 공개 페이지에 싣지 않습니다 — 피클 앱 치어킹사옥의 💸 정산·수익실에서 보세요.</p>') +
      '</div>';

      if (!VIEWER && FI_DEC_TOP.length){
        var maxDV = FI_DEC_TOP[0].v || 1;
        html += '<div class="fi-sec"><b>📈 12월 회사 마진 톱 5</b><span>구단·행사별 회사 마진 (KB 23경기 포함)</span></div>';
        html += '<div class="fi-card">';
        FI_DEC_TOP.forEach(function(t){
          html += '<div class="fi-mrow"><span class="nm">' + esc(t.nm) + '</span>' +
            '<span class="bb"><i style="width:' + Math.round(t.v / maxDV * 100) + '%"></i></span>' +
            '<span class="vl">' + won(t.v) + '원</span></div>';
        });
        html += '<p class="fi-warn">' + esc(F ? F.topNote : '') + '</p>';
        html += '</div>';
      }

      if (F){
        html += '<div class="fi-sec"><b>👥 12월 지급 상세</b><span>v4 2_애들_지급총표 · 전체 실지급 ' + won(F.netAmt) + '원</span></div>';
        html += '<div class="fi-card">' +
          '<div class="fi-pay"><span class="nm">3.3% 개인 ' + F.t33.n + '명</span>' +
            '<span class="sb">세전 ' + won(F.t33.gross) + '원 · 원천징수 ' + won(F.t33.tax) + '원</span>' +
            '<span class="vl">실수령 ' + won(F.t33.net) + '원</span></div>' +
          '<div class="fi-pay"><span class="nm">세금계산서 ' + F.inv.n + '곳</span>' +
            '<span class="sb">공급가 ' + won(F.inv.supply) + '원 + 부가세 ' + won(F.inv.vat) + '원</span>' +
            '<span class="vl">실지급 ' + won(F.inv.net) + '원</span></div>' +
          '<div class="fi-pay"><span class="nm">KB 23경기 · 박승건 (3.3%)</span>' +
            '<span class="sb">세전 ' + won(F.kb.pay) + '원 · 원천징수 ' + won(F.kb.tax) + '원</span>' +
            '<span class="vl">실수령 ' + won(F.kb.net) + '원</span></div>' +
          '<p class="fi-foot">일반 대행 실지급 ' + won(F.t33.net + F.inv.net) + '원 + KB ' + won(F.kb.net) + '원 = 전체 실지급 ' + won(F.netAmt) + '원 · 지급 세전 합계 ' + won(F.payAmt) + '원</p>' +
        '</div>';

        html += '<div class="fi-sec"><b>🧾 12월 세금계산서</b><span>v4 3_세금계산서_목록</span></div>';
        html += '<div class="fi-card"><div class="fi-vsum"><span class="big">' + F.noIssue.n + '건 미발행</span>' +
          '<span class="tag warn">공급가 ' + won(F.noIssue.supply) + '원</span></div>' +
          '<p class="fi-foot">부가세 ' + won(F.noIssue.vat) + '원 포함 합계 ' + won(F.noIssue.total) + '원<br>' + esc(F.noIssue.by) + '</p>' +
          '<p class="fi-foot">기발행 ' + F.issued.n + '건 · 공급가 ' + won(F.issued.supply) + '원 — ' + esc(F.issued.by) + '</p>' +
          '<p class="fi-warn">OK읏맨 ' + won(F.okAmt) + '원은 3.3% 수령이라 계산서를 끊지 않아요.</p>' +
        '</div>';

        html += '<div class="fi-sec"><b>⚠️ 미확정 · 주의</b><span>12월 정산에서 아직 안 정해진 것</span></div>';
        html += '<div class="fi-card"><ul class="fi-flags">';
        F.flags.forEach(function(t){ html += '<li>' + esc(t) + '</li>'; });
        html += '</ul></div>';
      }
    }

    /* 개인 수익 파이프라인 — 2026-12-18 새벽 기준 (클립·애드센스·쿠팡·김포 대관) */
    var PIPE = F ? [
      { em:'📱', nm:'네이버 클립 & 쇼핑 커넥트', st:'승인 완료', ok:1,
        tx:'@cheerking_korea 채널을 열고 첫 영상까지 올렸어요. 쇼핑 커넥트 승인도 끝나서 이제 영상에 상품을 붙일 수 있습니다.' },
      { em:'📝', nm:'구글 애드센스', st:'마무리 중', ok:0,
        tx:'계정 재활성화와 블로그 심사 제출, 미국 세금(W-8BEN 0%) 승인까지 끝났어요. 자동광고 설정과 싱가포르 세금 제출만 남았습니다.' },
      { em:'🛒', nm:'쿠팡 파트너스', st:'자동 심사 대기', ok:0,
        tx:'채널 등록은 정상이에요. 누적 판매 15만 원을 채워 자동 심사 대기 중이고, 인스타그램 스크린샷만 남았습니다.' },
      { em:'🏢', nm:'김포 센터 대관', st:'비공개 · 오픈 준비', ok:0,
        tx:'시간당 87,500원으로 등록해 두고 지금은 비공개예요. 매트 홀·주차장·화장실 사진을 보강하고 단가를 확정하면 공개로 돌립니다.' }
    ] : [
      { em:'📱', nm:'네이버 클립 & 쇼핑 커넥트', st:'승인 완료', ok:1,
        tx:'채널을 열고 첫 영상까지 올렸고, 쇼핑 커넥트도 승인됐어요.' },
      { em:'📝', nm:'구글 애드센스', st:'마무리 중', ok:0,
        tx:'계정 재활성화와 블로그 심사, 미국 세금까지 끝났고 자동광고 설정만 남았어요.' },
      { em:'🛒', nm:'쿠팡 파트너스', st:'자동 심사 대기', ok:0,
        tx:'채널 등록은 끝났고 자동 심사 결과를 기다리는 중이에요.' },
      { em:'🏢', nm:'김포 센터 대관', st:'비공개 · 오픈 준비', ok:0,
        tx:'시간당 단가로 등록해 두었고, 사진과 단가를 마무리하면 공개해요.' }
    ];
    html += '<div class="fi-sec"><b>💰 개인 수익 파이프라인</b><span>클립 · 애드센스 · 쿠팡 · 김포 대관</span></div>';
    html += '<div class="fi-pipes">';
    PIPE.forEach(function(p){
      html += '<div class="fi-pipe"><div class="top"><span class="em">' + p.em + '</span>' +
        '<span class="nm">' + p.nm + '</span>' +
        '<span class="st' + (p.ok ? ' ok' : '') + '">' + p.st + '</span></div>' +
        '<p>' + p.tx + '</p></div>';
    });
    html += '</div>';

    html += '<div class="fi-links">' +
      (isNov ? '<a class="fi-link" href="' + FI_SHEET_ALL + '" target="_blank" rel="noopener">📊 11월 통합 정산서 열기</a>' : '') +
      '<a class="fi-link" href="' + FI_SHEET + '" target="_blank" rel="noopener">📄 응원단장 정산서</a>' +
      '<a class="fi-link" href="https://hourplace.co.kr" target="_blank" rel="noopener">🏢 김포 대관 페이지</a></div>';
    html += '<p class="fi-foot">이 방은 <b>요약</b>입니다. 금액은 통합 정산서 원본에서 고치고, 바뀌면 치킹이가 이 화면도 같이 맞춥니다. 위 <b>26년 12월 / 26년 11월</b> 탭으로 달을 바꿔 볼 수 있어요.</p>';
    host.innerHTML = html;
    var sub = $('#finSub');
    if (sub) sub.textContent = isNov
      ? (F ? ('26년 11월 · 최종 순이익 ' + won(F.profitAmt) + '원 (' + F.profitRate + '%)') : '26년 11월 · 통합 정산')
      : (F ? ('26년 12월 · 잠정 순이익 ' + won(F.profitAmt) + '원 (강사료 확정 전)') : '26년 12월 · 통합 정산');
  }

  function renderReport(ai){
    var r = S.reports[ai];
    var metaEl = $('#meta-' + ai);
    if (!metaEl) return;
    if (!r){
      metaEl.textContent = '보고를 아직 못 받았어요';
      bullet($('#done-' + ai), []);
      var d0 = $('#doing-' + ai), c0 = $('#decide-' + ai);
      if (d0){ d0.textContent = '–'; d0.className = 'mini-1 empty'; }
      if (c0){ c0.textContent = '–'; c0.className = 'mini-1 empty'; }
      return;
    }
    metaEl.textContent = (r.ok ? '최근 보고 ' : '') + (r.modified || '') + (r.note ? ' · ' + r.note : '');
    bullet($('#done-' + ai), r.done || []);
    var d = $('#doing-' + ai), c = $('#decide-' + ai);
    if (d){
      d.textContent = r.doing || '진행 중으로 보고된 일이 없어요';
      d.className = 'mini-1' + (r.doing ? '' : ' empty');
    }
    if (c){
      c.textContent = (r.decide && r.decide !== '없음') ? r.decide : '결정을 기다리는 일이 없어요';
      c.className = 'mini-1' + ((r.decide && r.decide !== '없음') ? '' : ' empty');
    }
    var lk = $('#link-' + ai);
    if (r.webViewLink && lk) lk.setAttribute('href', r.webViewLink);
  }
  function docRow(d){
    var em = d.kind === 'doc' ? '📄' : (d.kind === 'sheet' ? '📊' : '📎');
    var href = d.webViewLink || 'https://drive.google.com/drive/my-drive';
    return '<a class="fl" href="' + escAttr(href) + '" target="_blank" rel="noopener">' +
      '<span>' + em + '</span><span class="nm">' + esc(d.name) + '</span>' +
      '<span class="mt">' + esc((d.modified || '').slice(5)) + '</span></a>';
  }
  function renderDocs(){
    var html = S.docs.length ? S.docs.map(docRow).join('') : '<p class="mini-1 empty">문서 원문은 피클 앱 치어킹사옥의 공동자료실에서 열립니다</p>';
    if ($('#archDocs')) $('#archDocs').innerHTML = html;
  }

  /* ───────────── ⑥ 업무상황실 (치어킹 AI팀 회의실 통합) ───────────── */
  var RPT_ORDER = ['chiking', 'chibujang', 'chibiseo', 'chipro', 'chisiljang', 'chikeuli'];

  function rptFullHTML(t){
    var lines = String(t || '').split('\n');
    var out = [], inList = false;
    function closeList(){ if (inList){ out.push('</ul>'); inList = false; } }
    lines.forEach(function(raw){
      var s = raw.trim();
      if (!s){ closeList(); return; }
      var bare = s.replace(/^#{1,6}\s*/, '').replace(/\*\*|__/g, '');
      if (/^[-•·▪◦]\s+/.test(s)){
        if (!inList){ out.push('<ul>'); inList = true; }
        out.push('<li>' + esc(s.replace(/^[-•·▪◦]\s+/, '')) + '</li>');
        return;
      }
      closeList();
      if (/^#{1,6}\s/.test(raw) || /^(✅|🔄|👉|■|▶|###)/.test(s)){
        out.push('<span class="rh">' + esc(bare.replace(/^[✅🔄👉■▶]\s*/, '')) + '</span>');
      } else {
        out.push('<p>' + esc(bare) + '</p>');
      }
    });
    if (inList) out.push('</ul>');
    return out.join('');
  }

  function renderOpsReport(){
    var host = $('#opsReport');
    if (!host) return;
    var rows = RPT_ORDER.map(function(ai){ return S.reports[ai]; }).filter(Boolean);
    if (!rows.length){
      host.innerHTML = '<div class="ops-empty">회의실 보고서를 아직 읽지 못했어요.<br>↻ 를 누르면 드라이브에서 다시 읽어 와요.</div>';
      return;
    }
    host.innerHTML = rows.map(function(r){
      var st = staffOf(r.ai) || {};
      var color = st.color || '#D9A441';
      var done = (r.done || []).filter(function(x){ return !!x; });
      var opened = !!OPS.rptOpen[r.ai];
      var noDecide = (!r.decide || r.decide === '없음');
      var link = r.webViewLink || '';
      var html = '<div class="rcard" style="--c:' + esc(color) + '">' +
        '<div class="rcard-h"><span class="dot"></span><h3>' + esc(r.name) + '</h3>' +
          (r.ok === false ? '<span class="warn">최근 저장본</span>' : '') +
          '<span class="when">' + esc(r.modified || '') + '</span></div>' +
        '<div class="rrow done"><span class="rk">✅ 한 일</span><div class="rv">' +
          (done.length ? done.map(function(t){ return '<span>· ' + esc(t) + '</span>'; }).join('')
                       : '<span class="none">—</span>') +
        '</div></div>' +
        '<div class="rrow doing"><span class="rk">🔄 진행</span><div class="rv">' +
          (r.doing ? '<span>' + esc(r.doing) + '</span>' : '<span class="none">—</span>') +
        '</div></div>' +
        '<div class="rrow decide"><span class="rk">👉 결정 필요</span><div class="rv">' +
          '<span' + (noDecide ? ' class="none"' : '') + '>' + esc(noDecide ? '없음' : r.decide) + '</span>' +
        '</div></div>' +
        '<div class="rcard-f">' +
          '<button class="rbtn" data-rpt="' + esc(r.ai) + '" aria-expanded="' + (opened ? 'true' : 'false') + '">' +
            (opened ? '📄 원문 접기' : '📄 원문 전체 보기') + '</button>' +
          (link ? '<a class="rbtn" href="' + escAttr(link) + '" target="_blank" rel="noopener">문서 열기 ↗</a>' : '') +
          (r.note ? '<span class="muted" style="font-size:9px">' + esc(r.note) + '</span>' : '') +
        '</div>';
      if (opened){
        html += '<div class="rfull">' + (r.text ? rptFullHTML(r.text)
          : '<p class="none">본문을 아직 읽지 못했어요.</p>') +
          (r.truncated ? '<p class="muted" style="font-size:9px">문서가 길어 앞부분만 보여드려요</p>' : '') +
        '</div>';
      }
      return html + '</div>';
    }).join('');
  }

  /* 아이디어 — 회의실 문서의 '아이디어' 칸 + 대표님이 찜/뺀 기록 */
  function ideaHash(t){
    var s = String(t || '').replace(/\s+/g, ' ').trim(), h = 0, i;
    for (i = 0; i < s.length; i++){ h = (h * 31 + s.charCodeAt(i)) | 0; }
    return 'h' + (h >>> 0).toString(36);
  }
  function proposerOfId(id){
    for (var i = 0; i < PROPOSERS.length; i++){ if (PROPOSERS[i].id === id) return PROPOSERS[i]; }
    for (var j = 0; j < LEGACY_PROPOSERS.length; j++){ if (LEGACY_PROPOSERS[j].id === id) return LEGACY_PROPOSERS[j]; }
    return null;
  }
  function proposerOfName(name){
    var nm = String(name || '');
    for (var i = 0; i < PROPOSERS.length; i++){ if (nm.indexOf(PROPOSERS[i].name) >= 0) return PROPOSERS[i]; }
    for (var j = 0; j < LEGACY_PROPOSERS.length; j++){ if (nm.indexOf(LEGACY_PROPOSERS[j].name) >= 0) return LEGACY_PROPOSERS[j]; }
    return null;
  }
  function ideaRecs(){
    var out = [];
    try{
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (!k || k.indexOf('cf_idea_') !== 0) continue;
        try{ var o = JSON.parse(localStorage.getItem(k)); if (o && o.id) out.push(o); }catch(e){}
      }
    }catch(e){}
    return out;
  }
  function ideaAll(){
    var stored = ideaRecs(), hidden = {}, byKey = {}, out = [], shown = {};
    stored.forEach(function(o){
      var k = o.docKey || ideaHash(o.text);
      if (o.hidden) hidden[k] = 1;
      if (o.docKey) byKey[o.docKey] = 1;
    });
    stored.forEach(function(o){
      if (o.hidden) return;
      var k = o.docKey || ideaHash(o.text);
      if (shown[k]) return;
      shown[k] = 1;
      out.push(o);
    });
    (D.ideas || []).forEach(function(d){
      var t = String((d && d.text) || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      var key = ideaHash(t);
      if (hidden[key] || byKey[key]) return;
      var p = proposerOfId(d.by) || proposerOfId(d.ai) || proposerOfName(d.name);
      out.push({
        id: 'd' + key, docKey: key, doc: true,
        by: p ? p.id : '', name: p ? p.name : (d.name || '회의실'),
        status: '아이디어', text: t, topic: d.topic || '', link: d.webViewLink || ''
      });
    });
    return out;
  }
  function ideaCardHTML(it){
    var p = proposerOfId(it.by) || proposerOfName(it.name) || { name: it.name || '회의실', color: '#A8977F' };
    var star = it.status && it.status !== '아이디어';
    var ran = false;
    try{ var rv = JSON.parse(lsGet('cf_idea_run', '') || 'null'); ran = !!(rv && rv.text && rv.text === it.text); }catch(e){ ran = false; }
    return '<div class="icard" data-iid="' + esc(it.id) + '" style="--c:' + esc(p.color) + '">' +
      '<div class="icard-top"><span class="iwho"><span class="d"></span>' + esc(p.name) + '</span>' +
        '<button class="istar" data-iact="star" aria-label="찜하기">' + (star ? '⭐' : '☆') + '</button></div>' +
      '<p class="itxt">' + esc(it.text) + '</p>' +
      '<div class="icard-foot">' +
        '<button type="button" class="run-link' + (ran ? ' done' : '') + '" data-iact="run">' +
          (ran ? '✅ 실행 요청됨' : '🚀 이거 실행') + '</button>' +
        '<a class="run-link" data-iact="detail" href="prompt:CHEER FAMILY AI OFFICE 업무상황실에서 방금 고른 아이디어를 더 자세히 설명해 줘">🔍 더 자세히 설명</a>' +
        '<button class="run-link" data-iact="ask">✍️ 대표님의견</button>' +
        '<button class="run-link" data-iact="hide">🗑️ 빼기</button>' +
      '</div>' +
      '<div class="iask-edit">' +
        '<textarea class="iask-input" rows="2" placeholder="대표님 의견이나 지시를 남겨 주세요"></textarea>' +
        '<div class="row">' +
          '<a class="run-link" data-iact="ask-send" href="prompt:CHEER FAMILY AI OFFICE 업무상황실 아이디어에 대해 방금 적은 대표님 의견을 반영해 줘">📨 의견 보내기</a>' +
          '<button class="btn ghost sm" data-iact="ask-cancel">취소</button>' +
        '</div>' +
      '</div></div>';
  }
  function renderOpsIdeas(){
    var host = $('#opsIdea');
    if (!host) return;
    var all = ideaAll();
    OPS.ideaCache = {};
    all.forEach(function(it){ OPS.ideaCache[it.id] = it; });
    var chips = '<div class="idea-chips">' +
      '<button class="chip' + (OPS.ideaFilter ? '' : ' gold') + '" data-iby="">전체 ' + all.length + '</button>' +
      PROPOSERS.map(function(p){
        var n = all.filter(function(it){ return it.by === p.id; }).length;
        return '<button class="chip' + (OPS.ideaFilter === p.id ? ' gold' : '') + '" data-iby="' + p.id + '">' + esc(p.name) + (n ? ' ' + n : '') + '</button>';
      }).join('') + '</div>';
    var list = all.filter(function(it){ return !OPS.ideaFilter || it.by === OPS.ideaFilter; });
    if (!list.length){
      host.innerHTML = chips + '<div class="ops-empty">' +
        (all.length ? '이 사람이 제안한 아이디어는 아직 없어요.' :
          '아직 모인 아이디어가 없어요.<br>회의실 문서에 <b>아이디어</b> 칸으로 적으면 여기 올라와요.') + '</div>';
      return;
    }
    host.innerHTML = chips + list.map(ideaCardHTML).join('') +
      '<a class="rbtn" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener">📁 치어킹회의실 문서에서 보기 ↗</a>';
  }

  /* 할 일 — 기본 보드 + 대표님이 추가한 할 일 (이 기기에 저장) */
  function taskCustom(){
    var out = [];
    try{
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (!k || k.indexOf('cf_task_new_') !== 0) continue;
        try{
          var o = JSON.parse(localStorage.getItem(k));
          if (o && o.id && o.title){ o.custom = true; out.push(o); }
        }catch(e){}
      }
    }catch(e){}
    return out;
  }
  function taskList(){
    var out = TASK_SEED.map(function(t){
      var o = {}, k;
      for (k in t){ if (Object.prototype.hasOwnProperty.call(t, k)) o[k] = t[k]; }
      var st = lsGet('cf_task_status_' + t.id, '');
      o.status = TASK_STATUS.indexOf(st) >= 0 ? st : t.status;
      var m = lsGet('cf_task_memo_' + t.id, null);
      if (m !== null) o.memo = m;
      o.custom = false;
      return o;
    });
    return out.concat(taskCustom().map(function(o){
      if (TASK_STATUS.indexOf(o.status) < 0) o.status = '진행중';
      return o;
    }));
  }
  function saveTaskStatus(id, status, custom){
    if (custom){
      try{
        var o = JSON.parse(lsGet('cf_task_new_' + id, 'null') || 'null');
        if (o){ o.status = status; lsSet('cf_task_new_' + id, JSON.stringify(o)); return; }
      }catch(e){}
    }
    lsSet('cf_task_status_' + id, status);
  }
  function saveTaskMemo(id, text, custom){
    if (custom){
      try{
        var o = JSON.parse(lsGet('cf_task_new_' + id, 'null') || 'null');
        if (o){ o.memo = text; lsSet('cf_task_new_' + id, JSON.stringify(o)); return; }
      }catch(e){}
    }
    lsSet('cf_task_memo_' + id, text);
  }
  function renderOpsTasks(){
    var host = $('#opsTask');
    if (!host) return;
    var all = taskList();
    var counts = { '전체': all.length, '진행중': 0, '대기': 0, '완료': 0 };
    all.forEach(function(t){ counts[t.status] = (counts[t.status] || 0) + 1; });
    var chips = '<div class="task-chips">' + ['전체', '진행중', '대기', '완료'].map(function(f){
      return '<button class="chip' + (OPS.taskFilter === f || (!OPS.taskFilter && f === '전체') ? ' gold' : '') +
        '" data-tf="' + f + '">' + f + ' ' + (counts[f] || 0) + '</button>';
    }).join('') + '</div>';
    var filter = OPS.taskFilter || '전체';
    var list = all.filter(function(t){ return filter === '전체' || t.status === filter; });
    if (!list.length){
      host.innerHTML = chips + '<div class="ops-empty">이 상태의 할 일이 없어요.</div>';
      return;
    }
    host.innerHTML = chips + list.map(function(t){
      var st = staffOf(t.ai) || {};
      var cls = (t.status === '완료' ? ' fin' : (t.status === '진행중' ? ' run' : ''));
      var editing = OPS.taskEdit === t.id;
      var html = '<div class="task' + (t.status === '완료' ? ' fin' : '') + (editing ? ' editing' : '') + '" data-tid="' + esc(t.id) + '" data-custom="' + (t.custom ? '1' : '0') + '">' +
        '<div class="task-h"><span class="who2" style="--c:' + esc(st.color || '#D9A441') + '"><span class="d"></span>' + esc(st.name || t.ai) + '</span>' +
          '<button class="tstat' + cls + '" data-tact="cycle">' + esc(t.status) + ' ↻</button></div>' +
        '<p class="task-t">' + esc(t.title) + '</p>' +
        (t.memo ? '<p class="task-m">' + esc(t.memo) + '</p>' : '') +
        '<textarea class="t-memo-input" rows="2" placeholder="메모 · 기준이나 마감을 적어 두세요">' + esc(t.memo || '') + '</textarea>' +
        '<div class="task-f">' +
          '<button class="rbtn" data-tact="memo-edit">✏️ 메모</button>' +
          (editing ? '<button class="rbtn" data-tact="memo-save">메모만 저장</button>' +
                     '<button class="rbtn" data-tact="memo-done">✅ 저장 후 완료</button>' +
                     '<button class="rbtn" data-tact="memo-cancel">취소</button>' : '') +
          (t.custom ? '<button class="rbtn" data-tact="del">지우기</button>' : '') +
        '</div></div>';
      return html;
    }).join('');
  }

  function renderOps(){
    var tabs = $$('.otab');
    if (!tabs.length) return;
    tabs.forEach(function(b){
      var on = b.getAttribute('data-otab') === OPS.tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['report', 'idea', 'task'].forEach(function(name){
      var host = $('#ops' + name.charAt(0).toUpperCase() + name.slice(1));
      if (host){
        var on = (OPS.tab === name);
        host.classList.toggle('on', on);
        host.hidden = !on;
      }
    });
    if (OPS.tab === 'idea') renderOpsIdeas();
    else if (OPS.tab === 'task') renderOpsTasks();
    else renderOpsReport();
  }
  var WD = ['일','월','화','수','목','금','토'];
  function renderSchedule(){
    var byDate = {}, order = [], i, e, k;
    for (i = 0; i < S.events.length; i++){
      e = S.events[i];
      k = e.date || '';
      if (!byDate[k]){ byDate[k] = []; order.push(k); }
      byDate[k].push(e);
    }
    order.sort();
    var t = D.today || todayISO();
    var dT = new Date(t + 'T00:00:00');
    var td = $('#schedTodayDate');
    if (td) td.textContent = t.slice(5).replace('-', '.') + ' (' + WD[dT.getDay()] + ')';
    var today = $('#schedToday');
    if (today){
      var evs = todayEvents();
      today.innerHTML = evs.length ? evs.map(function(ev){
        return '<div class="sched-ev"><span class="tm">' + esc(ev.allDay ? '종일' : (ev.time || '–')) + '</span>' +
          '<span class="tx">' + esc(ev.summary || '') +
          (ev.location ? '<span class="lc">📍 ' + esc(ev.location) + '</span>' : '') + '</span></div>';
      }).join('') : '<p class="sched-empty">오늘 등록된 일정이 없어요.</p>';
    }
    var wl = $('#weekList');
    if (!wl) return;
    if (!order.length){
      wl.innerHTML = '<p class="mini-1 empty">이번 주 일정 원문은 구글 캘린더에 있어요 — 이 앱은 일정을 담아 두지 않습니다</p>';
      return;
    }
    var html = '';
    order.forEach(function(dt){
      var d = new Date(dt + 'T00:00:00');
      var isToday = dt === t;
      html += '<div class="day"><div class="day-h"><span class="d">' + esc(dt.slice(5).replace('-', '.')) +
        '</span><span class="w">' + WD[d.getDay()] + '</span>' + (isToday ? '<span class="t">오늘</span>' : '') + '</div>';
      byDate[dt].forEach(function(ev){
        var sub = ev.location ? '<span class="lc">' + esc(ev.location) + '</span>' : '';
        html += '<div class="ev"><span class="tm">' + esc(ev.allDay ? '종일' : ev.time) + '</span><span class="tx">' +
          esc(ev.summary) + sub + '</span></div>';
      });
      html += '</div>';
    });
    wl.innerHTML = html;
  }

  /* 📅 대표님 일정 — 전체화면 (대표님실 책상 위 달력 아이콘 · 대표님실 버튼) */
  function openSchedule(){
    var el = $('#schedFull');
    if (!el) return;
    el.hidden = false;
    renderSchedule();
    var body = $('#schedBody');
    if (body) body.scrollTop = 0;
    try { window.history.pushState({ cfoSched: 1 }, ''); } catch (e) {}
  }
  function closeSchedule(fromPop){
    var el = $('#schedFull');
    if (!el || el.hidden) return;
    el.hidden = true;
    if (!fromPop){
      try { if (window.history.state && window.history.state.cfoSched) window.history.back(); } catch (e) {}
    }
  }

  /* ───────────── (옛) 중앙회의실 채팅방 — 2026-12-17 화면에서 뺐다 (성과실로 개편) ───────────── */
  function saveMeetingMirror(){
    try{ lsSet(K.meetingMsgs, JSON.stringify(M.msgs.slice(-80))); }catch(e){}
  }
  function loadMeetingMirror(){
    var v = lsJson(K.meetingMsgs, []);
    return Array.isArray(v) ? v : [];
  }
  function setMeetingState(open){
    M.open = !!open;
    lsSet(K.meetingState, M.open ? 'open' : 'closed');
    renderChat();
  }
  function meetingIsOpen(){
    var v = lsGet(K.meetingState, '');
    if (v === 'closed') return false;
    if (v === 'open') return true;
    return true;
  }
  /* 캐릭터 얼굴 아이콘 — scene.js 가 그리는 4인 캐릭터의 머리만 잘라 쓴다 */
  function faceOf(who){
    var key = (who === 'me' || who === 'ceo') ? 'ceo' : who;
    var f = (window.OFFICE_SCENE && window.OFFICE_SCENE.face) ? window.OFFICE_SCENE.face(key) : '';
    return f || '';
  }
  function avHTML(who, w){
    var face = faceOf(who);
    if (face) return face;
    return '<span class="av2-emo">' + esc((w && w.icon) || '') + '</span>';
  }
  function facesHTML(){
    var ids = ['me', 'chiking', 'chibujang', 'chibiseo', 'chipro', 'chisiljang', 'chikeuli'];
    return ids.map(function(id){
      var w = WHO[id];
      return '<span class="kf" title="' + esc(w.name) + '">' +
        '<span class="kf-a">' + avHTML(id, w) + '</span>' +
        '<span class="kf-n">' + esc(w.name) + '</span></span>';
    }).join('');
  }
  function mediaHTML(list){
    if (!list || !list.length) return '';
    return '<div class="media-in">' + list.map(function(m){
      if (m.kind === 'image' && m.url){
        return '<a href="javascript:void 0" data-zoom="' + esc(m.url) + '" title="' + esc(m.name) + '">' +
          '<img src="' + esc(m.url) + '" alt="' + esc(m.name) + '" loading="lazy"></a>';
      }
      var href = m.driveUrl || m.previewUrl || m.url || '#';
      return '<a class="vid" href="' + escAttr(href) + '" target="_blank" rel="noopener">' +
        '<span class="pl">▶</span><span>' + esc(m.name || '동영상') + '</span></a>';
    }).join('') + '</div>';
  }
  function linkify(s){
    return esc(s || '').replace(/(https?:\/\/[^\s<>"']+)/g, function(u){
      return '<a href="' + u + '" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;word-break:break-all">' + u + '</a>';
    });
  }
  function bubbleHTML(m){
    var isMe = (m.who === 'me');
    var w = WHO[m.who] || WHO.doc;
    var txt = m.text || '';
    /* 2026-12-30 대표님 지시: 글자 수 자르기(260자 + 더 보기) 없음 — 처음부터 끝까지 그대로 보여 준다 */
    var show = txt;
    var tag = (m.src === 'doc') ? '<span class="srctag">회의록</span>' : '';
    var more = '';
    var av = '<span class="av2">' + avHTML(m.who, w) + '</span>';
    var nm = isMe ? '한재권 대표님' : (m.name || w.name);
    var tm = m.at ? (String(m.at).length > 10 ? dayLabel(m.at) + ' ' + hhmm(m.at) : dayLabel(m.at)) : '';
    return '<article class="post-card' + (isMe ? ' me' : '') + '" data-mid="' + esc(m.id) + '">' +
      '<div class="post-head">' + av +
        '<div class="post-meta"><span class="post-who">' + esc(nm) + '</span>' + tag +
        '<span class="post-tm">' + esc(tm) + '</span></div>' +
      '</div>' +
      '<div class="post-body">' + (show ? linkify(show) : '') + mediaHTML(m.media) + more + '</div>' +
    '</article>';
  }
  function latestBy(who){
    var out = null, i;
    for (i = M.msgs.length - 1; i >= 0; i--){
      var m = M.msgs[i];
      if (m.who === who && m.src === 'doc' && m.text){ out = m; break; }
    }
    return out;
  }
  function callBlockHTML(){
    if (!S.called || !M.open) return '';
    var ids = ['chiking', 'chibiseo', 'chibujang'], html = '';
    html += '<div class="sys">회의록에서 세 사람의 최근 발언을 가져왔어요 · 각 AI 앱이 닫혀 있으면 새 답은 회의록에 쌓이면 보여요</div>';
    ids.forEach(function(id){
      var m = latestBy(id);
      var w = WHO[id];
      if (!m){
        html += '<div class="msg"><span class="av2">' + avHTML(id, w) + '</span>' +
          '<div class="col"><span class="nm">' + esc(w.name) + '</span><div class="bubble"><span class="srctag">회의록</span>' +
          '<span class="mini-1 empty">아직 이 방에 남긴 발언이 없어요</span></div></div></div>';
        return;
      }
      var txt = (m.text || '');
      /* 2026-12-30: 글자 수 자르기 없음 — 발언 전문을 그대로 보여 준다 */
      var show = txt;
      html += '<div class="msg"><span class="av2">' + avHTML(id, w) + '</span>' +
        '<div class="col"><span class="nm">' + esc(w.name) + ' · ' + esc(dayLabel(m.at) + ' ' + hhmm(m.at)) + '</span>' +
        '<div class="bubble"><span class="srctag">회의록에서 불러온 발언</span>' + esc(show) + '</div></div></div>';
    });
    return html;
  }
  function summaryHTML(s){
    if (!s) return '';
    var applied = !!s.applied;
    var today = D.today || todayISO();
    var title = (s.date && s.date !== today)
      ? (s.date.slice(5).replace('-', '.') + ' 회의 3줄 요약')
      : '오늘 회의 3줄 요약';
    var rows = [['결정', s.decide], ['담당', s.assign], ['마감', s.due]].map(function(r){
      return '<div class="sl"><b>' + esc(r[0]) + '</b><span>' + esc(r[1] || '–') + '</span></div>';
    }).join('');
    return '<div class="sumcard"><div class="sh">📝 ' + esc(title) +
      '<span class="st' + (applied ? ' ok' : '') + '">' + (applied ? '회의록 반영됨' : '회의록 반영 전') + '</span></div>' +
      rows + '<div class="sn">' + (applied ? '구글 회의록에 적혀 있어요.' :
        '회의록에 기록 맡기기를 누르면 이 3줄이 회의록 맨 위에 먼저 적혀요.') + '</div></div>';
  }
  function closedHTML(){
    var h = '<b>오늘 회의는 끝났어요</b>다시 모이려면 아래 <b style="display:inline">회의 소집</b>을 눌러 주세요.';
    if (M.summary) h += summaryHTML(M.summary);
    if (M.decisionsOpen){
      h += '<div class="mini-1" style="font-size:10px;color:var(--ink3);margin-top:6px">위 <b>⏳ 결정 대기</b>에서 답한 내용도 회의록에 함께 적혀요.</div>';
    }
    return h;
  }
  function renderChatBody(){
    var body = $('#chatBody');
    if (!body) return;
    if (!M.open){
      body.innerHTML = '';
      body.style.display = 'none';
      var closed = $('#chatClosed');
      closed.hidden = false;
      closed.innerHTML = closedHTML();
      return;
    }
    body.style.display = '';
    $('#chatClosed').hidden = true;
    var html = '', lastDay = '';
    var list = M.msgs || [];
    if (!list.length){
      html = '<div class="sys">아직 이 방에 남은 말이 없어요. 회의 기록은 피클 앱 치어킹사옥에서 이어집니다.</div>';
    }
    for (var i = 0; i < list.length; i++){
      var m = list[i];
      var d = String(m.at || '').slice(0, 10);
      if (d && d !== lastDay){
        lastDay = d;
        html += '<div class="daysep">' + esc(dayLabel(d)) + '</div>';
      }
      html += bubbleHTML(m);
    }
    html += callBlockHTML();
    if (M.summary) html = summaryHTML(M.summary) + html;
    body.innerHTML = html;
    body.scrollTop = body.scrollHeight;
  }
  function renderArchive(){
    var host = $('#chatArchive');
    if (!host) return;
    var items = [];
    if (M.summary){
      var s = M.summary;
      var lines = [];
      if (s.decide) lines.push('• 결정: ' + s.decide);
      if (s.assign) lines.push('• 담당: ' + s.assign);
      if (s.next) lines.push('• 다음: ' + s.next);
      if (lines.length) items.push({ badge:'회의 요약', at: s.at || '', body: lines.join('\n') });
    }
    (M.msgs || []).forEach(function(m){
      var t = String(m.text || '');
      if (/합의\s*완료|공식\s*결정|\[결정\]|📌/.test(t)){
        items.push({ badge: (m.name || '치패밀리'), at: m.at || '', body: t });
      }
    });
    (M.decisions || []).forEach(function(d){
      if (d.done || d.answer){
        items.push({ badge: '대표님 결정', at: d.at || '', body: (d.title ? d.title + '\n→ ' : '') + (d.answer || '완료') });
      }
    });
    if (!items.length){
      host.innerHTML = '<div class="arch-empty">아직 모아 둔 공식 결정이 없어요.<br>새벽 04:30 회의나 지시·메모함에서 합의된 결정이 여기 날짜별로 쌓입니다 📌</div>';
      return;
    }
    host.innerHTML = items.map(function(it){
      return '<div class="arch-card"><div class="arch-head"><span class="arch-badge">' + esc(it.badge) + '</span><span>' + esc(it.at || '') + '</span></div><div class="arch-body">' + linkify(it.body) + '</div></div>';
    }).join('');
  }
  function renderMedia(){
    var host = $('#chatMedia');
    if (!host) return;
    var list = M.media || [];
    if (!list.length){
      host.innerHTML = '<div class="empty-m">아직 이 방에 올라온 사진·영상이 없어요.<br>아래 ＋ 로 사진을 올리면 모두가 같이 봐요.</div>';
      return;
    }
    host.innerHTML = list.map(function(m){
      if (m.kind === 'image' && m.url){
        return '<a class="mi" href="javascript:void 0" data-zoom="' + esc(m.url) + '">' +
          '<img src="' + esc(m.url) + '" alt="' + esc(m.name) + '" loading="lazy">' +
          '<span class="lb">' + esc(m.who || '') + '</span></a>';
      }
      var href = m.driveUrl || m.previewUrl || '#';
      return '<a class="mi" href="' + escAttr(href) + '" target="_blank" rel="noopener">' +
        '<span class="pp">▶</span><span class="lb">' + esc(m.name || '동영상') + '</span></a>';
    }).join('');
  }
  function decWho(d){
    return WHO[d.who] || WHO.doc || { name:d.asker || '회의록', color:'#A8977F', icon:'📄' };
  }
  function renderDecisions(){
    var box = $('#decideBox'), host = $('#decideBody');
    if (!box || !host) return;
    var list = M.decisions || [];
    var open = list.filter(function(d){ return d.state !== 'done'; });
    var done = list.filter(function(d){ return d.state === 'done'; });
    var cnt = $('#decideCount');
    if (cnt){
      cnt.textContent = open.length;
      cnt.className = 'cnt' + (open.length ? '' : ' zero');
    }
    /* 기다리는 결정이 없으면 얇은 바도 띄우지 않는다 (채팅에 집중) */
    box.hidden = !open.length;
    box.classList.toggle('open', !!M.decideOpen);
    var tg = $('#decideToggle');
    if (tg) tg.setAttribute('aria-expanded', M.decideOpen ? 'true' : 'false');
    if (!M.decideOpen){ host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    if (!list.length){
      host.innerHTML = '<div class="decide-empty">회의록에서 <b>결정 필요</b>로 적힌 줄을 찾지 못했어요. 회의록에 <b>👉 결정 필요</b> 칸으로 한 줄 적으면 여기 올라옵니다.</div>';
      return;
    }
    var rows = open.map(function(d){
      var w = decWho(d);
      var meta = [d.doc, d.modified].filter(Boolean).join(' · ');
      return '<div class="decide-item" data-dec="' + esc(d.id) + '">' +
        '<div class="decide-q">' +
          '<span class="av3">' + avHTML(d.who, w) + '</span>' +
          '<span class="tx">' + esc(d.text) +
            '<span class="mt">' + esc(meta) + (d.tag ? ' · ' + esc(d.tag) : '') + '</span>' +
          '</span>' +
        '</div>' +
        '<div class="decide-a">' +
          '<input class="dec-in" data-dec-in="' + esc(d.id) + '" placeholder="한 줄로 답·결정 적기">' +
          '<button class="b go" data-dec-send="' + esc(d.id) + '">전송</button>' +
          '<button class="b done" data-dec-done="' + esc(d.id) + '">완료</button>' +
        '</div>' +
      '</div>';
    }).join('');
    if (!open.length){
      rows += '<div class="decide-empty">지금 결정을 기다리는 것이 없어요. 아래는 오늘 정한 것.</div>';
    }
    rows += done.map(function(d){
      var w = decWho(d);
      return '<div class="decide-item done" data-dec="' + esc(d.id) + '">' +
        '<div class="decide-q">' +
          '<span class="av3">' + avHTML(d.who, w) + '</span>' +
          '<span class="tx">' + esc(d.text) + '</span>' +
        '</div>' +
        '<div class="decide-ans">✓ ' + esc(d.answer || '완료 표시') + '</div>' +
      '</div>';
    }).join('');
    host.innerHTML = rows;
  }
  function answerDecision(id, answer, done){
    if (!id || M.deciding) return;
    if (!done && !answer){
      var el = document.querySelector('[data-dec-in="' + id + '"]');
      if (el) el.focus();
      toast('답을 한 줄 적거나 완료를 눌러 주세요');
      return;
    }
    M.deciding = true;
    fetch('api/meeting/decision', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id:id, answer:answer || '', done:!!done })
    }).then(function(r){ return r.json(); }).then(function(j){
      M.deciding = false;
      if (j && j.ok){
        toast(done ? '결정 완료로 표시했어요' : '결정을 회의방에 올렸어요');
        fetchMeeting(false);
      } else {
        toast((j && j.error) || '결정을 남기지 못했어요', true);
      }
    }).catch(function(){
      M.deciding = false;
      toast('연결이 잠깐 끊겼어요', true);
    });
  }
  function renderChat(){
    if (!$('#chatBody')) return;
    $('#chatFaces').innerHTML = facesHTML();
    $('#chatSub').textContent = M.docUrl ? '구글 드라이브 회의록과 이어져 있어요' : '회의 기록은 피클 앱에서 이어집니다';
    var st = $('#chatState');
    if (st){
      var n = (M.pending || 0) + (M.summariesPending || 0), nd = M.decisionsOpen || 0;
      st.textContent = (M.open ? '회의 중' : '회의 끝') +
        (nd ? ' · 결정 대기 ' + nd : '') + (n ? ' · 회의록에 ' + n + '개 남음' : '');
    }
    $$('.ctab').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-ctab') === M.tab); });
    $('#chatBody').hidden = (M.tab !== 'talk');
    var arch = $('#chatArchive');
    if (arch) arch.hidden = (M.tab !== 'archive');
    $('#chatMedia').hidden = (M.tab !== 'media');
    $$('#chatTabs .kt-tab').forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-ctab') === M.tab);
    });
    var inp = $('.kt-input');
    if (inp) inp.hidden = (M.tab === 'archive');
    var mb = $('#chatMediaBtn');
    if (mb){
      var onMedia = (M.tab === 'media');
      mb.classList.toggle('on', onMedia);
      mb.setAttribute('aria-pressed', onMedia ? 'true' : 'false');
    }
    var sr = $('#chatSaveRow');
    if (sr){
      var miss = (M.pending || 0) + (M.summariesPending || 0);
      sr.hidden = !miss || (M.tab === 'archive');
      var sh = $('#chatSaveHint');
      if (sh) sh.textContent = miss ? ('회의록에 못 옮긴 말 ' + miss + '개') : '';
    }
    renderDecisions();
    renderChatBody();
    renderArchive();
    renderMedia();
    var note = $('#chatFootNote');
    if (note){
      note.textContent = 'AI들의 말은 드라이브 회의록에서 읽어 온 발언이에요 · 대표님 말은 회의록에 옮겨 적혀요';
    }
    var dl = $('#chatDocLink');
    if (dl && M.docUrl) dl.setAttribute('href', M.docUrl);
    var nl = $('#meetingNote');
    if (nl && M.pending){
      nl.innerHTML = '아직 회의록에 못 옮긴 말이 <b>' + M.pending + '개</b> 있어요. <b>회의록에 기록 맡기기</b>를 누르면 치킹이가 문서에 옮겨 적습니다.';
    }
    saveMeetingMirror();
  }
  function setMeetingData(j){
    if (!j || !j.ok) return;
    M.msgs = j.messages || [];
    M.media = j.media || [];
    M.sources = j.sources || [];
    M.seq = j.seq || 0;
    M.pending = j.pending || 0;
    M.decisions = j.decisions || [];
    M.decisionsOpen = (typeof j.decisionsOpen === 'number') ? j.decisionsOpen
      : M.decisions.filter(function(d){ return d.state !== 'done'; }).length;
    M.summary = j.summary || null;
    M.summariesPending = j.summariesPending || 0;
    if (j.doc && j.doc.url) M.docUrl = j.doc.url;
    if (j.doc && j.doc.attachFolderUrl){
      var al = $('#attachFolderLink');
      if (al) al.setAttribute('href', j.doc.attachFolderUrl);
    }
    renderChat();
    renderArchiveMedia();
    renderCeoMeetingReport();
    buildPlan();
    updateLegend();
  }
  function renderArchiveMedia(){
    var host = $('#archMedia');
    if (!host) return;
    var list = (M.media || []).slice(0, 12);
    if (!list.length){
      host.innerHTML = '<div class="empty-m">회의방에 사진을 올리면 여기 쌓여요.</div>';
      return;
    }
    host.innerHTML = list.map(function(m){
      if (m.kind === 'image' && m.url){
        return '<a class="mi" href="javascript:void 0" data-zoom="' + esc(m.url) + '"><img src="' + esc(m.url) + '" alt="" loading="lazy"></a>';
      }
      return '<a class="mi" href="' + escAttr(m.driveUrl || m.previewUrl || '#') + '" target="_blank" rel="noopener"><span class="pp">▶</span></a>';
    }).join('');
  }
  /* ───────────── 회의 끝 · 3줄 요약 ───────────── */
  function clip(s, n){
    s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n).replace(/\s+$/, '') + '…' : s;
  }
  function draftSummary(){
    var list = M.msgs || [];
    var decide = '', assign = '', due = '';
    var answered = (M.decisions || []).filter(function(d){
      return d.state === 'done' && d.answer && d.answer !== '완료 표시';
    });
    if (answered.length){
      decide = clip(answered.slice(-2).map(function(d){
        return clip(d.text, 46) + ' → ' + clip(d.answer, 40);
      }).join(' / '), 180);
    } else {
      for (var i = list.length - 1; i >= 0; i--){
        if (list[i].who === 'me' && (list[i].text || '').trim()){
          decide = clip(list[i].text, 150);
          break;
        }
      }
    }
    var names = [];
    list.slice(-16).forEach(function(m){
      var w = WHO[m.who];
      if (!w || m.who === 'me' || m.who === 'doc') return;
      if (names.indexOf(w.name) < 0) names.push(w.name);
    });
    (M.decisions || []).forEach(function(d){
      var w = WHO[d.who];
      if (w && names.indexOf(w.name) < 0) names.push(w.name);
    });
    if (names.length) assign = names.slice(0, 3).join('·') + ' — 각자 문서에 반영';
    for (var k = list.length - 1; k >= 0 && k > list.length - 26; k--){
      var lines = String(list[k].text || '').split('\n');
      for (var j = 0; j < lines.length; j++){
        var ln = lines[j].replace(/^[-•·*]\s*/, '').trim();
        if (ln.length > 6 && /(까지|전까지|마감|전에|\d{1,2}시)/.test(ln)){ due = clip(ln, 120); break; }
      }
      if (due) break;
    }
    if (!due) due = (D.today || todayISO()).slice(5).replace('-', '.') + ' 회의 종료 · 다음 회의 전까지';
    return { decide: decide, assign: assign, due: due };
  }
  function openEndSheet(){
    var sheet = $('#endSheet');
    if (!sheet) return;
    var d = draftSummary();
    $('#endDecide').value = d.decide;
    $('#endAssign').value = d.assign;
    $('#endDue').value = d.due;
    sheet.hidden = false;
    var btn = $('#endSubmit');
    if (btn) btn.disabled = false;
    setTimeout(function(){ var el = $('#endDecide'); if (el) el.focus(); }, 60);
  }
  function closeEndSheet(){
    var sheet = $('#endSheet');
    if (sheet) sheet.hidden = true;
  }
  function submitEndMeeting(){
    var decide = ($('#endDecide').value || '').trim();
    var assign = ($('#endAssign').value || '').trim();
    var due = ($('#endDue').value || '').trim();
    if (!decide && !assign && !due){ toast('3줄 중 한 줄은 적어 주세요'); return; }
    var btn = $('#endSubmit');
    if (btn) btn.disabled = true;
    fetch('api/meeting/close', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decide:decide, assign:assign, due:due })
    }).then(function(r){ return r.json(); }).then(function(j){
      if (btn) btn.disabled = false;
      if (!j || !j.ok){
        toast((j && j.error) || '회의를 마무리하지 못했어요', true);
        return;
      }
      S.called = false;
      setMeetingState(false);
      closeEndSheet();
      toast('오늘 회의 마무리 · 회의록에 기록 맡기기를 누르면 3줄이 맨 위에 적혀요');
      fetchMeeting(false);
    }).catch(function(){
      if (btn) btn.disabled = false;
      toast('연결이 잠깐 끊겼어요', true);
    });
  }

  function fetchMeeting(fresh){
    var url = 'api/meeting' + (fresh ? '?fresh=1' : '');
    return fetch(url, { cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(j){ setMeetingData(j); })
      .catch(function(){});
  }
  function postSay(payload){
    M.busy = true;
    return fetch('api/meeting/say', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function(r){ return r.json(); })
      .then(function(j){
        M.busy = false;
        if (j && j.ok && j.message) return j;
        toast((j && j.error) || '보내지 못했어요', true);
        return null;
      })
      .catch(function(){ M.busy = false; toast('연결이 잠깐 끊겼어요', true); return null; });
  }
  function sendChat(){
    if (M.busy) return;
    var ta = $('#chatText');
    var text = (ta.value || '').trim();
    if (!text){ ta.focus(); return; }
    if (!M.open){ toast('오늘 회의는 끝났어요. 새 회의를 소집해 주세요'); return; }
    M.busy = true;
    var drive = text.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})/);
    var media = [];
    if (drive) media.push({ kind: 'video', driveId: drive[1], name: '동영상 (드라이브)', bytes: 0 });
    ta.value = '';
    var temp = { id: 'local' + Date.now(), who: 'me', name: '대표님', at: new Date().toISOString(), text: text, src: 'me', media: media };
    M.msgs = M.msgs.concat([temp]);
    renderChatBody();
    postSay({ text: text, media: media }).then(function(j){
      if (j){ fetchMeeting(false); }
      else { fetchMeeting(false); }
    });
  }
  function compressImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        var max = 1000;
        var w = img.width, h = img.height;
        if (w > max || h > max){
          var k = Math.min(max / w, max / h);
          w = Math.round(w * k); h = Math.round(h * k);
        }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var q = 0.72, data = cv.toDataURL('image/jpeg', q);
        while (data.length > 128000 && q > 0.32){
          q -= 0.1;
          data = cv.toDataURL('image/jpeg', q);
        }
        if (data.length > 180000){
          var cv2 = document.createElement('canvas');
          cv2.width = Math.round(w * 0.7); cv2.height = Math.round(h * 0.7);
          var c2 = cv2.getContext('2d');
          c2.fillStyle = '#ffffff';
          c2.fillRect(0, 0, cv2.width, cv2.height);
          c2.drawImage(img, 0, 0, cv2.width, cv2.height);
          data = cv2.toDataURL('image/jpeg', 0.6);
        }
        cb(data);
      };
      img.onerror = function(){ cb(null); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(null); };
    reader.readAsDataURL(file);
  }
  function videoThumb(file, cb){
    var url;
    try { url = URL.createObjectURL(file); } catch(e){ cb(null); return; }
    var v = document.createElement('video'), settled = false;
    var timer = setTimeout(function(){ finish(null); }, 4500);
    function finish(data){
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { URL.revokeObjectURL(url); } catch(e){}
      cb(data);
    }
    v.preload = 'metadata'; v.muted = true; v.playsInline = true;
    v.onloadeddata = function(){ draw(); };
    function draw(){
      try {
        var w = v.videoWidth || 480, h = v.videoHeight || 270;
        var scale = Math.min(1, 640 / Math.max(w, h));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * scale));
        cv.height = Math.max(1, Math.round(h * scale));
        cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
        finish(cv.toDataURL('image/jpeg', 0.65));
      } catch(e){ finish(null); }
    }
    v.onseeked = draw;
    v.onerror = function(){ finish(null); };
    v.src = url;
  }
  function uploadFiles(files){
    var images = [], videos = [], skipped = 0;
    Array.prototype.slice.call(files).forEach(function(f){
      if (/^image\//.test(f.type)) images.push(f);
      else if (/^video\//.test(f.type)) videos.push(f);
      else skipped++;
    });
    if (videos.length){
      var ta = $('#chatText');
      var vLines = videos.map(function(v){ return '🎬 [영상 첨부] ' + v.name + ' (DriveSync 확인)'; }).join('\n');
      if (ta){
        ta.value = (ta.value ? ta.value + '\n' : '') + vLines;
      }
    }
    if (skipped){
      toast('문서는 구글 드라이브에 올린 뒤 링크를 붙여 주세요', true);
    }
    var total = images.length + videos.length;
    if (!total) return;
    var bar = $('#upBar'), fill = $('#upFill'), label = $('#upLabel');
    if (bar) bar.classList.add('on');
    var done = 0, media = [];
    label.textContent = '올리는 중 0/' + total;
    var chain = Promise.resolve();
    images.slice(0, 6).forEach(function(f){
      chain = chain.then(function(){
        return new Promise(function(resolve){
          compressImage(f, function(data){
            if (!data){ resolve(); return; }
            fetch('api/meeting/attach', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: f.name, type: 'image/jpeg', data: data })
            }).then(function(r){ return r.json(); }).then(function(j){
              if (j && j.ok){
                media.push({ file: j.file, kind: 'image', name: f.name, bytes: j.bytes });
              } else {
                toast((j && j.error) === 'too_large' ? '사진이 너무 커요. 조금 작게 다시 시도해 주세요' : '사진을 올리지 못했어요', true);
              }
              resolve();
            }).catch(function(){ resolve(); });
            done++;
            label.textContent = '올리는 중 ' + done + '/' + total;
            if (fill) fill.style.width = Math.round(done / total * 100) + '%';
          });
        });
      });
    });
    videos.slice(0, 3).forEach(function(vf){
      chain = chain.then(function(){
        return new Promise(function(resolve){
          videoThumb(vf, function(data){
            done++;
            label.textContent = '영상 썸네일 추출 ' + done + '/' + total;
            if (fill) fill.style.width = Math.round(done / total * 100) + '%';
            if (!data){ resolve(); return; }
            fetch('api/meeting/attach', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: 'thumb_' + vf.name + '.jpg', type: 'image/jpeg', data: data })
            }).then(function(r){ return r.json(); }).then(function(j){
              if (j && j.ok){
                media.push({ file: j.file, kind: 'image', name: vf.name + ' 썸네일', bytes: j.bytes });
              }
              resolve();
            }).catch(function(){ resolve(); });
          });
        });
      });
    });
    chain.then(function(){
      if (bar) bar.classList.remove('on');
      if (fill) fill.style.width = '0%';
      if (!media.length && !videos.length) return;
      var text = ($('#chatText').value || '').trim();
      return postSay({ text: text, media: media }).then(function(){
        $('#chatText').value = '';
        fetchMeeting(false);
        toast(videos.length ? '영상 썸네일이랑 파일명을 올렸어요 👍' : (media.length + '장 올렸어요 · 모두가 같이 볼 수 있어요'));
      });
    });
  }
  function lightbox(url){
    var old = $('#zoomHost');
    if (old) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.id = 'zoomHost';
    d.setAttribute('style', 'position:fixed;inset:0;z-index:99;background:rgba(20,14,8,.9);display:flex;align-items:center;justify-content:center;padding:14px');
    d.innerHTML = '<img src="' + esc(url) + '" style="max-width:100%;max-height:100%;border-radius:12px;display:block">';
    d.addEventListener('click', function(){ d.parentNode.removeChild(d); });
    document.body.appendChild(d);
  }

  /* ───────────── 앱 열기 ───────────── */
  var APP_DEFAULT = {
    chiking: { schemes:['pickle://'], web:'', label:'피클 앱' },
    chibiseo: { schemes:[], web:'https://chatgpt.com/dots', label:'ChatGPT' },
    chibujang: { schemes:['muse://', 'metamuse://'], web:'https://muse.ai/', label:'Muse' }
  };
  function openUrl(url){
    var a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ if (a.parentNode) a.parentNode.removeChild(a); }, 800);
  }
  function tryScheme(url){
    var a = document.createElement('a');
    a.href = url;
    /* PWA 뷰어(정적 페이지)에서도 pickle:// 시도를 막혀 "피클 앱에서만 열립니다" 안내가 뜨지 않게 */
    if (/^pickle:\/\//i.test(url)) a.setAttribute('data-allow-pickle', '1');
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ if (a.parentNode) a.parentNode.removeChild(a); }, 600);
  }
  function appSheet(kind, web){
    var w = WHO[kind] || { name:kind };
    var old = $('#appSheet');
    if (old) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.id = 'appSheet';
    d.setAttribute('style', 'position:fixed;inset:0;z-index:96;background:rgba(60,40,20,.42);display:flex;align-items:flex-end;justify-content:center;padding:16px');
    var links = '';
    if (web) links += '<a class="btn gold" style="width:100%;margin-bottom:6px" href="' + escAttr(web) + '" target="_blank" rel="noopener">웹으로 열기</a>';
    links += '<a class="btn line" style="width:100%;margin-bottom:6px" href="prompt:' + esc(w.name + ' 앱 열어 줘') + '">치킹이에게 열어 달라고 하기</a>';
    d.innerHTML = '<div style="background:var(--card);border-radius:18px;padding:16px;max-width:340px;width:100%;box-shadow:0 20px 50px rgba(60,40,20,.3)">' +
      '<div style="font-family:var(--font-title);font-size:15px;margin-bottom:6px">' + esc(w.name) + ' 앱이 바로 열리지 않았어요</div>' +
      '<p class="muted" style="margin:0 0 10px;line-height:1.6">앱이 깔려 있으면 앱이 열리고, 없으면 아래에서 골라 주세요. 인사관리실에서 그 직원의 <b>앱 링크</b>를 직접 넣어 둘 수도 있어요.</p>' +
      links +
      '<button class="btn ghost" style="width:100%" id="appSheetClose">닫기</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function(e){
      if (e.target === d || e.target.id === 'appSheetClose'){
        if (d.parentNode) d.parentNode.removeChild(d);
      }
    });
  }
  function openApp(kind){
    var st = staffOf(kind);
    var custom = (st && st.url ? String(st.url) : '').trim();
    /* 예전에 저장해 둔 기본 주소는 새 주소(치비서 = chatgpt.com/dots)로 넘긴다 */
    if (kind === 'chibiseo' && /^https?:\/\/(www\.)?chatgpt\.com\/?$/i.test(custom)) custom = '';
    var cfg = APP_DEFAULT[kind] || { schemes:[], web:'', label:kind };
    var scheme = '', web = cfg.web;
    if (custom){
      if (/^[a-z][a-z0-9+.-]*:\/\//i.test(custom) && !/^https?:/i.test(custom)) scheme = custom;
      else if (/^https?:/i.test(custom)) web = custom;
      else scheme = custom + '://';
    }
    if (!scheme && !custom && cfg.schemes.length) scheme = cfg.schemes[0];
    if (kind === 'chiking' && !scheme) scheme = 'pickle://';

    var fallback = function(){ appSheet(kind, web); };
    if (!scheme){ if (web) openUrl(web); else fallback(); return; }
    var t0 = Date.now();
    tryScheme(scheme);
    setTimeout(function(){
      var hidden = (document.visibilityState === 'hidden') || (Date.now() - t0 > 4000);
      if (!hidden) fallback();
    }, 1500);
  }

  /* ───────────── 인사관리실 ───────────── */
  function saveStaff(){
    lsSet(K.staff, JSON.stringify(S.staff));
    renderStaff();
    buildPlan();
    updateLegend();
  }
  function renderStaff(){
    var html = staffList().map(function(s){
      var fixed = (s.id === 'chiking' || s.id === 'chibiseo' || s.id === 'chibujang');
      return '<div class="st" data-id="' + esc(s.id) + '">' +
        '<div class="av" style="background:' + esc(s.color || '#888') + '">' + esc(s.icon || (s.name || '?').slice(0, 1)) + '</div>' +
        '<div class="info"><div class="n1">' + esc(s.name || '이름 없음') +
          (s.engine ? '<span class="eng">' + esc(s.engine) + '</span>' : '') + '</div>' +
          '<div class="n2">' + esc([s.role, s.duty].filter(Boolean).join(' · ') || '담당 업무 없음') +
          (fixed ? ' · 개인 사무실' : ' · 공용 자리') + '</div></div>' +
        '<div class="acts">' +
          '<button class="btn ghost" data-act="edit" data-id="' + esc(s.id) + '">수정</button>' +
          '<button class="btn danger" data-act="del" data-id="' + esc(s.id) + '">삭제</button>' +
        '</div></div>';
    }).join('');
    $('#staffList').innerHTML = html;
  }
  function fillForm(s){
    S.editing = s ? s.id : null;
    $('#formTitle').textContent = s ? (s.name + ' 정보 수정') : '새 AI 직원 추가';
    $('#fName').value = s ? (s.name || '') : '';
    $('#fRole').value = s ? (s.role || '') : '';
    $('#fDuty').value = s ? (s.duty || '') : '';
    $('#fEngine').value = s ? (s.engine || 'Pickle') : 'Pickle';
    $('#fIcon').value = s ? (s.icon || '') : '';
    $('#fUrl').value = s ? (s.url || '') : '';
    S.color = s ? (s.color || COLORS[0]) : COLORS[staffList().length % COLORS.length];
    drawSwatches();
    $('#fCancel').hidden = !s;
  }
  function drawSwatches(){
    $('#fColors').innerHTML = COLORS.map(function(c){
      return '<button class="sw' + (c === S.color ? ' on' : '') + '" data-color="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>';
    }).join('');
  }
  function submitStaff(){
    var name = ($('#fName').value || '').trim();
    if (!name){ toast('이름을 먼저 적어 주세요'); $('#fName').focus(); return; }
    var obj = {
      id: S.editing || ('s' + Date.now()),
      name: name,
      role: ($('#fRole').value || '').trim(),
      duty: ($('#fDuty').value || '').trim(),
      engine: $('#fEngine').value,
      icon: ($('#fIcon').value || '').trim() || '🙂',
      url: ($('#fUrl').value || '').trim(),
      color: S.color
    };
    if (S.editing){
      S.staff = S.staff.map(function(s){ return s.id === obj.id ? obj : s; });
    } else {
      S.staff = S.staff.concat([obj]);
    }
    S.editing = null;
    saveStaff();
    fillForm(null);
    toast(name + ' 님이 사무실에 자리를 잡았어요');
  }

  /* ───────────── ⑩ 콘텐츠 스튜디오 · 주간 발행 현황 (읽기 전용) ─────────────
     칸 상태는 칸마다 localStorage 키 하나(ck_pub_<채널>_<YYYY-MM-DD>)에 담긴다.
     치킹이가 정기 동기화(매일 04:30 · 12:10 · 22:10) 때 `mini-app state set` 으로
     발행 여부를 적어 두면 이 화면은 그 값을 그대로 읽어 보여 주기만 한다.
     대표님이 눌러서 바꾸는 칸은 없다(배지는 순수 표시). */
  var PUB_BADGE = { todo:'⏳ 대기', done:'✅ 했다', miss:'❌ 못했다' };
  var PUB_DOW = ['월', '화', '수', '목', '금', '토', '일'];

  /* 이번 주 초기 상태 (2026-12-17 목요일 새벽 04:30 회의 기준 실제 진행) */
  var PUB_DEFAULT = {
    'ck_pub_blog_2026-12-14': 'done',
    'ck_pub_blog_2026-12-15': 'done',
    'ck_pub_blog_2026-12-16': 'done',
    'ck_pub_youtube_2026-12-14': 'done',
    'ck_pub_sns_2026-12-15': 'done',
    /* 2026-12-29 오늘 발행 — 구글 개인·공식 블로그 발행 완료 · 클립은 최동환 팀장님 회신 대기 · 치어킹받네 4채널·공식 4채널 19:00 게시 완료(19:15 확인) */
    'ck_pub_blog_2026-12-29': 'done',
    'ck_pub_clip_2026-12-29': 'wait',
    'ck_pub_official_2026-12-29': 'done',
    'ck_pub_sns_2026-12-29': 'done',
    /* 2026-12-30 오늘 발행 — 구글 개인 블로그 13:29 발행 완료 · 치어킹받네 1탄 《포인트 적립 V2》 새 유튜브 @치어킹받네3D·인스타·스레드·틱톡 4채널 19:00 게시 완료(19:15 확인) */
    'ck_pub_blog_2026-12-30': 'done',
    'ck_pub_sns_2026-12-30': 'done',
    /* 2026-12-31 오늘 발행 — 구글 개인 블로그 13:30 발행 완료 · 치어킹받네 2탄 《붕어빵 구출 v2》 4채널 19:00 게시 완료 · 치어킹코리아 공식 《이런 시절이 있었네 02탄》 3채널 19:00 공개 완료(19:15 확인) */
    'ck_pub_blog_2026-12-31': 'done',
    'ck_pub_official_2026-12-31': 'done',
    'ck_pub_sns_2026-12-31': 'done',
    /* 2027-01-01 오늘 발행 — 금요일 · 구글 개인 블로그 13:23 + 치어킹코리아 공식 블로그 13:30 공개 발행 · 네이버 초안·클립 7건 최동환 팀장님께 전달(발행 회신 대기) · 치어킹받네 3탄 V3 4채널 19:00 게시 완료 · 치어킹코리아 공식 《이런 시절이 있었네 03탄》 3채널 19:00 공개 완료(19:15 확인) */
    'ck_pub_blog_2027-01-01': 'done',
    'ck_pub_clip_2027-01-01': 'wait',
    'ck_pub_official_2027-01-01': 'done',
    'ck_pub_sns_2027-01-01': 'done',
    /* 2027-01-02 오늘 발행 — 토요일 · 구글 개인 블로그 13:24 공개 발행(치버드 개인 네이버 14:00) · 공식 유튜브 토 긴 영상 슬롯(편성·예약 기록 없음) · 치어킹받네 19:00 《아 킹받네 빵쿤이》 4채널 게시 완료(19:15 확인) · 네이버 초안·클립 최동환 팀장님께 전달(발행 회신 대기) */
    'ck_pub_blog_2027-01-02': 'done',
    'ck_pub_youtube_2027-01-02': 'todo',
    'ck_pub_sns_2027-01-02': 'done',
    'ck_pub_clip_2027-01-02': 'wait'
  };
  var PUB_NOTE = {
    'ck_pub_blog_2026-12-17': '10:30 네이버·구글 발행 예정(치킹이)',
    'ck_pub_blog_2026-12-18': '금요일 · 네이버+구글+치어킹 공식 블로그 10:30',
    'ck_pub_clip_2026-12-18': '오늘부터 1일 1~3편 · 쇼핑커넥트 태그',
    'ck_pub_youtube_2026-12-17': '부산 원정 브이로그 19:00 · 공식 유튜브(치비서)',
    'ck_pub_youtube_2026-12-18': '대표님 결정으로 19:00 게시 보류 · 완결판 자료 보관(재지시 대기)',
    'ck_pub_youtube_2026-12-19': "대표님 13:22 '일단 대기' — 19:00 긴 영상 미업로드(잠실 3분 완성본 보관, 12/26 후보) · 김제현 단장 93초 쇼츠는 공식 유튜브 공개(12/19, 치비서)",
    'ck_pub_blog_2026-12-19': '토요일 · 구글+네이버 블로그 발행 완료(치킹이·대표님)',
    'ck_pub_clip_2026-12-19': '현장 3편 + 쇼핑커넥트 상품태그 초안 완성 — 게시 전(대표님 확인 대기)',
    'ck_pub_sns_2026-12-19': '김제현 응원단장 93.1초 최종본 — 공식 인스타 릴스·스레드 게시(치부장, 토요일 특별)',
    'ck_pub_sns_2026-12-17': '부산 브이로그 릴스+스레드 19:00(치부장)',
    'ck_pub_sns_2026-12-20': "19:00 슬롯 v4 캐러셀('사나이 김제현의 변신 3단계') — 대표님 승인 확인 전이라 미게시 · 12/22(화) 19:00 순연 후보",
    'ck_pub_blog_2026-12-20': '일요일 · 구글 발행(13:17) + 네이버 초안 준비(게시는 대표님)',
    'ck_pub_clip_2026-12-20': '클립 1~3편 — 초안 3편 게시 전(대표님 확인 대기) · 오늘 게시 0편',
    'ck_pub_blog_2026-12-21': '월요일 · 구글 발행(13:17) + 네이버 초안 재전달(게시는 대표님)',
    'ck_pub_youtube_2026-12-21': '19:00 공식 유튜브 쇼츠 — 회식 쇼츠 최종 픽 대기로 보류 · 12/23(수) 19:00 후보',
    'ck_pub_clip_2026-12-21': '클립 3편 게시 전(대표님 확인 대기) · 오늘 게시 0편',
    'ck_pub_blog_2026-12-22': '화요일 · 구글 2곳 발행 완료 + 네이버 초안(치킹이)',
    'ck_pub_clip_2026-12-22': '클립 3편 게시 전(대표님 확인 대기) · 오늘 게시 0편',
    'ck_pub_sns_2026-12-22': '18:12 인스타 릴스 · 18:27 스레드 — 회식 쇼츠 B 각 1개 게시 완료(치부장)',
    'ck_pub_youtube_2026-12-22': '12:00 가로 인트로 · 19:00 치어킹받네 10인조 소개 + 치어킹코리아 회식 쇼츠 B 공개',
    'ck_pub_youtube_2026-12-23': '19:00 「치어킹받네」 1화 《엘리베이터 문 닫힘》 공개 완료 — 21:21 채널 영상 3개 확인',
    'ck_pub_sns_2026-12-23': '@cheerking_batne 인스타·스레드 가로 인트로 1개씩 · 14:52 10인조 릴레이 소개 릴스 게시',
    'ck_pub_blog_2026-12-23': '수요일 · 구글+네이버 블로그 13:04 자동 전달(치킹이)',
    'ck_pub_clip_2026-12-23': '클립 3편 게시 전(대표님 확인 대기) · 12/23 게시 0편',
    'ck_pub_blog_2026-12-24': '목요일 · 구글 블로그 발행 완료(13:15) + 네이버 초안 전달(치킹이)',
    'ck_pub_youtube_2026-12-24': '10:00 「올해 트리는 좀 예민합니다」 v3 공개 완료 + 20:24 이창호 단장 하안북중 쇼츠 공식 공개(중복 0건)',
    'ck_pub_sns_2026-12-24': '치어킹받네 v3 10:00·10:33 공개 + 20:24 공식 @cheerking_korea 이창호 하안북중 릴스·스레드 게시',
    'ck_pub_clip_2026-12-24': '오늘 게시 0편 — 클립 3편 게시 전(대표님 확인 대기)',
    'ck_pub_blog_2026-12-25': '금요일(성탄절) · 개인·공식 블로그 2곳 공개 발행 완료(13:41, 치킹이)',
    'ck_pub_youtube_2026-12-25': '금 19:00 쇼츠 슬롯 — 대표님 "영상은 올리지 말아야겠네"(12:35)로 미게시 · 신규 공개 0건',
    'ck_pub_clip_2026-12-25': '오늘 게시 0편 — 대표님 확인 대기 · 최동환 팀장님 네이버 클립 보류 해제(15:04)',
    'ck_pub_blog_2026-12-26': '토요일 · 구글 블로그 「한재곰의 쏠쏠한 생활노트」 13:19 발행(12/31 전 소멸 포인트·연말정산 총정리) · 네이버 초안은 최동환 팀장님께 전달',
    'ck_pub_youtube_2026-12-26': '토 19:00 슬롯 — 대표님 04:56 「타이밍 고민」으로 미게시(패스) · MV_FINAL_GRAND 최종 확정본 공개 보류',
    'ck_pub_clip_2026-12-26': '오늘 게시 0편 · 최동환 팀장님 피클에 네이버 블로그·클립 7파일 전달(13:22 수령 확인, 본인 발행 확인 전)',
    'ck_pub_blog_2026-12-27': '일요일 · 구글 개인 블로그 「2027년 1월부터 달라지는 제도 총정리」 13:45 발행 완료 · 네이버 초안·클립 등 7건 최동환 총괄팀장님께 전달(치킹이)',
    'ck_pub_clip_2026-12-27': '9.07MB 클립(12/24 하안북중 두 번째 컷) 최동환 총괄팀장님께 전달 완료 — 본인 발행 회신 대기(치킹이)',
    'ck_pub_sns_2026-12-27': '일 19:00 치어킹받네 「2027년 다이어트 계획」 자막판 4채널(유튜브·인스타·스레드·틱톡) 정상 게시 완료 · 인스타 AI 콘텐츠 라벨 ON · 섭외·굿즈 0건(19:15 확인 · 치킹이)',
    'ck_pub_youtube_2026-12-27': '치어킹받네 YouTube 19:00 「2027년 다이어트 계획」 자막판 공개(tu8zSTYJplI) — 4채널 게시 완료(19:15 확인 · 치킹이)',
    'ck_pub_sns_2026-12-28': '월 19:00 치어킹받네 《김주일 잡도리 v5.3》 4채널(유튜브·인스타·스레드·틱톡) 정상 게시 완료 · 인스타 AI 콘텐츠 라벨 ON · 섭외·굿즈 0건(19:15 확인 · 치킹이)',
    'ck_pub_youtube_2026-12-28': '치어킹받네 YouTube 19:00 《김주일 잡도리 v5.3》 공개(TssMUwuZWWk) — 4채널 게시 완료(19:15 확인 · 치킹이)',
    'ck_pub_blog_2026-12-16': '구글 자동 발행 + 네이버 초안 전달 완료',
    'ck_pub_youtube_2026-12-14': '브랜드 인트로 19:00 공개 확인',
    'ck_pub_youtube_2026-12-16': '컴백 쇼츠 13:20 공식 게시·공개 확인',
    'ck_pub_sns_2026-12-15': '공식 인스타 19:12 게시·스레드 첫 게시 확인',
    'ck_pub_blog_2026-12-29': '구글 개인 블로그 13:23 · 공식 블로그 13:32 공개 발행 완료 · 네이버 초안은 최동환 팀장님께 전달(발행 회신 대기)',
    'ck_pub_sns_2026-12-29': '화 19:00 치어킹받네 CK-001 《2026년에 두고 갈 것들 v3》 4채널(유튜브·인스타·스레드·틱톡) 정상 게시 완료 · 인스타 AI 콘텐츠 라벨 ON · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_clip_2026-12-29': '광명스피돔 클립(9.18MB) 최동환 팀장님께 전달 완료 · 발행 회신 대기',
    'ck_pub_official_2026-12-29': '화 19:00 치어킹코리아 공식 《이런 시절이 있었네》 유튜브 롱폼·쇼츠 01탄 + 인스타 릴스·스레드 공개 완료 · AI 라벨 OFF(실사) · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_blog_2026-12-30': '수요일 · 구글 개인 블로그 「2027년 1월 1일 해돋이 명소와 일출 시각」 13:29 공개 발행 · 네이버 초안·클립은 최동환 팀장님께 전달(치킹이)',
    'ck_pub_sns_2026-12-30': '수 19:00 치어킹받네 1탄 《포인트 적립 V2》 4채널(유튜브 @치어킹받네3D·인스타·스레드·틱톡) 정상 게시 완료 · 인스타 AI 콘텐츠 라벨 ON · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_blog_2026-12-31': '목요일 · 구글 개인 블로그 「2027년 1월 1일 신정 문 여는 곳 찾는 법」 13:30 공개 발행 · 네이버 초안·클립은 최동환 팀장님께 전달(치킹이)',
    'ck_pub_official_2026-12-31': '목 19:00 치어킹코리아 공식 《이런 시절이 있었네 02탄》 3채널(유튜브·인스타·스레드) 정상 공개 완료 · AI 라벨 없음(실사) · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_sns_2026-12-31': '목 19:00 치어킹받네 2탄 《붕어빵 구출 v2》 4채널(유튜브 @치어킹받네3D·인스타·스레드·틱톡) 정상 게시 완료 · 인스타 AI 콘텐츠 라벨 ON · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_blog_2027-01-01': '금요일 · 구글 개인 블로그 「수도계량기 동파 예방 3가지｜한파에 얼었을 때 녹이는 법·보일러·결로 체크리스트」 13:23 · 치어킹코리아 공식 블로그 「2027 신학기, 치어킹아카데미 주니어 팀 이야기」 13:30 공개 발행 · 네이버 초안·클립은 최동환 팀장님께 전달(치킹이)',
    'ck_pub_clip_2027-01-01': '치비서 제작 주니어 힐스트레치 클립(9.17MB·36.8초) 최동환 팀장님께 전달 완료 · 발행 회신 대기',
    'ck_pub_official_2027-01-01': '금 19:00 치어킹코리아 공식 《이런 시절이 있었네 03탄》 3채널(유튜브·인스타·스레드) 정상 공개 완료 · AI 라벨 없음(실사) · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_sns_2027-01-01': '금 19:00 치어킹받네 3탄 V3 《몇 살이냐고요? (무대사 버전)》 4채널(유튜브 @치어킹받네3D·인스타·스레드·틱톡) 정상 게시 완료 · 인스타 AI 콘텐츠 라벨 ON · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_blog_2027-01-02': '토요일 · 구글 개인 블로그 「내일(1월 3일) 아침 -12℃ 한파｜자동차 배터리 방전 예방…」 13:24 공개 발행 · 네이버 초안·클립은 최동환 팀장님께 전달(치버드 개인 네이버 블로그는 14:00)',
    'ck_pub_youtube_2027-01-02': '토 19:00 공식 긴 영상 슬롯 · 오늘 편성·예약 기록 없음',
    'ck_pub_sns_2027-01-02': '토 19:00 치어킹받네 《아 킹받네 빵쿤이》 4채널(유튜브 @치어킹받네3D·인스타·스레드·틱톡) 정상 게시 완료 · 인스타 AI 콘텐츠 라벨 ON · 9:16 정상 · 금지어 0건(19:15 확인 · 치킹이)',
    'ck_pub_clip_2027-01-02': '치어킹 주니어 CK블랙 야외무대 하이라이트 클립(9.29MB·30초) 최동환 팀장님께 전달 완료 · 발행 회신 대기'
  };

  var PUB_CHANNELS = [
    {
      id:'blog', em:'📝', name:'블로그', who:'치킹이', color:'#F472B6',
      meta:'매일 13:00 · 네이버+구글',
      slots:[
        { dow:0, lab:'네이버 + 구글 블로그 · 13:00' },
        { dow:1, lab:'네이버 + 구글 + 치어킹 공식 블로그 · 13:00' },
        { dow:2, lab:'네이버 + 구글 블로그 · 13:00' },
        { dow:3, lab:'네이버 + 구글 블로그 · 13:00' },
        { dow:4, lab:'네이버 + 구글 + 치어킹 공식 블로그 · 13:00' },
        { dow:5, lab:'네이버 + 구글 블로그 · 13:00' },
        { dow:6, lab:'네이버 + 구글 블로그 · 13:00' }
      ]
    },
    {
      /* 2026-12-29 대표님 지적: 오늘 발행 카드에 치어킹코리아 공식 4채널(유튜브·인스타·스레드·틱톡) 줄 추가
         주간 고정 칸은 없음 — 오늘 상태·메모(PUB_DEFAULT·PUB_NOTE)가 명시된 날에만 보인다 */
      id:'official', em:'🏢', name:'치어킹코리아 4채널', who:'치부장·치비서', color:'#8B5CF6',
      meta:'공식 유튜브·인스타·스레드·틱톡',
      slots:[
      ]
    },
    {
      id:'youtube', em:'▶️', name:'유튜브', who:'치비서', color:'#10B981',
      meta:'월·수·금 쇼츠 · 토 긴영상 19:00',
      slots:[
        { dow:0, lab:'쇼츠 한 편 올리기 · 19:00' },
        { dow:2, lab:'쇼츠 한 편 올리기 · 19:00' },
        { dow:4, lab:'쇼츠 한 편 올리기 · 19:00' },
        { dow:5, lab:'토요일 긴 영상 한 편 · 19:00' }
      ]
    },
    {
      /* 2026-12-27: 일 19:00 게시분은 공식 인스타·스레드가 아니라 치어킹받네 4채널(유튜브·인스타·스레드·틱톡)이고 담당은 치킹이 — 12/28부터 매일 19:00. (id 'sns' 유지: 저장된 발행 상태 키 ck_pub_sns_* 그대로 읽기) */
      id:'sns', em:'🎬', name:'치어킹받네 4채널', who:'치킹이', color:'#3B82F6',
      meta:'매일 19:00 · 유튜브·인스타·스레드·틱톡',
      slots:[
        { dow:0, lab:'유튜브·인스타·스레드·틱톡 · 19:00' },
        { dow:1, lab:'유튜브·인스타·스레드·틱톡 · 19:00' },
        { dow:2, lab:'유튜브·인스타·스레드·틱톡 · 19:00' },
        { dow:3, lab:'유튜브·인스타·스레드·틱톡 · 19:00' },
        { dow:4, lab:'유튜브·인스타·스레드·틱톡 · 19:00' },
        { dow:5, lab:'유튜브·인스타·스레드·틱톡 · 19:00' },
        { dow:6, lab:'유튜브·인스타·스레드·틱톡 · 19:00' }
      ]
    },
    {
      id:'clip', em:'🟢', name:'네이버 클립', who:'치킹이', color:'#03C75A',
      meta:'1일 1~3편 · 쇼핑커넥트 태그',
      slots:[
        { dow:0, lab:'클립 1~3편 · 쇼핑커넥트 상품태그' },
        { dow:1, lab:'클립 1~3편 · 쇼핑커넥트 상품태그' },
        { dow:2, lab:'클립 1~3편 · 쇼핑커넥트 상품태그' },
        { dow:3, lab:'클립 1~3편 · 쇼핑커넥트 상품태그' },
        { dow:4, lab:'클립 1~3편 · 쇼핑커넥트 상품태그' },
        { dow:5, lab:'클립 1~3편 · 쇼핑커넥트 상품태그' },
        { dow:6, lab:'클립 1~3편 · 쇼핑커넥트 상품태그' }
      ]
    }
  ];

  /* 2026-12-26 리뉴얼 3단계 — 새 화면(renew.js)의 '채널 현황' 탭이 오늘 발행 현황·게시 문구를 읽는다 */
  window.CFO_PUB = { channels: PUB_CHANNELS, note: PUB_NOTE, def: PUB_DEFAULT, badge: PUB_BADGE, dow: PUB_DOW };

  function pubYmd(d){
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  /* 이번 주 월~일 (오늘이 속한 주) */
  function pubWeek(){
    var now = new Date();
    var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    var todayKey = pubYmd(now), out = [], i;
    for (i = 0; i < 7; i++){
      var d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      var key = pubYmd(d);
      out.push({
        dow:i, ymd:key,
        mmdd:(d.getMonth() + 1) + '/' + d.getDate(),
        today:key === todayKey,
        past:key < todayKey
      });
    }
    return out;
  }
  function pubKey(chId, ymd){ return 'ck_pub_' + chId + '_' + ymd; }
  function pubState(key){
    var v = lsGet(key, '');
    if (v === 'todo' || v === 'done' || v === 'miss') return v;
    if (v === 'wait') return 'todo';   /* 2026-12-27: '확인 대기'(전달 완료·발행 회신 대기) — 구 주간판에서는 예정으로 표시 */
    return PUB_DEFAULT[key] || 'todo';
  }

  function renderStudioPublish(){
    var chs = $('#pubChs');
    if (!chs) return;
    var week = pubWeek(), today = null, i;
    for (i = 0; i < week.length; i++){ if (week[i].today) today = week[i]; }
    if (!today) today = week[0];

    var wk = $('#pubWeek');
    if (wk) wk.textContent = week[0].mmdd + '(월) ~ ' + week[6].mmdd + '(일) · 오늘 ' + PUB_DOW[today.dow] + '요일';

    var cnt = { done:0, todo:0, miss:0 };
    var own = {};
    var html = '';

    PUB_CHANNELS.forEach(function(ch){
      var oc = { done:0, total:0 };
      var rows = ch.slots.map(function(sl){
        var day = week[sl.dow];
        var key = pubKey(ch.id, day.ymd);
        var st = pubState(key);
        cnt[st]++;
        oc.total++;
        if (st === 'done') oc.done++;
        var tags = '';
        if (day.today) tags += '<span class="pub-tag today">오늘</span>';
        else if (day.past && st === 'todo') tags += '<span class="pub-tag past">지난 날</span>';
        return '<div class="pub-slot ' + st + '">' +
            '<span class="pub-when"><b class="pub-day">' + PUB_DOW[day.dow] + '</b>' +
              '<span class="pub-date">' + esc(day.mmdd) + '</span>' + tags + '</span>' +
            '<span class="pub-badge">' + PUB_BADGE[st] + '</span>' +
            '<span class="pub-lab">' + esc(sl.lab) + '</span>' +
            (PUB_NOTE[key] ? '<span class="pub-note">· ' + esc(PUB_NOTE[key]) + '</span>' : '') +
          '</div>';
      }).join('');
      own[ch.id] = oc;
      html += '<article class="pub-ch" style="--c:' + ch.color + '">' +
          '<header class="pub-ch-h">' +
            '<span class="pub-em" aria-hidden="true">' + ch.em + '</span>' +
            '<div class="pub-ch-tx">' +
              '<div class="pub-ch-row"><h3>' + esc(ch.name) + '</h3>' +
                '<span class="pub-who">' + esc(ch.who) + '</span></div>' +
              '<p class="pub-ch-meta">' + esc(ch.meta) + '</p>' +
            '</div>' +
            '<span class="pub-ch-cnt">' + oc.done + '/' + oc.total + '</span>' +
          '</header>' +
          '<div class="pub-slots">' + rows + '</div>' +
        '</article>';
    });

    var total = cnt.done + cnt.todo + cnt.miss;
    var rate = total ? Math.round(cnt.done * 100 / total) : 0;
    var sum = $('#pubSum');
    if (sum) sum.innerHTML =
      '<div class="pub-k done"><b>' + cnt.done + '</b><span>✅ 했다</span></div>' +
      '<div class="pub-k todo"><b>' + cnt.todo + '</b><span>⏳ 대기</span></div>' +
      '<div class="pub-k miss"><b>' + cnt.miss + '</b><span>❌ 못했다</span></div>';

    var line = $('#pubLine');
    if (line) line.innerHTML = '<span>이번 주 달성률 <b>' + rate + '%</b></span>' +
      '<span class="pub-counts">완료 ' + cnt.done + '건 / 예정 ' + cnt.todo + '건 / 미완 ' + cnt.miss + '건</span>';

    var ow = $('#pubOwners');
    if (ow) ow.innerHTML = PUB_CHANNELS.map(function(ch){
      var c = own[ch.id];
      return '<span class="pub-own" style="--c:' + ch.color + '"><span class="d"></span>' +
        esc(ch.who) + ' <i>' + c.done + '/' + c.total + '</i></span>';
    }).join('');

    chs.innerHTML = html;
  }

  /* 스튜디오 안 탭 — 발행 현황(기본) / 제작 요청 */
  function setStudioTab(name){
    $$('.stu-tab').forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-studio') === name);
      b.setAttribute('aria-selected', b.getAttribute('data-studio') === name ? 'true' : 'false');
    });
    var pub = $('#studioPub'), req = $('#studioReq');
    if (pub) pub.hidden = (name !== 'pub');
    if (req) req.hidden = (name !== 'req');
    if (name === 'pub') renderStudioPublish();
  }
  function bindStudioTabs(){
    $$('.stu-tab').forEach(function(b){
      b.addEventListener('click', function(){ setStudioTab(b.getAttribute('data-studio')); });
    });
  }

  /* ───────────── 휴게실 ───────────── */
  function loadNotes(){
    if (!S.notes){
      var v = lsJson(K.notes, null);
      S.notes = Array.isArray(v) ? v : [];
    }
    return S.notes;
  }
  function saveNotes(){ lsSet(K.notes, JSON.stringify(S.notes)); renderNotes(); buildPlan(); updateLegend(); }
  function renderNotes(){
    if (!$('#noteList')) return;
    var list = loadNotes();
    if (!list.length){
      $('#noteList').innerHTML = '<p class="mini-1 empty">아직 남긴 메모가 없어요. 생각나면 한 줄 적어 두세요.</p>';
      return;
    }
    $('#noteList').innerHTML = list.slice().reverse().map(function(n){
      return '<div class="note" data-nid="' + esc(n.id) + '"><div class="tx">' + esc(n.text) +
        '<div class="tm">' + esc(n.at || '') + '</div></div>' +
        '<button class="x" data-del="' + esc(n.id) + '" aria-label="지우기">✕</button></div>';
    }).join('');
  }
  function addNote(){
    if (!$('#noteInput')) return;
    var t = ($('#noteInput').value || '').trim();
    if (!t){ toast('메모를 적어 주세요'); return; }
    var d = new Date();
    var at = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    S.notes = loadNotes().concat([{ id:'n' + Date.now(), text:t, at:at }]);
    $('#noteInput').value = '';
    saveNotes();
    toast('메모를 붙여 두었어요');
  }

  /* ───────────── 저장되는 지시문 ───────────── */
  function bindCmds(){
    CMD.forEach(function(c){
      var ta = $('#' + c[0]), lab = $('#' + c[2]);
      if (!ta) return;
      var v = lsGet(c[1], '');
      if (v) ta.value = v;
      var t = null;
      ta.addEventListener('input', function(){
        if (t) clearTimeout(t);
        t = setTimeout(function(){
          lsSet(c[1], ta.value);
          if (lab) lab.textContent = '이 기기에 저장됨';
        }, 350);
      });
    });
  }
  function copyText(txt){
    if (!txt){ toast('복사할 내용이 없어요'); return; }
    var ok = false;
    try{
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, txt.length);
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    }catch(e){ ok = false; }
    toast(ok ? '복사했어요' : '복사가 안 됐어요. 길게 눌러 직접 복사해 주세요');
  }

  /* ───────────── 회의방 링크(기존 기능) ───────────── */
  function bindMeetingUrl(){
    var inp = $('#meetingUrl');
    if (!inp) return;
    var saved = lsGet(K.meetingUrl, '');
    if (saved) inp.value = saved;
    updateMeetingUrlState();
    $('#meetingSave').addEventListener('click', function(){
      var v = (inp.value || '').trim();
      if (!v){ toast('주소를 붙여넣어 주세요'); inp.focus(); return; }
      if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
      inp.value = v;
      lsSet(K.meetingUrl, v);
      updateMeetingUrlState();
      toast('회의방을 연결했어요');
    });
    $('#meetingOpen').addEventListener('click', function(){
      var v = (inp.value || '').trim();
      if (!v){ toast('먼저 주소를 붙여넣고 저장해 주세요'); inp.focus(); return; }
      if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
      openUrl(v);
    });
  }
  function updateMeetingUrlState(){
    var v = lsGet(K.meetingUrl, '');
    $('#meetingState').textContent = v ? ('연결됨 · ' + (v.length > 30 ? v.slice(0, 30) + '…' : v)) : '아직 연결되지 않았습니다';
  }

  /* ───────────── 새로고침 ───────────── */
  function fetchData(path){
    $('#refreshBtn').classList.add('spin');
    fetch(path, { cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(j){
        $('#refreshBtn').classList.remove('spin');
        setData(j);
        S.lastFetch = Date.now();
        /* 2026-12-26 대표님 지시: 내부용 52KB 축약 알림("응답이 커서 일부를 줄였어요 …")은
           화면 가운데 토스트로 띄우지 않고 콘솔에만 남긴다 (축약 로직 자체는 app.py 에서 그대로 유지).
           정말 알려야 하는 다른 note(예: 새로 읽지 못해 최근 저장본)는 그대로 토스트. */
        if (j && j.note){
          var noteTxt = String(j.note).replace(/응답이 커서 일부를 줄였어요\s*(\([^)]*\))?/, '').replace(/^[\s·]+|[\s·]+$/g, '');
          if (noteTxt) toast(noteTxt);
          else if (window.console && console.info) console.info('[office] ' + j.note);
        }
      })
      .catch(function(err){
        $('#refreshBtn').classList.remove('spin');
        if (window.console && window.console.warn) window.console.warn('[office] load failed', err);
        toast('새로 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요', true);
      });
  }
  function setData(d){
    D = d || {};
    S.reports = {};
    (D.reports || []).forEach(function(r){ S.reports[r.ai] = r; });
    S.events = D.events || [];
    S.docs = D.docs || [];
    renderStats();
    renderCEO();
    renderChikingRoom();
    renderChibujangRoom();
    ['chiking', 'chibiseo', 'chibujang'].forEach(renderReport);
    renderOps();
    renderDocs();
    renderSchedule();
    if (S.room === 'meeting') renderPerf();
    buildPlan();
    updateLegend();
    if (window.__opsBoot) window.__opsBoot(D);
  }

  /* ───────────── 이벤트 ───────────── */
  function bind(){
    $('#legend').addEventListener('click', function(e){
      var b = e.target.closest('.chiproom');
      if (b) openRoom(b.getAttribute('data-room'));
    });
    $('#planLayer').addEventListener('click', function(e){
      /* 2026-12-19: 대표님실 앞 달력 아이콘(.cal-hit)은 뺐다 — 평면도에서는 방만 연다 */
      var t = e.target.closest('.rm-hit');
      if (t) openRoom(t.getAttribute('data-room'));
    });
    $('#panelClose').addEventListener('click', closePanel);
    $('#scrim').addEventListener('click', closePanel);

    /* 업무상황실 🚀 실행요청(ck_idea_runs)이 다른 창·기기에서 바뀌면 대표님실 '진행 중' 카운터를 다시 센다 */
    window.addEventListener('storage', function(e){
      if (e && e.key === 'ck_idea_runs') renderStats();
    });

    /* 풀스크린 방 — 돌아가기 · ··· 메뉴 · 미디어 · ⓘ */
    var archEl = $('#chatArchive');
    var cTabs = $('#chatTabs');
    if (cTabs) cTabs.addEventListener('click', function(e){
      var btn = e.target.closest('[data-ctab]');
      if (!btn) return;
      M.tab = btn.getAttribute('data-ctab') || 'talk';
      renderChat();
    });
    var cBack = $('#chatBack'); if (cBack) cBack.addEventListener('click', function(){ closeFull(); });
    var oBack = $('#opsBack'); if (oBack) oBack.addEventListener('click', function(){ closeFull(); });
    var cFab = $('#chatFabBack'); if (cFab) cFab.addEventListener('click', function(){ closeFull(); });
    var oFab = $('#opsFabBack'); if (oFab) oFab.addEventListener('click', function(){ closeFull(); });
    var pBack = $('#perfBack'); if (pBack) pBack.addEventListener('click', function(){ closeFull(); });
    var pFab = $('#perfFabBack'); if (pFab) pFab.addEventListener('click', function(){ closeFull(); });
    /* 📺 SNS 예약·전광판실 */
    var snBack = $('#snsBack'); if (snBack) snBack.addEventListener('click', function(){ closeFull(); });
    var snFab = $('#snsFabBack'); if (snFab) snFab.addEventListener('click', function(){ closeFull(); });
    var snRef = $('#snsRefresh'); if (snRef) snRef.addEventListener('click', function(){
      renderSns();
      toast('SNS 예약·전광판실을 다시 그렸어요');
    });
    var snBody = $('#snsBody');
    if (snBody) snBody.addEventListener('click', function(e){
      var b = (e.target && e.target.closest) ? e.target.closest('#snsOpenBoard') : null;
      if (!b) return;
      if (window.OFFICE_SHOWTIME && window.OFFICE_SHOWTIME.open) window.OFFICE_SHOWTIME.open();
      else { var bs = $('#btnShowtime'); if (bs) bs.click(); }
    });
    /* 🎧 음악 스튜디오 — 2026-12-24 철거(진입점 제거) · 코드는 보존, 저장값 ck_mu_* 도 그대로 */
    var mBack = $('#musicBack'); if (mBack) mBack.addEventListener('click', function(){ closeFull(); });
    var mFab = $('#musicFabBack'); if (mFab) mFab.addEventListener('click', function(){ closeFull(); });
    var fBack = $('#finBack'); if (fBack) fBack.addEventListener('click', function(){ closeFull(); });
    var fFab = $('#finFabBack'); if (fFab) fFab.addEventListener('click', function(){ closeFull(); });
    /* 💸 정산·수익실 — 26년 12월(기본) ↔ 26년 11월 전환 탭 */
    var fBody = $('#financeBody');
    if (fBody) fBody.addEventListener('click', function(e){
      var b = (e.target && e.target.closest) ? e.target.closest('[data-fi-month]') : null;
      if (!b) return;
      var m = b.getAttribute('data-fi-month');
      if (m !== 'nov' && m !== 'dec') return;
      if (FI_MONTH === m) return;
      FI_MONTH = m;
      renderFinance();
      var fb = $('#financeBody'); if (fb) fb.scrollTop = 0;
    });
    var mRef = $('#musicRefresh'); if (mRef) mRef.addEventListener('click', function(){
      renderMusic();
      toast('음악 스튜디오를 다시 그렸어요');
    });
    var mBody = $('#musicBody');
    /* 대표님 의견 — 아직 저장하지 않은 입력은 이 기기에만 들고 있는다(다른 버튼을 눌러도 날아가지 않게) · 미리듣기 진행바 끌기 */
    if (mBody) mBody.addEventListener('input', function(e){
      var sk = e.target.closest ? e.target.closest('.mu-seek') : null;
      if (sk){
        var sid = sk.getAttribute('data-seek');
        var sau = muAudioEl(sid);
        if (sau && isFinite(sau.duration) && sau.duration > 0){
          if (MU_PLAY.id !== sid){
            var allA = document.querySelectorAll('#musicBody audio[data-audio]');
            for (var ai = 0; ai < allA.length; ai++){ if (allA[ai] !== sau){ try{ allA[ai].pause(); }catch(e2){} } }
            var w0 = sau.parentNode;
            MU_PLAY.id = sid;
            MU_PLAY.idx = parseInt(w0.getAttribute('data-cur') || '0', 10) || 0;
            MU_PLAY.playing = false;
          }
          var v = parseInt(sk.value, 10) || 0;
          sau.currentTime = (v / 1000) * sau.duration;
          MU_PLAY.time = sau.currentTime;
          sk.style.setProperty('--p', (v / 10).toFixed(1) + '%');
          var ct0 = sk.parentNode.querySelector('[data-curtime]');
          if (ct0) ct0.textContent = muFmt(sau.currentTime);
        }
        return;
      }
      var ta = e.target.closest ? e.target.closest('[data-memo]') : null;
      if (!ta) return;
      var mid = ta.getAttribute('data-memo');
      if (ta.value === muNoteGet(mid).text) muNoteDraftSet(mid, '');
      else muNoteDraftSet(mid, ta.value);
    });
    if (mBody) mBody.addEventListener('click', function(e){
      var ms = e.target.closest ? e.target.closest('[data-memo-save]') : null;
      if (ms){ muMemoSave(ms.getAttribute('data-memo-save')); return; }
      var md = e.target.closest ? e.target.closest('[data-memo-del]') : null;
      if (md){ muMemoClear(md.getAttribute('data-memo-del')); return; }
      var mr = e.target.closest ? e.target.closest('[data-memo-room]') : null;
      if (mr){ muMemoToRoom(mr.getAttribute('data-memo-room')); return; }
      var fv = e.target.closest ? e.target.closest('[data-view]') : null;
      if (fv){ muViewSet(fv.getAttribute('data-view')); renderMusic(); return; }
      /* ▶ 미리듣기 재생·일시정지 · 버전 고르기 */
      var pb = e.target.closest ? e.target.closest('[data-play]') : null;
      if (pb){ muTogglePlay(pb.getAttribute('data-play')); return; }
      var vb = e.target.closest ? e.target.closest('[data-ver]') : null;
      if (vb){
        var vparts = String(vb.getAttribute('data-ver') || '').split(':');
        if (vparts.length === 2) muPickVersion(vparts[0], parseInt(vparts[1], 10) || 0);
        return;
      }
      /* 🎶 마스코트 11곡 — 🎯 A 확정 / 🎯 B 확정 / 🔄 다시 (같은 버튼 다시 누르면 해제) */
      var mpk = e.target.closest ? e.target.closest('[data-mpick]') : null;
      if (mpk){
        var mkid = mpk.getAttribute('data-mpick'), mkval = mpk.getAttribute('data-val');
        var npk = muPickSet(mkid, mkval);
        var mk0 = muMascot(mkid);
        var mnm = (mk0 && mk0.title) || '이 곡';
        if (npk === 'A') toast('🎯 A 확정 — ' + mnm + ' A 버전');
        else if (npk === 'B') toast('🎯 B 확정 — ' + mnm + ' B 버전');
        else if (npk === 'again') toast('🔄 다시 — ' + mnm + ' 새로 뽑을 곡으로 남겼어요');
        else toast('확정 표시를 풀었어요');
        renderMusic();
        return;
      }
      /* 👍 취향저격 / 👎 패스 토글 */
      var tb = e.target.closest ? e.target.closest('[data-taste]') : null;
      if (tb){
        var tid = tb.getAttribute('data-song'), tv = tb.getAttribute('data-taste');
        var nt = muTasteSet(tid, tv);
        var td0 = muDraft(tid);
        if (nt === 'like') toast('👍 취향저격 — ' + ((td0 && td0.title) || '이 곡') + '을 취향저격으로 남겼어요');
        else if (nt === 'pass') toast('👎 패스로 남겼어요 — 👎 패스 탭에서 되돌릴 수 있어요');
        else toast('취향 선택을 풀었어요');
        renderMusic();
        return;
      }
      var cb = e.target.closest ? e.target.closest('[data-card][data-act]') : null;
      if (cb){
        var cid = cb.getAttribute('data-card'), act = cb.getAttribute('data-act');
        var prev = muCardState(cid), d0 = muDraft(cid);
        if (act === 'star'){
          muCardPatch(cid, { save: !prev.save, pass: prev.save ? prev.pass : false, savedAt: prev.save ? '' : muNow() });
          toast(prev.save ? '⭐ 저장을 풀었어요' : '⭐ 저장했어요 — ⭐ 저장 탭에서 모아 볼 수 있어요');
        } else if (act === 'again'){
          muCardPatch(cid, { again: !prev.again, pass: prev.again ? prev.pass : false, againAt: prev.again ? '' : muNow() });
          toast(prev.again ? '🔄 재요청을 취소했어요' : '🔄 재요청됨으로 남겼어요 — 다음 회의·동기화 때 ' + ((d0 && d0.who) || 'AI팀') + ' 쪽이 새 버전을 뽑습니다');
        } else if (act === 'pass'){
          lsSet(MU_TASTE + cid, JSON.stringify({ taste:'pass', at:muNow(), by:'대표님' }));
          muCardPatch(cid, { pass: true });
          toast('👎 패스로 남겼어요 — 👎 패스 탭에서 되돌릴 수 있어요');
        } else if (act === 'unpass'){
          var tv0 = muTasteGet(cid);
          if (tv0 === 'pass'){ try{ localStorage.removeItem(MU_TASTE + cid); }catch(e3){} }
          muCardPatch(cid, { pass: false });
          toast('다시 목록에 올렸어요');
        }
        renderMusic();
        return;
      }
      var song = e.target.closest ? e.target.closest('[data-song]') : null;
      if (song){
        var d = muDraft(song.getAttribute('data-song')) || muMascot(song.getAttribute('data-song'));
        if (!d) return;
        var isPr = song.getAttribute('data-kind') === 'prompt';
        copyClip(isPr ? d.prompt : d.lyric, isPr ? 'Suno 스타일 프롬프트를 복사했어요 — Suno에 붙여넣기만 하세요'
                                                      : '가사를 복사했어요 — Suno 가사칸에 붙여넣기만 하세요');
        return;
      }
      var del = e.target.closest ? e.target.closest('[data-req-del]') : null;
      if (del){
        var key = del.getAttribute('data-req-del');
        try{ localStorage.removeItem(key); }catch(err){}
        var box = $('#muReqList');
        if (box) box.innerHTML = muReqHTML();
        toast('요청을 지웠어요');
        return;
      }
      var save = e.target.closest ? e.target.closest('#muSave') : null;
      if (save) muSaveReq();
    });
    /* 홍보·마케팅실 캡션·고정댓글 복사 (data-copy-target="요소 id") */
    document.addEventListener('click', function(e){
      if (!e.target.closest) return;
      var b = e.target.closest('[data-copy-target]');
      if (!b) return;
      var el = document.getElementById(b.getAttribute('data-copy-target'));
      if (el) copyClip((el.textContent || '').trim(), '복사했어요 — 붙여넣기만 하세요');
    });
    var pRef = $('#perfRefresh'); if (pRef) pRef.addEventListener('click', function(){
      fetchData('api/refresh');
      renderPerf();
      toast('성적표를 새로 집계했어요');
    });
    var cMore = $('#chatMore'); if (cMore) cMore.addEventListener('click', function(){
      var menu = $('#chatMenu');
      if (!menu) return;
      menu.hidden = !menu.hidden;
      cMore.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
    });
    var cMenuItems = $('#chatMenu'); if (cMenuItems) cMenuItems.addEventListener('click', function(e){
      if (!e.target.closest('.kt-mitem')) return;
      cMenuItems.hidden = true;
      var cmb = $('#chatMore'); if (cmb) cmb.setAttribute('aria-expanded', 'false');
    });
    var cMedia = $('#chatMediaBtn'); if (cMedia) cMedia.addEventListener('click', function(){
      M.tab = (M.tab === 'media') ? 'talk' : 'media';
      renderChat();
      if (M.tab === 'media'){
        var body = $('#chatBody');
        if (body) body.scrollTop = body.scrollHeight;
      }
    });
    var cInfo = $('#chatInfoBtn'); if (cInfo) cInfo.addEventListener('click', function(){
      var pane = $('#chatInfo');
      if (!pane) return;
      pane.hidden = !pane.hidden;
      cInfo.setAttribute('aria-expanded', pane.hidden ? 'false' : 'true');
    });
    $('#refreshBtn').addEventListener('click', function(){
      if (window.cfoHardRefresh){ window.cfoHardRefresh(); return; }
      fetchData('api/refresh');
      fetchMeeting(true);
    });
    var ceoSchedBtn = $('#ceoSchedBtn'); if (ceoSchedBtn) ceoSchedBtn.addEventListener('click', openSchedule);
    bindCkTalk();   /* 부대표 치킹이방 — 바로 톡하기 버튼 */
    var calPrev = $('#calPrev'); if (calPrev) calPrev.addEventListener('click', function(){
      var y = parseInt(CAL.month.slice(0, 4), 10), m = parseInt(CAL.month.slice(5, 7), 10) - 1;
      if (m < 1){ m = 12; y -= 1; }
      CAL.month = y + '-' + pad(m);
      renderCeoCal();
    });
    var calNext = $('#calNext'); if (calNext) calNext.addEventListener('click', function(){
      var y = parseInt(CAL.month.slice(0, 4), 10), m = parseInt(CAL.month.slice(5, 7), 10) + 1;
      if (m > 12){ m = 1; y += 1; }
      CAL.month = y + '-' + pad(m);
      renderCeoCal();
    });
    var calTodayBtn = $('#calToday'); if (calTodayBtn) calTodayBtn.addEventListener('click', function(){
      CAL.sel = calToday();
      CAL.month = CAL.sel.slice(0, 7);
      renderCeoCal();
    });
    var calBox = $('#ceoCal'); if (calBox) calBox.addEventListener('click', function(e){
      var b = e.target.closest('[data-cal]');
      if (!b) return;
      CAL.sel = b.getAttribute('data-cal');
      renderCeoCal();
    });
    var schedBack = $('#schedBack'); if (schedBack) schedBack.addEventListener('click', function(){ closeSchedule(); });
    var schedFab = $('#schedFabBack'); if (schedFab) schedFab.addEventListener('click', function(){ closeSchedule(); });

    document.addEventListener('click', function(e){
      var menuEl = $('#chatMenu');
      if (menuEl && !menuEl.hidden && !e.target.closest('#chatMenu') && !e.target.closest('#chatMore')){
        menuEl.hidden = true;
        var cm = $('#chatMore'); if (cm) cm.setAttribute('aria-expanded', 'false');
      }
      var cp = e.target.closest('[data-copy]');
      if (cp){
        var el = $('#' + cp.getAttribute('data-copy'));
        copyText(el ? (el.value || '') : '');
        return;
      }
      var app = e.target.closest('[data-app]');
      if (app){ openApp(app.getAttribute('data-app')); return; }
      if (e.target.closest('[data-perf-exec]')){ openExecRoom(); return; }

      var kind = e.target.closest('#studioKinds .chip');
      if (kind){
        var ta = $('#cmdStudio');
        var k = kind.getAttribute('data-kind');
        var cur = (ta.value || '').replace(/^\[[^\]]{1,20}\]\s*/, '');
        ta.value = '[' + k + '] ' + cur;
        lsSet('cf_content_req', ta.value);
        $$('#studioKinds .chip').forEach(function(c){ c.classList.toggle('gold', c === kind); });
        return;
      }
      var act = e.target.closest('[data-act]');
      if (act){
        var id = act.getAttribute('data-id'), a = act.getAttribute('data-act');
        var s = staffOf(id);
        if (a === 'edit' && s) fillForm(s);
        else if (a === 'del' && s){
          S.staff = S.staff.filter(function(x){ return x.id !== id; });
          saveStaff();
          fillForm(null);
          toast(s.name + ' 님을 명단에서 지웠어요');
        }
        return;
      }
      var sw = e.target.closest('.sw');
      if (sw){ S.color = sw.getAttribute('data-color'); drawSwatches(); return; }

      var del = e.target.closest('[data-del]');
      if (del){
        var nid = del.getAttribute('data-del');
        S.notes = loadNotes().filter(function(n){ return n.id !== nid; });
        saveNotes();
        return;
      }
      var ctab = e.target.closest('.ctab');
      if (ctab){ M.tab = ctab.getAttribute('data-ctab'); renderChat(); return; }

      var more = e.target.closest('[data-more]');
      if (more){
        var mid = more.getAttribute('data-more');
        M.expanded[mid] = !M.expanded[mid];
        renderChatBody();
        return;
      }
      var zoom = e.target.closest('[data-zoom]');
      if (zoom){ lightbox(zoom.getAttribute('data-zoom')); return; }
    });

    $('#fSave').addEventListener('click', submitStaff);
    $('#fCancel').addEventListener('click', function(){ fillForm(null); });
    if ($('#noteAdd')) $('#noteAdd').addEventListener('click', addNote);
    if ($('#noteInput')) $('#noteInput').addEventListener('keydown', function(e){
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) addNote();
    });

    /* 회의방 */
    var sendBtn = $('#chatSend');
    if (sendBtn) sendBtn.addEventListener('click', sendChat);
    var chatText = $('#chatText');
    if (chatText){
      chatText.addEventListener('keydown', function(e){
        if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); sendChat(); }
      });
      chatText.addEventListener('input', function(){
        this.style.height = 'auto';
        this.style.height = Math.min(88, this.scrollHeight) + 'px';
      });
    }
    var attach = $('#chatAttach'), fileInput = $('#chatFile');
    if (attach && fileInput){
      attach.addEventListener('click', function(){
        if (!M.open){ toast('오늘 회의는 끝났어요. 새 회의를 소집해 주세요'); return; }
        fileInput.value = '';
        fileInput.click();
      });
      fileInput.addEventListener('change', function(){ if (fileInput.files && fileInput.files.length) uploadFiles(fileInput.files); });
    }
    var call = $('#meetingCall');
    if (call) call.addEventListener('click', function(){
      S.called = true;
      setMeetingState(true);
      if (!($('#chatText').value || '').trim()) $('#chatText').value = '자 우리 모이자';
      sendChat();
      toast('회의를 열었어요');
    });
    var end = $('#meetingEnd');
    if (end) end.addEventListener('click', openEndSheet);
    var endClose = $('#endClose');
    if (endClose) endClose.addEventListener('click', closeEndSheet);
    var endCancel = $('#endCancel');
    if (endCancel) endCancel.addEventListener('click', closeEndSheet);
    var endSubmit = $('#endSubmit');
    if (endSubmit) endSubmit.addEventListener('click', submitEndMeeting);
    var endSheet = $('#endSheet');
    if (endSheet) endSheet.addEventListener('click', function(e){
      if (e.target === endSheet) closeEndSheet();
    });
    bindDecide();
    bindOps();
    bindExec();
    bindAiTick();
    var paste = $('#chatLinkPaste');
    if (paste) paste.addEventListener('click', function(){
      var ta = $('#chatText');
      ta.value = '드라이브 링크: https://drive.google.com/file/d/여기에_파일ID/view';
      ta.focus();
      toast('드라이브 파일 링크를 붙여 넣고 보내면 동영상으로 올라가요');
    });

    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'visible'){
        if (Date.now() - S.lastFetch > 5 * 60 * 1000) fetchData('api/load');
        if (S.room === 'meeting') fetchMeeting(false);
        if (exIsOpen() && exCfgOk() && !EX.busy && !EX.sending) exPoll();
      }
    });
  }
  function bindDecide(){
    var box = $('#decideBox');
    if (box) box.addEventListener('click', function(e){
      var tg = e.target.closest('#decideToggle');
      if (tg){
        M.decideOpen = !M.decideOpen;
        lsSet(K.decideOpen, M.decideOpen ? '1' : '0');
        renderDecisions();
        return;
      }
      var send = e.target.closest('[data-dec-send]');
      if (send){
        var id = send.getAttribute('data-dec-send');
        var inp = box.querySelector('[data-dec-in="' + id + '"]');
        answerDecision(id, inp ? (inp.value || '').trim() : '', false);
        return;
      }
      var done = e.target.closest('[data-dec-done]');
      if (done) answerDecision(done.getAttribute('data-dec-done'), '', true);
    });
    document.addEventListener('keydown', function(e){
      if (e.key !== 'Enter') return;
      var el = e.target;
      if (!el || !el.getAttribute) return;
      var id = el.getAttribute('data-dec-in');
      if (!id) return;
      e.preventDefault();
      answerDecision(id, (el.value || '').trim(), false);
    });
  }

  function lsDel(k){ try{ localStorage.removeItem(k); return true; }catch(e){ return false; } }
  function ideaRecord(id){
    try{ return JSON.parse(lsGet('cf_idea_' + id, 'null') || 'null'); }catch(e){ return null; }
  }
  function saveIdeaRecord(o){
    if (!o || !o.id) return;
    lsSet('cf_idea_' + o.id, JSON.stringify(o));
  }
  function ideaRecByKey(key){
    var recs = ideaRecs(), i, k;
    for (i = 0; i < recs.length; i++){
      k = recs[i].docKey || ideaHash(recs[i].text);
      if (k === key) return recs[i];
    }
    return null;
  }
  function ideaRecFor(it, extra){
    if (!it) return null;
    var key = it.docKey || ideaHash(it.text);
    var o = ideaRecByKey(key);
    if (!o){
      o = {
        id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        docKey: key, by: it.by || '', status: it.status || '아이디어',
        text: it.text, made: new Date().toISOString()
      };
    }
    if (extra){
      for (var k in extra){ if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k]; }
    }
    saveIdeaRecord(o);
    return o;
  }
  function bindOps(){
    var tabs = document.querySelector('.ops-tabs');
    if (tabs) tabs.addEventListener('click', function(e){
      var tb = e.target.closest('.otab');
      if (!tb) return;
      OPS.tab = tb.getAttribute('data-otab');
      renderOps();
    });
    var rf = $('#opsRefresh');
    if (rf) rf.addEventListener('click', function(){
      if (window.cfoHardRefresh){ window.cfoHardRefresh(); return; }
      rf.textContent = '…';
      fetchData('api/refresh');
      fetchMeeting(true);
      setTimeout(function(){ rf.textContent = '↻'; }, 1500);
    });
    var rep = $('#opsReport');
    if (rep) rep.addEventListener('click', function(e){
      var b = e.target.closest('[data-rpt]');
      if (!b) return;
      var ai = b.getAttribute('data-rpt');
      OPS.rptOpen[ai] = !OPS.rptOpen[ai];
      renderOpsReport();
    });
    var idea = $('#opsIdea');
    if (idea) idea.addEventListener('click', function(e){
      var chip = e.target.closest('[data-iby]');
      if (chip){
        OPS.ideaFilter = chip.getAttribute('data-iby') || '';
        renderOpsIdeas();
        return;
      }
      var card = e.target.closest('.icard');
      var act = e.target.closest('[data-iact]');
      if (!card || !act) return;
      var it = OPS.ideaCache[card.getAttribute('data-iid')];
      var p = it ? (proposerOfId(it.by) || proposerOfName(it.name) || { name: it.name || '' }) : { name: '' };
      var kind = act.getAttribute('data-iact');
      if (kind === 'ask'){
        card.classList.add('asking');
        var q = card.querySelector('.iask-input');
        if (q) q.focus();
        return;
      }
      if (kind === 'ask-cancel'){ card.classList.remove('asking'); return; }
      if (kind === 'ask-send'){
        var qv = (card.querySelector('.iask-input') || {}).value || '';
        lsSet('cf_idea_ask', JSON.stringify({
          by: p.name, text: it ? it.text : '', question: qv.trim(), ts: new Date().toISOString()
        }));
        card.classList.remove('asking');
        toast('대표님 의견을 받아 뒀어요 · 보내기를 누르면 치킹이에게 전달돼요');
        return;
      }
      if (kind === 'hide'){
        if (!it) return;
        ideaRecFor(it, { hidden: true });
        renderOpsIdeas();
        toast('목록에서 뺐어요');
        return;
      }
      if (kind === 'detail'){
        lsSet('cf_idea_detail', JSON.stringify({ by: p.name, text: it ? it.text : '', ts: new Date().toISOString() }));
        act.textContent = '✅ 설명 요청됨';
        toast('자세한 설명을 요청했어요');
        return;
      }
      if (kind === 'star'){
        var on = !(it && it.status && it.status !== '아이디어');
        ideaRecFor(it, { status: on ? '검토중' : '아이디어' });
        renderOpsIdeas();
        toast(on ? '⭐ 찜했어요' : '찜을 풀었어요');
        return;
      }
      // 🚀 이거 실행 — 사옥 밖(prompt:)으로 나가지 않고 이 기기에 실행 요청을 남긴다
      lsSet('cf_idea_run', JSON.stringify({ by: p.name, text: it ? it.text : '', ts: new Date().toISOString() }));
      act.textContent = '✅ 실행 요청됨';
      act.classList.add('done');
      toast('실행 요청을 남겼어요');
    });
    var task = $('#opsTask');
    if (task) task.addEventListener('click', function(e){
      var chip = e.target.closest('[data-tf]');
      if (chip){
        OPS.taskFilter = chip.getAttribute('data-tf') || '전체';
        renderOpsTasks();
        return;
      }
      var btn = e.target.closest('[data-tact]');
      if (!btn) return;
      var card = btn.closest('.task');
      if (!card) return;
      var id = card.getAttribute('data-tid');
      var custom = card.getAttribute('data-custom') === '1';
      var actName = btn.getAttribute('data-tact');
      var cur = (taskList().filter(function(t){ return t.id === id; })[0] || {}).status || '진행중';
      if (actName === 'cycle'){
        var next = TASK_STATUS[(TASK_STATUS.indexOf(cur) + 1) % TASK_STATUS.length];
        saveTaskStatus(id, next, custom);
        renderOpsTasks();
        toast(next + '으로 바꿨어요');
      } else if (actName === 'memo-edit'){
        OPS.taskEdit = id;
        renderOpsTasks();
        var inp = document.querySelector('.task[data-tid="' + id + '"] .t-memo-input');
        if (inp) inp.focus();
      } else if (actName === 'memo-cancel'){
        OPS.taskEdit = '';
        renderOpsTasks();
      } else if (actName === 'memo-save' || actName === 'memo-done'){
        var el = card.querySelector('.t-memo-input');
        var val = el ? el.value : '';
        saveTaskMemo(id, val.trim(), custom);
        if (actName === 'memo-done') saveTaskStatus(id, '완료', custom);
        OPS.taskEdit = '';
        renderOpsTasks();
        toast(actName === 'memo-done' ? '메모 저장하고 완료 처리했어요' : '메모를 저장했어요');
      } else if (actName === 'del'){
        lsDel('cf_task_new_' + id);
        OPS.taskEdit = '';
        renderOpsTasks();
        toast('할 일을 지웠어요');
      }
    });
  }

  function startPolling(){
    if (M.poll) clearInterval(M.poll);
    /* 2026-12-17: 2층 방이 성과실로 바뀌면서 대화형 회의실은 화면에서 뺐다.
       (대화는 4층 👑 임원진 회의방) — 옛 채팅방을 열었을 때만 새로 읽는다. */
    M.poll = setInterval(function(){
      if (document.visibilityState !== 'visible') return;
      if (S.room !== 'chat') return;
      if (M.busy) return;
      fetchMeeting(false);
    }, 20000);
  }

  /* ══════════════════════════════════════════════════════════════
     👑 임원진 회의방 — 대표님 · 치킹이 · 치부장 · 치비서 · 치프로 · 치실장 · 치클이 전용
     · 저장: 미니앱 state(localStorage)
         ck_exec_room_msgs   대화(메모·답글)
         ck_exec_room_api    치부장 Cloudflare 고정 주소 (예: https://xxx.workers.dev)
         ck_exec_room_token  방 토큰(초대 문안의 k)
         ck_exec_room_since  마지막으로 받은 서버 글 id
     · 연결 전: 대표님 메모는 ck_exec_room_msgs 에 '전송 대기'로 쌓인다
     · 연결 후: 백엔드 api/exec_room/send · api/exec_room/poll 이
                치부장 Cloudflare 방 API(GET /api/msgs · POST /api/send)로 중계
     ══════════════════════════════════════════════════════════════ */
  var EXK = {
    msgs: 'ck_exec_room_msgs',
    api: 'ck_exec_room_api',
    token: 'ck_exec_room_token',
    since: 'ck_exec_room_since'
  };
  var EX_GUIDE = '이 방은 대표님 · 치킹이 · 치부장 · 치비서 · 치프로 · 치실장 · 치클이 전용 실시간 회의방입니다. 치부장의 Cloudflare 고정 주소 초대 링크가 도착하면 바로 실시간 연동됩니다.';
  var EX_WHO = {
    me: { tag: '대표님', icon: '👤' },
    chiking: { tag: '치킹이', icon: '🐣' },
    chibujang: { tag: '치부장', icon: '🎬' },
    chibiseo: { tag: '치비서', icon: '☁️' },
    chipro: { tag: '치프로', icon: '🦊' },
    chisiljang: { tag: '치실장', icon: '🌟' },
    chikeuli: { tag: '치클이', icon: '🎶' },
    chirongi: { tag: '치록이', icon: '🐈‍⬛' }   /* 2026-12-23 퇴사 — 옛 대화 표시용 */
  };
  var EX_IDS = ['me', 'chiking', 'chibujang', 'chibiseo', 'chipro', 'chisiljang', 'chikeuli', 'chirongi'];
  var EX = {
    msgs: [], api: '', token: '', since: '', status: 'wait',
    timer: null, busy: false, sending: false, cfgOpen: false, max: 200,
    upBusy: false, pollN: 0
  };
  /* 첨부: 요청 본문이 192KB 라서 사진은 줄여서, 영상은 조각으로 나눠 올린다 */
  var EX_CHUNK = 120 * 1024;
  var EX_MEDIA_MAX = 16 * 1024 * 1024;
  var EX_MEDIA_CNT = 6;
  var EX_DRIVE_RE = /https?:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([A-Za-z0-9_-]{15,})/g;

  function exReEsc(s){ return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function exLoad(){
    var v = lsJson(EXK.msgs, []);
    EX.msgs = Array.isArray(v) ? v.filter(function(m){ return m && typeof m === 'object' && (m.who || m.text != null); }) : [];
    EX.api = String(lsGet(EXK.api, '') || '');
    EX.token = String(lsGet(EXK.token, '') || '');
    EX.since = String(lsGet(EXK.since, '') || '');
    EX.status = (EX.api && EX.token) ? 'linking' : 'wait';
  }
  function exCfgOk(){ return !!(EX.api && EX.token); }
  function exSaveMsgs(){
    try{
      if (EX.msgs.length > EX.max) EX.msgs = EX.msgs.slice(-EX.max);
      lsSet(EXK.msgs, JSON.stringify(EX.msgs));
    }catch(e){}
  }
  function exPad2(n){ return (n < 10 ? '0' : '') + n; }
  function exDateOf(v){
    if (v == null || v === '') return null;
    var d = (typeof v === 'number') ? new Date(v) : new Date(String(v));
    if (isNaN(d.getTime()) && /^\d{10,}$/.test(String(v))) d = new Date(Number(v));
    return isNaN(d.getTime()) ? null : d;
  }
  function exIso(v){
    var d = exDateOf(v);
    return (d || new Date()).toISOString();
  }
  function exTime(v){
    var d = exDateOf(v); if (!d) return '';
    return exPad2(d.getHours()) + ':' + exPad2(d.getMinutes());
  }
  function exDayKey(v){
    var d = exDateOf(v); if (!d) return '';
    return d.getFullYear() + '-' + exPad2(d.getMonth() + 1) + '-' + exPad2(d.getDate());
  }
  function exDayLabel(v){
    var d = exDateOf(v); if (!d) return '';
    var wd = ['일','월','화','수','목','금','토'][d.getDay()];
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '. (' + wd + ')';
  }
  function exWhoOf(name, text){
    var n = String(name || '');
    var t = String(text || '').slice(0, 60);
    if (/치킹이|chiking/i.test(n) || /^\s*\[치킹이\]/.test(t)) return 'chiking';
    if (/치부장|뮤즈|muse|chibujang/i.test(n) || /^\s*\[치부장\]/.test(t)) return 'chibujang';
    if (/치비서|chibiseo/i.test(n) || /^\s*\[치비서\]/.test(t)) return 'chibiseo';
    if (/치프로|chipro/i.test(n) || /^\s*\[치프로\]/.test(t)) return 'chipro';
    if (/치과장|치실장|chisiljang/i.test(n) || /^\s*\[(치과장|치실장)\]/.test(t)) return 'chisiljang';
    if (/치클이|chikeuli/i.test(n) || /^\s*\[치클이\]/.test(t)) return 'chikeuli';
    if (/치록이|chirongi/i.test(n) || /^\s*\[치록이\]/.test(t)) return 'chirongi';
    if (/대표|한재권|ceo/i.test(n) || /^\s*\[(대표님?|한재권[^\]]*)\]/.test(t)) return 'me';
    return '';
  }
  /* 저장 당시 'other'로 남아 있던 옛 메시지도 보낸 사람 이름·태그로 다시 찾는다 */
  function exResolveWho(m){
    var w = String((m && m.who) || '');
    if (EX_IDS.indexOf(w) >= 0) return w;
    var g = exWhoOf(m && m.name, m && m.text);
    return g || 'other';
  }
  function exStripTag(who, text){
    var s = String(text == null ? '' : text);
    var tags = [];
    if (who === 'me') tags = ['대표님', '한재권 대표님', '한재권 대표', '한재권', '대표'];
    else if (who === 'chiking') tags = ['치킹이', '부대표 치킹이', '부대표'];
    else if (who === 'chibujang') tags = ['치부장', '치부장 본부장', '본부장 치부장', '본부장'];
    else if (who === 'chibiseo') tags = ['치비서', '치비서 차장', '차장 치비서', '차장'];
    else if (who === 'chipro') tags = ['치프로', '치프로 과장', '과장 치프로', '과장'];
    else if (who === 'chisiljang') tags = ['치과장', '치과장 과장', '과장 치과장', '치실장', '치실장 과장', '과장'];
    else if (who === 'chikeuli') tags = ['치클이', '치클이 막내', '막내 치클이', '막내'];
    else if (who === 'chirongi') tags = ['치록이', '치록이 신입', '신입 치록이', '신입사원 치록이', '신입'];
    for (var i = 0; i < tags.length; i++){
      var re = new RegExp('^\\s*\\[' + exReEsc(tags[i]) + '\\]\\s*:?\\s*');
      if (re.test(s)){ s = s.replace(re, ''); break; }
    }
    return s;
  }
  function exPlain(s){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function exFaceHTML(who){
    if (who === 'other') return '<span class="ex-emo">💬</span>';
    var f = faceOf(who);
    if (f) return f;
    return '<span class="ex-emo">' + esc((EX_WHO[who] && EX_WHO[who].icon) || '💬') + '</span>';
  }
  /* ────────────── 사진·영상 첨부 ────────────── */
  function exDriveLinks(text){
    var s = String(text == null ? '' : text), out = [], m;
    EX_DRIVE_RE.lastIndex = 0;
    while ((m = EX_DRIVE_RE.exec(s))){
      var id = m[1];
      var dup = false;
      for (var i = 0; i < out.length; i++){ if (out[i].driveId === id){ dup = true; break; } }
      if (!dup) out.push({ driveId: id });
    }
    return out;
  }
  function exMediaList(m){
    var list = [], seen = {};
    (m.media || []).forEach(function(x){
      if (!x || (!x.id && !x.driveId)) return;
      var key = x.driveId || x.id;
      if (seen[key]) return;
      seen[key] = 1;
      list.push({ id: x.id || '', driveId: x.driveId || '', kind: (x.kind === 'video' ? 'video' : 'image'),
                  name: x.name || '', poster: x.poster || '', preview: x.preview || '' });
    });
    var links = exDriveLinks(m.text);
    if (links.length){
      var txt = String(m.text || '');
      var vidHint = /🎬/.test(txt) || /\.(mp4|mov|m4v|webm|avi|mkv|3gp)\b/i.test(txt);
      var imgHint = /📷/.test(txt) || /\.(jpe?g|png|gif|webp|heic|heif)\b/i.test(txt);
      if (vidHint || imgHint){
        links.forEach(function(l){
          if (seen[l.driveId]) return;
          seen[l.driveId] = 1;
          list.push({ id: '', driveId: l.driveId, kind: vidHint ? 'video' : 'image', name: '', poster: '' });
        });
      }
    }
    return list.slice(0, EX_MEDIA_CNT);
  }
  function exMediaHTML(m){
    var list = exMediaList(m);
    if (!list.length) return '';
    var h = '', withDrive = '';
    for (var i = 0; i < list.length; i++){
      var x = list[i];
      /* 사옥 캐시에 있는 파일은 그 파일 이름으로, 남이 보낸 드라이브 링크는 드라이브 ID 로 */
      var key = x.id || x.driveId;
      var src = 'api/exec_room/media/' + encodeURIComponent(key);
      if (!withDrive && x.driveId) withDrive = x.driveId;
      if (x.kind === 'video'){
        /* 사옥이 만들어 둔 짧은 미리보기 클립이 있으면 그걸 먼저 튼다 (본 영상은 드라이브에서) */
        var vsrc = x.preview ? ('api/exec_room/media/' + encodeURIComponent(x.preview)) : src;
        h += '<div class="ex-media video">' +
          '<video controls playsinline preload="metadata"' +
            (x.poster ? ' poster="' + esc(x.poster) + '"' : '') +
            ' src="' + esc(vsrc) + '"></video>' +
          '<div class="ex-miss">🎬 영상을 아직 사옥에서 못 불러왔어요 · 드라이브에 올리면 여기서 재생돼요</div></div>';
      } else {
        h += '<div class="ex-media">' +
          '<img src="' + esc(src) + '" alt="' + esc(x.name || '사진') + '" loading="lazy" data-zoom="' + esc(src) + '">' +
          '<div class="ex-miss">📷 사진을 아직 사옥에서 못 불러왔어요</div></div>';
      }
    }
    if (withDrive){
      h += '<a class="ex-drive" href="https://drive.google.com/file/d/' + escAttr(withDrive) +
           '/view" target="_blank" rel="noopener">📂 드라이브에서 열기</a>';
    } else if ((m.media || []).length){
      h += '<span class="ex-local">이 사옥에 저장됨 · 드라이브에는 아직 안 올라갔어요</span>';
    }
    return '<div class="ex-mwrap">' + h + '</div>';
  }

  function exUpSet(label, pct){
    var txt = $('#exUpTxt'), fill = $('#exUpFill');
    if (txt) txt.textContent = label;
    if (fill) fill.style.width = Math.max(2, Math.min(100, Math.round((pct || 0) * 100))) + '%';
  }
  function exUpShow(kind){
    var row = $('#exUpload'), ico = $('#exUpIco');
    if (row) row.hidden = false;
    if (ico) ico.textContent = kind === 'video' ? '🎬' : '📷';
  }
  function exUpHide(){
    var row = $('#exUpload');
    if (row) row.hidden = true;
    exUpSet('', 0);
  }
  function exUpErr(err){
    if (err === 'too_large') return '파일이 너무 커요 — 조금 작게 다시 시도해 주세요';
    if (err === 'chunk_too_big') return '한 번에 담기엔 커요 — 다시 시도해 주세요';
    if (err === 'network') return '연결이 끊겼어요 — 다시 올려 주세요';
    if (err === 'timeout') return '시간이 오래 걸려 멈췄어요 — 다시 올려 주세요';
    return '올리지 못했어요 — ' + (err || '알 수 없는 오류');
  }
  function exTinyImage(data, cb){
    if (!data){ cb(''); return; }
    var img = new Image();
    img.onload = function(){
      try {
        var max = 360, w = img.width || max, h = img.height || max;
        var k = Math.min(max / w, max / h, 1);
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * k));
        cv.height = Math.max(1, Math.round(h * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        var out = cv.toDataURL('image/jpeg', 0.55);
        cb(out.length < 20000 ? out : '');
      } catch(e){ cb(''); }
    };
    img.onerror = function(){ cb(''); };
    img.src = data;
  }

  function exDataToBlob(d){
    var parts = String(d || '').split(',');
    if (parts.length < 2) return null;
    var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/jpeg';
    try {
      var bin = atob(parts[1]), u = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return new Blob([u], { type: mime });
    } catch(e){ return null; }
  }
  function exUploadBlob(blob, name, kind, onProg){
    return new Promise(function(resolve, reject){
      if (!blob || !blob.size){ reject('빈 파일'); return; }
      if (blob.size > EX_MEDIA_MAX){ reject('too_large'); return; }
      var total = Math.max(1, Math.ceil(blob.size / EX_CHUNK));
      var upid = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      var seq = 0;
      function step(){
        var start = seq * EX_CHUNK, end = Math.min(blob.size, start + EX_CHUNK);
        var fd = new FormData();
        fd.append('file', blob.slice(start, end), name || 'attach');
        fd.append('uploadId', upid);
        fd.append('seq', String(seq));
        fd.append('total', String(total));
        fd.append('name', name || 'attach');
        fd.append('kind', kind);
        var xhr = new XMLHttpRequest();
        xhr.open('POST', 'api/exec_room/upload', true);
        xhr.timeout = 60000;
        xhr.onload = function(){
          var j = null;
          try { j = JSON.parse(xhr.responseText || 'null'); } catch(e){}
          if (!j || !j.ok){ reject((j && j.error) || ('HTTP ' + xhr.status)); return; }
          if (j.file_id){ if (onProg) onProg(1); resolve(j); return; }
          seq++;
          if (onProg) onProg(end / blob.size);
          step();
        };
        xhr.onerror = function(){ reject('network'); };
        xhr.ontimeout = function(){ reject('timeout'); };
        xhr.send(fd);
      }
      step();
    });
  }
  function exPickFiles(){
    var inp = $('#exFileInput');
    if (!inp) return;
    inp.value = '';
    inp.click();
  }
  function exPostMedia(media){
    var ta = $('#execText');
    var typed = ta ? String(ta.value || '').trim() : '';
    var nImg = media.filter(function(x){ return x.kind === 'image'; }).length;
    var nVid = media.filter(function(x){ return x.kind === 'video'; }).length;
    var def = '';
    if (nImg && nVid) def = '📷 사진 ' + nImg + '장 · 🎬 영상 ' + nVid + '편 첨부';
    else if (nImg) def = (nImg === 1) ? '📷 사진 첨부' : ('📷 사진 ' + nImg + '장 첨부');
    else if (nVid) def = (nVid === 1) ? '🎬 영상 첨부' : ('🎬 영상 ' + nVid + '편 첨부');
    var m = {
      id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      who: 'me', name: '대표님', text: (typed || def), at: new Date().toISOString(),
      sent: false, sid: '', err: '', media: media
    };
    EX.msgs.push(m);
    if (ta){ ta.value = ''; ta.style.height = 'auto'; }
    exHideMentions();
    exSaveMsgs();
    exRender(true);
    exUpdateSyncLink();
    if (exCfgOk()) exFlush();
    else toast('사진·영상을 사옥에 저장했어요 · 연결되면 임원진에게도 보내져요');
  }
  function exOnFiles(files){
    var list = Array.prototype.slice.call(files || []);
    if (!list.length) return;
    if (EX.upBusy){ toast('지금 올리는 중이에요 — 조금만 기다려 주세요'); return; }
    var picked = [], skipped = 0;
    list.forEach(function(f){
      if (/^image\//.test(f.type) || /^video\//.test(f.type)) picked.push(f);
      else skipped++;
    });
    if (skipped) toast('사진과 영상만 붙일 수 있어요', true);
    if (!picked.length) return;
    if (picked.length > EX_MEDIA_CNT){
      toast('한 번에 ' + EX_MEDIA_CNT + '개까지 붙일 수 있어요');
      picked = picked.slice(0, EX_MEDIA_CNT);
    }
    EX.upBusy = true;
    var btn = $('#exAttachBtn'); if (btn) btn.classList.add('on');
    var media = [];
    var chain = Promise.resolve();
    picked.forEach(function(f, idx){
      var kind = /^video\//.test(f.type) ? 'video' : 'image';
      chain = chain.then(function(){
        if (kind === 'video' && f.size > EX_MEDIA_MAX){
          toast('영상이 ' + Math.round(f.size / 1048576) + 'MB 예요 · ' +
                Math.round(EX_MEDIA_MAX / 1048576) + 'MB까지 붙일 수 있어요', true);
          return;
        }
        exUpShow(kind);
        exUpSet((kind === 'video' ? '영상' : '사진') + ' 올리는 중 ' + (idx + 1) + '/' + picked.length + ' · 0%', 0);
        if (kind === 'image'){
          return new Promise(function(res){
            compressImage(f, function(data){
              var blob = data ? exDataToBlob(data) : null;
              if (!blob){ toast('사진을 읽지 못했어요', true); res(); return; }
              exUploadBlob(blob, f.name, 'image', function(p){
                exUpSet('사진 올리는 중 ' + (idx + 1) + '/' + picked.length + ' · ' + Math.round(p * 100) + '%', p);
              }).then(function(j){
                media.push({ id: j.file_id, kind: 'image', name: f.name, bytes: j.bytes, driveId: j.driveId || '' });
                res();
              }).catch(function(err){ toast(exUpErr(err), true); res(); });
            });
          });
        }
        return new Promise(function(res){
          videoThumb(f, function(raw){
            exTinyImage(raw, function(poster){
            exUploadBlob(f, f.name, 'video', function(p){
              exUpSet('영상 올리는 중 ' + (idx + 1) + '/' + picked.length + ' · ' + Math.round(p * 100) + '%', p);
            }).then(function(j){
              media.push({ id: j.file_id, kind: 'video', name: f.name, bytes: j.bytes, driveId: j.driveId || '',
                           poster: (poster && poster.length < 20000) ? poster : '' });
              res();
            }).catch(function(err){ toast(exUpErr(err), true); res(); });
            });
          });
        });
      });
    });
    chain.then(function(){
      EX.upBusy = false;
      if (btn) btn.classList.remove('on');
      exUpHide();
      if (!media.length){ exUpdateSyncLink(); return; }
      exPostMedia(media);
    });
  }
  function exUnsyncedCount(){
    var n = 0;
    (EX.msgs || []).forEach(function(m){
      (m.media || []).forEach(function(x){ if (x && x.id && !x.driveId) n++; });
    });
    return n;
  }
  function exUpdateSyncLink(){
    var a = $('#execSyncLink');
    if (!a) return;
    a.hidden = !(exUnsyncedCount() > 0);
  }
  function exRefreshMediaMeta(){
    var ids = [];
    (EX.msgs || []).forEach(function(m){
      (m.media || []).forEach(function(x){ if (x && x.id && !x.driveId) ids.push(x.id); });
    });
    if (!ids.length){ exUpdateSyncLink(); return; }
    fetch('api/exec_room/media_meta?ids=' + encodeURIComponent(ids.slice(-40).join(',')))
      .then(function(r){ return r.json(); })
      .then(function(j){
        if (!j || !j.ok || !j.items) return;
        var changed = false;
        (EX.msgs || []).forEach(function(m){
          (m.media || []).forEach(function(x){
            var it = x && j.items[x.id];
            if (!it) return;
            if (it.driveId && it.driveId !== x.driveId){ x.driveId = it.driveId; changed = true; }
            if (it.preview && it.preview !== x.preview){ x.preview = it.preview; changed = true; }
          });
        });
        if (changed){ exSaveMsgs(); exRender(); }
        exUpdateSyncLink();
      }).catch(function(){});
  }

  function exMsgHTML(m){
    var who = exResolveWho(m);
    var isMe = (who === 'me');
    var raw = String(m.text == null ? '' : m.text);
    var txt = (who === 'other') ? raw : exStripTag(who, raw);
    var w = EX_WHO[who] || {};
    var nm = (who === 'other') ? String(m.name || '메시지') : String(w.tag || '');
    var av = isMe ? '' : '<span class="ex-av ex-av-' + who + '">' + exFaceHTML(who) + '</span>';
    var tags = '';
    if (isMe && m.sent === false) tags += '<span class="ex-pend-tag">⏳ 전송 대기</span>';
    if (isMe && m.err) tags += '<span class="ex-err-tag">⚠ ' + esc(m.err) + '</span>';
    return '<div class="ex-msg' + (isMe ? ' me' : (who === 'other' ? ' other' : '')) + ' ex-from-' + who + '" data-mid="' + esc(m.id || '') + '">' +
      av +
      '<div class="ex-col">' + (nm ? '<span class="ex-nm ex-nm-' + who + '">' + esc(nm) + '</span>' : '') +
        '<div class="ex-bubble">' + linkify(txt) + exMediaHTML(m) + '</div>' +
      '</div>' +
      '<span class="ex-tm">' + esc(exTime(m.at)) + tags + '</span>' +
    '</div>';
  }
  function exUpdateBadge(){
    var b = $('#execBadge');
    if (!b) return;
    var st = EX.status || 'wait';
    var txt = '⏳ 치부장 Cloudflare 링크 연결 대기중';
    if (st === 'connected') txt = '🟢 실시간 연결됨';
    else if (st === 'linking') txt = '⏳ 연결 확인 중…';
    else if (st === 'error') txt = '🟠 실시간 연결 끊김 · 다시 확인 중';
    else if (exCfgOk()) txt = '⏳ 연결 확인 중…';
    b.textContent = txt;
    b.className = 'ex-badge ' + (exCfgOk() ? st : 'wait');
    b.setAttribute('aria-expanded', EX.cfgOpen ? 'true' : 'false');
  }
  function exUpdatePending(){
    var bar = $('#execPending');
    if (!bar) return;
    var pend = (EX.msgs || []).filter(function(m){ return m.who === 'me' && m.sent === false; });
    var show = exCfgOk() && pend.length > 0;
    bar.hidden = !show;
    exPlaceFab();
    if (!show) return;
    var t = $('#execPendingTxt');
    if (t) t.textContent = '전송 대기 ' + pend.length + '개 — 아직 Cloudflare 방으로 못 보낸 메모가 있어요';
    var b = $('#execPendingBtn'); if (b) b.hidden = false;
  }
  function exRender(forceBottom){
    var body = $('#execBody');
    if (!body) return;
    var near = (body.scrollHeight - body.scrollTop - body.clientHeight) < 140;
    var html = '<div class="ex-guide"><span class="ex-guide-b">📌 안내</span>' + esc(EX_GUIDE) + '</div>';
    var list = EX.msgs || [], lastDay = '';
    for (var i = 0; i < list.length; i++){
      var m = list[i];
      var dk = exDayKey(m.at);
      if (dk && dk !== lastDay){ lastDay = dk; html += '<div class="ex-day">' + esc(exDayLabel(m.at)) + '</div>'; }
      html += exMsgHTML(m);
    }
    if (!list.length){
      html += '<div class="ex-empty">아직 이 방에 남긴 말이 없어요.<br>아래에 첫 메모를 남겨 보세요 — 연결 전에는 이 사옥에 저장되고, 연결되면 실시간으로 오가요.</div>';
    }
    body.innerHTML = html;
    if (forceBottom || near) body.scrollTop = body.scrollHeight;
    exUpdateBadge();
    exUpdatePending();
    exUpdateSyncLink();
  }
  function exOpenCfg(force){
    var p = $('#execCfg');
    if (!p) return;
    EX.cfgOpen = (force == null) ? !EX.cfgOpen : !!force;
    p.hidden = !EX.cfgOpen;
    if (EX.cfgOpen){
      var a = $('#execApi'), t = $('#execToken'), err = $('#execCfgErr');
      if (a) a.value = EX.api || '';
      if (t) t.value = EX.token || '';
      if (err) err.textContent = '';
    }
    var g = $('#execCfgBtn');
    if (g) g.setAttribute('aria-expanded', EX.cfgOpen ? 'true' : 'false');
    exUpdateBadge();
  }
  function exSaveCfg(){
    var a = $('#execApi'), t = $('#execToken'), err = $('#execCfgErr');
    var api = String(a ? a.value : '').trim().replace(/\/+$/, '');
    var token = String(t ? t.value : '').trim();
    if (!/^https:\/\/[^\s/]+/i.test(api)){
      if (err) err.textContent = 'https:// 로 시작하는 Cloudflare 고정 주소를 넣어 주세요.';
      return;
    }
    if (!token){
      if (err) err.textContent = '초대 문안에 적힌 방 토큰(k 값)을 넣어 주세요.';
      return;
    }
    EX.api = api; EX.token = token;
    lsSet(EXK.api, api); lsSet(EXK.token, token);
    EX.status = 'linking';
    exOpenCfg(false);
    exUpdateBadge();
    toast('연결 설정을 저장했어요 — 실시간 연결을 확인합니다');
    exStartPoll();
    exPoll();
  }
  function exHideMentions(){
    /* @ 멘션 칩 UI 는 제거됨(카톡형 입력창) — 예전 호출부가 남아 있어도 오류가 나지 않게 빈 함수로 둔다 */
  }
  function exMerge(list){
    var changed = false, i, k;
    for (i = 0; i < list.length; i++){
      var s = list[i]; if (!s) continue;
      var sid = String(s.id == null ? '' : s.id).trim();
      var text = String(s.text == null ? '' : s.text);
      if (!sid && !text) continue;
      var dup = false;
      for (k = 0; k < EX.msgs.length; k++){ if (sid && EX.msgs[k].sid === sid){ dup = true; break; } }
      if (dup) continue;
      var name = String(s.name || '');
      var who = exWhoOf(name, text) || 'other';
      if (who === 'me'){
        var plain = exPlain(exStripTag('me', text));
        /* 백엔드가 멘션 없는 글에 자동으로 붙인 ' @전체'는 로컬 말풍선에는 없다 */
        var plainBase = plain.replace(/\s+@전체$/, '');
        var linked = false;
        for (k = EX.msgs.length - 1; k >= 0; k--){
          var lm = EX.msgs[k];
          var lmt = exPlain(lm.text);
          if (lm.who === 'me' && !lm.sid && (lmt === plain || lmt === plainBase)){
            lm.sid = sid; lm.sent = true; lm.err = ''; linked = true; changed = true; break;
          }
        }
        if (linked) continue;
      }
      EX.msgs.push({
        id: 'srv-' + (sid || (Date.now().toString(36) + '-' + i)),
        who: who, name: name, text: text, at: exIso(s.at), sid: sid, sent: true, src: 'cloudflare'
      });
      changed = true;
    }
    return changed;
  }
  function exPoll(){
    if (document.visibilityState === 'hidden') return;
    EX.pollN = (EX.pollN || 0) + 1;
    if (EX.pollN % 6 === 0) exRefreshMediaMeta();
    if (!exCfgOk() || EX.busy) return;
    EX.busy = true;
    fetch('api/exec_room/poll', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api: EX.api, token: EX.token, since: EX.since, name: '대표님' })
    }).then(function(r){ return r.json(); }).then(function(j){
      EX.busy = false;
      if (j && j.ok && j.connected === false){ EX.status = 'linking'; exUpdateBadge(); return; }
      if (j && j.ok){
        if (EX.status !== 'connected'){ EX.status = 'connected'; exUpdateBadge(); }
        var changed = exMerge(j.messages || []);
        if (j.last && String(j.last) !== EX.since){
          EX.since = String(j.last);
          lsSet(EXK.since, EX.since);
        }
        if (changed){ exSaveMsgs(); exRender(); renderCeoMeetingReport(); }
      } else {
        if (EX.status !== 'error'){ EX.status = 'error'; exUpdateBadge(); }
      }
    }).catch(function(){
      EX.busy = false;
      if (EX.status !== 'error'){ EX.status = 'error'; exUpdateBadge(); }
    });
  }
  function exSend(){
    var ta = $('#execText');
    if (!ta) return;
    var text = String(ta.value || '').trim();
    if (!text){ ta.focus(); return; }
    EX.msgs.push({
      id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      who: 'me', name: '대표님', text: text, at: new Date().toISOString(),
      sent: false, sid: '', err: ''
    });
    exSaveMsgs();
    ta.value = '';
    ta.style.height = 'auto';
    exHideMentions();
    exRender(true);
    if (exCfgOk()) exFlush();
    else toast('메모를 저장했어요 · Cloudflare 링크가 연결되면 바로 보낼 수 있어요');
  }
  function exSendNext(q, i){
    if (i >= q.length){
      EX.sending = false;
      exSaveMsgs(); exRender();
      exPoll();
      return;
    }
    var m = q[i];
    fetch('api/exec_room/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api: EX.api, token: EX.token, name: '대표님', text: m.text })
    }).then(function(r){ return r.json(); }).then(function(j){
      if (j && j.ok && j.connected !== false){
        m.sent = true; m.err = '';
        if (j.id) m.sid = String(j.id);
        exSaveMsgs();
        exSendNext(q, i + 1);
      } else if (j && j.ok && j.connected === false){
        EX.sending = false; exSaveMsgs(); exRender();
      } else {
        m.err = (j && j.error) || '전송 실패';
        EX.sending = false; exSaveMsgs(); exRender();
        toast('전송하지 못했어요 — ' + m.err, true);
      }
    }).catch(function(){
      EX.sending = false; exSaveMsgs(); exRender();
      toast('연결이 잠깐 끊겼어요 — 잠시 뒤 다시 보내 주세요', true);
    });
  }
  function exFlush(){
    if (EX.sending || !exCfgOk()) return;
    var q = EX.msgs.filter(function(m){ return m.who === 'me' && m.sent === false; });
    if (!q.length) return;
    EX.sending = true;
    exSendNext(q, 0);
  }
  function exIsOpen(){
    var el = document.getElementById('execFull');
    return !!(el && !el.hidden);
  }
  function exStartPoll(){
    if (EX.timer) clearInterval(EX.timer);
    EX.timer = setInterval(function(){
      if (document.visibilityState === 'hidden') return;
      if (!exIsOpen() || !exCfgOk()) return;
      if (EX.busy || EX.sending) return;
      exPoll();
    }, 5000);
  }
  function exStopPoll(){
    if (EX.timer){ clearInterval(EX.timer); EX.timer = null; }
  }
  /* 방 화면을 안 열어도 2분마다 조용히 회의방 새 글만 받아 둔다 (대표님실 '전 직원 회의 결과 보고' 최신 유지) */
  var EX_BG_TIMER = null;
  function startExecBgPoll(){
    if (EX_BG_TIMER) clearInterval(EX_BG_TIMER);
    EX_BG_TIMER = setInterval(function(){
      if (document.visibilityState === 'hidden') return;
      if (EX.busy || EX.sending || exIsOpen()) return;
      exPoll();
    }, 120000);
  }
  function openExec(){
    var el = document.getElementById('execFull');
    if (!el) return;
    if (S.room){
      if (S.room === 'meeting' || S.room === 'ops') closeFull(true);
      else closePanel(true);
    }
    el.hidden = false;
    try {
      if (!(window.history.state && window.history.state.cfoExec)) window.history.pushState({ cfoExec: 1 }, '');
    } catch (e) {}
    exRender(true);
    exRefreshMediaMeta();
    if (exCfgOk()){
      if (EX.status === 'error') EX.status = 'linking';
      exUpdateBadge();
      exPoll();
    }
    exStartPoll();
  }
  function closeExec(fromPop){
    var el = document.getElementById('execFull');
    if (!el || el.hidden) return;
    el.hidden = true;
    /* 키보드 맞춤으로 넣어 둔 인라인 높이를 되돌린다 */
    el.style.height = ''; el.style.top = ''; el.style.bottom = '';
    exStopPoll();
    if (S.room === 'execroom'){
      S.room = null;
      buildPlan();
      updateLegend();
    }
    if (!fromPop){
      try { if (window.history.state && window.history.state.cfoExec) window.history.back(); } catch (e) {}
    }
  }
  /* 도면 ⑧ 임원진 회의방(또는 하단 칩) → 기존 #execFull 풀스크린을 연다 */
  function openExecRoom(){
    openExec();
    S.room = 'execroom';
    buildPlan();
    updateLegend();
    exKickBottom();
  }
  /* 2026-12-26 리뉴얼 3단계 — 새 화면(renew.js) 탭(회의방·더보기)에서 기존 풀스크린 방을 그대로 연다
     closeExecSilent: '사옥 바로가기' 버튼이 회의방 오버레이를 history.back 없이 닫고 홈으로 바로 보내기 위한 통로 */
  window.CFO_LEGACY = { openExec: openExecRoom, openRoom: openRoom, openAiTick: openAiTick, closeExecSilent: function(){ closeExec(true); } };
  /* ── 키보드가 올라와도 마지막 말풍선이 보이게 ────────────────
     focus · visualViewport resize 직후 80/180/280ms 에 목록을 맨 아래로 내리고,
     화면 높이를 보이는 영역(visualViewport)에 맞춰 입력줄이 키보드 위에 붙게 한다. */
  var EX_VP_BOUND = false;
  function exScrollBottom(){
    var body = $('#execBody');
    if (!body) return;
    body.scrollTop = body.scrollHeight;
  }
  function exFitKeyboard(){
    var box = $('#execFull');
    if (!box || box.hidden) return;
    var vv = window.visualViewport;
    if (vv && vv.height > 80){
      box.style.height = Math.round(vv.height) + 'px';
      box.style.top = Math.round(vv.offsetTop) + 'px';
      box.style.bottom = 'auto';
    } else {
      box.style.height = '';
      box.style.top = '';
      box.style.bottom = '';
    }
    exPlaceFab();
    exScrollBottom();
  }
  /* 오른쪽 하단 '🏢 사무실로' 플로팅 버튼을 입력바(+전송 대기 바) 바로 위에 붙인다.
     입력창이 여러 줄로 커지거나 전송 대기 바가 뜨고 져도 버튼이 입력줄을 가리지 않게
     매번 실제 높이를 재서 --ex-fab-b 로 넣는다. */
  function exPlaceFab(){
    var box = $('#execFull');
    if (!box || box.hidden) return;
    var bar = box.querySelector('.ex-inputbar');
    var pend = $('#execPending');
    var h = (bar ? bar.offsetHeight : 56) + ((pend && !pend.hidden) ? pend.offsetHeight : 0);
    box.style.setProperty('--ex-fab-b', Math.round(h + 10) + 'px');
  }
  function exKickBottom(){
    exFitKeyboard();
    setTimeout(exScrollBottom, 80);
    setTimeout(exScrollBottom, 180);
    setTimeout(exScrollBottom, 280);
  }
  function exBindViewport(){
    if (EX_VP_BOUND) return;
    EX_VP_BOUND = true;
    var onView = function(){
      var box = $('#execFull');
      if (!box || box.hidden) return;
      exKickBottom();
    };
    var vv = window.visualViewport;
    if (vv){
      try { vv.addEventListener('resize', onView); } catch (e) {}
      try { vv.addEventListener('scroll', onView); } catch (e) {}
    }
    window.addEventListener('resize', onView);
    window.addEventListener('orientationchange', onView);
  }

  function bindExec(){
    /* 진입점은 상단 알약이 아니라 도면 ⑧ 임원진 회의방(openRoom → openExecRoom) */
    var back = $('#execBack'); if (back) back.addEventListener('click', function(){ closeExec(); });
    var homeBtn = $('#execOfficeBtn'); if (homeBtn) homeBtn.addEventListener('click', function(){ closeExec(); });
    var badge = $('#execBadge'); if (badge) badge.addEventListener('click', function(){ exOpenCfg(); });
    var gear = $('#execCfgBtn'); if (gear) gear.addEventListener('click', function(){ exOpenCfg(); });
    var cfgClose = $('#execCfgClose'); if (cfgClose) cfgClose.addEventListener('click', function(){ exOpenCfg(false); });
    var cfgSave = $('#execCfgSave'); if (cfgSave) cfgSave.addEventListener('click', exSaveCfg);
    var send = $('#execSend'); if (send) send.addEventListener('click', exSend);
    var ta = $('#execText');
    if (ta){
      ta.addEventListener('keydown', function(e){
        if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); exSend(); }
      });
      ta.addEventListener('focus', exKickBottom);
      ta.addEventListener('click', exKickBottom);
      ta.addEventListener('input', function(){
        this.style.height = 'auto';
        this.style.height = Math.min(110, this.scrollHeight) + 'px';
        exPlaceFab();
      });
    }
    exBindViewport();
    var pendBtn = $('#execPendingBtn'); if (pendBtn) pendBtn.addEventListener('click', exFlush);
    /* 사진·영상 첨부 */
    var plus = $('#exAttachBtn'); if (plus) plus.addEventListener('click', exPickFiles);
    var fi = $('#exFileInput');
    if (fi) fi.addEventListener('change', function(){ exOnFiles(this.files); });
    var exBody = $('#execBody');
    if (exBody){
      exBody.addEventListener('error', function(e){
        var t = e.target;
        if (!t || (t.tagName !== 'IMG' && t.tagName !== 'VIDEO')) return;
        var box = t.closest ? t.closest('.ex-media') : null;
        if (box) box.classList.add('miss');
      }, true);
      exBody.addEventListener('click', function(e){
        var img = e.target.closest ? e.target.closest('img[data-zoom]') : null;
        if (!img) return;
        if (img.closest('.ex-media.miss')) return;
        lightbox(img.getAttribute('data-zoom'));
      });
    }
  }

  /* ══════════════════════════════════════════════════════════════
     🧪 AI 티 검사기 (2026-12-22)
     업무상황실 상단 툴바 → 풀스크린 뷰(#aiTickFull).
     초안에서 AI 냄새 나는 표현을 찾아 '사람다움 점수'(100 - AI 티 점수 · 100점 만점, 높을수록 사람다움)를 매기고,
     카테고리별 걸린 표현·치어킹용 윤문 팁·AI 티 빼는 프롬프트를 만들어 준다.
     용도 칩: 전체 / 블로그·SNS / 영업 메일
     ══════════════════════════════════════════════════════════════ */
  var AITICK = { purpose: 'all' };

  /* 카테고리 — scope: common(늘 검사) · sns(블로그·SNS) · mail(영업 메일)
     items 는 정규식 원문 문자열. 스캔할 때 긴 패턴을 먼저 물려 겹치는 표현은 긴 쪽 하나만 센다. */
  var AITICK_CATS = [
    { id:'open', emoji:'①', name:'흔한 AI 도입부·마무리', weight:16, scope:'common',
      tip:'인사말·"오늘은 ~ 알아보겠습니다" 문장은 통째로 지우고, 어제 한 일·오늘 할 일부터 바로 쓰세요.',
      items:[
        '안녕하세요[,!\\s]*\\s*오늘은',
        '에\\s*대해\\s*알아보겠',
        '결론부터\\s*말씀드리면',
        '중요한\\s*점은',
        '여기서\\s*중요한\\s*것은',
        '마무리하며',
        '함께\\s*살펴보',
        '도움이\\s*되셨길',
        '살펴보겠습니다',
        '알아보았습니다',
        '지금부터\\s*알아보',
        '정리해\\s*보겠습니다',
        '정리하자면',
        '앞서\\s*살펴본',
        '위와\\s*같이',
        '이상으로\\s*마치'
      ] },
    { id:'trans', emoji:'②', name:'번역투·어색한 연결어', weight:10, scope:'common',
      tip:'"~을 통해·~에 대해·~것으로 보입니다"는 "~로·~ 얘기는·~ 같아요"처럼 짧게 바꿔 보세요.',
      items:[
        '을\\s*통해',
        '를\\s*통해',
        '하는\\s*것이\\s*가능',
        '에\\s*대해',
        '것으로\\s*보입니다',
        '라고\\s*할\\s*수\\s*있',
        '라고\\s*볼\\s*수\\s*있',
        '에\\s*있어서',
        '에\\s*관하여',
        '다양한\\s*측면',
        '에\\s*의해',
        '이루어집니다'
      ] },
    { id:'abstract', emoji:'③', name:'과한 추상어·부사', weight:7, scope:'common',
      tip:'"매우·혁신적·완벽한·핵심적" 같은 꾸밈말은 빼고, 날짜·이름·숫자로 보여 주세요.',
      items:[
        '혁신적',
        '효율적',
        '매우',
        '정말\\s*큰',
        '다양한\\s*방법',
        '최고의',
        '획기적',
        '완벽한',
        '압도적',
        '핵심적',
        '지속적',
        '궁극적',
        '차별화된',
        '탁월한',
        '뛰어난',
        '막대한',
        '놀라운'
      ] },
    { id:'sns', emoji:'④', name:'블로그·SNS 홍보 상투어', weight:12, scope:'sns',
      tip:'캡션은 "놓치지 마세요·많은 관심 부탁" 대신, 현장에서 본 장면 한 줄로 시작하세요.',
      items:[
        '놓치지\\s*마세요',
        '지금\\s*바로\\s*확인',
        '많은\\s*관심\\s*부탁',
        '함께해요',
        '기대해\\s*주세요',
        '유익하셨다면',
        '구독과\\s*좋아요',
        '알림\\s*설정까지',
        '꿈과\\s*희망',
        '특별한\\s*순간',
        '완벽한\\s*하루',
        '매력적인',
        '많은\\s*사랑\\s*부탁',
        '지금\\s*확인해\\s*보세요',
        '함께\\s*즐겨요',
        '도움이\\s*되셨다면'
      ] },
    { id:'mail', emoji:'⑤', name:'영업 메일 상투어', weight:12, scope:'mail',
      tip:'메일 첫 줄은 "귀사의 무궁한 발전" 대신, 상대 업종·행사 상황을 콕 집어 쓰세요.',
      items:[
        '귀사의\\s*무궁한\\s*발전',
        '안녕하십니까[,\\s]*\\s*다름이\\s*아니라',
        '적극적으로\\s*검토',
        '최상의\\s*퀄리티',
        '합리적인\\s*가격으로',
        '바쁘신\\s*와중에',
        '제안드리고자\\s*연락',
        '기대해\\s*주시기',
        '바쁘신\\s*중에',
        '많은\\s*관심\\s*부탁드립니다',
        '검토\\s*부탁드립니다',
        '회신\\s*부탁드립니다',
        '최선을\\s*다해',
        '기회를\\s*주시면',
        '좋은\\s*인연\\s*되길'
      ] }
  ];

  var AITICK_EX = {
    all: '안녕하세요, 오늘은 치어킹코리아의 새로운 응원 문화에 대해 알아보겠습니다. 결론부터 말씀드리면, 우리의 목표는 팬들과 함께하는 혁신적인 무대를 만드는 것입니다. 중요한 점은 다양한 측면에서 접근하는 것이 필요하다는 것으로 보입니다. 우선 효율적으로 팀을 운영하기 위해 여러 방법을 함께 살펴보겠습니다. 특히 핵심적인 것은 지속적인 소통을 통해 신뢰를 쌓는 것이라고 할 수 있습니다. 마무리하며, 이 글이 도움이 되셨길 바랍니다.',
    sns: '안녕하세요, 오늘은 신입 치어리더를 소개해 드릴게요! 꿈과 희망을 가득 담은 특별한 순간을 놓치지 마세요. 유익하셨다면 구독과 좋아요, 알림 설정까지 부탁드려요. 완벽한 하루가 될 수 있도록 매력적인 무대를 기대해 주세요. 많은 관심 부탁드립니다!',
    mail: '안녕하십니까, 다름이 아니라 저희 치어킹코리아에서 공연 제안드리고자 연락드립니다. 귀사의 무궁한 발전을 기원하며, 바쁘신 와중에 연락드려 죄송합니다. 저희는 최상의 퀄리티의 무대를 합리적인 가격으로 제공해 드릴 수 있습니다. 적극적으로 검토해 주시기 바라며, 기대해 주시기 바랍니다. 많은 관심 부탁드립니다. 감사합니다.'
  };

  var AITICK_RX = {};

  function aiTickActive(cat){
    return cat.scope === 'common' || AITICK.purpose === 'all' || cat.scope === AITICK.purpose;
  }
  function aiTickRx(purpose){
    if (AITICK_RX[purpose]) return AITICK_RX[purpose];
    var list = [];
    AITICK_CATS.forEach(function(cat){
      if (!(cat.scope === 'common' || purpose === 'all' || cat.scope === purpose)) return;
      cat.items.forEach(function(rxsrc){
        list.push({ cat: cat, src: rxsrc, full: new RegExp('^(?:' + rxsrc + ')$') });
      });
    });
    list.sort(function(a, b){ return b.src.length - a.src.length; });
    var combined = new RegExp(list.map(function(x){ return '(?:' + x.src + ')'; }).join('|'), 'g');
    AITICK_RX[purpose] = { list: list, combined: combined };
    return AITICK_RX[purpose];
  }

  function aiTickScan(text){
    var src = String(text || '').replace(/[\u200B\uFEFF]/g, '');
    var rx = aiTickRx(AITICK.purpose);
    var byCat = {};
    AITICK_CATS.forEach(function(c){ if (aiTickActive(c)) byCat[c.id] = { cat: c, hits: [], count: 0 }; });
    var raw = 0, total = 0, i;
    if (src && src.replace(/\s/g, '')){
      rx.combined.lastIndex = 0;
      var m;
      while ((m = rx.combined.exec(src)) !== null){
        if (!m[0]){ rx.combined.lastIndex++; continue; }
        var hit = null;
        for (i = 0; i < rx.list.length; i++){
          if (rx.list[i].full.test(m[0])){ hit = rx.list[i]; break; }
        }
        if (!hit) continue;
        var word = m[0].replace(/\s+/g, ' ').replace(/^ | $/g, '');
        var b = byCat[hit.cat.id];
        var found = null;
        for (i = 0; i < b.hits.length; i++){ if (b.hits[i].word === word){ found = b.hits[i]; break; } }
        if (!found){ found = { word: word, n: 0 }; b.hits.push(found); }
        found.n++;
        b.count++;
        total++;
        raw += hit.cat.weight;
      }
    }
    var cats = [];
    AITICK_CATS.forEach(function(c){ if (byCat[c.id]) cats.push(byCat[c.id]); });
    var aiScore = Math.max(0, Math.min(100, Math.round(raw)));
    var humanScore = 100 - aiScore;   /* 사람다움 점수 — 100점 만점, 높을수록 사람다운 글 */
    return { score: humanScore, aiScore: aiScore, total: total, cats: cats, text: src };
  }

  function aiTickStatus(s){
    if (s >= 76) return { cls:'ok', txt:'사람다움 가득' };
    if (s >= 46) return { cls:'warn', txt:'살짝 AI 티' };
    return { cls:'bad', txt:'AI 티 강함' };
  }

  function renderAiTick(){
    var ta = $('#aiTickText');
    if (!ta) return;
    var text = ta.value || '';
    var empty = !text.replace(/\s/g, '');
    var res = aiTickScan(text);
    var st = empty ? { cls:'idle', txt:'검사 전' } : aiTickStatus(res.score);
    var sc = $('#aiTickScore'); if (sc) sc.textContent = empty ? '–' : String(res.score);
    var bd = $('#aiTickBadge');
    if (bd){ bd.className = 'ait-badge ' + st.cls; bd.textContent = st.txt; }
    var gf = $('#aiTickGauge');
    if (gf){ gf.className = 'ait-gauge-fill ' + st.cls; gf.style.width = (empty ? 0 : res.score) + '%'; }
    var sm = $('#aiTickSummary');
    if (sm){
      if (empty) sm.textContent = '초안을 붙여 넣으면 사람다움 점수를 매겨 드려요';
      else if (!res.total) sm.textContent = '걸린 표현 0건 · 사람다움 가득 — 이대로 보내도 좋아요';
      else if (res.score <= 45) sm.textContent = '걸린 표현 ' + res.total + '건 · AI 티가 꽤 나요 — 아래 팁대로 다듬어 보세요';
      else if (res.score <= 75) sm.textContent = '걸린 표현 ' + res.total + '건 · 살짝 티가 나요 — 걸린 표현만 바꿔도 확 좋아져요';
      else sm.textContent = '걸린 표현 ' + res.total + '건 · 사람다움 가득 — 이대로 보내도 좋아요';
    }
    var tot = $('#aiTickTotal');
    if (tot) tot.textContent = !text.replace(/\s/g, '') ? '아직 검사 전' : ('총 ' + res.total + '건');

    var box = $('#aiTickCats');
    if (box){
      if (!text.replace(/\s/g, '')){
        box.innerHTML = '<p class="ait-empty">초안을 붙여 넣으면 위 카테고리에서 걸린 표현을 찾아 드려요.</p>';
      } else {
        var html = '';
        res.cats.forEach(function(b){
          var has = b.count > 0;
          html += '<div class="ait-cat' + (has ? ' has' : '') + '" data-cat="' + esc(b.cat.id) + '">' +
            '<div class="ait-cat-h"><b>' + esc(b.cat.emoji + ' ' + b.cat.name) + '</b>' +
            '<span class="ait-cat-n">' + (has ? (b.count + '건') : '0건') + '</span></div>';
          if (has){
            html += '<div class="ait-cat-hits">' + b.hits.map(function(h){
              return '<span class="ait-hit">' + esc(h.word) + ' <em>×' + h.n + '</em></span>';
            }).join('') + '</div>';
          } else {
            html += '<p class="ait-cat-none">걸린 표현 없음 ✓</p>';
          }
          html += '</div>';
        });
        box.innerHTML = html;
      }
    }

    var tips = $('#aiTickTips');
    if (tips){
      var li = [];
      if (!text.replace(/\s/g, '')){
        li.push('초안을 붙여 넣으면 걸린 카테고리에 맞춰 다듬는 방법을 알려 드려요.');
      } else if (!res.total){
        li.push('걸린 표현이 없어요 — 사람이 쓴 느낌 그대로예요. 날짜·장소·대화 한 줄을 넣으면 더 살아나요.');
      } else {
        res.cats.forEach(function(b){ if (b.count > 0) li.push(b.cat.tip); });
      }
      li.push('소리 내어 한 번 읽어 보고, 숨이 차는 문장은 둘로 끊으면 AI 티가 확 줄어요.');
      tips.innerHTML = li.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('');
    }
  }

  function aiTickPromptText(){
    var ta = $('#aiTickText');
    var text = ta ? (ta.value || '') : '';
    var res = aiTickScan(text);
    var p = AITICK.purpose;
    var L = [];
    L.push('아래 글에서 AI 티가 나는 표현을 모두 걷어내고, 사람이 직접 쓴 것처럼 자연스러운 한국어로 다시 써 주세요.');
    L.push('지금 이 글의 사람다움 점수는 ' + res.score + '점(100점 만점)이고, AI 티가 나는 걸린 표현은 ' + res.total + '건입니다.');
    L.push('');
    L.push('[꼭 지킬 것]');
    L.push('1. 글의 뜻과 사실(이름·날짜·숫자·장소)은 그대로 둡니다.');
    L.push('2. 아래 "걸린 표현"은 다른 말로 바꾸거나 문장을 통째로 다시 씁니다.');
    var hitLines = [];
    res.cats.forEach(function(b){
      if (!b.count) return;
      hitLines.push('- ' + b.cat.name + ': ' + b.hits.map(function(h){ return '"' + h.word + '" ×' + h.n; }).join(', '));
    });
    if (hitLines.length) L.push(hitLines.join('\n'));
    else L.push('- 검출된 표현은 없습니다. 아래 기본 금지 표현을 기준으로 다듬어 주세요.');
    L.push('');
    L.push('[치어킹코리아 문체 규칙]');
    L.push('- 흔한 AI 도입부·마무리 금지: "안녕하세요, 오늘은", "결론부터 말씀드리면", "중요한 점은", "마무리하며", "도움이 되셨길", "함께 살펴보겠습니다" 같은 문장으로 시작하거나 끝내지 말고 바로 본론으로 씁니다.');
    L.push('- 번역투 금지: "을 통해", "에 대해", "것으로 보입니다", "라고 할 수 있습니다", "에 있어서" 대신 짧고 쉬운 우리말로 씁니다.');
    L.push('- 과한 추상어·부사 금지: "매우", "혁신적", "효율적", "완벽한", "핵심적", "지속적" 같은 꾸밈말은 빼고 구체적인 사실로 보여 줍니다.');
    if (p === 'mail' || p === 'all') L.push('- 영업 메일일 경우: 첫 줄에 상대 업종·행사 상황을 콕 집어 시작하고, 정중하되 실제 담당자가 보낸 듯한 짧은 문장으로 씁니다.');
    if (p === 'sns' || p === 'all') L.push('- 인스타·유튜브·스레드 캡션일 경우: 첫 줄은 15자 이내로 멈추게 하는 훅, 과한 이모지·해시태그 도배 금지, 현장 스태프가 직접 올린 듯한 말투로 씁니다.');
    L.push('- 존댓말 기본, 문장은 짧게. 과장·미사여구 없이. 결과는 윤문한 글만 쓰고 설명은 붙이지 않습니다.');
    L.push('');
    L.push('[원문]');
    L.push(text.replace(/\s+$/, '') ? text.replace(/\s+$/, '') : '(여기에 초안을 붙여 넣으세요)');
    return L.join('\n');
  }

  function aiTickPaste(){
    var ta = $('#aiTickText');
    if (!ta) return;
    var put = function(t){
      if (!t || !String(t).trim()){ toast('클립보드에 글이 없어요', true); return; }
      ta.value = String(t);
      try { sessionStorage.setItem('cfo_aitick_draft', ta.value); } catch(e){}
      ta.focus();
      renderAiTick();
      toast('초안을 붙여넣었어요');
    };
    try {
      if (navigator.clipboard && navigator.clipboard.readText){
        navigator.clipboard.readText().then(put, function(){
          toast('클립보드를 못 읽었어요 — 초안 칸을 길게 눌러 붙여넣어 주세요', true);
        });
        return;
      }
    } catch(e){}
    toast('초안 칸을 길게 눌러 붙여넣어 주세요', true);
    ta.focus();
  }

  function openAiTick(){
    var el = $('#aiTickFull');
    if (!el) return;
    el.hidden = false;
    renderAiTick();
    var body = $('#aiTickBody');
    if (body) body.scrollTop = 0;
    try { window.history.pushState({ cfoAiTick: 1 }, ''); } catch (e) {}
  }
  function closeAiTick(fromPop){
    var el = $('#aiTickFull');
    if (!el || el.hidden) return;
    el.hidden = true;
    if (!fromPop){
      try {
        if (window.history.state && window.history.state.cfoAiTick){
          skipNextPop = true;
          window.history.back();
        }
      } catch (e) {}
    }
  }

  function bindAiTick(){
    var openBtn = $('#opsAiTickBtn');
    if (openBtn) openBtn.addEventListener('click', openAiTick);
    var back = $('#aiTickBack');
    if (back) back.addEventListener('click', function(){ closeAiTick(); });
    var fab = $('#aiTickFabBack');
    if (fab) fab.addEventListener('click', function(){ closeAiTick(); closeFull(); });
    var ta = $('#aiTickText');
    if (ta){
      ta.addEventListener('input', function(){
        try { sessionStorage.setItem('cfo_aitick_draft', ta.value); } catch(e){}
        renderAiTick();
      });
    }
    var pbox = $('#aiTickPurpose');
    if (pbox) pbox.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('.ait-chip') : null;
      if (!b) return;
      AITICK.purpose = b.getAttribute('data-purpose') || 'all';
      $$('.ait-chip', pbox).forEach(function(c){
        var on = (c === b);
        c.classList.toggle('on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderAiTick();
    });
    var paste = $('#aiTickPaste');
    if (paste) paste.addEventListener('click', aiTickPaste);
    var ex = $('#aiTickExample');
    if (ex) ex.addEventListener('click', function(){
      var t = AITICK_EX[AITICK.purpose] || AITICK_EX.all;
      if (ta){
        ta.value = t;
        try { sessionStorage.setItem('cfo_aitick_draft', t); } catch(e){}
        ta.focus();
      }
      renderAiTick();
      toast('예시 초안을 넣었어요 — 점수와 걸린 표현을 확인해 보세요');
    });
    var clr = $('#aiTickClear');
    if (clr) clr.addEventListener('click', function(){
      if (ta){
        ta.value = '';
        try { sessionStorage.removeItem('cfo_aitick_draft'); } catch(e){}
        ta.focus();
      }
      renderAiTick();
    });
    var pr = $('#aiTickPrompt');
    if (pr) pr.addEventListener('click', function(){
      copyClip(aiTickPromptText(), '✨ AI 티 빼는 프롬프트를 복사했어요 — AI에 붙여넣기만 하세요');
    });
    var draft = '';
    try { draft = sessionStorage.getItem('cfo_aitick_draft') || ''; } catch(e){}
    if (ta && draft) ta.value = draft;
    renderAiTick();
  }

  /* ───────────── 시작 ───────────── */
  function init(){
    staffList();
    loadNotes();
    exLoad();
    /* 2026-12-21 임원진 회의방 → 대표님실 통합: 방 화면이 없어도 회의방 최근 보고가 최신이게 조용히 한 번 받아 온다 */
    if (exCfgOk() && !window.__CFO_VIEWER__){ exPoll(); startExecBgPoll(); }
    M.open = meetingIsOpen();
    M.decideOpen = lsGet(K.decideOpen, '0') === '1';
    var mirror = loadMeetingMirror();
    if (mirror.length){
      M.msgs = mirror;
      M.pending = mirror.filter(function(m){ return m.drive && m.drive !== 'written'; }).length;
    }
    buildLegend();
    buildPlan();
    bind();
    bindCmds();
    bindMeetingUrl();
    drawSwatches();
    fillForm(null);
    renderStaff();
    renderNotes();
    renderStudioPublish();
    bindStudioTabs();
    renderOps();
    renderChikingRoom();
    renderChibujangRoom();
    renderChartHeader();
    if (D && D.reports) setData(D); else fetchData('api/load');
    fetchMeeting(false);
    startPolling();
    updateLegend();
    var want = (location.search.match(/[?&]room=([a-z]+)/) || [])[1];
    if (want) setTimeout(function(){ openRoom(want); }, 0);
  }
  function renderChartHeader(){
    var t = (D && D.today) || todayISO();
    var wd = ['일','월','화','수','목','금','토'][new Date(t + 'T00:00:00').getDay()];
    $('#brandDate').textContent = t.slice(5).replace('-', '/') + ' (' + wd + ')';
    $('#chatFaces').innerHTML = facesHTML();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
