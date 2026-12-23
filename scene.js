/* CHEER FAMILY AI OFFICE — 아기자기 평면도 (정면 컷어웨이 3열 그리드) */
(function(){
  'use strict';

  /* 2026-12-21 대표님 확정: 2×2 네모 반듯한 4개 방
     0행 [01 대표님실] [02 업무상황실] · 1행 [03 음악 스튜디오] [04 정산·수익실]
     방 크기·라벨·하단 탭을 노안에도 시원하게 키운다 */
  var CELL = 156, GAP = 10, ROWH = 156;
  var COLS = 2, ROWS = 2;
  var ROW_Y = [0, ROWH + GAP];                      /* 0 · 166 */
  var PLAN_W = COLS * CELL + (COLS - 1) * GAP;      /* 322 */
  var PLAN_H = ROWS * ROWH + (ROWS - 1) * GAP;      /* 322 */
  var HOME_PICK = null;
  /* 화면에 보여 줄 좌표창 — 지붕/배너는 도면 위 HTML 배너(.logo-banner)로 올린다 */
  var VB = { x: -22, y: -8, w: PLAN_W + 44, h: PLAN_H + 34 };

  /* ── 방 정의 ─────────────────────────────────────────── */
  var ROOMS = [
    /* 2×2 — 이 네 방만 평면도·하단 탭에 그린다 */
    { id:'ceo', no:'01', name:'대표님실', tab:'대표님실', short:'대표님실', emoji:'🪑', en:'CEO OFFICE',
      col:0, row:0, wu:1, wall:'var(--wall-butter)', floor:'var(--fl-ceo)' },
    { id:'ops', no:'02', name:'업무상황실', tab:'업무상황실', short:'업무상황실', emoji:'📊', en:'OPERATIONS',
      col:1, row:0, wu:1, wall:'var(--wall-ops)', floor:'var(--fl-ops)' },
    { id:'music', no:'03', name:'음악 스튜디오', tab:'음악 스튜디오', short:'음악 스튜디오', emoji:'🎧', en:'MUSIC STUDIO',
      col:0, row:1, wu:1, wall:'var(--wall-music)', floor:'var(--fl-music)' },
    { id:'finance', no:'04', name:'정산·수익실', tab:'정산·수익실', short:'정산·수익실', emoji:'💸', en:'FINANCE & SETTLEMENT',
      col:1, row:1, wu:1, wall:'var(--wall-fin)', floor:'var(--fl-fin)' },

    /* ── 2026-12-21 2×2 개편으로 합친/숨긴 방 ──
       부대표 치킹이실 · 치부장 본부장실 · 👑 임원진 회의방은 치운다(회의 결과 보고는 대표님실로 통합).
       예전 사옥 다이어트로 숨긴 방(성과실·홍보실·실무실)과 함께 hidden:true — 코드·데이터는 보존. */
    { id:'meeting', no:'04', name:'🏆 전 직원 성과실', short:'전 직원 성과실', en:'ALL-STAFF SCOREBOARD',
      col:0, row:0, wu:1, hidden:true, wall:'var(--wall-peach)', floor:'var(--fl-meeting)' },
    { id:'studio', no:'06', name:'📢 홍보·마케팅실', short:'📢 홍보·마케팅실', en:'PR & MARKETING',
      col:1, row:0, wu:1, hidden:true, wall:'var(--wall-lilac)', floor:'var(--fl-studio)' },
    { id:'staff', no:'07', name:'AI팀 실무실', short:'AI팀 실무실', en:'AI TEAM OFFICE',
      col:0, row:1, wu:1, hidden:true, wall:'var(--wall-cream)', floor:'var(--fl-staff)' },
    { id:'chiking', no:'02', name:'부대표 치킹이실', short:'부대표 치킹이', en:'DEPUTY CHIKING',
      col:0, row:0, wu:1, hidden:true, wall:'var(--wall-rose)', floor:'var(--fl-chiking)' },
    { id:'chibujang', no:'03', name:'치부장 본부장실', short:'치부장 본부장', en:'HQ DIRECTOR CHIBUJANG',
      col:1, row:0, wu:1, hidden:true, wall:'var(--wall-sky)', floor:'var(--fl-chibujang)' },
    { id:'execroom', no:'05', name:'👑 임원진 회의방', short:'임원진 회의방', en:'EXECUTIVE BOARDROOM',
      col:0, row:1, wu:1, hidden:true, wall:'var(--wall-exec)', floor:'var(--fl-exec)' }
  ];

  /* 추가 직원이 앉을 자리 (방 안 좌표) — 업무상황실 안에 둔다 */
  var EXTRA_SEATS = [
    { room:'ops', x:90, y:148 }, { room:'ops', x:114, y:148 }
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

  /* 치클이 — 코랄 고양이 + 두 음표(듀엣) 배지 · 막내 (2026-12-23 입사) */
  function charChikeuli(x, y){
    var co = '#E87A5D', dk = '#C2603F', lt = '#FFE7DC';
    var s = shadow(x, y, 6.4, 1.8);
    s += '<path d="M' + n(x + 6) + ' ' + n(y - 3) + ' q7,-1 6.4,-8 q-3,2.6 -6.4,1.4 z" fill="' + dk + '"/>';
    s += '<path d="M' + n(x - 6.8) + ' ' + n(y - 17.6) + ' l-1.2,-7 l5.8,3.6 z" fill="' + co + '" stroke="' + dk + '" stroke-width="0.8" stroke-linejoin="round"/>' +
      '<path d="M' + n(x + 6.8) + ' ' + n(y - 17.6) + ' l1.2,-7 l-5.8,3.6 z" fill="' + co + '" stroke="' + dk + '" stroke-width="0.8" stroke-linejoin="round"/>';
    s += C(x, y - 11.6, 8.8, co) + '<circle cx="' + n(x) + '" cy="' + n(y - 11.6) + '" r="8.8" fill="none" stroke="' + dk + '" stroke-width="0.8"/>';
    s += E(x, y - 8.2, 4.2, 3.4, lt);
    s += eyeE(x - 3, y - 13.4, 1.15, 1.7, '#4A2318') + eyeE(x + 3, y - 13.4, 1.15, 1.7, '#4A2318');
    s += C(x - 2.6, y - 14.1, 0.45, '#FFFFFF') + C(x + 3.4, y - 14.1, 0.45, '#FFFFFF');
    s += '<path d="M' + n(x - 1.5) + ' ' + n(y - 10.9) + ' q1.5,1.3 3,0" fill="none" stroke="' + dk + '" stroke-width="0.7" stroke-linecap="round"/>';
    s += '<line x1="' + n(x - 6.4) + '" y1="' + n(y - 10.4) + '" x2="' + n(x - 9) + '" y2="' + n(y - 10.8) + '" stroke="' + dk + '" stroke-width="0.5" stroke-linecap="round"/>' +
      '<line x1="' + n(x + 6.4) + '" y1="' + n(y - 10.4) + '" x2="' + n(x + 9) + '" y2="' + n(y - 10.8) + '" stroke="' + dk + '" stroke-width="0.5" stroke-linecap="round"/>';
    /* 두 음표(듀엣) 배지 — 머리 오른쪽 위 */
    s += '<g transform="translate(' + n(x + 5.2) + ',' + n(y - 21.6) + ') scale(0.55)">' +
      '<circle cx="-3" cy="4" r="2.3" fill="var(--gold)"/><rect x="-1.2" y="-6" width="1.3" height="10" fill="var(--gold)"/>' +
      '<circle cx="5" cy="2.4" r="2.3" fill="var(--gold)"/><rect x="6.8" y="-7.6" width="1.3" height="10" fill="var(--gold)"/>' +
      '<path d="M-1.2 -6 L8.1 -7.6 L8.1 -5 L-1.2 -3.4 Z" fill="var(--gold)"/></g>';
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
    /* 2026-12-21 2×2 개편 — 이름표 글씨를 노안에도 읽히게 크게 (예전 7.6 → 11 안팎) */
    var len = String(text || '').length;
    var fs = len <= 3 ? 11.6 : (len <= 4 ? 11.0 : 10.2);
    var h = fs + 4.8;
    var w = Math.max(28, len * fs * 1.04 + 14);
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
      case 'chikeuli': return charChikeuli(0, 0);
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

  /* ── 방 이름표 (벽면 사인) — 노안 배려 큰 글씨: 이모지 + 방 이름 ── */
  function roomPlate(r, w){
    var name = r.short || r.name || '';
    function tw(t, size){
      var sum = 0;
      for (var i = 0; i < t.length; i++){
        var c = t.charCodeAt(i);
        sum += (c === 32 ? 0.42 : (c === 0xB7 ? 0.56 : 0.98)) * size;
      }
      return sum;
    }
    var fs = 16.5, padL = 10, padR = 12;
    var em = r.emoji ? (fs * 1.02 + 4) : 0, gapE = r.emoji ? 4 : 0;
    var nameW = tw(name, fs);
    var total = padL + em + gapE + nameW + padR;
    if (total > w - 8){
      var k = (w - 8 - (padL + em + gapE + padR)) / nameW;
      if (k > 0.55){ fs = fs * k; nameW = nameW * k; total = w - 8; }
    }
    var h = 27, y = 4, x = 5;
    var s = RS(x, y, total, h, 'var(--card)', 'rgba(178,124,34,.85)', 1.2, 13.5);
    s += RS(x + 1.1, y + 1.1, total - 2.2, h - 2.2, 'none', 'rgba(255,255,255,.55)', 0.5, 12.5);
    var cx = x + padL;
    if (r.emoji){
      s += T(cx + em / 2, y + h * 0.70, fs * 1.02, 'var(--ink)', r.emoji, 'rm-emo', 'middle');
      cx += em + gapE;
    }
    s += T(cx + nameW / 2, y + h * 0.70, fs, 'var(--ink)', name, 'rm-name-big', 'middle');
    return s;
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
    /* 2026-12-21 2×2 4방: 캐릭터 7명(대표님 + AI 6인) 전원이 4개 방에 살아 움직인다.
       · 01 대표님실      — 대표님 · 치킹이
       · 02 업무상황실    — 치프로 · 치과장 · 치클이
       · 03 음악 스튜디오 — 치비서
       · 04 정산·수익실   — 치부장
       방 좌표: 0행 y 0~156 (ceo x 0~156 · ops x 166~322)
                1행 y 166~322 (music x 0~156 · finance x 166~322) */
    var FEET0 = 148, FEET1 = ROW_Y[1] + 148;   /* 각 행 발끝 y */

    /* 01 대표님실 — 대표님 인형 */
    list.push({
      key:'ceo', kind:'ceo', room:'ceo',
      x: 56, y0: FEET0, minX: 30, maxX: 82, face: 1,
      scale: 1.72, head: 34, speed: 15,
      idleMin: 2.0, idleMax: 4.8, bd: -0.5,
      tag: { text:'대표님', color:'var(--gold-d)' }, bubble: true,
      visits: [
        { room:'ops', minX: 188, maxX: 300, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 5.0, lingerMax: 8.0, everyMin: 45, everyMax: 80, weight: 2 },
        { room:'music', minX: 44, maxX: 122, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 7.0, everyMin: 85, everyMax: 130, weight: 1 },
        { room:'finance', minX: 220, maxX: 294, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 7.0, everyMin: 85, everyMax: 130, weight: 1 }
      ]
    });
    /* 01 대표님실 — 치킹이 (대표님 곁) */
    list.push({
      key:'chiking', kind:'chiking', room:'ceo',
      x: 112, y0: FEET0, minX: 92, maxX: 134, face: -1,
      scale: 1.78, head: 25.5, speed: 26,
      idleMin: 1.1, idleMax: 3.2, bd: -1.1,
      tag: { text:'치킹이', color:'var(--gold-d)' }, bubble: true,
      visits: [
        { room:'ops', minX: 188, maxX: 224, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 4.5, lingerMax: 7.0, everyMin: 28, everyMax: 50, weight: 2 },
        { room:'finance', minX: 220, maxX: 294, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 40, everyMax: 70, weight: 2 },
        { room:'music', minX: 44, maxX: 122, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 55, everyMax: 90, weight: 1 }
      ]
    });
    /* 04 정산·수익실 — 치부장 본부장 */
    list.push({
      key:'chibujang', kind:'chibujang', room:'finance',
      x: 256, y0: FEET1, minX: 220, maxX: 296, face: -1,
      scale: 1.82, head: 24.2, speed: 26,
      idleMin: 1.2, idleMax: 3.4, bd: -2.8,
      tag: { text:'치부장', color:'var(--run)' }, bubble: true,
      visits: [
        { room:'ops', minX: 232, maxX: 300, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 4.5, lingerMax: 7.0, everyMin: 28, everyMax: 48, weight: 2 },
        { room:'ceo', minX: 32, maxX: 136, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 45, everyMax: 75, weight: 2 },
        { room:'music', minX: 44, maxX: 122, y0: FEET1, outAxis:'h', backAxis:'h',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 55, everyMax: 90, weight: 1 }
      ]
    });
    /* 03 음악 스튜디오 — 치비서 차장 */
    list.push({
      key:'chibiseo', kind:'chibiseo', room:'music',
      x: 84, y0: FEET1, minX: 44, maxX: 124, face: 1,
      scale: 1.82, head: 22.5, speed: 24,
      idleMin: 1.3, idleMax: 3.6, bd: -2.0,
      tag: { text:'치비서', color:'var(--ok)' }, bubble: true,
      visits: [
        { room:'ops', minX: 188, maxX: 300, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 4.5, lingerMax: 7.0, everyMin: 24, everyMax: 42, weight: 2 },
        { room:'ceo', minX: 32, maxX: 136, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 42, everyMax: 70, weight: 2 },
        { room:'finance', minX: 220, maxX: 294, y0: FEET1, outAxis:'h', backAxis:'h',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 55, everyMax: 90, weight: 1 }
      ]
    });
    /* 02 업무상황실 — 치프로 과장 */
    list.push({
      key:'chipro', kind:'chipro', room:'ops',
      x: 192, y0: FEET0, minX: 186, maxX: 200, face: 1,
      scale: 1.64, head: 24.6, speed: 25,
      idleMin: 1.4, idleMax: 3.8, bd: -3.1,
      tag: { text:'치프로', color:'#C9652E' }, bubble: true,
      visits: [
        { room:'ceo', minX: 32, maxX: 136, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 18, everyMax: 32, weight: 2 },
        { room:'finance', minX: 220, maxX: 294, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 42, everyMax: 70, weight: 1 },
        { room:'music', minX: 44, maxX: 122, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 46, everyMax: 76, weight: 1 }
      ]
    });
    /* 02 업무상황실 — 치과장 과장 */
    list.push({
      key:'chisiljang', kind:'chigwajang', room:'ops',
      x: 244, y0: FEET0, minX: 239, maxX: 249, face: -1,
      scale: 1.7, head: 22.8, speed: 24,
      idleMin: 1.2, idleMax: 3.4, bd: -0.9,
      tag: { text:'치과장', color:'#7C5CC4' }, bubble: true,
      visits: [
        { room:'ceo', minX: 32, maxX: 136, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 4.0, lingerMax: 6.5, everyMin: 20, everyMax: 34, weight: 2 },
        { room:'finance', minX: 220, maxX: 294, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 46, everyMax: 76, weight: 1 },
        { room:'music', minX: 44, maxX: 122, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 50, everyMax: 82, weight: 1 }
      ]
    });
    /* 02 업무상황실 — 치클이 막내 (2026-12-23 치록이 자리에 입사) */
    list.push({
      key:'chikeuli', kind:'chikeuli', room:'ops',
      x: 293, y0: FEET0, minX: 287, maxX: 298, face: 1,
      scale: 1.64, head: 24.6, speed: 27,
      idleMin: 1.1, idleMax: 3.0, bd: -2.4,
      tag: { text:'치클이', color:'#C2603F' }, bubble: true,
      visits: [
        { room:'ceo', minX: 32, maxX: 136, y0: FEET0, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 16, everyMax: 28, weight: 2 },
        { room:'finance', minX: 220, maxX: 294, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 36, everyMax: 60, weight: 1 },
        { room:'music', minX: 44, maxX: 122, y0: FEET1, outAxis:'v', backAxis:'v',
          lingerMin: 3.5, lingerMax: 6.0, everyMin: 40, everyMax: 66, weight: 1 }
      ]
    });
    /* 사용자가 새로 추가한 직원 */
    for (var i = 0; i < extras.length; i++){
      var ex = extras[i];
      var g = roomGeom(ex.room);
      if (!g) continue;
      var gx = g.x + ex.x, gy = g.y + ex.y;
      var pad = 16;
      list.push({
        key: 'staff_' + (ex.id || i), kind:'person', opts: { color: ex.color || 'var(--slate)', hair: '#4A3A2E' },
        room: ex.room,
        x: gx, y0: gy,
        minX: Math.max(g.x + pad, gx - 16), maxX: Math.min(g.x + g.w - pad, gx + 16),
        face: 1, scale: 1.5, head: 28.9, speed: 17,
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
    var wallH = 74;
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
      /* 01 대표님실 — 창·게시판·책상·모니터 (2026-12-21 2×2: 156×156 큰 방) */
      s += P.window(104, 34, 44, 32);
      s += P.board(10, 34, 32, 22);
      s += P.wallshelf(10, 68, 32);
      s += P.clock(92, 48);
      s += P.cabinet(124, 100, 22, 26);
      s += P.plant(w - 11, 152, 1.15);
      s += P.rug(78, 126, 104, 32, 'rgba(247,198,165,.62)');
      s += P.desk(22, 146, 88, 26);
      s += P.monitor(86, 120, 22);
      s += P.cup(30, 120) + P.books(30, 124);
      /* 2026-12-19: 책상 위 달력 아이콘은 대표님 요청으로 제거 — 일정은 방 안에서 본다 */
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
      /* 02 업무상황실 — 다크 네이비 월 + 금장 미디어월 + 공식 C★K 사인 + 비서 책상
         2026-12-21 2×2: 156×156 칸으로 네모 반듯하게 */
      var mx;
      for (mx = 4; mx < w - 2; mx += 12){
        s += R(mx, 2, 0.45, 69, 'rgba(226,190,120,.09)', 0);     /* 월 패널 이음새 */
      }
      s += opsMediaWall(w / 2 - 64, 32, 128, 30);
      s += opsEmblem(w / 2 - 46, 64, 92, 9.6);
      /* 왼쪽 — 치어리더 비서 (공식 레드 유니폼 + 실버 폼폼) */
      s += cheerSecretary(18, 140, 1.16, { hair: '#5A3A22', uni: 'var(--ck-red)', pom: 'var(--ck-silver)', bd: -0.5 });
      s += P.desk(13, 144, 60, 19);
      s += P.books(54, 125) + P.cup(63, 125);
      s += P.rug(46, 138, 72, 24, 'rgba(214,31,44,.10)');
      s += P.cabinet(77, 110, 13, 16);
      /* 오른쪽 — 프린터 · 캐비닛 · 박스 · 화분 */
      s += P.printer(141, 144);
      s += P.cabinet(137, 100, 14, 16);
      s += P.boxes(124, 152);
      s += P.plant(w - 8, 152, 0.9);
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
      /* ⑦ AI팀 실무실 — 4명의 책상 (치비서 차장 · 치프로 과장 · 치과장 과장 · 치클이 막내) */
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
        { cx: 265, name: '치클이 막내', c: '#E87A5D' }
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
      /* 03 음악 스튜디오 — 어두운 녹음실 (방음판·콘솔·마이크·스피커) · 2026-12-21 2×2 큰 방 */
      var fp, fq;
      for (fp = 0; fp < 4; fp++){
        for (fq = 0; fq < 2; fq++){
          s += RS(8 + fp * 8.4, 34 + fq * 8.4, 7.2, 7.2, 'var(--foam)', 'rgba(255,255,255,.07)', 0.3, 1);
          s += RS(115 + fp * 8.4, 34 + fq * 8.4, 7.2, 7.2, 'var(--foam)', 'rgba(255,255,255,.07)', 0.3, 1);
        }
      }
      /* ON AIR 사인 — 폼패널 사이 가운데 */
      s += RS(58, 34, 40, 11, '#2B1214', 'rgba(226,90,90,.55)', 0.6, 2.4);
      s += C(64, 39.5, 1.5, 'var(--rec)');
      s += T(80, 42.2, 5.4, '#FFC9C9', 'ON AIR', 'mu-onair');
      /* 모니터 스피커 2대 */
      s += RS(45, 48, 13, 12.6, 'var(--slate)', 'var(--slate-a)', 0.6, 1.4) +
           C(51.5, 51.6, 2.6, 'var(--slate-a)') + C(51.5, 56.8, 1.7, 'var(--slate-a)');
      s += RS(98, 48, 13, 12.6, 'var(--slate)', 'var(--slate-a)', 0.6, 1.4) +
           C(104.5, 51.6, 2.6, 'var(--slate-a)') + C(104.5, 56.8, 1.7, 'var(--slate-a)');
      /* 콘솔 · 러그 */
      s += E(78, 128, 54, 14, 'rgba(255,226,150,.09)');
      s += P.rug(78, 130, 100, 28, 'rgba(217,164,65,.10)');
      s += P.desk(18, 146, 120, 26);
      /* 믹싱 콘솔 — 페이더·노브 */
      s += RS(28, 106, 54, 14, 'var(--slate)', 'var(--slate-a)', 0.6, 1.4);
      for (fp = 0; fp < 6; fp++){
        s += C(32.8 + fp * 7.6, 110.4, 1.7, 'var(--gold)');
        s += R(31.6 + fp * 7.6, 113.8, 2.8, 4, 'var(--slate-a)', 0.4);
      }
      s += P.laptop(94, 119, 18);
      s += P.cup(24, 119);
      /* 마이크 (붐 스탠드) */
      s += '<line x1="132" y1="120" x2="132" y2="98" stroke="var(--slate-a)" stroke-width="1"/>' +
           '<line x1="132" y1="98" x2="126" y2="94" stroke="var(--slate-a)" stroke-width="1"/>';
      s += RS(122.6, 90, 7.2, 5.8, 'var(--slate)', 'var(--slate-a)', 0.5, 2.6);
      s += R(124.4, 90.6, 3.6, 1.2, 'rgba(255,255,255,.25)', 0.4);
      /* 헤드폰 */
      s += '<path d="M56 104 a6.4 6.4 0 0 1 12.8 0" fill="none" stroke="var(--gold-d)" stroke-width="1.4"/>' +
           R(54.4, 103.4, 3, 5.4, 'var(--gold-d)', 1.2) + R(67.4, 103.4, 3, 5.4, 'var(--gold-d)', 1.2);
      s += P.plant(w - 8, 152, 0.85);
    } else if (r.id === 'finance'){
      /* 04 정산·수익실 — 금고·차트·계산대·화폐 느낌의 재무실 · 2026-12-21 2×2 큰 방 */
      /* 금고 문 */
      s += C(32, 53, 16.5, 'var(--vault)') +
           '<circle cx="32" cy="53" r="16.5" fill="none" stroke="var(--gold)" stroke-width="1.2"/>' +
           '<circle cx="32" cy="53" r="12.2" fill="none" stroke="rgba(226,190,120,.45)" stroke-width="0.5"/>' +
           C(32, 53, 3.6, 'var(--gold)') + C(32, 53, 1.5, 'var(--vault)');
      for (var sp = 0; sp < 4; sp++){
        var ang = sp * Math.PI / 2 + 0.4;
        s += R(31.4 + Math.cos(ang) * 8, 52.4 + Math.sin(ang) * 8, 1.3, 1.3, 'var(--gold)', 0.6);
      }
      /* 금고 서랍 (벽면 3×3) */
      s += RS(58, 38, 38, 28, 'var(--vault)', 'rgba(226,190,120,.45)', 0.5, 1.6);
      for (var bx = 0; bx < 3; bx++){
        for (var by = 0; by < 3; by++){
          s += RS(60 + bx * 11.4, 40 + by * 8.4, 9.6, 6.6, 'var(--vault-deep)', 'rgba(226,190,120,.22)', 0.3, 0.8);
          s += R(63.4 + bx * 11.4, 42.6 + by * 8.4, 2.8, 0.9, 'var(--gold-d)', 0.4);
        }
      }
      /* 금장 막대 차트 */
      s += P.frame(106, 36, 42, 30, 'var(--fl-fin)');
      var bars = [9, 14, 7, 18, 12, 21];
      for (var bi = 0; bi < bars.length; bi++){
        s += R(110 + bi * 6.2, 63 - bars[bi], 4.4, bars[bi], bi === 5 ? 'var(--gold)' : 'rgba(217,164,65,.55)', 0.6);
      }
      s += R(109, 63.4, 36, 0.8, 'rgba(226,190,120,.65)', 0.3);
      /* 계산대 · 장부 · 동전 */
      s += E(78, 128, 54, 14, 'rgba(255,226,150,.09)');
      s += P.rug(78, 130, 100, 28, 'rgba(217,164,65,.10)');
      s += P.desk(20, 146, 118, 24);
      s += RS(28, 109.6, 28, 12.4, 'var(--slate)', 'var(--slate-a)', 0.5, 1.2);
      s += R(30, 111.2, 24, 3.6, 'var(--screen)', 0.6);
      for (var cb = 0; cb < 6; cb++) s += R(30 + cb * 3.9, 115.8, 2.8, 1.9, 'var(--slate-a)', 0.3);
      for (var cb2 = 0; cb2 < 6; cb2++) s += R(30 + cb2 * 3.9, 118.3, 2.8, 1.9, 'var(--slate-a)', 0.3);
      s += RS(74, 108, 32, 14, 'var(--card)', 'rgba(190,160,110,.65)', 0.5, 1);
      s += R(77, 110.6, 26, 0.9, 'rgba(120,90,50,.30)', 0.3) + R(77, 113.4, 19, 0.9, 'rgba(120,90,50,.22)', 0.3) +
           R(77, 116.2, 22, 0.9, 'rgba(120,90,50,.22)', 0.3);
      for (var cn = 0; cn < 4; cn++){
        s += E(116, 116 - cn * 2.2, 5.2, 1.9, 'var(--gold)');
      }
      s += C(130, 114, 3.6, 'var(--gold)') + C(130, 114, 1.7, 'var(--gold-d)');
      s += P.plant(w - 8, 152, 0.85);
    }

    /* 이름표 (벽면 사인) — 노안 배려 큰 글씨 (이모지 + 방 이름) */
    s += roomPlate(r, w);
    return s;
  }

  /* 2026-12-19: 평면도 대표님실 앞 달력 아이콘(누르면 일정 전체화면)은 대표님 요청으로 뺐다.
     일정은 대표님실 안 '① 내 개인 스케줄'에서 바로 본다. */

  function staffOf(list, id){
    for (var i = 0; i < (list || []).length; i++){ if (list[i].id === id) return list[i]; }
    return null;
  }

  /* ── 전체 그리기 ─────────────────────────────────────── */
  function layout(){
    var out = [];
    for (var i = 0; i < ROOMS.length; i++){
      var r = ROOMS[i];
      if (r.hidden) continue;   /* 2026-12-19 사옥 다이어트 — 숨긴 방은 평면도에 그리지 않는다 */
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



  function build(staffList, badges, selectedId){
    var placed = layout();
    var extras = [];
    var known = ['chiking', 'chibiseo', 'chibujang', 'chipro', 'chisiljang', 'chikeuli', 'chirongi'];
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
    /* 2026-12-21 2×2 개편: 층·지하 구분 없이 네 칸 한 층으로 그린다 */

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
    chikeuli: { draw: charChikeuli,  box: 24 },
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
    chikeuli: [-13, -25, 24],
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
