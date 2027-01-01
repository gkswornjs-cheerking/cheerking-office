/* ⑥ 업무상황실 — 풀스크린.
   미니앱 '치어킹 AI팀 회의실'(b03356fd-d196-4df0-bcb7-b88ff776013b) 의 화면(DOM·CSS·동작)을
   그대로 이 방 안으로 옮겼다. office.css 와 클래스 이름(.btn/.chip/.task/.icard …)이 겹쳐도
   서로 새지 않도록 Shadow DOM 안에 그리고, 조회는 모두 이 shadow root 안에서만 한다.
   데이터는 이 오피스 백엔드(api/load · api/reports)에서 같은 회의실 문서를 읽어 온다. */
(function(){
  'use strict';

  var host = document.getElementById('opsHost');
  var tpl = document.getElementById('opsTpl');
  if (!host || !tpl || !host.attachShadow) return;

  var root;
  try { root = host.attachShadow({ mode: 'open' }); } catch(e){ return; }

  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'ops.css?v=20270102-0155';
  root.appendChild(link);
  root.appendChild(tpl.content.cloneNode(true));

  /* ── 여기서부터는 '치어킹 AI팀 회의실' 화면 코드 ── */

  /* ---------- 데이터 ---------- */
  var MEMBERS = [
    {
      id:'chiking', name:'치킹이', tool:'피클 AI', color:'#F472B6',
      part:'부대표 · 총괄 · 블로그',
      role:'부대표 · 총괄 조율',
      line:'핑크 유니폼에 폼폼 든 여자 치어리더 — 말로 끝내지 않고 전화·메일·일정까지 실제로 해 두는 쪽',
      strong:[
        '총괄 조율 · 일정·예매·세무·메일·공고 감시·사옥 관리',
        '블로그 전담 — 매일 10:30 네이버·구글 발행',
        '전화·예약·드라이브 정리처럼 손이 필요한 일'
      ],
      memo:'급한 연락·전화·예매·세무는 먼저 치킹이한테. 결정이 필요한 건 나한테 물어보고 진행.'
    },
    {
      id:'chibujang', name:'치부장', tool:'뮤즈 AI (Muse)', color:'#3B82F6',
      part:'본부장 · 인스타·영상',
      role:'본부장 — 공식 인스타·스레드 전담',
      line:'금장 견장 재킷에 메가폰 든 남자 응원단장 — 10초 클립을 모아 60초 영상으로 만드는 쪽',
      strong:[
        '공식 인스타(@cheerking_korea)·스레드 전담 — 화·목·일 19:00',
        '영상·이미지 제작(릴스·쇼츠·포스터)',
        '영업 관리'
      ],
      memo:'공식 인스타·스레드 발행과 영상·이미지는 치부장. 클립 원본은 드라이브에 올려두면 좋아.'
    },
    {
      id:'chibiseo', name:'치비서', tool:'ChatGPT (Codex 겸임)', color:'#10B981',
      part:'차장 · 유튜브·카피',
      role:'차장 — 유튜브 전담 (Codex 겸임)',
      line:'안경 쓰고 단정한 여자 치어리더 — 문구를 여러 안으로 뽑고, 긴 대화로 생각을 정리하는 쪽',
      strong:[
        '유튜브 치어킹코리아·치어킹받네 전담 — 월·수·금 쇼츠 / 토 긴 영상 19:00',
        'SNS 카피·BGM 기획',
        'Codex 겸임 — 웹·랜딩페이지·사옥 코드·자동화 스크립트 제작'
      ],
      memo:'유튜브 업로드·문구·웹/자동화 코드는 치비서한테. 문구는 실제로 바로 쓸 수 있게 여러 안으로 받기.'
    },
    {
      id:'chipro', name:'치프로', tool:'클로드 (Claude)', color:'#D97706',
      part:'과장 · 회의·입찰·법률',
      role:'과장 — 전사 회의 전면 참여 · 입찰·제안서·법률',
      line:'안경 쓴 주황 여우 — 모든 회의에 빠짐없이 들어와 계획과 문장을 단단하게 다듬는 쪽',
      strong:[
        '전사 회의 전면 참여 — 영업·공고·대관·행사·수익화 의견 제출',
        '입찰·대형 제안서·계약서·법률 검토',
        '랜딩페이지 기획·B2B 패키지 설계'
      ],
      memo:'큰 건·법률·계약은 치프로 의견을 먼저 들어. 회의 결과는 치어킹회의실의 치프로_* 파일에.'
    },
    {
      id:'chisiljang', name:'치실장', tool:'제미나이 (Gemini)', color:'#8B5CF6',
      part:'과장 · 콘티·B2B',
      role:'과장 — 영상 콘티·B2B 설계 (구 치실장)',
      line:'보라 별 모양의 튼튼한 치어리더 — 인수인계 자료처럼 회사 기준을 문서로 잡아 두는 쪽',
      strong:[
        '영상 콘티 잡기',
        'B2B 패키지 설계',
        '기존 드라이브 자료 선별·편집 원천 소스 발굴'
      ],
      memo:'확정 단가·업무 스타일 기준은 여기서 관리. (2026-12-26 치과장 → 치실장으로 이름 통일)'
    },
    {
      id:'chikeuli', name:'치클이', tool:'Claude Duet', color:'#E87A5D',
      part:'막내 · 기획·영업회신',
      role:'막내 — 영업 메일 회신 체크 · 기획안·제안서(영문 포함) 초안',
      line:'코랄빛 막내 — 두 음표 배지, 영업 메일 회신과 기획안·제안서 초안을 차분히 챙기는 쪽',
      strong:[
        '영업 메일 회신 체크 · 반송·미응답 정리',
        '기획안·영업 제안서(외국계·국제학교 영문 포함) 초안',
        '치어킹회의실 문서 요약 · 정산/미수금 표 · 사전 질문지 준비'
      ],
      memo:'결과물은 치어킹회의실 > 기획안_제안서 폴더에 치클이_YYYYMMDD_제목으로 저장. 메일 발송·SNS·결제는 하지 않아.'
    }
  ];

  var DEFAULT_TASKS = [
    { id:'chiking-1', ai:'chiking', status:'진행중', short:'아침 브리핑',
      title:'매일 오전 10:00 아침 브리핑',
      memo:'자동 진행중 · 치킹이 vs 타 비서 업무·일정·메일 요약 보고' },
    { id:'chiking-2', ai:'chiking', status:'진행중', short:'블로그 포스팅',
      title:'매일 10:30 블로그 포스팅 (화·금 치어킹 공식 블로그 카톡 1:1 링크 포함)',
      memo:'자동 진행중 · 구글 블로그 자동 발행 + 네이버 초안·이미지 준비' },
    { id:'chiking-3', ai:'chiking', status:'진행중', short:'쇼츠·릴스 19시',
      title:'월·수·금 19:00 유튜브 쇼츠 & @cheerking_korea 릴스 루틴',
      memo:'자동 진행중 · 치킹이 기획 → 치부장 릴스/쇼츠 → 치비서 유튜브 업로드' },
    { id:'chiking-4', ai:'chiking', status:'진행중', short:'나라장터 공고 감시',
      title:'평일 09:00 나라장터·지자체 행사 공고 감시',
      memo:'자동 진행중 · 새 공고 뜨면 요약 + 맞춤 제안 기획안 초안까지 보고' },
    { id:'chiking-5', ai:'chiking', status:'진행중', short:'부산 항공권 감시',
      title:'1월 원정 이동 항공권 특가 감시',
      memo:'자동 진행중 · 매일 10:00·20:00 조회해 값이 내려가면 알림' },
    { id:'chiking-6', ai:'chiking', status:'대기', short:'김포 센터 점검',
      title:'센터 대관 공개 전환 확인',
      memo:'대기 이유: 시설 사진과 저녁 수업 시간표를 아직 못 받아 비공개 상태' },
    { id:'chiking-7', ai:'chiking', status:'완료', short:'아이디퍼스트 답변서',
      title:'아이디퍼스트 내용증명 답변서 검토 · 수정본(.hwp/.pdf 3쪽)',
      memo:'완료 · 12/16 17:20 수정본 완성 — 카톡·문자로 PDF 선발송 후 우체국 발송 권장' },
    { id:'chiking-8', ai:'chiking', status:'완료', short:'크리에이티브피엔피 계산서',
      title:'크리에이티브피엔피 앞 전자세금계산서 17,325,000원 발급',
      memo:'완료 · 승인번호 20261216-10261216-72589006 (12/16 18:00 발급)' },
    { id:'chiking-9', ai:'chiking', status:'진행중', short:'부산 브이로그 쇼츠',
      title:'부산 원정 30초 브이로그 쇼츠 1차본 · 채널별 최종 다듬기',
      memo:'진행중 · 9:16 30.2초 1차본 완성(영상 > 완성영상) — 새벽 04:30 회의에서 채널별 최종본 확정' },
    { id:'chiking-10', ai:'chiking', status:'대기', short:'갈곡초·씨름협회',
      title:'용인 갈곡초(12/21 마감) · 대한씨름협회(3.2억, 1/25 마감) 지원 여부 결정',
      memo:'대기 · 치프로 요청 — 대표님 결정 나오면 공고문·첨부 정리 후 제안서 착수' },

    { id:'chibiseo-1', ai:'chibiseo', status:'완료', short:'영업 메일 2건',
      title:'영업 제안 메일 2건 발송 완료',
      memo:'완료됨 · 실제 발송 확인' },
    { id:'chibiseo-2', ai:'chibiseo', status:'완료', short:'수노 요금제',
      title:'수노(Suno) 요금제 정리 완료',
      memo:'완료됨 · 대표님이 직접 정리·해결 완료' },
    { id:'chibiseo-3', ai:'chibiseo', status:'완료', short:'소개서 문구',
      title:'회사소개서·아카데미소개서 문구 다듬기',
      memo:'완료됨 · 회사 자료실에 수정본(pptx) 2종 저장 끝' },

    { id:'chibujang-1', ai:'chibujang', status:'완료', short:'주니어 공연 릴스',
      title:'결혼식 주니어 공연 릴스/쇼츠 완성본',
      memo:'완료됨 · 구글 드라이브 공연 폴더 업로드 끝' },
    { id:'chibujang-2', ai:'chibujang', status:'진행중', short:'60초 홍보영상',
      title:'공연 10초 클립 기반 60초 홍보 영상 제작',
      memo:'진행중 · 드라이브 폰 사진·영상(DriveSyncFiles) 동기화 완료 후 이어 붙이기' },

    { id:'chisiljang-1', ai:'chisiljang', status:'진행중', short:'4대 업무 세팅',
      title:'치어킹코리아 4대 업무 인수인계 내용 세팅',
      memo:'진행중 · 단가·프로젝트·마스코트·업무스타일 기준 정리 중 (치실장 · 과장)' },

    { id:'chipro-1', ai:'chipro', status:'진행중', short:'입찰·제안서 검토',
      title:'전사 회의 전면 참여 — 입찰·대형 제안서·계약·법률 검토',
      memo:'진행중 · 치어킹회의실에 치프로_* 파일로 의견 제출' },
    { id:'chikeuli-1', ai:'chikeuli', status:'진행중', short:'영업 메일·제안서 초안',
      title:'영업 메일 회신 체크 · 기획안·제안서(영문 포함) 초안 · 사전 질문지',
      memo:'진행중 · 치어킹회의실 > 기획안_제안서에 치클이_YYYYMMDD_제목으로 저장' }
  ];

  var STATUS_FLOW = ['진행중', '완료', '대기'];

  /* ---------- 저장 ---------- */
  function sget(k){
    try { return localStorage.getItem(k); } catch(e){ return null; }
  }
  function sset(k, v){
    try { localStorage.setItem(k, v); } catch(e){}
  }
  function sdel(k){
    try { localStorage.removeItem(k); } catch(e){}
  }
  function draft(key, val){
    try {
      if(val === undefined) return sessionStorage.getItem(key);
      sessionStorage.setItem(key, val);
    } catch(e){ return null; }
  }

  function loadCustom(){
    var out = [];
    try {
      for(var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if(k && k.indexOf('ck_custom_task_') === 0){
          try {
            var o = JSON.parse(localStorage.getItem(k));
            if(o && o.id && o.title){ out.push(o); }
          } catch(e){}
        }
      }
    } catch(e){}
    return out;
  }
  var customTasks = loadCustom();

  /* ---------- 상태 ---------- */
  var storedTab = draft('ck_tab');
  /* 2026-12-19 사옥 대다이어트: 상황실은 🚀 실행요청 · 💡 아이디어 2개 탭만 — 기본은 실행요청 */
  var activeTab = (storedTab === 'idea' || storedTab === 'run') ? storedTab : 'run';
  var filter = draft('ck_filter') || '';
  var runFilter = draft('ck_run_filter') || '';   // 🚀 실행요청 상태 필터: '' 전체 | '실행 요청됨' | '진행중' | '완료' | '보관' (2026-12-21)
  var addAi = draft('ck_addai') || 'chiking';

  /* ---------- 유틸 ---------- */
  function $(sel){ return root.querySelector(sel); }
  function esc(s){
    /* 2026-12-30 대표님 지시: 백틱·마크다운 기호·화살표·cr 축약어 방어 정제 */
    var t = String(s == null ? '' : s);
    t = t.replace(/`+/g, '').replace(/\*\*|__/g, '').replace(/^\s{0,3}#{1,6}\s*/gm, '')
         .replace(/\s*(?:→|⇒|➔|➜|⟶)\s*/g, '에서 ').replace(/(\d[\d,\.]*)\s*cr\b/g, '$1 크레딧');
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /* 2026-12-30: href 등 URL 속성값 전용 — plainText 정제를 타지 않는 순수 HTML 속성 이스케이프 */
  function escAttr(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function member(id){
    for(var i = 0; i < MEMBERS.length; i++){ if(MEMBERS[i].id === id) return MEMBERS[i]; }
    return MEMBERS[0];
  }
  function fmtWhen(iso){
    if(!iso) return '';
    var d = new Date(iso);
    if(isNaN(d.getTime())) return '';
    var now = new Date();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    if(d.toDateString() === now.toDateString()) return '오늘 ' + hh + ':' + mm;
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hh + ':' + mm;
  }

  /* ---------- 담당자·제안자 이름 배지 ----------
     👑 임원진 회의방(.ex-nm·.ex-av)과 같은 모양 — 큰 글씨(14px·800) + AI별 컬러 배지 + 그 AI 얼굴 아이콘.
     얼굴은 scene.js 의 OFFICE_SCENE.face(치킹이 핑크·치부장 골드·치비서 구름·치프로 안경 여우·치실장 별·치클이 두 음표 고양이·옛 치록이 번개 고양이)를
     그대로 쓰고, 없을 때만 이모지로 대신한다. */
  var NAME_BADGE_ICON = {
    ceo: '👤', chiking: '🌸', chibujang: '🎬', chibiseo: '☁️',
    chipro: '🦊', chisiljang: '⭐', chikeuli: '🎶', chirongi: '🐈‍⬛'
  };
  function badgeFace(id){
    var key = (id === 'ceo') ? 'ceo' : id;
    try{
      if(window.OFFICE_SCENE && window.OFFICE_SCENE.face){
        var f = window.OFFICE_SCENE.face(key);
        if(f) return f;
      }
    }catch(e){}
    return '<span class="ai-emo">' + (NAME_BADGE_ICON[id] || '💬') + '</span>';
  }
  function nameBadge(id, name){
    var who = String(id || '');
    if(who === 'me') who = 'ceo';
    if(!NAME_BADGE_ICON[who]){
      var nm = String(name || '');
      for(var i = 0; i < PROPOSERS.length; i++){
        if(nm && (PROPOSERS[i].name === nm || nm.indexOf(PROPOSERS[i].name) >= 0)){ who = PROPOSERS[i].id; break; }
      }
    }
    var cls = NAME_BADGE_ICON[who] ? who : 'other';
    return '<span class="ai-nm ai-nm-' + cls + '">' +
      '<span class="ai-av ai-av-' + cls + '" aria-hidden="true">' + badgeFace(who) + '</span>' +
      esc(name || '') + '</span>';
  }

  var toastTimer = null;
  function toast(msg){
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 2000);
  }

  /* ---------- 할 일 읽기/쓰기 ---------- */
  function getTasks(){
    var out = DEFAULT_TASKS.map(function(t){
      var saved = sget('ck_task_status_' + t.id);
      var savedMemo = sget('ck_task_memo_' + t.id);
      var o = {};
      for(var k in t){ if(Object.prototype.hasOwnProperty.call(t, k)) o[k] = t[k]; }
      o.status = STATUS_FLOW.indexOf(saved) >= 0 ? saved : t.status;
      if(savedMemo !== null && savedMemo !== undefined) o.memo = savedMemo;
      o.custom = false;
      return o;
    });
    return out.concat(customTasks.map(function(t){
      var o = {};
      for(var k in t){ if(Object.prototype.hasOwnProperty.call(t, k)) o[k] = t[k]; }
      o.custom = true;
      if(STATUS_FLOW.indexOf(o.status) < 0) o.status = '진행중';
      return o;
    }));
  }
  function saveTaskMemo(id, text){
    var t = findTask(id);
    if(!t) return;
    if(t.custom){
      var o = { id:t.id, ai:t.ai, title:t.title, memo:text, short:t.short, status:t.status, made:t.made };
      sset('ck_custom_task_' + id, JSON.stringify(o));
      customTasks = customTasks.map(function(x){ return x.id === id ? o : x; });
    } else {
      sset('ck_task_memo_' + id, text);
    }
    renderAll();
  }
  function findTask(id){
    var all = getTasks();
    for(var i = 0; i < all.length; i++){ if(all[i].id === id) return all[i]; }
    return null;
  }
  function saveStatus(id, status){
    var t = findTask(id);
    if(!t) return;
    if(t.custom){
      var o = { id:t.id, ai:t.ai, title:t.title, memo:t.memo, short:t.short, status:status, made:t.made };
      sset('ck_custom_task_' + id, JSON.stringify(o));
      customTasks = customTasks.map(function(x){ return x.id === id ? o : x; });
    } else {
      sset('ck_task_status_' + id, status);
    }
    renderAll();
  }
  function cycleStatus(id){
    var t = findTask(id);
    if(!t) return;
    var next = STATUS_FLOW[(STATUS_FLOW.indexOf(t.status) + 1) % STATUS_FLOW.length];
    saveStatus(id, next);
    toast(t.title.slice(0, 14) + (t.title.length > 14 ? '… ' : ' ') + '→ ' + next);
  }
  function toggleDone(id){
    var t = findTask(id);
    if(!t) return;
    var next = t.status === '완료' ? '진행중' : '완료';
    saveStatus(id, next);
    if(next === '완료') toast('완료로 옮겼어요');
  }
  function deleteTask(id){
    sdel('ck_custom_task_' + id);
    customTasks = customTasks.filter(function(x){ return x.id !== id; });
    renderAll();
    toast('할 일을 지웠어요');
  }

  /* ---------- 말풍선 ---------- */
  function bubbleText(){
    var all = getTasks();
    var out = {};
    MEMBERS.forEach(function(m){
      var own = all.filter(function(t){ return t.ai === m.id; });
      var pick = null;
      ['진행중', '대기', '완료'].forEach(function(st){
        if(pick) return;
        for(var i = 0; i < own.length; i++){ if(own[i].status === st){ pick = own[i]; return; } }
      });
      var text = '';
      if(pick){
        text = pick.short || pick.title;
        if(!pick.short && text.length > 13) text = text.slice(0, 13) + '…';
      }
      out[m.id] = text || '쉬는 중';
    });
    return out;
  }

  function renderSummary(){
    var all = getTasks();
    var c = { '진행중':0, '대기':0, '완료':0 };
    all.forEach(function(t){ c[t.status]++; });
    $('#summary').innerHTML =
      '<span class="pill"><b>' + MEMBERS.length + '</b>명</span>' +
      '<span class="pill p"><b>' + c['진행중'] + '</b> 진행중</span>' +
      '<span class="pill w"><b>' + c['대기'] + '</b> 대기</span>' +
      '<span class="pill d"><b>' + c['완료'] + '</b> 완료</span>';
  }

  function renderBubbles(){
    var texts = bubbleText();
    root.querySelectorAll('.bub').forEach(function(b){
      b.querySelector('.what').textContent = texts[b.dataset.ai] || '';
      var on = filter === b.dataset.ai;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.querySelectorAll('.avatar').forEach(function(a){
      a.classList.toggle('on', filter === a.dataset.ai);
    });
  }

  function renderFilters(){
    var html = '<button class="chip" data-filter="" aria-pressed="' + (filter === '' ? 'true' : 'false') + '">전체</button>';
    MEMBERS.forEach(function(m){
      html += '<button class="chip" data-filter="' + m.id + '" aria-pressed="' + (filter === m.id ? 'true' : 'false') + '" style="--c:' + m.color + '">' +
        '<span class="d"></span>' + esc(m.name) + '</button>';
    });
    $('#filters').innerHTML = html;
  }

  /* ---------- 보드 ---------- */
  function statusClass(st){
    if(st === '완료') return 'done';
    if(st === '대기') return 'wait';
    return 'prog';
  }
  function taskCard(t){
    var cls = statusClass(t.status);
    var isDone = t.status === '완료';
    var html = '<article class="task ' + cls + '" data-id="' + esc(t.id) + '" data-custom="' + (t.custom ? '1' : '0') + '">' +
      (isDone ? '<button class="tick" type="button" data-act="tick" aria-label="완료 되돌리기" aria-pressed="true"></button>' : '') +
      '<div class="t-main">' +
        '<h4>' + esc(t.title) + '</h4>' +
        (t.memo ? '<p class="t-memo">' + esc(t.memo) + '</p>' : '') +
        '<div class="t-foot">' +
          (t.status === '진행중'
            ? '<span class="stat prog">' + esc(t.status) + '</span>'
            : '<button class="stat ' + cls + '" type="button" data-act="stat" aria-label="상태 바꾸기">' + esc(t.status) + '<span class="cyc" aria-hidden="true">↻</span></button>') +
          '<button class="btn tiny" type="button" data-act="t-memo-edit">✏️ 메모</button>' +
        '</div>' +
        '<div class="t-memo-edit">' +
          '<textarea rows="2" class="t-memo-input" placeholder="완료 이유나 대기 사유를 직접 적어 두세요">' + esc(t.memo || '') + '</textarea>' +
          '<div class="row">' +
            '<button class="btn tiny" type="button" data-act="t-memo-save">메모만 저장</button>' +
            '<button class="btn tiny primary" type="button" data-act="t-memo-done">✅ 저장 후 완료</button>' +
            '<button class="btn tiny" type="button" data-act="t-memo-cancel">취소</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    if(t.custom){
      html += '<button class="del" type="button" data-act="del" aria-label="이 할 일 지우기">×</button>';
    }
    html += '<div class="delbar"><span>이 할 일 지울까요?</span>' +
      '<button class="btn tiny danger" type="button" data-act="del-yes">지우기</button>' +
      '<button class="btn tiny" type="button" data-act="del-no">취소</button></div>' +
      '</article>';
    return html;
  }

  var boardStat = draft('ck_board_stat') || '';

  function renderBoardFilter(all){
    var host = $('#boardFilter');
    if(!host) return;
    var scoped = filter ? all.filter(function(t){ return t.ai === filter; }) : all;
    var c = { '진행중':0, '대기':0, '완료':0 };
    scoped.forEach(function(t){ if(c[t.status] !== undefined) c[t.status]++; });
    var pills = [
      { id:'', label:'전체 ' + scoped.length },
      { id:'진행중', label:'🔥 진행중 ' + c['진행중'] },
      { id:'대기', label:'⏳ 대기 ' + c['대기'] },
      { id:'완료', label:'✅ 완료 ' + c['완료'] }
    ];
    host.innerHTML = pills.map(function(p){
      return '<button class="rchip" type="button" data-stat="' + esc(p.id) + '" aria-pressed="' + (boardStat === p.id ? 'true' : 'false') + '">' + esc(p.label) + '</button>';
    }).join('');
  }

  function renderBoard(){
    var all = getTasks();
    renderBoardFilter(all);
    var order = { '진행중':0, '대기':1, '완료':2 };
    var list = MEMBERS.filter(function(m){ return !filter || filter === m.id; });
    var host = $('#board');
    var blocks = [];
    list.forEach(function(m){
      var items = all.filter(function(t){
        return t.ai === m.id && (!boardStat || t.status === boardStat);
      }).sort(function(a, b){
        return (order[a.status] || 9) - (order[b.status] || 9);
      });
      if(boardStat && !items.length) return;
      var c = { '진행중':0, '대기':0, '완료':0 };
      all.filter(function(t){ return t.ai === m.id; }).forEach(function(t){ c[t.status]++; });
      var body = items.length
        ? items.map(taskCard).join('')
        : '<p class="empty">아직 올린 일이 없어요. 아래에서 추가해 보세요.</p>';
      blocks.push('<section class="grp" style="--c:' + m.color + '">' +
        '<div class="grp-h">' +
          nameBadge(m.id, m.name) +
          '<span class="grp-role">' + esc(m.tool) + ' · ' + esc(m.part) + '</span>' +
          '<span class="grp-count">' + c['진행중'] + ' 진행 · ' + c['대기'] + ' 대기 · ' + c['완료'] + ' 완료</span>' +
        '</div>' +
        '<div class="cards">' + body + '</div>' +
      '</section>');
    });
    host.innerHTML = blocks.length ? blocks.join('') : '<p class="empty">이 상태에 해당하는 할 일이 아직 없어요.</p>';
  }

  var bfEl = $('#boardFilter');
  if(bfEl){
    bfEl.addEventListener('click', function(e){
      var b = e.target.closest('.rchip');
      if(!b) return;
      boardStat = b.dataset.stat || '';
      draft('ck_board_stat', boardStat);
      renderBoard();
    });
  }

  /* ---------- 역할 ---------- */
  function renderRoles(){
    $('#roles').innerHTML = MEMBERS.map(function(m){
      var saved = sget('ck_role_memo_' + m.id);
      var memo = (saved === null || saved === undefined) ? m.memo : saved;
      var shown = memo && memo.trim() ? esc(memo) : '메모가 비어 있어요.';
      return '<article class="role" data-ai="' + m.id + '" style="--c:' + m.color + '">' +
        '<div class="role-h"><span class="dot"></span><h3>' + esc(m.name) + '</h3>' +
          '<span class="tool">' + esc(m.tool) + '</span>' +
          '<span class="part">' + esc(m.part) + '</span></div>' +
        '<p class="role-job">맡은 일 · ' + esc(m.role) + '</p>' +
        '<p class="role-line">' + esc(m.line) + '</p>' +
        '<ul class="strong">' + m.strong.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '<div class="memo">' +
          '<div class="memo-h"><span>내 메모</span>' +
            '<button class="btn tiny" type="button" data-act="memo-edit">수정</button></div>' +
          '<p class="memo-body">' + shown + '</p>' +
          '<div class="memo-edit">' +
            '<textarea rows="3" class="memo-input" placeholder="이 비서에게 맡길 일, 주의할 점을 적어두세요">' + esc(memo) + '</textarea>' +
            '<div class="row">' +
              '<button class="btn tiny primary" type="button" data-act="memo-save">저장</button>' +
              '<button class="btn tiny" type="button" data-act="memo-cancel">취소</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function renderAll(){
    renderSummary();
    renderBubbles();
    renderFilters();
    renderBoard();
  }

  /* ---------- 탭 ---------- */
  function setTab(name, fromUser){
    activeTab = name;
    draft('ck_tab', name);
    root.querySelectorAll('.tab').forEach(function(b){
      b.setAttribute('aria-selected', b.dataset.tab === name ? 'true' : 'false');
    });
    ['report', 'board', 'idea', 'role', 'detail', 'run'].forEach(function(n){
      var p = root.querySelector('#panel-' + n);
      if(p) p.hidden = (n !== name);
    });
    if(name === 'detail') renderDetails();
    if(name === 'run') renderRuns();
    if(fromUser){
      var t = root.querySelector('.tabs');
      if(t && t.getBoundingClientRect().top < 0){
        t.scrollIntoView({ behavior:'smooth', block:'start' });
      }
    }
  }

  function setFilter(id, fromUser){
    filter = id;
    draft('ck_filter', id);
    renderFilters();
    renderBubbles();
    renderBoard();
    renderRuns();   /* 2026-12-21: 🚀 실행요청도 위 담당자 필터와 함께 걸린다 */
    /* 2026-12-19: '할 일' 탭이 숨겨져 필터를 눌러도 탭을 옮기지 않는다 */
  }

  /* ---------- 추가 폼 ---------- */
  function renderAddPicks(){
    $('#addAi').innerHTML = MEMBERS.map(function(m){
      return '<button class="pick" type="button" data-ai="' + m.id + '" aria-pressed="' + (addAi === m.id ? 'true' : 'false') + '" style="--c:' + m.color + '">' +
        '<span class="d"></span>' + esc(m.name) + '</button>';
    }).join('');
  }

  /* ---------- 업무보고 ---------- */
  var DOC_URL = {
    chiking: 'https://docs.google.com/document/u/0/',
    chibiseo: 'https://docs.google.com/document/u/0/',
    chibujang: 'https://docs.google.com/document/u/0/',
    chisiljang: 'https://docs.google.com/document/u/0/'
  };
  var rptReports = [];
  var rptNote = '';
  var rptAsOf = '';
  var rptOpen = {};          // 펼친 카드 (화면 열 때는 늘 접힌 상태)

  function kstParts(iso){
    var t = Date.parse(iso || '');
    if(isNaN(t)) return null;
    var d = new Date(t + 9 * 3600 * 1000);
    return { y:d.getUTCFullYear(), mo:d.getUTCMonth() + 1, da:d.getUTCDate(), h:d.getUTCHours(), mi:d.getUTCMinutes() };
  }
  function fmtKst(iso){
    var p = kstParts(iso);
    if(!p) return String(iso || '시각 없음');
    var now = kstParts(new Date().toISOString());
    var hh = String(p.h).padStart(2, '0'), mm = String(p.mi).padStart(2, '0');
    if(now && p.y === now.y && p.mo === now.mo && p.da === now.da) return '오늘 ' + hh + ':' + mm;
    return p.mo + '/' + p.da + ' ' + hh + ':' + mm;
  }

  function inlineFmt(s){
    return esc(s).replace(/(https?:\/\/[^\s<>"']+)/g, function(u){
      return '<a class="rp-link" href="' + u + '" target="_blank" rel="noopener">' + u + '</a>';
    });
  }

  function splitChunks(raw){
    var lines = String(raw || '').replace(/\r\n?/g, '\n').split('\n');
    var chunks = [], cur = [];
    for(var i = 0; i < lines.length; i++){
      var ln = lines[i].replace(/[\s\u00a0]+$/, '');
      if(!ln.trim()){
        if(cur.length){ chunks.push(cur); cur = []; }
        continue;
      }
      cur.push(ln);
    }
    if(cur.length) chunks.push(cur);
    return chunks;
  }

  function headingOf(t){
    var s = String(t || '').trim();
    if(!s) return null;
    var m = s.match(/^#{1,6}\s+(.*)$/);
    if(m) return { lv:1, t:m[1].trim() };
    if(/^[①-⑳]/.test(s) && s.length <= 70) return { lv:2, t:s };
    if(/^\d+(\.\d+)*[.)]?\s+\S/.test(s) && s.length <= 70) return { lv:2, t:s };
    if(/^\d+-\d+[.)]?\s+\S/.test(s) && s.length <= 70) return { lv:2, t:s };
    if(s.length <= 22 && !/[.!?。:；]$/.test(s) && s.indexOf('|') < 0 && !/^[-•·*]/.test(s)){
      return { lv:1, t:s };
    }
    return null;
  }

  function endsSentence(s){
    var t = String(s || '').trim();
    if(!t) return true;
    if(/[.!?。:；”"')\]]$/.test(t)) return true;
    return /(다|요|죠|네|함|음|됨|임|까|니|오|지)$/.test(t);
  }

  function reportBlocks(raw){
    var blocks = [];
    splitChunks(raw).forEach(function(lines){
      if(lines.length === 1){
        var h = headingOf(lines[0]);
        if(h){ blocks.push({ t:'h', lv:h.lv, text:h.t }); return; }
      }
      var items = [];
      for(var i = 0; i < lines.length; i++){
        var ln = lines[i];
        var nx = lines[i + 1];
        if(/^\t/.test(ln)){
          var v = ln.replace(/^\t+/, '').trim();
          var last = items[items.length - 1];
          if(last && last.t === 'kv'){ last.v = (last.v + ' ' + v).trim(); }
          else if(last && last.t === 'p'){ last.text = (last.text + ' ' + v).trim(); }
          else { items.push({ t:'p', text:v }); }
          continue;
        }
        if(nx !== undefined && /^\t/.test(nx) && ln.length <= 30){
          items.push({ t:'kv', k:ln.trim(), v:nx.replace(/^\t+/, '').trim() });
          i++;
          continue;
        }
        var bm = ln.match(/^[-•·*]\s+(.*)$/);
        if(bm){ items.push({ t:'li', text:bm[1].trim() }); continue; }
        var hm = headingOf(ln);
        if(hm){ items.push({ t:'h', lv:hm.lv, text:hm.t }); continue; }
        var prev = items[items.length - 1];
        if(prev && prev.t === 'p' && !endsSentence(prev.text)){ prev.text = (prev.text + ' ' + ln.trim()).trim(); }
        else { items.push({ t:'p', text:ln.trim() }); }
      }
      items.forEach(function(it){ blocks.push(it); });
    });
    return blocks;
  }

  function rptWeight(b){
    if(b.t === 'kv') return (b.k || '').length + (b.v || '').length;
    return (b.text || '').length;
  }

  function rptBlockHtml(b, idx){
    if(b.t === 'h'){
      return '<p class="rp-h' + (b.lv === 1 ? ' lv1' : '') + (idx === 0 ? ' first' : '') + '">' + inlineFmt(b.text) + '</p>';
    }
    if(b.t === 'li'){
      return '<p class="rp-li"><span class="b" aria-hidden="true">•</span><span>' + inlineFmt(b.text) + '</span></p>';
    }
    if(b.t === 'kv'){
      return '<div class="rp-kv"><span class="k">' + inlineFmt(b.k) + '</span><span class="v">' + inlineFmt(b.v) + '</span></div>';
    }
    return '<p class="rp-p">' + inlineFmt(b.text) + '</p>';
  }

  function rptMemberOf(ai){
    for(var i = 0; i < MEMBERS.length; i++){ if(MEMBERS[i].id === ai) return MEMBERS[i]; }
    return null;
  }

  /* 비서 한 명 = 카드 한 장. 대표 문서(치어킹회의○○○)를 카드로 쓰고
     같은 비서의 다른 문서는 펼쳤을 때 링크로 보여준다. */
  function rptGroups(){
    var order = MEMBERS.map(function(m){ return m.id; });
    var by = {}, list = [];
    rptReports.forEach(function(r){
      var key = r.ai || r.name || '기타';
      if(!by[key]){ by[key] = { ai:key, name:r.name || '보고서', items:[] }; list.push(by[key]); }
      by[key].items.push(r);
    });
    list.forEach(function(g){
      g.items.sort(function(a, b){
        return String(b.modifiedTime || '').localeCompare(String(a.modifiedTime || ''));
      });
      var main = null;
      for(var i = 0; i < g.items.length; i++){ if(g.items[i].is_main){ main = g.items[i]; break; } }
      g.main = main || g.items[0];
      g.extras = g.items.filter(function(x){ return x !== g.main; });
    });
    list.sort(function(a, b){
      var ia = order.indexOf(a.ai), ib = order.indexOf(b.ai);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return list;
  }

  function rptFull(rep){
    var blocks = reportBlocks(rep.text || '');
    var body = '', i;
    if(!blocks.length){
      body = '<p class="rp-p">' +
        inlineFmt(rep.ok === false ? (rep.note || '본문을 읽지 못했어요') : '아직 적힌 내용이 없어요.') + '</p>';
    } else {
      for(i = 0; i < blocks.length; i++){ body += rptBlockHtml(blocks[i], i); }
    }
    var flag = [];
    if(rep.truncated) flag.push('문서가 길어 앞부분만');
    if(rep.ok === false && rep.note) flag.push(rep.note);
    if(!flag.length && rep.chars) flag.push('전체 ' + Number(rep.chars).toLocaleString() + '자');
    return body + (flag.length ? '<p class="rflag">' + esc(flag.join(' · ')) + '</p>' : '');
  }

  function rptCard(g, opened){
    var rep = g.main;
    var m = rptMemberOf(rep.ai);
    var color = m ? m.color : '#C68A56';
    var sm = rep.summary || {};
    var done = (sm.done || []).filter(function(x){ return !!x; });
    var doing = sm.doing || '';
    var decide = sm.decide || '없음';
    var noDecide = (!decide || decide === '없음');
    var link = rep.webViewLink || DOC_URL[rep.ai] || '';

    var html = '<article class="rcard" style="--c:' + color + '">' +
      '<div class="rcard-h">' +
        nameBadge(rep.ai, m ? m.name : (rep.name || '보고서')) +
        (rep.ok === false ? '<span class="warn">최근 저장본</span>' : '') +
        '<span class="when">' + esc(fmtKst(rep.modifiedTime || rep.modified || '')) + '</span>' +
      '</div>' +
      '<div class="rsum">' +
        '<div class="rrow done"><span class="rk">✅ 한 일</span><div class="rv">' +
          (done.length
            ? done.map(function(t){ return '<span>' + esc(t) + '</span>'; }).join('')
            : '<span class="none">—</span>') +
        '</div></div>' +
        '<div class="rrow doing"><span class="rk">🔄 진행</span><div class="rv">' +
          (doing ? '<span>' + esc(doing) + '</span>' : '<span class="none">—</span>') +
        '</div></div>' +
        '<div class="rrow decide' + (noDecide ? ' none' : '') + '"><span class="rk">👉 결정 필요</span><div class="rv">' +
          '<span>' + esc(noDecide ? '없음' : decide) + '</span>' +
        '</div></div>' +
      '</div>' +
      '<div class="rcard-f">' +
        '<button class="rbtn" type="button" data-act="toggle" data-ai="' + esc(rep.ai) + '" aria-expanded="' + (opened ? 'true' : 'false') + '">' +
          (opened ? '📄 원문 접기' : '📄 원문 전체 보기') + '</button>' +
        (link ? '<a class="rbtn doclink" href="' + escAttr(link) + '" target="_blank" rel="noopener">문서 열기 ↗</a>' : '') +
      '</div>';

    if(opened){
      html += '<div class="rfull">' + rptFull(rep);
      if(g.extras.length){
        html += '<p class="rflag">같은 비서의 다른 문서</p><div class="rxlist">' +
          g.extras.map(function(x){
            var href = x.webViewLink || DOC_URL[x.ai] || '';
            return '<a class="rbtn" href="' + escAttr(href) + '" target="_blank" rel="noopener">' +
              esc(x.title || x.name || '문서') + ' · ' + esc(fmtKst(x.modifiedTime)) + ' ↗</a>';
          }).join('') + '</div>';
      }
      html += '</div>';
    }
    return html + '</article>';
  }

  function renderReport(){
    var host = $('#rptList');
    if(!host) return;
    var groups = rptGroups();
    if(!groups.length){
      host.innerHTML = '<div class="rpt-empty">' +
        esc(rptNote || '보고서 원문은 피클 앱 치어킹사옥의 업무상황실에서 열립니다.') +
        '<br>🔄 새로고침을 누르면 드라이브에서 다시 읽어 와요.</div>';
      $('#rptAsOf').textContent = '치어킹회의실 폴더 · 비서별 보고서';
      return;
    }
    host.innerHTML = groups.map(function(g){ return rptCard(g, !!rptOpen[g.ai]); }).join('');
    $('#rptAsOf').textContent = rptAsOf
      ? ('치어킹회의실 · 마지막 수정 ' + fmtKst(rptAsOf))
      : '치어킹회의실 폴더 · 비서별 보고서';
  }

  /* CHEER FAMILY AI OFFICE 의 api/load 는 summary 대신 done/doing/decide 를,
     doc_ideas 대신 ideas 를 내려 준다 — 화면이 쓰는 모양으로 맞춰 준다. */
  function normalize(d){
    if(!d || !d.reports) return null;
    var out = {
      reports: [],
      doc_ideas: d.doc_ideas || d.ideas || [],
      as_of: d.as_of_iso || d.as_of || '',
      note: d.note || ''
    };
    d.reports.forEach(function(r){
      if(!r || typeof r !== 'object') return;
      var o = {}, k;
      for(k in r){ if(Object.prototype.hasOwnProperty.call(r, k)) o[k] = r[k]; }
      if(!o.summary || typeof o.summary !== 'object'){
        o.summary = {
          done: (r.done || []).filter(function(x){ return !!x; }),
          doing: r.doing || '',
          decide: r.decide || '없음'
        };
      }
      if(!o.modifiedTime) o.modifiedTime = '';
      if(o.is_main === undefined || o.is_main === null) o.is_main = true;
      out.reports.push(o);
    });
    return out;
  }

  function applyReport(raw){
    var d = normalize(raw);
    if(!d || !d.reports) return false;
    rptReports = d.reports;
    rptAsOf = d.as_of || '';
    rptNote = d.note || '';
    docIdeas = d.doc_ideas || [];
    renderReport();
    renderIdeas();
    return true;
  }

  function bootReport(data){
    var init = (data && typeof data === 'object') ? data : window.initialData;
    if(init && typeof init === 'object' && init.reports){
      applyReport(init);
      return;
    }
    renderReport();
    var fail = function(){
      rptNote = '보고서를 불러오지 못했어요. 새로고침을 눌러 주세요.';
      renderReport();
    };
    try {
      fetch('api/load', { cache:'no-store' })
        .then(function(r){ return r.json(); })
        .then(function(d){ if(!applyReport(d)) fail(); }, fail);
    } catch(e){ fail(); }
  }

  $('#rptList').addEventListener('click', function(e){
    var b = e.target.closest('[data-act="toggle"]');
    if(!b) return;
    var ai = b.dataset.ai;
    var card = b.closest('.rcard');
    var groups = rptGroups(), g = null, i;
    for(i = 0; i < groups.length; i++){ if(groups[i].ai === ai) g = groups[i]; }
    if(!card || !g) return;
    rptOpen[ai] = !rptOpen[ai];
    card.outerHTML = rptCard(g, rptOpen[ai]);
  });

  $('#rptRefresh').addEventListener('click', function(){
    if (window.cfoHardRefresh){ window.cfoHardRefresh(); return; }
    var btn = this;
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = '불러오는 중…';
    var done = function(msg){
      btn.disabled = false;
      btn.textContent = label;
      if(msg) toast(msg);
    };
    var fail = function(){ done('새로고침에 실패했어요 — 잠시 뒤 다시'); };
    try {
      fetch('api/reports?refresh=1', { cache:'no-store' })
        .then(function(r){ return r.json(); })
        .then(function(d){
          if(d && d.reports){
            applyReport(d);
            done(d.reports.length ? '보고서를 새로 불러왔어요' : '폴더에 보고서가 아직 없어요');
          } else { done('새로 읽지 못했어요 — 잠시 뒤 다시'); }
        }, fail);
    } catch(e){ fail(); }
  });

  /* ---------- 아이디어 (다섯 명 공유 보드) ---------- */
  var PROPOSERS = [
    { id:'ceo', name:'대표님', color:'#8B5A33' },
    { id:'chiking', name:'치킹이', color:'#F472B6' },
    { id:'chibujang', name:'치부장', color:'#3B82F6' },
    { id:'chibiseo', name:'치비서', color:'#10B981' },
    { id:'chipro', name:'치프로', color:'#D97706' },
    { id:'chisiljang', name:'치실장', color:'#8B5CF6' },
    { id:'chikeuli', name:'치클이', color:'#E87A5D' }
  ];
  /* 2026-12-23 퇴사한 치록이 — 옛 아이디어·기록의 제안자 표시용(새 제안자 목록에는 넣지 않는다) */
  var LEGACY_PROPOSERS = [
    { id:'chirongi', name:'치록이', color:'#5B5BD6' }
  ];
  /* 이름이 바뀐 옛 이름 — 저장된 문서·데이터의 '치과장' 도 치실장으로 보여준다 (2026-12-26) */
  var PROPOSER_ALIAS = { chisiljang: '치과장' };
  var IDEA_STATUS = ['아이디어', '검토중', '실행'];
  var IDEA_SEED_KEY = 'ck_ideas_seed_v2';
  var ideaCat = draft('ck_idea_cat') || 'mini';
  var ideaBy = draft('ck_idea_by') || 'ceo';
  var ideaFilter = draft('ck_idea_filter') || '';
  var ideaCache = [];
  var docIdeas = [];

  var SEED_IDEAS = [
    { id:'s1', by:'chiking', cat:'mini', status:'검토중', text:'원터치 공연 견적 계산기', made:'2026-12-15T01:20:00.000Z' },
    { id:'s2', by:'chiking', cat:'gimpo', status:'아이디어', text:'김포 센터 대관·월세 회수 게이지', made:'2026-12-15T01:21:00.000Z' },
    { id:'s3', by:'chiking', cat:'sales', status:'아이디어', text:'치어킹 경기·출장 보드', made:'2026-12-15T01:22:00.000Z' }
  ];

  function proposerOf(id){
    for(var i = 0; i < PROPOSERS.length; i++){ if(PROPOSERS[i].id === id) return PROPOSERS[i]; }
    return PROPOSERS[0];
  }
  /* ---------- 아이디어 저장 기록 ----------
     카드 하나는 localStorage 의 `ck_idea_<id>` 한 칸에 JSON 하나로 산다.
     그런데 예전 이관 스크립트가 만든 기록은 *칸 이름*과 *기록 안의 id* 가 다르고
     (예: ck_idea_h4760nw 안의 id 는 n4760nw), 문서에서 온 제안은 docKey 로 묶인다.
     id 하나로만 찾던 예전 코드는 그런 카드를 못 찾아 🗑️ 빼기가 먹지 않았다.
     이제는 (1) 저장 칸 이름을 직접 들고 다니고 (2) 같은 아이디어를 docKey·본문 해시로 찾는다. */
  var IDEA_PREFIX = 'ck_idea_';
  var IDEA_RESERVED = { run:1, runs:1, ask:1, detail:1, details:1 };   // 카드가 아닌 배열·단건 키

  function ideaIdentOf(o){
    if(!o) return '';
    return String(o.docKey || '').trim() || ideaKeyOf(o.text);
  }
  function ideaEntries(){
    var out = [], i, k, suffix, raw, o;
    try{
      for(i = 0; i < localStorage.length; i++){
        k = localStorage.key(i);
        if(!k || k.indexOf(IDEA_PREFIX) !== 0) continue;
        suffix = k.slice(IDEA_PREFIX.length);
        if(IDEA_RESERVED[suffix]) continue;
        raw = null; o = null;
        try{ raw = localStorage.getItem(k); o = raw ? JSON.parse(raw) : null; }catch(e){ o = null; }
        if(!o || typeof o !== 'object' || Object.prototype.toString.call(o) === '[object Array]') continue;
        if(!o.text) continue;
        out.push({ key:k, rec:o, ident: ideaIdentOf(o) });
      }
    }catch(e){}
    return out;
  }
  function ideaEntryOfId(id){
    if(!id) return null;
    var list = ideaEntries(), i;
    for(i = 0; i < list.length; i++){ if(list[i].rec.id === id) return list[i]; }
    return null;
  }
  function ideaEntryOf(it){
    if(!it) return null;
    var list = ideaEntries(), i;
    var ident = it.docKey || ideaKeyOf(it.text);
    var text = String(it.text || '').trim();
    for(i = 0; i < list.length; i++){ if(it.id && list[i].rec.id === it.id) return list[i]; }
    for(i = 0; i < list.length; i++){ if(list[i].ident === ident) return list[i]; }
    for(i = 0; i < list.length; i++){ if(String(list[i].rec.text || '').trim() === text) return list[i]; }
    return null;
  }
  function ideaItemOf(id){
    var e = ideaEntryOfId(id);
    return e ? e.rec : null;
  }
  /* 기록 저장 — 칸 이름을 주면 그 칸에, 안 주면 이미 있는 같은 아이디어의 칸에 덮어쓴다. */
  function saveIdeaItem(o, key){
    if(!o || !o.text) return null;
    if(!o.id) o.id = 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
    if(!key){
      var e = ideaEntryOf(o);
      key = e ? e.key : (IDEA_PREFIX + o.id);
    }
    sset(key, JSON.stringify(o));
    return o;
  }

  function seedIdeas(){
    purgePlaceholders();
    if(sget(IDEA_SEED_KEY) === '1') return;
    SEED_IDEAS.forEach(function(it){
      if(sget('ck_idea_' + it.id) === null) saveIdeaItem(it);
    });
    sset(IDEA_SEED_KEY, '1');
  }

  function loadIdeas(){
    var out = [];
    ideaEntries().forEach(function(e){ out.push(e.rec); });   // 숨긴 기록도 함께 — 되돌리기가 이 목록을 쓴다
    out.sort(function(a, b){ return String(b.made || '').localeCompare(String(a.made || '')); });
    return out;
  }

  function renderIdeaBy(){
    $('#ideaBy').innerHTML = PROPOSERS.map(function(p){
      return '<button class="idea-cat" type="button" data-by="' + p.id + '" aria-pressed="' + (ideaBy === p.id ? 'true' : 'false') + '" style="--c:' + p.color + '">' +
        esc(p.name) + '</button>';
    }).join('');
  }
  function renderIdeaFilter(){
    var html = '<button class="chip" data-by="" aria-pressed="' + (ideaFilter === '' ? 'true' : 'false') + '">전체</button>';
    PROPOSERS.forEach(function(p){
      html += '<button class="chip" data-by="' + p.id + '" aria-pressed="' + (ideaFilter === p.id ? 'true' : 'false') + '" style="--c:' + p.color + '">' +
        '<span class="d"></span>' + esc(p.name) + '</button>';
    });
    $('#ideaFilter').innerHTML = html;
  }

  /* 한 목록으로 합친 카드 — 문서에서 온 제안도 내가 적은 메모도 똑같이
     제안자 배지 + 내용 + 별(찜) + 🚀 이거 실행만 보여준다. */
  var PLACEHOLDER_RE = /^치(비서|부장|실장) 자리 — .*고쳐 쓰세요\)$/;
  var ideaById = {};

  function ideaKeyOf(text){
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    var h = 0;
    for(var i = 0; i < s.length; i++){ h = (h * 31 + s.charCodeAt(i)) | 0; }
    return 'h' + (h >>> 0).toString(36);
  }

  // 제안자 찾기: 저장된 id/by, 문서의 ai/name 무엇이 와도 이름으로 맞춘다
  function ideaProposerOf(obj){
    if(!obj) return null;
    var keys = [obj.by, obj.ai];
    for(var i = 0; i < keys.length; i++){
      var k = String(keys[i] || '').trim();
      if(!k) continue;
      for(var j = 0; j < PROPOSERS.length; j++){
        if(PROPOSERS[j].id === k || PROPOSERS[j].name === k) return PROPOSERS[j];
      }
      for(var jl = 0; jl < LEGACY_PROPOSERS.length; jl++){
        if(LEGACY_PROPOSERS[jl].id === k || LEGACY_PROPOSERS[jl].name === k) return LEGACY_PROPOSERS[jl];
      }
    }
    var nm = String(obj.name || obj.title || '');
    for(var m = 0; m < PROPOSERS.length; m++){
      if(nm.indexOf(PROPOSERS[m].name) >= 0) return PROPOSERS[m];
    }
    for(var ml = 0; ml < LEGACY_PROPOSERS.length; ml++){
      if(nm.indexOf(LEGACY_PROPOSERS[ml].name) >= 0) return LEGACY_PROPOSERS[ml];
    }
    for(var a = 0; a < PROPOSERS.length; a++){
      var al = PROPOSER_ALIAS[PROPOSERS[a].id];
      if(al && nm.indexOf(al) >= 0) return PROPOSERS[a];
    }
    return null;
  }

  function whoOf(it){
    var p = ideaProposerOf(it);
    return { id: p ? p.id : '', name: p ? p.name : String(it.name || '회의실'), color: p ? p.color : 'var(--ink3)' };
  }

  // 구글 문서 '아이디어' 칸에서 온 제안 (저장 전 기본 모습)
  function docItems(){
    var out = [], seen = {};
    (docIdeas || []).forEach(function(d){
      var t = String((d && d.text) || '').replace(/\s+/g, ' ').trim();
      if(!t) return;
      var key = ideaKeyOf(t);
      if(seen[key]) return;
      seen[key] = 1;
      var p = ideaProposerOf(d);
      out.push({
        id: 'd' + key, docKey: key, doc: true,
        by: p ? p.id : '',
        name: p ? p.name : String(d.name || d.title || '회의실'),
        cat: '', status: IDEA_STATUS[0], text: t,
        made: String(d.modifiedTime || '')
      });
    });
    return out;
  }

  // 저장본 + 문서 제안을 하나로 합친 목록 (같은 글은 한 장만, 숨긴 글은 문서에서도 안 보인다)
  function ideaAll(){
    var list = ideaEntries();
    var hidden = {}, byKey = {}, out = [], shown = {};
    list.forEach(function(e){
      // 본문 해시도 함께 본다 — 기록의 docKey 와 문서 본문이 어긋나도(문서가 조금 고쳐져도) 같은 글이면 같이 본다
      var hk = ideaKeyOf(e.rec.text);
      if(e.rec.hidden){ hidden[e.ident] = 1; hidden[hk] = 1; }
      if(e.rec.docKey) byKey[String(e.rec.docKey)] = 1;
      byKey[e.ident] = 1;
      byKey[hk] = 1;
    });
    list.forEach(function(e){
      if(hidden[e.ident]) return;      // 같은 아이디어가 다른 칸에 숨김으로 남아 있어도 안 보인다
      if(shown[e.ident]) return;
      shown[e.ident] = 1;
      out.push(e.rec);
    });
    docItems().forEach(function(d){
      if(hidden[d.docKey] || byKey[d.docKey] || shown[d.docKey]) return;
      shown[d.docKey] = 1;
      out.push(d);
    });
    out.sort(function(a, b){ return String(b.made || '').localeCompare(String(a.made || '')); });
    // 🚀 아이디어 실행요청(ck_idea_runs)에 이미 올라간 아이디어는 💡 아이디어 목록에서 뺀다.
    // (다른 스크립트·기기에서 실행요청만 등록된 경우에도 '✅ 실행 요청됨' 카드가 남지 않게)
    var runSet = runKeySet();
    out = out.filter(function(it){ return !inRunSet(it, runSet); });
    return out;
  }

  /* ck_idea_runs 에 이미 올라간 아이디어를 찾는 열쇠 모음 — ideaKey · docKey · ideaId · 본문 해시 */
  function runKeySet(){
    var set = {}, raw = rawRuns();
    for(var i = 0; i < raw.length; i++){
      var n = normalizeRun(raw[i], i);
      if(!n) continue;
      if(n.ideaKey) set[n.ideaKey] = 1;
      if(n.docKey) set[n.docKey] = 1;
      if(n.ideaId) set[n.ideaId] = 1;
      set[ideaKeyOf(n.text)] = 1;
    }
    return set;
  }

  function inRunSet(it, runSet){
    if(!it || !runSet) return false;
    var hk = ideaKeyOf(it.text);
    return !!(runSet[hk] || (it.docKey && runSet[it.docKey]) || (it.id && runSet[it.id]));
  }

  function lastRunText(){
    try {
      var raw = sget('ck_idea_run');
      if(!raw) return '';
      var obj = JSON.parse(raw);
      return (obj && obj.text) ? String(obj.text) : '';
    } catch(e){ return ''; }
  }

  /* 이 아이디어가 🚀 아이디어 실행요청 목록(ck_idea_runs)에 있으면 실행 요청된 것으로 본다 */
  function isRunText(text){
    var key = ideaKeyOf(text);
    var raw = rawRuns();
    for(var i = 0; i < raw.length; i++){
      var n = normalizeRun(raw[i], i);
      if(n && n.ideaKey === key) return true;
    }
    return false;
  }

  /* ---------- 🚀 실행 요청 → 치킹이에게 바로 보내는 prompt: 문구 (2026-12-21) ----------
     '🚀 이거 실행'을 누르면 ck_idea_runs 에 '실행 요청됨'으로 저장한 뒤,
     곧바로 prompt: 링크를 눌러 치킹이 채팅으로
       "상황실 실행 요청: [제목] 바로 배정해서 시작해 줘"
     가 전달되게 한다. (앱 규칙: prompt: 문구는 한 줄·120자 이하·'<' '>' 없이) */
  var RUN_PROMPT_PRE = '상황실 실행 요청: ';
  var RUN_PROMPT_POST = ' 바로 배정해서 시작해 줘';
  function runPromptTitle(text){
    var t = String(text || '').replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim();
    // 아이디어 본문이 "[분류] 제목 — 설명…" 꼴이면 '—' 앞까지가 제목이다
    var cut = t.split(/\s+[—–\-]\s+/)[0];
    if(cut && cut.length >= 4) t = cut;
    var max = 120 - RUN_PROMPT_PRE.length - RUN_PROMPT_POST.length;   // 제목에 쓸 수 있는 글자 수 (95)
    if(t.length > max){
      t = t.slice(0, max - 1).replace(/\s+\S*$/, '');
      t = t.replace(/[\s…]+$/, '') + '…';
    }
    return t || '실행 요청';
  }
  function runPromptText(text){
    return RUN_PROMPT_PRE + runPromptTitle(text) + RUN_PROMPT_POST;
  }
  /* 버튼을 누른 그 제스처 안에서 동적 <a href="prompt:…"> 를 만들어 바로 누른다.
     앱이 prompt: 요청 시트를 띄워 주면 대표님이 보내기만 누르면 된다.
     (시트가 안 뜨는 기기·상황을 위해 실행요청 카드에도 같은 문구 링크를 함께 둔다 — runCard) */
  function sendRunPrompt(text){
    var msg = runPromptText(text);
    try {
      var a = document.createElement('a');
      a.setAttribute('href', 'prompt:' + msg);
      a.setAttribute('aria-hidden', 'true');
      a.tabIndex = -1;
      a.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); }, 1200);
    } catch(e){}
    return msg;
  }

  /* ---------- 🗑️ 빼기 두 번 확인 (2026-12-21) ----------
     대표님이 버튼이 작고 '🚀 이거 실행' 바로 밑에 '🗑️ 빼기'가 붙어 있어 손가락이 크면 잘못 눌릴 수 있다고 하셨다.
     그래서 1) 버튼을 큼직하게(48px) 키워 서로 맞은편으로 멀리 배치하고(ops.css),
            2) 🗑️ 빼기는 누르면 카드 안에 확인판(.iconfirm)이 떠서 '한 번 더' 확인을 눌러야 삭제되게 한다.
     대표님 지시로 '🚀 이거 실행'은 확인 없이 1번 터치로 즉시 실행한다.
     (prompt: 전송(sendRunPrompt)·저장(ck_idea_runs) 동작은 예전 그대로다.) */
  var CONFIRM_Q = {
    'hide':  ['🗑️ 이 아이디어를 목록에서 뺄까요?', '확인을 누르면 💡 아이디어 목록에서 사라져요.', '🗑️ 빼기', true],
    'd-del': ['🗑️ 관심 아이디어에서 뺄까요?', '확인을 누르면 💡 아이디어 목록으로 돌아가요.', '🗑️ 빼기', true],
    'r-del': ['🗑️ 실행요청에서 뺄까요?', '확인을 누르면 💡 아이디어 목록으로 돌아가요.', '🗑️ 빼기', true]
  };
  var CONFIRM_YES_ACT = { 'hide':'hide-yes', 'd-del':'d-del-yes', 'r-del':'r-del-yes' };
  var CONFIRM_BTN_SEL = { 'hide':'[data-act="hide"]', 'd-del':'[data-act="d-del"]', 'r-del':'[data-act="r-del"]' };

  function disarmConfirm(card){
    if(!card) return;
    if(card.__confirmTimer){ clearTimeout(card.__confirmTimer); card.__confirmTimer = 0; }
    var box = card.querySelector('.iconfirm');
    if(box && box.parentNode) box.parentNode.removeChild(box);
    var armed = card.querySelectorAll('.armed');
    for(var i = 0; i < armed.length; i++) armed[i].classList.remove('armed');
    delete card.dataset.armed;
  }

  function armConfirm(card, action){
    if(!card || !CONFIRM_Q[action]) return;
    var host = card.closest('.idea-feed, .detail-feed') || card.parentNode;
    if(host){
      var others = host.querySelectorAll('.icard[data-armed], .dcard[data-armed]');
      for(var i = 0; i < others.length; i++){ if(others[i] !== card) disarmConfirm(others[i]); }
    }
    // 같은 버튼을 빠르게 두 번 누르면 확인이 취소된다 — 두 번 눌러도 실행·삭제되지 않게
    if(card.dataset.armed === action){ disarmConfirm(card); return; }
    disarmConfirm(card);
    card.dataset.armed = action;
    var orig = card.querySelector(CONFIRM_BTN_SEL[action]);
    if(orig) orig.classList.add('armed');
    var q = CONFIRM_Q[action];
    var box = document.createElement('div');
    box.className = 'iconfirm';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', q[0]);
    box.innerHTML =
      '<p class="iconfirm-q"><b>' + q[0] + '</b><span>' + q[1] + '</span></p>' +
      '<div class="iconfirm-row">' +
        '<button class="iconfirm-yes' + (q[3] ? ' danger' : '') + '" type="button" data-act="' + CONFIRM_YES_ACT[action] + '">' + q[2] + '</button>' +
        '<button class="iconfirm-no" type="button" data-act="confirm-cancel">취소</button>' +
      '</div>';
    var foot = card.querySelector('.icard-foot, .dcard-foot');
    if(foot && foot.parentNode){
      foot.parentNode.insertBefore(box, foot.nextSibling);
    } else {
      card.appendChild(box);
    }
    card.__confirmTimer = setTimeout(function(){ disarmConfirm(card); }, 8000);
    try { if(box.scrollIntoView) box.scrollIntoView({ block:'nearest', behavior:'smooth' }); } catch(e){}
  }

  function doIdeaRun(rc, ri){
    // 🚀 이거 실행 — 카드를 🚀 아이디어 실행요청 탭으로 옮겨 '실행 요청됨'으로 저장하고,
    // 곧바로 prompt: 링크를 눌러 치킹이 채팅으로 실행 요청 메시지를 띄운다 (2026-12-21)
    var runItem = addRunFromIdea(ri);
    if(!runItem){
      toast('옮기지 못했어요');
      return;
    }
    // 💡 아이디어 목록에서 즉시 빠진다 (카드 돔도 바로 치우고, ck_idea_runs 에 오른 아이디어는 renderIdeas 가 다시 그리지 않는다)
    if(rc && rc.parentNode) rc.parentNode.removeChild(rc);
    renderIdeas();
    renderRuns();           // 실행요청 카드 + 탭 배지 갱신
    sendRunPrompt(runItem.text || (ri && ri.text) || '');   // ⚡ 확인을 누른 그 제스처 안에서 치킹이에게 prompt: 실행 요청
    // 보던 탭은 그대로 — 자동으로 탭을 바꾸지 않는다
    toast('🚀 실행 요청됨 · 치킹이에게 보내는 시트가 떴어요');
  }

  function doIdeaHide(rc, ri){
    if(!ri) return;
    if(!ideaTouch(ri, { hidden: true })){ toast('빼지 못했어요'); return; }
    renderIdeas();
    toast('🗑️ 목록에서 뺐어요');
  }

  function ideaCard(it){
    var who = whoOf(it);
    var on = it.status !== IDEA_STATUS[0];
    var ran = isRunText(it.text);
    return '<article class="icard" data-id="' + esc(it.id) + '" style="--c:' + who.color + '">' +
      '<div class="icard-top">' +
        nameBadge(who.id, who.name) +
        '<button class="istar' + (on ? ' on' : '') + '" type="button" data-act="star" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + (on ? '찜 풀기' : '찜하기') + '">' + (on ? '⭐' : '☆') + '</button>' +
      '</div>' +
      '<p class="itxt">' + esc(it.text) + '</p>' +
      '<div class="icard-foot">' +
        '<button class="run-link' + (ran ? ' done' : '') + '" type="button" data-act="run" title="누르면 실행 요청됨으로 저장하고 치킹이에게 바로 보냅니다">' + (ran ? '✅ 실행 요청됨' : '🚀 이거 실행') + '</button>' +
        '<a class="run-link" data-act="detail" href="prompt:치어킹 AI팀 회의실에서 방금 고른 아이디어 더 자세히 설명해 줘!">🔍 더 자세히 설명</a>' +
        '<button class="run-link" type="button" data-act="ask-open">✍️ 대표님의견</button>' +
        '<button class="run-link" type="button" data-act="hide">🗑️ 빼기</button>' +
      '</div>' +
      '<div class="iask-edit">' +
        '<textarea rows="2" class="iask-input" placeholder="대표님 의견이나 지시를 남겨 주세요"></textarea>' +
        '<div class="row">' +
          '<a class="btn tiny primary run-link" data-act="ask-send" href="prompt:치어킹 AI팀 회의실 아이디어에 대해 방금 적은 대표님 의견 반영해 줘!">📨 의견 보내기</a>' +
          '<button class="btn tiny" type="button" data-act="ask-cancel">취소</button>' +
        '</div>' +
      '</div>' +
      '</article>';
  }

  function renderIdeas(){
    var all = ideaAll();
    ideaCache = all;
    ideaById = {};
    all.forEach(function(it){ ideaById[it.id] = it; });

    var c = { '아이디어':0, '찜':0 };
    all.forEach(function(it){ if(it.status !== IDEA_STATUS[0]) c['찜']++; else c['아이디어']++; });
    $('#ideaSub').textContent = '아이디어 ' + c['아이디어'] + ' · ⭐ 찜 ' + c['찜'];

    renderIdeaFilter();

    var list = all.filter(function(it){ return !ideaFilter || it.by === ideaFilter; });
    var host = $('#ideaFeed');
    if(!host) return;
    if(!list.length){
      host.innerHTML = '<div class="rpt-empty">' +
        (all.length ? (proposerOf(ideaFilter).name + '이 제안한 아이디어는 아직 없어요.')
                    : '아직 모인 아이디어가 없어요.<br>회의실 문서에 아이디어를 적거나 ＋ 직접 메모로 붙여 보세요.') +
        '</div>';
      return;
    }
    host.innerHTML = list.map(ideaCard).join('') +
      '<a class="idea-doclink" href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener">📁 치어킹회의실 문서에서 보기 ↗</a>';
  }

  // 별을 누르면 내 저장본이 된다 (문서 카드는 이때 처음 저장된다)
  // 문서 원본은 건드리지 않고, 같은 글은 docKey 로 묶어 한 장만 보이게 한다.
  function ideaTouch(it, over){
    if(!it) return null;
    var text = String(it.text || '').trim();
    if(!text) return null;
    var ident = it.docKey || ideaKeyOf(text);
    var hit = ideaEntryOf(it);
    var o, key;
    if(hit){
      o = hit.rec;
      key = hit.key;                        // 원래 저장된 칸에 그대로 덮어쓴다 (칸 이름과 id 가 달라도)
      if(it.docKey && !o.docKey) o.docKey = it.docKey;
    } else {
      o = {
        id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        by: it.by || ideaBy,
        cat: it.cat || ideaCat,
        status: it.status || IDEA_STATUS[0],
        text: text,
        made: it.made || new Date().toISOString()
      };
      if(it.docKey || it.doc) o.docKey = it.docKey || ident;
      key = IDEA_PREFIX + o.id;
    }
    if(over){ for(var k in over){ if(Object.prototype.hasOwnProperty.call(over, k)) o[k] = over[k]; } }
    saveIdeaItem(o, key);
    // 숨김은 같은 아이디어의 다른 칸까지 함께 — 새로고침 뒤에 다시 살아나지 않게 한다
    if(over && over.hidden){
      var byRun = Object.prototype.hasOwnProperty.call(over, 'hiddenByRun');
      var byDetail = Object.prototype.hasOwnProperty.call(over, 'hiddenByDetail');
      var hk = ideaKeyOf(text);
      ideaEntries().forEach(function(e2){
        if(e2.key === key || e2.rec.hidden) return;
        if(e2.ident !== ident && ideaKeyOf(e2.rec.text) !== hk) return;
        e2.rec.hidden = true;
        if(byRun) e2.rec.hiddenByRun = over.hiddenByRun;
        if(byDetail) e2.rec.hiddenByDetail = over.hiddenByDetail;
        saveIdeaItem(e2.rec, e2.key);
      });
    }
    return o;
  }

  function purgePlaceholders(){
    // 예전에 깔아 둔 '치비서 자리 — …' 빈 자리 카드를 저장본에서 지운다
    ideaEntries().forEach(function(e){
      if(PLACEHOLDER_RE.test(String((e.rec && e.rec.text) || '').trim())) sdel(e.key);
    });
  }

  function addIdea(text, by, cat, status){
    var t = String(text || '').trim();
    if(!t) return null;
    var id = 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
    var o = { id:id, by:by, cat:cat, status:status || IDEA_STATUS[0], text:t, made:new Date().toISOString() };
    saveIdeaItem(o);
    return o;
  }

  function setIdeaForm(open){
    var f = $('#ideaAdd');
    if(!f) return;
    if(open){ f.removeAttribute('hidden'); } else { f.setAttribute('hidden', ''); }
    var b = $('#ideaNewToggle');
    if(b){
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.textContent = open ? '− 메모 접기' : '＋ 직접 메모';
    }
  }

  function saveNewIdea(){
    var el = $('#ideaText');
    var v = (el.value || '').trim();
    if(!v){
      toast('아이디어를 한 줄 적어 주세요');
      el.focus();
      return;
    }
    addIdea(v, ideaBy, ideaCat, IDEA_STATUS[0]);
    el.value = '';
    if(ideaFilter){ ideaFilter = ''; draft('ck_idea_filter', ''); }
    setIdeaForm(false);
    renderIdeas();
    toast(proposerOf(ideaBy).name + ' 제안으로 붙였어요');
  }

  $('#ideaBy').addEventListener('click', function(e){
    var b = e.target.closest('.idea-cat');
    if(!b) return;
    ideaBy = b.dataset.by;
    draft('ck_idea_by', ideaBy);
    renderIdeaBy();
  });

  $('#ideaFilter').addEventListener('click', function(e){
    var b = e.target.closest('.chip');
    if(!b) return;
    ideaFilter = b.dataset.by || '';
    draft('ck_idea_filter', ideaFilter);
    renderIdeas();
  });

  $('#ideaNewToggle').addEventListener('click', function(){
    var f = $('#ideaAdd');
    var open = f && f.hasAttribute('hidden');
    setIdeaForm(!!open);
    if(open && $('#ideaText')) $('#ideaText').focus();
  });

  $('#ideaClose').addEventListener('click', function(){ setIdeaForm(false); });

  $('#ideaAdd').addEventListener('submit', function(e){ e.preventDefault(); saveNewIdea(); });

  $('#ideaSave').addEventListener('click', saveNewIdea);

  // 카드는 어느 출처든 똑같이 동작한다: 별 하나로 찜하기/풀기,
  // 🚀 이거 실행은 1번 터치로 즉시 실행, 🗑️ 빼기는 카드 안 확인판(.iconfirm)에서 한 번 더 확인한 뒤 삭제한다 (2026-12-21)
  $('#ideaFeed').addEventListener('click', function(e){
    var cancelBtn = e.target.closest('[data-act="ask-cancel"]');
    if(cancelBtn){
      var ac = cancelBtn.closest('.icard');
      if(ac) ac.classList.remove('asking');
      return;
    }
    // 확인판 — 취소 / 확인
    if(e.target.closest('[data-act="confirm-cancel"]')){
      disarmConfirm(e.target.closest('.icard'));
      return;
    }
    var yesBtn = e.target.closest('.iconfirm-yes');
    if(yesBtn){
      var yc = yesBtn.closest('.icard');
      var yi = yc ? ideaById[yc.dataset.id] : null;
      var yact = yesBtn.dataset.act || '';
      if(yact === 'hide-yes'){
        if(yc && yi){ disarmConfirm(yc); doIdeaHide(yc, yi); }
      }
      return;
    }
    var run = e.target.closest('.run-link');
    if(run){
      var act = run.dataset.act || 'run';
      var rc = run.closest('.icard');
      var ri = rc ? ideaById[rc.dataset.id] : null;
      if(act === 'ask-open'){
        if(!rc) return;
        disarmConfirm(rc);
        rc.classList.add('asking');
        var qi = rc.querySelector('.iask-input');
        if(qi) qi.focus();
        return;
      }
      if(act === 'ask-send'){
        disarmConfirm(rc);
        var qval = rc ? ((rc.querySelector('.iask-input') || {}).value || '').trim() : '';
        if(!qval){
          e.preventDefault();
          toast('대표님 의견을 먼저 적어 주세요');
          var qi2 = rc ? rc.querySelector('.iask-input') : null;
          if(qi2) qi2.focus();
          return;
        }
        var ad = addDetailFromIdea(ri, 'ask', qval);
        if(!ad){ toast('옮기지 못했어요'); return; }
        toast('📌 관심 아이디어 탭으로 옮기고 대표님 의견을 보냈어요!');
        // prompt: 링크 기본 동작(요청 시트)이 끝난 뒤에 목록에서 빼고 관심 아이디어 배지만 올린다
        // (보던 탭은 그대로 — 자동으로 탭을 바꾸지 않는다)
        setTimeout(function(){ renderIdeas(); renderDetails(); }, 0);
        return;
      }
      if(act === 'hide'){
        if(!ri) return;
        armConfirm(rc, 'hide');          // 한 번 더 확인
        return;
      }
      if(act === 'detail'){
        disarmConfirm(rc);
        var dd = addDetailFromIdea(ri, 'detail', '');
        if(!dd){ toast('옮기지 못했어요'); return; }
        toast('📌 관심 아이디어 탭으로 옮기고 ' + whoOf(ri).name + '한테 자세한 설명 요청했어요!');
        // prompt: 링크 기본 동작(요청 시트)이 끝난 뒤에 목록에서 빼고 관심 아이디어 배지만 올린다
        // (보던 탭은 그대로 — 자동으로 탭을 바꾸지 않는다)
        setTimeout(function(){ renderIdeas(); renderDetails(); }, 0);
        return;
      }
      if(act === 'run'){
        if(!ri) return;
        disarmConfirm(rc);
        // 대표님 지시(2026-12-21): 🚀 이거 실행은 확인창 없이 1번 터치로 즉시 실행한다
        doIdeaRun(rc, ri);
        return;
      }
      return;
    }
    var b = e.target.closest('[data-act="star"]');
    if(!b) return;
    var card = e.target.closest('.icard');
    if(!card) return;
    disarmConfirm(card);
    var it = ideaById[card.dataset.id];
    if(!it) return;
    var on = it.status !== IDEA_STATUS[0];
    var next = on ? IDEA_STATUS[0] : IDEA_STATUS[1];
    if(!ideaTouch(it, { status: next })){ toast('저장하지 못했어요'); return; }
    renderIdeas();
    toast(on ? '찜을 풀었어요' : '⭐ 찜했어요');
  });

  /* ---------- 📌 관심 아이디어 (상세설명·대표님의견 답변) ----------
     💡 아이디어에서 '🔍 더 자세히 설명'이나 '✍️ 대표님의견 → 📨 의견 보내기'를 누르면
     그 아이디어는 이 탭으로 옮겨 온다(아이디어 목록에서는 hidden 처리해 중복으로 남지 않는다).
     (저장 구조·kind:'ask' 는 예전 '질문하기' 그대로 — 기존 ck_idea_details 데이터와 호환된다.)
     저장은 ck_idea_details 하나의 키에 JSON 배열로 한다.
     항목 모양: { id, by, byName, text, kind:'detail'|'ask', question,
                 status:'답변 대기'|'답변 완료', answer, requestedAt, answeredAt,
                 ideaId, docKey, ideaKey }
     치킹이가 ck_idea_details 의 answer(와 status:'답변 완료', answeredAt)를 채워 넣으면
     이 화면에 그대로 읽힌다. */
  var DETAIL_KEY = 'ck_idea_details';

  function rawDetails(){
    var raw = sget(DETAIL_KEY);
    if(!raw) return [];
    try {
      var a = JSON.parse(raw);
      return Array.isArray(a) ? a.filter(function(x){ return x && typeof x === 'object'; }) : [];
    } catch(e){ return []; }
  }
  function saveRawDetails(arr){ sset(DETAIL_KEY, JSON.stringify(arr || [])); }

  function normalizeDetail(o, i){
    if(!o || typeof o !== 'object') return null;
    var text = String(o.text || o.idea || o.title || '').trim();
    if(!text) return null;
    var answer = String(o.answer || o.detail || o.explanation || '').trim();
    var st = String(o.status || '').trim();
    var done = (st === '답변 완료' || st === '완료' || st === 'answered' || !!answer);
    var id = String(o.id || ('dt' + i));
    return {
      id: id,
      by: String(o.by || ''),
      byName: String(o.byName || ''),
      text: text,
      kind: o.kind === 'ask' ? 'ask' : 'detail',
      question: String(o.question || '').trim(),
      answer: answer,
      status: done ? '답변 완료' : '답변 대기',
      requestedAt: String(o.requestedAt || o.ts || o.made || ''),
      answeredAt: String(o.answeredAt || ''),
      ideaId: String(o.ideaId || ''),
      docKey: String(o.docKey || ''),
      ideaKey: String(o.ideaKey || ideaKeyOf(text))
    };
  }

  function loadDetails(){
    var out = [];
    rawDetails().forEach(function(o, i){
      var d = normalizeDetail(o, i);
      if(d) out.push(d);
    });
    out.sort(function(a, b){ return String(b.requestedAt || '').localeCompare(String(a.requestedAt || '')); });
    return out;
  }

  function detailWho(d){
    var p = ideaProposerOf({ by: d.by, name: d.byName });
    if(p) return { id: p.id, name: p.name, color: p.color };
    return { id: '', name: d.byName || d.by || '회의실', color: 'var(--ink3)' };
  }

  // "치비서가" / "치부장이" / "치프로가" — 이름 끝 글자의 받침에 맞춰 조사 '이/가'를 붙인다
  function nameWithGa(name){
    var n = String(name || '');
    if(!n) return '';
    var c = n.charCodeAt(n.length - 1);
    var hasFinal = (c >= 0xAC00 && c <= 0xD7A3) && ((c - 0xAC00) % 28) !== 0;
    return n + (hasFinal ? '이' : '가');
  }

  /* 아이디어를 📌 관심 아이디어로 옮기고 💡 아이디어 목록에서는 숨긴다.
     같은 아이디어로 같은 종류의 요청이 아직 답변 대기 중이면 그 항목을 갱신한다. */
  function addDetailFromIdea(ri, kind, question){
    if(!ri) return null;
    var now = new Date().toISOString();
    var who = whoOf(ri);
    var text = String(ri.text || '').trim();
    if(!text) return null;
    var key = ideaKeyOf(text);
    var p = ideaProposerOf(ri);
    var raw = rawDetails();
    var foundIdx = -1, i, n;
    for(i = 0; i < raw.length; i++){
      n = normalizeDetail(raw[i], i);
      if(!n) continue;
      if(n.ideaKey === key && n.kind === kind && n.status !== '답변 완료'){ foundIdx = i; break; }
    }
    var item;
    if(foundIdx >= 0){
      item = raw[foundIdx];
      if(!item.id) item.id = 'dt' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
      item.by = p ? p.id : (ri.by || item.by || '');
      item.byName = who.name;
      item.text = text;
      item.kind = kind;
      if(question !== undefined && question !== null && question !== '') item.question = question;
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
    if(touched){
      item.ideaId = touched.id;
      item.docKey = touched.docKey || (ri.docKey || key);
    }
    saveRawDetails(raw);
    // 기존 단건 키도 계속 갱신한다 — 치킹이가 마지막 요청을 바로 찾을 수 있게
    try {
      if(kind === 'ask'){
        sset('ck_idea_ask', JSON.stringify({ by: who.name, text: text, question: question || '', ts: now }));
      } else {
        sset('ck_idea_detail', JSON.stringify({ by: who.name, text: text, ts: now }));
      }
    } catch(e){}
    return item;
  }

  function detailCard(d){
    var who = detailWho(d);
    var done = d.status === '답변 완료';
    var ran = isRunText(d.text);
    var when = fmtWhen(d.requestedAt);
    return '<article class="dcard ' + (done ? 'done' : 'pending') + '" data-did="' + esc(d.id) + '" style="--c:' + who.color + '">' +
      '<div class="dcard-top">' +
        nameBadge(who.id, who.name) +
        '<span class="dkind">' + (d.kind === 'ask' ? '✍️ 대표님의견' : '🔍 자세히 설명') + '</span>' +
        '<span class="dstat ' + (done ? 'done' : 'wait') + '">' + (done ? '✅ 답변 완료' : '⏳ 답변 준비중') + '</span>' +
        (when ? '<span class="dwhen">' + esc(when) + ' 요청</span>' : '') +
      '</div>' +
      '<div class="didea-lab">아이디어 원문</div>' +
      '<p class="didea">' + esc(d.text) + '</p>' +
      (d.question ? '<div class="dq"><span class="dq-k">✍️ 대표님의견</span><p>' + esc(d.question) + '</p></div>' : '') +
      '<div class="dans">' +
        '<div class="dans-h">' + (done
          ? '✅ ' + esc(who.name) + ' 상세 답변' + (d.answeredAt ? ' · ' + esc(fmtWhen(d.answeredAt)) : '')
          : '⏳ ' + esc(who.name) + ' 답변 준비중') + '</div>' +
        (d.answer
          ? '<div class="dans-body">' + esc(d.answer) + '</div>'
          : '<p class="dans-wait">' + (done ? '답변 본문이 아직 비어 있어요.' : esc(nameWithGa(who.name)) + ' 상세 설명을 준비하고 있어요. 답변이 등록되면 여기에 바로 보여요.') + '</p>') +
      '</div>' +
      '<div class="dcard-foot">' +
        (done ? '<button class="run-link' + (ran ? ' done' : '') + '" type="button" data-act="d-run">' + (ran ? '✅ 실행 요청됨' : '🚀 이거 실행') + '</button>' : '') +
        '<button class="run-link del" type="button" data-act="d-del">🗑️ 빼기</button>' +
      '</div>' +
      '</article>';
  }

  function renderDetails(){
    var list = loadDetails();
    var pending = 0, answered = 0;
    list.forEach(function(d){ if(d.status === '답변 완료') answered++; else pending++; });
    var nEl = $('#tabDetailN');
    if(nEl){
      nEl.textContent = String(list.length);
      if(list.length) nEl.removeAttribute('hidden'); else nEl.setAttribute('hidden', '');
    }
    var subEl = $('#detailSub');
    if(subEl) subEl.textContent = list.length
      ? ('⏳ 답변 준비중 ' + pending + ' · ✅ 답변 완료 ' + answered)
      : '자세히 설명·대표님의견 답변';
    var host = $('#detailFeed');
    if(!host) return;
    if(!list.length){
      host.innerHTML = '<div class="detail-empty">아이디어 탭에서 <b>🔍 더 자세히 설명</b>이나 <b>✍️ 대표님의견</b>을 누르면 여기에 모여요.<br>담당 비서가 상세 답변을 채워 두면 사옥 안에서 바로 읽을 수 있어요.</div>';
      return;
    }
    host.innerHTML = list.map(detailCard).join('') +
      '<p class="dfoot">🗑️ 빼기를 누르면 그 아이디어는 💡 아이디어 탭으로 돌아가요.</p>';
  }

  /* 빼기를 누르면 그 아이디어를 💡 아이디어 목록에 다시 보이게 되돌린다 */
  function restoreIdeaOfDetail(d){
    if(!d) return false;
    var restored = false;
    var stored = loadIdeas();
    stored.forEach(function(it){
      if(it.hidden && (it.hiddenByDetail === d.id || (d.ideaId && it.id === d.ideaId))){
        delete it.hidden;
        delete it.hiddenByDetail;
        saveIdeaItem(it);
        restored = true;
      }
    });
    return restored;
  }

  /* 예전 코드가 ck_idea_detail / ck_idea_ask 단건 키에 남긴 요청을 처음 한 번
     ck_idea_details 배열로 옮기고, 그 아이디어도 💡 아이디어 목록에서 숨긴다. */
  function migrateLegacyDetails(){
    if(sget(DETAIL_KEY) !== null) return;
    var list = [];
    function add(rawKey, kind){
      var raw = sget(rawKey);
      if(!raw) return;
      var o;
      try { o = JSON.parse(raw); } catch(e){ return; }
      if(!o || !o.text) return;
      var text = String(o.text).trim();
      var key = ideaKeyOf(text);
      var p = ideaProposerOf({ by: o.by, name: o.by });
      list.push({
        id: 'dt' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        by: p ? p.id : String(o.by || ''),
        byName: p ? p.name : String(o.by || ''),
        text: text,
        kind: kind,
        question: kind === 'ask' ? String(o.question || '').trim() : '',
        status: '답변 대기',
        answer: '',
        requestedAt: String(o.ts || ''),
        answeredAt: '',
        ideaKey: key
      });
    }
    add('ck_idea_ask', 'ask');
    add('ck_idea_detail', 'detail');
    if(list.length){
      var stored = loadIdeas();
      list.forEach(function(d){
        var hit = null, i;
        for(i = 0; i < stored.length; i++){
          if(ideaKeyOf(stored[i].text) === d.ideaKey){ hit = stored[i]; break; }
        }
        if(hit){
          var touched = ideaTouch(hit, { hidden: true, hiddenByDetail: d.id });
          if(touched){ d.ideaId = touched.id; d.docKey = touched.docKey || d.ideaKey; }
        } else {
          // 회의실 문서에서 온 제안은 아직 문서를 못 읽었을 수 있어 docKey 로 숨김 표시를 남긴다
          var hid = {
            id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
            docKey: d.ideaKey,
            by: d.by,
            cat: '',
            status: IDEA_STATUS[0],
            text: d.text,
            made: d.requestedAt || new Date().toISOString(),
            hidden: true,
            hiddenByDetail: d.id
          };
          saveIdeaItem(hid);
          d.ideaId = hid.id;
          d.docKey = d.ideaKey;
        }
      });
    }
    saveRawDetails(list);
  }

  function doDetailDel(card){
    var did = card ? card.dataset.did : '';
    var list = loadDetails();
    var found = null, i;
    for(i = 0; i < list.length; i++){ if(list[i].id === did) found = list[i]; }
    var raw = rawDetails(), out = [];
    raw.forEach(function(o, idx){
      var n = normalizeDetail(o, idx);
      if(!n || n.id !== did) out.push(o);
    });
    saveRawDetails(out);
    var back = restoreIdeaOfDetail(found);
    renderDetails();
    renderIdeas();
    toast(back ? '🗑️ 뺐어요 — 💡 아이디어 탭으로 되돌렸어요' : '🗑️ 관심 아이디어에서 뺐어요');
  }

  function doDetailRun(card){
    // 🚀 이거 실행 — 관심 아이디어 카드에서도 사옥 밖으로 나가지 않고 실행요청 탭으로 옮긴다
    var dl = loadDetails();
    var hit = null;
    for(var j = 0; j < dl.length; j++){
      if(dl[j].id === (card && card.dataset.did)){ hit = dl[j]; break; }
    }
    var runItem = addRunFromDetail(hit);
    if(!runItem){ toast('옮기지 못했어요'); return; }
    renderDetails();        // 📌 관심 아이디어에서 즉시 빠진다
    renderIdeas();
    renderRuns();           // 실행요청 카드 + 탭 배지 갱신
    sendRunPrompt((runItem && runItem.text) || (hit && hit.text) || '');   // ⚡ 누르는 즉시 치킹이에게 prompt: 실행 요청
    // 보던 탭은 그대로 — 자동으로 탭을 바꾸지 않는다
    toast('🚀 실행 요청됨 · 치킹이에게 보내는 시트가 떴어요');
  }

  (function(){
    var df = $('#detailFeed');
    if(!df) return;
    df.addEventListener('click', function(e){
      // 확인판(.iconfirm) — 취소 / 삭제 확인 (🗑️ 빼기에만 적용·2026-12-21)
      if(e.target.closest('[data-act="confirm-cancel"]')){
        disarmConfirm(e.target.closest('.dcard'));
        return;
      }
      var yesBtn = e.target.closest('.iconfirm-yes');
      if(yesBtn){
        var yc = yesBtn.closest('.dcard');
        if(yesBtn.dataset.act === 'd-del-yes' && yc){ disarmConfirm(yc); doDetailDel(yc); }
        return;
      }
      var del = e.target.closest('[data-act="d-del"]');
      if(del){
        armConfirm(del.closest('.dcard'), 'd-del');   // 🗑️ 빼기는 한 번 더 확인
        return;
      }
      var run = e.target.closest('[data-act="d-run"]');
      if(run){
        var rc = run.closest('.dcard');
        disarmConfirm(rc);
        // 대표님 지시(2026-12-21): 🚀 이거 실행은 확인창 없이 1번 터치로 즉시 실행한다
        doDetailRun(rc);
        return;
      }
    });
  })();

  /* ---------- 🚀 아이디어 실행요청 ----------
     💡 아이디어나 📌 관심 아이디어에서 '🚀 이거 실행'을 누르면 그 아이디어는 이 탭으로 옮겨 온다.
     (원래 목록에서는 hidden 처리해 사라지고, 보던 탭은 그대로 두고 배지만 올라간다)
     저장은 ck_idea_runs 하나의 키에 JSON 배열로 한다.
     항목 모양: { id, by, byName, text, status:'실행 요청됨'|'진행중'|'완료', note,
                 requestedAt, updatedAt, fromKind:'idea'|'detail'|'ask',
                 question, answer, ideaId, docKey, ideaKey }
     치킹이가 ck_idea_runs 의 status·note(·updatedAt)를 채워 넣으면 이 화면에 바로 읽힌다. */
  var RUN_KEY = 'ck_idea_runs';
  var RUN_LABEL = { '실행 요청됨':'🚀 실행 요청됨', '진행중':'⚙️ 진행중', '완료':'✅ 실행 완료', '보관':'📦 보관' };

  function rawRuns(){
    var raw = sget(RUN_KEY);
    if(!raw) return [];
    try {
      var a = JSON.parse(raw);
      return Array.isArray(a) ? a.filter(function(x){ return x && typeof x === 'object'; }) : [];
    } catch(e){ return []; }
  }
  function saveRawRuns(arr){ sset(RUN_KEY, JSON.stringify(arr || [])); }

  function normalizeRun(o, i){
    if(!o || typeof o !== 'object') return null;
    var text = String(o.text || o.idea || o.title || '').trim();
    if(!text) return null;
    var st = String(o.status || '').trim();
    var status = '실행 요청됨';
    // 빼기(삭제) 대신 '보관'으로 접어 두는 항목 — 목록에는 접힌 보관함으로만 보인다 (2026-12-19)
    if(st === '보관' || /보관|보류|archive/i.test(st)) status = '보관';
    else if(st === '완료' || st === '✅ 실행 완료' || /완료|done/i.test(st)) status = '완료';
    else if(st === '진행중' || /진행|progress/i.test(st)) status = '진행중';
    var fk = String(o.fromKind || 'idea').trim();
    return {
      id: String(o.id || ('rn' + i)),
      by: String(o.by || ''),
      byName: String(o.byName || ''),
      text: text,
      status: status,
      note: String(o.note || '').trim(),
      requestedAt: String(o.requestedAt || o.ts || o.made || ''),
      updatedAt: String(o.updatedAt || o.requestedAt || o.ts || ''),
      fromKind: (fk === 'detail' || fk === 'ask') ? fk : 'idea',
      question: String(o.question || '').trim(),
      answer: String(o.answer || o.detail || o.explanation || '').trim(),
      ideaId: String(o.ideaId || ''),
      docKey: String(o.docKey || ''),
      ideaKey: String(o.ideaKey || ideaKeyOf(text))
    };
  }

  function loadRuns(){
    var out = [];
    rawRuns().forEach(function(o, i){
      var r = normalizeRun(o, i);
      if(r) out.push(r);
    });
    out.sort(function(a, b){ return String(b.requestedAt || '').localeCompare(String(a.requestedAt || '')); });
    return out;
  }

  function runWho(r){
    var p = ideaProposerOf({ by: r.by, name: r.byName });
    if(p) return { id: p.id, name: p.name, color: p.color };
    return { id: '', name: r.byName || r.by || '회의실', color: 'var(--ink3)' };
  }

  function newRunId(){
    return 'rn' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
  }

  /* 💡 아이디어 → 🚀 아이디어 실행요청으로 옮긴다 */
  function addRunFromIdea(ri){
    if(!ri) return null;
    var now = new Date().toISOString();
    var who = whoOf(ri);
    var text = String(ri.text || '').trim();
    if(!text) return null;
    var key = ideaKeyOf(text);
    var p = ideaProposerOf(ri);
    var raw = rawRuns();
    var foundIdx = -1, i, n;
    for(i = 0; i < raw.length; i++){
      n = normalizeRun(raw[i], i);
      if(n && n.ideaKey === key){ foundIdx = i; break; }
    }
    var item;
    if(foundIdx >= 0){
      item = raw[foundIdx];
      if(!item.id) item.id = newRunId();
      item.by = p ? p.id : (ri.by || item.by || '');
      item.byName = who.name;
      item.text = text;
      item.status = '실행 요청됨';
      item.requestedAt = now;
      item.updatedAt = now;
      item.ideaKey = key;
    } else {
      item = {
        id: newRunId(),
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
    // 원래 있던 💡 아이디어 목록에서는 숨긴다 (문서에서 온 제안이면 이때 처음 저장된다)
    var touched = ideaTouch(ri, { hidden: true, hiddenByRun: item.id });
    if(touched){
      item.ideaId = touched.id;
      item.docKey = touched.docKey || (ri.docKey || key);
    }
    saveRawRuns(raw);
    // 기존 단건 키도 계속 갱신한다 — 치킹이가 마지막 실행 요청을 바로 찾을 수 있게
    try {
      sset('ck_idea_run', JSON.stringify({ by: who.name, text: text, ts: now }));
    } catch(e){}
    return item;
  }

  /* 📌 관심 아이디어 → 🚀 아이디어 실행요청으로 옮긴다 (관심 아이디어 목록에서는 빠진다) */
  function addRunFromDetail(d){
    if(!d) return null;
    var now = new Date().toISOString();
    var who = detailWho(d);
    var text = String(d.text || '').trim();
    if(!text) return null;
    var key = d.ideaKey || ideaKeyOf(text);
    var fromKind = d.kind === 'ask' ? 'ask' : 'detail';
    var raw = rawRuns();
    var foundIdx = -1, i, n;
    for(i = 0; i < raw.length; i++){
      n = normalizeRun(raw[i], i);
      if(n && n.ideaKey === key){ foundIdx = i; break; }
    }
    var item;
    if(foundIdx >= 0){
      item = raw[foundIdx];
      if(!item.id) item.id = newRunId();
      item.by = d.by || item.by || '';
      item.byName = who.name;
      item.text = text;
      item.status = '실행 요청됨';
      item.requestedAt = now;
      item.updatedAt = now;
      item.fromKind = fromKind;
      item.question = d.question || '';
      item.answer = d.answer || '';
      item.ideaId = d.ideaId || item.ideaId || '';
      item.docKey = d.docKey || item.docKey || key;
      item.ideaKey = key;
    } else {
      item = {
        id: newRunId(),
        by: d.by || '',
        byName: who.name,
        text: text,
        status: '실행 요청됨',
        note: '',
        requestedAt: now,
        updatedAt: now,
        fromKind: fromKind,
        question: d.question || '',
        answer: d.answer || '',
        ideaId: d.ideaId || '',
        docKey: d.docKey || key,
        ideaKey: key
      };
      raw.push(item);
    }
    // 원래 아이디어는 💡 아이디어 목록에 계속 숨겨 둔다 — 이제 이 카드에서 관리한다
    var stored = loadIdeas();
    var hit = null;
    for(i = 0; i < stored.length; i++){
      if((d.ideaId && stored[i].id === d.ideaId) || ideaKeyOf(stored[i].text) === key || (d.docKey && stored[i].docKey === d.docKey)){ hit = stored[i]; break; }
    }
    if(hit){
      var touched = ideaTouch(hit, { hidden: true, hiddenByRun: item.id });
      if(touched){
        if(touched.hiddenByDetail){ delete touched.hiddenByDetail; saveIdeaItem(touched); }
        item.ideaId = item.ideaId || touched.id;
        item.docKey = item.docKey || touched.docKey || key;
      }
    } else if(!item.ideaId){
      var hid = {
        id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        docKey: d.ideaKey || key,
        by: d.by || '',
        cat: '',
        status: IDEA_STATUS[0],
        text: text,
        made: d.requestedAt || now,
        hidden: true,
        hiddenByRun: item.id
      };
      saveIdeaItem(hid);
      item.ideaId = hid.id;
      item.docKey = item.docKey || d.ideaKey || key;
    }
    saveRawRuns(raw);
    // 기존 단건 키도 계속 갱신한다
    try {
      sset('ck_idea_run', JSON.stringify({ by: who.name, text: text, ts: now }));
    } catch(e){}
    // 📌 관심 아이디어 목록에서는 뺀다 (이동)
    var dRaw = rawDetails(), out = [];
    for(i = 0; i < dRaw.length; i++){
      var dn = normalizeDetail(dRaw[i], i);
      if(!dn || dn.id !== d.id) out.push(dRaw[i]);
    }
    saveRawDetails(out);
    return item;
  }

  /* 🗑️ 빼기를 누르면 그 아이디어를 💡 아이디어 목록에 다시 보이게 되돌린다 */
  function restoreIdeaOfRun(r){
    if(!r) return false;
    var key = r.ideaKey || ideaKeyOf(r.text);
    var restored = false;
    var stored = loadIdeas();
    stored.forEach(function(it){
      var hit = (r.ideaId && it.id === r.ideaId) || ideaKeyOf(it.text) === key || (r.docKey && it.docKey === r.docKey);
      if(hit && (it.hidden || it.hiddenByRun || it.hiddenByDetail)){
        delete it.hidden;
        delete it.hiddenByRun;
        delete it.hiddenByDetail;
        saveIdeaItem(it);
        restored = true;
      }
    });
    return restored;
  }

  function runCard(r){
    var who = runWho(r);
    var status = r.status || '실행 요청됨';
    var cls = status === '완료' ? 'done' : (status === '진행중' ? 'prog' : (status === '보관' ? 'arch' : 'req'));
    var when = fmtWhen(r.requestedAt);
    var fromDetail = (r.fromKind === 'detail' || r.fromKind === 'ask');
    var kindLabel = r.fromKind === 'ask' ? '✍️ 대표님의견' : '🔍 자세히 설명';
    var detailBlock = '';
    if(fromDetail && (r.question || r.answer)){
      detailBlock = '<details class="rq">' +
        '<summary>📌 관심 아이디어에서 보던 내용' + (r.question ? ' · ✍️ 대표님의견' : ' · 🔍 상세 답변') + '</summary>' +
        '<div class="rq-body">' +
          (r.question ? '<div class="dq"><span class="dq-k">✍️ 대표님의견</span><p>' + esc(r.question) + '</p></div>' : '') +
          (r.answer
            ? '<div class="dans"><div class="dans-h">✅ ' + esc(who.name) + ' 상세 답변</div><div class="dans-body">' + esc(r.answer) + '</div></div>'
            : '<p class="dans-wait">' + esc(nameWithGa(who.name)) + ' 준비한 상세 답변은 아직 없어요.</p>') +
        '</div>' +
      '</details>';
    }
    var noteBlock = r.note
      ? '<div class="rnote ' + cls + '"><div class="rnote-h">📝 ' + esc(who.name) + ' 실행 현황</div><div class="rnote-body">' + esc(r.note) + '</div></div>'
      : '<p class="rnote-empty">' + esc(who.name) + '의 진행 상황이나 결과를 적어 두면 여기에 크게 보여요.</p>';
    /* ⚡ 공통 실행 큐(Workers /queue) — 카드마다 [실행 / 질문 / 빼기] (2026-12-26 2단계) */
    var qzBlock = '';
    if (window.CFOQueue && r.id){
      var qcid = CFOQueue.cardId('run', String(r.id));
      CFOQueue.remember(qcid, { title: r.text, owner: who.name, text: r.text });
      qzBlock = '<div class="qz-wrap">' + CFOQueue.barHTML(qcid) + '</div>';
    }
    return '<article class="dcard runcard ' + cls + '" data-rid="' + esc(r.id) + '" style="--c:' + who.color + '">' +
      '<div class="dcard-top">' +
        nameBadge(who.id, who.name) +
        '<span class="dstat ' + cls + '">' + esc(RUN_LABEL[status] || RUN_LABEL['실행 요청됨']) + '</span>' +
        (fromDetail ? '<span class="dkind">' + kindLabel + '</span>' : '') +
        (when ? '<span class="dwhen">' + esc(when) + ' 요청</span>' : '') +
      '</div>' +
      '<div class="didea-lab">아이디어 원문</div>' +
      '<p class="didea">' + esc(r.text) + '</p>' +
      detailBlock +
      noteBlock +
      qzBlock +
      '<div class="dcard-foot">' +
        (status === '실행 요청됨'
          ? '<a class="run-link go" href="prompt:' + esc(runPromptText(r.text)) + '" title="치킹이에게 이 실행 요청을 보냅니다">📨 치킹이에게 실행 요청 보내기</a>'
          : '') +
        (status === '보관'
          ? '<button class="run-link" type="button" data-act="r-unarchive">↩️ 다시 진행중으로</button>'
          : '<button class="run-link del" type="button" data-act="r-del">🗑️ 빼기</button>') +
      '</div>' +
      '</article>';
  }

  /* 🚀 실행요청 상태 필터 버튼 (2026-12-21 대표님 요청)
     실행 요청됨·진행중·완료·보관이 한 목록에 섞여 완료 건을 찾기 어려워
     상단의 글자 상태 요약을 큼직한 필터 버튼 4개(+전체)로 바꿨다.
     하나를 누르면 그 상태의 카드만 걸러 보이고, 위 팀원별 보기(담당자) 필터와는 함께(AND) 걸린다. */
  var RUN_FILTERS = [
    { k:'',            cls:'all',  em:'',   lab:'전체' },
    { k:'실행 요청됨', cls:'req',  em:'🚀', lab:'요청됨' },
    { k:'진행중',      cls:'prog', em:'⚙️', lab:'진행중' },
    { k:'완료',        cls:'done', em:'✅', lab:'완료' },
    { k:'보관',        cls:'arch', em:'📦', lab:'보관' }
  ];
  var RUN_FILTER_COLOR = { all:'var(--oak)', req:'var(--oak-d)', prog:'var(--prog)', done:'var(--done)', arch:'var(--ink3)' };

  function runFilterKey(){
    var cur = runFilter || '';
    for(var i = 0; i < RUN_FILTERS.length; i++){ if(RUN_FILTERS[i].k === cur) return cur; }
    return '';
  }

  function renderRunFilter(list){
    var host = $('#runFilter');
    if(!host) return;
    var counts = { '실행 요청됨':0, '진행중':0, '완료':0, '보관':0 };
    list.forEach(function(r){ if(counts.hasOwnProperty(r.status)) counts[r.status]++; });
    var cur = runFilterKey();
    host.innerHTML = RUN_FILTERS.map(function(f){
      var n = (f.k === '') ? list.length : counts[f.k];
      var on = (cur === f.k);
      return '<button class="rf ' + f.cls + '" type="button" data-rf="' + esc(f.k) + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="--c:' + RUN_FILTER_COLOR[f.cls] + '">' +
        (f.em ? '<span class="rf-em" aria-hidden="true">' + f.em + '</span>' : '') +
        '<span class="rf-lab">' + f.lab + '</span>' +
        '<span class="rf-n">' + n + '</span>' +
      '</button>';
    }).join('');
  }

  function renderRuns(){
    var allList = loadRuns();
    // ⚡ 공통 실행 큐에서 '빼기(type dismiss · 보관)'를 누른 카드는 화면에서 즉시 숨긴다 (2026-12-26 2단계)
    if (window.CFOQueue){
      allList = allList.filter(function(r){ return !CFOQueue.isDismissed(CFOQueue.cardId('run', String(r.id))); });
    }
    // 위 팀원별 보기(담당자) 필터가 켜져 있으면 실행요청도 그 담당자 것만 (2026-12-21)
    var list = filter ? allList.filter(function(r){ return runWho(r).id === filter; }) : allList;

    // 탭 배지는 그대로 — 보관을 뺀 전체 활성 건수(담당자 필터와 무관)
    var activeAll = 0;
    allList.forEach(function(r){ if(r.status !== '보관') activeAll++; });
    var nEl = $('#tabRunN');
    if(nEl){
      nEl.textContent = String(activeAll);
      if(activeAll) nEl.removeAttribute('hidden'); else nEl.setAttribute('hidden', '');
    }

    renderRunFilter(list);
    var cur = runFilterKey();

    var subEl = $('#runSub');
    if(subEl){
      var whoNm = filter ? member(filter).name : '';
      var base = whoNm ? (whoNm + ' 담당') : '전체';
      if(!allList.length) subEl.textContent = '아이디어 실행요청';
      else if(!list.length) subEl.textContent = base + ' · 실행요청 없음';
      else if(cur) subEl.textContent = base + ' · ' + (RUN_LABEL[cur] || cur) + ' ' + list.filter(function(r){ return r.status === cur; }).length + '건';
      else {
        var archN = list.filter(function(r){ return r.status === '보관'; }).length;
        subEl.textContent = base + ' · ' + list.length + '건' + (archN ? ' (보관 ' + archN + '건)' : '');
      }
    }

    var host = $('#runFeed');
    if(!host) return;
    if(!allList.length){
      host.innerHTML = '<div class="detail-empty">아이디어 탭이나 관심 아이디어 탭에서 🚀 이거 실행을 누르면 여기에 모여요.<br>지금 바로 실행 중인 아이디어들을 한눈에 볼 수 있어요.</div>';
      return;
    }
    if(!list.length){
      host.innerHTML = '<div class="detail-empty">' + esc(member(filter).name) + ' 담당의 실행요청은 아직 없어요.<br>위 <b>담당자 필터</b>에서 ‘전체’를 누르면 모든 담당자를 볼 수 있어요.</div>';
      return;
    }
    var active = [], archived = [];
    list.forEach(function(r){ (r.status === '보관' ? archived : active).push(r); });

    var html = '';
    if(cur === '보관'){
      if(!archived.length){
        host.innerHTML = '<div class="detail-empty">📦 보관 중인 실행요청은 없어요.</div>';
        return;
      }
      html = '<p class="run-arch-hint">2026-12-19 대표님 확정: 이번 주 핵심 5건에 집중하려고 나머지 실행요청은 지우지 않고 보관했습니다. 다시 꺼내려면 카드의 ↩️ 버튼을 누르세요.</p>' +
        archived.map(runCard).join('');
    } else if(cur){
      var picked = list.filter(function(r){ return r.status === cur; });
      if(!picked.length){
        host.innerHTML = '<div class="detail-empty">' + esc(RUN_LABEL[cur] || cur) + ' 상태의 실행요청은 아직 없어요.</div>';
        return;
      }
      html = picked.map(runCard).join('');
    } else {
      html = active.map(runCard).join('');
      if(archived.length){
        html += '<details class="run-arch">' +
          '<summary>📦 보관함 ' + archived.length + '건 — 필요할 때 펼쳐 보기</summary>' +
          '<p class="run-arch-hint">2026-12-19 대표님 확정: 이번 주 핵심 5건에 집중하려고 나머지 실행요청은 지우지 않고 보관했습니다. 다시 꺼내려면 카드의 ↩️ 버튼을 누르세요.</p>' +
          archived.map(runCard).join('') +
        '</details>';
      }
    }
    html += '<p class="dfoot">🗑️ 빼기를 누르면 그 아이디어는 💡 아이디어 탭으로 돌아가요.</p>';
    host.innerHTML = html;
  }

  /* 예전 코드가 ck_idea_run 단건 키에 남긴 마지막 실행 요청을 처음 한 번
     ck_idea_runs 배열로 옮기고, 그 아이디어도 💡 아이디어 목록에서 숨긴다. */
  function migrateLegacyRun(){
    if(sget(RUN_KEY) !== null) return;
    var list = [];
    var raw = sget('ck_idea_run');
    if(raw){
      var o = null;
      try { o = JSON.parse(raw); } catch(e){}
      if(o && o.text){
        var text = String(o.text).trim();
        var key = ideaKeyOf(text);
        var p = ideaProposerOf({ by: o.by, name: o.by });
        var when = String(o.ts || new Date().toISOString());
        var id = newRunId();
        var item = {
          id: id,
          by: p ? p.id : String(o.by || ''),
          byName: p ? p.name : String(o.by || ''),
          text: text,
          status: '실행 요청됨',
          note: '',
          requestedAt: when,
          updatedAt: when,
          fromKind: 'idea',
          question: '',
          answer: '',
          ideaId: '',
          docKey: key,
          ideaKey: key
        };
        var stored = loadIdeas();
        var hit = null, i;
        for(i = 0; i < stored.length; i++){
          if(ideaKeyOf(stored[i].text) === key){ hit = stored[i]; break; }
        }
        if(hit){
          var touched = ideaTouch(hit, { hidden: true, hiddenByRun: id });
          if(touched){ item.ideaId = touched.id; item.docKey = touched.docKey || key; }
        } else {
          // 회의실 문서에서 온 제안은 아직 저장본이 없을 수 있어 docKey 로 숨김 표시를 남긴다
          var hid = {
            id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
            docKey: key,
            by: p ? p.id : String(o.by || ''),
            cat: '',
            status: IDEA_STATUS[0],
            text: text,
            made: when,
            hidden: true,
            hiddenByRun: id
          };
          saveIdeaItem(hid);
          item.ideaId = hid.id;
        }
        list.push(item);
      }
    }
    saveRawRuns(list);
  }

  function doRunDel(card){
    var rid = card ? card.dataset.rid : '';
    var list = loadRuns();
    var found = null, i;
    for(i = 0; i < list.length; i++){ if(list[i].id === rid) found = list[i]; }
    var raw = rawRuns(), out = [];
    raw.forEach(function(o, idx){
      var n = normalizeRun(o, idx);
      if(!n || n.id !== rid) out.push(o);
    });
    saveRawRuns(out);
    var back = restoreIdeaOfRun(found);
    // 단건 키도 정리한다 — 마지막 실행 요청이 이 항목이었으면 남은 실행 요청으로 바꾼다
    if(found && lastRunText() === String(found.text || '')){
      var rest = loadRuns();
      try {
        if(rest.length) sset('ck_idea_run', JSON.stringify({ by: rest[0].byName || rest[0].by, text: rest[0].text, ts: rest[0].requestedAt || new Date().toISOString() }));
        else sdel('ck_idea_run');
      } catch(err){}
    }
    renderRuns();
    renderIdeas();
    toast(back ? '🗑️ 뺐어요 — 💡 아이디어 탭으로 되돌렸어요' : '🗑️ 아이디어 실행요청에서 뺐어요');
  }

  (function(){
    var rfp = $('#runFilter');
    if(!rfp) return;
    rfp.addEventListener('click', function(e){
      var b = e.target.closest('.rf');
      if(!b) return;
      runFilter = b.dataset.rf || '';
      draft('ck_run_filter', runFilter);
      renderRuns();
    });
  })();

  (function(){
    var rf = $('#runFeed');
    if(!rf) return;
    rf.addEventListener('click', function(e){
      // ⚡ 공통 실행 큐 버튼([실행 / 질문 / 빼기 · 보내기]) — 2026-12-26 2단계
      if(window.CFOQueue && e.target.closest && e.target.closest('[data-qz-act]')){
        CFOQueue.onClick(e);
        return;
      }
      // 확인판(.iconfirm) — 취소 / 삭제 확인 (🗑️ 빼기에만 적용·2026-12-21)
      if(e.target.closest('[data-act="confirm-cancel"]')){
        disarmConfirm(e.target.closest('.runcard'));
        return;
      }
      var yesBtn = e.target.closest('.iconfirm-yes');
      if(yesBtn){
        var yc = yesBtn.closest('.runcard');
        if(yesBtn.dataset.act === 'r-del-yes' && yc){ disarmConfirm(yc); doRunDel(yc); }
        return;
      }
      // 📦 보관함에서 꺼내기 — status 를 다시 '진행중'으로 (원래 메모·요청시각 그대로)
      var un = e.target.closest('[data-act="r-unarchive"]');
      if(un){
        var ucard = un.closest('.runcard');
        disarmConfirm(ucard);
        var urid = ucard ? ucard.dataset.rid : '';
        var uraw = rawRuns(), hit = false;
        uraw.forEach(function(o, idx){
          var n = normalizeRun(o, idx);
          if(n && n.id === urid){ o.status = '진행중'; o.updatedAt = new Date().toISOString(); hit = true; }
        });
        if(hit){
          saveRawRuns(uraw);
          renderRuns(); renderIdeas();
          toast('↩️ 보관함에서 다시 진행중으로 꺼냈어요');
        }
        return;
      }
      var del = e.target.closest('[data-act="r-del"]');
      if(!del) return;
      armConfirm(del.closest('.runcard'), 'r-del');   // 🗑️ 빼기는 한 번 더 확인
    });
    rf.addEventListener('keydown', function(e){
      if(e.key !== 'Enter') return;
      var inp = e.target;
      if(!inp || !inp.classList || !inp.classList.contains('qz-input')) return;
      var ib = inp.closest ? inp.closest('.qz-inline') : null;
      var send = ib ? ib.querySelector('[data-qz-act="question-send"]') : null;
      if(send){ e.preventDefault(); send.click(); }
    });
  })();

  /* ⚡ 공통 실행 큐가 바뀌면 실행요청 카드도 바로 다시 그린다 (2026-12-26 2단계) */
  if(window.CFOQueue){
    CFOQueue.subscribe(function(){
      try { renderRuns(); } catch(e){}
    });
  }

  /* 다른 창·기기에서 ck_idea_details · ck_idea_runs 가 바뀌면 바로 다시 그린다 */
  window.addEventListener('storage', function(e){
    if(e && e.key === DETAIL_KEY) renderDetails();
    if(e && e.key === RUN_KEY){ renderRuns(); renderIdeas(); }
  });

  /* ---------- 회의실 캐릭터 산책 (치킹이·치부장·치비서·치프로·치실장·치클이 6명) ----------
     회의실 전경(440x330)의 오크 테이블 둘레를 도는 한 붉은 트랙을 따라
     네 캐릭터가 각자 방향·속도를 가지고 아장아장 걷는다.
     - 트랙: 뒤쪽 직선 -> 오른쪽 반원 -> 앞쪽 직선 -> 왼쪽 반원 (시계 방향)
     - 뒤/앞 레이어(#avBack·#avFront)를 y 위치에 따라 오가며 테이블에 가려지거나 앞을 막는다
     - 서로 너무 가까우면 잠시 서 있다가(숨쉬기) 방향을 돌린다
     - 말풍선(.bub)은 캐릭터 머리 위를 따라다니되, 벽면 로고 아래 띠를 벗어나지 않는다 */
  var LIFE = (function(){
    var VB_W = 440, VB_H = 345;
    var X_L = 104, X_R = 336, Y_T = 236, Y_B = 322, RAD = 43, CY = (Y_T + Y_B) / 2;
    var STRAIGHT = X_R - X_L, ARC = Math.PI * RAD, LOOP = 2 * STRAIGHT + 2 * ARC;
    var GAP_LOOP = 72, GAP_PX = 56, FRONT_Y = 255, BUB_W = 24;

    var sceneEl = $('#scene'), backG = $('#avBack'), frontG = $('#avFront');
    if(!sceneEl || !backG || !frontG) return { start:function(){} };

    function r2(v){ return Math.round(v * 100) / 100; }
    function wrap(s){ s = s % LOOP; return s < 0 ? s + LOOP : s; }
    function point(s){
      s = wrap(s);
      if(s < STRAIGHT) return { x: X_L + s, y: Y_T };
      s -= STRAIGHT;
      if(s < ARC){
        var a = -Math.PI / 2 + (s / ARC) * Math.PI;
        return { x: X_R + RAD * Math.cos(a), y: CY + RAD * Math.sin(a) };
      }
      s -= ARC;
      if(s < STRAIGHT) return { x: X_R - s, y: Y_B };
      s -= STRAIGHT;
      var b = Math.PI / 2 + (s / ARC) * Math.PI;
      return { x: X_L + RAD * Math.cos(b), y: CY + RAD * Math.sin(b) };
    }

    /* head = 발끝(0,0)에서 머리 꼭대기까지의 세로 길이(그림 좌표) */
    var SPEC = [
      { id:'chiking',    scale:1.22, head:77, speed:30, s:520, wait:0.6 },
      { id:'chibiseo',   scale:1.14, head:85, speed:26, s:60,  wait:2.2 },
      { id:'chisiljang', scale:1.12, head:80, speed:27, s:210, wait:1.4 },
      { id:'chibujang',  scale:1.20, head:78, speed:31, s:330, wait:3.0 },
      { id:'chipro',     scale:1.14, head:76, speed:28, s:440, wait:1.8 },
      { id:'chikeuli',   scale:1.10, head:76, speed:30, s:650, wait:2.6 }
    ];
    var walkers = [];
    SPEC.forEach(function(sp){
      var el = sceneEl.querySelector('.avatar[data-ai="' + sp.id + '"]');
      if(!el) return;
      var bub = sceneEl.querySelector('.bub[data-ai="' + sp.id + '"]');
      walkers.push({ id:sp.id, el:el, bub:bub, scale:sp.scale, head:sp.head, speed:sp.speed,
        s:sp.s, dir:1, face:1, state:'wait', wait:sp.wait, blocked:0, walked:0,
        trip:180, x:0, y:0, layer:'', bh:40, moving:false, walking:false });
    });
    if(!walkers.length) return { start:function(){} };

    function blocked(w, ns){
      var p = point(ns), cur = point(w.s);
      for(var j = 0; j < walkers.length; j++){
        var o = walkers[j];
        if(o === w) continue;
        var d = wrap(o.s - ns);
        var ahead = w.dir > 0 ? d : (d === 0 ? 0 : LOOP - d);
        if(ahead > 0 && ahead < GAP_LOOP) return true;
        var dx = o.x - p.x, dy = o.y - p.y;
        if(dx * dx + dy * dy < GAP_PX * GAP_PX){
          /* 지금보다 더 가까워질 때만 막는다 — 서로 마주 보고 교착으로 멈춰 있는 걸 녹인다 */
          var cx = o.x - cur.x, cy = o.y - cur.y;
          if(dx * dx + dy * dy <= cx * cx + cy * cy) return true;
        }
      }
      return false;
    }

    /* ── 말풍선 자리 ──────────────────────────────────────────────
       벽면 로고 사인은 그림 위쪽(y 0~72)에 붙어 있다. 말풍선은 그 바로 아래 띠에
       줄 맞춰 앉히고(BUB_CEIL), 6인 캐릭터 머리 위도 비워 둔다 — 로고와 얼굴이
       서로 가리지 않게. 후보 자리마다 점수를 매겨 가장 덜 겹치는 자리를 고르며,
       매 프레임 다시 계산하면 말풍선이 떨리므로 200ms 마다만 자리를 잡는다. */
    var BUB_CEIL = 77.0;
    var lastPlace = 0;

    function placeBubbles(force){
      var W = sceneEl.clientWidth, H = sceneEl.clientHeight;
      if(!W || !H) return;
      var now = Date.now();
      if(!force && now - lastPlace < 200) return;
      lastPlace = now;

      var i, list = [];
      for(i = 0; i < walkers.length; i++){
        var w0 = walkers[i], b0 = w0.bub;
        if(!b0) continue;
        w0.bh = b0.offsetHeight || w0.bh || 40;
        list.push({ w:w0, b:b0, h:(w0.bh / H) * 100, cx:(w0.x / VB_W) * 100,
          /* 걸을 때는 몸이 위로 5(그림 단위) 튀므로 그만큼 머리를 더 높게 본다 */
          head:((VB_H - (w0.y - (w0.head + (w0.moving ? 5 : 0)) * w0.scale)) / VB_H) * 100 });
      }
      if(!list.length) return;

      var minX = 0.6 + BUB_W / 2, maxX = 99.4 - BUB_W / 2;
      var maxH = 0;
      for(i = 0; i < list.length; i++) maxH = Math.max(maxH, list[i].h);
      var STEP = maxH + 1.4;                      /* 한 줄 높이(%) */
      var rowsTop = [];                            /* 줄마다 말풍선 '윗변' 위치(%) */
      for(i = 0; i < 3; i++) rowsTop.push(BUB_CEIL - i * STEP);
      if(rowsTop[2] - maxH < 6) rowsTop.pop();     /* 맨 아래 줄이 바닥에 닿으면 뺀다 */

      function hitsBub(placedArr, cx, bot, top){
        for(var k = 0; k < placedArr.length; k++){
          var p = placedArr[k];
          if(Math.abs(cx - p.cx) < BUB_W + 0.5 && bot < p.top && top > p.bottom) return true;
        }
        return false;
      }
      /* 캐릭터 머리(얼굴)와 겹치는지 — 몸통은 봐주고 머리만 비켜 준다 */
      function hitsHead(cx, bot, top){
        for(var k = 0; k < walkers.length; k++){
          var o = walkers[k];
          var hTop = ((VB_H - (o.y - (o.head + (o.moving ? 5 : 0)) * o.scale)) / VB_H) * 100;
          var hBot = ((VB_H - (o.y - (o.head - 30) * o.scale)) / VB_H) * 100;
          var hx = (o.x / VB_W) * 100;
          var half = ((o.scale * 13) / VB_W) * 100;
          if(bot < hTop && top > hBot && cx + BUB_W / 2 > hx - half && cx - BUB_W / 2 < hx + half) return true;
        }
        return false;
      }

      /* 캐릭터 왼쪽부터 차례로, 가장 덜 겹치는 자리를 골라 앉힌다 */
      list.sort(function(p, q){ return p.cx - q.cx; });
      var placed = [];
      for(i = 0; i < list.length; i++){
        var o = list[i];
        var cx0 = Math.max(minX, Math.min(maxX, o.cx));
        var best = null, bestScore = 1e9;
        for(var ri = 0; ri < rowsTop.length; ri++){
          var top = rowsTop[ri], bot = top - o.h;
          if(bot < 2) continue;
          for(var d = 0; d <= 4; d++){
            for(var s = 0; s < (d ? 2 : 1); s++){
              var dx = (d ? (s ? -1 : 1) : 0) * d * (BUB_W + 0.6);
              var cx = cx0 + dx;
              if(cx < minX || cx > maxX) continue;
              var score = ri * 1.5 + Math.abs(dx) * 0.12;
              if(hitsBub(placed, cx, bot, top)) score += 100;
              if(hitsHead(cx, bot, top)) score += 12;
              if(score < bestScore){ bestScore = score; best = { cx:cx, bottom:bot, top:top }; }
            }
          }
        }
        if(!best) best = { cx:cx0, bottom:Math.max(2, BUB_CEIL - o.h), top:BUB_CEIL };
        placed.push(best);
        o.b.style.left = best.cx.toFixed(2) + '%';
        o.b.style.bottom = best.bottom.toFixed(2) + '%';
        /* 말풍선 꼬리가 캐릭터를 가리키도록 좌우로 옮긴다 */
        var tail = (o.w.x / VB_W) * W - (best.cx / 100) * W;
        var lim = (BUB_W / 100) * W / 2 - 8;
        tail = Math.max(-lim, Math.min(lim, tail));
        o.b.style.setProperty('--tail', tail.toFixed(1) + 'px');
      }
    }

    function render(){
      for(var i = 0; i < walkers.length; i++){
        var w = walkers[i];
        var p = point(w.s);
        if(p.x > w.x + 0.0001) w.face = 1;
        else if(p.x < w.x - 0.0001) w.face = -1;
        w.x = p.x; w.y = p.y;
        var layer = p.y < FRONT_Y ? 'back' : 'front';
        if(layer !== w.layer){
          (layer === 'back' ? backG : frontG).appendChild(w.el);
          w.layer = layer;
        }
        w.el.setAttribute('transform', 'translate(' + r2(p.x) + ',' + r2(p.y) + ') scale(' + r2(w.scale * w.face) + ',' + r2(w.scale) + ')');
        var isWalking = w.state === 'walk' && w.moving;
        if(isWalking !== w.walking){
          w.walking = isWalking;
          w.el.classList.toggle('walking', isWalking);
        }
      }
      placeBubbles();
    }

    var last = 0, started = false;
    function tick(now){
      if(!started) return;
      var dt = last ? Math.min(0.06, (now - last) / 1000) : 0;
      last = now;
      if(sceneEl.clientWidth > 0 && sceneEl.clientHeight > 0){
        for(var i = 0; i < walkers.length; i++){
          var w = walkers[i];
          w.moving = false;
          if(w.state === 'wait'){
            w.wait -= dt;
            if(w.wait <= 0){
              w.state = 'walk'; w.blocked = 0; w.walked = 0;
              w.trip = 110 + Math.random() * 280;
              if(Math.random() < 0.35) w.dir = -w.dir;
            }
            continue;
          }
          var stepLen = w.speed * dt;
          var ns = wrap(w.s + w.dir * stepLen);
          if(blocked(w, ns)){
            w.blocked += dt;
            if(w.blocked > 1.6){ w.dir = -w.dir; w.blocked = 0; }
            continue;
          }
          w.blocked = 0;
          w.s = ns; w.moving = true;
          w.walked += stepLen;
          if(w.walked >= w.trip){ w.state = 'wait'; w.wait = 1.0 + Math.random() * 3.2; }
        }
        render();
      }
      requestAnimationFrame(tick);
    }

    function start(){
      if(started) return;
      started = true; last = 0;
      render();
      requestAnimationFrame(tick);
    }
    return { start: start };
  })();

  /* 톡 누르면 폴짝 뛰는 반응 */
  var hopTimers = {};
  function hop(ai){
    if(!ai) return;
    var el = $('#scene .avatar[data-ai="' + ai + '"]');
    if(!el) return;
    el.classList.remove('hop');
    try { el.getBoundingClientRect(); } catch(err){}
    el.classList.add('hop');
    if(hopTimers[ai]) clearTimeout(hopTimers[ai]);
    hopTimers[ai] = setTimeout(function(){ el.classList.remove('hop'); }, 700);
  }

  /* ---------- 이벤트 ---------- */
  $('#filters').addEventListener('click', function(e){
    var b = e.target.closest('.chip');
    if(!b) return;
    setFilter(b.dataset.filter, true);
    hop(b.dataset.filter);
  });

  $('#scene').addEventListener('click', function(e){
    var el = e.target.closest('.bub, .avatar');
    if(!el) return;
    var ai = el.dataset.ai;
    setFilter(filter === ai ? '' : ai, true);
    hop(ai);
  });
  $('#scene').addEventListener('keydown', function(e){
    if(e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target.closest('.avatar');
    if(!el) return;
    e.preventDefault();
    var ai = el.dataset.ai;
    setFilter(filter === ai ? '' : ai, true);
    hop(ai);
  });

  root.querySelectorAll('.tab').forEach(function(b){
    b.addEventListener('click', function(){ setTab(b.dataset.tab, true); });
  });

  $('#board').addEventListener('click', function(e){
    var btn = e.target.closest('[data-act]');
    if(!btn) return;
    var card = btn.closest('.task');
    if(!card) return;
    var act = btn.dataset.act;
    var id = card.dataset.id;
    if(act === 'stat') cycleStatus(id);
    else if(act === 'tick') toggleDone(id);
    else if(act === 't-memo-edit'){
      card.classList.add('editing');
      var inp = card.querySelector('.t-memo-input');
      if(inp) inp.focus();
    }
    else if(act === 't-memo-cancel') card.classList.remove('editing');
    else if(act === 't-memo-save'){
      var val = (card.querySelector('.t-memo-input') || {}).value || '';
      saveTaskMemo(id, val.trim());
      toast('메모를 저장했어요');
    }
    else if(act === 't-memo-done'){
      var valDone = (card.querySelector('.t-memo-input') || {}).value || '';
      if(valDone.trim()) saveTaskMemo(id, valDone.trim());
      saveStatus(id, '완료');
      toast('✅ 메모 저장하고 완료 처리했어요');
    }
    else if(act === 'del') card.classList.add('confirming');
    else if(act === 'del-no') card.classList.remove('confirming');
    else if(act === 'del-yes') deleteTask(id);
  });

  $('#addToggle').addEventListener('click', function(){
    var f = $('#addForm');
    var open = f.classList.toggle('open');
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
    this.textContent = open ? '− 새 할 일 접기' : '＋ 새 할 일 추가';
    if(open) $('#addTitle').focus();
  });
  $('#addCancel').addEventListener('click', function(){
    $('#addForm').classList.remove('open');
    $('#addToggle').setAttribute('aria-expanded', 'false');
    $('#addToggle').textContent = '＋ 새 할 일 추가';
  });
  $('#addAi').addEventListener('click', function(e){
    var b = e.target.closest('.pick');
    if(!b) return;
    addAi = b.dataset.ai;
    draft('ck_addai', addAi);
    renderAddPicks();
  });
  $('#addForm').addEventListener('submit', function(e){
    e.preventDefault();
    var title = $('#addTitle').value.trim();
    var memo = $('#addMemo').value.trim();
    if(!title){
      toast('할 일 제목을 적어주세요');
      $('#addTitle').focus();
      return;
    }
    var id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36);
    var o = {
      id: id, ai: addAi, title: title, memo: memo,
      short: title.length > 13 ? title.slice(0, 13) + '…' : title,
      status: '진행중', made: new Date().toISOString()
    };
    sset('ck_custom_task_' + id, JSON.stringify(o));
    customTasks.push(o);
    $('#addTitle').value = '';
    $('#addMemo').value = '';
    renderAll();
    toast(member(addAi).name + ' 보드에 올렸어요');
  });

  $('#roles').addEventListener('click', function(e){
    var btn = e.target.closest('[data-act]');
    if(!btn) return;
    var card = btn.closest('.role');
    if(!card) return;
    var memo = card.querySelector('.memo');
    var ai = card.dataset.ai;
    var act = btn.dataset.act;
    if(act === 'memo-edit'){
      memo.classList.add('editing');
      var ta = memo.querySelector('.memo-input');
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    } else if(act === 'memo-cancel'){
      memo.classList.remove('editing');
    } else if(act === 'memo-save'){
      var val = memo.querySelector('.memo-input').value;
      sset('ck_role_memo_' + ai, val);
      memo.classList.remove('editing');
      memo.querySelector('.memo-body').textContent = val.trim() ? val : '메모가 비어 있어요.';
      toast(member(ai).name + ' 메모를 저장했어요');
    }
  });

  /* ---------- 시작 ---------- */
  renderAll();
  renderRoles();
  renderAddPicks();
  seedIdeas();
  migrateLegacyDetails();
  renderIdeaBy();
  renderIdeas();
  renderDetails();
  migrateLegacyRun();
  renderRuns();
  bootReport();
  setTab(activeTab, false);
  LIFE.start();

  /* ══════════ 🏆 전 직원 성과실 집계 (2층 04) ══════════
     app.js 의 성적표 카드가 window.__opsPerf() 로 가져간다.
     할 일 보드(완료·진행·대기) · 아이디어 보드 · 업무보고(최근 한 일)를 한 번에 세다. */
  /* 성과실 집계용 아이디어 — 보드에서 숨긴 것(관심 아이디어·실행요청으로 옮긴 것)도
     '제안한 아이디어'로 센다. 문서에서 온 제안은 글 기준으로 한 번만. */
  function perfIdeas(){
    var seen = {}, out = [];
    loadIdeas().forEach(function(it){
      var key = it.docKey || ideaKeyOf(it.text);
      if(seen[key]) return;
      seen[key] = 1;
      out.push(it);
    });
    docItems().forEach(function(d){
      if(seen[d.docKey]) return;
      seen[d.docKey] = 1;
      out.push(d);
    });
    return out;
  }
  function perfOfAi(ai){
    var tasks = getTasks().filter(function(t){ return t.ai === ai; });
    var done = 0, doing = 0, wait = 0;
    tasks.forEach(function(t){
      if(t.status === '완료') done++;
      else if(t.status === '대기') wait++;
      else doing++;
    });
    var ideas = perfIdeas().filter(function(it){
      var p = ideaProposerOf(it);
      return p && p.id === ai;
    });
    var doneTitles = tasks.filter(function(t){ return t.status === '완료'; })
      .map(function(t){ return t.short || t.title; });
    var doingTask = null;
    for(var ti = 0; ti < tasks.length; ti++){
      if(tasks[ti].status === '진행중'){ doingTask = tasks[ti]; break; }
    }
    var topIdea = ideas.length ? String(ideas[0].text || '') : '';
    if(topIdea.length > 64) topIdea = topIdea.slice(0, 64).replace(/\s+$/, '') + '…';
    var rep = null;
    for(var i = 0; i < rptReports.length; i++){
      if(rptReports[i].ai === ai){ rep = rptReports[i]; break; }
    }
    var sm = (rep && rep.summary) || {};
    var repDone = (sm.done || []).filter(function(x){ return !!x; });
    var decide = (sm.decide && sm.decide !== '없음') ? sm.decide : '';
    return {
      ai: ai, done: done, doing: doing, wait: wait, ideas: ideas.length,
      latest: repDone.concat(doneTitles).slice(0, 3),
      doingTitle: doingTask ? (doingTask.short || doingTask.title) : '',
      ideaTop: topIdea,
      decide: decide,
      reportOk: !!(rep && rep.ok !== false), modified: (rep && rep.modified) || ''
    };
  }
  window.__opsPerf = function(){
    try {
      var ids = ['chiking', 'chibujang', 'chibiseo', 'chipro', 'chisiljang', 'chikeuli'];
      return {
        staff: ids.map(perfOfAi),
        tasks: getTasks().length,
        ideas: perfIdeas().length,
        asOf: rptAsOf || ''
      };
    } catch(e){ return null; }
  };

  /* 바깥(사무실)에서 방을 열 때 다시 그릴 수 있게 */
  window.__opsBoot = function(data){ bootReport(data); renderAll(); renderRoles(); renderIdeas(); renderDetails(); renderRuns(); };
})();
