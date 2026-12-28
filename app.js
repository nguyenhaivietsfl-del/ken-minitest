/* ===================== KEN MINI TEST – kiểm tra nhanh từ vựng ===================== */
var BASE = /github\.io$/.test(location.hostname) ? '' : (window.MT_BASE || '');
var BANKS = [
  { id: 'fr', name: '🇫🇷 Tiếng Pháp 3333 từ', src: '/ken-ielts/french/data/words.js', kind: 'fr', lang: 'fr' },
  { id: 'ox', name: '📘 Oxford 3000', src: '/ken-ielts/vocab/data/words.js', kind: 'ox', lang: 'en' },
  { id: 'cam', name: '📗 Cambridge IELTS Reading', src: '/ken-ielts/cam/data/words.js', kind: 'cam', lang: 'en' },
  { id: 'd1', name: '📕 Destination B1', src: '/ken-ielts/destination/data/units.js', kind: 'units', g: 1, lang: 'en' },
  { id: 'd2', name: '📕 Destination B2', src: '/ken-ielts/destination/data/units.js', kind: 'units', g: 2, lang: 'en' },
  { id: 'd3', name: '📕 Destination C1 & C2', src: '/ken-ielts/destination/data/units.js', kind: 'units', g: 3, lang: 'en' },
  { id: 'b2', name: '🚀 Booster B2', src: '/ken-ielts/booster/data/units.js', kind: 'units', g: 1, lang: 'en', bst: 1 },
  { id: 'b3', name: '🚀 Booster C2', src: '/ken-ielts/booster/data/units.js', kind: 'units', g: 2, lang: 'en', bst: 1 },
  { id: 'ap', name: '🎯 APTIS C1', src: '/ken-ielts/aptis/tu-vung/data/units.js', kind: 'units', lang: 'en' },
  { id: 'pw', name: '🧭 IELTS Pathways', src: '/ken-ielts/pathways/data/units.js', kind: 'units', lang: 'en' },
  { id: 'gs', name: '🎒 Global Success 6–12', src: '/ken-ielts/school/data/units.js', kind: 'units', lang: 'en', gl: 'Lớp ' },
  { id: 'ko', name: '🇰🇷 Tiếng Hàn TOPIK', src: '/ken-tienghan/data/words.js', kind: 'ko', lang: 'ko' },
  { id: 'zh', name: '🇨🇳 Tiếng Trung HSK', src: '/ken-tiengtrung/data/words.js', kind: 'zh', lang: 'zh' }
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
  var key = b.kind === 'units' ? 'UNITS' : b.kind === 'fr' ? 'FR' : b.kind === 'ko' ? 'KV' : b.kind === 'zh' ? 'ZH' : 'WORDS';
  var pre = window[key]; window[key] = undefined;
  return loadScript(b.src).then(function () {
    var D = window[key], groups = [];
    function add(label, items, key) { items.forEach(function (it) { it.lang = b.lang; }); if (items.length) groups.push({ id: b.id + ':' + groups.length, key: key || '', label: label, items: items }); }
    if (b.kind === 'units' && b.bst) {  /* Booster: theo Unit + theo đợt 5 ngày (khớp bài kiểm tra giấy) */
      var bw = function (w) { return { w: clean(w.w).replace(/\s*\/\s*/g, '/'), vi: clean(String(w.vi || '').replace(/\s*\[1\]\s*/, '').replace(/\s*\[\d\]\s*/g, '; ')).replace(/\.$/, ''), pos: w.pos || '', ex: w.ex || '', ipa: w.ipa || '' }; };
      var US = D.filter(function (u) { return u.g === b.g; }), days = [];
      US.forEach(function (u) {
        var it = []; (u.lessons || []).forEach(function (l) { days.push({ u: u.u, ws: l.words || [] }); (l.words || []).forEach(function (w) { it.push(bw(w)); }); });
        days.push({ u: u.u, ws: [] });
        add('Theo Unit · Unit ' + u.u, it, 'u' + u.u);
      });
      for (var di = 0, n = 1; di < days.length; di += 5) {
        var ch = days.slice(di, di + 5), it2 = [], uu = [];
        ch.forEach(function (d) { d.ws.forEach(function (w) { it2.push(bw(w)); }); if (d.ws.length && uu.indexOf(d.u) < 0) uu.push(d.u); });
        if (!it2.length) continue;
        add('Theo ngày · Bài ' + n + ': Ngày ' + (di + 1) + '–' + (di + ch.length) + ' (Unit ' + uu.join('–') + ')', it2, 'd' + n); n++;
      }
    } else if (b.kind === 'units') {
      D.filter(function (u) { return !b.g || u.g === b.g; }).forEach(function (u) {
        var it = []; (u.lessons || []).forEach(function (l) { (l.words || []).forEach(function (w) { it.push({ w: clean(w.w), vi: clean(w.vi), pos: w.pos || '', ex: w.ex || '', ipa: w.ipa || '' }); }); });
        add((b.g ? '' : (b.gl || 'Phần ') + u.g + ' · ') + 'Unit ' + u.u + ': ' + u.title + (u.vi ? ' – ' + u.vi : ''), it, u.g + '-' + u.u);
      });
    } else if (b.kind === 'ox') {
      ['A1', 'A2', 'B1', 'B2'].forEach(function (lv) {
        var ws = D.filter(function (x) { return x[6] === lv; });
        var out = []; for (var i = 0; i < ws.length; i += 30) out.push(ws.slice(i, i + 30));
        if (out.length > 1 && out[out.length - 1].length < 15) { var last = out.pop(); out[out.length - 1] = out[out.length - 1].concat(last); }
        out.forEach(function (a, k) { add(lv + ' · Bài ' + (k + 1) + ' (' + a[0][1] + ' → ' + a[a.length - 1][1] + ')', a.map(function (x) { return { w: clean(x[1]), vi: clean(x[3]), pos: x[5], ex: x[7] || '', ipa: x[4] }; }), lv + '-' + (k + 1)); });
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
        for (var i = 0; i < ws.length; i += 150) add('Lộ trình ' + LV[lv] + ' · ngày ' + (i / 15 + 1) + '–' + Math.ceil(Math.min(i + 150, ws.length) / 15), ws.slice(i, i + 150).map(function (x) { var w = x.w.replace(/\d+$/, ''), ex = x.ex || ''; if (ex && ex.indexOf(w) > -1) ex = ex.replace(w, '{' + w + '}'); else ex = ''; return { w: w, vi: x.vi, pos: x.p, ex: ex, exv: x.exv || '', ipa: x.r || '' }; }));
      });
      var TP = window.KV_TOPICS || [];
      for (var t = 1; t < TP.length; t++) { var tw = D.filter(function (x) { return x.t === t; }); add('Chủ đề: ' + TP[t], tw.map(function (x) { var w = x.w.replace(/\d+$/, ''), ex = x.ex || ''; if (ex && ex.indexOf(w) > -1) ex = ex.replace(w, '{' + w + '}'); else ex = ''; return { w: w, vi: x.vi, pos: x.p, ex: ex, exv: x.exv || '', ipa: x.r || '' }; })); }
    }
    else if (b.kind === 'zh') {
      var ZB = {}, BK = window.ZH_BOOK || [], ZT = window.ZH_TOPICS || [];
      D.forEach(function (x) { ZB[x.i] = x; });
      function zi(x) { var ex = x.ex || ''; if (ex && ex.indexOf(x.w) > -1) ex = ex.replace(x.w, '{' + x.w + '}'); else ex = ''; return { w: x.w, vi: x.vi, pos: x.pos || '', ex: ex, exv: x.exv || '', ipa: x.p || '', py: x.p || '' }; }
      var INB = {}; BK.forEach(function (bk, k) { var ids = bk.ids.filter(function (i) { INB[i] = 1; return ZB[i]; }); add('HSK 1 · Bài ' + (k + 1) + ': ' + bk.t, ids.map(function (i) { return zi(ZB[i]); }), '1-' + (k + 1)); });
      var LN = { 1: 'HSK 1 (bổ sung)', 2: 'HSK 2', 3: 'HSK 3', 4: 'HSK 4', 5: 'HSK 5', 6: 'HSK 6', 7: 'HSK 7–9' };
      ['1', '2', '3', '4', '5', '6', '7'].forEach(function (lv) {
        var ws = D.filter(function (x) { return x.lv === lv && !INB[x.i]; }), per = lv === '7' ? 200 : 100;
        for (var i = 0; i < ws.length; i += per) add(LN[lv] + ' · phần ' + (i / per + 1) + ' (' + ws[i].w + ' → ' + ws[Math.min(i + per, ws.length) - 1].w + ')', ws.slice(i, i + per).map(zi), lv + '-p' + (i / per + 1));
      });
      ZT.forEach(function (t) { add('Chủ đề: ' + t.n, t.ids.filter(function (i) { return ZB[i]; }).map(function (i) { return zi(ZB[i]); })); });
    }
    window[key] = pre; CACHE[b.id] = groups; return groups;
  });
}
/* ---------- Học viên ---------- */
var student = LSget('kmt_student', null) || (function () { var o = LSget('ken_student', null) || LSget('khn_student', null) || LSget('kls_student', null); return o && o.email ? o : null; })();
var view = { bs: [], g: [], t: 'mix', n: 25, lock: false, title: '' }, EX = null, HIST = [];
function hk() { return 'kmt_hist_' + String(student.sid || '').toLowerCase(); }
function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s); }
function parseURL() {
  var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (p) { var a = p.split('='); if (a[0]) q[a[0]] = decodeURIComponent(a[1] || ''); });
  var bs = (q.b || '').split(',').filter(function (id) { return bankOf(id); });
  if (bs.length) { view.bs = bs; view.g = q.g ? q.g.split(',').map(function (g) { return g.indexOf(':') > -1 ? g : bs[0] + ':' + g.replace(/^g/, ''); }) : []; view.t = q.t || 'mix'; view.n = +q.n || 25; view.lock = true; view.title = q.title || ''; }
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
function bankOf(id) { return BANKS.filter(function (x) { return x.id === id; })[0]; }
function renderSetup() {
  if (!student || !isEmail(student.email)) return renderLogin();
  EX = null; HIST = LSget(hk(), []); updateWho(); window.scrollTo(0, 0);
  var L = view.lock;
  var h = '<div class="card"><h1>📝 Chọn bài kiểm tra</h1>' + (L ? '<div class="note">📌 Đề do giáo viên giao' + (view.title ? ': <b>' + esc(view.title) + '</b>' : '') + ' – bạn chỉ cần bấm <b>Bắt đầu</b>.</div>' : '') +
    '<h3>1. Bộ từ vựng <span class="small muted">(chọn 1 hoặc nhiều bộ để làm đề kết hợp)</span></h3><div class="grid2">' + BANKS.map(function (b) { return '<button class="pick' + (view.bs.indexOf(b.id) > -1 ? ' on' : '') + '" data-b="' + b.id + '"' + (L ? ' disabled' : '') + '>' + (view.bs.indexOf(b.id) > -1 ? '☑ ' : '☐ ') + b.name + '</button>'; }).join('') + '</div>' +
    '<div id="scope"></div>' +
    '<h3>3. Loại kiểm tra</h3><div class="grid2">' + TYPES.map(function (t) { return '<button class="pick' + (view.t === t.id ? ' on' : '') + '" data-t="' + t.id + '"' + (L ? ' disabled' : '') + '><b>' + t.name + '</b><br><span class="small muted">' + t.d + '</span></button>'; }).join('') + '</div>' +
    '<h3>4. Số câu</h3><div class="row">' + [15, 25, 40].map(function (n) { return '<button class="pick' + (view.n === n ? ' on' : '') + '" data-n="' + n + '" style="flex:1"' + (L ? ' disabled' : '') + '><b>' + n + ' câu</b><br><span class="small muted">≈ ' + Math.round(n * SEC / 60) + ' phút</span></button>'; }).join('') + '</div>' +
    '<div class="note small">⏱ Mỗi câu có <b>40 giây</b>, hết giờ tự chuyển câu và <b>không quay lại được</b>. Đề, thứ tự câu và đáp án được trộn ngẫu nhiên. Trong lúc làm bài không thoát trang, không mở ứng dụng khác.</div>' +
    '<button class="btn red big" id="go">▶ Bắt đầu làm bài</button>' + (L ? '' : '<button class="btn big" id="link" style="margin-top:8px">🔗 Giáo viên: lấy link đề này gửi cả lớp</button><button class="btn big" id="plan" style="margin-top:8px">📅 Giáo viên: lập lịch đề kiểm tra theo tuần</button>') + '</div>';
  if (HIST.length) h += '<div class="card"><h2>📊 Kết quả gần đây</h2>' + HIST.slice(-8).reverse().map(function (r) { return '<div class="hrow"><b>' + r.score + '</b>/10 · ' + esc(r.title) + '<br><span class="small muted">' + esc(r.at) + ' · ' + r.ok + '/' + r.n + ' câu đúng' + (r.viol ? ' · ⚠️ ' + r.viol + ' lần rời trang' : '') + '</span></div>'; }).join('') + '</div>';
  app.innerHTML = h;
  $$('[data-b]').forEach(function (b) { b.onclick = function () { var id = b.dataset.b, k = view.bs.indexOf(id); if (k > -1) { view.bs.splice(k, 1); view.g = view.g.filter(function (g) { return g.indexOf(id + ':') !== 0; }); } else view.bs.push(id); renderSetup(); }; });
  $$('[data-t]').forEach(function (b) { b.onclick = function () { view.t = b.dataset.t; renderSetup(); }; });
  $$('[data-n]').forEach(function (b) { b.onclick = function () { view.n = +b.dataset.n; renderSetup(); }; });
  $('#go').onclick = start;
  if ($('#link')) $('#link').onclick = function () { if (!view.bs.length) return toast('Chọn bộ từ vựng trước.'); copyText(testURL(view.bs, view.g, view.t, view.n, ''), 'Đã sao chép link đề!'); };
  if ($('#plan')) $('#plan').onclick = renderPlan;
  drawScope();
}
function testURL(bs, g, t, n, title) { return location.origin + location.pathname + '?b=' + bs.join(',') + (g.length ? '&g=' + g.join(',') : '') + '&t=' + t + '&n=' + n + (title ? '&title=' + encodeURIComponent(title) : ''); }
function copyText(u, msg) { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast(msg || 'Đã sao chép!'); }, function () { var t = document.createElement('textarea'); t.value = u; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); t.setSelectionRange(0, u.length); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(t); if (ok) toast(msg || 'Đã sao chép!'); else prompt('Sao chép nội dung này:', u); }); }
function drawScope() {
  var box = $('#scope');
  if (!view.bs.length) { box.innerHTML = '<h3>2. Phạm vi</h3><p class="muted small">Chọn bộ từ vựng ở trên trước.</p>'; return; }
  box.innerHTML = '<h3>2. Phạm vi</h3><p class="muted small">Đang tải bộ từ…</p>';
  Promise.all(view.bs.map(function (id) { return loadBank(bankOf(id)); })).then(function (GG) {
    var h = '<h3>2. Phạm vi kiểm tra – theo unit / chủ đề / bài <span class="small muted">(bộ nào không đánh dấu ô nào = lấy toàn bộ bộ đó)</span></h3>';
    view.bs.forEach(function (id, bi) {
      var G = GG[bi], tot = (function () { var u = {}; G.forEach(function (g) { g.items.forEach(function (it) { u[String(it.w).toLowerCase()] = 1; }); }); return Object.keys(u).length; })(), sel = view.g.filter(function (g) { return g.indexOf(id + ':') === 0; }).length;
      h += '<details class="bk"' + (view.bs.length === 1 || sel ? ' open' : '') + '><summary><b>' + bankOf(id).name + '</b> <span class="small muted">· ' + (sel ? sel + ' phần đã chọn' : 'toàn bộ ' + tot + ' từ') + '</span></summary>' + (view.lock ? '' : '<div class="row small" style="margin:4px 0"><a href="#" data-all="' + id + '">Chọn tất cả</a> · <a href="#" data-none="' + id + '">Bỏ chọn</a> · <input class="in fl" data-f="' + id + '" placeholder="Lọc nhanh: unit, chủ đề…" style="flex:1;padding:6px 10px;font-size:13px"></div>') +
        '<div class="scope">' + G.map(function (g) { return '<label class="gl"><input type="checkbox" value="' + g.id + '"' + (view.g.indexOf(g.id) > -1 ? ' checked' : '') + (view.lock ? ' disabled' : '') + '> ' + esc(g.label) + ' <span class="muted small">(' + g.items.length + ')</span></label>'; }).join('') + '</div></details>';
    });
    box.innerHTML = h;
    $$('.gl input', box).forEach(function (c) { c.onchange = function () { view.g = $$('.gl input:checked', box).map(function (x) { return x.value; }); }; });
    $$('[data-all]', box).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var id = a.dataset.all; view.g = view.g.filter(function (g) { return g.indexOf(id + ':') !== 0; }).concat(CACHE[id].map(function (g) { return g.id; })); drawScope(); }; });
    $$('[data-none]', box).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var id = a.dataset.none; view.g = view.g.filter(function (g) { return g.indexOf(id + ':') !== 0; }); drawScope(); }; });
    $$('[data-f]', box).forEach(function (f) { f.oninput = function () { var q = f.value.toLowerCase(); $$('.gl', f.closest('details')).forEach(function (l) { l.style.display = !q || l.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none'; }); }; });
  }, function (e) { box.innerHTML = '<p class="err">' + esc(e.message) + ' – kiểm tra mạng rồi tải lại trang.</p>'; });
}
/* ---------- Lập lịch đề kiểm tra theo tuần (giáo viên) ---------- */
function fmtD(d) { return ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
function renderPlan() {
  Promise.all(['ox', 'pw', 'gs'].map(function (id) { return loadBank(bankOf(id)); })).then(function (GG) {
    var OX = GG[0], PW = GG[1], GS = GG[2], P = LSget('kmt_plan', {}), mode = P.mode || 'ken';
    function opts(G, v) { return G.map(function (g, i) { return '<option value="' + i + '"' + (+v === i ? ' selected' : '') + '>' + esc(g.label.length > 70 ? g.label.slice(0, 70) + '…' : g.label) + '</option>'; }).join(''); }
    var d0 = P.d0 || new Date().toISOString().slice(0, 10), WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], tdays = P.td && P.td.length ? P.td : [4];
    app.innerHTML = '<div class="card"><button class="btn" id="bk">← Quay lại</button><h1 style="margin-top:12px">📅 Lịch đề kiểm tra theo tuần</h1>' +
      '<label class="f">Lớp</label><div class="row"><button class="pick' + (mode === 'ken' ? ' on' : '') + '" data-m="ken" style="flex:1"><b>KEN CLASSES</b><br><span class="small muted">Oxford + Pathways T6–T7–CN · Global T2–T5 · KT tối T5 & chiều T7</span></button><button class="pick' + (mode === 'vng' ? ' on' : '') + '" data-m="vng" style="flex:1"><b>THPT Võ Nguyên Giáp</b><br><span class="small muted">Oxford tuần lẻ · Global tuần chẵn của tháng</span></button></div>' +
      (mode === 'ken' ? '<div class="note small">Mỗi ngày 1 bài to (6 bài nhỏ) mỗi link. <b>Tối Thứ 5</b> kiểm tra Global Success T2–T5 của tuần đó; <b>chiều Thứ 7</b> kiểm tra Oxford + Pathways học kể từ buổi Thứ 7 trước.</div>'
        : '<div class="note small">Mỗi ngày 1 bài to (6 bài nhỏ). <b>Tuần lẻ</b> của tháng (ngày 1–7, 15–21, 29–31) học Oxford 3000; <b>tuần chẵn</b> (ngày 8–14, 22–28) học Global Success. Mỗi buổi kiểm tra gồm các bài to học kể từ buổi kiểm tra trước.</div>') +
      '<label class="f">Ngày học đầu tiên</label><input class="in" type="date" id="d0" value="' + d0 + '">' +
      '<label class="f">Oxford 3000 – học từ bài</label><select class="in" id="ox">' + opts(OX, P.ox || 0) + '</select>' +
      (mode === 'ken' ? '<label class="f">Pathways – học từ unit</label><select class="in" id="pw">' + opts(PW, P.pw || 0) + '</select>' : '') +
      '<label class="f">Global Success – học từ unit</label><select class="in" id="gs">' + opts(GS, P.gs || 0) + '</select>' +
      (mode === 'vng' ? '<label class="f">Buổi kiểm tra trong tuần (gặp lớp)</label><div class="row">' + [1, 2, 3, 4, 5, 6, 0].map(function (w) { return '<label class="gl" style="border:0;padding:4px 6px"><input type="checkbox" class="tdc" value="' + w + '"' + (tdays.indexOf(w) > -1 ? ' checked' : '') + '> ' + WD[w] + '</label>'; }).join('') + '</div>' : '') +
      '<label class="f">Số tuần</label><select class="in" id="wk">' + [4, 8, 12, 16].map(function (n) { return '<option' + ((P.wk || 4) === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
      '<label class="gl" style="border:0"><input type="checkbox" id="sat"' + (P.sat ? ' checked' : '') + '> Học sinh học xong bài của ngày kiểm tra <b>trước</b> giờ kiểm tra (tính luôn bài hôm đó vào đề)</label>' +
      '<label class="f">Số câu mỗi đề</label><select class="in" id="nq">' + [15, 25, 40].map(function (n) { return '<option' + ((P.nq || 25) === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
      '<button class="btn pri big" id="mk">Lập lịch</button><div id="out"></div></div>';
    $('#bk').onclick = renderSetup;
    $$('[data-m]').forEach(function (b) { b.onclick = function () { P.mode = b.dataset.m; LSset('kmt_plan', P); renderPlan(); }; });
    function lbl(G, id) { var g = G.filter(function (x) { return x.id === id; })[0]; return g ? g.label.split(' (')[0].split(' – ')[0].replace(/^Phần \d+ · /, '') : id; }
    $('#mk').onclick = function () {
      P = { mode: mode, d0: $('#d0').value, ox: +$('#ox').value, pw: $('#pw') ? +$('#pw').value : (P.pw || 0), gs: +$('#gs').value, wk: +$('#wk').value, sat: $('#sat').checked, nq: +$('#nq').value, td: $$('.tdc').length ? $$('.tdc:checked').map(function (c) { return +c.value; }) : (P.td || [4]) };
      if (mode === 'vng' && !P.td.length) return toast('Chọn ít nhất 1 buổi kiểm tra trong tuần.');
      LSset('kmt_plan', P); if (!P.d0) return toast('Chọn ngày bắt đầu.');
      var p = P.d0.split('-'), start = new Date(+p[0], +p[1] - 1, +p[2]), end = new Date(start); end.setDate(start.getDate() + P.wk * 7);
      var oi = P.ox, pi = P.pw, gi = P.gs, acc = { ox: [], pw: [], gs: [] }, rows = [];
      function emit(d, when, keys) {
        var bs = [], g = [], parts = [];
        keys.forEach(function (k) { if (acc[k].length) { bs.push(k); g = g.concat(acc[k]); parts.push({ ox: 'Oxford ', pw: 'Pathways ', gs: 'Global Success ' }[k] + acc[k].map(function (id) { return lbl({ ox: OX, pw: PW, gs: GS }[k], id); }).join(', ')); acc[k] = []; } });
        if (bs.length) rows.push({ d: new Date(d), when: when, bs: bs, g: g, t: parts.join(' + ') });
      }
      function learn(k) { var G = { ox: OX, pw: PW, gs: GS }[k], i = { ox: oi, pw: pi, gs: gi }[k]; if (G[i]) { acc[k].push(G[i].id); if (k === 'ox') oi++; else if (k === 'pw') pi++; else gi++; } }
      for (var d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
        var w = d.getDay();
        if (mode === 'ken') {
          if (w >= 1 && w <= 4) learn('gs');
          if (w === 4) emit(d, 'Tối', ['gs']);
          if (w === 6 && !P.sat) emit(d, 'Chiều', ['ox', 'pw']);
          if (w === 5 || w === 6 || w === 0) { learn('ox'); learn('pw'); }
          if (w === 6 && P.sat) emit(d, 'Chiều', ['ox', 'pw']);
        } else {
          var isTest = P.td.indexOf(w) > -1, odd = Math.ceil(d.getDate() / 7) % 2 === 1;
          if (isTest && !P.sat) emit(d, 'Buổi học', ['ox', 'gs']);
          learn(odd ? 'ox' : 'gs');
          if (isTest && P.sat) emit(d, 'Buổi học', ['ox', 'gs']);
        }
      }
      var txt = [];
      $('#out').innerHTML = '<h3>Lịch đề (' + rows.length + ' đề)</h3>' + rows.map(function (r, k) {
        var title = 'Kiểm tra ' + fmtD(r.d), u = testURL(r.bs, r.g, 'mix', P.nq, title);
        txt.push('📝 ' + title + ' (' + r.when.toLowerCase() + '): ' + r.t + '\n' + u);
        return '<div class="hrow"><b>' + fmtD(r.d) + ' · ' + r.when + '</b><br><span class="small">' + esc(r.t) + '</span><div class="row" style="margin-top:6px"><button class="btn" data-cp="' + k + '">🔗 Sao chép link</button><a class="btn" href="' + esc(u) + '" target="_blank">Xem thử</a></div></div>';
      }).join('') + '<button class="btn pri big" id="cpall">📋 Sao chép cả lịch (dán vào nhóm Zalo)</button>';
      $$('[data-cp]').forEach(function (b) { b.onclick = function () { copyText(txt[+b.dataset.cp].split('\n')[1], 'Đã sao chép link đề!'); }; });
      $('#cpall').onclick = function () { copyText(txt.join('\n\n'), 'Đã sao chép cả lịch!'); };
    };
  });
}
/* ---------- Tạo đề ---------- */

function alts(w) { return String(w).split(/\s*[,/;]\s*|\s+or\s+/).map(function (x) { return x.replace(/\(.*?\)/g, '').trim(); }).filter(Boolean); }
function norm(s, lang) { s = String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[.!?。]+$/, '').replace(/\s+/g, ' ').trim(); return s; }
function noAcc(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function gapOf(it) { var m = /\{([^}]+)\}/.exec(it.ex || ''); return m ? { sent: it.ex.replace(/\{[^}]+\}/, '_____'), ans: m[1], full: it.ex.replace(/[{}]/g, '') } : null; }
function toneless(s) { return noAcc(String(s || '').toLowerCase()).replace(/ü/g, 'v').replace(/[^a-z]/g, ''); }
function zw(o) { return esc(o.w) + (o.lang === 'zh' && o.py ? '<small class="py">' + esc(o.py) + '</small>' : ''); }
function hide(it, s) { var w = alts(it.w)[0]; return w ? String(s).split(w).join('…') : s; }
function start() {
  if (!view.bs.length) return toast('Chọn bộ từ vựng trước nhé.');
  Promise.all(view.bs.map(function (id) { return loadBank(bankOf(id)); })).then(function (GG) {
    var G = [].concat.apply([], GG), seen = {}, pool = [];
    var sel = G.filter(function (g) { var id = g.id.split(':')[0], mine = view.g.filter(function (x) { return x.indexOf(id + ':') === 0; }); return !mine.length || mine.indexOf(g.id) > -1; });
    sel.forEach(function (g) { g.items.forEach(function (it) { var k = it.lang + it.w.toLowerCase(); if (!seen[k] && it.w && it.vi) { seen[k] = 1; pool.push(it); } }); });
    if (pool.length < 8) return toast('Phạm vi quá ít từ, hãy chọn thêm.');
    var all = []; G.forEach(function (g) { all = all.concat(g.items); });
    var n = view.n, plan = [];
    if (view.t === 'mix') { var m = Math.round(n * .36), t = Math.round(n * .2), p = Math.round(n * .16); for (var i = 0; i < m; i++) plan.push(['mcq1', 'mcq2', 'mcq3'][i % 3]); for (i = 0; i < t; i++) plan.push('tf'); for (i = 0; i < p; i++) plan.push('match'); while (plan.length < n) plan.push(plan.length % 2 ? 'es1' : 'es2'); }
    else for (var j = 0; j < n; j++) plan.push(view.t === 'mcq' ? ['mcq1', 'mcq2', 'mcq3'][j % 3] : view.t === 'essay' ? ['es1', 'es2'][j % 2] : view.t);
    var bag = shuffle(pool), bi = 0;
    function next() { if (bi >= bag.length) { bag = shuffle(pool); bi = 0; } return bag[bi++]; }
    function others(it, k, f) { var o = [], s = {}; s[it[f].toLowerCase()] = 1; shuffle((pool.length >= 12 ? pool : all).filter(function (x) { return x.lang === it.lang; })).some(function (x) { var v = (x[f] || '').toLowerCase(); if (!s[v] && v) { s[v] = 1; o.push(x); } return o.length >= k; }); return o; }
    var Q = shuffle(plan).map(function (ty) {
      var it = next(), g;
      if ((ty === 'mcq3' || ty === 'es2') && !(g = gapOf(it))) { for (var k = 0; k < 30 && !(g = gapOf(it)); k++) it = next(); if (!g) ty = ty === 'mcq3' ? 'mcq1' : 'es1'; }
      if (ty === 'mcq1') return { ty: ty, it: it, opts: shuffle([it].concat(others(it, 3, 'vi'))), f: 'vi' };
      if (ty === 'mcq2') return { ty: ty, it: it, opts: shuffle([it].concat(others(it, 3, 'w'))), f: 'w' };
      if (ty === 'mcq3') return { ty: ty, it: it, g: g, opts: shuffle([it].concat(others(it, 3, 'w'))), f: 'w' };
      if (ty === 'tf') { var tr = Math.random() < .5, sh = tr ? it : others(it, 1, 'vi')[0]; return { ty: ty, it: it, shown: sh || it, truth: !sh || sh === it }; }
      if (ty === 'match') { var set = [it].concat(others(it, 3, 'vi')); return { ty: ty, it: null, lang: it.lang, set: set, right: shuffle(set) }; }
      if (ty === 'es1') return { ty: ty, it: it };
      return { ty: ty, it: it, g: g };
    });
    var title = view.title || (view.bs.map(function (id) { return bankOf(id).name.replace(/^\S+\s/, ''); }).join(' + ') + ' · ' + (view.g.length ? view.g.length + ' phần' : 'toàn bộ') + ' · ' + TYPES.filter(function (t) { return t.id === view.t; })[0].name.replace(/^\S+\s/, '') + ' ' + n + ' câu');
    EX = { Q: Q, i: 0, ans: [], pts: [], t0: Date.now(), title: title, viol: 0, lang: 'en' };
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
  EX.lang = (it && it.lang) || q.lang || 'en';
  var lbl = { mcq1: 'Chọn nghĩa đúng của từ', mcq2: 'Chọn từ có nghĩa sau', mcq3: 'Chọn từ phù hợp điền vào chỗ trống', tf: 'Đúng hay sai?', match: 'Ghép mỗi từ với nghĩa đúng (chạm từ rồi chạm nghĩa)', es1: 'Tự luận – viết từ có nghĩa sau', es2: 'Tự luận – viết từ còn thiếu trong câu' }[q.ty];
  h += '<div class="qtype">' + lbl + '</div>';
  if (q.ty === 'mcq1' || q.ty === 'mcq2' || q.ty === 'mcq3') {
    h += q.ty === 'mcq1' ? '<div class="qw ' + EX.lang + '">' + zw(it) + (it.pos ? ' <span class="pos">' + esc(it.pos) + '</span>' : '') + '</div>' : q.ty === 'mcq2' ? '<div class="qv">' + esc(it.vi) + '</div>' : '<div class="qs ' + EX.lang + '">' + esc(q.g.sent) + '</div>' + (it.exv ? '<p class="muted small center">' + esc(it.exv) + '</p>' : '');
    h += '<div class="opts">' + q.opts.map(function (o, k) { return '<button class="opt ' + (q.f === 'w' ? EX.lang : '') + '" data-k="' + k + '"><span class="k">' + 'ABCD'[k] + '</span>' + (q.f === 'w' ? zw(o) : esc(o[q.f])) + '</button>'; }).join('') + '</div>';
  } else if (q.ty === 'tf') {
    h += '<div class="qw ' + EX.lang + '">' + zw(it) + '</div><div class="muted center">có nghĩa là</div><div class="qv">“' + esc(q.shown.vi) + '”</div><div class="row"><button class="btn big tfb ok2" data-v="1" style="flex:1">✓ Đúng</button><button class="btn big tfb bad2" data-v="0" style="flex:1">✗ Sai</button></div>';
  } else if (q.ty === 'match') {
    h += '<div class="match">' + shuffle(q.set).map(function (w, k) { return '<button class="mt ' + EX.lang + '" data-s="L" data-i="' + q.set.indexOf(w) + '" style="grid-column:1;grid-row:' + (k + 1) + '">' + zw(w) + '</button>'; }).join('') + q.right.map(function (w, k) { return '<button class="mt" data-s="R" data-i="' + q.set.indexOf(w) + '" style="grid-column:2;grid-row:' + (k + 1) + ';font-size:14px">' + esc(w.vi) + '</button>'; }).join('') + '</div><button class="btn pri big" id="sub" style="margin-top:12px">Nộp câu này</button>';
  } else {
    var first = alts(q.ty === 'es2' ? q.g.ans : it.w)[0] || '';
    h += q.ty === 'es1' ? '<div class="qv">' + esc(it.vi) + (it.pos ? ' <span class="pos">' + esc(it.pos) + '</span>' : '') + '</div>' : '<div class="qs ' + EX.lang + '">' + esc(q.g.sent) + '</div>' + (it.exv ? '<p class="muted small center">' + esc(it.exv) + '</p>' : '<p class="muted small center">Nghĩa: ' + esc(it.vi) + '</p>');
    h += '<p class="small muted center">Gợi ý: bắt đầu bằng <b class="' + EX.lang + '">' + esc(EX.lang === 'zh' ? (it.py || '').charAt(0) + '…' : first.charAt(0)) + '</b> · ' + (EX.lang === 'zh' ? first.length + ' chữ Hán · gõ <b>chữ Hán</b> hoặc <b>pinyin</b> (không cần dấu thanh)' : EX.lang === 'ko' ? first.length + ' âm tiết' : first.replace(/\s/g, '').length + ' chữ cái') + '</p>' +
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
      var v = norm(inp.value), ok = keys.some(function (k) { return norm(k) === v; }) || (EX.lang === 'zh' && /[a-z]/i.test(v) && (it.py || '').split('/').some(function (p) { return toneless(p) === toneless(v); }) && (q.ty === 'es1' || q.g.ans === it.w)), near = !ok && EX.lang === 'fr' && keys.some(function (k) { return noAcc(norm(k)) === noAcc(v); });
      fin(ok ? 1 : near ? .5 : 0, inp.value.trim() || '(bỏ trống)', keys[0] + (EX.lang === 'zh' && it.py ? ' [' + it.py + ']' : '') + (near ? ' (sai dấu: được nửa điểm)' : ''));
    }
    $('#sub').onclick = check; inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    if (EX.lang !== 'ko') setTimeout(function () { try { inp.focus(); } catch (e) {} }, 100);
    timer(check);
  }
}

/* ---------- Danh sách câu sai: sao chép gửi Zalo + bảng chép phạt ---------- */
var WTXT = '', PTXT = '';
function wWord(it) { return it.w + (it.py || (it.lang === 'ko' || it.lang === 'zh') && it.ipa ? ' [' + (it.py || it.ipa) + ']' : '') + (it.pos ? ' (' + it.pos + ')' : ''); }
function wrongCard(wrong, r) {
  var st = student || {}, seen = {}, words = [];
  wrong.forEach(function (a) { (a.q.it ? [a.q.it] : (a.q.set || [])).forEach(function (it) { if (it && !seen[it.w]) { seen[it.w] = 1; words.push(it); } }); });
  var head = '📝 MINI TEST TỪ VỰNG – ' + r.title + '\n👤 ' + (st.name || '') + ' · STT ' + (st.sid || '') + ' · Lớp ' + (st.cls || '') + ' · ' + (st.school || '') + '\n🕒 ' + r.at + ' · ' + r.mins + ' phút' + (r.viol ? ' · ⚠️ ' + r.viol + ' lần rời trang' : '') + '\n🎯 Điểm: ' + String(r.score).replace('.', ',') + '/10 (' + r.ok + '/' + r.n + ' câu đúng)';
  var lines = wrong.map(function (a, k) { var q = a.q, i = EX.ans.indexOf(a) + 1; return k + 1 + '. Câu ' + i + ': ' + (q.it ? (q.g ? q.g.sent.replace(/\s+/g, ' ') : wWord(q.it)) : 'Ghép nối: ' + (q.set || []).map(function (x) { return x.w; }).join(', ')) + '\n   ✗ Em chọn: ' + (a.your || '(bỏ trống)') + '\n   ✓ Đáp án: ' + a.right; });
  var pun = words.map(function (it, k) { return k + 1 + '. ' + wWord(it) + ' = ' + it.vi; });
  WTXT = head + '\n\n' + (wrong.length ? '❌ CÁC CÂU SAI (' + wrong.length + '):\n' + lines.join('\n') + '\n\n✍️ TỪ CẦN CHÉP PHẠT (' + words.length + ' từ):\n' + pun.join('\n') : '✅ Không sai câu nào!');
  PTXT = '✍️ TỪ CẦN CHÉP PHẠT – ' + (st.name || '') + ' – ' + r.title + '\n' + pun.join('\n');
  if (!wrong.length) return '<div class="card"><h2>✅ Không sai câu nào!</h2><p class="small muted">Vẫn có thể gửi kết quả cho giáo viên.</p><button class="btn pri" id="cpres" style="width:100%">📋 Sao chép kết quả gửi Zalo</button></div>';
  return '<div class="card"><h2>❌ Các câu sai &amp; từ cần chép phạt</h2>' +
    '<p class="small muted">Bấm nút để sao chép, rồi mở Zalo dán (giữ ngón tay vào ô chat → Dán) gửi giáo viên.</p>' +
    '<div class="row"><button class="btn pri" id="cpres" style="flex:1">📋 Sao chép kết quả + câu sai</button><button class="btn" id="cppun" style="flex:1">✍️ Chỉ sao chép từ chép phạt</button></div>' +
    '<table class="pun"><tr><th>#</th><th>Từ</th><th>Nghĩa</th></tr>' + words.map(function (it, k) { return '<tr><td>' + (k + 1) + '</td><td class="' + (it.lang || '') + '"><b>' + esc(it.w) + '</b>' + (it.py || ((it.lang === 'ko' || it.lang === 'zh') && it.ipa) ? '<br><small>' + esc(it.py || it.ipa) + '</small>' : '') + (it.pos ? ' <small class="muted">(' + esc(it.pos) + ')</small>' : '') + '</td><td>' + esc(it.vi) + '</td></tr>'; }).join('') + '</table>' +
    '<details style="margin-top:8px"><summary class="small">Xem nội dung sẽ gửi</summary><pre class="wtxt">' + esc(WTXT) + '</pre></details></div>';
}
function bindWrong() {
  if ($('#cpres')) $('#cpres').onclick = function () { copyText(WTXT, 'Đã sao chép! Mở Zalo và dán gửi giáo viên nhé.'); };
  if ($('#cppun')) $('#cppun').onclick = function () { copyText(PTXT, 'Đã sao chép danh sách từ chép phạt!'); };
}
function finish() {
  clearInterval(TM);
  var n = EX.Q.length, sum = EX.pts.reduce(function (a, b) { return a + b; }, 0), score = Math.round(sum / n * 100) / 10, ok = EX.pts.filter(function (p) { return p >= 1; }).length, mins = Math.round((Date.now() - EX.t0) / 6000) / 10;
  var d = new Date(), at = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
  HIST.push({ score: score, ok: ok, n: n, title: EX.title, at: at, viol: EX.viol }); LSset(hk(), HIST.slice(-100));
  var wrong = EX.ans.filter(function (a) { return a.pt < 1; });
  if (window.KT) { KT.ev('test', 'Mini test · ' + EX.title, score, { ok: ok, n: n, viol: EX.viol, mins: mins, nWrong: wrong.length, wrong: wrong.slice(0, 25).map(function (a) { return (a.q.it ? a.q.it.w : 'Ghép nối') + ' → ' + a.your; }), answers: EX.ans.map(function (a, i) { var q = a.q; var ok = a.pt >= 1; return (ok ? '✓ ' : a.pt > 0 ? '◐ ' : '✗ ') + 'Câu ' + (i + 1) + ' [' + (q.ty || '') + '] ' + (q.it ? q.it.w : 'Ghép nối ' + (q.set || []).map(function (x) { return x.w; }).join(', ')) + ' – HS: ' + (a.your || '(bỏ trống)') + (ok ? '' : ' · Đúng: ' + a.right); }) }); KT.sync(300); }
  app.innerHTML = '<div class="card center"><div class="muted">' + esc(EX.title) + '</div><div class="score">' + score.toLocaleString('vi-VN') + '<small>/10</small></div><h2>' + (score >= 9 ? '🏆 Xuất sắc!' : score >= 7 ? '👍 Khá tốt!' : score >= 5 ? '🙂 Đạt – cố thêm nhé!' : '📚 Cần ôn lại!') + '</h2><p>' + ok + '/' + n + ' câu đúng hoàn toàn · ' + mins + ' phút' + (EX.viol ? ' · <b style="color:var(--bad)">⚠️ ' + EX.viol + ' lần rời trang</b>' : '') + '</p>' +
    '<div class="row"><button class="btn pri" id="again" style="flex:1">🔀 Làm đề mới (trộn lại)</button><button class="btn" id="back" style="flex:1">Chọn bài khác</button></div></div>' +
    wrongCard(wrong, { title: EX.title, score: score, ok: ok, n: n, at: at, mins: mins, viol: EX.viol }) +
    '<div class="card"><h2>🔎 Xem lại bài làm</h2>' + EX.ans.map(function (a, i) { var q = a.q; return '<div class="rv ' + (a.pt >= 1 ? 'ok' : a.pt > 0 ? 'half' : 'bad') + '"><b>Câu ' + (i + 1) + '.</b> ' + esc(q.it ? (q.g ? q.g.sent : q.ty === 'mcq2' || q.ty === 'es1' ? q.it.vi : q.it.w + (q.ty === 'tf' ? ' = “' + q.shown.vi + '”?' : '')) : 'Ghép nối 4 cặp') + '<br><span class="small">Bạn chọn: <b>' + esc(a.your) + '</b>' + (a.pt < 1 ? ' · Đáp án: <b>' + esc(a.right) + '</b>' : ' ✓') + '</span></div>'; }).join('') + '</div>';
  if (window.KEN_PASS) { var pl = KEN_PASS.mount({ app: 'minitest', key: EX.title, title: 'Mini test · ' + EX.title, pct: score * 10, st: student }); if (pl) WTXT += '\n' + pl; }
  EX = null; bindWrong();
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
  active: function () { return !!(EX && student); },
  record: function (kind) { if (EX) EX.viol++; if (window.KT) KT.ev('viol', kind, ''); return EX ? EX.viol : 1; }
};
$('#logo').onclick = function () { if (EX && !confirm('Thoát bài đang làm? Bài sẽ không được tính.')) return; clearInterval(TM); renderSetup(); };
$('#who').onclick = function () { if (EX) return; if (confirm('Đổi thí sinh / đăng xuất?')) { LSset('kmt_student', null); student = null; updateWho(); renderLogin(); } };
parseURL(); updateWho(); renderSetup(); if (student) KT.sync(2000);
