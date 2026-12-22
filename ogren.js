/* Sözlüğüm — "Bugün" (günlük görevler) ve "Öğren" (alıştırmalar, okuma, YDS) bölümleri.
 * İçerik ders/*.js dosyalarında (window.DERS). Her şey cihazda, internet gerekmez. */
(() => {
'use strict';
const api = window.Backend, D = window.DERS || { units: [], mesajlar: [] };
const { $, $$, esc, ic, sentence, wrapWords, toast, go, setStats, synLine } = window.UI;
const SEV = { 1: 'Başlangıç', 2: 'Orta', 3: 'YDS' };
const TURLER = [
  ['gramer', 'Dilbilgisi', 'Konu anlatımı ve alıştırmalar'],
  ['kelime', 'Kelime setleri', 'Eş anlamlı kelime grupları'],
  ['okuma', 'Okuma parçaları', 'Paragrafı oku, soruları cevapla'],
  ['yds', 'YDS soru tipleri', 'Boşluk doldurma, cloze, cümle tamamlama, çeviri…'],
  ['ceviri', 'Çeviri pratiği', 'Cümleyi kendin çevir, anında kontrol et'],
];
const LET = 'ABCDE', TRC = /[çğıöşüÇĞİÖŞÜ]/;
// Sınırsız alıştırma: data/ex.json'daki gerçek cümlelerden her seferinde yeni sorular (engine.js → api.gen)
const GENS = [
  { k: 'benim', ad: 'Kendi kelimelerim', ac: 'Sözlüğüne eklediğin kelimeler, gerçek cümlelerde', i: 'cards' },
  { k: 'yds', ad: 'YDS kelimeleri', ac: 'Akademik kelimeler, her seferinde başka cümle', i: 'grad' },
  { k: 'es', ad: 'Eş anlamlılar', ac: 'Anlamca en yakın kelimeyi bul · önce senin kelimelerin', i: 'syn' },
  { k: 'edat', ad: 'Edatlar', ac: 'in · on · at · for · with · by…', i: 'pen' },
  { k: 'baglac', ad: 'Bağlaçlar', ac: 'because · although · while · unless…', i: 'pen' },
  { k: 'be', ad: 'am / is / are · was / were', ac: 'Özneye ve zamana uygun “be”', i: 'pen' },
  { k: 'do,have', ad: 'do / does / did · have / has / had', ac: 'Yardımcı fiiller ve olumsuzları', i: 'pen' },
  { k: 'karisik', ad: 'Karışık', ac: 'Hepsinden 10 soru', i: 'refresh' },
];
const GEN_OF = { 'g-be': 'be', 'g-present': 'do,be', 'g-past': 'be,do', 'g-perfect': 'have', 'g-pastcont': 'be,have', 'g-prep': 'edat', 'g-baglac': 'baglac' };
const genOf = u => u && (GEN_OF[u.id] || (u.tur === 'kelime' && u.gruplar ? 'set:' + u.id : null));
const P = () => api.prog(), today = () => api.dayKey();
const unitById = id => D.units.find(u => u.id === id);
const tl = s => String(s).toLocaleLowerCase('tr-TR');
const fmtE = e => esc(e || '').replace(/\*(.+?)\*/g, '<b>$1</b>');

/* ---------------- rastgelelik (tarihe bağlı olanlar iki telefonda aynı çıkar) */
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = hash(seed); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(a, r = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------- soruları hazırla */
function clozeCtx(u, n) {
  const sents = u.metin.join(' ').match(/[^.!?]+[.!?]+["”]?\s*/g) || [];
  const s = sents.find(x => x.includes(`(${n})----`)) || '';
  return s.trim().replace(`(${n})----`, '----').replace(/\(\d+\)----/g, '…').replace(/\[\[|\]\]/g, '');
}
function parseQ(u, arr, i) {
  const [s, spec, x] = arr; let q;
  if (spec[0] === '=') q = { t: 'yaz', s, a: spec.slice(1).split('/').map(v => v.trim()), e: x };
  else if (spec[0] === '~') q = { t: 'cev', s, a: spec.slice(1).trim(), k: String(x || '').split(/\s+/).filter(Boolean) };
  else {
    let o = spec.split('|').map(v => v.trim());
    // şıkları karıştır (doğru cevap hep A'da kalmasın); I–V gibi sıralı şıklar yerinde kalır.
    // Tarihe bağlı: aynı gün iki telefonda aynı sıra.
    if (!o.every(v => /^\*?[IVX]+$/.test(v))) o = shuffle(o, rng(`${u.id}:${i}:${today()}`));
    q = { t: 'mc', s, o: o.map(v => v.replace(/^\*/, '')), a: o.findIndex(v => v[0] === '*'), e: x };
  }
  q.id = `${u.id}:${i}`; q.u = u.id;
  const m = /^\((\d+)\)$/.exec(String(s).trim());
  if (m && u.metin) { q.b = +m[1]; q.ctx = clozeCtx(u, q.b); }
  else if (u.metin) q.p = u.id;
  return q;
}
function groupsOf(u) { return u.gruplar.map(([tr, ws]) => ({ tr, w: ws.split(',').map(x => x.trim()).filter(Boolean) })); }
function genKelime(u) {   // eş anlamlı setlerinden her açılışta farklı sorular üret
  const G = groupsOf(u), pick = a => a[Math.floor(Math.random() * a.length)];
  const others = gi => shuffle(G.map((_, j) => j).filter(j => j !== gi)).slice(0, 4).map(j => pick(G[j].w));
  let qs = [];
  G.forEach((g, gi) => g.w.forEach(w => {
    const syn = g.w.filter(x => x !== w); if (!syn.length) return;
    const c = pick(syn), o = shuffle([c, ...others(gi)]);
    qs.push({ t: 'mc', s: `“${w}” means ----.`, o, a: o.indexOf(c), e: `${w} = ${tl(g.tr)}. Aynı gruptakiler: ${syn.join(', ')}.`, id: `${u.id}:${w}`, u: u.id });
  }));
  qs = shuffle(qs).slice(0, u.adet || 12);
  for (const [s, ans, e] of shuffle(u.cumle || [])) {
    const gi = G.findIndex(g => g.w.includes(ans)); if (gi < 0) continue;
    const o = shuffle([ans, ...others(gi)]);
    qs.push({ t: 'mc', s, o, a: o.indexOf(ans), e: e || `${ans} = ${tl(G[gi].tr)}`, id: `${u.id}:c:${ans}`, u: u.id });
  }
  return qs;
}
const qsOf = u => u.tur === 'kelime' && u.gruplar ? genKelime(u) : (u.s || []).map((a, i) => parseQ(u, a, i));
function pool(filter) {   // tek başına sorulabilen çoktan seçmeli sorular (deneme, günün soruları)
  const out = [];
  for (const u of D.units) if ((u.tur === 'gramer' || u.tur === 'yds') && (!filter || filter(u)))
    (u.s || []).forEach((a, i) => { const q = parseQ(u, a, i); if (q.t === 'mc' && !q.p && q.a >= 0) out.push(Object.assign(q, { sev: u.sev })); });
  return out;
}

/* ---------------- ÖĞREN: liste */
let lSev = 0, S = null, timerT = null;
function renderHome() {
  S && S.timer && clearInterval(S.timer); S = null;
  const pr = P(), y = pr.y.length;
  const rec = u => pr.u[u.id];
  const card = u => {
    const r = rec(u), n = u.tur === 'kelime' ? (Math.min(u.adet || 12, groupsOf(u).reduce((a, g) => a + g.w.length, 0)) + (u.cumle || []).length) : (u.s || []).length;
    return `<button class="uc" data-u="${u.id}"><div class="uc-top"><span class="lv lv${u.sev}">${SEV[u.sev]}</span>${u.alt ? `<span class="uc-alt">${esc(u.alt)}</span>` : ''}${r ? `<span class="uc-best">${ic('check')}%${r.b}</span>` : ''}</div>
      <b>${esc(u.ad)}</b>${u.ozet ? `<small>${esc(u.ozet)}</small>` : ''}
      <div class="uc-foot"><span>${n} soru</span>${r ? `<span>${r.n}× çözüldü</span>` : '<span class="new">Yeni</span>'}</div>
      <div class="ubar"><i style="width:${r ? r.b : 0}%"></i></div></button>`;
  };
  const sect = ([k, ad, ac]) => {
    const us = D.units.filter(u => u.tur === k && (!lSev || u.sev === lSev));
    return us.length ? `<div class="sect" id="ls-${k}"><h3>${ad} <span class="h3s">${ac}</span></h3></div><div class="ugrid">${us.map(card).join('')}</div>` : '';
  };
  const g = api.day().gun;
  $('#l-view').innerHTML = `
    <div class="head"><div><h1>Öğren</h1><div class="lead">Konu anlatımı, alıştırmalar, okuma ve YDS soruları. Cevap verdiğin an doğrusunu görürsün; internet gerekmez.</div></div></div>
    <div class="spc">
      <button class="sp" data-sp="gun"><span class="spi">${ic('star')}</span><b>Günün 5 sorusu</b><small>${g ? `Bugün: ${g} doğru` : 'İkinizde de aynı sorular — kim daha çok yapacak?'}</small></button>
      <button class="sp" data-sp="deneme"><span class="spi">${ic('timer')}</span><b>Deneme sınavı</b><small>Karışık 20 soru, süre tutulur</small></button>
      <button class="sp${y ? '' : ' dim'}" data-sp="yanlis"><span class="spi">${ic('refresh')}</span><b>Yanlışlarım${y ? ` <em>${y}</em>` : ''}</b><small>${y ? 'Yanlış yaptığın soruları tekrar çöz' : 'Yanlış yaptığın sorular burada toplanır'}</small></button>
    </div>
    <div class="sect" id="ls-sinirsiz"><h3>Sınırsız alıştırma <span class="h3s">41 bin gerçek cümleden, her seferinde yeni sorular</span></h3></div>
    <div class="gcards">${GENS.map(g => { const s = (pr.gs || {})[g.k]; return `<button class="gc" data-g="${g.k}"><span class="gci">${ic(g.i)}</span><span class="gct"><b>${esc(g.ad)}</b><small>${esc(g.ac)}</small></span>${s ? `<span class="gcs">${s.n}<small>soru</small></span>` : ''}</button>`; }).join('')}</div>
    <div class="tools"><div class="seg" id="l-sev">${['Hepsi', 'Başlangıç', 'Orta', 'YDS'].map((t, i) => `<button data-v="${i}" class="${i === lSev ? 'on' : ''}">${t}</button>`).join('')}</div></div>
    ${TURLER.map(sect).join('')}`;
  $$('#l-sev button').forEach(b => b.onclick = () => { lSev = +b.dataset.v; renderHome(); });
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-g]'); if (g && g.closest('#l-view')) return startGen(g.dataset.g);
  const c = e.target.closest('.uc'); if (c) return openUnit(unitById(c.dataset.u));
  const s = e.target.closest('[data-sp]'); if (s) return special(s.dataset.sp);
});
async function bakSet() {
  const L = await api.lookups_set(), t = api.day();
  if (!L.qs.length) { t.bk = 1; api.progSave(); window.onTrack('bk'); go('today'); return toast(L.items.length ? 'Bu kelimelerden soru çıkmadı' : 'Sorulacak kelime kalmadı — hepsi sözlüğünde ya da soruldu'); }
  openSet({ id: '_bak', ad: L.label, lead: 'Hatırlıyor musun? Bilemediklerini sonunda tek dokunuşla sözlüğüne eklersin', qs: L.qs, mode: 'bak' });
}
function special(k) {
  if (k === 'bak') return bakSet();
  if (k === 'gun') return openSet({ id: '_gun', ad: 'Günün 5 sorusu', lead: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' · iki telefonda da aynı sorular', qs: gunSorulari(), mode: 'gun' });
  if (k === 'deneme') return openSet({ id: '_deneme', ad: 'Deneme sınavı', lead: 'Orta + YDS karışık · süre tutuluyor', qs: shuffle(pool(u => u.sev >= 2)).slice(0, 20), mode: 'deneme' });
  if (k === 'yanlis') {
    const y = P().y; if (!y.length) return toast('Henüz yanlış yaptığın soru yok');
    return openSet({ id: '_yanlis', ad: 'Yanlışlarım', lead: `${y.length > 40 ? `Toplam ${y.length}, ilk 40 · ` : ''}Doğru cevapladıkların listeden çıkar`, qs: y.slice(0, 40).map(m => m.q), mode: 'yanlis' });
  }
}
function gunSorulari() {
  const r = rng('gun' + today()), all = pool();
  const by = s => shuffle(all.filter(q => q.sev === s), r);
  const qs = [...by(1).slice(0, 2), ...by(2).slice(0, 2), ...by(3).slice(0, 1)];
  return qs.length >= 5 ? qs : shuffle(all, r).slice(0, 5);
}

/* ---------------- ÖĞREN: sınırsız alıştırma */
function ydsTargets() {   // YDS kelime listesi + Orta/YDS eş anlamlı setleri
  const out = [], seen = new Set(), add = (w, m) => { const k = String(w).toLowerCase(); if (w && m && !seen.has(k)) { seen.add(k); out.push({ w, m }); } };
  for (const [w, m] of D.kelimeler || []) add(w, m);
  for (const u of D.units) if (u.gruplar && u.sev >= 2) for (const g of groupsOf(u)) for (const w of g.w) add(w, tl(g.tr));
  return out;
}
const setTargets = u => groupsOf(u).flatMap(g => g.w.map(w => ({ w, m: tl(g.tr) })));
let SYN = null;   // eş anlamlı gruplar: aynı gruptaki iki kelime aynı soruda şık olmasın (ikisi de doğru olabilir)
function sameGroup(a, b) {
  if (!SYN) { SYN = new Map(); D.units.forEach(u => u.gruplar && groupsOf(u).forEach((g, gi) => g.w.forEach(w => { const k = w.toLowerCase(); if (!SYN.has(k)) SYN.set(k, new Set()); SYN.get(k).add(u.id + ':' + gi); }))); }
  const A = SYN.get(String(a).toLowerCase()), B = SYN.get(String(b).toLowerCase());
  return !!(A && B && [...A].some(x => B.has(x)));
}
async function myTargets() { return (await api.words()).filter(w => w.word && w.meaning).map(w => ({ w: w.word, m: w.meaning })); }
async function startGen(kind) {
  if (!kind) return;
  S && S.timer && clearInterval(S.timer); S = null;
  $('#l-view').innerHTML = `<div class="gen-load">${ic('refresh')}<b>Sorular hazırlanıyor…</b><small>41 bin gerçek cümle arasından, daha önce görmediklerin seçiliyor</small></div>`;
  $('#main').scrollTop = 0;
  await new Promise(r => setTimeout(r, 40));   // yazı ekrana çıksın (ilk seferde dizin kuruluyor)
  const pr = P(), seen = pr.sn || [], N = 10, info = GENS.find(g => g.k === kind);
  let qs = [], ad = info ? info.ad : 'Sınırsız alıştırma';
  try {
    if (kind === 'yds') qs = await api.gen('kelime', N, { targets: ydsTargets(), seen, same: sameGroup });
    else if (kind === 'es') {   // eş anlamlısını bul: önce sözlüğündeki kelimeler, sonra YDS, sonra yaygın kelimeler
      const mine = await myTargets();
      qs = await api.gen('es', N, { targets: mine.concat(ydsTargets()), first: mine.map(t => t.w) });
    } else if (kind.startsWith('set:')) {
      const u = unitById(kind.slice(4)); ad = (u ? u.ad.replace(/:.*/, '') : 'Kelime seti') + ' · gerçek cümleler';
      qs = u ? await api.gen('kelime', N, { targets: setTargets(u), seen, same: sameGroup }) : [];
    } else if (kind === 'benim' || kind === 'karisik') {
      const mine = await myTargets(), T = mine.length >= 8 ? mine : mine.concat(ydsTargets()), first = mine.map(t => t.w);
      if (kind === 'benim') {
        if (mine.length < 8) toast(mine.length ? 'Sözlüğünde az kelime var; YDS kelimeleriyle tamamladım' : 'Sözlüğün boş; şimdilik YDS kelimelerinden soruyorum');
        qs = await api.gen('kelime', N, { targets: T, seen, first, same: sameGroup, es: true });   // 2 soru: eş anlamlısını bul
      } else {
        const parts = await Promise.all([api.gen('kelime', 4, { targets: T, seen, first, same: sameGroup }), api.gen('edat', 2, { seen }), api.gen('baglac', 2, { seen }), api.gen('be,do,have', 2, { seen })]);
        qs = shuffle(parts.flat());
      }
    } else qs = await api.gen(kind, N, { seen });
  } catch (e) { console.error(e); }
  if (!qs.length) { toast('Soru üretilemedi'); return renderHome(); }
  pr.sn = seen.concat(qs.map(q => q.sid).filter(x => x != null)).slice(-3000); api.progSave();   // aynı cümle yakında tekrar gelmesin
  const es = kind === 'es';
  openSet({ id: '_g_' + kind, ad, lead: es ? 'WordNet eş anlamlılarından · her seferinde yeni sorular' : 'Gerçek cümlelerden · her seferinde yeni sorular',
    talimat: es ? 'Anlamca en yakın kelimeyi seç · altında kelimenin Türkçesi' : 'Boşluğa uyan kelimeyi seç · altındaki Türkçe cümlenin anlamı', qs, mode: 'gen', gen: kind });
}

/* ---------------- ÖĞREN: ünite / soru seti */
function openUnit(u) { if (u) openSet({ id: u.id, unit: u, ad: u.ad, lead: `${SEV[u.sev]}${u.alt ? ' · ' + u.alt : ''}`, qs: qsOf(u), mode: 'unit' }); }
function openSet(o) {
  S && S.timer && clearInterval(S.timer);
  S = Object.assign({ ans: 0, ok: 0, done: false, t0: Date.now() }, o);
  const u = o.unit, n = S.qs.length;
  if (!n) { toast('Bu bölümde soru yok'); return; }
  let top = '';
  if (u && u.ders) top += `<details class="ders card"${P().u[u.id] ? '' : ' open'}><summary>${ic('book')}Konu anlatımı</summary><div class="ders-in">${u.ders}</div></details>`;
  if (u && u.gruplar) top += `<div class="groups">${groupsOf(u).map(g => `<div class="grp"><h5>${esc(g.tr)}</h5><div class="gw">${g.w.map(w => `<span class="w" data-w="${esc(w)}">${esc(w)}</span>`).join('')}</div></div>`).join('')}</div>
    <div class="hint" style="margin:-4px 0 8px">${ic('star')}Kelimeye dokun, anlamını ve okunuşunu gör.</div>`;
  const passage = u && u.metin ? `<div class="passage card">${u.metinBaslik ? `<h4>${esc(u.metinBaslik)}</h4>` : ''}${u.metin.map((p, i) => `<p>${u.tur === 'okuma' ? `<i class="pn">${i + 1}</i>` : ''}${paraHTML(p)}${u.tur === 'okuma' ? ` <button class="speak xs" data-say="${esc(plainP(p))}" aria-label="Paragrafı dinle">${ic('vol')}</button>` : ''}</p>`).join('')}
    <div class="hint">${ic('star')}Bilmediğin kelimeye dokun.</div></div>` : '';
  const tal = (u && u.talimat) || o.talimat;
  const qsHTML = `${tal ? `<div class="talimat">${esc(tal)}</div>` : ''}<div class="qlist">${S.qs.map((q, i) => qHTML(q, i)).join('')}</div><div id="u-res"></div>`;
  $('#l-view').innerHTML = `
    <div class="ubar-top"><button class="back" id="u-back">${ic('back')}Öğren</button><div class="ut"><b>${esc(S.ad)}</b></div>
      <div class="ucount"><span id="u-cnt">0/${n}</span>${S.mode === 'deneme' ? `<span id="u-tm">0:00</span>` : ''}</div></div>
    <div class="u-head"><h1>${esc(S.ad)}</h1><div class="lead">${esc(S.lead || '')} · ${n} soru</div>${S.mode === 'unit' && genOf(u) ? `<button class="linkbtn" data-g="${genOf(u)}">${ic('refresh')}Bu konudan sınırsız soru</button>` : ''}</div>
    ${top}
    ${passage ? `<div class="u-split"><div class="u-left">${passage}</div><div class="u-right">${qsHTML}</div></div>` : qsHTML}`;
  $('#u-back').onclick = renderHome;
  $$('#l-view details.ders .en').forEach(el => el.innerHTML = sentence(el.innerHTML));
  if (S.mode === 'deneme') S.timer = setInterval(() => { const t = Math.floor((Date.now() - S.t0) / 1000), el = $('#u-tm'); if (el) el.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }, 1000);
  $('#main').scrollTop = 0;
}
const plainP = p => p.replace(/\[\[|\]\]/g, '').replace(/\(\d+\)----/g, '…');
function paraHTML(p) {
  return p.split(/(\[\[.+?\]\]|\(\d+\)----)/).map(t => {
    let m;
    if ((m = /^\[\[(.+)\]\]$/.exec(t))) return `<mark>${wrapWords(m[1])}</mark>`;
    if ((m = /^\((\d+)\)----$/.exec(t))) return `<span class="blank pb" data-b="${m[1]}">(${m[1]})</span>`;
    return wrapWords(t);
  }).join('');
}
function stemHTML(q) {
  const s = String(q.ctx || q.s), en = !TRC.test(s);
  const body = s.split('----').map(t => en ? wrapWords(t) : esc(t)).join('<span class="blank"></span>');
  return (q.b ? `<span class="bn">(${q.b})</span> ` : '') + body;
}
function qHTML(q, i) {
  const pas = q.p && !S.unit ? (() => { const u = unitById(q.p); return u ? `<details class="qpas"><summary>Parçayı göster: ${esc(u.ad)}</summary>${u.metin.map(p => `<p>${paraHTML(p)}</p>`).join('')}</details>` : ''; })() : '';
  let body = '';
  if (q.t === 'mc') {
    const long = q.o.some(o => o.length > 26);
    body = `<div class="opts${long ? ' long' : ''}${q.o.length === 2 ? ' two' : ''}">${q.o.map((o, j) => `<button class="opt" data-j="${j}"><b>${LET[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>`;
  } else if (q.t === 'yaz') {
    body = `<div class="yaz"><input class="note" placeholder="Boşluğa gelecek kelimeyi yaz" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><button class="btn pri chk">Kontrol</button></div>`;
  } else {
    body = `<div class="yaz cev"><textarea class="note ta" rows="2" placeholder="Türkçesini yaz…" autocorrect="off" spellcheck="false"></textarea><div class="yb"><button class="btn ghost skip">Bilmiyorum</button><button class="btn pri chk">Kontrol et</button></div></div>`;
  }
  const st = String(q.ctx || q.s), sayT = q.say != null ? q.say : TRC.test(st) || q.p ? '' : st.replace(/-{4}/g, '…');
  const say = sayT ? `<button class="speak xs" data-say="${esc(sayT)}" aria-label="Dinle">${ic('vol')}</button>` : '';
  const trl = q.tr ? `<div class="qtr"><i>TR</i><span>${esc(q.tr)}</span></div>` : '';
  return `<div class="q" data-i="${i}">${pas}<div class="qrow"><div class="qn">${i + 1}</div><div class="qb"><div class="qs">${stemHTML(q)} ${say}</div>${trl}${body}<div class="fb"></div></div></div></div>`;
}

/* ---------------- cevaplar: anında doğru/yanlış */
document.addEventListener('click', e => {
  if (!S || !e.target.closest('#l-view')) return;   // Tekrar sayfasının kendi soruları var
  const opt = e.target.closest('.opt'); if (opt) { const qe = opt.closest('.q'); return answerMC(qe, +opt.dataset.j); }
  const chk = e.target.closest('.q .chk'); if (chk) return answerText(chk.closest('.q'));
  const skip = e.target.closest('.q .skip'); if (skip) return answerText(skip.closest('.q'), true);
  const fl = e.target.closest('.q .flip-ok'); if (fl) return flipOk(fl.closest('.q'));
});
document.addEventListener('keydown', e => {
  if (!S || e.key !== 'Enter' || !e.target.closest('#l-view .q .yaz')) return;
  if (e.target.tagName === 'TEXTAREA' && e.shiftKey) return;
  e.preventDefault(); answerText(e.target.closest('.q'));
});
const qOf = qe => S.qs[+qe.dataset.i];
function answerMC(qe, j) {
  if (qe.classList.contains('done')) return;
  const q = qOf(qe), ok = j === q.a, opts = qe.querySelectorAll('.opt');
  qe.classList.add('done', ok ? 'ok' : 'no');
  opts[j].classList.add(ok ? 'right' : 'wrong'); if (!ok && opts[q.a]) opts[q.a].classList.add('right');
  fill(qe, q, q.o[q.a], ok);
  qe.querySelector('.fb').innerHTML = ok ? `<div class="fbx ok">${ic('check')}<div><b>Doğru!</b>${q.e ? `<p>${fmtE(q.e)}</p>` : ''}</div></div>`
    : `<div class="fbx no">${ic('x')}<div><b>Yanlış.</b> Doğrusu: <b>${LET[q.a]}) ${esc(q.o[q.a])}</b>${q.e ? `<p>${fmtE(q.e)}</p>` : ''}</div></div>`;
  record(q, ok);
}
const nrm = s => String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.!?,]+$/g, '').replace(/\s+/g, ' ').trim();
function answerText(qe, gaveUp = false) {
  if (qe.classList.contains('done')) return;
  const q = qOf(qe), inp = qe.querySelector('input,textarea'), val = inp.value.trim();
  if (!val && !gaveUp) { inp.focus(); toast('Önce cevabını yaz'); return; }
  let ok, html;
  if (q.t === 'yaz') {
    ok = q.a.some(a => nrm(a) === nrm(val));
    fill(qe, q, q.a[0], ok);
    html = ok ? `<div class="fbx ok">${ic('check')}<div><b>Doğru!</b>${q.e ? `<p>${fmtE(q.e)}</p>` : ''}</div></div>`
      : `<div class="fbx no">${ic('x')}<div><b>Yanlış.</b> Doğrusu: <b>${esc(q.a.join(' ya da '))}</b>${q.e ? `<p>${fmtE(q.e)}</p>` : ''}</div></div>`;
  } else {
    const hits = q.k.map(k => !gaveUp && tl(val).includes(tl(k)));
    ok = !gaveUp && hits.every(Boolean);
    const kw = q.k.length ? `<div class="kw">${q.k.map((k, i) => `<span class="${hits[i] ? 'y' : 'n'}">${hits[i] ? '✓' : '✗'} ${esc(k)}…</span>`).join('')}</div>` : '';
    html = `<div class="fbx ${ok ? 'ok' : 'no'}">${ic(ok ? 'check' : 'x')}<div><b>${ok ? 'Güzel! Anahtar kelimelerin hepsi var.' : gaveUp ? 'Örnek çeviri:' : 'Bazı anahtar kelimeler eksik.'}</b>
      <p class="model">${esc(q.a)}</p>${kw}${!ok && !gaveUp ? `<button class="btn ghost flip-ok">${ic('check')}Anlamı doğru, doğru say</button>` : ''}</div></div>`;
  }
  inp.disabled = true; qe.querySelectorAll('.yaz .btn').forEach(b => b.disabled = true);
  qe.classList.add('done', ok ? 'ok' : 'no'); qe.querySelector('.fb').innerHTML = html;
  record(q, ok);
}
function flipOk(qe) {
  const q = qOf(qe); qe.classList.replace('no', 'ok');
  qe.querySelector('.fbx').classList.replace('no', 'ok'); qe.querySelector('.flip-ok').remove();
  S.ok++; api.track('ok'); noteMistake(q, true); updCount(); if (S.done) finish(true);
}
function fill(qe, q, ans, ok) {
  const pieces = String(ans).split(' / ');
  qe.querySelectorAll('.qs .blank').forEach((b, i) => { b.textContent = pieces[i] ?? pieces[0]; b.classList.add('f', ok ? 'g' : 'r'); });
  const sp = qe.querySelector('.qs .speak'), st = String(q.ctx || q.s);
  if (sp && q.say == null && st.includes('----')) { let k = 0; sp.dataset.say = st.replace(/-{4}/g, () => pieces[k++] ?? pieces[0]); }
  if (q.b) $$(`.passage .blank[data-b="${q.b}"]`).forEach(b => { b.textContent = ans; b.classList.add('f', ok ? 'g' : 'r'); });
}
function noteMistake(q, ok) {
  const y = P().y, i = y.findIndex(m => m.id === q.id);
  if (ok) { if (i >= 0) y.splice(i, 1); }
  else if (i < 0) { y.unshift({ id: q.id, q: Object.assign({}, q), d: today() }); if (y.length > 300) y.length = 300; }
  api.progSave();
}
function record(q, ok) {
  S.ans++; if (ok) S.ok++;
  if (S.mode !== 'bak') noteMistake(q, ok);   // baktığın kelimeler "Yanlışlarım"a girmez; sonunda sözlüğe eklenebilir
  api.track('q'); if (ok) api.track('ok');
  updCount();
  if (S.ans >= S.qs.length) finish();
}
function updCount() { const c = $('#u-cnt'); if (c) c.innerHTML = `${S.ans}/${S.qs.length} · <b class="g">${S.ok}</b>`; }
function finish(again) {
  S.done = true; S.timer && clearInterval(S.timer);
  const n = S.qs.length, pct = Math.round(100 * S.ok / n), sec = Math.round((Date.now() - S.t0) / 1000);
  const pr = P();
  if (!again) {
    if (S.mode === 'unit') {
      const r = pr.u[S.id] || {};
      pr.u[S.id] = { b: Math.max(r.b || 0, pct), n: (r.n || 0) + 1, d: today(), s: `${S.ok}/${n}` };
      if (S.unit.tur === 'okuma') api.track('read');
    }
    if (S.mode === 'gun') { api.day().gun = `${S.ok}/${n}`; }
    if (S.mode === 'gen') { const g = pr.gs = pr.gs || {}, x = g[S.gen] = g[S.gen] || { n: 0, ok: 0 }; x.n += n; x.ok += S.ok; }
    api.progSave(); window.onTrack && window.onTrack('fin');
  } else if (S.mode === 'gun') { api.day().gun = `${S.ok}/${n}`; api.progSave(); }
  const wrong = S.qs.filter((q, i) => !$(`.q[data-i="${i}"]`).classList.contains('ok'));
  if (S.mode === 'bak') return finishBak(wrong);
  const msg = pct === 100 ? 'Kusursuz!' : pct >= 80 ? 'Çok iyi!' : pct >= 60 ? 'İyi gidiyorsun' : 'Biraz daha tekrar';
  const idx = S.unit ? D.units.indexOf(S.unit) : -1, next = idx >= 0 ? D.units.slice(idx + 1).find(u => u.tur === S.unit.tur) : null;
  $('#u-res').innerHTML = `<div class="card res">
    <div class="ring" style="--p:${pct}"><b>%${pct}</b></div>
    <div><h3>${msg}</h3><p>${n} sorudan <b>${S.ok}</b> doğru${S.mode === 'deneme' ? ` · ${Math.floor(sec / 60)} dk ${sec % 60} sn` : ''}.${wrong.length ? ' Yanlışların “Yanlışlarım” listesine eklendi.' : ''}</p>
    <div class="btn-row">
      ${S.mode === 'gun' ? `<button class="btn pri" id="r-share">${ic('share')}Sevgiline gönder</button>` : ''}
      ${S.mode === 'gen' ? `<button class="btn pri" id="r-more">${ic('refresh')}10 yeni soru</button>` : ''}
      ${wrong.length ? `<button class="btn ${S.mode === 'gun' || S.mode === 'gen' ? 'ghost' : 'pri'}" id="r-wrong">${ic('refresh')}Yanlışları tekrar çöz</button>` : ''}
      ${S.mode === 'unit' && genOf(S.unit) ? `<button class="btn ghost" id="r-gen">${ic('refresh')}Bu konudan sınırsız soru</button>` : ''}
      ${S.mode === 'unit' ? `<button class="btn ghost" id="r-again">Baştan çöz</button>` : ''}
      ${next ? `<button class="btn ghost nx" id="r-next"><span>Sonraki: ${esc(next.ad)}</span>${ic('arrow')}</button>` : `<button class="btn ghost" id="r-home">Öğren'e dön</button>`}
    </div></div></div>`;
  const b = id => $(id);
  b('#r-share') && (b('#r-share').onclick = () => shareText(`Bugün “Günün 5 sorusu”nda ${S.ok}/${n} yaptım${streak() ? `, ${streak()} gündür serimi bozmadım 🔥` : ''}! Aynı sorular sende de var, bakalım sen kaç yapacaksın 😊`));
  b('#r-wrong') && (b('#r-wrong').onclick = () => openSet({ id: S.id, unit: S.unit, ad: S.ad.replace(/ · yanlışlar$/, '') + ' · yanlışlar', lead: S.lead, qs: wrong, mode: S.mode === 'unit' || S.mode === 'tekrar' ? 'tekrar' : 'yanlis' }));
  b('#r-again') && (b('#r-again').onclick = () => openUnit(S.unit));
  b('#r-more') && (b('#r-more').onclick = () => startGen(S.gen));
  b('#r-gen') && (b('#r-gen').onclick = () => startGen(genOf(S.unit)));
  b('#r-next') && (b('#r-next').onclick = () => openUnit(next));
  b('#r-home') && (b('#r-home').onclick = renderHome);
  if (!again) setTimeout(() => $('#u-res').scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
}
function finishBak(wrong) {
  const n = S.qs.length, t = api.day();
  if (!t.bk) { t.bk = 1; api.lookups_done(S.qs.map(q => q.lk)); api.progSave(); window.onTrack && window.onTrack('bk'); }
  const ws = wrong.map(q => ({ en: q.lk, tr: q.lm }));
  $('#u-res').innerHTML = `<div class="card res bak-res">
    <div class="ring" style="--p:${Math.round(100 * S.ok / n)}"><b>${S.ok}/${n}</b></div>
    <div><h3>${ws.length ? (S.ok ? 'Bazıları aklında kalmış' : 'Hiçbiri aklında kalmamış') : 'Hepsini hatırladın!'}</h3>
    <p>${ws.length ? `Bilemediğin ${ws.length} kelimeyi sözlüğüne ekle; zamanı gelince Tekrar'da sorayım.` : 'Bu kelimeler aklında kalmış. Sözlüğe eklemeye gerek yok.'}</p>
    ${ws.length ? `<div class="bak-w">${ws.map(w => `<span class="chip"><b>${esc(w.en)}</b> <i>${esc(w.tr)}</i></span>`).join('')}</div>` : ''}
    <div class="btn-row">${ws.length ? `<button class="btn pri" id="bak-add">${ic('plus')}${ws.length === 1 ? 'Sözlüğüme ekle' : `${ws.length} kelimeyi sözlüğüme ekle`}</button>` : ''}
      <button class="btn ghost" id="bak-home">Bugün'e dön</button></div></div></div>`;
  $('#bak-home').onclick = () => go('today');
  $('#bak-add') && ($('#bak-add').onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    let st = null; for (const w of ws) st = await api.add_word(w.en, w.tr, '');
    setStats(st); b.outerHTML = `<span class="btn ok">${ic('check')}Eklendi — Tekrar'da sorulacak</span>`; toast(`${ws.length} kelime sözlüğüne eklendi`);
  });
  setTimeout(() => $('#u-res').scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
}
async function shareText(text) {
  if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('Mesaj kopyalandı — WhatsApp\'a yapıştırabilirsin'); } catch (e) { toast(text); }
}

/* ---------------- BUGÜN: günlük görevler */
const HEDEF = { hafif: { rv: 5, q: 8, read: 1 }, normal: { rv: 10, q: 15, read: 1 }, yogun: { rv: 20, q: 30, read: 2 } };
async function tasks() {
  const h = HEDEF[api.getSetting('hedef', 'normal')] || HEDEF.normal, t = api.day();
  if (t.dueN == null) {   // günün başında bir kez: bugün kaç kelimenin tekrar günü geldi, önceki günlerde baktığın kaç kelime var
    const s = await api.stats(), L = await api.lookups_pending(), y = api.dayKey(new Date(Date.now() - 864e5));
    t.dueN = s.due || 0; t.bkN = L.length; t.bkL = L.length && L.every(x => x.day === y) ? 'Dün baktığın kelimeler' : 'Son günlerde baktığın kelimeler';
    if (!t.mod || t.mod === 'rv' || !t.add) t.mod = t.dueN ? 'rv' : 'add';   // kelime eklemeye başlanmışsa günün görevi değişmesin
    api.progSave();
  }
  const rvH = Math.min(h.rv, t.dueN || 0);
  return [
    t.mod === 'rv' && rvH ? { k: 'rv', ad: 'Bugünkü tekrar', ac: t.dueN > rvH ? `Tekrar günü gelen ${t.dueN} kelimeden en az ${rvH} tanesi` : `Tekrar günü gelen ${t.dueN} kelime`, n: t.rv || 0, h: rvH, to: 'review', i: 'cards' }
      : { k: 'add', ad: 'Sözlüğüne kelime ekle', ac: 'Aklında kalmayan 3 kelime bul ve ekle', n: t.add || 0, h: 3, to: 'translate', i: 'plus' },
    ...(t.bkN ? [{ k: 'bk', ad: t.bkL, ac: t.bk ? 'Yaptın' : `${t.bkN} kelime — hatırlıyor musun?`, n: t.bk ? 1 : 0, h: 1, to: 'bak', i: 'clock' }] : []),
    { k: 'q', ad: 'Alıştırma çöz', ac: `${h.q} soru — istediğin konudan`, n: t.q || 0, h: h.q, to: 'learn', i: 'pen' },
    { k: 'read', ad: 'Okuma parçası', ac: h.read > 1 ? `${h.read} parça oku, soruları çöz` : 'Bir parça oku, soruları çöz', n: t.read || 0, h: h.read, to: 'okuma', i: 'book' },
    { k: 'gun', ad: 'Günün 5 sorusu', ac: t.gun ? `${t.gun} doğru yaptın` : 'İkinizde de aynı sorular', n: t.gun ? 1 : 0, h: 1, to: 'gun', i: 'star' },
    { k: 'gk', ad: 'Günün kelimesi', ac: 'Aşağıdaki kelimeye bak, öğren', n: t.gk ? 1 : 0, h: 1, to: 'gk', i: 'sun' },
  ];
}
function streak() {
  const g = P().g, d = new Date(); let n = 0;
  if (!(g[api.dayKey(d)] || {}).tam) d.setDate(d.getDate() - 1);
  while ((g[api.dayKey(d)] || {}).tam) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
async function checkDay() {
  const t = api.day(); if (t.tam) return;
  const ts = await tasks();
  if (ts.every(x => x.n >= x.h)) { t.tam = 1; api.progSave(); toast(`Bugünkü görevlerin hepsi tamam! ${streak()} günlük seri 🔥`); }
}
window.onTrack = () => { checkDay().then(() => { if ($('#p-today').classList.contains('on')) renderToday(); }); };

async function renderToday() {
  const ad = api.getSetting('ad', ''), hr = new Date().getHours();
  const sel = hr < 5 ? 'İyi geceler' : hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : hr < 23 ? 'İyi akşamlar' : 'İyi geceler';
  const ts = await tasks(), done = ts.filter(x => x.n >= x.h).length, sk = streak(), g = P().g, t = api.day();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const msgs = D.mesajlar || [], m = msgs.length ? msgs[hash('m' + today()) % msgs.length] : null;
  $('#t-view').innerHTML = `
    <div class="head"><div><h1>${sel}${ad ? `, ${esc(ad)}` : ''}</h1><div class="lead">${new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })} · bugün ${done}/${ts.length} görev tamam</div></div></div>
    ${ad ? '' : `<div class="card namebox"><div><b>Adın ne?</b><small>Seni adınla selamlayalım. Sadece bu telefonda kalır.</small></div><div class="nb"><input class="note" id="t-name" placeholder="Adın" autocomplete="given-name" enterkeyhint="done"><button class="btn pri" id="t-name-ok">Kaydet</button></div></div>`}
    <div class="tgrid">
      <div class="card streak">
        <div class="sk-n"><span class="flame${sk ? ' on' : ''}">${ic('flame')}</span><div><b>${sk}</b><small>günlük seri</small></div></div>
        <div class="week">${days.map(d => { const k = api.dayKey(d), x = g[k] || {}; const st = x.tam ? 'full' : (x.q || x.rv || x.add || x.read || x.gun || x.gk) ? 'half' : '';
          return `<div class="wd ${st}${k === today() ? ' now' : ''}"><i>${x.tam ? ic('check') : ''}</i><span>${['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'][d.getDay()]}</span></div>`; }).join('')}</div>
        <p class="muted small">Bütün görevleri bitirdiğin her gün seri bir artar. Atlarsan sıfırlanır.</p>
      </div>
      <div class="card tasks"><h3>Bugünkü görevler</h3>
        ${ts.map(x => { const ok = x.n >= x.h, p = Math.min(100, Math.round(100 * x.n / x.h));
          return `<button class="task${ok ? ' ok' : ''}" data-to="${x.to}"><span class="ti">${ic(ok ? 'check' : x.i)}</span><span class="tt"><b>${x.ad}</b><small>${esc(x.ac)}</small>
            ${x.h > 1 ? `<span class="tbar"><i style="width:${p}%"></i></span>` : ''}</span><span class="tn">${x.h > 1 ? `${Math.min(x.n, x.h)}/${x.h}` : ok ? 'Tamam' : ''}</span>${ok ? '' : ic('arrow')}</button>`; }).join('')}
      </div>
      <div class="card wod" id="t-wod"><div class="clbl">${ic('sun')}Günün kelimesi</div><div class="sk" style="height:40px;width:50%;margin-top:14px"></div></div>
      ${m ? `<div class="card msg"><div class="clbl">${ic('heart')}Günün mesajı</div><div class="mq">${wrapWords(m[0])} <button class="speak sm" data-say="${esc(m[0])}" aria-label="Dinle">${ic('vol')}</button></div><div class="mt">${esc(m[1])}</div></div>` : ''}
    </div>`;
  if (!ad) {
    const save = () => { const v = $('#t-name').value.trim(); if (!v) return; api.set_setting('ad', v); $('#s-name') && ($('#s-name').value = v); renderToday(); };
    $('#t-name-ok').onclick = save; $('#t-name').onkeydown = e => { if (e.key === 'Enter') save(); };
  }
  renderWod(t);
}
async function renderWod(t) {
  const K = D.kelimeler || [], pickK = K.length ? K[hash('k' + today()) % K.length] : null;
  const key = pickK ? pickK[0] : (await api.wordOfDay()).key, r = await api.lookup(key), el = $('#t-wod'); if (!el) return;
  if (pickK) r.tr = pickK[1];
  const ex = (r.examples || [])[0];
  el.innerHTML = `<div class="clbl">${ic('sun')}Günün kelimesi <span class="muted small">· ikinizde de aynı</span></div>
    <div class="hw"><h2>${esc(r.en)}</h2><button class="speak" data-say="${esc(r.en)}" aria-label="Dinle">${ic('vol')}</button></div>
    ${r.phonetic ? `<div class="ph">${esc(r.phonetic)}</div>` : ''}<div class="meaning">${esc(r.tr)}</div>
    ${synLine(r.en, 4)}
    ${ex ? `<div class="ex"><button class="speak sm" data-say="${esc(ex.en.replace(/<[^>]+>/g, ''))}" aria-label="Dinle">${ic('vol')}</button><div><div class="s">${sentence(ex.en)}</div><div class="tr">${esc(ex.tr)}</div></div></div>` : ''}
    <div class="btn-row">${t.gk ? `<span class="btn ok">${ic('check')}${r.inDict ? 'Sözlüğünde' : 'Tamam'}</span>` : `
      ${r.inDict ? '' : `<button class="btn pri" id="wod-add">${ic('plus')}Sözlüğe ekle</button>`}<button class="btn ghost" id="wod-know">${ic('check')}${r.inDict ? 'Tamam' : 'Biliyorum'}</button>`}
      <button class="btn ghost" data-look="${esc(r.en)}">Detay</button></div>`;
  const fin = () => { api.day().gk = 1; api.progSave(); window.onTrack('gk'); };
  $('#wod-add') && ($('#wod-add').onclick = async () => { setStats(await api.add_word(r.en, r.tr, '')); toast(`“${r.en}” sözlüğe eklendi`); fin(); });
  $('#wod-know') && ($('#wod-know').onclick = fin);
}
document.addEventListener('click', e => {
  const b = e.target.closest('.task'); if (!b) return;
  const to = b.dataset.to;
  if (to === 'gk') return $('#t-wod').scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (to === 'gun') { go('learn'); return special('gun'); }
  if (to === 'bak') { if (b.classList.contains('ok')) return; go('learn'); return special('bak'); }
  if (to === 'okuma') { go('learn'); lSev = 0; renderHome(); const s = $('#ls-okuma'); s && setTimeout(() => s.scrollIntoView({ behavior: 'smooth' }), 60); return; }
  go(to);
});

/* ---------------- ayarlar: ad + günlük hedef */
const sn = $('#s-name'), sh = $('#s-hedef');
if (sn) { sn.value = api.getSetting('ad', ''); sn.onchange = () => api.set_setting('ad', sn.value.trim()); }
if (sh) { sh.value = api.getSetting('hedef', 'normal'); sh.onchange = () => { api.set_setting('hedef', sh.value); }; }

window.Ogren = {
  show(p, again) {
    if (p === 'today') renderToday();
    if (p === 'learn' && (again || !S || S.done)) renderHome();
  },
};
})();
