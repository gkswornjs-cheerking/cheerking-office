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
  link.href = 'ops.css';
  root.appendChild(link);
  root.appendChild(tpl.content.cloneNode(true));

  /* ── 여기서부터는 '치어킹 AI팀 회의실' 화면 코드 ── */

  /* ---------- 데이터 ---------- */
  var MEMBERS = [
    {
      id:'chiking', name:'치킹이', tool:'피클 AI', color:'#F472B6',
      part:'여자 치어리더',
      role:'실행 · 루틴',
      line:'핑크 유니폼에 폼폼 든 여자 치어리더 — 말로 끝내지 않고 전화·메일·일정까지 실제로 해 두는 쪽',
      strong:[
        '아침 브리핑·블로그·쇼츠처럼 매일 정해진 루틴',
        '전화·예약·메일 발송·드라이브 정리처럼 손이 필요한 일',
        '나라장터 공고·항공권 특가처럼 계속 지켜봐야 하는 감시'
      ],
      memo:'급한 연락·전화·예약은 먼저 치킹이한테. 대신 결정이 필요한 건 나한테 물어보고 진행.'
    },
    {
      id:'chibiseo', name:'치비서', tool:'ChatGPT', color:'#10B981',
      part:'여자 치어리더',
      role:'기획 · 카피',
      line:'안경 쓰고 단정한 여자 치어리더 — 문구를 여러 안으로 뽑고, 긴 대화로 생각을 정리하는 쪽',
      strong:[
        '회사소개서·아카데미소개서 문구 다듬기',
        '영업 제안 메일 초안 쓰기',
        '말로 풀어둔 아이디어를 문서로 정리하기'
      ],
      memo:'문구는 실제로 바로 쓸 수 있게 여러 안으로 받기.'
    },
    {
      id:'chibujang', name:'치부장', tool:'뮤즈 AI', color:'#3B82F6',
      part:'남자 응원단장',
      role:'영상 · 릴스',
      line:'금장 견장 재킷에 메가폰 든 남자 응원단장 — 10초 클립을 모아 60초 영상으로 만드는 쪽',
      strong:[
        '공연 클립 이어 붙여 60초 홍보영상 만들기',
        '결혼식·행사 릴스·쇼츠 완성본',
        '자막과 음악까지 입힌 최종본'
      ],
      memo:'클립 원본은 드라이브에 올려두면 이어 붙이기 좋아.'
    },
    {
      id:'chisiljang', name:'치실장', tool:'제미나이', color:'#8B5CF6',
      part:'남자 치어리더',
      role:'실무 지원',
      line:'보라 저지 입은 튼튼한 남자 치어리더 — 인수인계 자료처럼 회사 기준을 문서로 잡아 두는 쪽',
      strong:[
        '4대 업무 인수인계 — 단가·프로젝트·마스코트·업무스타일',
        '회사 자료·문서 정리와 최신화',
        '확정된 기준을 계속 같은 형태로 유지하기'
      ],
      memo:'확정 단가·업무 스타일 기준은 여기서 관리.'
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
      memo:'진행중 · 단가·프로젝트·마스코트·업무스타일 기준 정리 중 (자문역)' }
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
  var activeTab = (storedTab === 'report' || storedTab === 'board' || storedTab === 'idea' || storedTab === 'role' || storedTab === 'publish') ? storedTab : 'report';
  var filter = draft('ck_filter') || '';
  var addAi = draft('ck_addai') || 'chiking';

  /* ---------- 유틸 ---------- */
  function $(sel){ return root.querySelector(sel); }
  function esc(s){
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
          '<span class="grp-dot"></span>' +
          '<h3>' + esc(m.name) + '</h3>' +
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

  /* ---------- 📅 주간 발행 현황 ---------- */
  /* 칸 상태는 todo(⏳ 대기) → done(✅ 했다) → miss(❌ 못했다) 순서로 돈다.
     칸마다 localStorage 키 하나씩(ck_pub_<채널>_<YYYY-MM-DD>)에 저장해서
     새로고침·앱을 다시 열어도 값이 남고, 필요하면 `mini-app state set` 으로
     치킹이가 직접 바꿔 둘 수도 있다. */
  var PUB_FLOW = ['todo', 'done', 'miss'];
  var PUB_BADGE = { todo:'⏳ 대기', done:'✅ 했다', miss:'❌ 못했다' };
  var PUB_DOW = ['월', '화', '수', '목', '금', '토', '일'];

  /* 이번 주 초기 상태 (2026-12-16 수요일 기준으로 대표님이 알려 주신 실제 진행) */
  var PUB_DEFAULT = {
    'ck_pub_blog_2026-12-14': 'done',
    'ck_pub_blog_2026-12-15': 'done',
    'ck_pub_blog_2026-12-16': 'done'
  };
  var PUB_NOTE = {
    'ck_pub_blog_2026-12-16': '구글 자동 발행 + 네이버 초안 전달 완료'
  };

  var PUB_CHANNELS = [
    {
      id:'blog', em:'📝', name:'블로그', who:'치킹이', color:'#F472B6',
      meta:'매일 10:30 · 네이버 + 구글',
      slots:[
        { dow:0, lab:'네이버 + 구글 블로그 · 10:30' },
        { dow:1, lab:'네이버 + 구글 + 치어킹 공식 블로그 · 10:30' },
        { dow:2, lab:'네이버 + 구글 블로그 · 10:30' },
        { dow:3, lab:'네이버 + 구글 블로그 · 10:30' },
        { dow:4, lab:'네이버 + 구글 + 치어킹 공식 블로그 · 10:30' },
        { dow:5, lab:'네이버 + 구글 블로그 · 10:30' },
        { dow:6, lab:'네이버 + 구글 블로그 · 10:30' }
      ]
    },
    {
      id:'youtube', em:'▶️', name:'유튜브', who:'치비서', color:'#10B981',
      meta:'월·수·금 쇼츠 / 토 긴 영상 · 19:00',
      slots:[
        { dow:0, lab:'쇼츠 한 편 올리기 · 19:00' },
        { dow:2, lab:'쇼츠 한 편 올리기 · 19:00' },
        { dow:4, lab:'쇼츠 한 편 올리기 · 19:00' },
        { dow:5, lab:'토요일 긴 영상 한 편 · 19:00' }
      ]
    },
    {
      id:'sns', em:'◎', name:'공식 인스타 · 스레드', who:'치부장', color:'#3B82F6',
      meta:'화·목·일 19:00 · @cheerking_korea',
      slots:[
        { dow:1, lab:'인스타 릴스 + 스레드 · 19:00' },
        { dow:3, lab:'인스타 릴스 + 스레드 · 19:00' },
        { dow:6, lab:'인스타 릴스 + 스레드 · 19:00' }
      ]
    }
  ];

  function pubYmd(d){
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  /* 이번 주 월~일 (오늘이 속한 주). 날짜가 바뀌면 새 주가 자동으로 잡힌다. */
  function pubWeek(){
    var now = new Date();
    var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    var todayKey = pubYmd(now), out = [];
    for(var i = 0; i < 7; i++){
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
    var v = sget(key);
    if(PUB_FLOW.indexOf(v) >= 0) return v;
    return PUB_DEFAULT[key] || 'todo';
  }

  function renderPublish(){
    var week = pubWeek();
    var today = null;
    for(var t = 0; t < week.length; t++){ if(week[t].today) today = week[t]; }
    if(!today) today = week[0];

    var wk = $('#pubWeek');
    if(wk) wk.textContent = week[0].mmdd + '(월) ~ ' + week[6].mmdd + '(일) · 오늘 ' + PUB_DOW[today.dow] + '요일';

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
        if(st === 'done') oc.done++;
        var tags = '';
        if(day.today) tags += '<span class="pub-tag today">오늘</span>';
        else if(day.past && st === 'todo') tags += '<span class="pub-tag past">지난 날</span>';
        return '<button class="pub-slot ' + st + '" type="button" data-key="' + esc(key) + '"' +
            ' data-name="' + esc(ch.name) + '" data-when="' + esc(day.mmdd) + '"' +
            ' aria-label="' + esc(day.mmdd + ' ' + PUB_DOW[day.dow] + '요일 ' + ch.name + ' — ' + PUB_BADGE[st] + ', 누르면 다음 상태로 바뀝니다') + '">' +
            '<span class="pub-when"><b class="pub-day">' + PUB_DOW[day.dow] + '</b>' +
              '<span class="pub-date">' + esc(day.mmdd) + '</span>' + tags + '</span>' +
            '<span class="pub-badge">' + PUB_BADGE[st] + '</span>' +
            '<span class="pub-lab">' + esc(sl.lab) + '</span>' +
            (PUB_NOTE[key] ? '<span class="pub-note">· ' + esc(PUB_NOTE[key]) + '</span>' : '') +
          '</button>';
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
    if(sum) sum.innerHTML =
      '<div class="pub-k done"><b>' + cnt.done + '</b><span>✅ 했다</span></div>' +
      '<div class="pub-k todo"><b>' + cnt.todo + '</b><span>⏳ 대기</span></div>' +
      '<div class="pub-k miss"><b>' + cnt.miss + '</b><span>❌ 못했다</span></div>';

    var line = $('#pubLine');
    if(line) line.innerHTML = '<span>이번 주 달성률 <b>' + rate + '%</b></span>' +
      '<span class="pub-counts">완료 ' + cnt.done + '건 / 예정 ' + cnt.todo + '건 / 미완 ' + cnt.miss + '건</span>';

    var ow = $('#pubOwners');
    if(ow) ow.innerHTML = PUB_CHANNELS.map(function(ch){
      var c = own[ch.id];
      return '<span class="pub-own" style="--c:' + ch.color + '"><span class="d"></span>' +
        esc(ch.who) + ' <i>' + c.done + '/' + c.total + '</i></span>';
    }).join('');

    var chs = $('#pubChs');
    if(chs) chs.innerHTML = html;
  }

  function pubCycle(key, btn){
    var cur = pubState(key);
    var next = PUB_FLOW[(PUB_FLOW.indexOf(cur) + 1) % PUB_FLOW.length];
    sset(key, next);
    renderPublish();
    toast((btn ? btn.dataset.when + ' ' + btn.dataset.name + ' → ' : '') + PUB_BADGE[next]);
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
    ['report', 'board', 'idea', 'publish', 'role'].forEach(function(n){
      var p = root.querySelector('#panel-' + n);
      if(p) p.hidden = (n !== name);
    });
    if(name === 'publish') renderPublish();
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
    if(fromUser && activeTab !== 'board') setTab('board', false);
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
        '<span class="dot" aria-hidden="true"></span>' +
        '<h3>' + esc(m ? m.name : (rep.name || '보고서')) + '</h3>' +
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
        (link ? '<a class="rbtn doclink" href="' + esc(link) + '" target="_blank" rel="noopener">문서 열기 ↗</a>' : '') +
      '</div>';

    if(opened){
      html += '<div class="rfull">' + rptFull(rep);
      if(g.extras.length){
        html += '<p class="rflag">같은 비서의 다른 문서</p><div class="rxlist">' +
          g.extras.map(function(x){
            var href = x.webViewLink || DOC_URL[x.ai] || '';
            return '<a class="rbtn" href="' + esc(href) + '" target="_blank" rel="noopener">' +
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
    { id:'chibiseo', name:'치비서', color:'#10B981' },
    { id:'chibujang', name:'치부장', color:'#3B82F6' },
    { id:'chisiljang', name:'치실장', color:'#8B5CF6' }
  ];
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
  function ideaItemOf(id){
    var raw = sget('ck_idea_' + id);
    if(!raw) return null;
    try {
      var o = JSON.parse(raw);
      return (o && o.id && o.text) ? o : null;
    } catch(e){ return null; }
  }
  function saveIdeaItem(o){ sset('ck_idea_' + o.id, JSON.stringify(o)); }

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
    try {
      for(var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if(!k || k.indexOf('ck_idea_') !== 0) continue;
        var o = ideaItemOf(k.slice('ck_idea_'.length));
        if(o) out.push(o);
      }
    } catch(e){}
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
    }
    var nm = String(obj.name || obj.title || '');
    for(var m = 0; m < PROPOSERS.length; m++){
      if(nm.indexOf(PROPOSERS[m].name) >= 0) return PROPOSERS[m];
    }
    return null;
  }

  function whoOf(it){
    var p = ideaProposerOf(it);
    return { name: p ? p.name : String(it.name || '회의실'), color: p ? p.color : 'var(--ink3)' };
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

  // 저장본 + 문서 제안을 하나로 합친 목록 (같은 글은 저장본 하나만)
  function ideaAll(){
    var stored = loadIdeas();
    var hidden = {}, byKey = {};
    stored.forEach(function(it){
      var key = it.docKey || ideaKeyOf(it.text);
      if(it.hidden) hidden[key] = 1;
      if(it.docKey) byKey[it.docKey] = 1;
    });
    var out = stored.filter(function(it){ return !it.hidden; });
    docItems().forEach(function(d){
      if(hidden[d.docKey] || byKey[d.docKey]) return;
      out.push(d);
    });
    out.sort(function(a, b){ return String(b.made || '').localeCompare(String(a.made || '')); });
    return out;
  }

  function lastRunText(){
    try {
      var raw = sget('ck_idea_run');
      if(!raw) return '';
      var obj = JSON.parse(raw);
      return (obj && obj.text) ? String(obj.text) : '';
    } catch(e){ return ''; }
  }

  function ideaCard(it){
    var who = whoOf(it);
    var on = it.status !== IDEA_STATUS[0];
    var ran = lastRunText() && lastRunText() === String(it.text || '');
    return '<article class="icard" data-id="' + esc(it.id) + '" style="--c:' + who.color + '">' +
      '<div class="icard-top">' +
        '<span class="iwho"><span class="d"></span>' + esc(who.name) + '</span>' +
        '<button class="istar' + (on ? ' on' : '') + '" type="button" data-act="star" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + (on ? '찜 풀기' : '찜하기') + '">' + (on ? '⭐' : '☆') + '</button>' +
      '</div>' +
      '<p class="itxt">' + esc(it.text) + '</p>' +
      '<div class="icard-foot">' +
        '<a class="run-link' + (ran ? ' done' : '') + '" data-act="run" href="prompt:치어킹 AI팀 회의실에서 방금 고른 아이디어 바로 실행하자!">' + (ran ? '✅ 실행 요청됨' : '🚀 이거 실행') + '</a>' +
        '<a class="run-link" data-act="detail" href="prompt:치어킹 AI팀 회의실에서 방금 고른 아이디어 더 자세히 설명해 줘!">🔍 더 자세히 설명</a>' +
        '<button class="run-link" type="button" data-act="ask-open">💬 질문하기</button>' +
        '<button class="run-link" type="button" data-act="hide">🗑️ 빼기</button>' +
      '</div>' +
      '<div class="iask-edit">' +
        '<textarea rows="2" class="iask-input" placeholder="이 아이디어에 대해 궁금한 점을 적어 주세요"></textarea>' +
        '<div class="row">' +
          '<a class="btn tiny primary run-link" data-act="ask-send" href="prompt:치어킹 AI팀 회의실 아이디어에 대해 방금 적은 질문 답해 줘!">📨 질문 보내기</a>' +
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
    var o = null;
    if(it.doc){
      o = {
        id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 900 + 100).toString(36),
        docKey: it.docKey,
        by: it.by || ideaBy,
        cat: ideaCat,
        status: it.status || IDEA_STATUS[0],
        text: it.text,
        made: it.made || new Date().toISOString()
      };
    } else {
      o = ideaItemOf(it.id);
      if(o && it.docKey && !o.docKey) o.docKey = it.docKey;
    }
    if(!o) return null;
    if(over){ for(var k in over){ if(Object.prototype.hasOwnProperty.call(over, k)) o[k] = over[k]; } }
    saveIdeaItem(o);
    return o;
  }

  function purgePlaceholders(){
    // 예전에 깔아 둔 '치비서 자리 — …' 빈 자리 카드를 저장본에서 지운다
    var kill = [];
    try {
      for(var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if(!k || k.indexOf('ck_idea_') !== 0) continue;
        var o = ideaItemOf(k.slice('ck_idea_'.length));
        if(o && PLACEHOLDER_RE.test(String(o.text || '').trim())) kill.push(o.id);
      }
    } catch(e){}
    kill.forEach(function(id){ sdel('ck_idea_' + id); });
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

  // 카드는 어느 출처든 똑같이 동작한다: 별 하나로 찜하기/풀기, 🚀 이거 실행으로 바로 실행
  $('#ideaFeed').addEventListener('click', function(e){
    var cancelBtn = e.target.closest('[data-act="ask-cancel"]');
    if(cancelBtn){
      var ac = cancelBtn.closest('.icard');
      if(ac) ac.classList.remove('asking');
      return;
    }
    var run = e.target.closest('.run-link');
    if(run){
      var act = run.dataset.act || 'run';
      var rc = run.closest('.icard');
      var ri = rc ? ideaById[rc.dataset.id] : null;
      if(act === 'ask-open'){
        if(!rc) return;
        rc.classList.add('asking');
        var qi = rc.querySelector('.iask-input');
        if(qi) qi.focus();
        return;
      }
      if(act === 'ask-send'){
        var qval = rc ? ((rc.querySelector('.iask-input') || {}).value || '').trim() : '';
        if(ri){
          try {
            sset('ck_idea_ask', JSON.stringify({
              by: whoOf(ri).name, text: ri.text, question: qval, ts: new Date().toISOString()
            }));
          } catch(err){}
        }
        toast('📨 치킹이한테 질문 보냈어요!');
        if(rc) rc.classList.remove('asking');
        return;
      }
      if(act === 'hide'){
        if(!ri) return;
        if(!ideaTouch(ri, { hidden: true })){ toast('빼지 못했어요'); return; }
        renderIdeas();
        toast('🗑️ 목록에서 뺐어요');
        return;
      }
      if(act === 'detail'){
        if(ri){
          try {
            sset('ck_idea_detail', JSON.stringify({
              by: whoOf(ri).name, text: ri.text, ts: new Date().toISOString()
            }));
          } catch(err){}
        }
        run.textContent = '✅ 설명 요청됨';
        toast('🔍 치킹이한테 자세한 설명 요청했어요!');
        return;
      }
      // prompt: 시트는 그대로 뜨고, 어느 아이디어였는지는 ck_idea_run 에 남긴다
      if(ri){
        try {
          sset('ck_idea_run', JSON.stringify({
            by: whoOf(ri).name, text: ri.text, ts: new Date().toISOString()
          }));
        } catch(err){}
      }
      run.textContent = '✅ 실행 요청됨';
      run.classList.add('done');
      toast('🚀 치킹이한테 실행 요청했어요!');
      return;
    }
    var b = e.target.closest('[data-act="star"]');
    if(!b) return;
    var card = e.target.closest('.icard');
    if(!card) return;
    var it = ideaById[card.dataset.id];
    if(!it) return;
    var on = it.status !== IDEA_STATUS[0];
    var next = on ? IDEA_STATUS[0] : IDEA_STATUS[1];
    if(!ideaTouch(it, { status: next })){ toast('저장하지 못했어요'); return; }
    renderIdeas();
    toast(on ? '찜을 풀었어요' : '⭐ 찜했어요');
  });

  /* ---------- 이벤트 ---------- */
  $('#filters').addEventListener('click', function(e){
    var b = e.target.closest('.chip');
    if(!b) return;
    setFilter(b.dataset.filter, true);
  });

  $('#scene').addEventListener('click', function(e){
    var el = e.target.closest('.bub, .avatar');
    if(!el) return;
    var ai = el.dataset.ai;
    setFilter(filter === ai ? '' : ai, true);
  });
  $('#scene').addEventListener('keydown', function(e){
    if(e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target.closest('.avatar');
    if(!el) return;
    e.preventDefault();
    var ai = el.dataset.ai;
    setFilter(filter === ai ? '' : ai, true);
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

  var pubHost = $('#pubChs');
  if(pubHost){
    pubHost.addEventListener('click', function(e){
      var b = e.target.closest('.pub-slot');
      if(!b) return;
      pubCycle(b.dataset.key, b);
    });
  }

  /* ---------- 시작 ---------- */
  renderAll();
  renderRoles();
  renderAddPicks();
  renderPublish();
  seedIdeas();
  renderIdeaBy();
  renderIdeas();
  bootReport();
  setTab(activeTab, false);

  /* 바깥(사무실)에서 방을 열 때 다시 그릴 수 있게 */
  window.__opsBoot = function(data){ bootReport(data); renderAll(); renderRoles(); renderIdeas(); renderPublish(); };
})();
