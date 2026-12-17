/* CHEER FAMILY AI OFFICE — 아기자기 평면도 (정면 컷어웨이 3열 그리드) */
(function(){
  'use strict';

  var CELL = 100, GAP = 6, ROWH = 122;
  var COLS = 3, ROWS = 3;
  var EXEC_H = 152;                                 /* 👑 임원진 회의방 — 대회의실은 한 칸 더 높다 */
  var B1_GAP = 20;                                  /* 4층 아래 흙 단면 띠 — 지표선 + '지하 1층' 표지 */
  var B1_H = 118;                                   /* 지하 1층 — 음악 스튜디오 · 정산·수익실 */
  var ROW_Y = [0, ROWH + GAP, (ROWH + GAP) * 2, (ROWH + GAP) * 3,
               (ROWH + GAP) * 3 + EXEC_H + B1_GAP];  /* 0 · 128 · 256 · 384 · 552 */
  var PLAN_W = COLS * CELL + (COLS - 1) * GAP;      /* 312 */
  var PLAN_H = ROW_Y[4] + B1_H;                     /* 670 */
  var ROOF_TOP = -108;                               /* 사옥 지붕 꼭대기(안테나 끝) — 1층 위로 지붕을 그린다 */
  var HOME_PICK = null;                              /* 대표님 시작 층 — 화면을 열 때 한 번 정해 유지 */
  /* 화면에 보여 줄 좌표창 — 지붕이 잘리지 않게 위로, 아래는 안내문이 지하 1층을 가리지 않게 */
  var VB = { x: -26, y: ROOF_TOP - 8, w: PLAN_W + 52, h: (PLAN_H + 34) - (ROOF_TOP - 8) };

  /* ── 방 정의 ─────────────────────────────────────────── */
  var ROOMS = [
    /* 1층 — 임원실 */
    { id:'ceo', no:'01', name:'대표님실', short:'대표님실', en:'CEO OFFICE',
      col:0, row:0, wu:1, wall:'var(--wall-butter)', floor:'var(--fl-ceo)' },
    { id:'chiking', no:'02', name:'부대표 치킹이실', short:'부대표 치킹이', en:'DEPUTY CHIKING',
      col:1, row:0, wu:1, wall:'var(--wall-rose)', floor:'var(--fl-chiking)' },
    { id:'chibujang', no:'03', name:'치부장 본부장실', short:'치부장 본부장', en:'HQ DIRECTOR CHIBUJANG',
      col:2, row:0, wu:1, wall:'var(--wall-sky)', floor:'var(--fl-chibujang)' },
    /* 2층 — 핵심 공용공간 */
    /* 2026-12-17: 중앙회의실 → 🏆 전 직원 성과실 (실시간 대화는 4층 👑 임원진 회의방이 맡는다) */
    { id:'meeting', no:'04', name:'🏆 전 직원 성과실', short:'전 직원 성과실', en:'ALL-STAFF SCOREBOARD',
      col:0, row:1, wu:1, wall:'var(--wall-peach)', floor:'var(--fl-meeting)' },
    { id:'ops', no:'05', name:'업무상황실', short:'업무상황실', en:'OPERATIONS',
      col:1, row:1, wu:1, wall:'var(--wall-ops)', floor:'var(--fl-ops)' },
    { id:'studio', no:'06', name:'📢 홍보·마케팅실', short:'📢 홍보·마케팅실', en:'PR & MARKETING',
      col:2, row:1, wu:1, wall:'var(--wall-lilac)', floor:'var(--fl-studio)' },
    /* 3층 — 실무팀 통합 사무실 */
    { id:'staff', no:'07', name:'AI팀 실무실', short:'AI팀 실무실', en:'AI TEAM OFFICE',
      col:0, row:2, wu:3, wall:'var(--wall-cream)', floor:'var(--fl-staff)' },
    /* 4층 — 임원 전용 대회의실 (대표님 · 부대표 치킹이 · 치부장 본부장) */
    { id:'execroom', no:'08', name:'👑 임원진 회의방', short:'임원진 회의방', en:'EXECUTIVE BOARDROOM',
      col:0, row:3, wu:3, h:EXEC_H, wall:'var(--wall-exec)', floor:'var(--fl-exec)' },
    /* 지하 1층(B1) — 건물 아래 2칸 대칭 (wx·ww 로 폭을 직접 잡는다) */
    { id:'music', no:'B1', name:'🎧 음악 스튜디오', short:'🎧 음악 스튜디오', en:'MUSIC STUDIO',
      col:0, row:4, wu:1, h:B1_H, wx:0, ww:153, wall:'var(--wall-music)', floor:'var(--fl-music)' },
    { id:'finance', no:'B1', name:'💸 정산·수익실', short:'💸 정산·수익실', en:'FINANCE & SETTLEMENT',
      col:2, row:4, wu:1, h:B1_H, wx:159, ww:153, wall:'var(--wall-fin)', floor:'var(--fl-fin)' }
  ];

  /* 추가 직원이 앉을 자리 (방 안 좌표) */
  var EXTRA_SEATS = [
    { room:'staff', x:30, y:114 }, { room:'staff', x:86, y:114 }
  ];

  /* ── 작은 도구 ───────────────────────────────────────── */
  function n(v){ return Math.round(v * 100) / 100; }
  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function R(x, y, w, h, fill, rx){
    return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) +
      '" rx="' + n(rx == null ? 1.2 : rx) + '" fill="' + fill + '"/>';
  }
  function RS(x, y, w, h, fill, stroke, sw, rx){
    return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) +
      '" rx="' + n(rx == null ? 1.2 : rx) + '" fill="' + fill + '" stroke="' + stroke +
      '" stroke-width="' + n(sw == null ? 0.6 : sw) + '"/>';
  }
  function C(cx, cy, r, fill){ return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + fill + '"/>'; }
  function E(cx, cy, rx, ry, fill, op){
    return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) +
      '" fill="' + fill + '"' + (op != null ? ' opacity="' + op + '"' : '') + '/>';
  }
  function T(x, y, size, fill, text, cls, anchor){
    return '<text x="' + n(x) + '" y="' + n(y) + '" font-size="' + n(size) + '" fill="' + fill + '"' +
      (cls ? ' class="' + cls + '"' : '') +
      (anchor ? ' text-anchor="' + anchor + '"' : ' text-anchor="middle"') + '>' + esc(text) + '</text>';
  }
  function shadow(cx, cy, rx, ry){
    return E(cx, cy, rx, ry, 'rgba(120,86,40,.16)');
  }

  /* ── 가구·소품 ───────────────────────────────────────── */
  var P = {};

  P.rug = function(x, y, w, h, c){
    return RS(x - w / 2, y - h / 2, w, h, c, 'rgba(255,255,255,.75)', 1, Math.min(w, h) / 2) +
      RS(x - w / 2 + 3.4, y - h / 2 + 3, w - 6.8, h - 6, 'rgba(255,255,255,.34)', 'none', 0, Math.min(w, h) / 2.6) +
      RS(x - w / 2 + 7, y - h / 2 + 5.6, w - 14, h - 11.2, 'none', 'rgba(255,255,255,.6)', 0.5, Math.min(w, h) / 3);
  };
  P.window = function(x, y, w, h){
    return RS(x, y, w, h, 'var(--sky)', 'var(--cream)', 1.4, 2.4) +
      '<line x1="' + n(x + w / 2) + '" y1="' + n(y) + '" x2="' + n(x + w / 2) + '" y2="' + n(y + h) + '" stroke="var(--cream)" stroke-width="1.2"/>' +
      '<line x1="' + n(x) + '" y1="' + n(y + h / 2) + '" x2="' + n(x + w) + '" y2="' + n(y + h / 2) + '" stroke="var(--cream)" stroke-width="1"/>' +
      C(x + w * 0.28, y + h * 0.26, Math.min(w, h) * 0.10, 'rgba(255,255,255,.75)') +
      R(x - 2.5, y + h, w + 5, 2, 'var(--cream-a)', 1);
  };
  P.frame = function(x, y, w, h, c){
    return RS(x, y, w, h, c || 'var(--butter)', 'var(--wood-b)', 1.1, 1.6) +
      RS(x + 2, y + 2, w - 4, h - 4, 'rgba(255,255,255,.45)', 'none', 0, 1);
  };
  P.clock = function(x, y){
    return C(x, y, 5.2, 'var(--cream)') + C(x, y, 5.2, 'none') +
      '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="5.2" fill="none" stroke="var(--wood-b)" stroke-width="1"/>' +
      '<line x1="' + n(x) + '" y1="' + n(y) + '" x2="' + n(x) + '" y2="' + n(y - 3.2) + '" stroke="var(--slate)" stroke-width="0.8" stroke-linecap="round"/>' +
      '<line x1="' + n(x) + '" y1="' + n(y) + '" x2="' + n(x + 2.4) + '" y2="' + n(y + 0.8) + '" stroke="var(--slate)" stroke-width="0.8" stroke-linecap="round"/>';
  };
  P.board = function(x, y, w, h, bg){
    var s = RS(x, y, w, h, bg || 'var(--cream)', 'var(--wood-b)', 1, 1.6);
    var cols = ['var(--mint-a)', 'var(--peach-a)', 'var(--gold)', 'var(--sky)'];
    for (var i = 0; i < 4; i++){
      s += R(x + 3, y + 4 + i * (h - 8) / 4.2, (w - 6) * (i % 2 ? 0.62 : 0.85), 1.6, cols[i % 4], 0.8);
    }
    return s;
  };
  /* 🏆 전 직원 성과실 — 금장 액자에 여섯 명 막대 성적표 */
  P.scoreboard = function(x, y, w, h){
    var s = RS(x, y, w, h, 'var(--card)', 'var(--gold-d)', 1.1, 2);
    s += RS(x + 1.5, y + 1.5, w - 3, h - 3, 'none', 'rgba(217,164,65,.45)', 0.5, 1.3);
    s += R(x + 2.4, y + 2.4, w - 4.8, 2.8, 'var(--gold)', 0.9);
    var cols = ['var(--rose)', 'var(--sky)', 'var(--mint)', 'var(--lilac)', 'var(--peach)', 'var(--butter)'];
    var bw = (w - 6) / 7.6;
    for (var i = 0; i < 6; i++){
      var bh = 1.6 + (i % 3) * 1.5 + (i === 4 ? 1.6 : 0);
      s += R(x + 3 + i * ((w - 6) / 6.3), y + h - 2.1 - bh, bw, bh, cols[i], 0.3);
    }
    return s;
  };
  /* 🏆 금빛 트로피 — 성과실 상징 */
  P.trophy = function(x, y, s){
    s = s || 1;
    var out = shadow(x, y, 6.4 * s, 1.5 * s);
    out += R(x - 5.6 * s, y - 2.4 * s, 11.2 * s, 2.4 * s, 'var(--gold-d)', 0.9);
    out += R(x - 4.4 * s, y - 3.8 * s, 8.8 * s, 1.5 * s, 'var(--gold)', 0.6);
    out += R(x - 1.2 * s, y - 8.2 * s, 2.4 * s, 4.5 * s, 'var(--gold-d)', 0.4);
    out += '<path d="M' + n(x - 4.9 * s) + ' ' + n(y - 14.6 * s) + ' L' + n(x + 4.9 * s) + ' ' + n(y - 14.6 * s) +
      ' Q' + n(x + 4.5 * s) + ' ' + n(y - 9.4 * s) + ' ' + n(x) + ' ' + n(y - 8.3 * s) +
      ' Q' + n(x - 4.5 * s) + ' ' + n(y - 9.4 * s) + ' ' + n(x - 4.9 * s) + ' ' + n(y - 14.6 * s) + ' Z"' +
      ' fill="var(--gold)" stroke="var(--gold-d)" stroke-width="0.5" stroke-linejoin="round"/>';
    out += '<path d="M' + n(x - 4.9 * s) + ' ' + n(y - 13.4 * s) + ' q' + n(-3.3 * s) + ' 0.5 ' + n(-1.7 * s) + ' 3.1' +
      ' q' + n(1.1 * s) + ' 1.4 ' + n(2.4 * s) + ' 0.5" fill="none" stroke="var(--gold-d)" stroke-width="' + n(1.1 * s) + '"/>';
    out += '<path d="M' + n(x + 4.9 * s) + ' ' + n(y - 13.4 * s) + ' q' + n(3.3 * s) + ' 0.5 ' + n(1.7 * s) + ' 3.1' +
      ' q' + n(-1.1 * s) + ' 1.4 ' + n(-2.4 * s) + ' 0.5" fill="none" stroke="var(--gold-d)" stroke-width="' + n(1.1 * s) + '"/>';
    out += R(x - 4.4 * s, y - 14.9 * s, 8.8 * s, 1.1 * s, 'var(--butter)', 0.5);
    out += C(x - 2.4 * s, y - 12.2 * s, 0.8 * s, 'rgba(255,255,255,.6)');
    return out;
  };
  P.pedestal = function(x, y, s){
    s = s || 1;
    var out = shadow(x, y, 7 * s, 1.6 * s);
    out += R(x - 6.2 * s, y - 12 * s, 12.4 * s, 12 * s, 'var(--cream)', 1.2);
    out += R(x - 7 * s, y - 13.4 * s, 14 * s, 2.2 * s, 'var(--cream-a)', 0.9);
    out += R(x - 4, y - 8.6 * s, 8, 0.8, 'rgba(178,124,34,.45)', 0.3);
    return out;
  };
  P.wallshelf = function(x, y, w){
    var s = R(x, y, w, 2, 'var(--wood-a)', 0.8), i;
    var cols = ['var(--rose)', 'var(--mint)', 'var(--butter)', 'var(--lilac)', 'var(--peach)'];
    for (i = 0; i < 5; i++){
      var bw = 2.4 + (i % 3) * 0.5;
      s += R(x + 2 + i * (w - 4) / 5.4, y - 4.6 - (i % 2) * 0.6, bw, 4.6 + (i % 2) * 0.6, cols[i % 5], 0.5);
    }
    return s;
  };
  P.sticky = function(x, y, c){
    return '<g transform="rotate(-6 ' + n(x) + ' ' + n(y) + ')">' +
      R(x - 3, y - 3, 6, 6, c || 'var(--butter)', 0.6) + '</g>';
  };
  P.plant = function(x, y, s){
    s = s || 1;
    var h = 9 * s, w = 7 * s;
    var out = shadow(x, y, w * 0.75, 1.6 * s);
    out += '<path d="M' + n(x - w / 2) + ' ' + n(y - h * 0.72) + ' L' + n(x + w / 2) + ' ' + n(y - h * 0.72) +
      ' L' + n(x + w * 0.36) + ' ' + n(y) + ' L' + n(x - w * 0.36) + ' ' + n(y) + ' Z" fill="var(--pot)"/>';
    out += R(x - w / 2 - 0.4, y - h * 0.78, w + 0.8, 1.6 * s, 'var(--pot)', 0.6);
    var leaves = [[0, -1.5, 4.2 * s, 2.6 * s, -20], [-2.6, -1.0, 3.6 * s, 2.2 * s, -50],
                  [2.6, -1.1, 3.6 * s, 2.2 * s, 50], [0, -2.6, 3.4 * s, 2.0 * s, 5]];
    for (var i = 0; i < leaves.length; i++){
      var L = leaves[i];
      out += '<g transform="rotate(' + L[4] + ' ' + n(x + L[0] * s) + ' ' + n(y - h * 0.8 + L[1] * s) + ')">' +
        E(x + L[0] * s, y - h * 0.8 + L[1] * s, L[2], L[3], i % 2 ? 'var(--leaf-a)' : 'var(--leaf)') + '</g>';
    }
    return out;
  };
  P.tree = function(x, y, s){
    s = s || 1;
    var out = shadow(x, y, 9 * s, 2 * s);
    out += R(x - 1, y - 9 * s, 2, 9 * s, 'var(--wood-b)', 0.6);
    out += C(x, y - 13 * s, 6.4 * s, 'var(--leaf)') + C(x - 4 * s, y - 10 * s, 4.6 * s, 'var(--leaf-a)') +
      C(x + 4 * s, y - 10.4 * s, 4.2 * s, 'var(--leaf-a)');
    return out;
  };
  P.desk = function(x, y, w, h){
    var s = shadow(x + w / 2, y, w / 2, 1.8);
    s += R(x + 2, y - h + 1.6, w - 4, h - 1.6, 'var(--wood-a)', 1.2);
    s += R(x, y - h, w, 3.4, 'var(--wood)', 1.6);
    s += R(x + 2.2, y - h + 2.2, w - 4.4, 0.8, 'rgba(255,255,255,.35)', 0.4);
    return s;
  };
  P.monitor = function(x, y, w){
    var h = w * 0.62;
    var s = R(x + w / 2 - 1.2, y - 2.4, 2.4, 2.4, 'var(--slate-a)', 0.4);
    s += R(x + w / 2 - w * 0.16, y - 0.6, w * 0.32, 0.8, 'var(--slate-a)', 0.3);
    s += RS(x, y - 2.4 - h, w, h, 'var(--slate)', 'var(--slate-a)', 0.8, 1.6);
    s += RS(x + 1.2, y - 2.4 - h + 1.2, w - 2.4, h - 2.4, 'var(--screen)', 'none', 0, 1.1);
    s += R(x + 2.2, y - 2.4 - h + 2.2, (w - 4.4) * 0.66, 1.1, 'var(--mint)', 0.5);
    s += R(x + 2.2, y - 2.4 - h + 4.4, (w - 4.4) * 0.45, 1.1, 'rgba(255,255,255,.4)', 0.5);
    return s;
  };
  P.laptop = function(x, y, w){
    var h = w * 0.5;
    return R(x + w / 2 - w * 0.14, y - 0.4, w * 0.28, 0.6, 'var(--slate-a)', 0.2) +
      RS(x, y - h, w, h, 'var(--slate)', 'var(--slate-a)', 0.8, 1.4) +
      RS(x + 1, y - h + 1, w - 2, h - 2, 'var(--screen)', 'none', 0, 1) +
      RS(x - w * 0.1, y - 0.8, w * 1.2, 1.6, 'var(--cream-a)', 'var(--wood-b)', 0.5, 0.7);
  };
  P.chair = function(x, y, c){
    var s = shadow(x, y, 4.4, 1.2);
    s += R(x - 1.6, y - 4, 3.2, 4, 'var(--slate-a)', 0.6);
    s += R(x - 4.6, y - 5.6, 9.2, 2.4, c || 'var(--slate)', 1.2);
    s += R(x - 4.2, y - 13, 8.4, 7.6, c || 'var(--slate)', 2.4);
    return s;
  };
  P.sofa = function(x, y, w){
    var s = shadow(x + w / 2, y, w / 2, 2);
    s += R(x, y - 14, w, 13, 'var(--peach)', 2.4);
    s += R(x + 1.6, y - 12.4, w - 3.2, 5.4, 'var(--peach-a)', 1.8);
    s += R(x + 1.6, y - 6.4, (w - 4) / 2, 5, 'var(--cream)', 1.6);
    s += R(x + w / 2 + 0.6, y - 6.4, (w - 4) / 2, 5, 'var(--cream)', 1.6);
    s += R(x - 1.4, y - 8, 3, 7, 'var(--peach-a)', 1.2) + R(x + w - 1.6, y - 8, 3, 7, 'var(--peach-a)', 1.2);
    return s;
  };
  P.table = function(x, y, r){
    var s = shadow(x, y, r * 0.9, 1.8);
    s += R(x - 1.2, y - 7, 2.4, 7, 'var(--wood-b)', 0.5);
    s += E(x, y - 7.4, r, r * 0.34, 'var(--wood)');
    s += E(x, y - 8, r * 0.9, r * 0.28, 'var(--cream-a)');
    return s;
  };
  P.cup = function(x, y){
    return R(x - 1.6, y - 3.2, 3.2, 3, 'var(--cream)', 0.8) + R(x - 1.6, y - 3.2, 3.2, 0.8, 'var(--peach)', 0.6);
  };
  P.books = function(x, y){
    return R(x - 4, y - 1.6, 8, 1.6, 'var(--rose)', 0.4) + R(x - 3.4, y - 3.2, 7, 1.6, 'var(--mint)', 0.4) +
      R(x - 4.2, y - 4.8, 7.6, 1.6, 'var(--butter)', 0.4);
  };
  P.cabinet = function(x, y, w, h){
    var s = shadow(x + w / 2, y, w / 2, 1.6);
    s += RS(x, y - h, w, h, 'var(--cream)', 'var(--cream-b)', 0.7, 1.4);
    s += R(x + 1.4, y - h + 1.4, w - 2.8, h * 0.42, 'var(--cream-a)', 1);
    s += C(x + w / 2, y - h * 0.28, 0.7, 'var(--wood-b)');
    return s;
  };
  P.shelfTall = function(x, y, w, h){
    var s = shadow(x + w / 2, y, w / 2, 1.6);
    s += RS(x, y - h, w, h, 'var(--wood-a)', 'var(--wood-b)', 0.7, 1.2);
    var rows = 3, cols = ['var(--rose)', 'var(--mint)', 'var(--butter)', 'var(--sky)', 'var(--peach)'];
    for (var i = 1; i <= rows; i++){
      var yy = y - h + (h / (rows + 0.4)) * i;
      s += R(x + 1, yy, w - 2, 0.8, 'var(--wood-b)', 0.2);
      for (var j = 0; j < 3; j++){
        s += R(x + 2 + j * (w - 4) / 3.1, yy - 4.2, (w - 4) / 4.4, 4, cols[(i + j) % cols.length], 0.4);
      }
    }
    return s;
  };
  P.boxes = function(x, y){
    return R(x - 5, y - 6, 10, 6, 'var(--cream-a)', 0.8) + R(x - 4, y - 6, 8, 0.8, 'var(--gold)', 0.2) +
      R(x - 3.4, y - 11, 7, 5, 'var(--cream)', 0.8) + R(x - 2.6, y - 11, 5.2, 0.8, 'var(--gold)', 0.2);
  };
  P.camera = function(x, y){
    var s = shadow(x, y, 4.6, 1.2);
    s += '<line x1="' + n(x) + '" y1="' + n(y - 9) + '" x2="' + n(x - 3.6) + '" y2="' + n(y) + '" stroke="var(--slate-a)" stroke-width="0.9"/>';
    s += '<line x1="' + n(x) + '" y1="' + n(y - 9) + '" x2="' + n(x + 3.6) + '" y2="' + n(y) + '" stroke="var(--slate-a)" stroke-width="0.9"/>';
    s += '<line x1="' + n(x) + '" y1="' + n(y - 9) + '" x2="' + n(x) + '" y2="' + n(y) + '" stroke="var(--slate-a)" stroke-width="0.9"/>';
    s += RS(x - 4.4, y - 15, 8.8, 6, 'var(--slate)', 'var(--slate-a)', 0.6, 1.2);
    s += C(x + 2.4, y - 12, 2.6, 'var(--sky)') + C(x + 2.4, y - 12, 1.2, 'var(--slate-a)');
    s += R(x - 5, y - 16.2, 3, 1.6, 'var(--slate-a)', 0.6);
    return s;
  };
  P.ringlight = function(x, y){
    var s = shadow(x, y, 3.4, 1);
    s += R(x - 0.7, y - 15, 1.4, 15, 'var(--slate-a)', 0.4);
    s += '<circle cx="' + n(x) + '" cy="' + n(y - 17) + '" r="4.6" fill="none" stroke="var(--butter)" stroke-width="2"/>';
    s += C(x, y - 17, 3.2, 'rgba(255,247,220,.75)');
    s += R(x - 2.6, y - 1.4, 5.2, 1.4, 'var(--slate-a)', 0.5);
    return s;
  };
  P.lamp = function(x, y){
    var s = shadow(x, y, 3.4, 1);
    s += R(x - 0.6, y - 12, 1.2, 12, 'var(--wood-b)', 0.4);
    s += R(x - 3, y - 1.2, 6, 1.2, 'var(--wood-b)', 0.5);
    s += '<path d="M' + n(x - 4.6) + ' ' + n(y - 18) + ' L' + n(x + 4.6) + ' ' + n(y - 18) + ' L' +
      n(x + 2.8) + ' ' + n(y - 12) + ' L' + n(x - 2.8) + ' ' + n(y - 12) + ' Z" fill="var(--butter)"/>';
    s += E(x, y - 12.4, 2.6, 0.9, 'rgba(255,240,190,.9)');
    return s;
  };
  P.printer = function(x, y){
    return shadow(x, y, 5, 1.2) + RS(x - 5, y - 7.4, 10, 7.4, 'var(--cream)', 'var(--cream-b)', 0.6, 1.2) +
      R(x - 3.6, y - 10, 7.2, 2.6, 'var(--cream-a)', 0.6) + R(x - 3, y - 6, 6, 1.2, 'var(--slate)', 0.3);
  };
  P.screenwall = function(x, y, w){
    var s = '';
    for (var i = 0; i < 3; i++){
      var sx = x + i * (w / 3 + 1.4), sw = w / 3;
      s += RS(sx, y - sw * 0.66, sw, sw * 0.6, 'var(--slate)', 'var(--slate-a)', 0.6, 0.8);
      s += RS(sx + 0.8, y - sw * 0.66 + 0.8, sw - 1.6, sw * 0.6 - 1.6, 'var(--screen)', 'none', 0, 0.6);
      s += R(sx + 1.6, y - sw * 0.5, (sw - 3.2) * 0.6, 1, 'var(--mint)', 0.4);
    }
    return s;
  };
  P.bench = function(x, y, w){
    return shadow(x + w / 2, y, w / 2, 1.6) + R(x, y - 5, w, 2.2, 'var(--wood)', 1) +
      R(x, y - 9.6, w, 2, 'var(--wood-a)', 1) + R(x + 2, y - 3, 2, 3, 'var(--wood-b)', 0.4) +
      R(x + w - 4, y - 3, 2, 3, 'var(--wood-b)', 0.4);
  };
  P.fence = function(x, y, w){
    var s = R(x, y - 10, w, 1.4, 'var(--cream)', 0.5) + R(x, y - 5, w, 1.2, 'var(--cream)', 0.5);
    for (var i = 0; i <= w; i += 9){
      s += R(x + i, y - 12, 1.6, 12, 'var(--cream-a)', 0.4);
    }
    return s;
  };
  P.lights = function(x, y, w){
    var s = '<path d="M' + n(x) + ' ' + n(y) + ' Q' + n(x + w / 2) + ' ' + n(y + 7) + ' ' + n(x + w) + ' ' + n(y) +
      '" fill="none" stroke="var(--cream-a)" stroke-width="0.5"/>';
    for (var i = 1; i < 7; i++){
      var t = i / 7, bx = x + w * t, by = y + Math.sin(Math.PI * t) * 5.4;
      s += C(bx, by + 1.4, 1.1, i % 2 ? 'var(--butter)' : 'var(--peach)');
    }
    return s;
  };
  P.chairMat = function(x, y){
    return E(x, y, 7, 2, 'var(--lilac)', .6);
  };

  /* ── 캐릭터 ─────────────────────────────────────────── */
  /* ── 캐릭터 (실제 생김새 미니 SVG) ─────────────────── */

  /* 대표님 — 실제 인형 투명 PNG */
  function charCeo(x, y){
    var s = shadow(x, y, 6.8, 1.9);
    s += '<image href="ceo-doll.png" x="' + n(x - 10.5) + '" y="' + n(y - 34) + '" width="21" height="35" preserveAspectRatio="xMidYMax meet"/>';
    return s;
  }

  /* 치킹이 — 피클 공식 연분홍 ㅊ 크리터 */
  function charChiking(x, y){
    var body = '#FF96BA', dark = '#EC6E9B';
    var s = shadow(x, y, 6.4, 1.8);
    s += '<path d="M' + n(x) + ' ' + n(y - 25.5) +
      ' C' + n(x + 3.2) + ' ' + n(y - 25.5) + ' ' + n(x + 4.5) + ' ' + n(y - 23.0) + ' ' + n(x + 3.8) + ' ' + n(y - 20.0) +
      ' C' + n(x + 7.4) + ' ' + n(y - 20.0) + ' ' + n(x + 11.2) + ' ' + n(y - 18.2) + ' ' + n(x + 11.2) + ' ' + n(y - 14.8) +
      ' C' + n(x + 11.2) + ' ' + n(y - 12.0) + ' ' + n(x + 8.8) + ' ' + n(y - 10.6) + ' ' + n(x + 6.6) + ' ' + n(y - 9.8) +
      ' C' + n(x + 8.8) + ' ' + n(y - 6.8) + ' ' + n(x + 9.0) + ' ' + n(y - 2.4) + ' ' + n(x + 6.2) + ' ' + n(y - 1.0) +
      ' C' + n(x + 3.8) + ' ' + n(y) + ' ' + n(x + 1.8) + ' ' + n(y - 2.6) + ' ' + n(x) + ' ' + n(y - 5.2) +
      ' C' + n(x - 1.8) + ' ' + n(y - 2.6) + ' ' + n(x - 3.8) + ' ' + n(y) + ' ' + n(x - 6.2) + ' ' + n(y - 1.0) +
      ' C' + n(x - 9.0) + ' ' + n(y - 2.4) + ' ' + n(x - 8.8) + ' ' + n(y - 6.8) + ' ' + n(x - 6.6) + ' ' + n(y - 9.8) +
      ' C' + n(x - 8.8) + ' ' + n(y - 10.6) + ' ' + n(x - 11.2) + ' ' + n(y - 12.0) + ' ' + n(x - 11.2) + ' ' + n(y - 14.8) +
      ' C' + n(x - 11.2) + ' ' + n(y - 18.2) + ' ' + n(x - 7.4) + ' ' + n(y - 20.0) + ' ' + n(x - 3.8) + ' ' + n(y - 20.0) +
      ' C' + n(x - 4.5) + ' ' + n(y - 23.0) + ' ' + n(x - 3.2) + ' ' + n(y - 25.5) + ' ' + n(x) + ' ' + n(y - 25.5) +
      ' Z" fill="' + body + '" stroke="' + dark + '" stroke-width="0.95" stroke-linejoin="round"/>';
    s += E(x - 3.6, y - 18.6, 2.8, 1.4, 'rgba(255,255,255,.32)');
    s += eyeE(x - 2.6, y - 13.6, 1.15, 2.15, '#23191E') + eyeE(x + 2.6, y - 13.6, 1.15, 2.15, '#23191E');
    return s;
  }

  /* 치비서 — 푹신한 하얀 구름 몸통 · 귀여운 두 눈 */
  function charChibiseo(x, y){
    var W = '#FDFBF7', shade = '#E3DBCC';
    var s = shadow(x, y, 6.4, 1.8);
    var by = y - 3.4;
    /* 구름 몸통 (밑동 + 봉우리 4개) */
    s += R(x - 9, by - 7.2, 18, 7.2, shade, 3.6);
    s += C(x - 5.8, by - 8.2, 5, shade) + C(x + 5.8, by - 8.2, 5, shade) +
      C(x - 2, by - 12.6, 5, shade) + C(x + 2.5, by - 13.6, 5.4, shade);
    s += R(x - 8.5, by - 6.8, 17, 6.8, W, 3.4);
    s += C(x - 5.8, by - 8.6, 4.7, W) + C(x + 5.8, by - 8.6, 4.7, W) +
      C(x - 2, by - 13, 4.7, W) + C(x + 2.5, by - 14, 5.1, W);
    /* 눈·입 (회의 테이블 위로 보이도록 위쪽에) */
    s += eyeE(x - 2.7, by - 13.2, 1.05, 1.05, '#4A3A33') + eyeE(x + 2.7, by - 13.2, 1.05, 1.05, '#4A3A33');
    s += C(x - 2.35, by - 13.55, 0.36, '#fff') + C(x + 3.05, by - 13.55, 0.36, '#fff');
    s += '<path d="M' + n(x - 1.4) + ' ' + n(by - 11) + ' q1.4 1.3 2.8 0" fill="none" stroke="#B4705C" stroke-width="0.65" stroke-linecap="round"/>';
    s += E(x - 4.9, by - 11.4, 1.2, 0.8, 'rgba(240,160,170,.42)') + E(x + 4.9, by - 11.4, 1.2, 0.8, 'rgba(240,160,170,.42)');
    /* 민트 리본 (치비서 색) */
    s += '<path d="M' + n(x - 1.8) + ' ' + n(by - 18.6) + ' l-2.6 -1.3 l0.5 2.6 l-0.5 2.5 l2.6 -1.2 l2.6 1.2 l-0.5 -2.5 l0.5 -2.6 z" fill="var(--mint-a)"/>';
    s += C(x, by - 18.5, 0.9, 'var(--mint)');
    return s;
  }

  /* 치부장 — 포근한 연베이지 털복숭이(예티) 인형 · 동그란 얼굴과 두 눈 */
  function charChibujang(x, y){
    var fur = '#EADAC2', fur2 = '#D5BE9E', face = '#F9F1E4';
    var s = shadow(x, y, 6.4, 1.9);
    s += E(x - 3.4, y - 1.2, 2.6, 1.5, fur2) + E(x + 3.4, y - 1.2, 2.6, 1.5, fur2);
    s += C(x, y - 13, 9, fur);
    for (var a = 0; a < 360; a += 30){
      var rad = a * Math.PI / 180;
      s += C(x + Math.cos(rad) * 8.6, y - 13 + Math.sin(rad) * 8.6, 2.5, fur);
    }
    s += C(x, y - 14, 6.1, face);
    s += eyeE(x - 2.6, y - 14.6, 1, 1, '#3F3126') + eyeE(x + 2.6, y - 14.6, 1, 1, '#3F3126');
    s += C(x - 2.3, y - 14.9, 0.34, '#fff') + C(x + 2.9, y - 14.9, 0.34, '#fff');
    s += E(x, y - 12.3, 2.4, 1.5, 'rgba(180,140,100,.28)');
    s += '<path d="M' + n(x - 0.9) + ' ' + n(y - 11.5) + ' q0.9 0.9 1.8 0" fill="none" stroke="#8E6B4C" stroke-width="0.6" stroke-linecap="round"/>';
    s += E(x - 4.7, y - 13, 1.3, 0.8, 'rgba(220,150,150,.3)') + E(x + 4.7, y - 13, 1.3, 0.8, 'rgba(220,150,150,.3)');
    return s;
  }

  function eyeE(cx, cy, rx, ry, fill){
    return '<ellipse class="eye" cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + fill + '"/>';
  }

  /* 치프로 — 주황 여우(안경 + 넥타이) · 과장 */
  function charChipro(x, y){
    var or = '#E8854A', orD = '#C9652E', cream = '#FFF4E6';
    var s = shadow(x, y, 6.4, 1.8);
    s += '<path d="M' + n(x + 5.5) + ' ' + n(y - 4) + ' q8,-1.6 7.4,-8.6 q-3.6,2.6 -7.4,1.4 z" fill="' + orD + '"/>';
    s += '<path d="M' + n(x - 6.4) + ' ' + n(y - 17.4) + ' l-1.6,-7.2 l6,3.4 z" fill="' + or + '" stroke="' + orD + '" stroke-width="0.8" stroke-linejoin="round"/>' +
      '<path d="M' + n(x + 6.4) + ' ' + n(y - 17.4) + ' l1.6,-7.2 l-6,3.4 z" fill="' + or + '" stroke="' + orD + '" stroke-width="0.8" stroke-linejoin="round"/>';
    s += C(x, y - 11.5, 8.8, or) + '<circle cx="' + n(x) + '" cy="' + n(y - 11.5) + '" r="8.8" fill="none" stroke="' + orD + '" stroke-width="0.8"/>';
    s += E(x, y - 8.4, 4.8, 4.2, cream) + E(x, y - 11.6, 5.4, 3.8, cream);
    s += eyeE(x - 2.9, y - 13.6, 1.05, 1.5, '#3A2A1E') + eyeE(x + 2.9, y - 13.6, 1.05, 1.5, '#3A2A1E');
    s += '<circle cx="' + n(x - 2.9) + '" cy="' + n(y - 13.6) + '" r="2.4" fill="none" stroke="#3A434F" stroke-width="0.55"/>' +
      '<circle cx="' + n(x + 2.9) + '" cy="' + n(y - 13.6) + '" r="2.4" fill="none" stroke="#3A434F" stroke-width="0.55"/>' +
      '<line x1="' + n(x - 0.5) + '" y1="' + n(y - 13.6) + '" x2="' + n(x + 0.5) + '" y2="' + n(y - 13.6) + '" stroke="#3A434F" stroke-width="0.55"/>';
    s += C(x, y - 10.4, 0.9, '#4A3226') + '<path d="M' + n(x - 1.2) + ' ' + n(y - 9.2) + ' q1.2,1 2.4,0" fill="none" stroke="#B4705C" stroke-width="0.55" stroke-linecap="round"/>';
    s += '<path d="M' + n(x) + ' ' + n(y - 5.4) + ' l1.5,2.2 l-1.5,4.2 l-1.5,-4.2 z" fill="var(--gold)"/>';
    return s;
  }

  /* 치과장 — 라벤더 별 (구 치실장) */
  function charChigwajang(x, y){
    var s = shadow(x, y, 6.4, 1.8);
    var k = 0.3, ty = y + 3.1;
    s += '<g transform="translate(' + n(x) + ',' + n(ty) + ') scale(' + k + ')">' +
      '<path d="M0,-86 C2.6,-63 9.5,-55 31,-48 C9.5,-41 2.6,-33 0,-10 C-2.6,-33 -9.5,-41 -31,-48 C-9.5,-55 -2.6,-63 0,-86 Z" fill="#B4A6F6" stroke="#8B76D9" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M0,-78 C0.9,-62 3,-55.5 10,-48 C3,-40.5 0.9,-34 0,-18 C-0.9,-34 -3,-40.5 -10,-48 C-3,-55.5 -0.9,-62 0,-78 Z" fill="#FFFFFF" opacity=".16"/>' +
      '<ellipse class="eye" cx="-9" cy="-51" rx="3.8" ry="4.4" fill="#332A52"/>' +
      '<ellipse class="eye" cx="9" cy="-51" rx="3.8" ry="4.4" fill="#332A52"/>' +
      '<circle cx="-7.8" cy="-52.8" r="1.4" fill="#FFFFFF"/><circle cx="10.2" cy="-52.8" r="1.4" fill="#FFFFFF"/>' +
      '<path d="M-3.8,-43 q3.8,3.4 7.6,0" fill="none" stroke="#6B5B9B" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="-17" cy="-45" rx="4.4" ry="2.8" fill="#D98CD0" opacity=".4"/>' +
      '<ellipse cx="17" cy="-45" rx="4.4" ry="2.8" fill="#D98CD0" opacity=".4"/>' +
      '</g>';
    return s;
  }

  /* 치록이 — 인디고 고양이 + 번개 배지 · 신입 */
  function charChirongi(x, y){
    var ind = '#5B5BD6', dk = '#4141B0', lt = '#DCD9FF';
    var s = shadow(x, y, 6.4, 1.8);
    s += '<path d="M' + n(x + 6) + ' ' + n(y - 3) + ' q7,-1 6.4,-8 q-3,2.6 -6.4,1.4 z" fill="' + dk + '"/>';
    s += '<path d="M' + n(x - 6.8) + ' ' + n(y - 17.6) + ' l-1.2,-7 l5.8,3.6 z" fill="' + ind + '" stroke="' + dk + '" stroke-width="0.8" stroke-linejoin="round"/>' +
      '<path d="M' + n(x + 6.8) + ' ' + n(y - 17.6) + ' l1.2,-7 l-5.8,3.6 z" fill="' + ind + '" stroke="' + dk + '" stroke-width="0.8" stroke-linejoin="round"/>';
    s += C(x, y - 11.6, 8.8, ind) + '<circle cx="' + n(x) + '" cy="' + n(y - 11.6) + '" r="8.8" fill="none" stroke="' + dk + '" stroke-width="0.8"/>';
    s += E(x, y - 8.2, 4.2, 3.4, lt);
    s += eyeE(x - 3, y - 13.4, 1.15, 1.7, '#12102E') + eyeE(x + 3, y - 13.4, 1.15, 1.7, '#12102E');
    s += C(x - 2.6, y - 14.1, 0.45, '#FFFFFF') + C(x + 3.4, y - 14.1, 0.45, '#FFFFFF');
    s += '<path d="M' + n(x - 1.5) + ' ' + n(y - 10.9) + ' q1.5,1.3 3,0" fill="none" stroke="' + lt + '" stroke-width="0.7" stroke-linecap="round"/>';
    s += '<line x1="' + n(x - 6.4) + '" y1="' + n(y - 10.4) + '" x2="' + n(x - 9) + '" y2="' + n(y - 10.8) + '" stroke="' + lt + '" stroke-width="0.5" stroke-linecap="round"/>' +
      '<line x1="' + n(x + 6.4) + '" y1="' + n(y - 10.4) + '" x2="' + n(x + 9) + '" y2="' + n(y - 10.8) + '" stroke="' + lt + '" stroke-width="0.5" stroke-linecap="round"/>';
    s += '<path d="M' + n(x + 4.6) + ' ' + n(y - 22.4) + ' l-2.6,3.6 l2,0.2 l-1.6,3.2 l4.2,-4 l-2,-0.2 z" fill="var(--gold)"/>';
    return s;
  }

  function person(x, y, o){
    o = o || {};
    var skin = o.skin || '#F8DCC2';
    var hair = o.hair || '#4A3A2E';
    var cloth = o.color || 'var(--slate)';
    var s = '';
    s += shadow(x, y, 5.8, 1.7);
    /* 몸통 */
    s += '<path d="M' + n(x - 5.4) + ' ' + n(y - 16) + ' q5.4 -2.6 10.8 0 l1.1 12.4 q-6.4 2 -13 0 z" fill="' + cloth + '"/>';
    s += R(x - 5.6, y - 16.4, 11.2, 3.6, cloth, 1.8);
    /* 목·얼굴 */
    s += R(x - 1.5, y - 19.6, 3, 3.2, skin, 0.9);
    s += C(x, y - 22.8, 6.1, skin);
    /* 머리 */
    s += '<path d="M' + n(x - 6.1) + ' ' + n(y - 22.8) + ' a6.1 6.1 0 0 1 12.2 0 q-6.1 -3.8 -12.2 0 z" fill="' + hair + '"/>';
    if (o.bun) s += C(x, y - 29.6, 2.4, hair);
    if (o.longhair){
      s += '<path d="M' + n(x - 6.1) + ' ' + n(y - 23.4) + ' q-1.8 6.6 0.4 7.7 l2.2 -0.7 q-1.5 -2.8 -0.7 -7 z" fill="' + hair + '"/>';
      s += '<path d="M' + n(x + 6.1) + ' ' + n(y - 23.4) + ' q1.8 6.6 -0.4 7.7 l-2.2 -0.7 q1.5 -2.8 0.7 -7 z" fill="' + hair + '"/>';
    }
    /* 얼굴 */
    s += eyeE(x - 2.1, y - 23, 0.8, 0.9, '#4A3A2E') + eyeE(x + 2.1, y - 23, 0.8, 0.9, '#4A3A2E');
    s += '<path d="M' + n(x - 1.6) + ' ' + n(y - 20.6) + ' q1.6 1.7 3.2 0" fill="none" stroke="#B4705C" stroke-width="0.75" stroke-linecap="round"/>';
    s += E(x - 3.9, y - 21.5, 1.2, 0.75, 'rgba(240,150,150,.42)') + E(x + 3.9, y - 21.5, 1.2, 0.75, 'rgba(240,150,150,.42)');
    if (o.glasses){
      s += '<circle cx="' + n(x - 2.1) + '" cy="' + n(y - 23) + '" r="1.7" fill="none" stroke="var(--slate-a)" stroke-width="0.42"/>';
      s += '<circle cx="' + n(x + 2.1) + '" cy="' + n(y - 23) + '" r="1.7" fill="none" stroke="var(--slate-a)" stroke-width="0.42"/>';
    }
    if (o.tie) s += '<path d="M' + n(x) + ' ' + n(y - 15) + ' l1.3 2.2 l-1.3 3.6 l-1.3 -3.6 z" fill="var(--gold)"/>';
    return s;
  }
  function nameplate(x, y, text, color, scale){
    var k = scale || 1;
    var size = 6.6 * k, h = 9.4 * k;
    var w = Math.max(16 * k, text.length * size + 9 * k);
    return RS(x - w / 2, y, w, h, 'var(--card)', 'rgba(185,150,95,.75)', 0.7, h / 2) +
      T(x, y + h * 0.72, size, color || 'var(--ink)', text, k > 1 ? 'ch-name lg' : 'ch-name');
  }
  function chatbub(x, y){
    return '<g class="ch-bub" transform="translate(' + n(x) + ',' + n(y) + ')">' +
      RS(-7, -6, 14, 8, 'var(--card)', 'rgba(190,160,110,.5)', 0.5, 4) +
      '<path d="M-2 2 L0 5 L2 2 Z" fill="var(--card)"/>' +
      C(-3.2, -2, 0.8, 'var(--gold)') + C(0, -2, 0.8, 'var(--gold)') + C(3.2, -2, 0.8, 'var(--gold)') +
      '</g>';
  }

  /* 캐릭터 이름표 — 캐릭터와 함께 움직이도록 몸통 그룹 안에 붙여 그린다 */
  function chTagMetrics(text){
    var len = String(text || '').length;
    var fs = len <= 4 ? 7.6 : (len <= 6 ? 6.9 : 6.3);
    var h = fs + 3.4;
    var w = Math.max(19, len * fs * 1.04 + 10);
    return { fs: fs, h: h, w: w };
  }
  function chTagSvg(text, color, bottomY){
    var m = chTagMetrics(text);
    return '<g class="ch-tag" transform="translate(0,' + n(bottomY) + ')">' +
      RS(-m.w / 2, -m.h, m.w, m.h, 'var(--card)', 'rgba(185,150,95,.8)', 0.7, m.h / 2) +
      T(0, -m.h + m.h * 0.74, m.fs, color || 'var(--ink)', text, 'ch-tag-t') + '</g>';
  }

  /* 도면 캐릭터 한 명 그리기 — 바깥 <g class="ch"> 위치는 LIFE(아래)가 옮긴다 */
  function chArtSvg(sp){
    switch (sp.kind){
      case 'ceo': return charCeo(0, 0);
      case 'chiking': return charChiking(0, 0);
      case 'chibiseo': return charChibiseo(0, 0);
      case 'chibujang': return charChibujang(0, 0);
      case 'chipro': return charChipro(0, 0);
      case 'chigwajang': return charChigwajang(0, 0);
      case 'chirongi': return charChirongi(0, 0);
      default: return person(0, 0, sp.opts || {});
    }
  }
  function chGroupSvg(sp){
    var s = sp.scale || 1, face = sp.face || 1;
    var art = '<g class="ch-art" transform="scale(' + n(s * face) + ',' + n(s) + ')">' + chArtSvg(sp) + '</g>';
    var headTop = (sp.head || 26) * s;
    var tag = '', tagH = 0;
    if (sp.tag){
      var tm = chTagMetrics(sp.tag.text);
      tagH = tm.h;
      tag = chTagSvg(sp.tag.text, sp.tag.color, -(headTop + 4));
    }
    var bub = '';
    if (sp.bubble){
      var by = sp.tag ? -(headTop + 4 + tagH + 8) : -(headTop + 8);
      bub = chatbub(sp.bubX || 0, by);
    }
    return '<g class="ch idle" data-ch="' + esc(sp.key) + '" data-room="' + esc(sp.room) + '"' +
      (sp.visits && sp.visits.length ? ' data-visit="' + esc(sp.visits[0].room) + '"' : '') +
      ' style="--ch-bd:' + (sp.bd || 0) + 's" transform="translate(' + n(sp.x) + ',' + n(sp.y0) + ')">' +
      '<g class="ch-bob">' +
        '<g class="ch-sway">' + art + '</g>' +
        tag + bub +
      '</g></g>';
  }

  /* 🏆 전 직원 성과실(옛 중앙회의실) 테이블에 앉은 캐릭터 — 앉은 채 살랑살랑 */
  function seatSvg(x, y, s, drawFn, bd, dur, withBub){
    return '<g transform="translate(' + n(x) + ',' + n(y) + ')">' +
      '<g class="m-ch" style="--m-bd:' + (bd || 0) + 's; animation-duration:' + (dur || 2.9) + 's">' +
        '<g transform="scale(' + n(s) + ')">' + drawFn(0, 0) + '</g>' +
        (withBub ? chatbub(22, -50) : '') +
      '</g></g>';
  }

  /* ── 2층 비서 — 치어리더 유니폼 차림의 작은 비서 ─────────────
     업무상황실·콘텐츠 스튜디오 책상에 한 명씩 앉아 있다.
     걷지 않고 숨쉬기 · 눈깜박임 · 폼폼 흔들기만 한다. */
  function pomPom(cx, cy, color, dir){
    var s = '', i, a, r;
    for (i = 0; i < 6; i++){
      a = (-70 + i * 28) * Math.PI / 180;
      r = (i % 2 === 0) ? 1.95 : 1.45;
      s += C(cx + Math.cos(a) * 2.0 * (dir || 1), cy + Math.sin(a) * 2.0, r, color);
    }
    s += C(cx, cy + 2.2, 1.15, 'rgba(90,64,30,.30)');
    return s;
  }

  function cheerSecretary(x, y, s, opt){
    opt = opt || {};
    var hair = opt.hair || '#5B3A22';
    var uni  = opt.uni  || 'var(--rose)';
    var pom  = opt.pom  || 'var(--gold)';
    var skin = opt.skin || '#F7D9B8';
    var bd   = opt.bd || 0;
    var g = '<g transform="translate(' + n(x) + ',' + n(y) + ') scale(' + n(s) + ')">';
    g += '<g class="cs-seat" style="--cs-bd:' + bd + 's">';
    /* 의자 등받이 */
    g += RS(-7.2, -19.6, 14.4, 18, 'var(--slate)', 'var(--slate-a)', 0.55, 3);
    g += R(-5.6, -18.2, 11.2, 1.1, 'rgba(255,255,255,.13)', 0.5);
    /* 다리 */
    g += R(-3.5, -7.4, 2.5, 7.4, skin, 1.1) + R(1.0, -7.4, 2.5, 7.4, skin, 1.1);
    g += '<ellipse cx="-2.25" cy="-0.5" rx="1.7" ry="0.9" fill="' + skin + '"/>';
    g += '<ellipse cx="2.25" cy="-0.5" rx="1.7" ry="0.9" fill="' + skin + '"/>';
    /* 치어리더 주름 스커트 */
    g += '<path d="M-5.4 -16.6 L5.4 -16.6 L7.6 -7.6 L-7.6 -7.6 Z" fill="' + uni + '" stroke="rgba(255,255,255,.45)" stroke-width="0.45"/>';
    for (var k = -1; k <= 1; k++){
      g += '<line x1="' + n(k * 2.5) + '" y1="-16.2" x2="' + n(k * 3.3) + '" y2="-8" stroke="rgba(255,255,255,.5)" stroke-width="0.45"/>';
    }
    /* 저지 상의 — 흰 바탕 + 색 배색 + 금장 단추 */
    g += RS(-5.4, -27.2, 10.8, 11.4, 'var(--card)', 'rgba(150,120,80,.32)', 0.5, 3);
    g += R(-5.4, -23, 10.8, 2.9, uni, 0.9);
    g += R(-1.9, -28.1, 3.8, 1.4, 'var(--gold)', 0.6);
    g += C(0, -23.6, 0.9, 'var(--gold)');
    /* 팔 + 폼폼 */
    g += '<path d="M-5.2 -25 L-9.6 -19" stroke="' + skin + '" stroke-width="2" stroke-linecap="round"/>';
    g += '<path d="M5.2 -25 L9.6 -19" stroke="' + skin + '" stroke-width="2" stroke-linecap="round"/>';
    g += '<g class="cs-pom" style="--cs-bd:' + bd + 's">' + pomPom(-10.8, -17.8, pom, 1) + '</g>';
    g += '<g class="cs-pom" style="--cs-bd:' + bd + 's">' + pomPom(10.8, -17.8, pom, -1) + '</g>';
    /* 목 · 얼굴 */
    g += R(-1.15, -29.8, 2.3, 3.1, skin, 1);
    g += C(0, -32.8, 4.9, skin);
    /* 앞머리 · 포니테일 · 메리밴드 · 리본 */
    g += '<path d="M-4.9 -33.2 a4.9 4.9 0 0 1 9.8 0 q-2.4 -2.4 -4.9 -2.4 q-2.5 0 -4.9 2.4 z" fill="' + hair + '"/>';
    g += '<path d="M4.2 -35.6 q5.4 1.2 5.6 6 q-2.8 -1.8 -5.5 -2.2 z" fill="' + hair + '"/>';
    g += R(-4.9, -36.5, 9.8, 1.2, uni, 0.6);
    g += '<path d="M7.6 -30.2 l3.2 -1.8 l0 3.6 z" fill="' + uni + '"/>';
    g += C(7.4, -30.2, 0.9, 'var(--gold)');
    /* 눈(깜박임) · 불 · 미소 */
    g += '<ellipse class="cs-eye" cx="-1.75" cy="-33" rx="0.62" ry="0.88" fill="#3E332A"/>';
    g += '<ellipse class="cs-eye" cx="1.75" cy="-33" rx="0.62" ry="0.88" fill="#3E332A"/>';
    g += C(-3.1, -31.4, 1.05, 'rgba(240,150,150,.35)') + C(3.1, -31.4, 1.05, 'rgba(240,150,150,.35)');
    g += '<path d="M-1.1 -30.9 q1.1 1.1 2.2 0" fill="none" stroke="#C4756A" stroke-width="0.55" stroke-linecap="round"/>';
    g += '</g></g>';
    return g;
  }

  /* ── 방 좌표계 도우미 ── */
  function roomGeom(id){
    for (var i = 0; i < ROOMS.length; i++){
      var r = ROOMS[i];
      if (r.id === id){
        return { x: roomX(r), y: ROW_Y[r.row], w: roomW(r), h: r.h || ROWH };
      }
    }
    return null;
  }
  function roomX(r){ return r.wx != null ? r.wx : r.col * (CELL + GAP); }
  function roomW(r){ return r.ww != null ? r.ww : r.wu * CELL + (r.wu - 1) * GAP; }

  /* 도면에서 움직일 캐릭터들의 사양 (전역 좌표)
     방 좌표: 1층 y 0~122 · 2층 y 128~250 · 3층 y 256~378
     열 좌표: col0 x 0~100 · col1 x 106~206 · col2 x 212~312 */
  function buildCharSpecs(staffList, extras){
    var list = [];
    /* 👑 임원진 회의방 — 임원 셋이 1층 자기 방 · 2층 공용방 · 4층 대회의실을 오간다.
       1·2층이 비어 보이지 않도록 시작 위치도 층마다 나눠 둔다. */
    var EXY = ROW_Y[3] + 112;   /* 496 — 대회의실 안 발끝 위치 */
    if (!HOME_PICK) HOME_PICK = { ceo: (Math.random() < 0.5 ? 'ceo' : 'execroom') };
    var ceoAtExec = HOME_PICK.ceo === 'execroom';
    /* 대표님 인형 — 대표님실(1층) ↔ 👑 임원진 회의방(4층), 가끔 성과실(2층) */
    list.push({
      key:'ceo', kind:'ceo', room: ceoAtExec ? 'execroom' : 'ceo',
      x: ceoAtExec ? 76 : 70, y0: ceoAtExec ? EXY : 112,
      minX: ceoAtExec ? 50 : 58, maxX: ceoAtExec ? 102 : 78, face: 1,
      scale: 1.55, head: 34, speed: 15,
      idleMin: 2.0, idleMax: 4.8, bd: -0.5,
      tag: { text:'대표님', color:'var(--gold-d)' }, bubble: true,
      visits: ceoAtExec ? [
        { room:'ceo', minX: 26, maxX: 76, y0: 112, outAxis:'v', backAxis:'v',
          lingerMin: 7.0, lingerMax: 11.0, everyMin: 55, everyMax: 90, weight: 2.2 },
        { room:'meeting', minX: 22, maxX: 78, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 7.0, everyMin: 95, everyMax: 145, weight: 1 }
      ] : [
        { room:'execroom', minX: 50, maxX: 102, y0: EXY, outAxis:'v', backAxis:'v',
          lingerMin: 8.0, lingerMax: 12.0, everyMin: 55, everyMax: 95, weight: 2.2 },
        { room:'meeting', minX: 22, maxX: 78, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 7.0, everyMin: 90, everyMax: 135, weight: 1 }
      ]
    });
    /* ② 부대표 치킹이 — 1층 자기 방 · 4층 대회의실 · 2층 업무상황실/성과실 */
    list.push({
      key:'chiking', kind:'chiking', room:'chiking',
      x: 156, y0: 112, minX: 122, maxX: 190, face: -1,
      scale: 1.62, head: 25.5, speed: 29,
      idleMin: 1.1, idleMax: 3.2, bd: -1.1,
      tag: { text:'부대표 치킹이', color:'var(--gold-d)' }, bubble: true,
      visits: [
        { room:'execroom', minX: 116, maxX: 196, y0: EXY, outAxis:'v', backAxis:'v',
          lingerMin: 5.0, lingerMax: 8.0, everyMin: 40, everyMax: 70, weight: 2 },
        { room:'ops', minX: 122, maxX: 190, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 55, everyMax: 85, weight: 2 },
        { room:'meeting', minX: 24, maxX: 80, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 80, everyMax: 120, weight: 1 }
      ]
    });
    /* ③ 치부장 본부장 — 4층 대회의실 상주, 1층 자기 방 · 2층 업무상황실/콘텐츠 스튜디오로 마실 */
    list.push({
      key:'chibujang', kind:'chibujang', room:'execroom',
      x: 246, y0: EXY, minX: 212, maxX: 288, face: -1,
      scale: 1.75, head: 24.2, speed: 28,
      idleMin: 1.2, idleMax: 3.4, bd: -2.8,
      tag: { text:'치부장 본부장', color:'var(--run)' }, bubble: true,
      visits: [
        { room:'chibujang', minX: 226, maxX: 294, y0: 112, outAxis:'v', backAxis:'v',
          lingerMin: 6.0, lingerMax: 9.5, everyMin: 45, everyMax: 75, weight: 2 },
        { room:'ops', minX: 122, maxX: 190, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.5, lingerMax: 7.0, everyMin: 60, everyMax: 95, weight: 2 },
        { room:'studio', minX: 228, maxX: 296, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 80, everyMax: 120, weight: 1 }
      ]
    });
    /* ⑦ AI팀 실무실 — 치비서 차장 · 치프로 과장 · 치과장 과장 · 치록이 신입 (4명)
       치프로(업무상황실)·치과장(콘텐츠 스튜디오)은 2층 담당 방을 주 근무지로 삼아
       2층이 늘 사람으로 채워지게 했고, 나머지 둘은 3층에서 2층으로 자주 올라간다. */
    list.push({
      key:'chibiseo', kind:'chibiseo', room:'staff',
      x: 43, y0: 368, minX: 12, maxX: 74, face: 1,
      scale: 1.85, head: 22.5, speed: 24,
      idleMin: 1.3, idleMax: 3.6, bd: -2.0,
      tag: { text:'치비서 차장', color:'var(--ok)' }, bubble: true,
      visits: [
        { room:'meeting', minX: 22, maxX: 78, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 5.0, lingerMax: 8.0, everyMin: 13, everyMax: 24, weight: 3 },
        { room:'ops', minX: 122, maxX: 190, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.5, lingerMax: 7.0, everyMin: 18, everyMax: 30, weight: 2 },
        { room:'ceo', minX: 26, maxX: 76, y0: 112, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 40, everyMax: 65, weight: 1 }
      ]
    });
    list.push({
      key:'chipro', kind:'chipro', room:'ops',
      x: 158, y0: 240, minX: 130, maxX: 190, face: 1,
      scale: 1.7, head: 24.6, speed: 25,
      idleMin: 1.4, idleMax: 3.8, bd: -3.1,
      tag: { text:'치프로 과장', color:'#C9652E' }, bubble: true,
      visits: [
        { room:'staff', minX: 88, maxX: 148, y0: 368, outAxis:'v', backAxis:'v',
          lingerMin: 5.0, lingerMax: 8.0, everyMin: 15, everyMax: 26, weight: 2 },
        { room:'meeting', minX: 22, maxX: 78, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 22, everyMax: 36, weight: 2 },
        { room:'ceo', minX: 26, maxX: 76, y0: 112, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 45, everyMax: 70, weight: 1 }
      ]
    });
    list.push({
      key:'chisiljang', kind:'chigwajang', room:'studio',
      x: 262, y0: 240, minX: 228, maxX: 296, face: -1,
      scale: 1.75, head: 22.8, speed: 24,
      idleMin: 1.2, idleMax: 3.4, bd: -0.9,
      tag: { text:'치과장 과장', color:'#7C5CC4' }, bubble: true,
      visits: [
        { room:'staff', minX: 162, maxX: 222, y0: 368, outAxis:'v', backAxis:'v',
          lingerMin: 5.0, lingerMax: 8.0, everyMin: 15, everyMax: 26, weight: 2 },
        { room:'ops', minX: 122, maxX: 190, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 22, everyMax: 36, weight: 2 },
        { room:'chiking', minX: 122, maxX: 190, y0: 112, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 45, everyMax: 70, weight: 1 }
      ]
    });
    list.push({
      key:'chirongi', kind:'chirongi', room:'staff',
      x: 265, y0: 368, minX: 236, maxX: 298, face: 1,
      scale: 1.7, head: 24.6, speed: 27,
      idleMin: 1.1, idleMax: 3.0, bd: -2.4,
      tag: { text:'치록이 신입', color:'#4141B0' }, bubble: true,
      visits: [
        { room:'studio', minX: 228, maxX: 296, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.5, lingerMax: 7.5, everyMin: 12, everyMax: 22, weight: 3 },
        { room:'ops', minX: 122, maxX: 190, y0: 240, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 18, everyMax: 30, weight: 2 },
        { room:'chiking', minX: 122, maxX: 190, y0: 112, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 40, everyMax: 65, weight: 1 }
      ]
    });
    /* 사용자가 새로 추가한 직원 */
    for (var i = 0; i < extras.length; i++){
      var ex = extras[i];
      var g = roomGeom(ex.room);
      if (!g) continue;
      var gx = g.x + ex.x, gy = g.y + ex.y;
      var pad = 14;
      list.push({
        key: 'staff_' + (ex.id || i), kind:'person', opts: { color: ex.color || 'var(--slate)', hair: '#4A3A2E' },
        room: ex.room,
        x: gx, y0: gy,
        minX: Math.max(g.x + pad, gx - 16), maxX: Math.min(g.x + g.w - pad, gx + 16),
        face: 1, scale: 1.4, head: 28.9, speed: 17,
        idleMin: 1.8, idleMax: 4.5, bd: -(i * 0.7),
        tag: { text: ex.name || '직원', color: ex.color || 'var(--ink3)' }, bubble: false
      });
    }
    return list;
  }

  /* ── 도면 캐릭터 생활 (걷기 · 마실 다녀오기) ──────────────
     build() 가 그린 #chLayer 안의 .ch 들을 rAF 로 움직인다.
     - 자기 방(zone) 안에서 좌우로 아장아장 걷고, 멈추면 숨쉬기(.idle)
     - visit 이 있는 캐릭터는 때가 되면 회의실·자료실·휴게실·옥상 정원으로
       L자 경로를 따라 마실 갔다가 돌아온다
     - build() 로 도면이 다시 그려져도 states 가 위치를 기억한다 */
  var LIFE = (function(){
    var specs = [], byKey = {}, states = {}, dom = {};
    var boundLayer = null, raf = null, lastT = 0;
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e){}

    function r2(v){ return Math.round(v * 100) / 100; }
    function rand(a, b){ return a + Math.random() * (b - a); }
    function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }

    function hasVisits(sp){ return !!(sp.visits && sp.visits.length); }
    function homeZone(sp){ return { minX: sp.minX, maxX: sp.maxX, y: sp.y0 }; }
    function visitZone(v){ return { minX: v.minX, maxX: v.maxX, y: v.y0 }; }

    function pickTarget(zone, curX){
      var span = zone.maxX - zone.minX;
      if (span <= 0.5) return zone.minX;
      var t = curX;
      for (var i = 0; i < 6; i++){
        t = zone.minX + Math.random() * span;
        if (Math.abs(t - curX) > Math.min(12, span * 0.36)) break;
      }
      if (Math.abs(t - curX) < 4){
        t = curX > (zone.minX + zone.maxX) / 2 ? zone.minX + span * 0.2 : zone.maxX - span * 0.2;
      }
      return clamp(t, zone.minX, zone.maxX);
    }

    function initState(sp){
      var z = homeZone(sp);
      return {
        x: sp.x, y: sp.y0, face: sp.face || 1,
        state: reduce ? 'idle' : 'walk', mode: 'home', zone: z,
        tx: reduce ? sp.x : pickTarget(z, sp.x),
        timer: reduce ? 99999 : 0, moving: !reduce,
        tripIn: hasVisits(sp) ? firstGap(sp.visits) : 0,
        visitLeft: 0, visit: null, path: null, pathI: 0,
        lastMoving: null, lastFace: null, lastBound: null,
        lastX: null, lastY: null
      };
    }

    function setSpecs(list){
      specs = list || [];
      byKey = {};
      for (var i = 0; i < specs.length; i++){
        var sp = specs[i];
        byKey[sp.key] = sp;
        if (!states[sp.key]) states[sp.key] = initState(sp);
        else if (states[sp.key].mode !== 'home' && !states[sp.key].visit) states[sp.key] = initState(sp);
      }
    }

    function bind(layer){
      dom = {};
      for (var i = 0; i < specs.length; i++){
        var sp = specs[i];
        var el = layer.querySelector('[data-ch="' + sp.key + '"]');
        if (!el) continue;
        dom[sp.key] = { el: el, art: el.querySelector('.ch-art') };
      }
      for (var k in states){
        if (!Object.prototype.hasOwnProperty.call(states, k)) continue;
        states[k].lastBound = null;
        states[k].lastMoving = null;
        states[k].lastFace = null;
      }
    }

    function mkPath(from, to, axis, vias){
      /* vias 가 있으면 그 지점들을 차례로, 없으면 L자 길 (axis 'v': 세로 먼저 / 'h': 가로 먼저) */
      var p = [], i;
      if (vias && vias.length){
        for (i = 0; i < vias.length; i++){
          var v = vias[i];
          if (Math.abs(v.x - (p.length ? p[p.length - 1].x : from.x)) > 0.4 ||
              Math.abs(v.y - (p.length ? p[p.length - 1].y : from.y)) > 0.4){
            p.push({ x: v.x, y: v.y });
          }
        }
        if (!p.length || Math.abs(to.x - p[p.length - 1].x) > 0.4 || Math.abs(to.y - p[p.length - 1].y) > 0.4){
          p.push({ x: to.x, y: to.y });
        }
        return p;
      }
      if (axis === 'v'){
        if (Math.abs(from.y - to.y) > 0.4) p.push({ x: from.x, y: to.y });
        if (Math.abs(from.x - to.x) > 0.4) p.push({ x: to.x, y: to.y });
      } else {
        if (Math.abs(from.x - to.x) > 0.4) p.push({ x: to.x, y: from.y });
        if (Math.abs(from.y - to.y) > 0.4) p.push({ x: to.x, y: to.y });
      }
      if (!p.length) p.push({ x: to.x, y: to.y });
      return p;
    }

    /* 마실 목적지 고르기 — weight 가 높은 방(2층 공용방 등)에 더 자주 간다 */
    function pickVisit(list){
      var total = 0, i, w;
      for (i = 0; i < list.length; i++) total += (list[i].weight == null ? 1 : list[i].weight);
      if (total <= 0) return list[0];
      var r = Math.random() * total;
      for (i = 0; i < list.length; i++){
        w = (list[i].weight == null ? 1 : list[i].weight);
        r -= w;
        if (r <= 0) return list[i];
      }
      return list[list.length - 1];
    }
    /* 첫 마실까지의 간격 — 가장 자주 가는 방의 주기를 따른다 */
    function firstGap(visits){
      var mn = Infinity, mx = Infinity, i;
      for (i = 0; i < visits.length; i++){
        mn = Math.min(mn, visits[i].everyMin || 10);
        mx = Math.min(mx, visits[i].everyMax || 20);
      }
      if (!isFinite(mn)) { mn = 8; mx = 16; }
      return rand(mn, Math.max(mn + 2, mx));
    }

    function startTrip(w, sp){
      var list = sp.visits || [];
      if (!list.length) return;
      w.visit = pickVisit(list);
      var vz = visitZone(w.visit);
      var tx = rand(vz.minX, vz.maxX);
      w.mode = 'out';
      w.state = 'travel';
      w.path = mkPath({ x: w.x, y: w.y }, { x: tx, y: vz.y }, w.visit.outAxis || 'h', w.visit.outVia);
      w.pathI = 0;
      w.moving = true;
    }

    function startReturn(w, sp){
      var hz = homeZone(sp);
      var v = w.visit || (sp.visits && sp.visits[0]);
      var tx = rand(hz.minX, hz.maxX);
      w.mode = 'back';
      w.state = 'travel';
      w.path = mkPath({ x: w.x, y: w.y }, { x: tx, y: hz.y }, v ? (v.backAxis || 'h') : 'h', v ? v.backVia : null);
      w.pathI = 0;
      w.moving = true;
    }

    function startZoneWalk(w, sp){
      w.zone = (w.mode === 'visit' && w.visit) ? visitZone(w.visit) : homeZone(sp);
      w.tx = pickTarget(w.zone, w.x);
      w.state = 'walk';
    }

    function stepChar(w, sp, dt){
      w.moving = false;
      if (w.mode === 'home' && hasVisits(sp) && w.state !== 'travel') w.tripIn -= dt;
      if (w.mode === 'visit' && w.state !== 'travel') w.visitLeft -= dt;

      if (w.state === 'travel'){
        var p = w.path && w.path[w.pathI];
        if (!p){ w.state = 'idle'; w.timer = rand(0.5, 1.2); return; }
        var dx = p.x - w.x, dy = p.y - w.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        var step = sp.speed * dt;
        if (d <= step || d < 0.001){
          w.x = p.x; w.y = p.y;
          w.pathI++;
          if (w.pathI >= w.path.length){
            if (w.mode === 'out'){
              w.mode = 'visit';
              w.zone = visitZone(w.visit);
              w.visitLeft = rand(w.visit.lingerMin, w.visit.lingerMax);
              w.state = 'idle';
              w.timer = rand(0.4, 1.2);
            } else {
              w.mode = 'home';
              w.zone = homeZone(sp);
              w.y = w.zone.y;
              w.tripIn = rand(w.visit ? w.visit.everyMin : 20, w.visit ? w.visit.everyMax : 36);
              w.state = 'idle';
              w.timer = rand(sp.idleMin, sp.idleMax);
            }
          } else {
            w.moving = true;
            var np = w.path[w.pathI];
            if (Math.abs(np.x - w.x) > 0.6) w.face = np.x > w.x ? 1 : -1;
          }
        } else {
          w.x += (dx / d) * step;
          w.y += (dy / d) * step;
          w.moving = true;
          if (Math.abs(dx) > 0.8) w.face = dx > 0 ? 1 : -1;
        }
        return;
      }

      if (w.y !== w.zone.y) w.y = w.zone.y;

      if (w.state === 'walk'){
        var ddx = w.tx - w.x;
        var st = sp.speed * dt;
        if (Math.abs(ddx) <= st || Math.abs(ddx) < 0.01){
          w.x = w.tx;
          w.state = 'idle';
          w.timer = rand(sp.idleMin, sp.idleMax);
          w.moving = false;
        } else {
          w.x += (ddx > 0 ? 1 : -1) * st;
          w.face = ddx > 0 ? 1 : -1;
          w.moving = true;
        }
        return;
      }

      /* idle — 숨쉬다가 다음 행동 */
      w.timer -= dt;
      if (w.timer <= 0){
        if (w.mode === 'visit' && w.visitLeft <= 0){
          startReturn(w, sp);
        } else if (w.mode === 'home' && hasVisits(sp) && w.tripIn <= 0){
          startTrip(w, sp);
        } else {
          startZoneWalk(w, sp);
        }
      }
    }

    function paint(w, sp){
      var d = dom[sp.key];
      if (!d) return;
      var mv = w.moving ? 'walking' : 'idle';
      if (mv !== w.lastMoving){
        w.lastMoving = mv;
        d.el.classList.toggle('walking', mv === 'walking');
        d.el.classList.toggle('idle', mv === 'idle');
      }
      if (w.lastBound !== boundLayer || w.lastX !== w.x || w.lastY !== w.y){
        w.lastBound = boundLayer; w.lastX = w.x; w.lastY = w.y;
        d.el.setAttribute('transform', 'translate(' + r2(w.x) + ',' + r2(w.y) + ')');
      }
      var f = w.face || 1;
      if (d.art && w.lastFace !== f){
        w.lastFace = f;
        d.art.setAttribute('transform', 'scale(' + r2((sp.scale || 1) * f) + ',' + r2(sp.scale || 1) + ')');
      }
    }

    function tick(now){
      raf = null;
      var dt = lastT ? Math.min(0.06, (now - lastT) / 1000) : 0;
      lastT = now;
      var layer = document.getElementById('chLayer');
      if (layer){
        if (layer !== boundLayer){
          boundLayer = layer;
          bind(layer);
        }
        if (!reduce){
          for (var i = 0; i < specs.length; i++){
            var sp = specs[i], w = states[sp.key];
            if (w) stepChar(w, sp, dt);
          }
        }
        for (var j = 0; j < specs.length; j++){
          var sp2 = specs[j], w2 = states[sp2.key];
          if (w2) paint(w2, sp2);
        }
      }
      ensure();
    }

    function ensure(){
      if (raf != null) return;
      if (typeof requestAnimationFrame !== 'function') return;
      raf = requestAnimationFrame(tick);
    }

    function info(){
      var out = [];
      for (var i = 0; i < specs.length; i++){
        var sp = specs[i], w = states[sp.key];
        if (!w) continue;
        out.push({ key: sp.key, state: w.state, mode: w.mode,
          room: ((w.mode === 'visit' || w.mode === 'out') && w.visit ? w.visit.room : sp.room),
          home: sp.room, visit: w.visit ? w.visit.room : (sp.visits ? sp.visits.map(function(v){ return v.room; }).join(',') : ''),
          x: r2(w.x), y: r2(w.y), face: w.face, moving: !!w.moving });
      }
      return out;
    }

    return { setSpecs: setSpecs, ensure: ensure, info: info };
  })();

  /* ── 👑 임원진 회의방 (4층 대회의실) ────────────────── */
  /* 임원용 가죽 의자 — 금테 등받이 */
  function execChair(x, y, k){
    k = k || 1;
    var w = 17 * k, h = 17 * k;
    var s = shadow(x, y, w * 0.52, 1.7 * k);
    s += R(x - w * 0.40, y - 4.6 * k, 1.6 * k, 4.6 * k, 'var(--gold-d)', 0.4);
    s += R(x + w * 0.40 - 1.6 * k, y - 4.6 * k, 1.6 * k, 4.6 * k, 'var(--gold-d)', 0.4);
    s += RS(x - w / 2, y - h, w, h * 0.84, 'var(--exec-seat)', 'var(--gold)', 0.75 * k, 3.8 * k);
    s += R(x - w / 2 + 2 * k, y - h + 2.2 * k, w - 4 * k, h * 0.17, 'rgba(255,255,255,.24)', 2 * k);
    s += RS(x - w / 2 + 1.5 * k, y - h * 0.44, w - 3 * k, h * 0.16, 'var(--exec-seat2)', 'rgba(180,140,80,.45)', 0.4 * k, 1.4 * k);
    return s;
  }

  /* 금테 액자 — 남색 벽 위의 임원 초상 · 위촉장 */
  function execFrame(x, y, w, h){
    return RS(x, y, w, h, 'var(--gold-d)', 'var(--gold)', 0.7, 1.4) +
      RS(x + 1.8, y + 1.8, w - 3.6, h - 3.6, 'var(--exec-table)', 'none', 0, 0.9) +
      RS(x + 3.4, y + 3.4, w - 6.8, h - 6.8, 'none', 'rgba(255,240,205,.20)', 0.4, 0.6);
  }

  function execRoomContent(w, H){
    var wallH = 60, s = '';

    /* 월넛 바닥 + 남색 벽 + 금장 몰딩 */
    s += R(0, 0, w, H, 'var(--fl-exec)', 9);
    s += RS(0, 0, w, wallH, 'var(--wall-exec)', 'none', 0, 0);
    for (var px = 2; px < w; px += 26) s += R(px, 0, 0.8, wallH - 3.4, 'rgba(255,255,255,.045)', 0);
    s += R(0, wallH - 4.8, w, 1.5, 'var(--gold)', 0);
    s += R(0, wallH - 3.3, w, 3.3, 'rgba(0,0,0,.30)', 0);

    /* 금장 명패 */
    s += RS(4, 2.4, 122, 18, 'var(--exec-plate)', 'var(--gold)', 1.1, 4);
    s += RS(6.4, 4.6, 117.2, 13.6, 'none', 'rgba(226,190,120,.40)', 0.45, 2.8);
    s += T(65, 13.6, 9.8, 'var(--butter)', '👑 임원진 회의방', 'rm-plate-t');
    s += T(65, 18.8, 3.1, 'rgba(226,190,120,.9)', 'EXECUTIVE BOARDROOM', 'rm-plate-en');

    /* 왼쪽 벽 — 임원 초상 · 위촉장 */
    s += execFrame(16, 23, 40, 20);
    s += C(36, 30.4, 4.2, 'rgba(255,232,190,.32)');
    s += R(24, 37.4, 24, 1.2, 'rgba(255,232,190,.28)', 0.4);
    s += execFrame(64, 23, 26, 20);
    s += R(68, 28.6, 18, 1.1, 'rgba(255,232,190,.30)', 0.4);
    s += R(68, 32, 14, 1, 'rgba(255,232,190,.22)', 0.4);
    s += R(68, 35.4, 16, 1, 'rgba(255,232,190,.22)', 0.4);

    /* 중앙 대창 — 노을 진 스카이라인 */
    var wx = 130, wy = 5, ww = 102, wh = 34;
    s += RS(wx, wy, ww, wh, 'var(--exec-sky)', 'var(--gold)', 1.1, 1.6);
    var towers = [[3, 15, 7], [12, 22, 6], [20, 12, 9], [31, 27, 7], [40, 19, 8],
                  [50, 29, 6], [58, 14, 10], [70, 24, 7], [79, 21, 8], [89, 11, 10]];
    for (var ti = 0; ti < towers.length; ti++){
      var t = towers[ti];
      s += R(wx + t[0], wy + wh - t[1], t[2], t[1], 'rgba(22,30,46,.45)', 0.3);
      for (var li = 0; li < 3; li++){
        s += R(wx + t[0] + 1.2, wy + wh - t[1] + 2.6 + li * 3.6, Math.max(1, t[2] - 3), 0.9, 'rgba(255,226,150,.45)', 0.2);
      }
    }
    s += R(wx + ww / 3, wy, 0.9, wh, 'var(--gold)', 0);
    s += R(wx + ww * 2 / 3, wy, 0.9, wh, 'var(--gold)', 0);
    s += R(wx + 1.5, wy + wh / 2, ww - 3, 0.8, 'var(--gold)', 0);
    s += R(wx - 3, wy + wh, ww + 6, 2.2, 'var(--gold-d)', 1);
    s += R(wx - 3, wy + wh + 2.2, ww + 6, 1.2, 'rgba(0,0,0,.28)', 0);

    /* 오른쪽 벽 — 금장 크레스트 · 액자 */
    s += execFrame(246, 13, 30, 27);
    s += '<path d="M252 30.6 l9 -3.4 l9 3.4 l-1.6 -8.2 l-7.4 -2.6 l-7.4 2.6 z" fill="var(--gold)"/>';
    s += C(261, 34, 2.2, 'rgba(255,232,190,.55)');
    s += execFrame(284, 19, 22, 17);
    s += R(288, 25, 14, 1.1, 'rgba(255,232,190,.30)', 0.4);
    s += R(288, 28.4, 10, 1, 'rgba(255,232,190,.22)', 0.4);

    /* 바닥 나뭇결 */
    for (var fy = wallH + 6; fy < H; fy += 8.5) s += R(3, fy, w - 6, 0.5, 'rgba(255,255,255,.05)', 0);

    /* 짙은 버건디 카펫 + 금테 */
    s += RS(38, 62, w - 76, H - 68, 'var(--exec-rug)', 'rgba(226,190,120,.55)', 0.9, 8);
    s += RS(43.5, 67.2, w - 87, H - 78, 'none', 'rgba(226,190,120,.40)', 0.45, 6);
    s += E(w / 2, (62 + H - 6) / 2 + 4, 34, 11, 'rgba(226,190,120,.07)');

    /* 대회의 테이블 */
    var ty = H - 24;
    s += shadow(w / 2, ty + 18.2, 58, 4.4);
    s += R(w / 2 - 29, ty + 1.6, 6, 15, 'var(--gold-d)', 1.4);
    s += R(w / 2 + 23, ty + 1.6, 6, 15, 'var(--gold-d)', 1.4);
    s += E(w / 2, ty, 84, 14, 'var(--exec-table)');
    s += '<ellipse cx="' + n(w / 2) + '" cy="' + n(ty) + '" rx="84" ry="14" fill="none" stroke="var(--gold)" stroke-width="1.4"/>';
    s += E(w / 2, ty - 2.6, 74, 9.4, 'rgba(226,190,120,.12)');

    /* 테이블 위 — 회의 서류 · 금 명패 · 잔 */
    s += RS(116, ty - 9.5, 24, 10, 'var(--card)', 'rgba(190,160,110,.65)', 0.45, 1);
    s += R(119, ty - 7, 18, 0.9, 'rgba(120,90,50,.35)', 0.3);
    s += R(119, ty - 4.8, 13, 0.9, 'rgba(120,90,50,.25)', 0.3);
    s += RS(144.6, ty - 6, 20.8, 5.8, 'var(--gold-d)', 'var(--gold)', 0.45, 1);
    s += R(148.4, ty - 4.1, 13, 0.9, 'rgba(255,245,215,.65)', 0.3);
    s += P.cup(106, ty - 2.4) + P.cup(172, ty - 2.4) + P.cup(184, ty - 3.4);

    /* 임원 의자 3개 — 테이블 앞쪽 */
    s += execChair(88, H - 6, 1.14) + execChair(w / 2, H - 3, 1.22) + execChair(w - 88, H - 6, 1.14);

    /* 좌우 금장 스탠드 조명 */
    s += P.lamp(20, H - 6) + P.lamp(w - 20, H - 6);

    return s;
  }

  /* ── 업무상황실 사인·미디어월 ─────────────────────────────── */
  /* 미디어월 — 금장 프레임에 3열 2행 스크린. 작은 막대·꺾은선 그래프 */
  function opsMediaWall(x, y, w, h){
    var s = '';
    s += RS(x - 1.3, y - 1.3, w + 2.6, h + 2.6, 'var(--exec-plate)', 'var(--gold)', 0.9, 1.8);
    s += R(x, y, w, h, 'var(--ops-screen)', 1.1);
    var cols = 3, rows = 2, pad = 1.3, gap = 1.7;
    var sw = (w - pad * 2 - gap * (cols - 1)) / cols;
    var sh = (h - pad * 2 - gap * (rows - 1)) / rows;
    var pal = ['var(--mint)', 'var(--butter)', 'var(--ck-red)', 'var(--sky)', 'var(--butter)', 'var(--mint)'];
    for (var i = 0; i < cols * rows; i++){
      var r0 = Math.floor(i / cols), c0 = i % cols;
      var sx = x + pad + c0 * (sw + gap), sy = y + pad + r0 * (sh + gap);
      var base = sy + sh - 1.1;
      s += R(sx, sy, sw, sh, 'rgba(12,22,38,.94)', 0.5);
      if (i % 2 === 0){
        for (var bi = 0; bi < 4; bi++){
          var bx = sx + 1.2 + bi * ((sw - 2.4) / 4);
          var bh = sh * (0.28 + ((i + bi) % 3) * 0.19);
          s += R(bx, base - bh, (sw - 2.4) / 4 - 1.1, bh, pal[i % pal.length], 0.3);
        }
      } else {
        var pth = '';
        for (var pj = 0; pj < 4; pj++){
          var px = sx + 1.2 + pj * ((sw - 2.4) / 3);
          var py = base - sh * (0.22 + ((i + pj * 2) % 4) * 0.17);
          pth += (pj ? 'L' : 'M') + n(px) + ' ' + n(py);
        }
        s += '<path d="' + pth + '" fill="none" stroke="' + pal[i % pal.length] + '" stroke-width="0.75" stroke-linejoin="round"/>';
        s += R(sx + 1.2, sy + 1, sw * 0.42, 0.8, 'rgba(216,220,227,.5)', 0.3);
      }
    }
    return s;
  }
  /* 공식 C★K 사인 판 — 금장 테두리 다크 플레이트 */
  function opsEmblem(x, y, w, h){
    var s = '';
    s += RS(x, y, w, h, 'var(--exec-plate)', 'var(--gold)', 0.7, 1.4);
    s += ckMark(x + h * 0.92, y + h / 2, h * 0.66);
    s += R(x + h * 1.72, y + h * 0.36, w - h * 1.72 - 2.4, 0.55, 'rgba(216,220,227,.45)', 0.2);
    s += R(x + h * 1.72, y + h * 0.58, w - h * 1.72 - 7, 0.55, 'rgba(216,220,227,.26)', 0.2);
    return s;
  }

  /* ── 방 내용 ─────────────────────────────────────────── */
  function roomContent(r, staff, extras){
    var w = r.wu * CELL + (r.wu - 1) * GAP;
    var H = r.h || ROWH;
    var wallH = 60;
    var s = '';

    /* 👑 임원진 회의방은 대회의실 전용 그림으로 통째로 그린다 */
    if (r.id === 'execroom') return execRoomContent(w, H);

    /* 벽지 + 바닥 */
    s += R(0, 0, w, H, r.floor, 9);
    s += RS(0, 0, w, wallH, r.wall, 'none', 0, 0);
    s += R(0, wallH - 7.5, w, 4.4, 'rgba(255,255,255,.30)', 0);
    s += R(0, wallH - 3.1, w, 3.1, 'rgba(120,92,54,.10)', 0);
    s += R(0, wallH - 0.9, w, 0.9, 'rgba(150,120,80,.22)', 0);
    s += R(0, wallH + 0.4, w, 3.4, 'rgba(120,92,54,.055)', 0);
    s += R(0, wallH + 3.8, w, 3.2, 'rgba(120,92,54,.032)', 0);
    /* 바닥 나뭇결 */
    for (var fy = wallH + 9; fy < H; fy += 10){
      s += R(4, fy, w - 8, 0.5, 'rgba(140,105,60,.10)', 0);
    }

    /* ── 방별 소품 ── */
    if (r.id === 'ceo'){
      s += P.window(w - 40, 8, 32, 26);
      s += P.board(9, 22, 26, 17);
      s += P.wallshelf(9, 45, 26);
      s += P.plant(w - 12, 114, 1);
      s += P.rug(50, 96, 78, 30, 'rgba(247,198,165,.62)');
      s += P.cabinet(w - 22, 63, 14, 16);
      s += P.desk(22, 106, 56, 19);
      s += P.monitor(60, 87, 15);
      s += P.cup(24, 87) + P.books(24, 91);
      /* 책상 위 달력 아이콘(.cal-hit)은 build() 가 방 위에 따로 그린다 */
    } else if (r.id === 'meeting'){
      /* 🏆 전 직원 성과실 — 금장 성적표 판 · 트로피 진열대 · 둘러앉는 테이블 */
      s += P.window(34, 8, 34, 22);
      s += P.scoreboard(74, 9, 20, 14);
      s += P.clock(16, 20);
      s += P.plant(w - 10, 114, 0.85);
      s += P.plant(9, 116, 0.7);
      s += P.pedestal(20, 74, 0.95);
      s += P.trophy(20, 62, 0.95);
      s += P.rug(50, 100, 74, 26, 'rgba(217,164,65,.26)');
      s += P.chair(24, 112) + P.chair(50, 114) + P.chair(76, 112);
      s += P.table(50, 104, 19);
      s += P.cup(40, 98) + P.cup(60, 98);
      s += P.trophy(50, 98, 0.62);
      s += R(44, 102, 12, 3.4, 'var(--cream)', 0.7);
      s += nameplate(50, 42, '🏆 전 직원 성과실', 'var(--gold-d)', 1.0);
    } else if (r.id === 'chiking'){
      s += P.window(58, 8, 32, 24);
      s += P.sticky(12, 26, 'var(--rose)') + P.sticky(20, 30, 'var(--butter)') + P.sticky(28, 25, 'var(--mint)');
      s += P.board(10, 38, 24, 15, 'var(--cream)');
      s += P.plant(w - 11, 114, 0.9);
      s += P.rug(50, 99, 66, 24, 'rgba(245,195,203,.42)');
      s += P.desk(20, 106, 56, 19);
      s += P.laptop(30, 87, 16);
      s += P.cup(24, 87);
    } else if (r.id === 'chibujang'){
      s += P.frame(8, 40, 18, 14, 'var(--sky)');
      s += P.wallshelf(32, 26, 22);
      s += P.clock(66, 16);
      s += P.plant(w - 10, 114, 0.9);
      s += P.rug(48, 99, 64, 24, 'rgba(190,217,238,.42)');
      s += P.desk(16, 106, 56, 19);
      s += P.monitor(26, 87, 17);
      s += P.cup(70, 87);
      s += P.camera(78, 112);
      s += P.ringlight(8, 114);
    } else if (r.id === 'ops'){
      /* 업무상황실 — 다크 네이비 월 + 금장 미디어월 + 공식 C★K 사인 */
      var mx;
      for (mx = 4; mx < w - 2; mx += 12){
        s += R(mx, 2, 0.45, 54, 'rgba(226,190,120,.09)', 0);     /* 월 패널 이음새 */
      }
      s += opsMediaWall(5, 21, 90, 24);
      s += opsEmblem(5, 47.6, 33, 9.6);
      /* 금장 시계 */
      s += C(89, 50, 5, '#16233A') +
           '<circle cx="89" cy="50" r="5" fill="none" stroke="var(--gold)" stroke-width="0.9"/>' +
           '<line x1="89" y1="50" x2="89" y2="46.9" stroke="var(--ck-silver)" stroke-width="0.8" stroke-linecap="round"/>' +
           '<line x1="89" y1="50" x2="91.2" y2="50.8" stroke="var(--ck-silver)" stroke-width="0.8" stroke-linecap="round"/>';
      s += P.plant(w - 11, 114, 0.9);
      /* 치어리더 비서 — 공식 레드 유니폼 + 실버 폼폼 (책상이 무릎을 가린다) */
      s += cheerSecretary(16, 104, 1.02, { hair: '#5A3A22', uni: 'var(--ck-red)', pom: 'var(--ck-silver)', bd: -0.5 });
      s += P.desk(12, 106, 40, 16);
      s += P.printer(66, 106);
      s += P.books(38, 89) + P.cup(46, 89);
      s += P.rug(50, 102, 76, 24, 'rgba(214,31,44,.10)');
      s += P.cabinet(66, 64, 12, 15);
      s += P.boxes(76, 114);
    } else if (r.id === 'studio'){
      s += P.frame(8, 24, 16, 12, 'var(--rose)');
      s += P.wallshelf(28, 44, 20);
      s += P.lights(74, 8, 22);
      s += P.plant(w - 10, 114, 0.85);
      s += P.camera(28, 112);
      s += P.ringlight(46, 112);
      s += P.rug(58, 100, 60, 22, 'rgba(245,195,203,.35)');
      /* 콘텐츠 스튜디오 — 치어리더 비서가 책상 뒤에 앉아 대기 (책상이 무릎을 가린다) */
      s += cheerSecretary(80, 104, 1.0, { hair: '#4A2E1C', uni: 'var(--lilac)', pom: 'var(--rose)', bd: -1.6 });
      s += P.desk(56, 106, 34, 17);
      s += P.monitor(57, 88, 12);
    } else if (r.id === 'staff'){
      /* ⑦ AI팀 실무실 — 4명의 책상 (치비서 차장 · 치프로 과장 · 치과장 과장 · 치록이 신입) */
      s += P.window(140, 8, 44, 24);
      s += P.board(196, 11, 24, 16, 'var(--cream)');
      s += P.clock(292, 18);
      s += P.plant(8, 116, 0.95);
      s += P.plant(w - 6, 116, 0.85);
      s += P.cabinet(300, 70, 10, 14);
      var team = [
        { cx: 43, name: '치비서 차장', c: 'var(--ok)' },
        { cx: 117, name: '치프로 과장', c: '#C9652E' },
        { cx: 191, name: '치과장 과장', c: '#7C5CC4' },
        { cx: 265, name: '치록이 신입', c: '#4141B0' }
      ];
      for (var ti = 0; ti < team.length; ti++){
        var tm = team[ti];
        s += P.rug(tm.cx, 100, 64, 24, 'rgba(217,164,65,.13)');
        s += P.desk(tm.cx - 30, 106, 60, 18);
        s += P.monitor(tm.cx - 9, 88, 18);
        s += P.cup(tm.cx + 20, 88);
        s += P.chair(tm.cx, 116, 'var(--slate)');
      }
    } else if (r.id === 'music'){
      /* 🎧 지하 1층 음악 스튜디오 — 어두운 녹음실 (방음판·콘솔·마이크·스피커) */
      var fp, fq;
      for (fp = 0; fp < 4; fp++){
        for (fq = 0; fq < 2; fq++){
          s += RS(9 + fp * 8.4, 25.5 + fq * 8.4, 7.2, 7.2, 'var(--foam)', 'rgba(255,255,255,.07)', 0.3, 1);
          s += RS(112 + fp * 8.4, 25.5 + fq * 8.4, 7.2, 7.2, 'var(--foam)', 'rgba(255,255,255,.07)', 0.3, 1);
        }
      }
      /* ON AIR 사인 — 명패 아래(왼쪽 폼패널과 오른쪽 폼패널 사이) */
      s += RS(56, 21.4, 34, 10, '#2B1214', 'rgba(226,90,90,.55)', 0.6, 2.4);
      s += C(61.6, 26.4, 1.4, 'var(--rec)');
      s += T(78, 28.8, 4.8, '#FFC9C9', 'ON AIR', 'mu-onair');
      /* 모니터 스피커 2대 */
      s += RS(30, 45, 12, 11.6, 'var(--slate)', 'var(--slate-a)', 0.6, 1.4) +
           C(36, 48.2, 2.4, 'var(--slate-a)') + C(36, 53, 1.5, 'var(--slate-a)');
      s += RS(111, 45, 12, 11.6, 'var(--slate)', 'var(--slate-a)', 0.6, 1.4) +
           C(117, 48.2, 2.4, 'var(--slate-a)') + C(117, 53, 1.5, 'var(--slate-a)');
      /* 콘솔 · 러그 */
      s += E(76, 98, 40, 11, 'rgba(255,226,150,.09)');
      s += P.rug(76, 101, 74, 22, 'rgba(217,164,65,.10)');
      s += P.desk(20, 110, 112, 19);
      /* 믹싱 콘솔 — 페이더·노브 */
      s += RS(30, 92.4, 46, 12.4, 'var(--slate)', 'var(--slate-a)', 0.6, 1.4);
      for (fp = 0; fp < 6; fp++){
        s += C(34.4 + fp * 6.4, 96.2, 1.5, 'var(--gold)');
        s += R(33.2 + fp * 6.4, 99.6, 2.4, 3.4, 'var(--slate-a)', 0.4);
      }
      s += P.laptop(82, 100, 16);
      s += P.cup(24, 92);
      /* 마이크 (붐 스탠드) */
      s += '<line x1="132" y1="106" x2="132" y2="86" stroke="var(--slate-a)" stroke-width="1"/>' +
           '<line x1="132" y1="86" x2="126" y2="82" stroke="var(--slate-a)" stroke-width="1"/>';
      s += RS(122.6, 78, 6.8, 5.4, 'var(--slate)', 'var(--slate-a)', 0.5, 2.4);
      s += R(124.4, 78.6, 3.2, 1.2, 'rgba(255,255,255,.25)', 0.4);
      /* 헤드폰 */
      s += '<path d="M40 78 a6 6 0 0 1 12 0" fill="none" stroke="var(--gold-d)" stroke-width="1.3"/>' +
           R(38.6, 77.4, 2.8, 5, 'var(--gold-d)', 1.2) + R(50.6, 77.4, 2.8, 5, 'var(--gold-d)', 1.2);
      s += P.plant(w - 9, 116, 0.7);
    } else if (r.id === 'finance'){
      /* 💸 지하 1층 정산·수익실 — 금고·차트·계산대·화폐 느낌의 재무실 */
      /* 금고 문 */
      s += C(27, 36, 15.4, 'var(--vault)') +
           '<circle cx="27" cy="36" r="15.4" fill="none" stroke="var(--gold)" stroke-width="1.1"/>' +
           '<circle cx="27" cy="36" r="11.4" fill="none" stroke="rgba(226,190,120,.45)" stroke-width="0.5"/>' +
           C(27, 36, 3.4, 'var(--gold)') + C(27, 36, 1.4, 'var(--vault)');
      for (var sp = 0; sp < 4; sp++){
        var ang = sp * Math.PI / 2 + 0.4;
        s += R(26.4 + Math.cos(ang) * 7.4, 35.4 + Math.sin(ang) * 7.4, 1.2, 1.2, 'var(--gold)', 0.6);
      }
      /* 금고 서랍 (벽면 3×3) */
      s += RS(52, 22, 30, 24, 'var(--vault)', 'rgba(226,190,120,.45)', 0.5, 1.6);
      for (var bx = 0; bx < 3; bx++){
        for (var by = 0; by < 3; by++){
          s += RS(53.6 + bx * 9.6, 23.6 + by * 7.6, 8, 6, 'var(--vault-deep)', 'rgba(226,190,120,.22)', 0.3, 0.8);
          s += R(56.4 + bx * 9.6, 26 + by * 7.6, 2.4, 0.8, 'var(--gold-d)', 0.4);
        }
      }
      /* 금장 막대 차트 */
      s += P.frame(92, 14, 50, 32, 'var(--fl-fin)');
      var bars = [11, 17, 9, 22, 15, 26];
      for (var bi = 0; bi < bars.length; bi++){
        s += R(96 + bi * 7.6, 42 - bars[bi], 5.2, bars[bi], bi === 5 ? 'var(--gold)' : 'rgba(217,164,65,.55)', 0.6);
      }
      s += R(95, 42.4, 44, 0.8, 'rgba(226,190,120,.65)', 0.3);
      /* 계산대 · 장부 · 동전 */
      s += E(74, 98, 40, 11, 'rgba(255,226,150,.09)');
      s += P.rug(74, 101, 76, 22, 'rgba(217,164,65,.10)');
      s += P.desk(22, 110, 108, 19);
      s += RS(30, 93, 26, 11.4, 'var(--slate)', 'var(--slate-a)', 0.5, 1.2);
      s += R(32, 94.6, 22, 3.4, 'var(--screen)', 0.6);
      for (var cb = 0; cb < 6; cb++) s += R(32 + cb * 3.6, 99.2, 2.6, 1.8, 'var(--slate-a)', 0.3);
      for (var cb2 = 0; cb2 < 6; cb2++) s += R(32 + cb2 * 3.6, 101.6, 2.6, 1.8, 'var(--slate-a)', 0.3);
      s += RS(72, 96, 30, 13, 'var(--card)', 'rgba(190,160,110,.65)', 0.5, 1);
      s += R(75, 98.6, 24, 0.9, 'rgba(120,90,50,.30)', 0.3) + R(75, 101.4, 18, 0.9, 'rgba(120,90,50,.22)', 0.3) +
           R(75, 104.2, 21, 0.9, 'rgba(120,90,50,.22)', 0.3);
      for (var cn = 0; cn < 4; cn++){
        s += E(112, 100.4 - cn * 2.2, 5.2, 1.9, 'var(--gold)');
      }
      s += C(120, 87.6, 3.4, 'var(--gold)') + C(120, 87.6, 1.6, 'var(--gold-d)');
      s += P.plant(w - 9, 116, 0.7);
    }

    /* 이름표 (벽면 사인) — 방 폭에 맞춰 글자 크기를 줄인다 */
    var fs = 10.4;
    var need = r.short.length * fs + 15;
    if (need > w - 8) fs = Math.max(6.6, (w - 8 - 15) / r.short.length);
    var lw = Math.max(r.short.length * fs + 15, 40);
    s += RS(5, 3, lw, 16.4, 'var(--card)', 'rgba(178,124,34,.8)', 1, 8.4);
    s += RS(5.8, 3.8, lw - 1.6, 14.8, 'none', 'rgba(255,255,255,.55)', 0.5, 7.6);
    s += T(5 + lw / 2, 3 + 16.4 * 0.72, fs, 'var(--ink)', r.short, 'rm-name');
    return s;
  }

  /* 대표님실 책상 위 달력 아이콘 — 누르면 대표님 일정 전체화면 */
  function scheduleCalSvg(){
    var s = '<g class="cal-hit" data-schedule-hit="1" role="button" tabindex="0" aria-label="대표님 일정 전체화면으로 크게 보기">';
    s += '<rect x="30" y="76" width="30" height="32" rx="6" fill="rgba(255,255,255,.01)"/>';
    s += '<g class="cal-body">';
    s += '<rect x="34.5" y="81" width="21" height="18.5" rx="2.6" fill="var(--card)" stroke="var(--gold-d)" stroke-width="0.9"/>';
    s += '<path d="M34.5 84.6 v-0.8 a2.6 2.6 0 0 1 2.6 -2.6 h15.8 a2.6 2.6 0 0 1 2.6 2.6 v0.8 z" fill="var(--rose)"/>';
    s += '<line x1="39.5" y1="79.4" x2="39.5" y2="83" stroke="var(--wood-b)" stroke-width="1.4" stroke-linecap="round"/>';
    s += '<line x1="50.5" y1="79.4" x2="50.5" y2="83" stroke="var(--wood-b)" stroke-width="1.4" stroke-linecap="round"/>';
    s += T(45, 94.6, 8.2, 'var(--ink)', '17', 'cal-num');
    s += C(39.6, 88.4, 0.7, 'var(--ink3)') + C(45, 88.4, 0.7, 'var(--ink3)') + C(50.4, 88.4, 0.7, 'var(--ink3)');
    s += '</g>';
    s += '<rect x="36" y="100.2" width="18" height="6.2" rx="3.1" fill="var(--gold)"/>';
    s += '<text x="45" y="104.7" font-size="4.6" fill="#fff" text-anchor="middle" font-weight="700" class="cal-lab">일정</text>';
    s += '</g>';
    return s;
  }

  function staffOf(list, id){
    for (var i = 0; i < (list || []).length; i++){ if (list[i].id === id) return list[i]; }
    return null;
  }

  /* ── 전체 그리기 ─────────────────────────────────────── */
  function layout(){
    var out = [];
    for (var i = 0; i < ROOMS.length; i++){
      var r = ROOMS[i];
      out.push({
        id: r.id, no: r.no, name: r.name, short: r.short, en: r.en, deco: !!r.deco,
        x: roomX(r), y: ROW_Y[r.row],
        w: roomW(r), h: r.h || ROWH, spec: r
      });
    }
    return out;
  }

  /* ── 공식 C★K 심볼 — 레드 C + 별 + K (실버 외곽선) ───────────
     h 는 심볼 높이(도면 단위). 지붕 간판·상황실 사인·미디어월 배지가
     모두 이 한 함수로 같은 모양을 쓴다 (레드 #D61F2C · 실버 #D8DCE3). */
  var CK_RED = '#D61F2C', CK_SILVER = '#D8DCE3';
  function ckMark(cx, cy, h, red, silver){
    var r = h / 2.44, w = r * 0.44, ro = r + w / 2, ri = r - w / 2;
    var t = Math.max(0.28, r * 0.055);                 /* 실버 외곽선 두께 */
    red = red || CK_RED; silver = silver || CK_SILVER;
    var g = 24 * Math.PI / 180, b = 9 * Math.PI / 180;  /* C 입구 반각 · 끝면 베벨 */
    function pt(rad, ang){ return n(cx + rad * Math.cos(ang)) + ' ' + n(cy + rad * Math.sin(ang)); }
    var s = '', tail = 2 * Math.PI - g, i, a, rr, k;
    /* C — 오른쪽이 열린 도넛 조각 */
    s += '<path d="M' + pt(ro, g) + 'A' + n(ro) + ' ' + n(ro) + ' 0 1 1 ' + pt(ro, tail) +
         'L' + pt(ri, tail - b) + 'A' + n(ri) + ' ' + n(ri) + ' 0 1 0 ' + pt(ri, g + b) + 'Z"' +
         ' fill="' + red + '" stroke="' + silver + '" stroke-width="' + n(t) + '" stroke-linejoin="round"/>';
    /* 가운데 별 */
    var Rs = r * 0.54, rs = Rs * 0.42, sp = '';
    for (i = 0; i < 10; i++){
      a = (-90 + i * 36) * Math.PI / 180;
      rr = (i % 2 === 0) ? Rs : rs;
      sp += (i ? 'L' : 'M') + n(cx + rr * Math.cos(a)) + ' ' + n(cy + rr * Math.sin(a));
    }
    s += '<path d="' + sp + 'Z" fill="' + red + '"/>';
    /* K — C 입구로 파고드는 두 획 (C보다 조금 두껍다) */
    var kw = w * 1.15, vx = cx + ro * 0.88, ex = cx + ro * 1.88, ey = ro * 0.86;
    var armY = [cy - ey, cy + ey];
    for (k = 0; k < 2; k++){
      s += '<line x1="' + n(vx) + '" y1="' + n(cy) + '" x2="' + n(ex) + '" y2="' + n(armY[k]) +
           '" stroke="' + silver + '" stroke-width="' + n(kw + 2 * t) + '" stroke-linecap="butt"/>';
    }
    for (k = 0; k < 2; k++){
      s += '<line x1="' + n(vx) + '" y1="' + n(cy) + '" x2="' + n(ex) + '" y2="' + n(armY[k]) +
           '" stroke="' + red + '" stroke-width="' + n(kw) + '" stroke-linecap="butt"/>';
    }
    return s;
  }

  /* ── 사옥 루프탑 — 금장 마루 + 유리 옥탑 + 대형 백라이트 간판 ────
     1층(대표님실·부대표 치킹이실·치부장 본부장실) 바로 위에 얹는다.
     좌표는 도면과 같은 사용자 좌표계(음수 y)라 캐릭터 좌표와 어긋나지 않고,
     y<0 구역만 쓰므로 1층 방 이름표(y 3~19)를 가리지 않는다. */
  function roofSvg(){
    var mid = PLAN_W / 2;                    /* 156 */
    var L = -18, Rr = PLAN_W + 18;           /* 간판이 건물보다 양옆으로 내민다 */
    var sTop = -92, sBot = -44;              /* 대형 간판 */
    var sW = Rr - L, faceTop = sTop + 4.4, faceBot = sBot - 4.4;
    var s = '';

    /* ① 처마 밑 그림자 */
    s += R(-10, -3.4, PLAN_W + 20, 5.8, 'rgba(52,38,20,.16)', 2.9);

    /* ② 간판 백라이트 — 뒤로 번지는 금빛 기운 */
    s += R(L - 8, sTop - 8, sW + 16, sBot - sTop + 14, 'rgba(255,206,110,.07)', 10);
    s += R(L - 3.6, sTop - 3.6, sW + 7.2, sBot - sTop + 7.2, 'rgba(255,216,136,.11)', 7);

    /* ③ 간판 지지 기둥 — 마루에서 간판까지 */
    var posts = [L + 11, L + 76, Rr - 80, Rr - 11], pi;
    for (pi = 0; pi < posts.length; pi++){
      s += R(posts[pi] - 1.6, sBot, 3.2, 34, 'var(--gold-d)', 0.9);
      s += R(posts[pi] - 1.6, sBot, 1.1, 34, 'rgba(255,236,190,.45)', 0.5);
    }

    /* ④ 유리 옥탑(기계실) — 금장 세로살 · 유리 반사 */
    s += RS(44, -40, 224, 30, '#16233A', 'var(--gold-d)', 0.9, 2);
    s += R(45, -39, 222, 28, 'rgba(148,188,220,.10)', 1.6);
    for (var gx = 62; gx <= 250; gx += 18.8){
      s += R(gx, -38.8, 0.7, 27.6, 'rgba(226,190,120,.32)', 0.3);
    }
    s += '<path d="M48 -14L96 -38.4H124L76 -14Z" fill="rgba(255,255,255,.06)"/>';
    s += R(44, -40, 224, 1.7, 'var(--gold)', 0.7);

    /* ⑤ 루프탑 마루 — 금장 테두리 + 업라이트 */
    s += RS(-12, -11.6, PLAN_W + 24, 9.6, 'var(--exec-plate)', 'var(--gold-d)', 0.9, 2.2);
    s += R(-12, -11.6, PLAN_W + 24, 2.5, 'var(--gold)', 1.3);
    s += R(-12, -11.6, PLAN_W + 24, 0.9, 'rgba(255,240,200,.5)', 0.5);
    for (var ux = 26; ux <= PLAN_W - 22; ux += 43){
      s += C(ux, -9.3, 1.4, 'rgba(255,222,150,.7)');
    }

    /* ⑥ 대형 간판 — 금장 프레임 + 다크 네이비 면 */
    s += RS(L, sTop, sW, sBot - sTop, 'var(--exec-plate)', 'var(--gold)', 1.7, 4.4);
    s += R(L + 4, faceTop, sW - 8, faceBot - faceTop, '#111B2E', 2.4);
    s += R(L + 4, faceTop, sW - 8, 13, 'rgba(255,255,255,.045)', 2.4);
    s += '<rect x="' + n(L + 5) + '" y="' + n(faceTop + 1) + '" width="' + n(sW - 10) + '" height="' + n(faceBot - faceTop - 2) +
         '" rx="2" fill="none" stroke="rgba(226,190,120,.40)" stroke-width="0.5"/>';
    s += C(L + 9.6, (faceTop + faceBot) / 2, 1.5, 'var(--gold)') + C(Rr - 9.6, (faceTop + faceBot) / 2, 1.5, 'var(--gold)');

    /* ⑦ 공식 심볼 + 큰 간판 글씨 */
    s += ckMark(L + 39, (faceTop + faceBot) / 2, 30);
    var tcx = L + 68 + (sW - 68 - 18) / 2;              /* 글자 영역 가운데 */
    var krBaseline = -61.5, krSize = 30;
    s += '<text x="' + n(tcx) + '" y="' + n(krBaseline) + '" text-anchor="middle" font-size="' + krSize + '"' +
         ' font-weight="400" letter-spacing="0.4" font-family="\'Black Han Sans\', \'Do Hyeon\', \'Jua\', Pretendard, sans-serif"' +
         ' fill="rgba(255,214,120,.42)" stroke="rgba(255,214,120,.40)" stroke-width="2.6"' +
         ' class="roof-sign">치어킹코리아</text>';
    s += '<text x="' + n(tcx) + '" y="' + n(krBaseline) + '" text-anchor="middle" font-size="' + krSize + '"' +
         ' font-weight="400" letter-spacing="0.4" font-family="\'Black Han Sans\', \'Do Hyeon\', \'Jua\', Pretendard, sans-serif"' +
         ' fill="#FFEDC6" class="roof-sign">치어킹코리아</text>';
    s += '<text x="' + n(tcx) + '" y="' + n(krBaseline + 9.8) + '" text-anchor="middle" font-size="6.6"' +
         ' font-weight="700" letter-spacing="2.9" font-family="\'Barlow Condensed\', Pretendard, sans-serif"' +
         ' fill="var(--ck-silver,#D8DCE3)" opacity="0.92" class="roof-sub">CHEERKING KOREA</text>';
    s += R(tcx - 42, krBaseline + 10.9, 84, 0.8, 'rgba(214,31,44,.92)', 0.4);

    /* ⑧ 꼭대기 안테나 + 금빛 구 */
    s += '<line x1="' + n(mid) + '" y1="' + n(sTop) + '" x2="' + n(mid) + '" y2="' + n(ROOF_TOP + 4) + '" stroke="var(--gold-d)" stroke-width="1.1"/>';
    s += C(mid, ROOF_TOP + 2.6, 2.1, 'var(--gold)');
    s += C(L + 7, sTop + 1, 1.3, 'var(--gold)') + C(Rr - 7, sTop + 1, 1.3, 'var(--gold)');
    return s;
  }

  /* ── 지하 1층 지표 띠 — 4층 아래에 지하층이 시작된다는 표시 ──
     흙 단면 + 잔디 지표선 + 가운데 '지하 1층' 금장 표지. 도면 좌표계 그대로. */
  function b1GroundSvg(){
    var y = ROW_Y[4] - B1_GAP;                 /* 536 */
    var s = '';
    s += R(-2, y, PLAN_W + 4, B1_GAP, 'var(--soil)', 0);
    for (var i = 0; i < 30; i++){
      var gx = 4 + ((i * 41) % (PLAN_W - 8));
      s += C(gx, y + 4.4 + (i % 3) * 4.2, 1 + (i % 2) * 0.5, 'rgba(255,255,255,.07)');
    }
    s += R(-2, y, PLAN_W + 4, 2.6, 'var(--ground)', 0);   /* 잔디 지표선 */
    s += RS(PLAN_W / 2 - 46, y + 4.4, 92, 11.4, 'var(--exec-plate)', 'rgba(217,164,65,.7)', 0.6, 5.7);
    s += T(PLAN_W / 2, y + 12.3, 6.4, '#F7E8C8', '지하 1층 · B1', 'b1-lab');
    return s;
  }

  function build(staffList, badges, selectedId){
    var placed = layout();
    var extras = [];
    var known = ['chiking', 'chibiseo', 'chibujang', 'chipro', 'chisiljang', 'chirongi'];
    var list = staffList || [];
    var idx = 0;
    for (var i = 0; i < list.length; i++){
      var st = list[i];
      if (known.indexOf(st.id) >= 0) continue;
      if (idx >= EXTRA_SEATS.length) break;
      var seat = EXTRA_SEATS[idx++];
      extras.push({ id: st.id, room: seat.room, x: seat.x, y: seat.y, name: st.name,
                    color: st.color || 'var(--slate)' });
    }
    var chars = buildCharSpecs(staffList, extras);
    var chHtml = '';
    for (var ci = 0; ci < chars.length; ci++) chHtml += chGroupSvg(chars[ci]);

    var s = '';
    /* 건물 바탕 */
    s += RS(-6, -6, PLAN_W + 12, PLAN_H + 12, 'var(--card2)', 'var(--line)', 1, 14);
    s += RS(-2, -2, PLAN_W + 4, PLAN_H + 4, 'var(--paper2)', 'rgba(190,160,110,.25)', 0.8, 11);
    /* 🏠 사옥 지붕 — 1층 위 */
    s += roofSvg();
    /* ⛏ 지하 1층 지표 띠 — 4층 아래 */
    s += b1GroundSvg();

    for (i = 0; i < placed.length; i++){
      var rm = placed[i], sp = rm.spec;
      s += '<g transform="translate(' + n(rm.x) + ',' + n(rm.y) + ')">';
      s += roomContent(sp, staffList, extras);
      if (!rm.deco){
        s += '<rect class="rm-hit" data-room="' + rm.id + '" x="0" y="0" width="' + n(rm.w) + '" height="' + n(rm.h) + '" rx="9"><title>' + esc(rm.no + ' ' + rm.name) + '</title></rect>';
        if (badges && badges[rm.id]){
          var bx = rm.w - 11, by = 11;
          s += C(bx, by, 7.6, 'var(--card)');
          s += C(bx, by, 6.2, 'var(--gold)');
          s += T(bx, by + 2.1, 5.2, '#fff', badges[rm.id] > 99 ? '99+' : String(badges[rm.id]), 'badge-t');
        }
        if (selectedId === rm.id){
          s += '<rect class="rm-sel on" x="0.5" y="0.5" width="' + n(rm.w - 1) + '" height="' + n(rm.h - 1) + '" rx="9"/>';
        }
        if (rm.id === 'ceo') s += scheduleCalSvg();
      }
      s += '</g>';
    }
    /* 캐릭터 레이어 — 방들 위에 그려서 방 사이를 마실 다닐 수 있게.
       pointer-events:none 이라 방 탭(.rm-hit)은 그대로 통한다 */
    s += '<g id="chLayer" pointer-events="none">' + chHtml + '</g>';
    LIFE.setSpecs(chars);
    LIFE.ensure();
    return s;
  }

  /* ── 캐릭터 얼굴 아이콘 ─────────────────────────────── */
  /* 채팅 말풍선·참여자 바에서 색 동그라미 대신 쓰는 작은 얼굴.
     위에서 그린 4인 캐릭터를 같은 좌표계에 그리고 머리 부분만 정사각으로
     잘라 낸다 (원형 틀에 넣으면 그대로 얼굴 아이콘이 된다). */
  var FACES = {
    ceo:      { draw: charCeo,       box: 20 },
    chiking:  { draw: charChiking,   box: 22 },
    chibiseo: { draw: charChibiseo,  box: 22 },
    chibujang:{ draw: charChibujang, box: 24 },
    chipro:   { draw: charChipro,    box: 24 },
    chisiljang:{ draw: charChigwajang, box: 22 },
    chirongi: { draw: charChirongi,  box: 24 }
  };
  /* 얼굴이 화면 가운데 오도록 자르는 정사각 창 (x, y, 크기) */
  var FACE_VIEW = {
    ceo:      [-10, -33, 20],
    chiking:  [-13, -27, 26],
    chibiseo: [-11, -28, 22],
    chibujang:[-12, -26, 24],
    chipro:   [-12, -25, 22],
    chisiljang:[-11, -23, 22],
    chirongi: [-13, -25, 24]
  };
  function faceSvg(id, cls){
    var key = (id === 'me' || id === 'ceo') ? 'ceo' : id;
    if (key === 'ceo'){
      return '<img class="' + (cls || 'face-svg') + '" src="ceo-avatar.jpg" alt="대표님" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block">';
    }
    var f = FACES[key];
    if (!f) return '';
    var v = FACE_VIEW[key];
    return '<svg class="' + (cls || 'face-svg') + '" viewBox="' + v[0] + ' ' + v[1] + ' ' + v[2] + ' ' + v[2] +
      '" aria-hidden="true" focusable="false">' + f.draw(0, 0) + '</svg>';
  }

  window.OFFICE_SCENE = {
    ROOMS: ROOMS, build: build, layout: layout, face: faceSvg,
    PLAN_W: PLAN_W, PLAN_H: PLAN_H, VB: VB,
    lifeInfo: function(){ return LIFE.info(); }
  };
})();
