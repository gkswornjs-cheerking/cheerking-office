/* 🏟️ 흥행 전광판 · 🎬 AI 영화감독실 (4칸 주문서) — 2026-12-23 신설
   - 기존 2×2 4방(대표님실·업무상황실·SNS 예약·전광판실·정산·수익실)은 건드리지 않는다.
   - 메인 바로가기 버튼(#btnShowtime · #btnDirector) → 풀스크린(#showtimeFull · #directorFull)
   - 전광판 데이터   : localStorage 개별 키 ck_board_*  (없으면 아래 DEFAULT, 상태값은 언제든 교체 가능)
   - 영화감독실 주문 : localStorage 개별 키 ck_film_who · ck_film_where · ck_film_what · ck_film_len · ck_film_audio · ck_film_saved
       ※ 영화감독실 4칸은 '사용자가 탭할 때'만 저장한다(페이지를 열 때 기본값을 덮어쓰지 않는다).
*/
(function(){
  'use strict';

  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s){
    /* 2026-12-30 대표님 지시: 화면에 백틱·마크다운 기호·화살표·cr 축약어가 그대로 찍히지 않게 방어 정제 */
    var t = String(s == null ? '' : s);
    t = t.replace(/`+/g, '').replace(/\*\*|__/g, '').replace(/^\s{0,3}#{1,6}\s*/gm, '')
         .replace(/\s*(?:→|⇒|➔|➜|⟶)\s*/g, '에서 ').replace(/(\d[\d,\.]*)\s*cr\b/g, '$1 크레딧');
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function lsGet(k, d){ try{ var v = localStorage.getItem(k); return v == null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); return true; }catch(e){ return false; } }
  function lsJson(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function nowStamp(){
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function toast(msg, warn){
    var el = $('#toast'); if (!el) return;
    el.textContent = msg;
    el.className = 'toast on' + (warn ? ' warn' : '');
    if (toast._t) clearTimeout(toast._t);
    toast._t = setTimeout(function(){ el.className = 'toast'; }, 2400);
  }

  /* ── 한국어 조사 (이/가 · 은/는 · 을/를 · 과/와) ── */
  function J(word, withB, noB){
    var s = String(word || '');
    if (!s) return noB;
    var ch = s.charCodeAt(s.length - 1);
    if (ch < 0xAC00 || ch > 0xD7A3) return noB;
    return ((ch - 0xAC00) % 28 > 0) ? withB : noB;
  }
  function iGa(w){ return w + J(w, '이', '가'); }
  function eulReul(w){ return w + J(w, '을', '를'); }
  function gwaWa(w){ return w + J(w, '과', '와'); }

  var VIEWER = !!window.__CFO_VIEWER__;

  /* ════════════════════════════════════════════════════════════
     ① 🏟️ 흥행 전광판 — 데이터 (localStorage ck_board_* · 개별 키)
     ════════════════════════════════════════════════════════════ */
  var BOARD_KEYS = ['ck_board_meta', 'ck_board_top', 'ck_board_growth', 'ck_board_record',
                    'ck_board_yt_ck', 'ck_board_yt_rebne', 'ck_board_ig', 'ck_board_threads',
                    'ck_board_tiktok', 'ck_board_clip'];
  var BOARD_ORDER = ['ck_board_yt_ck', 'ck_board_yt_rebne', 'ck_board_ig', 'ck_board_threads', 'ck_board_tiktok', 'ck_board_clip'];

  /* 2026-12-23 08:44 기준 실측 · 검증된 값만 넣는다 (추측 금지)
     status: fresh = 오늘 실측 / stale = 이전 확인(재확인 필요) / pending = 집계 대기 */
  var BOARD_DEFAULT = {
    ck_board_meta: {
      stamp: '2026-12-23 08:44',
      note: '확인된 실측 수치만 올라와요. 확인 시각이 오래된 값은 「이전 확인」, 아직 못 잰 값은 「집계 대기」로 구분했어요.'
    },
    ck_board_top: {
      label: '오늘의 인기 영상', value: '집계 대기',
      sub: '오늘(12-23) 영상 조회수를 아직 모았어요', stamp: '', status: 'pending'
    },
    ck_board_growth: {
      label: '전일 대비 성장률', value: '집계 대기',
      sub: '어제·오늘 같은 기준의 채널 수치가 없어요', stamp: '', status: 'pending'
    },
    ck_board_record: {
      label: '최고 기록', value: '298회',
      sub: '확인된 최고 조회 — 유튜브 쇼츠 · 김제현 단장 93초 영상 · 좋아요 5',
      stamp: '2026-12-20 02:58', status: 'stale'
    },
    ck_board_yt_ck: {
      platform: '유튜브', name: '치어킹코리아', handle: '@치어킹코리아',
      primaryLabel: '구독자', primary: '6,168', primaryUnit: '명',
      stats: [['최근 28일 조회수', '672회'], ['시청 시간', '13.4시간'], ['수익 창출', '꺼짐']],
      note: '유튜브 스튜디오에서 확인한 수치예요. 이후 재확인은 없었어요.',
      stamp: '2026-12-14 11:47', status: 'stale', source: '유튜브 스튜디오'
    },
    ck_board_yt_rebne: {
      platform: '유튜브', name: '치어킹받네', handle: '@치어킹받네',
      primaryLabel: '구독자', primary: '4', primaryUnit: '명',
      stats: [],
      note: '유튜브 스튜디오에서 확인한 수치예요. 이후 재확인은 없었어요. (참고: 12-22 프로필·배너 게시, 《엘리베이터 문 닫힘》 1화 12-23 19:00 공개 예정)',
      stamp: '2026-12-13 23:10', status: 'stale', source: '유튜브 스튜디오'
    },
    ck_board_ig: {
      platform: '인스타그램', name: '공식 인스타그램', handle: '@cheerking_korea',
      primaryLabel: '팔로워', primary: '3,625', primaryUnit: '명',
      stats: [['하이라이트', '5개']],
      note: '브라우저로 @cheerking_korea 프로필에서 확인한 수치예요. 이후 재확인은 없었어요.',
      stamp: '2026-12-15 15:13', status: 'stale', source: '인스타그램 프로필'
    },
    ck_board_threads: {
      platform: '스레드', name: '공식 스레드', handle: '@cheerking_korea',
      primaryLabel: '팔로워', primary: '779', primaryUnit: '명',
      stats: [['연동', '인스타 @cheerking_korea']],
      note: '인스타그램 계정과 연동돼 넘어온 팔로워 수예요. 이후 재확인은 없었어요.',
      stamp: '2026-12-16 12:07', status: 'stale', source: '스레드 프로필 화면'
    },
    ck_board_tiktok: {
      platform: '틱톡', name: '치어킹받네 | CHEERKING', handle: '@.cheerking',
      primaryLabel: '팔로워', primary: '0', primaryUnit: '명',
      stats: [['팔로잉', '1'], ['좋아요', '0'], ['공개 영상', '1건'], ['조회수', '1']],
      note: '「10인조 소개」 공개 완료 · 《엘리베이터 문 닫힘》 2026-12-23 공개 예약',
      stamp: '2026-12-23 08:44', status: 'fresh', source: '틱톡 스크린샷 실측'
    },
    ck_board_clip: {
      platform: '네이버 클립', name: '공식 네이버 클립', handle: '@cheerking_korea',
      primaryLabel: '팔로워', primary: null, primaryUnit: '명',
      stats: [['공개 클립', '1개 (첫 영상)']],
      note: '팔로워 수는 아직 미확인이에요. 단체아이디라 클립 수익화는 안 되고, 2026-12-23 13:04부터 매일 13:00 공식 클립을 1개씩 올려요.',
      stamp: '2026-12-18 01:19', status: 'pending', source: '클립 개설·첫 업로드 화면'
    }
  };

  function boardValue(key){
    var v = lsJson(key, null);
    var d = BOARD_DEFAULT[key];
    if (!v || typeof v !== 'object') return d;
    var out = {}, k;
    for (k in d){ if (Object.prototype.hasOwnProperty.call(d, k)) out[k] = d[k]; }
    for (k in v){ if (Object.prototype.hasOwnProperty.call(v, k)) out[k] = v[k]; }
    return out;
  }
  function boardData(){
    var out = {};
    BOARD_KEYS.forEach(function(k){ out[k] = boardValue(k); });
    return out;
  }
  function boardBadge(st){
    if (st === 'fresh') return '<span class="sb-badge fresh">● 오늘 실측</span>';
    if (st === 'stale') return '<span class="sb-badge stale">◐ 이전 확인</span>';
    return '<span class="sb-badge wait">○ 집계 대기</span>';
  }
  function boardSumCard(s, key){
    var waiting = (s.status === 'pending' || !s.value);
    var h = '<article class="sb-sum-card" data-board="' + key + '">'
      + '<div class="sb-sum-label">' + esc(s.label || '') + '</div>'
      + '<div class="sb-sum-val' + (waiting ? ' wait' : '') + '">' + esc(waiting ? (s.value || '집계 대기') : s.value) + '</div>';
    if (s.sub) h += '<div class="sb-sum-sub">' + esc(s.sub) + '</div>';
    if (s.stamp) h += '<div class="sb-sum-stamp">🕒 ' + esc(s.stamp) + ' 기준</div>';
    h += '</article>';
    return h;
  }
  function boardChanCard(c, key){
    var waiting = (c.primary == null || c.primary === '');
    var st = c.status || (waiting ? 'pending' : 'stale');
    var h = '<article class="sb-card st-' + esc(st) + '" data-board="' + key + '">'
      + '<div class="sb-card-top"><span class="sb-plat">' + esc(c.platform || '') + '</span>' + boardBadge(st) + '</div>'
      + '<h3 class="sb-name">' + esc(c.name || '') + '</h3>'
      + '<div class="sb-handle">' + esc(c.handle || '') + '</div>'
      + '<div class="sb-main"><div class="sb-main-label">' + esc(c.primaryLabel || '') + '</div>'
      + '<div class="sb-num-row">'
      + (waiting
          ? '<span class="sb-num dim">미확인</span>'
          : '<span class="sb-num">' + esc(c.primary) + '</span><span class="sb-unit">' + esc(c.primaryUnit || '') + '</span>')
      + '</div></div>';
    if (c.stats && c.stats.length){
      h += '<ul class="sb-stats">' + c.stats.map(function(p){
        return '<li><span>' + esc(p[0]) + '</span><b>' + esc(p[1]) + '</b></li>';
      }).join('') + '</ul>';
    }
    if (c.note) h += '<p class="sb-note">' + esc(c.note) + '</p>';
    if (c.stamp) h += '<div class="sb-stamp">🕒 <b>' + esc(c.stamp) + '</b> 기준' + (c.source ? '<span class="sb-src">' + esc(c.source) + '</span>' : '') + '</div>';
    h += '</article>';
    return h;
  }

  function renderShowtime(){
    var host = $('#showBody'); if (!host) return;
    var B = boardData();
    var meta = B.ck_board_meta;
    var chans = BOARD_ORDER.map(function(k){ return { key: k, c: B[k] }; });
    var fresh = chans.filter(function(x){ return x.c.status === 'fresh'; }).length;
    var waitingN = chans.filter(function(x){ return x.c.status === 'pending'; }).length;

    var h = '<div class="sh-wrap">';
    h += '<section class="sh-hero" aria-label="전광판 기준">'
       + '<div class="sh-hero-top">'
       +   '<span class="sh-hero-badge">실측 ' + chans.length + '채널</span>'
       +   '<span class="sh-hero-badge amber">오늘 갱신 ' + fresh + '건</span>'
       +   (waitingN ? '<span class="sh-hero-badge line">집계 대기 ' + waitingN + '건</span>' : '')
       + '</div>'
       + '<div class="sh-hero-tt">치어킹코리아 공식 채널 6곳</div>'
       + '<div class="sh-hero-stamp"><small class="cap">전광판 기준</small><b>' + esc(meta.stamp || '') + '</b><small>기준</small></div>'
       + '<p class="sb-note">' + esc(meta.note || '') + '</p>'
       + '</section>';

    h += '<section class="sb-summary" aria-label="전광판 요약">'
       + boardSumCard(B.ck_board_top, 'ck_board_top')
       + boardSumCard(B.ck_board_growth, 'ck_board_growth')
       + boardSumCard(B.ck_board_record, 'ck_board_record')
       + '</section>';

    h += '<section class="sb-grid" aria-label="공식 채널 6곳">'
       + chans.map(function(x){ return boardChanCard(x.c, x.key); }).join('')
       + '</section>';

    h += '<p class="sh-foot"><b>갱신 방법</b> — 치비서 · 치부장 · 치킹이가 하루 1~2회 실측한 값으로 <b>ck_board_*</b> 저장값을 바꾸면 이 전광판이 그대로 다시 그려져요. 확인이 오래된 값은 「이전 확인」, 아직 못 잰 값은 「집계 대기」로 남겨요.</p>';
    h += '</div>';

    host.innerHTML = h;

    var sub = $('#showbarBoardSub');
    if (sub) sub.textContent = '실측 6채널 · 오늘 1건';
  }

  /* ════════════════════════════════════════════════════════════
     ② 🎬 AI 영화감독실 — 4칸 주문서
     ════════════════════════════════════════════════════════════ */
  var FILM_KEYS = {
    who: 'ck_film_who', where: 'ck_film_where', what: 'ck_film_what',
    len: 'ck_film_len', audio: 'ck_film_audio', saved: 'ck_film_saved'
  };

  /* ✅ Kling Element 등록 완료 13종 (2026-12-22 23:18 실측 기준) */
  var CHARS = [
    { id:'hank',     name:'한재권_실물CK', call:'한재권 대표님', emoji:'👑', el:'한재권_실물CK', desc:'대표님 · 실물 CK', prop:'CK 재킷 자락' },
    { id:'kimjuil',  name:'김주일_실물CK', call:'김주일 단장님', emoji:'🎤', el:'김주일_실물CK', desc:'단장님 · 실물 CK', prop:'단장님 마이크' },
    { id:'chidung',  name:'치둥이', call:'치둥이', emoji:'🐻', el:'치둥이', desc:'곰 대장 · 골드 호루라기', prop:'골드 호루라기' },
    { id:'mongka',   name:'몽카', call:'몽카', emoji:'🦙', el:'알파카', desc:'레드/골드 폼폼', prop:'레드·골드 폼폼' },
    { id:'datori',   name:'다토리', call:'다토리', emoji:'🐿️', el:'다람쥐', desc:'막대풍선', prop:'막대풍선' },
    { id:'pyoros',   name:'표로스', call:'표로스', emoji:'🐆', el:'표범', desc:'골드 확성기', prop:'골드 확성기' },
    { id:'dikung',   name:'디쿵', call:'디쿵', emoji:'🦖', el:'공룡', desc:'응원 피켓', prop:'CHEERKING 응원 피켓' },
    { id:'bbangkun', name:'빵쿤이', call:'빵쿤이', emoji:'🦝', el:'라쿤', desc:'슬로건 타월', prop:'CHEERKING 슬로건 타월' },
    { id:'kkwakdeok',name:'꽥덕이', call:'꽥덕이', emoji:'🦆', el:'오리', desc:'에어혼', prop:'에어혼' },
    { id:'torina',   name:'토리나', call:'토리나', emoji:'🐰', el:'토끼', desc:'대형 폼핑거', prop:'대형 응원 폼핑거' },
    { id:'dungtak',  name:'둥탁이', call:'둥탁이', emoji:'🦭', el:'물범', desc:'CK 작은 북', prop:'CK 작은 북' },
    { id:'yeorubi',  name:'여루비', call:'여루비', emoji:'🦊', el:'사막여우', desc:'CHEERKING 깃발', prop:'CHEERKING 깃발' },
    { id:'hank_old', name:'한재권 단장님', call:'한재권 단장님', emoji:'🧸', el:'한재권 단장님', desc:'구 Element · 인형판 대표님', prop:'인형판 마이크' }
  ];
  /* ⚠️ Element 미등록 응원단장님 11명 (2026-12-24 00:04 · 40% 클린 마스터 완료 13명 중 Element 미등록 11명)
     — 고르면 0cr 키프레임 선검수 경고. (07 김상헌 = v3 확정 반영 → 13명 전원 마스터 완료) */
  var UNREG_RAW = [
    { id:'u03', no:'03', real:'김제현' }, { id:'u07', no:'07', real:'김상헌' },
    { id:'u08', no:'08', real:'이창호' }, { id:'u09', no:'09', real:'이윤승' },
    { id:'u10', no:'10', real:'서한국' }, { id:'u11', no:'11', real:'박승건' },
    { id:'u12', no:'12', real:'박민수' }, { id:'u13', no:'13', real:'작은김정석' },
    { id:'u14', no:'14', real:'송종민' }, { id:'u16', no:'16', real:'최동환' },
    { id:'u18', no:'18', real:'최문석' }
  ];
  var UNREGS = UNREG_RAW.map(function(u, i){
    var label = VIEWER ? ('미등록 단장 ' + (i + 1)) : (u.no + ' ' + u.real);
    return { id: u.id, name: label, orig: u.no + ' ' + u.real, call: label,
             emoji: '⚠️', el: null, desc: '40% 마스터 완료 · Element 미등록 · 0cr 선검수', prop: '응원 소품', unreg: true };
  });

  /* 🎨 2026-12-24 00:04: 응원단장 13인 40% 클린 마스터 현황 (work/master_cards/CK_FINAL_MASTER · 최종 확정)
     - master:'done' = 40% 클린 스튜디오 마스터 완성 13명 전원 (01·02·03·07·08·09·10·11·12·13·14·16·18)
     - master:'wait' = 사진 대기 (0명 — 07 김상헌도 v3로 확정되며 전원 완료)
     - element:true = Kling Element 등록 완료 — 01 한재권(한재권_실물CK) · 02 김주일(김주일_실물CK) 2명뿐
     ※ '40% 마스터 완료'와 'Kling Element 등록 여부'는 별개다 — 섞어 쓰지 않는다. */
  var CAPTAINS = [
    { no:'01', name:'한재권', master:'done', element:true },
    { no:'02', name:'김주일', master:'done', element:true },
    { no:'03', name:'김제현', master:'done', element:false },
    { no:'07', name:'김상헌', master:'done', element:false },
    { no:'08', name:'이창호', master:'done', element:false },
    { no:'09', name:'이윤승', master:'done', element:false },
    { no:'10', name:'서한국', master:'done', element:false },
    { no:'11', name:'박승건', master:'done', element:false },
    { no:'12', name:'박민수', master:'done', element:false },
    { no:'13', name:'작은김정석', master:'done', element:false },
    { no:'14', name:'송종민', master:'done', element:false },
    { no:'16', name:'최동환', master:'done', element:false },
    { no:'18', name:'최문석', master:'done', element:false }
  ];

  /* 🖼️ 최신 예시 갤러리 — 2026-12-24 자산을 압축 WebP 썸네일로 (assets/director/) */
  var GALLERY = [
    { id:'captains13', src:'assets/director/example_captains13.webp', wide:true,
      title:'응원단장 13인 · 40% 클린 마스터',
      sub:'2026-12-24 최종 확정 · 13명 전원 완료 (07 김상헌 반영)' },
    { id:'mascot3', src:'assets/director/example_mascot3.webp',
      title:'마스코트 3인방 최신 의상 3각도',
      sub:'① 치둥이 A · ② 몽카 B · ⑨ 둥탁이 B · 정면/옆면/뒷면' },
    { id:'mv10', src:'assets/director/example_mv10.webp',
      title:'공식 주제곡 10컷 극장판 키프레임 완전판',
      sub: VIEWER ? '3단 변신 · 13인 + 10마스코트 = 23캐릭터 완전판'
                  : '3단 변신 · 13인 + 10마스코트 = 23캐릭터 완전판 (07 김상헌 합류)' },
    { id:'hero3', src:'assets/director/example_hero3.webp', wide:true, strip:true,
      title:'10컷 극장판 MV · 3단 변신 의상 비교',
      sub:'C1~C4 CK 바시티 → C5·C6 무대 제복 v2 → C9 광택 블랙 정장 · 0cr' }
  ];
  function galleryById(id){ for (var i = 0; i < GALLERY.length; i++){ if (GALLERY[i].id === id) return GALLERY[i]; } return null; }
  var ALL_CHARS = CHARS.concat(UNREGS);
  var CHAR_BY_ID = {};
  ALL_CHARS.forEach(function(c){ CHAR_BY_ID[c.id] = c; });

  var PLACES = [
    { id:'jamsil',   name:'잠실 야구장', ko:'야간 경기장 · 관중석 함성 · 푸른 잔디 · 대형 전광판', desc:'관중석 함성 · 대형 전광판' },
    { id:'practice', name:'아카데미 연습실', ko:'거울 벽 · 매트 · 스피커가 있는 연습실', desc:'거울 벽 · 매트 · 스피커' },
    { id:'elevator', name:'엘리베이터', ko:'좁은 금속 엘리베이터 · 층 버튼 패널', desc:'좁은 금속 엘리베이터 · 층 버튼' },
    { id:'waiting',  name:'대기실', ko:'야구장 대기실 · 사물함 · 벤치', desc:'야구장 대기실 · 사물함 · 벤치' },
    { id:'stage',    name:'무대/행사장', ko:'야외 행사 무대 · 조명 · 현수막', desc:'야외 행사 무대 · 조명 · 현수막' },
    { id:'street',   name:'부천/마포 거리', ko:'부천 중동·마포 성미산길 골목', desc:'부천 중동 · 마포 골목길' },
    { id:'xmas',     name:'크리스마스 스튜디오', ko:'트리 · 반짝이 조명 · 선물 상자 · 크리스마스 배경', desc:'트리 · 반짝이 조명 · 선물 상자' }
  ];

  var THEMES = [
    { id:'scold', name:'잡도리 코미디', icon:'🗣️', desc:'4박자 호통 · "안 된다? 못 한다?"',
      titles: function(a){ return [
        a.n1 + ' 잡도리 — ' + a.pname + '에서 딱 걸렸다',
        '「안 된다? 못 한다?」 ' + a.n1 + '의 4박자 호통',
        a.pname + ' 한복판, ' + a.n1 + ' vs ' + a.n2
      ]; },
      hook: function(a){ return a.pname + ', ' + iGa(a.n1) + ' 걸음을 뚝 멈추고 ' + a.n2 + ' 쪽을 딱 본다. 「잠깐만.」'; },
      beats: function(a){ return [
        { say:'잠깐만.', act: iGa(a.n1) + ' 걸음을 뚝 멈추고 ' + a.n2 + ' 쪽을 정면으로 본다.' },
        { say:'이거 누가 시킨 거야?', act: iGa(a.n1) + ' ' + eulReul(a.n2) + ' 앞에 있는 ' + eulReul(a.prop2) + ' 가리킨다.' },
        { say:'안 된다?', act: iGa(a.n1) + ' 고개를 절레절레 흔들고, 카메라가 얼굴까지 확 당겨진다.' },
        { say:'못 한다? 하지 말고?', act: iGa(a.n1) + ' 한 발 다가서며 눈을 가늘게 뜬다. ' + a.n2 + ' 표정이 굳는다.' },
        { say:'어떻게?!', act: '전원 정지. ' + a.n2 + ' 이마에 식은땀 한 방울, 화면이 살짝 흔들린다.' },
        { say:'(긍정적으로!)', act: iGa(a.n1) + ' 환하게 엄지 척. ' + iGa(a.n2) + ' 가슴을 쓸어내린다. 마지막 프리즈.' }
      ]; } },
    { id:'chaos', name:'대참사/실수', icon:'💥', desc:'넘어지고 쏟아지는 슬랩스틱',
      titles: function(a){ return [
        a.pname + ' 대참사 — ' + a.n1 + ' 손에서 시작됐다',
        '「잡아!!」 ' + a.pname + ' 대소동 — ' + a.n1 + ' 편',
        '아무도 못 본 걸로 하자 · ' + a.n1 + ' vs ' + a.n2
      ]; },
      hook: function(a){ return a.pname + ', ' + iGa(a.n1) + ' 손에 든 ' + eulReul(a.prop1) + ' 내려다보다 눈이 동그래진다. 「어? 이거 왜 이래?」'; },
      beats: function(a){ return [
        { say:'어? 이거 왜 이래?', act: iGa(a.n1) + ' 손에 든 ' + eulReul(a.prop1) + ' 내려다보다 눈이 동그래진다.' },
        { say:'떨어진다, 떨어진다!', act: '슬로모션. ' + a.prop1 + J(a.prop1, '이', '가') + ' 손끝에서 미끄러져 공중을 돈다.' },
        { say:'잡아!!', act: iGa(a.n2) + ' 몸을 날려 덮치고, 화면이 45도로 기운다.' },
        { say:'꺄아악—!', act: '바닥에 소품이 와르르. 둘 다 손을 든 채 얼어붙는다.' },
        { say:'…앗.', act: '정적. 마지막 조각 하나가 데굴데굴 굴러 화면 밖으로 사라진다.' },
        { say:'아무도 못 본 걸로 하자.', act: iGa(a.n1) + ' 똑바로 서서 카메라를 본다. ' + iGa(a.n2) + ' 천천히 고개를 끄덕인다.' }
      ]; } },
    { id:'cheer', name:'칼군무/응원', icon:'📣', desc:'칼군무 · 응원 퍼포먼스',
      titles: function(a){ return [
        a.pname + ' 칼군무 — ' + a.n1 + ' ' + gwaWa(a.n2) + ' 박자 딱 맞췄다',
        '이게 치어킹이다! ' + a.pname + ' 응원 무대',
        a.n1 + ' ' + gwaWa(a.n2) + ', ' + a.pname + '에서 한 컷'
      ]; },
      hook: function(a){ return a.pname + '. ' + iGa(a.n1) + ' 한 걸음 앞으로 나서고, 음악이 딱 깔린다. 「지금부터 시작합니다!」'; },
      beats: function(a){ return [
        { say:'지금부터 시작합니다!', act: iGa(a.n1) + ' 한 걸음 앞으로. ' + a.pname + '에 음악이 깔린다.' },
        { say:'하나, 둘, 셋—', act: iGa(a.n1) + ' ' + gwaWa(a.n2) + ' 나란히 서서 첫 동작을 맞춘다. 카메라가 위로 틸트.' },
        { say:'칼군무 시작!', act: '와이드. 둘의 팔·다리 각도가 정확히 겹친다. ' + eulReul(a.prop1) + ' 번쩍 든다.' },
        { say:'박자 놓치면 끝!', act: '빠른 줌인. 표정은 진지, 몸은 이미 다음 동작.' },
        { say:'표정 미쳤다', act: a.n2 + ' 클로즈업 — 자신감 넘치는 윙크 한 방.' },
        { say:'이게 치어킹이다!', act: '둘 다 마지막 포즈로 딱 멈춘다. 화려한 스포트라이트.' }
      ]; } },
    { id:'bts', name:'비하인드/브이로그', icon:'🎥', desc:'촬영 비하인드 · 카메라와 장난',
      titles: function(a){ return [
        a.pname + ' 비하인드 — ' + a.n1 + ' 카메라 켜자마자 터졌다',
        '「이거 찍지 마—」 ' + a.n1 + '의 ' + a.pname + ' 브이로그',
        '치어킹코리아입니다! · ' + a.pname + ' 현장'
      ]; },
      hook: function(a){ return a.pname + '. ' + iGa(a.n1) + ' 카메라 쪽으로 걸어오며 손을 흔든다. 「오늘 여기 왜 왔게?」'; },
      beats: function(a){ return [
        { say:'오늘 여기 왜 왔게?', act: iGa(a.n1) + ' 카메라 쪽으로 걸어오며 손을 흔든다. 뒤로 ' + a.pname + '.' },
        { say:'진짜 이거 봐라', act: iGa(a.n1) + ' 뒤쪽 ' + eulReul(a.n2) + ' 부르고, 화면이 살짝 옆으로 판다.' },
        { say:'찍고 있는 거 맞지?', act: '카메라를 알아챈 둘이 눈을 맞추고 웃음이 터진다.' },
        { say:'잠깐, 이거 찍지 마—', act: iGa(a.n2) + ' 손바닥으로 렌즈를 가리려 한다. 흔들리는 핸드헬드.' },
        { say:'…이거 인스타 감성이다', act: '둘이 동시에 자세를 고치고 포즈를 잡는다.' },
        { say:'치어킹코리아입니다!', act: '둘이 나란히 서서 카메라에 인사. 프리즈.' }
      ]; } },
    { id:'season', name:'시즌/기념일', icon:'🎄', desc:'시즌·기념일 축하',
      titles: function(a){ return [
        a.pname + '에서 만난 ' + a.n1 + ' — 오늘은 특별한 날',
        '「메리 크리스마스!」 ' + a.pname + ' 축하 한 컷',
        a.n1 + ' ' + gwaWa(a.n2) + '가 준비한 깜짝 선물'
      ]; },
      hook: function(a){ return a.pname + '. ' + iGa(a.n1) + ' 고개를 갸웃하며 묻는다. 「오늘이 무슨 날인지 알아?」'; },
      beats: function(a){ return [
        { say:'오늘이 무슨 날인지 알아?', act: '달력·트리 클로즈업. 배경은 ' + a.pname + '.' },
        { say:'다들 모여봐!', act: iGa(a.n1) + ' 팔을 크게 벌려 ' + eulReul(a.n2) + ' 부른다.' },
        { say:'하나, 둘, 셋!', act: '둘이 소품을 들고 준비 동작.' },
        { say: a.where === 'xmas' ? '메리 크리스마스!' : '기념일 축하해!', act: '점프하며 소품과 조명이 한꺼번에 터진다.' },
        { say:'선물은?', act: iGa(a.n2) + ' 손바닥을 내밀고, ' + iGa(a.n1) + ' 모른 척 고개를 돌린다.' },
        { say:'치어킹이랑 함께!', act: '둘이 나란히 포즈. 반짝이 조명이 배경을 채운다.' }
      ]; } },
    { id:'challenge', name:'신곡/챌린지', icon:'🎵', desc:'신곡·챌린지 따라 하기',
      titles: function(a){ return [
        a.n1 + ' 신곡 챌린지 — ' + a.pname + '에서 따라 해봐',
        '「이 곡 들어봤어?」 ' + a.pname + ' 댄스 챌린지',
        a.n1 + ' ' + gwaWa(a.n2) + '의 박자 맞추기 도전'
      ]; },
      hook: function(a){ return a.pname + '. ' + iGa(a.n1) + ' 헤드폰을 끼고 리듬을 탄다. 베이스가 깔리며 「이 곡 들어봤어?」'; },
      beats: function(a){ return [
        { say:'이 곡 들어봤어?', act: iGa(a.n1) + ' 헤드폰을 끼고 리듬을 탄다. 배경은 ' + a.pname + '. 베이스가 깔린다.' },
        { say:'따라 해봐!', act: iGa(a.n1) + ' 첫 동작을 천천히 보여 준다.' },
        { say:'이렇게?', act: iGa(a.n2) + ' 따라 하고, 둘이 동시에 박자를 탄다.' },
        { say:'박자 맞춰!', act: '스피드 램프업 — 카메라가 둘레를 빠르게 돈다.' },
        { say:'한 발 더!', act: iGa(a.n2) + ' 한 동작을 더 얹어 둘 다 폭소.' },
        { say:'도전 완료!', act: '둘이 하이파이브 후 마지막 포즈.' }
      ]; } }
  ];

  var LENS = [
    { id:'15', name:'15초 초스피드', desc:'3컷 · 5초 × 3 · 빠른 전개', n:3, sec:15, cuts:[0, 2, 5] },
    { id:'20', name:'20초 4박자 말풍선', desc:'⭐ 추천! · 4컷 · 5초 × 4', n:4, sec:20, cuts:[0, 2, 4, 5], rec:true },
    { id:'30', name:'30초 스토리', desc:'6컷 · 5초 × 6 · 기승전결', n:6, sec:30, cuts:[0, 1, 2, 3, 4, 5] }
  ];
  var AUDIOS = [
    { id:'bubble', name:'무음성 말풍선', desc:'AI TTS 없이 · 머리 위 말풍선', note:'무음성 말풍선 · AI TTS·립싱크 없음' },
    { id:'bgm', name:'BGM 중심', desc:'대사 없이 · 표정·동작 + BGM', note:'BGM 중심 · 대사 없이 표정·동작으로' }
  ];

  var SHOT_MAP = {
    '3': ['와이드에서 스냅 줌인', '바스트 클로즈업 · 살짝 기울기', '정면 클로즈업 · 0.5초 프리즈'],
    '4': ['미들샷에서 스냅 줌인', '리액션 클로즈업', '바스트 클로즈업 · 살짝 기울기', '정면 클로즈업 · 0.5초 프리즈'],
    '6': ['와이드 롱샷', '디테일 인서트', '바스트 클로즈업', '투샷(둘 다)', '리액션 클로즈업', '정면 클로즈업 · 프리즈']
  };
  var CAM_MAP = {
    '3': ['빠른 줌인 + 살짝 기울기', '클로즈업 · 0.4초 푸시인', '정면 클로즈업 · 0.5초 프리즈'],
    '4': ['미들샷 → 1.2초 스냅 줌인', '리액션 클로즈업 · 짧은 핸드헬드', '바스트 클로즈업 · 살짝 기울기', '정면 클로즈업 · 0.5초 프리즈'],
    '6': ['와이드 롱샷 · 천천히 다가가기', '소품 디테일 · 스냅 줌', '바스트 클로즈업 · 0.4초 푸시인', '투샷 · 카메라 살짝 기울기', '리액션 클로즈업 · 핸드헬드 흔들림', '정면 클로즈업 · 0.5초 프리즈']
  };

  function findById(list, id){ for (var i = 0; i < list.length; i++){ if (list[i].id === id) return list[i]; } return null; }
  function charOf(id){ return CHAR_BY_ID[id] || null; }
  function placeOf(id){ return findById(PLACES, id); }
  function themeOf(id){ return findById(THEMES, id); }
  function lenOf(id){ return findById(LENS, id); }
  function audioOf(id){ return findById(AUDIOS, id); }
  function storeName(c){ return c.orig || c.name; }

  function defaultFilm(){ return { who: ['chidung', 'kimjuil'], where: 'jamsil', what: 'scold', len: '20', audio: 'bubble' }; }
  var F = defaultFilm();

  function loadFilm(){
    F = defaultFilm();
    var w = lsGet(FILM_KEYS.who, null);
    if (w !== null){
      F.who = [];
      String(w).split(',').map(function(s){ return s.trim(); }).filter(Boolean).forEach(function(nm){
        var hit = ALL_CHARS.filter(function(c){ return c.name === nm || c.orig === nm; })[0];
        if (hit && F.who.indexOf(hit.id) < 0) F.who.push(hit.id);
      });
    }
    var v, hit;
    v = lsGet(FILM_KEYS.where, null); if (v !== null){ hit = PLACES.filter(function(x){ return x.name === v; })[0]; if (hit) F.where = hit.id; }
    v = lsGet(FILM_KEYS.what, null); if (v !== null){ hit = THEMES.filter(function(x){ return x.name === v; })[0]; if (hit) F.what = hit.id; }
    v = lsGet(FILM_KEYS.len, null); if (v !== null){ hit = LENS.filter(function(x){ return x.name === v; })[0]; if (hit) F.len = hit.id; }
    v = lsGet(FILM_KEYS.audio, null); if (v !== null){ hit = AUDIOS.filter(function(x){ return x.name === v; })[0]; if (hit) F.audio = hit.id; }
  }

  function saveFilm(){
    lsSet(FILM_KEYS.who, F.who.map(function(id){ var c = charOf(id); return c ? storeName(c) : ''; }).filter(Boolean).join(', '));
    lsSet(FILM_KEYS.where, (placeOf(F.where) || {}).name || '');
    lsSet(FILM_KEYS.what, (themeOf(F.what) || {}).name || '');
    lsSet(FILM_KEYS.len, (lenOf(F.len) || {}).name || '');
    lsSet(FILM_KEYS.audio, (audioOf(F.audio) || {}).name || '');
    lsSet(FILM_KEYS.saved, nowStamp());
  }

  function filmCtx(){
    var sel = F.who.map(charOf).filter(Boolean);
    if (!sel.length) return { ok: false };
    var c1 = sel[0], c2 = sel[1] || null;
    var place = placeOf(F.where) || PLACES[0];
    var theme = themeOf(F.what) || THEMES[0];
    var len = lenOf(F.len) || LENS[1];
    var audio = audioOf(F.audio) || AUDIOS[0];
    var unregSel = sel.filter(function(c){ return !!c.unreg; });
    return {
      ok: true, sel: sel, unregSel: unregSel, hasUnreg: unregSel.length > 0,
      n1: c1.call, n2: c2 ? c2.call : '관중',
      prop1: c1.prop || '응원 소품', prop2: c2 ? c2.prop : '응원 소품',
      pname: place.name, where: place.id, place: place,
      theme: theme, len: len, audio: audio
    };
  }

  function buildFilmCuts(ctx){
    var beats = ctx.theme.beats(ctx);
    var key = String(ctx.len.n);
    var shots = SHOT_MAP[key] || SHOT_MAP['4'];
    var cams = CAM_MAP[key] || CAM_MAP['4'];
    var out = [];
    ctx.len.cuts.forEach(function(bi, i){
      var b = beats[bi];
      out.push({
        n: i + 1, t0: i * 5, t1: (i + 1) * 5,
        say: b.say, act: b.act, shot: shots[i], cam: cams[i]
      });
    });
    return out;
  }

  function klingPrompt(cut, ctx){
    var els = ctx.sel.map(function(c){
      return c.el ? (c.el + ' (Element: ' + c.el + ')') : (c.name + ' — Element 미등록');
    }).join(', ');
    var L = [];
    L.push('[Elements] ' + els);
    L.push('[장소] ' + ctx.place.name + ' — ' + ctx.place.ko);
    L.push('[샷] ' + cut.shot + ' · ' + cut.t0 + '–' + cut.t1 + '초(5초) · 9:16 세로');
    L.push('[테마] ' + ctx.theme.name + ' · ' + ctx.audio.note);
    L.push('[연기] ' + cut.act);
    if (ctx.audio.id === 'bubble'){
      L.push('[말풍선] 「' + cut.say + '」 — 머리 위 말풍선은 후편집(캡컷). 영상에는 글자·자막 없이 깨끗하게.');
    } else {
      L.push('[대사] 없음 — 표정·동작으로만 표현. (후편집 말풍선 후보: 「' + cut.say + '」)');
    }
    L.push('[카메라] ' + cut.cam);
    L.push('[스타일] 3D 마스코트 숏드라마 · 과장된 표정 · 빠른 템포 · AI TTS·립싱크 없음');
    if (ctx.hasUnreg){
      L.push('[⚠️ 0cr 선검수] ' + ctx.unregSel.map(function(c){ return c.name; }).join(', ') + ' — Element 미등록. Kling 투입 전에 0cr 키프레임부터 먼저 뽑아 확인받아요.');
    }
    return L.join('\n');
  }

  function filmPromptAll(){
    var ctx = filmCtx(); if (!ctx.ok) return '';
    var cuts = buildFilmCuts(ctx);
    var out = [
      '치어킹사옥 AI 영화감독실 — 4칸 주문서',
      '① 누가: ' + ctx.sel.map(function(c){ return storeName(c); }).join(', '),
      '② 어디서: ' + ctx.place.name,
      '③ 무슨 상황: ' + ctx.theme.name,
      '④ 길이·스타일: ' + ctx.len.name + ' · ' + ctx.audio.name,
      ''
    ];
    cuts.forEach(function(c){
      out.push('===== CUT ' + c.n + ' (' + c.t0 + '–' + c.t1 + '초) =====');
      out.push(klingPrompt(c, ctx));
      out.push('');
    });
    return out.join('\n');
  }

  function copyText(t, okMsg){
    if (!t) return;
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
      document.body.appendChild(ta);
      var ok = false;
      try{ ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); ok = document.execCommand('copy'); }catch(e){ ok = false; }
      document.body.removeChild(ta);
      if (ok) toast(okMsg || '복사했어요 — 붙여넣기만 하세요');
      else toast('복사가 막혔어요 — 길게 눌러 선택해 주세요', true);
    }
    try{
      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(t).then(function(){ toast(okMsg || '복사했어요 — 붙여넣기만 하세요'); }, fallback);
        return;
      }
    }catch(e){}
    fallback();
  }

  /* ── 옵션 버튼 그리기 (한 번만) ── */
  function whoChip(c){
    var sub = c.unreg ? c.desc : (c.el && c.el !== c.name ? 'Element: ' + c.el + ' · ' + c.desc : c.desc);
    return '<button type="button" class="fl-chip' + (c.unreg ? ' unreg' : '') + '" data-who="' + esc(c.id) + '" aria-pressed="false">'
      + '<span class="fl-chip-ico" aria-hidden="true">' + c.emoji + '</span>'
      + '<span class="fl-chip-tx"><b>' + esc(c.name) + '</b><i>' + esc(sub) + '</i></span>'
      + '<span class="fl-chip-chk" aria-hidden="true">✓</span></button>';
  }
  function renderFilmMaster(){
    var sums = $('#filmMasterSums'); var host = $('#filmMasterGrid');
    if (!sums || !host) return;
    var done = CAPTAINS.filter(function(c){ return c.master === 'done'; });
    var wait = CAPTAINS.filter(function(c){ return c.master === 'wait'; });
    var elDone = done.filter(function(c){ return c.element; });
    var noEl = done.filter(function(c){ return !c.element; });
    sums.innerHTML =
      '<span class="fl-msb ok">✅ 40% 마스터 완료 <b>' + done.length + '</b>명</span>'
      + (wait.length
          ? wait.map(function(c){ return '<span class="fl-msb wait">🕒 ' + esc(c.no + ' ' + c.name) + ' 사진 대기</span>'; }).join('')
          : '<span class="fl-msb ok">🎉 ' + done.length + '명 전원 완료 · 사진 대기 <b>0</b>명</span>')
      + '<span class="fl-msb el">🔗 Kling Element 등록 <b>' + elDone.length + '</b>명</span>'
      + '<span class="fl-msb no">⚠️ Element 미등록 <b>' + noEl.length + '</b>명</span>';
    function chips(list, cls){
      return list.map(function(c){
        /* 공개 PWA(뷰어 모드)에서는 미등록 단장 실명을 가린다 — 누가 목록과 같은 규칙 */
        var nm = (VIEWER && !c.element) ? '단장' : c.name;
        return '<span class="fl-mn' + (cls ? ' ' + cls : '') + '"><b>' + esc(c.no) + '</b>' + esc(nm) + '</span>';
      }).join('');
    }
    var h = '';
    h += '<div class="fl-mgroup">'
       + '<div class="fl-mgh el"><b>🔗 Kling Element 등록 완료</b><span>바로 Kling 투입 가능 · ' + elDone.length + '명</span></div>'
       + '<div class="fl-mnames">' + chips(elDone, 'el') + '</div></div>';
    h += '<div class="fl-mgroup">'
       + '<div class="fl-mgh no"><b>⚠️ Element 미등록 · 40% 마스터 완료</b><span>주문 시 0cr 키프레임 선검수 · ' + noEl.length + '명</span></div>'
       + '<div class="fl-mnames">' + chips(noEl, '') + '</div></div>';
    if (wait.length){
      h += '<div class="fl-mgroup">'
         + '<div class="fl-mgh wait"><b>🕒 ' + wait.map(function(c){ return esc(VIEWER ? (c.no + ' 단장') : (c.no + ' ' + c.name)); }).join(' · ') + '</b><span>40% 마스터 사진 대기 · ' + wait.length + '명</span></div></div>';
    }
    host.innerHTML = h;
  }

  function renderFilmGallery(){
    var host = $('#filmGallery'); if (!host) return;
    /* 공개 PWA(뷰어 모드)에서는 실명이 크게 들어간 인물 시트 썸네일은 뺀다 */
    var list = VIEWER ? GALLERY.filter(function(g){ return g.id !== 'captains13'; }) : GALLERY;
    host.innerHTML = list.map(function(g){
      var cls = 'fl-gal-btn' + (g.wide ? ' wide' : '') + (g.strip ? ' strip' : '');
      return '<button type="button" class="' + cls + '" data-gal="' + esc(g.id) + '" aria-label="' + esc(g.title) + ' 크게 보기">'
        + '<span class="fl-gal-im"><img src="' + esc(g.src) + '" alt="' + esc(g.title) + '" loading="lazy"></span>'
        + '<span class="fl-gal-cap"><span class="fl-gal-line"><b>' + esc(g.title) + '</b><em class="fl-gal-zoom" aria-hidden="true">⤢ 크게</em></span>'
        + '<i>' + esc(g.sub) + '</i></span>'
        + '</button>';
    }).join('');
  }

  /* ── 🖼️ 예시 갤러리 라이트박스 (탭 → 전체 화면 · 그림 탭 → 2.6배 확대) ── */
  var LB = { open:false, id:null };
  function openLightbox(id){
    var g = galleryById(id); if (!g) return;
    var lb = $('#filmLightbox'), im = $('#filmLbImg'), cap = $('#filmLbCap'), sc = $('#filmLbScroll');
    if (!lb || !im) return;
    im.src = g.src; im.alt = g.title;
    im.classList.remove('zoom');
    if (cap) cap.textContent = g.title;
    if (sc) sc.scrollTop = 0;
    lb.hidden = false;
    LB.open = true; LB.id = id;
    try { window.history.pushState({ cfoFilmLb: 1 }, ''); } catch(e){}
  }
  function closeLightbox(fromPop){
    var lb = $('#filmLightbox'); if (!lb || lb.hidden) return;
    lb.hidden = true; LB.open = false; LB.id = null;
    if (!fromPop){
      try { if (window.history.state && window.history.state.cfoFilmLb){ skipPop = true; window.history.back(); } } catch(e){}
    }
  }

  function renderFilmOptions(){
    var el;
    el = $('#filmWhoEl'); if (el) el.innerHTML = CHARS.map(whoChip).join('');
    el = $('#filmWhoUnreg'); if (el) el.innerHTML = UNREGS.map(whoChip).join('');
    el = $('#filmWhere'); if (el) el.innerHTML = PLACES.map(function(p){
      return '<button type="button" class="fl-chip" data-place="' + esc(p.id) + '" aria-pressed="false">'
        + '<span class="fl-chip-tx"><b>' + esc(p.name) + '</b><i>' + esc(p.desc) + '</i></span>'
        + '<span class="fl-chip-chk" aria-hidden="true">✓</span></button>';
    }).join('');
    el = $('#filmWhat'); if (el) el.innerHTML = THEMES.map(function(t){
      return '<button type="button" class="fl-chip" data-what="' + esc(t.id) + '" aria-pressed="false">'
        + '<span class="fl-chip-ico" aria-hidden="true">' + t.icon + '</span>'
        + '<span class="fl-chip-tx"><b>' + esc(t.name) + '</b><i>' + esc(t.desc) + '</i></span>'
        + '<span class="fl-chip-chk" aria-hidden="true">✓</span></button>';
    }).join('');
    el = $('#filmLen'); if (el) el.innerHTML = LENS.map(function(l){
      return '<button type="button" class="fl-chip" data-len="' + esc(l.id) + '" aria-pressed="false">'
        + '<span class="fl-chip-tx"><b>' + esc(l.name) + '</b><i>' + esc(l.desc) + '</i></span>'
        + '<span class="fl-chip-chk" aria-hidden="true">✓</span></button>';
    }).join('');
    el = $('#filmAudio'); if (el) el.innerHTML = AUDIOS.map(function(a){
      return '<button type="button" class="fl-chip" data-audio="' + esc(a.id) + '" aria-pressed="false">'
        + '<span class="fl-chip-tx"><b>' + esc(a.name) + '</b><i>' + esc(a.desc) + '</i></span>'
        + '<span class="fl-chip-chk" aria-hidden="true">✓</span></button>';
    }).join('');
  }

  function setPressed(sel, attr, isOn){
    $$(sel).forEach(function(b){
      var on = isOn(b.getAttribute(attr));
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderFilmSummary(){
    var tx = $('#filmSummaryTx'); if (!tx) return;
    var whoNames = F.who.map(function(id){ var c = charOf(id); return c ? c.call : ''; }).filter(Boolean);
    var whoTx = whoNames.length ? whoNames.join(' · ') : '아직 안 고름';
    tx.innerHTML = '① <b>' + esc(whoTx) + '</b> · ② <b>' + esc((placeOf(F.where) || {}).name || '?')
      + '</b> · ③ <b>' + esc((themeOf(F.what) || {}).name || '?')
      + '</b> · ④ <b>' + esc((lenOf(F.len) || {}).name || '?') + ' · ' + esc((audioOf(F.audio) || {}).name || '?') + '</b>';
  }

  function renderFilmPreview(){
    var host = $('#filmPreview'); if (!host) return;
    var ctx = filmCtx();
    if (!ctx.ok){
      host.innerHTML = '<div class="fl-block"><p class="fl-empty">① 누가에서 캐릭터를 먼저 골라 주세요.<br>고르는 순간 쇼츠 제목 후보 · 첫 장면 후킹 · 컷별 말풍선 · KLING 프롬프트 초안이 바로 나와요.</p></div>';
      return;
    }
    var cuts = buildFilmCuts(ctx);
    var titles = ctx.theme.titles(ctx);
    var h = '';
    h += '<div class="fl-prev-h"><span class="ico" aria-hidden="true">🎞</span><h3>실시간 결과 미리보기</h3><small>4칸을 바꾸면 바로 바뀜</small></div>';

    h += '<div class="fl-block"><div class="fl-block-h"><b>쇼츠 제목 후보</b><span class="n">' + titles.length + '개</span></div><ol class="fl-title-list">';
    titles.forEach(function(t, i){ h += '<li><span class="no">' + (i + 1) + '</span><span>' + esc(t) + '</span></li>'; });
    h += '</ol></div>';

    h += '<div class="fl-block"><div class="fl-block-h"><b>첫 장면 후킹</b><span class="n">0~2초</span></div>'
       + '<div class="fl-hook"><span class="fl-hook-time">HOOK</span>' + esc(ctx.theme.hook(ctx)) + '</div></div>';

    if (ctx.sel.length > 2){
      h += '<div class="fl-block"><p class="fl-empty">고른 ' + ctx.sel.length + '명 중 앞의 두 명이 대사를 나눠요. 나머지 ' + (ctx.sel.length - 2) + '명은 함께 등장으로 KLING Elements에 모두 들어가요.</p></div>';
    }

    h += '<div class="fl-block"><div class="fl-block-h"><b>컷별 대사/말풍선</b><span class="n">' + cuts.length + '컷 · ' + ctx.len.sec + '초 · ' + esc(ctx.audio.name) + '</span></div><div class="fl-cuts">';
    cuts.forEach(function(c){
      h += '<div class="fl-cut"><div class="fl-cut-h"><span class="fl-cut-no">CUT ' + c.n + '</span>'
         + '<span class="fl-cut-time">' + c.t0 + '–' + c.t1 + '초 · ' + esc(c.shot) + '</span></div>'
         + '<div class="fl-bubble">' + esc(c.say) + '</div>'
         + '<p class="fl-act">' + esc(c.act) + '</p></div>';
    });
    h += '</div></div>';

    h += '<div class="fl-block"><div class="fl-block-h"><b>장면별 KLING 프롬프트 초안</b>'
       + '<button type="button" class="fl-copy" id="filmCopyPrompt">📋 전체 복사</button></div><div class="fl-cuts">';
    cuts.forEach(function(c){
      h += '<div class="fl-cut"><div class="fl-cut-h"><span class="fl-cut-no">CUT ' + c.n + ' 프롬프트</span>'
         + '<span class="fl-cut-time">' + c.t0 + '–' + c.t1 + '초 · 5초 클립</span></div>'
         + '<pre class="fl-prompt">' + esc(klingPrompt(c, ctx)) + '</pre></div>';
    });
    h += '</div></div>';

    host.innerHTML = h;
  }

  function renderFilmUI(){
    setPressed('#filmWhoEl .fl-chip, #filmWhoUnreg .fl-chip', 'data-who', function(v){ return F.who.indexOf(v) >= 0; });
    setPressed('#filmWhere .fl-chip', 'data-place', function(v){ return v === F.where; });
    setPressed('#filmWhat .fl-chip', 'data-what', function(v){ return v === F.what; });
    setPressed('#filmLen .fl-chip', 'data-len', function(v){ return v === F.len; });
    setPressed('#filmAudio .fl-chip', 'data-audio', function(v){ return v === F.audio; });

    var unregOn = F.who.some(function(id){ var c = charOf(id); return c && c.unreg; });
    var warn = $('#filmWarn');
    if (warn) warn.hidden = !unregOn;

    renderFilmSummary();
    renderFilmPreview();

    var savedAt = lsGet(FILM_KEYS.saved, '');
    var sv = $('#filmSavedAt');
    if (sv){
      if (savedAt){ sv.className = 'fl-saved'; sv.textContent = '✅ 저장됨 · ' + savedAt; }
      else { sv.className = 'fl-saved none'; sv.textContent = '아직 저장 전 — 지금은 추천 기본값으로 미리보기 중이에요. 한 칸 누르면 바로 저장돼요.'; }
    }

  }

  function toggleWho(id){
    var i = F.who.indexOf(id);
    if (i >= 0) F.who.splice(i, 1); else F.who.push(id);
    saveFilm();
    renderFilmUI();
  }

  /* ── 풀스크린 열고 닫기 ── */
  var SHOW = { open: false };
  var FILM = { open: false };
  var skipPop = false;

  function openShowtime(){
    var el = $('#showtimeFull'); if (!el) return;
    el.hidden = false;
    renderShowtime();
    var b = $('#showBody'); if (b) b.scrollTop = 0;
    SHOW.open = true;
    try { window.history.pushState({ cfoShowtime: 1 }, ''); } catch(e){}
  }
  function closeShowtime(fromPop){
    var el = $('#showtimeFull'); if (!el || el.hidden) return;
    el.hidden = true; SHOW.open = false;
    if (!fromPop){
      try { if (window.history.state && window.history.state.cfoShowtime){ skipPop = true; window.history.back(); } } catch(e){}
    }
  }
  function openDirector(){
    var el = $('#directorFull'); if (!el) return;
    el.hidden = false;
    var lb = $('#filmLightbox'); if (lb) lb.hidden = true;
    LB.open = false; LB.id = null;
    renderFilmUI();
    renderFilmMaster();
    renderFilmGallery();
    var b = $('#filmBody'); if (b) b.scrollTop = 0;
    FILM.open = true;
    try { window.history.pushState({ cfoDirector: 1 }, ''); } catch(e){}
  }
  function closeDirector(fromPop){
    var el = $('#directorFull'); if (!el || el.hidden) return;
    var lb = $('#filmLightbox'); if (lb && !lb.hidden) lb.hidden = true;
    LB.open = false; LB.id = null;
    el.hidden = true; FILM.open = false;
    if (!fromPop){
      try { if (window.history.state && window.history.state.cfoDirector){ skipPop = true; window.history.back(); } } catch(e){}
    }
  }
  window.addEventListener('popstate', function(){
    if (skipPop){ skipPop = false; return; }
    if (LB.open){ closeLightbox(true); return; }
    if (FILM.open){ closeDirector(true); return; }
    if (SHOW.open){ closeShowtime(true); return; }
  });

  function bindShowtime(){
    var el;
    el = $('#btnShowtime'); if (el) el.addEventListener('click', openShowtime);
    el = $('#showBack'); if (el) el.addEventListener('click', function(){ closeShowtime(); });
    el = $('#showFabBack'); if (el) el.addEventListener('click', function(){ closeShowtime(); });
    el = $('#showRefresh'); if (el) el.addEventListener('click', function(){ renderShowtime(); toast('전광판을 다시 불러왔어요'); });

    el = $('#btnDirector'); if (el) el.addEventListener('click', openDirector);
    el = $('#filmBack'); if (el) el.addEventListener('click', function(){ closeDirector(); });
    el = $('#filmFabBack'); if (el) el.addEventListener('click', function(){ closeDirector(); });
    el = $('#filmGoPrev'); if (el) el.addEventListener('click', function(){
      var p = $('#filmPreview'); if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* 🖼️ 예시 갤러리 → 라이트박스 (※ el 재사용 주의: 핸들러 안에서는 각자 변수 사용) */
    var lbClose = $('#filmLbClose'); if (lbClose) lbClose.addEventListener('click', function(){ closeLightbox(); });
    var lbImg = $('#filmLbImg');
    if (lbImg) lbImg.addEventListener('click', function(e){
      e.stopPropagation();
      lbImg.classList.toggle('zoom');
      var hint = $('#filmLbHint');
      if (hint) hint.textContent = lbImg.classList.contains('zoom') ? '그림을 다시 탭하면 원래 크기로 돌아와요' : '그림을 탭하면 크게 확대 · 다시 탭하면 원래 크기';
    });
    var lbSc = $('#filmLbScroll'); if (lbSc) lbSc.addEventListener('click', function(e){ if (e.target === lbSc) closeLightbox(); });
    document.addEventListener('keydown', function(e){
      if (e && (e.key === 'Escape' || e.key === 'Esc') && LB.open) closeLightbox();
    });

    var body = $('#filmBody');
    if (body) body.addEventListener('click', function(e){
      var t = e.target;
      var gb = (t && t.closest) ? t.closest('.fl-gal-btn') : null;
      if (gb){ openLightbox(gb.getAttribute('data-gal')); return; }
      var b = (t && t.closest) ? t.closest('.fl-chip, #filmCopyPrompt') : null;
      if (!b) return;
      if (b.id === 'filmCopyPrompt'){ copyText(filmPromptAll(), 'KLING 프롬프트 초안을 복사했어요'); return; }
      if (b.hasAttribute('data-who')){ toggleWho(b.getAttribute('data-who')); return; }
      if (b.hasAttribute('data-place')){ F.where = b.getAttribute('data-place'); saveFilm(); renderFilmUI(); return; }
      if (b.hasAttribute('data-what')){ F.what = b.getAttribute('data-what'); saveFilm(); renderFilmUI(); return; }
      if (b.hasAttribute('data-len')){ F.len = b.getAttribute('data-len'); saveFilm(); renderFilmUI(); return; }
      if (b.hasAttribute('data-audio')){ F.audio = b.getAttribute('data-audio'); saveFilm(); renderFilmUI(); return; }
    });

    /* prompt: 링크를 누르는 순간 지금 고른 4칸을 저장한다 (기본값 그대로 눌러도 저장되게) */
    el = $('#filmOrderBtn');
    if (el) el.addEventListener('click', function(){ saveFilm(); renderFilmUI(); });
  }

  function initShowtime(){
    loadFilm();
    renderFilmOptions();
    bindShowtime();
    renderFilmUI();
    renderFilmMaster();
    renderFilmGallery();
    renderShowtime();
  }

  /* 📺 SNS 예약·전광판실(2026-12-24)에서 ck_board_* 읽기·전광판 열기를 그대로 재사용한다 */
  window.OFFICE_SHOWTIME = { open: openShowtime, board: boardData, order: BOARD_ORDER };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShowtime);
  else initShowtime();
})();
