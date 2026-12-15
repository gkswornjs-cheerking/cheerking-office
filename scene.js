/* CHEER FAMILY AI OFFICE — 아기자기 평면도 (정면 컷어웨이 3열 그리드) */
(function(){
  'use strict';

  var CELL = 100, GAP = 6, ROWH = 122;
  var COLS = 3, ROWS = 5;
  var PLAN_W = COLS * CELL + (COLS - 1) * GAP;      /* 312 */
  var PLAN_H = ROWS * ROWH + (ROWS - 1) * GAP;      /* 634 */

  /* ── 방 정의 ─────────────────────────────────────────── */
  var ROOMS = [
    { id:'ceo', no:'01', name:'대표이사실', short:'대표실', en:'CEO OFFICE',
      col:0, row:0, wu:1, wall:'var(--wall-butter)', floor:'var(--fl-ceo)' },
    { id:'meeting', no:'05', name:'중앙회의실', short:'회의실', en:'MEETING ROOM',
      col:1, row:0, wu:2, wall:'var(--wall-peach)', floor:'var(--fl-meeting)' },
    { id:'chibiseo', no:'02', name:'치비서실', short:'치비서', en:'CHIBISEO',
      col:0, row:1, wu:1, wall:'var(--wall-mint)', floor:'var(--fl-chibiseo)' },
    { id:'chibujang', no:'03', name:'치부장실', short:'치부장', en:'CHIBUJANG',
      col:1, row:1, wu:1, wall:'var(--wall-sky)', floor:'var(--fl-chibujang)' },
    { id:'chiking', no:'04', name:'치킹이실', short:'치킹이', en:'CHIKING',
      col:2, row:1, wu:1, wall:'var(--wall-rose)', floor:'var(--fl-chiking)' },
    { id:'ops', no:'06', name:'업무상황실', short:'상황실', en:'OPERATIONS',
      col:0, row:2, wu:1, wall:'var(--wall-mint)', floor:'var(--fl-ops)' },
    { id:'hr', no:'07', name:'인사관리실', short:'인사실', en:'PEOPLE',
      col:1, row:2, wu:1, wall:'var(--wall-cream)', floor:'var(--fl-hr)' },
    { id:'archive', no:'08', name:'공동자료실', short:'자료실', en:'ARCHIVE',
      col:2, row:2, wu:1, wall:'var(--wall-cream)', floor:'var(--fl-archive)' },
    { id:'schedule', no:'09', name:'대표님 일정실', short:'대표님 일정실', en:'SCHEDULE',
      col:0, row:3, wu:1, wall:'var(--wall-sky)', floor:'var(--fl-schedule)' },
    { id:'studio', no:'10', name:'콘텐츠 스튜디오', short:'스튜디오', en:'STUDIO',
      col:1, row:3, wu:1, wall:'var(--wall-rose)', floor:'var(--fl-studio)' },
    { id:'lounge', no:'11', name:'휴게실', short:'휴게실', en:'LOUNGE',
      col:2, row:3, wu:1, wall:'var(--wall-butter)', floor:'var(--fl-lounge)' },
    { id:'terrace', no:'', name:'옥상 정원', short:'정원', en:'ROOF GARDEN',
      col:0, row:4, wu:3, wall:'var(--wall-mint)', floor:'var(--fl-terrace)', deco:true }
  ];

  /* 추가 직원이 앉을 자리 (방 안 좌표) */
  var EXTRA_SEATS = [
    { room:'ops', x:44, y:112 }, { room:'ops', x:62, y:112 },
    { room:'lounge', x:34, y:110 }, { room:'lounge', x:64, y:110 },
    { room:'meeting', x:186, y:116 }, { room:'meeting', x:34, y:116 },
    { room:'hr', x:76, y:112 }, { room:'archive', x:56, y:112 },
    { room:'terrace', x:250, y:112 }, { room:'terrace', x:280, y:112 }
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

  /* 대표님 — 갈색 머리 · 검은 뿔테 안경 · 손에 든 마이크 · 네이비 상의 */
  function charCeo(x, y){
    var suit = '#2F4266', skin = '#F4D5B8', hair = '#5A3B26';
    var s = shadow(x, y, 6.4, 1.9);
    s += '<path d="M' + n(x - 4.6) + ' ' + n(y - 4.8) + ' h9.2 l0.7 4.8 h-10.6 z" fill="#26364F"/>';
    s += '<path d="M' + n(x - 6.2) + ' ' + n(y - 17.4) + ' q6.2 -3 12.4 0 l1 12.6 q-7.2 2 -14.4 0 z" fill="' + suit + '"/>';
    s += '<path d="M' + n(x - 2.4) + ' ' + n(y - 17) + ' l2.4 4 l2.4 -4 z" fill="#FBF1DF"/>';
    s += '<path d="M' + n(x) + ' ' + n(y - 14.6) + ' l1.3 2.2 l-1.3 4.2 l-1.3 -4.2 z" fill="var(--gold)"/>';
    /* 마이크를 든 오른팔 */
    s += '<path d="M' + n(x + 5.6) + ' ' + n(y - 15.4) + ' q2.8 1.6 2.5 4.8" fill="none" stroke="' + suit + '" stroke-width="2.8" stroke-linecap="round"/>';
    s += '<g transform="rotate(-12 ' + n(x + 8.4) + ' ' + n(y - 9.2) + ')">' +
      RS(x + 7.2, y - 12.4, 2.7, 4.8, '#4A5563', '#2A333D', 0.5, 1.35) +
      R(x + 8.1, y - 8, 1.1, 2.9, '#2A333D', 0.5) +
      C(x + 8.55, y - 10, 0.9, '#2A333D') + '</g>';
    s += R(x - 1.5, y - 19.8, 3, 3.2, skin, 0.9);
    s += C(x, y - 23, 6.2, skin);
    /* 갈색 머리 */
    s += '<path d="M' + n(x - 6.2) + ' ' + n(y - 23) + ' a6.2 6.2 0 0 1 12.4 0 q-3 -3.6 -6.2 -2.3 q-3.2 -1.3 -6.2 2.3 z" fill="' + hair + '"/>';
    s += '<path d="M' + n(x - 6.3) + ' ' + n(y - 23.4) + ' q-0.6 3 0.4 4.7 l1.8 -0.6 q-1 -2 -0.7 -4.3 z" fill="' + hair + '"/>';
    s += '<path d="M' + n(x + 6.3) + ' ' + n(y - 23.4) + ' q0.6 3 -0.4 4.7 l-1.8 -0.6 q1 -2 0.7 -4.3 z" fill="' + hair + '"/>';
    /* 검은 뿔테 안경 */
    s += '<circle cx="' + n(x - 2.2) + '" cy="' + n(y - 23.2) + '" r="1.95" fill="rgba(255,255,255,.32)" stroke="#241C14" stroke-width="0.9"/>';
    s += '<circle cx="' + n(x + 2.2) + '" cy="' + n(y - 23.2) + '" r="1.95" fill="rgba(255,255,255,.32)" stroke="#241C14" stroke-width="0.9"/>';
    s += '<line x1="' + n(x - 0.3) + '" y1="' + n(y - 23.4) + '" x2="' + n(x + 0.3) + '" y2="' + n(y - 23.4) + '" stroke="#241C14" stroke-width="0.9"/>';
    s += C(x - 2.2, y - 23.2, 0.72, '#2B2119') + C(x + 2.2, y - 23.2, 0.72, '#2B2119');
    s += '<path d="M' + n(x - 1.5) + ' ' + n(y - 20.3) + ' q1.5 1.5 3 0" fill="none" stroke="#B4705C" stroke-width="0.7" stroke-linecap="round"/>';
    var cid = 'ceoClip_' + Math.round(Math.abs(x)) + '_' + Math.round(Math.abs(y));
    s += '<defs><clipPath id="' + cid + '"><circle cx="' + n(x) + '" cy="' + n(y - 22.8) + '" r="8.2"/></clipPath></defs>';
    s += '<circle cx="' + n(x) + '" cy="' + n(y - 22.8) + '" r="8.8" fill="#F8EFE4" stroke="#C49A58" stroke-width="0.9"/>';
    s += '<image href="ceo-avatar.jpg" x="' + n(x - 8.2) + '" y="' + n(y - 31) + '" width="16.4" height="16.4" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + cid + ')"/>';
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
    s += E(x - 2.6, y - 13.6, 1.15, 2.15, '#23191E') + E(x + 2.6, y - 13.6, 1.15, 2.15, '#23191E');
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
    s += C(x - 2.7, by - 13.2, 1.05, '#4A3A33') + C(x + 2.7, by - 13.2, 1.05, '#4A3A33');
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
    s += C(x - 2.6, y - 14.6, 1, '#3F3126') + C(x + 2.6, y - 14.6, 1, '#3F3126');
    s += C(x - 2.3, y - 14.9, 0.34, '#fff') + C(x + 2.9, y - 14.9, 0.34, '#fff');
    s += E(x, y - 12.3, 2.4, 1.5, 'rgba(180,140,100,.28)');
    s += '<path d="M' + n(x - 0.9) + ' ' + n(y - 11.5) + ' q0.9 0.9 1.8 0" fill="none" stroke="#8E6B4C" stroke-width="0.6" stroke-linecap="round"/>';
    s += E(x - 4.7, y - 13, 1.3, 0.8, 'rgba(220,150,150,.3)') + E(x + 4.7, y - 13, 1.3, 0.8, 'rgba(220,150,150,.3)');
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
    s += '<circle cx="' + n(x - 2.1) + '" cy="' + n(y - 23) + '" r="0.68" fill="#4A3A2E"/>';
    s += '<circle cx="' + n(x + 2.1) + '" cy="' + n(y - 23) + '" r="0.68" fill="#4A3A2E"/>';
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
    return '<g class="bub"><g transform="translate(' + n(x) + ',' + n(y) + ')">' +
      RS(-7, -6, 14, 8, 'var(--card)', 'rgba(190,160,110,.5)', 0.5, 4) +
      '<path d="M-2 2 L0 5 L2 2 Z" fill="var(--card)"/>' +
      C(-3.2, -2, 0.8, 'var(--gold)') + C(0, -2, 0.8, 'var(--gold)') + C(3.2, -2, 0.8, 'var(--gold)') +
      '</g></g>';
  }

  /* ── 방 내용 ─────────────────────────────────────────── */
  function roomContent(r, staff, extras){
    var w = r.wu * CELL + (r.wu - 1) * GAP;
    var wallH = 60;
    var s = '';
    var person_for = {};

    /* 벽지 + 바닥 */
    s += R(0, 0, w, ROWH, r.floor, 9);
    s += RS(0, 0, w, wallH, r.wall, 'none', 0, 0);
    s += R(0, wallH - 7.5, w, 4.4, 'rgba(255,255,255,.30)', 0);
    s += R(0, wallH - 3.1, w, 3.1, 'rgba(120,92,54,.10)', 0);
    s += R(0, wallH - 0.9, w, 0.9, 'rgba(150,120,80,.22)', 0);
    s += R(0, wallH + 0.4, w, 3.4, 'rgba(120,92,54,.055)', 0);
    s += R(0, wallH + 3.8, w, 3.2, 'rgba(120,92,54,.032)', 0);
    /* 바닥 나뭇결 */
    for (var fy = wallH + 9; fy < ROWH; fy += 10){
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
      s += P.monitor(58, 87, 15);
      s += P.cup(22, 87) + P.books(26, 89);
      s += charCeo(38, 110);
      s += nameplate(38, 70, '대표님', 'var(--gold-d)');
      s += chatbub(68, 76);
    } else if (r.id === 'meeting'){
      s += P.window(56, 10, 56, 30);
      s += P.board(118, 9, 32, 22, 'var(--cream)');
      s += P.clock(158, 20);
      s += P.wallshelf(168, 30, 26);
      s += P.plant(w - 13, 116, 1.1);
      s += P.plant(16, 116, 0.9);
      s += P.lamp(84, 116);
      s += P.rug(103, 100, 150, 30, 'rgba(247,198,165,.4)');
      /* 회의 테이블 */
      s += P.chair(56, 108) + P.chair(84, 108) + P.chair(112, 108) + P.chair(140, 108);
      /* 앉은 사람들 (테이블 뒤) */
      s += charChiking(56, 106) + charChibiseo(84, 106) + charChibujang(112, 106) + charCeo(140, 106);
      s += '<ellipse cx="' + n(103) + '" cy="' + n(104) + '" rx="62" ry="7" fill="var(--wood-a)"/>';
      s += '<ellipse cx="' + n(103) + '" cy="' + n(102) + '" rx="62" ry="6.2" fill="var(--wood)"/>';
      s += P.cup(72, 100) + P.cup(104, 100) + P.cup(136, 100);
      s += R(88, 96, 30, 6, 'var(--cream)', 0.8);
      s += P.chair(168, 116) + P.chair(196, 116);
      s += nameplate(103, 66, '치패밀리 회의방', 'var(--gold-d)');
      s += chatbub(160, 80);
    } else if (r.id === 'chibiseo'){
      s += P.window(9, 26, 30, 24);
      s += P.sticky(58, 14, 'var(--butter)') + P.sticky(66, 18, 'var(--mint)') + P.sticky(52, 22, 'var(--rose)');
      s += P.frame(74, 10, 16, 13, 'var(--mint)');
      s += P.plant(w - 11, 114, 0.9);
      s += P.rug(50, 99, 66, 24, 'rgba(174,214,188,.4)');
      s += P.desk(18, 106, 56, 19);
      s += P.laptop(28, 87, 17);
      s += P.cup(69, 87);
      s += charChibiseo(56, 110);
      s += nameplate(56, 70, '치비서', 'var(--ok)');
      s += P.cabinet(w - 20, 62, 12, 14);
      s += chatbub(80, 78);
    } else if (r.id === 'chibujang'){
      s += P.frame(8, 40, 18, 14, 'var(--sky)');
      s += P.wallshelf(32, 26, 22);
      s += P.clock(66, 16);
      s += P.plant(w - 10, 114, 0.9);
      s += P.rug(48, 99, 64, 24, 'rgba(190,217,238,.42)');
      s += P.desk(16, 106, 56, 19);
      s += P.monitor(26, 87, 17);
      s += P.cup(70, 87);
      s += charChibujang(58, 110);
      s += nameplate(58, 70, '치부장', 'var(--run)');
      s += P.camera(78, 112);
      s += P.ringlight(8, 114);
      s += chatbub(24, 74);
    } else if (r.id === 'chiking'){
      s += P.window(58, 8, 32, 24);
      s += P.sticky(12, 26, 'var(--rose)') + P.sticky(20, 30, 'var(--butter)') + P.sticky(28, 25, 'var(--mint)');
      s += P.board(10, 38, 24, 15, 'var(--cream)');
      s += P.plant(w - 11, 114, 0.9);
      s += P.rug(50, 99, 66, 24, 'rgba(245,195,203,.42)');
      s += P.desk(20, 106, 56, 19);
      s += P.laptop(30, 87, 16);
      s += P.cup(24, 87);
      s += charChiking(62, 110);
      s += nameplate(62, 70, '치킹이', 'var(--gold-d)');
      s += chatbub(22, 78);
    } else if (r.id === 'ops'){
      s += P.screenwall(10, 42, 74);
      s += P.clock(88, 15);
      s += P.plant(w - 11, 114, 0.9);
      s += P.desk(12, 106, 40, 16);
      s += P.printer(66, 106);
      s += P.books(20, 89) + P.cup(28, 89);
      s += P.rug(50, 102, 76, 24, 'rgba(174,214,188,.5)');
      s += P.cabinet(84, 64, 12, 15);
      s += P.boxes(76, 114);
      s += nameplate(50, 62, '업무상황실', 'var(--ok)');
    } else if (r.id === 'hr'){
      s += P.board(10, 22, 34, 22, 'var(--cream)');
      s += P.frame(52, 12, 14, 11, 'var(--butter)');
      s += P.wallshelf(72, 30, 20);
      s += P.plant(w - 11, 114, 0.9);
      s += P.rug(50, 100, 68, 24, 'rgba(247,198,165,.34)');
      s += P.desk(14, 106, 48, 17);
      s += P.cabinet(72, 65, 14, 16);
      s += P.chair(28, 114) + P.chair(52, 114);
      s += P.books(18, 88) + P.cup(30, 88) + P.plant(62, 116, 0.7);
      s += P.sticky(64, 20, 'var(--butter)') + P.sticky(72, 24, 'var(--mint)');
      s += nameplate(50, 62, '인사관리실', 'var(--gold-d)');
    } else if (r.id === 'archive'){
      s += P.shelfTall(6, 60, 18, 46);
      s += P.shelfTall(w - 24, 60, 18, 46);
      s += P.boxes(28, 114) + P.boxes(74, 114);
      s += P.window(46, 10, 24, 22);
      s += P.plant(50, 112, 0.85);
      s += P.rug(50, 98, 72, 26, 'rgba(247,198,165,.45)');
      s += P.table(50, 112, 8) + P.books(50, 103);
      s += nameplate(50, 38, '공동자료실', 'var(--gold-d)');
    } else if (r.id === 'schedule'){
      s += P.board(8, 22, 40, 26, 'var(--cream)');
      s += P.clock(90, 30);
      s += P.frame(78, 46, 14, 11, 'var(--sky)');
      s += P.plant(w - 11, 114, 0.9);
      s += P.rug(48, 100, 66, 24, 'rgba(190,217,238,.36)');
      s += person(44, 102, { color: 'var(--run)', hair: '#4A3A2E' });
      s += P.desk(16, 106, 54, 19);
      s += P.monitor(28, 87, 16);
      s += P.cup(52, 87);
      s += P.cabinet(80, 66, 12, 15);
      s += nameplate(50, 62, '대표님 일정실', 'var(--run)');
    } else if (r.id === 'studio'){
      s += P.frame(8, 24, 16, 12, 'var(--rose)');
      s += P.wallshelf(28, 44, 20);
      s += P.lights(74, 8, 22);
      s += P.plant(w - 10, 114, 0.85);
      s += P.camera(28, 112);
      s += P.ringlight(46, 112);
      s += P.rug(58, 100, 60, 22, 'rgba(245,195,203,.35)');
      s += P.desk(56, 106, 34, 17);
      s += P.monitor(64, 88, 14);
      s += nameplate(50, 62, '스튜디오', 'var(--rose)');
    } else if (r.id === 'lounge'){
      s += P.window(56, 8, 34, 26);
      s += P.frame(10, 24, 16, 13, 'var(--butter)');
      s += P.clock(38, 20);
      s += P.lights(8, 44, 40);
      s += P.lamp(w - 8, 112);
      s += P.rug(46, 98, 70, 30, 'rgba(247,198,165,.44)');
      s += P.sofa(20, 108, 40);
      s += P.table(46, 116, 9);
      s += P.cup(43, 108) + P.cup(50, 108);
      s += P.plant(78, 114, 0.9);
      s += nameplate(50, 62, '휴게실', 'var(--gold-d)');
    } else if (r.id === 'terrace'){
      s += R(0, 0, w, ROWH, r.floor, 9);
      s += R(0, 0, w, 46, 'var(--wall-sky)', 8);
      s += C(30, 22, 7, 'rgba(255,240,190,.9)');
      s += E(120, 18, 16, 6, 'rgba(255,255,255,.55)') + E(160, 26, 12, 5, 'rgba(255,255,255,.45)');
      s += P.fence(6, 60, w - 12);
      s += P.tree(26, 116, 1.15) + P.tree(60, 112, 0.85) + P.tree(w - 30, 116, 1.05);
      s += P.bench(120, 108, 46);
      s += P.plant(96, 116, 0.9) + P.plant(186, 116, 0.9) + P.plant(208, 112, 0.7);
      s += P.lights(60, 66, 84);
      s += P.rug(132, 96, 70, 26, 'rgba(174,214,188,.4)');
      s += nameplate(120, 38, '옥상 정원 · 쉬어 가는 자리', 'var(--ok)', 1.25);
    }

    /* 추가 직원 */
    for (var k = 0; k < extras.length; k++){
      var ex = extras[k];
      if (ex.room !== r.id) continue;
      s += person(ex.x, ex.y, { color: ex.color || 'var(--slate)', hair: ex.hair || '#4A3A2E' });
      s += nameplate(ex.x, ex.y - 34, ex.name || '직원', 'var(--ink3)');
    }

    /* 이름표 (벽면 사인) — 노안 배려로 크게: 캡슐 높이 16.4, 글씨 10.4 */
    if (r.id !== 'terrace'){
      var lw = Math.max(r.short.length * 10.4 + 15, 40);
      s += RS(5, 3, lw, 16.4, 'var(--card)', 'rgba(178,124,34,.8)', 1, 8.4);
      s += RS(5.8, 3.8, lw - 1.6, 14.8, 'none', 'rgba(255,255,255,.55)', 0.5, 7.6);
      s += T(5 + lw / 2, 3 + 16.4 * 0.72, 10.4, 'var(--ink)', r.short, 'rm-name');
    }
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
        x: r.col * (CELL + GAP), y: r.row * (ROWH + GAP),
        w: r.wu * CELL + (r.wu - 1) * GAP, h: ROWH, spec: r
      });
    }
    return out;
  }

  function build(staffList, badges, selectedId){
    var placed = layout();
    var extras = [];
    var known = ['chiking', 'chibiseo', 'chibujang'];
    var list = staffList || [];
    var idx = 0;
    for (var i = 0; i < list.length; i++){
      var st = list[i];
      if (known.indexOf(st.id) >= 0) continue;
      if (idx >= EXTRA_SEATS.length) break;
      var seat = EXTRA_SEATS[idx++];
      extras.push({ room: seat.room, x: seat.x, y: seat.y, name: st.name,
                    color: st.color || 'var(--slate)' });
    }

    var s = '';
    /* 건물 바탕 */
    s += RS(-6, -6, PLAN_W + 12, PLAN_H + 12, 'var(--card2)', 'var(--line)', 1, 14);
    s += RS(-2, -2, PLAN_W + 4, PLAN_H + 4, 'var(--paper2)', 'rgba(190,160,110,.25)', 0.8, 11);

    for (i = 0; i < placed.length; i++){
      var rm = placed[i], sp = rm.spec;
      s += '<g transform="translate(' + n(rm.x) + ',' + n(rm.y) + ')">';
      s += roomContent(sp, staffList, extras);
      if (!rm.deco){
        s += '<rect class="rm-hit" data-room="' + rm.id + '" x="0" y="0" width="' + n(rm.w) + '" height="' + ROWH + '" rx="9"><title>' + esc(rm.no + ' ' + rm.name) + '</title></rect>';
        if (badges && badges[rm.id]){
          var bx = rm.w - 11, by = 11;
          s += C(bx, by, 7.6, 'var(--card)');
          s += C(bx, by, 6.2, 'var(--gold)');
          s += T(bx, by + 2.1, 5.2, '#fff', badges[rm.id] > 99 ? '99+' : String(badges[rm.id]), 'badge-t');
        }
        if (selectedId === rm.id){
          s += '<rect class="rm-sel on" x="0.5" y="0.5" width="' + n(rm.w - 1) + '" height="' + (ROWH - 1) + '" rx="9"/>';
        }
      }
      s += '</g>';
    }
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
    chibujang:{ draw: charChibujang, box: 24 }
  };
  /* 얼굴이 화면 가운데 오도록 자르는 정사각 창 (x, y, 크기) */
  var FACE_VIEW = {
    ceo:      [-10, -33, 20],
    chiking:  [-13, -27, 26],
    chibiseo: [-11, -28, 22],
    chibujang:[-12, -26, 24]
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
    PLAN_W: PLAN_W, PLAN_H: PLAN_H
  };
})();
