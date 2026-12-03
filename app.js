/* ===================== KEN MINI TEST – kiểm tra nhanh từ vựng ===================== */
var BASE = /github\.io$/.test(location.hostname) ? '' : (window.MT_BASE || '');
var BANKS = [
  { id: 'fr', name: '🇫🇷 Tiếng Pháp 3333 từ', src: '/ken-ielts/french/data/words.js', kind: 'fr', lang: 'fr' },
  { id: 'ox', name: '📘 Oxford 3000', src: '/ken-ielts/vocab/data/words.js', kind: 'ox', lang: 'en' },
  { id: 'cam', name: '📗 Cambridge IELTS Reading', src: '/ken-ielts/cam/data/words.js', kind: 'cam', lang: 'en' },
  { id: 'd1', name: '📕 Destination B1', src: '/ken-ielts/destination/data/units.js', kind: 'units', g: 1, lang: 'en' },
  { id: 'd2', name: '📕 Destination B2', src: '/ken-ielts/destination/data/units.js', kind: 'units', g: 2, lang: 'en' },
  { id: 'd3', name: '📕 Destination C1 & C2', src: '/ken-ielts/destination/data/units.js', kind: 'units', g: 3, lang: 'en' },
  { id: 'ap', name: '🎯 APTIS C1', src: '/ken-ielts/aptis/tu-vung/data/units.js', kind: 'units', lang: 'en' },
  { id: 'pw', name: '🧭 IELTS Pathways', src: '/ken-ielts/pathways/data/units.js', kind: 'units', lang: 'en' },
  { id: 'ko', name: '🇰🇷 Tiếng Hàn TOPIK', src: '/ken-tienghan/data/words.js', kind: 'ko', lang: 'ko' }
];
var TYPES = [
  { id: 'mix', name: '🧩 Tổng hợp', d: 'Trắc nghiệm + Đúng/Sai + Ghép nối + Tự luận' },
  { id: 'mcq', name: '🔘 Trắc nghiệm', d: 'Chọn nghĩa, chọn từ, chọn từ điền câu' },
  { id: 'tf', name: '✔️ Đúng / Sai', d: 'Từ và nghĩa có khớp không?' },
  { id: 'match', name: '🔗 Ghép nối', d: 'Mỗi câu ghép 4 cặp từ – nghĩa' },
  { id: 'essay', name: '✍️ Tự luận', d: 'Tự viết từ theo nghĩa / điền câu' }
];
var SEC = 40, CACHE = {};
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function LSget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function toast(t) { var d = document.createElement('div'); d.textContent = t; d.className = 'toast'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
var app = $('#app');
/* ---------- Tải dữ liệu từng bộ ---------- */
function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = BASE + src + '?v=' + Math.floor(Date.now() / 36e5); s.onload = ok; s.onerror = function () { no(new Error('Không tải được ' + src)); }; document.head.appendChild(s); }); }
function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
function loadBank(b) {
  if (CACHE[b.id]) return Promise.resolve(CACHE[b.id]);
  var key = b.kind === 'units' ? 'UNITS' : b.kind === 'fr' ? 'FR' : b.kind === 'ko' ? 'KV' : 'WORDS';
  var pre = window[key]; window[key] = undefined;
  return loadScript(b.src).then(function () {
    var D = window[key], groups = [];
    function add(label, items) { if (items.length) groups.push({ id: 'g' + groups.length, label: label, items: items }); }
    if (b.kind === 'units') {
      D.filter(function (u) { return !b.g || u.g === b.g; }).forEach(function (u) {
        var it = []; (u.lessons || []).forEach(function (l) { (l.words || []).forEach(function (w) { it.push({ w: clean(w.w), vi: clean(w.vi), pos: w.pos || '', ex: w.ex || '', ipa: w.ipa || '' }); }); });
        add((b.g ? '' : 'Phần ' + u.g + ' · ') + 'Unit ' + u.u + ': ' + u.title + (u.vi ? ' – ' + u.vi : ''), it);
      });
    } else if (b.kind === 'ox') {
      ['A1', 'A2', 'B1', 'B2'].forEach(function (lv) {
        var ws = D.filter(function (x) { return x[6] === lv; });
        for (var i = 0; i < ws.length; i += 100) add(lv + ' · từ ' + (i + 1) + '–' + Math.min(i + 100, ws.length), ws.slice(i, i + 100).map(function (x) { return { w: clean(x[1]), vi: clean(x[3]), pos: x[5], ex: x[7] || '', ipa: x[4] }; }));
      });
    } else if (b.kind === 'cam') {
      var by = {}, order = [];
      D.forEach(function (x) { var k = String(x[11] || x[6]).split(' · ').slice(0, 2).join(' · '); if (!by[k]) { by[k] = []; order.push(k); } by[k].push({ w: clean(x[1]), vi: clean(x[3]), pos: x[5], ex: x[7] || '', syn: x[8] || '' }); });
      order.forEach(function (k) { add(k, by[k]); });
    } else if (b.kind === 'fr') {
      var W = {}; D.words.forEach(function (x) { W[x[0]] = x; });
      D.topics.forEach(function (t) {
        add(t.lv + ' · ' + t.num + '. ' + t.name + ' – ' + t.vi, (t.words || []).map(function (id) { var x = W[id]; if (!x) return null; var ex = x[5] || '', tg = x[7] || ''; if (tg && ex.indexOf(tg) > -1) ex = ex.replace(tg, '{' + tg + '}'); else ex = ''; return { w: clean(x[1]), vi: clean(x[4]), pos: x[3], ex: ex, exv: x[6] || '', ipa: x[2] }; }).filter(Boolean));
      });
    } else if (b.kind === 'ko') {
      var LV = { A: 'Sơ cấp', B: 'Trung cấp', C: 'Cao cấp' };
      ['A', 'B', 'C'].forEach(function (lv) {
        var ws = D.filter(function (x) { return x.lv === lv; });
        for (var i = 0; i < ws.length; i += 150) add(LV[lv] + ' · ngày ' + (i / 15 + 1) + '–' + Math.ceil(Math.min(i + 150, ws.length) / 15), ws.slice(i, i + 150).map(function (x) { var w = x.w.replace(/\d+$/, ''), ex = x.ex || ''; if (ex && ex.indexOf(w) > -1) ex = ex.replace(w, '{' + w + '}'); else ex = ''; return { w: w, vi: x.vi, pos: x.p, ex: ex, exv: x.exv || '', ipa: x.r || '' }; }));
      });
    }
    window[key] = pre; CACHE[b.id] = groups; return groups;
  });
}
/* ---------- Học viên ---------- */
var student = LSget('kmt_student', null) || (function () { var o = LSget('ken_student', null) || LSget('khn_student', null) || LSget('kls_student', null); return o && o.email ? o : null; })();
var view = { b: '', g: [], t: 'mix', n: 25, lock: false }, EX = null, HIST = [];
function hk() { return 'kmt_hist_' + String(student.sid || '').toLowerCase(); }
function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s); }
function parseURL() {
  var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (p) { var a = p.split('='); if (a[0]) q[a[0]] = decodeURIComponent(a[1] || ''); });
  if (q.b && BANKS.some(function (b) { return b.id === q.b; })) { view.b = q.b; view.g = q.g ? q.g.split(',') : []; view.t = q.t || 'mix'; view.n = +q.n || 25; view.lock = true; }
}
function updateWho() { $('#who').innerHTML = student ? esc(student.name) + '<br><span style="opacity:.85">' + esc(student.cls || '') + ' · ' + esc(student.email || '') + '</span>' : ''; }
function renderLogin() {
  var st = student || {};
  app.innerHTML = '<div class="card" style="max-width:560px;margin:2vh auto"><h1>📝 Mini test từ vựng</h1><p class="muted small">Kiểm tra nhanh khoảng 20 phút · mỗi câu 40 giây · đề được trộn ngẫu nhiên cho từng lượt làm.</p>' +
    '<form id="lf"><label class="f">Họ và tên</label><input class="in" name="name" required value="' + esc(st.name || '') + '">' +
    '<label class="f">Email (bắt buộc)</label><input class="in" name="email" type="email" inputmode="email" required placeholder="email@gmail.com" value="' + esc(st.email || '') + '">' +
    '<label class="f">Mã học viên / số điện thoại</label><input class="in" name="sid" required value="' + esc(st.sid || '') + '">' +
    '<label class="f">Trường / Trung tâm</label><input class="in" name="school" required value="' + esc(st.school || '') + '">' +
    '<label class="f">Lớp</label><input class="in" name="cls" required value="' + esc(st.cls || '') + '">' +
    '<label class="f">Giáo viên phụ trách</label><input class="in" name="teacher" required list="kenT" value="' + esc(st.teacher || '') + '"><datalist id="kenT">' + (window.KEN_TEACHERS || []).map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>' +
    '<div class="err" id="lerr"></div><button class="btn pri big">Vào phòng thi →</button></form></div>';
  $('#lf').onsubmit = function (e) {
    e.preventDefault(); var f = this;
    var s = { name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(), sid: f.sid.value.trim(), school: f.school.value.trim(), cls: f.cls.value.trim(), teacher: f.teacher.value.trim() };
    if (!s.name || !s.sid || !s.school || !s.cls || !s.teacher) return $('#lerr').textContent = 'Bạn điền đủ các ô nhé.';
    if (!isEmail(s.email)) return $('#lerr').textContent = 'Email chưa đúng (VD: tenban@gmail.com). Email là bắt buộc để lưu kết quả.';
    student = s; LSset('kmt_student', s); updateWho(); renderSetup();
  };
}
/* ---------- Chọn đề ---------- */
function renderSetup() {
  if (!student || !isEmail(student.email)) return renderLogin();
  EX = null; HIST = LSget(hk(), []); updateWho(); window.scrollTo(0, 0);
  var h = '<div class="card"><h1>📝 Chọn bài kiểm tra</h1>' + (view.lock ? '<div class="note">📌 Đề do giáo viên giao – bạn chỉ cần bấm <b>Bắt đầu</b>.</div>' : '') +
    '<h3>1. Bộ từ vựng</h3><div class="grid2">' + BANKS.map(function (b) { return '<button class="pick' + (view.b === b.id ? ' on' : '') + '" data-b="' + b.id + '"' + (view.lock ? ' disabled' : '') + '>' + b.name + '</button>'; }).join('') + '</div>' +
    '<div id="scope"></div>' +
    '<h3>3. Loại kiểm tra</h3><div class="grid2">' + TYPES.map(function (t) { return '<button class="pick' + (view.t === t.id ? ' on' : '') + '" data-t="' + t.id + '"' + (view.lock ? ' disabled' : '') + '><b>' + t.name + '</b><br><span class="small muted">' + t.d + '</span></button>'; }).join('') + '</div>' +
    '<h3>4. Số câu</h3><div class="row">' + [15, 25, 40].map(function (n) { return '<button class="pick' + (view.n === n ? ' on' : '') + '" data-n="' + n + '" style="flex:1"' + (view.lock ? ' disabled' : '') + '><b>' + n + ' câu</b><br><span class="small muted">≈ ' + Math.round(n * SEC / 60) + ' phút</span></button>'; }).join('') + '</div>' +
    '<div class="note small">⏱ Mỗi câu có <b>40 giây</b>, hết giờ tự chuyển câu và <b>không quay lại được</b>. Đề, thứ tự câu và đáp án được trộn ngẫu nhiên. Trong lúc làm bài không thoát trang, không mở ứng dụng khác.</div>' +
    '<button class="btn red big" id="go">▶ Bắt đầu làm bài</button>' + (view.lock ? '' : '<button class="btn big" id="link" style="margin-top:8px">🔗 Giáo viên: lấy link đề này gửi cả lớp</button>') + '</div>';
  if (HIST.length) h += '<div class="card"><h2>📊 Kết quả gần đây</h2>' + HIST.slice(-8).reverse().map(function (r) { return '<div class="hrow"><b>' + r.score + '</b>/10 · ' + esc(r.title) + '<br><span class="small muted">' + esc(r.at) + ' · ' + r.ok + '/' + r.n + ' câu đúng' + (r.viol ? ' · ⚠️ ' + r.viol + ' lần rời trang' : '') + '</span></div>'; }).join('') + '</div>';
  app.innerHTML = h;
  $$('[data-b]').forEach(function (b) { b.onclick = function () { view.b = b.dataset.b; view.g = []; renderSetup(); }; });
  $$('[data-t]').forEach(function (b) { b.onclick = function () { view.t = b.dataset.t; renderSetup(); }; });
  $$('[data-n]').forEach(function (b) { b.onclick = function () { view.n = +b.dataset.n; renderSetup(); }; });
  $('#go').onclick = start;
  if ($('#link')) $('#link').onclick = function () {
    if (!view.b) return toast('Chọn bộ từ vựng trước.');
    var u = location.origin + location.pathname + '?b=' + view.b + (view.g.length ? '&g=' + view.g.join(',') : '') + '&t=' + view.t + '&n=' + view.n;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Đã sao chép link đề!'); }, function () { prompt('Sao chép link này gửi học viên:', u); });
  };
  drawScope();
}
function drawScope() {
  var box = $('#scope'), b = BANKS.filter(function (x) { return x.id === view.b; })[0];
  if (!b) { box.innerHTML = '<h3>2. Phạm vi</h3><p class="muted small">Chọn bộ từ vựng ở trên trước.</p>'; return; }
  box.innerHTML = '<h3>2. Phạm vi</h3><p class="muted small">Đang tải bộ từ…</p>';
  loadBank(b).then(function (G) {
    var tot = G.reduce(function (s, g) { return s + g.items.length; }, 0);
    box.innerHTML = '<h3>2. Phạm vi kiểm tra <span class="small muted">(không chọn = toàn bộ ' + tot + ' từ)</span></h3>' + (view.lock ? '' : '<div class="row small" style="margin-bottom:6px"><a href="#" id="ga">Chọn tất cả</a> · <a href="#" id="gn">Bỏ chọn</a></div>') +
      '<div class="scope">' + G.map(function (g) { return '<label class="gl"><input type="checkbox" value="' + g.id + '"' + (view.g.indexOf(g.id) > -1 ? ' checked' : '') + (view.lock ? ' disabled' : '') + '> ' + esc(g.label) + ' <span class="muted small">(' + g.items.length + ')</span></label>'; }).join('') + '</div>';
    $$('.gl input', box).forEach(function (c) { c.onchange = function () { view.g = $$('.gl input:checked', box).map(function (x) { return x.value; }); }; });
    if ($('#ga')) { $('#ga').onclick = function (e) { e.preventDefault(); view.g = G.map(function (g) { return g.id; }); drawScope(); }; $('#gn').onclick = function (e) { e.preventDefault(); view.g = []; drawScope(); }; }
  }, function (e) { box.innerHTML = '<p class="err">' + esc(e.message) + ' – kiểm tra mạng rồi tải lại trang.</p>'; });
}
/* ---------- Tạo đề ---------- */
function alts(w) { return String(w).split(/\s*[,/;]\s*|\s+or\s+/).map(function (x) { return x.replace(/\(.*?\)/g, '').trim(); }).filter(Boolean); }
function norm(s, lang) { s = String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[.!?。]+$/, '').replace(/\s+/g, ' ').trim(); return s; }
function noAcc(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function gapOf(it) { var m = /\{([^}]+)\}/.exec(it.ex || ''); return m ? { sent: it.ex.replace(/\{[^}]+\}/, '_____'), ans: m[1], full: it.ex.replace(/[{}]/g, '') } : null; }
function hide(it, s) { var w = alts(it.w)[0]; return w ? String(s).split(w).join('…') : s; }
function start() {
  var b = BANKS.filter(function (x) { return x.id === view.b; })[0]; if (!b) return toast('Chọn bộ từ vựng trước nhé.');
  loadBank(b).then(function (G) {
    var sel = view.g.length ? G.filter(function (g) { return view.g.indexOf(g.id) > -1; }) : G, seen = {}, pool = [];
    sel.forEach(function (g) { g.items.forEach(function (it) { var k = it.w.toLowerCase(); if (!seen[k] && it.w && it.vi) { seen[k] = 1; pool.push(it); } }); });
    if (pool.length < 8) return toast('Phạm vi quá ít từ, hãy chọn thêm.');
    var all = []; G.forEach(function (g) { all = all.concat(g.items); });
    var n = view.n, plan = [];
    if (view.t === 'mix') { var m = Math.round(n * .36), t = Math.round(n * .2), p = Math.round(n * .16); for (var i = 0; i < m; i++) plan.push(['mcq1', 'mcq2', 'mcq3'][i % 3]); for (i = 0; i < t; i++) plan.push('tf'); for (i = 0; i < p; i++) plan.push('match'); while (plan.length < n) plan.push(plan.length % 2 ? 'es1' : 'es2'); }
    else for (var j = 0; j < n; j++) plan.push(view.t === 'mcq' ? ['mcq1', 'mcq2', 'mcq3'][j % 3] : view.t === 'essay' ? ['es1', 'es2'][j % 2] : view.t);
    var bag = shuffle(pool), bi = 0;
    function next() { if (bi >= bag.length) { bag = shuffle(pool); bi = 0; } return bag[bi++]; }
    function others(it, k, f) { var o = [], s = {}; s[it[f].toLowerCase()] = 1; shuffle(pool.length >= 12 ? pool : all).some(function (x) { var v = (x[f] || '').toLowerCase(); if (!s[v] && v) { s[v] = 1; o.push(x); } return o.length >= k; }); return o; }
    var Q = shuffle(plan).map(function (ty) {
      var it = next(), g;
      if ((ty === 'mcq3' || ty === 'es2') && !(g = gapOf(it))) { for (var k = 0; k < 30 && !(g = gapOf(it)); k++) it = next(); if (!g) ty = ty === 'mcq3' ? 'mcq1' : 'es1'; }
      if (ty === 'mcq1') return { ty: ty, it: it, opts: shuffle([it].concat(others(it, 3, 'vi'))), f: 'vi' };
      if (ty === 'mcq2') return { ty: ty, it: it, opts: shuffle([it].concat(others(it, 3, 'w'))), f: 'w' };
      if (ty === 'mcq3') return { ty: ty, it: it, g: g, opts: shuffle([it].concat(others(it, 3, 'w'))), f: 'w' };
      if (ty === 'tf') { var tr = Math.random() < .5, sh = tr ? it : others(it, 1, 'vi')[0]; return { ty: ty, it: it, shown: sh || it, truth: !sh || sh === it }; }
      if (ty === 'match') { var set = [it].concat(others(it, 3, 'vi')); return { ty: ty, set: set, right: shuffle(set) }; }
      if (ty === 'es1') return { ty: ty, it: it };
      return { ty: ty, it: it, g: g };
    });
    var title = b.name.replace(/^\S+\s/, '') + ' · ' + (view.g.length ? view.g.length + ' phần' : 'toàn bộ') + ' · ' + TYPES.filter(function (t) { return t.id === view.t; })[0].name.replace(/^\S+\s/, '') + ' ' + n + ' câu';
    EX = { b: b, Q: Q, i: 0, ans: [], pts: [], t0: Date.now(), title: title, viol: 0, lang: b.lang };
    ask();
  });
}
/* ---------- Làm bài ---------- */
var TM = null;
function head() {
  return '<div class="sesh"><div class="qn">Câu ' + (EX.i + 1) + '/' + EX.Q.length + '</div><div class="bar"><i style="width:' + (EX.i / EX.Q.length * 100) + '%"></i></div><div class="clock" id="clk">40</div></div><div class="tbar"><i id="tb"></i></div>';
}
function timer(onEnd) {
  clearInterval(TM); var end = Date.now() + SEC * 1000;
  function tick() { var left = Math.max(0, end - Date.now()), s = Math.ceil(left / 1000); var c = $('#clk'), t = $('#tb'); if (c) { c.textContent = s; c.className = 'clock' + (s <= 10 ? ' hot' : ''); } if (t) t.style.width = (left / SEC / 10) + '%'; if (!left) { clearInterval(TM); onEnd(); } }
  tick(); TM = setInterval(tick, 200);
}
function done(pt, your, right) { clearInterval(TM); EX.pts.push(pt); EX.ans.push({ q: EX.Q[EX.i], your: your, right: right, pt: pt }); EX.i++; if (EX.i >= EX.Q.length) finish(); else ask(); }
function ask() {
  window.scrollTo(0, 0);
  var q = EX.Q[EX.i], it = q.it, h = '<div class="card">' + head();
  var lbl = { mcq1: 'Chọn nghĩa đúng của từ', mcq2: 'Chọn từ có nghĩa sau', mcq3: 'Chọn từ phù hợp điền vào chỗ trống', tf: 'Đúng hay sai?', match: 'Ghép mỗi từ với nghĩa đúng (chạm từ rồi chạm nghĩa)', es1: 'Tự luận – viết từ có nghĩa sau', es2: 'Tự luận – viết từ còn thiếu trong câu' }[q.ty];
  h += '<div class="qtype">' + lbl + '</div>';
  if (q.ty === 'mcq1' || q.ty === 'mcq2' || q.ty === 'mcq3') {
    h += q.ty === 'mcq1' ? '<div class="qw ' + EX.lang + '">' + esc(it.w) + (it.pos ? ' <span class="pos">' + esc(it.pos) + '</span>' : '') + '</div>' : q.ty === 'mcq2' ? '<div class="qv">' + esc(it.vi) + '</div>' : '<div class="qs ' + EX.lang + '">' + esc(q.g.sent) + '</div>' + (it.exv ? '<p class="muted small center">' + esc(it.exv) + '</p>' : '');
    h += '<div class="opts">' + q.opts.map(function (o, k) { return '<button class="opt ' + (q.f === 'w' ? EX.lang : '') + '" data-k="' + k + '"><span class="k">' + 'ABCD'[k] + '</span>' + esc(o[q.f]) + '</button>'; }).join('') + '</div>';
  } else if (q.ty === 'tf') {
    h += '<div class="qw ' + EX.lang + '">' + esc(it.w) + '</div><div class="muted center">có nghĩa là</div><div class="qv">“' + esc(q.shown.vi) + '”</div><div class="row"><button class="btn big tfb ok2" data-v="1" style="flex:1">✓ Đúng</button><button class="btn big tfb bad2" data-v="0" style="flex:1">✗ Sai</button></div>';
  } else if (q.ty === 'match') {
    h += '<div class="match">' + shuffle(q.set).map(function (w, k) { return '<button class="mt ' + EX.lang + '" data-s="L" data-i="' + q.set.indexOf(w) + '" style="grid-column:1;grid-row:' + (k + 1) + '">' + esc(w.w) + '</button>'; }).join('') + q.right.map(function (w, k) { return '<button class="mt" data-s="R" data-i="' + q.set.indexOf(w) + '" style="grid-column:2;grid-row:' + (k + 1) + ';font-size:14px">' + esc(w.vi) + '</button>'; }).join('') + '</div><button class="btn pri big" id="sub" style="margin-top:12px">Nộp câu này</button>';
  } else {
    var first = alts(q.ty === 'es2' ? q.g.ans : it.w)[0] || '';
    h += q.ty === 'es1' ? '<div class="qv">' + esc(it.vi) + (it.pos ? ' <span class="pos">' + esc(it.pos) + '</span>' : '') + '</div>' : '<div class="qs ' + EX.lang + '">' + esc(q.g.sent) + '</div>' + (it.exv ? '<p class="muted small center">' + esc(it.exv) + '</p>' : '<p class="muted small center">Nghĩa: ' + esc(it.vi) + '</p>');
    h += '<p class="small muted center">Gợi ý: bắt đầu bằng <b class="' + EX.lang + '">' + esc(first.charAt(0)) + '</b> · ' + (EX.lang === 'ko' ? first.length + ' âm tiết' : first.replace(/\s/g, '').length + ' chữ cái') + '</p>' +
      '<input class="in typebox ' + EX.lang + '" id="es" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Gõ câu trả lời…">' + (EX.lang === 'ko' ? '<div class="kb" id="kb"></div>' : '') + '<button class="btn pri big" id="sub" style="margin-top:10px">Nộp câu này</button>';
  }
  app.innerHTML = h + '</div>';
  var answered = false;
  function fin(pt, your, right) { if (answered) return; answered = true; done(pt, your, right); }
  if (q.opts) {
    var right = q.opts.indexOf(it);
    $$('.opt').forEach(function (b) { b.onclick = function () { var k = +b.dataset.k; fin(k === right ? 1 : 0, q.opts[k][q.f], it[q.f]); }; });
    timer(function () { fin(0, '(hết giờ)', it[q.f]); });
  } else if (q.ty === 'tf') {
    $$('.tfb').forEach(function (b) { b.onclick = function () { var v = b.dataset.v === '1'; fin(v === q.truth ? 1 : 0, v ? 'Đúng' : 'Sai', q.truth ? 'Đúng' : 'Sai (' + it.w + ' = ' + it.vi + ')'); }; });
    timer(function () { fin(0, '(hết giờ)', q.truth ? 'Đúng' : 'Sai'); });
  } else if (q.ty === 'match') {
    var sel = null, pairs = {};
    function grade() { var ok = 0; Object.keys(pairs).forEach(function (l) { if (+l === pairs[l]) ok++; }); return ok; }
    function rightTxt() { return q.set.map(function (w) { return w.w + ' – ' + w.vi; }).join('; '); }
    $$('.mt').forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains('done')) return;
        if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
        var L = sel.dataset.s === 'L' ? sel : b, R = sel.dataset.s === 'L' ? b : sel; sel.classList.remove('sel'); sel = null;
        pairs[L.dataset.i] = +R.dataset.i; L.classList.add('done'); R.classList.add('done'); var c = ['#dbeafe', '#fde68a', '#d1fae5', '#fbcfe8'][Object.keys(pairs).length - 1]; L.style.background = c; R.style.background = c;
        if (Object.keys(pairs).length === 4) $('#sub').classList.add('pulse');
      };
    });
    $('#sub').onclick = function () { fin(grade() / 4, grade() + '/4 cặp đúng', rightTxt()); };
    timer(function () { fin(grade() / 4, grade() + '/4 cặp đúng (hết giờ)', rightTxt()); });
  } else {
    var inp = $('#es'), keys = alts(q.ty === 'es2' ? q.g.ans : it.w).concat(q.ty === 'es2' ? alts(it.w) : []);
    if (EX.lang === 'ko') kbInit(inp);
    function check() {
      var v = norm(inp.value), ok = keys.some(function (k) { return norm(k) === v; }), near = !ok && EX.lang === 'fr' && keys.some(function (k) { return noAcc(norm(k)) === noAcc(v); });
      fin(ok ? 1 : near ? .5 : 0, inp.value.trim() || '(bỏ trống)', keys[0] + (near ? ' (sai dấu: được nửa điểm)' : ''));
    }
    $('#sub').onclick = check; inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    if (EX.lang !== 'ko') setTimeout(function () { try { inp.focus(); } catch (e) {} }, 100);
    timer(check);
  }
}
function finish() {
  clearInterval(TM);
  var n = EX.Q.length, sum = EX.pts.reduce(function (a, b) { return a + b; }, 0), score = Math.round(sum / n * 100) / 10, ok = EX.pts.filter(function (p) { return p >= 1; }).length, mins = Math.round((Date.now() - EX.t0) / 6000) / 10;
  var d = new Date(), at = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
  HIST.push({ score: score, ok: ok, n: n, title: EX.title, at: at, viol: EX.viol }); LSset(hk(), HIST.slice(-100));
  var wrong = EX.ans.filter(function (a) { return a.pt < 1; });
  if (window.KT) { KT.ev('test', 'Mini test · ' + EX.title, score, { ok: ok, n: n, viol: EX.viol, mins: mins, nWrong: wrong.length, wrong: wrong.slice(0, 25).map(function (a) { return (a.q.it ? a.q.it.w : 'Ghép nối') + ' → ' + a.your; }) }); KT.sync(300); }
  app.innerHTML = '<div class="card center"><div class="muted">' + esc(EX.title) + '</div><div class="score">' + score.toLocaleString('vi-VN') + '<small>/10</small></div><h2>' + (score >= 9 ? '🏆 Xuất sắc!' : score >= 7 ? '👍 Khá tốt!' : score >= 5 ? '🙂 Đạt – cố thêm nhé!' : '📚 Cần ôn lại!') + '</h2><p>' + ok + '/' + n + ' câu đúng hoàn toàn · ' + mins + ' phút' + (EX.viol ? ' · <b style="color:var(--bad)">⚠️ ' + EX.viol + ' lần rời trang</b>' : '') + '</p>' +
    '<div class="row"><button class="btn pri" id="again" style="flex:1">🔀 Làm đề mới (trộn lại)</button><button class="btn" id="back" style="flex:1">Chọn bài khác</button></div></div>' +
    '<div class="card"><h2>🔎 Xem lại bài làm</h2>' + EX.ans.map(function (a, i) { var q = a.q; return '<div class="rv ' + (a.pt >= 1 ? 'ok' : a.pt > 0 ? 'half' : 'bad') + '"><b>Câu ' + (i + 1) + '.</b> ' + esc(q.it ? (q.g ? q.g.sent : q.ty === 'mcq2' || q.ty === 'es1' ? q.it.vi : q.it.w + (q.ty === 'tf' ? ' = “' + q.shown.vi + '”?' : '')) : 'Ghép nối 4 cặp') + '<br><span class="small">Bạn chọn: <b>' + esc(a.your) + '</b>' + (a.pt < 1 ? ' · Đáp án: <b>' + esc(a.right) + '</b>' : ' ✓') + '</span></div>'; }).join('') + '</div>';
  var b = EX.b; EX = null;
  $('#again').onclick = start; $('#back').onclick = renderSetup;
}
/* ---------- Bàn phím Hangeul cho bộ tiếng Hàn ---------- */
function kbInit(ty) {
  var shift = false;
  function kb() {
    var rows = shift ? KB2 : KB1;
    $('#kb').innerHTML = rows.map(function (r, k) { return '<div class="r">' + (k === 2 ? '<button class="w' + (shift ? ' on' : '') + '" data-k="SH">⇧</button>' : '') + r.split('').map(function (c) { return '<button data-k="' + c + '">' + c + '</button>'; }).join('') + (k === 2 ? '<button class="w" data-k="BS">⌫</button>' : '') + '</div>'; }).join('') + '<div class="r"><button class="w" data-k="SP" style="max-width:220px">dấu cách</button></div>';
    $$('#kb button').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, a = decompose(ty.value); if (k === 'SH') { shift = !shift; return kb(); } if (k === 'BS') a.pop(); else if (k === 'SP') a.push(' '); else { a.push(k); if (shift) { shift = false; kb(); } } ty.value = compose(a); }; });
  }
  kb();
}
/* ---------- Gửi kết quả về Khu vực giáo viên ---------- */
(function () {
  var URL = window.KEN_TRACK_URL || '', timer2 = null, busy = false;
  function qk() { return 'ken_sync_minitest_' + ((student && student.sid) || 'guest').toLowerCase(); }
  function getq() { try { return JSON.parse(localStorage.getItem(qk())) || []; } catch (e) { return []; } }
  function setq(a) { try { localStorage.setItem(qk(), JSON.stringify(a.slice(-300))); } catch (e) {} }
  function snap() { var H = LSget(hk(), []), last = H[H.length - 1] || {}, avg = H.length ? Math.round(H.reduce(function (s, r) { return s + r.score; }, 0) / H.length * 10) / 10 : ''; return { progress: 'Đã làm ' + H.length + ' bài · TB ' + avg + '/10', level: last.title || '', today: last.score != null ? 'Bài gần nhất: ' + last.score + '/10' : '', report: H.slice(-5).map(function (r) { return r.score + ' – ' + r.title; }).join(' | '), violTotal: H.reduce(function (s, r) { return s + (r.viol || 0); }, 0) }; }
  function push() {
    if (!URL || busy || !student || student.sid === '__teacher__') return;
    var a = getq(), n = Math.min(a.length, 60); busy = true;
    var body = JSON.stringify({ action: 'track', app: 'minitest', student: { name: student.name, sid: student.sid, cls: student.cls, school: student.school || '', teacher: student.teacher || '', email: student.email || '' }, snap: snap(), events: a.slice(0, n) });
    fetch(URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, keepalive: body.length < 60000 }).then(function (r) { return r.json(); }).then(function (j) { busy = false; if (j && j.ok) setq(getq().slice(n)); }).catch(function () { busy = false; });
  }
  window.KT = { ev: function (kind, title, score, extra) { if (!student) return; var e = extra || {}; e.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); e.t = new Date().toISOString(); e.kind = kind; e.title = title; e.score = score; var a = getq(); a.push(e); setq(a); }, sync: function (ms) { clearTimeout(timer2); timer2 = setTimeout(push, ms || 0); } };
  setInterval(function () { if (getq().length && !EX) push(); }, 45000);
})();
window.KEN_GUARD = {
  active: function () { return !!(EX && student && student.sid !== '__teacher__'); },
  record: function (kind) { if (EX) EX.viol++; if (window.KT) KT.ev('viol', kind, ''); return EX ? EX.viol : 1; }
};
$('#logo').onclick = function () { if (EX && !confirm('Thoát bài đang làm? Bài sẽ không được tính.')) return; clearInterval(TM); renderSetup(); };
$('#who').onclick = function () { if (EX) return; if (confirm('Đổi thí sinh / đăng xuất?')) { LSset('kmt_student', null); student = null; updateWho(); renderLogin(); } };
parseURL(); updateWho(); renderSetup(); if (student) KT.sync(2000);
