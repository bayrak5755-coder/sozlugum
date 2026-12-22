/* İngilizce Sözlüğüm — arayüz */
(() => {
'use strict';
const api = window.Backend;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ic = n => `<svg><use href="#i-${n}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dec = (() => { const t = document.createElement('textarea'); return s => { t.innerHTML = s; return t.value; }; })();
let ST = { settings: {}, learnStreak: 5 }, cur = null, curFor = '', rid = 0, typeT = null, logT = null;

if (api.DESKTOP) document.body.classList.add('desktop');
if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) document.body.classList.add('standalone');

/* ---------------- cümleyi tıklanabilir kelimelere böl */
function wrapWords(text, extra = '') {
  return text.split(/([A-Za-z][A-Za-z'’]*(?:-[A-Za-z]+)*)/).map((t, i) => i % 2 ? `<span class="w${extra}" data-w="${esc(t)}">${esc(t)}</span>` : esc(t)).join('');
}
function sentence(raw) {
  const parts = String(raw).split(/(<b>|<\/b>)/); let inB = false, out = '', first = true;
  for (const p of parts) {
    if (p === '<b>') { inB = true; continue; } if (p === '</b>') { inB = false; continue; }
    let t = dec(p.replace(/<[^>]+>/g, '')); if (!t) continue;
    if (first) { t = t.replace(/^\s*([a-z])/, m => m.toUpperCase()); first = false; }
    out += wrapWords(t, inB ? ' t' : '');
  }
  if (!/[.?!"”]\s*$/.test(plain(raw))) out += '.';
  return out;
}
const plain = raw => dec(String(raw).replace(/<[^>]+>/g, ''));
const exampleHTML = e => `<div class="ex"><button class="speak sm" data-say="${esc(plain(e.en))}" aria-label="Dinle">${ic('vol')}</button>
  <div><div class="s">${sentence(e.en)}</div><div class="tr">${esc(e.tr)}</div></div></div>`;

/* ---------------- ses: SADECE düğmeye basınca */
const audio = new Audio(); let playingBtn = null;
function say(text, slow = false, btn = null) {
  if (!text) return;
  playingBtn && playingBtn.classList.remove('playing'); playingBtn = btn; btn && btn.classList.add('playing');
  const done = () => btn && btn.classList.remove('playing');
  api.speak(text, slow).then(url => {           // web'de konuşma bu çağrının içinde, dokunma anında başlar
    if (url) { audio.src = url; audio.play().catch(done); audio.onended = done; } else done();
  }).catch(done);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) { e.stopPropagation(); say(b.dataset.say, b.dataset.slow === '1', b.closest('.speak') || b); }
}, true);

/* ---------------- başlat */
(async () => {
  applyTheme(api.getSetting('theme', 'dark'));
  const d = await api.init(); ST = d;
  applyTheme(d.settings.theme || 'dark');
  setupVoices(d);
  bindToggle('#t-clip', 'clipboard'); bindToggle('#t-top', 'on_top');
  const dk = $('#t-dark'); dk.checked = (d.settings.theme || 'dark') === 'dark';
  dk.onchange = () => { const th = dk.checked ? 'dark' : 'light'; applyTheme(th); api.set_setting('theme', th); };
  setStats(d.stats); renderEmpty();
  $('#dict-info').textContent = 'Sözlük bu cihazda: ~48.000 İngilizce, ~43.000 Türkçe kelime, ~40.000 örnek cümle ve ~12.000 kelimenin eş anlamlıları. İnternet olmadan çalışır.';
  if (api.DESKTOP) { go('translate'); $('#q').focus(); } else go('today');
  netStatus();
  if ('serviceWorker' in navigator && !api.DESKTOP && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
function bindToggle(sel, key) { const el = $(sel); el.checked = !!ST.settings[key]; el.onchange = () => { ST.settings[key] = el.checked; api.set_setting(key, el.checked); }; }
function applyTheme(t) { document.documentElement.dataset.theme = t; document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#0a0c11' : '#f5f3ee'; }
function setStats(s) {
  $('#b-total').textContent = s.total; $('#b-learning').textContent = s.total - s.learned;
  $('#b-total').classList.toggle('zero', !s.total); $('#b-learning').classList.toggle('zero', !(s.total - s.learned));
  $$('.s-learned').forEach(e => e.textContent = s.learned); $$('.s-total').forEach(e => e.textContent = `${s.total} kelime`);
  $$('.s-hist').forEach(e => e.textContent = `${s.history} bakış`);
  $$('.s-bar').forEach(e => e.style.width = (s.total ? Math.round(100 * s.learned / s.total) : 0) + '%');
}
function netStatus() {
  const n = $('#net'), on = navigator.onLine;
  n.classList.toggle('off', !on);
  n.querySelector('span').textContent = on ? 'Çevrimiçi · sözlük cihazda' : 'İnternet yok · sözlük cihazda';
}
addEventListener('online', netStatus); addEventListener('offline', netStatus);

/* ---------------- ses seçimi */
function setupVoices(d) {
  const v = $('#voice'), hint = $('#voice-hint');
  if (d.desktop && d.voices) {
    v.innerHTML = Object.entries(d.voices).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
    v.value = d.settings.voice; v.onchange = () => api.set_setting('voice', v.value);
    hint.innerHTML = 'Doğal sesler internet gerektirir. İnternet yoksa Windows\'un kendi sesi kullanılır.'; hint.classList.add('on');
  } else {
    const fill = () => {
      const vs = api.webVoices();
      if (!vs.length) { v.innerHTML = '<option>Varsayılan İngilizce ses</option>'; return; }
      v.innerHTML = vs.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
      v.value = api.getSetting('webVoice', vs[0].id);
      const best = vs.some(x => /premium|enhanced|gelişmiş|natural/i.test(x.id));
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (ios && !best) {
        hint.innerHTML = '<b>Daha doğal ses için (bir kez, internetsiz de çalışır):</b><br>iPhone Ayarlar › Erişilebilirlik › Seslendirilen İçerik › Sesler › İngilizce › <b>Ava (Premium)</b> ya da <b>Zoe (Premium)</b> indir. Sonra bu listeden seç.';
        hint.classList.add('on');
      } else hint.classList.remove('on');
    };
    fill(); window.onVoicesChanged = fill;
    v.onchange = () => api.set_setting('webVoice', v.value);
  }
  $('#voice-test').onclick = e => say('Hello! I will help you remember new words.', false, null);
}

/* ---------------- gezinme */
$$('nav button').forEach(b => b.onclick = () => go(b.dataset.p));
function go(p) {
  const same = page() === p;
  $$('nav button').forEach(b => { b.classList.toggle('on', b.dataset.p === p); b.classList.toggle('on2', (b.dataset.alt || '') === p); });
  $$('.page').forEach(s => s.classList.toggle('on', s.id === 'p-' + p));
  hideBubble(); closeSugg(); $('#main').scrollTop = 0;
  if (p === 'words') loadWords();
  if (p === 'history') loadHistory();
  if (p === 'review') nextCard();
  window.Ogren && window.Ogren.show(p, same);
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });
const page = () => $('.page.on').id.slice(2);

/* ---------------- ÇEVİR + öneriler */
const q = $('#q'), sugg = $('#sugg'), search = $('#search');
let sIdx = -1, sItems = [], sReq = 0;
q.addEventListener('input', () => {
  clearTimeout(typeT); clearTimeout(logT);
  const t = q.value.trim(); search.classList.toggle('has', !!q.value);
  updateSugg(t);
  if (!t) { cur = null; curFor = ''; renderEmpty(); return; }
  typeT = setTimeout(() => doLookup(t), 320);
});
q.addEventListener('focus', () => { if (q.value.trim()) updateSugg(q.value.trim()); });
q.addEventListener('blur', () => setTimeout(closeSugg, 160));
q.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' && sItems.length) { e.preventDefault(); setAct(Math.min(sIdx + 1, sItems.length - 1)); }
  else if (e.key === 'ArrowUp' && sItems.length) { e.preventDefault(); setAct(Math.max(sIdx - 1, -1)); }
  else if (e.key === 'Enter') {
    e.preventDefault();
    if (search.classList.contains('open') && sIdx >= 0) pick(sItems[sIdx].w);
    else if (matchMedia('(max-width:820px)').matches) { closeSugg(); q.blur(); }   // telefonda klavyedeki "Ara": klavyeyi kapat
    else addCurrent();
  }
  else if (e.key === 'Escape') { if (search.classList.contains('open')) closeSugg(); else clearQ(); }
});
$('#clear').onclick = () => { clearQ(); q.focus(); };
function clearQ() { q.value = ''; search.classList.remove('has'); cur = null; curFor = ''; closeSugg(); renderEmpty(); }
async function updateSugg(t) {
  const my = ++sReq;
  if (!t) return closeSugg();
  const items = await api.suggest(t, 8);
  if (my !== sReq) return;
  // sadece yazılanın kendisi tek seçenekse gösterme
  if (!items.length || (items.length === 1 && items[0].w.toLowerCase() === t.toLowerCase())) return closeSugg();
  sItems = items; sIdx = -1;
  const low = t.toLowerCase();
  sugg.innerHTML = items.map((it, i) => {
    const w = it.w, n = w.toLowerCase().startsWith(low) || w.toLocaleLowerCase('tr-TR').startsWith(t.toLocaleLowerCase('tr-TR')) ? t.length : 0;
    return `<div class="si" data-i="${i}"><span class="sw2"><b>${esc(w.slice(0, n))}</b>${esc(w.slice(n))}</span>
      <span class="sm">${esc(it.tr)}</span><span class="lg">${it.lang === 'en' ? 'EN' : 'TR'}</span></div>`;
  }).join('');
  if (document.activeElement === q) search.classList.add('open');
}
function setAct(i) { sIdx = i; $$('.si').forEach((e, k) => e.classList.toggle('act', k === i)); }
function closeSugg() { search.classList.remove('open'); sIdx = -1; }
sugg.addEventListener('mousedown', e => e.preventDefault());   // tıklarken input odağı kaybolmasın
sugg.addEventListener('click', e => { const s = e.target.closest('.si'); if (s) pick(sItems[+s.dataset.i].w); });
function pick(w) {
  q.value = w; search.classList.add('has'); closeSugg(); clearTimeout(typeT); doLookup(w);
  if (matchMedia('(max-width:820px)').matches) q.blur();
}

async function doLookup(t) {
  const my = ++rid;
  const r = await api.lookup(t);
  if (my !== rid || t !== q.value.trim()) return;
  cur = r; curFor = t;
  // yazılan kelime birebir bulunduysa ve kullanıcı listede gezinmiyorsa öneri listesini kapat
  if (!r.notFound && sIdx < 0 && sItems[0] && sItems[0].w.toLowerCase() === t.toLowerCase())
    setTimeout(() => { if (q.value.trim() === t && sIdx < 0) closeSugg(); }, 900);
  const online = navigator.onLine || api.DESKTOP;
  renderResult(r, online);
  logT = setTimeout(async () => { if (q.value.trim() === t && cur && !cur.notFound) setStats(await api.log(cur.en, cur.tr)); }, 2000);
  if (online) {
    const r2 = await api.enhance(t, r).catch(() => null);
    if (my !== rid || t !== q.value.trim()) return;
    if (r2) { cur = r2; renderResult(r2, false); }
    else { const l = $('#out .loading-line'); if (l) l.remove(); if (r.notFound) renderResult(r, false); }
  }
}
function renderEmpty() {
  const rec = ST.recent || [];
  $('#out').innerHTML = `<div class="card empty">
    <div class="big">Kelime defterin seni bekliyor</div>
    <p>Bir kelime yaz; anlamını, okunuşunu ve <b>cümle içinde</b> nasıl kullanıldığını gör.<br>Aklında kalmayanları sözlüğüne ekle.</p>
    <div class="tips">
      <div class="tip"><b>Kelimeye dokun</b>Örnek cümlelerdeki her kelimeye dokununca anlamı baloncukta çıkar.</div>
      <div class="tip"><b>İnternetsiz çalışır</b>Sözlük ve cümleler cihazında. İnternet varsa sonuçlar Google ile zenginleşir.</div>
      <div class="tip"><b>Kartlarla tekrar</b>Eklediğin kelimeler Tekrar bölümünde karşına çıkar.</div>
    </div>
    ${rec.length ? `<div class="recent"><div class="sect"><h3>Son baktıkların</h3></div><div class="chips">${rec.map(r => `<button class="chip" data-look="${esc(r.en)}">${esc(r.en)}</button>`).join('')}</div>
      <button class="linkbtn" data-go="history">${ic('clock')}Tüm geçmiş</button></div>` : ''}
  </div>`;
}
function renderResult(r, pending) {
  const noteVal = $('#note') && curFor === q.value.trim() ? $('#note').value : null;
  const srcLbl = r.offline ? 'çevrimdışı sözlük' : 'Google ile';
  if (r.notFound) {
    $('#out').innerHTML = `<div class="card result">
      <div class="dir"><i></i>${r.src === 'tr' ? 'Türkçe' : 'İngilizce'}</div>
      <div class="hw"><h2>${esc(r.en)}</h2>${r.src !== 'tr' ? `<button class="speak" data-say="${esc(r.en)}" aria-label="Dinle">${ic('vol')}</button>` : ''}</div>
      ${pending ? `<div class="loading-line"><span class="dotspin"></span>İnternetten aranıyor…</div>` :
        `<div class="alert info">${ic('wifi')}${navigator.onLine || api.DESKTOP ? 'Bu ifade sözlükte yok ve şu an çevrilemedi.' : 'Bu ifade çevrimdışı sözlükte yok. İnternet olunca tam çevirisi gelir.'}</div>`}
      ${r.words && r.words.length && r.src !== 'tr' ? `<div class="sect"><h3>Kelime kelime</h3><div class="wordline">${wrapWords(r.en)}</div><div class="hint">${ic('star')}Kelimelere dokun, anlamlarını gör.</div></div>` : ''}
    </div>`;
    return;
  }
  const senses = (r.senses || []).filter(s => s.tr.length);
  const shown = new Set([String(r.tr).toLowerCase()]); senses.forEach(s => s.tr.forEach(w => shown.add(w.toLowerCase())));
  const extra = (r.alts || []).map(([p, ws]) => [p, ws.filter(w => !shown.has(w.toLowerCase()))]).filter(a => a[1].length);
  const sensesHTML = senses.length && r.src !== 'tr' ? `<div class="sect"><h3>Anlamları</h3>${senses.slice(0, 6).map(s => `<div class="sense"><div class="p">${esc(s.pos)}</div>
      <div class="t">${esc(s.tr[0])}${s.tr.length > 1 ? `<span>, ${esc(s.tr.slice(1, 4).join(', '))}</span>` : ''}</div>${s.gloss ? `<div class="g">${esc(s.gloss)}</div>` : ''}</div>`).join('')}</div>` : '';
  const altsHTML = extra.length && r.src !== 'tr' ? `<div class="sect"><h3>${senses.length ? 'Diğer karşılıklar' : 'Diğer anlamları'}</h3>${extra.map(([p, ws]) => `<div class="pos"><b>${esc(p)}</b><div class="chips">${ws.map(w => `<span class="chip">${esc(w)}</span>`).join('')}</div></div>`).join('')}</div>` : '';
  const enAlts = r.en_alts && r.en_alts.length && r.en_alts[0][1].length ? `<div class="sect"><h3>Diğer İngilizce karşılıkları</h3>${r.en_alts.map(([p, ws]) => `<div class="pos">${p ? `<b>${esc(p)}</b>` : ''}<div class="chips">${ws.map(w => `<button class="chip" data-look="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`).join('')}</div>` : '';
  const exHTML = r.examples && r.examples.length ? `<div class="sect"><h3>Cümle içinde</h3>${r.examples.slice(0, 3).map(exampleHTML).join('')}<div class="hint">${ic('star')}Cümledeki herhangi bir kelimeye dokun, anlamını gör.</div></div>` : '';
  let alert = '';
  if (r.inDict) alert = `<div class="alert good">${ic('check')}Bu kelime zaten sözlüğünde${r.learned ? ' — öğrenildi olarak işaretli' : ''}.</div>`;
  else if (r.lookCount >= 2) alert = `<div class="alert warn">${ic('alert')}Bu kelimeye ${r.lookCount} kez baktın — aklında kalmıyor gibi, sözlüğe ekleyelim mi?</div>`;
  const rootHTML = r.root ? `<div><span class="root" data-look="${esc(r.root.word)}"><b>${esc(r.root.word)}</b> kelimesinin ${esc(r.root.kind)} ${ic('arrow')}</span></div>` : '';
  const also = r.alsoSelf && r.alsoSelf.senses.length ? `<div class="sect"><h3>“${esc(r.alsoSelf.word)}” kendi başına</h3>${r.alsoSelf.senses.map(s => `<div class="sense"><div class="p">${esc(s.pos)}</div><div class="t">${esc(s.tr.join(', '))}</div>${s.gloss ? `<div class="g">${esc(s.gloss)}</div>` : ''}</div>`).join('')}</div>` : '';
  const syn = api.syn(r.en, 8);   // eş anlamlılar: dokununca o kelimeye bakılır
  const synHTML = syn.length ? `<div class="sect es"><h3>Eş anlamlıları</h3>${syn.map(g => `<div class="pos">${g.pos ? `<b>${esc(g.pos)}</b>` : ''}<div class="chips">${g.items.map(x => `<button class="chip sy" data-look="${esc(x.w)}">${esc(x.w)}${x.tr ? `<i>${esc(x.tr)}</i>` : ''}</button>`).join('')}</div></div>`).join('')}</div>` : '';
  $('#out').innerHTML = `<div class="card result">
    <div class="dir"><i></i>${r.src === 'tr' ? 'Türkçe → İngilizce' : 'İngilizce → Türkçe'} <span class="src">· ${srcLbl}</span></div>
    <div class="hw"><h2>${esc(r.en)}</h2>
      <button class="speak" data-say="${esc(r.en)}" aria-label="Dinle">${ic('vol')}</button>
      <button class="speak slow" data-say="${esc(r.en)}" data-slow="1" aria-label="Yavaş dinle">0.7×</button></div>
    ${r.phonetic ? `<div class="ph">${esc(r.phonetic)}</div>` : ''}
    ${rootHTML}
    <div class="meaning">${esc(r.tr)}</div>
    ${r.fwPos ? `<div class="fwpos">${esc(r.fwPos)}</div>` : ''}
    ${r.definition && !senses.length ? `<div class="def">“${esc(r.definition)}”</div>` : ''}
    ${pending ? `<div class="loading-line"><span class="dotspin"></span>İnternetten daha fazlası getiriliyor…</div>` : ''}
    ${alert}
    ${synHTML}${exHTML}${sensesHTML}${altsHTML}${enAlts}${also}
    <div class="actions">
      ${r.inDict ? `<button class="btn ok" id="addb">${ic('check')}Sözlükte</button>` : `<button class="btn pri" id="addb">${ic('plus')}Sözlüğe ekle ${api.DESKTOP ? '<kbd>Enter</kbd>' : ''}</button>`}
      <input class="note" id="note" placeholder="Kendi notun ya da örnek cümlen (isteğe bağlı)" value="${esc(noteVal != null ? noteVal : (r.note || ''))}">
    </div></div>`;
  $('#addb').onclick = addCurrent;
  $('#note').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addCurrent(); } });
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-look]');
  if (c) { go('translate'); q.value = c.dataset.look; search.classList.add('has'); closeSugg(); doLookup(c.dataset.look); $('#main').scrollTop = 0; }
});
async function addCurrent() {
  const t = q.value.trim(); if (!t) return;
  if (!cur || curFor !== t) { await doLookup(t); if (!cur || curFor !== t) return; }
  if (cur.notFound) { toast('Önce çevirisi bulunmalı'); return; }
  const btn = $('#addb'); if (btn) btn.innerHTML = 'Ekleniyor…';
  const note = ($('#note') && $('#note').value.trim()) || '';
  const s = await api.add_word(cur.en, cur.tr, note);
  clearTimeout(logT); setStats(await api.log(cur.en, cur.tr)); setStats(s);
  cur = Object.assign({}, cur, { inDict: true, note, lookCount: 0 }); renderResult(cur, false);
  toast(`“${cur.en}” sözlüğe eklendi`);
}
window.onClipboard = t => { go('translate'); q.value = t; search.classList.add('has'); closeSugg(); doLookup(t); };

/* ---------------- BALONCUK */
const bub = $('#bubble'); let bubFor = null;
document.addEventListener('click', async e => {
  const w = e.target.closest('.w');
  if (!w) { if (!e.target.closest('#bubble')) hideBubble(); return; }
  e.stopPropagation();
  if (bubFor === w) { hideBubble(); return; }
  $$('.w.sel').forEach(x => x.classList.remove('sel')); w.classList.add('sel'); bubFor = w;
  const word = w.dataset.w.replace(/[’]/g, "'");
  const ctx = (w.closest('.ex') && w.closest('.ex').querySelector('.tr') || {}).textContent || '';
  bub.innerHTML = `<div class="bw"><b>${esc(word)}</b></div><div class="sk" style="height:20px;width:60%;margin-top:10px"></div><div class="sk" style="height:12px;width:85%;margin-top:8px"></div>`;
  placeBubble(w); bub.classList.add('on');
  const r = await api.quick(word.toLowerCase() === 'i' ? 'I' : word, ctx);
  if (bubFor !== w) return;
  if (!r.tr) { bub.innerHTML = `<div class="bw"><b>${esc(word)}</b><button class="speak sm" data-say="${esc(word)}">${ic('vol')}</button></div><div class="ba">Çevrimdışı sözlükte yok.</div>`; placeBubble(w); return; }
  const addWord = r.root ? r.root.word : word.toLowerCase();
  bub.innerHTML = `<div class="bw"><b>${esc(word)}</b><button class="speak sm" data-say="${esc(word)}" aria-label="Dinle">${ic('vol')}</button></div>
    ${r.pos || r.ctx ? `<div class="bp">${esc(r.pos)}${r.ctx ? `${r.pos ? ' · ' : ''}bu cümlede` : ''}</div>` : ''}<div class="bm">${esc(r.tr)}</div>
    ${r.alts.length ? `<div class="ba">${r.alts.map(esc).join(', ')}</div>` : ''}
    ${r.root ? `<div class="br">kök: <b>${esc(r.root.word)}</b> (${esc(r.root.kind)})</div>` : ''}
    <div class="bb"><button class="btn pri" id="bub-add">${ic('plus')}Ekle</button><button class="btn ghost" data-look="${esc(addWord)}">Detay</button></div>`;
  placeBubble(w);
  $('#bub-add').onclick = async () => {
    const b = $('#bub-add'); b.textContent = '…';
    const lk = await api.lookup(addWord);
    setStats(await api.add_word(addWord, lk.notFound ? r.tr : lk.tr, ''));
    b.outerHTML = `<span class="btn ok">${ic('check')}Eklendi</span>`; toast(`“${addWord}” sözlüğe eklendi`);
    if (page() === 'words') loadWords();
  };
}, false);
function placeBubble(w) {
  const r = w.getBoundingClientRect(), bw = Math.min(290, innerWidth - 24), bh = bub.offsetHeight || 150;
  let x = r.left + r.width / 2 - bw / 2; x = Math.max(12, Math.min(x, innerWidth - bw - 12));
  const up = r.top > bh + 24; bub.classList.toggle('up', up); bub.classList.toggle('down', !up);
  bub.style.left = x + 'px'; bub.style.top = (up ? r.top - bh - 14 : r.bottom + 14) + 'px';
  bub.style.setProperty('--ax', (r.left + r.width / 2 - x) + 'px');
}
function hideBubble() { bub.classList.remove('on'); bubFor = null; $$('.w.sel').forEach(x => x.classList.remove('sel')); }
$('#main').addEventListener('scroll', hideBubble, { passive: true });

/* ---------------- SÖZLÜĞÜM */
let wOnly = 'all', wq = '';
segment('#w-seg', v => { wOnly = v; loadWords(); });
$('#wq').addEventListener('input', e => { wq = e.target.value; loadWords(); });
const synLine = (word, max) => {   // ≈ recall · recollect — dokununca anlamı baloncukta
  const xs = api.syn(word, max).flatMap(g => g.items).slice(0, max);
  return xs.length ? `<div class="synl" title="Eş anlamlıları"><b>≈</b>${xs.map(x => `<span class="w" data-w="${esc(x.w)}">${esc(x.w)}</span>`).join('<i>·</i>')}</div>` : '';
};
async function loadWords() {
  await api.dataReady;
  const ws = await api.words(wq, wOnly); const n = ST.learnStreak;
  $('#w-lead').textContent = ws.length ? `${ws.length} kelime · her kelimenin cümle içindeki kullanımıyla` : '';
  if (!ws.length) { $('#w-grid').innerHTML = `<div class="card empty" style="grid-column:1/-1"><div class="big">${wq ? 'Sonuç yok' : 'Sözlüğün henüz boş'}</div><p>Çevir bölümünde aklında kalmayan kelimeleri sözlüğe ekle.</p></div>`; return; }
  $('#w-grid').innerHTML = ws.map(w => {
    const ex = w.examples && w.examples.length ? exampleHTML(w.examples[0]) : '';
    const dots = w.learned ? `<div class="dots"><em>${ic('check')}Öğrenildi</em></div>` : `<div class="dots" title="Tekrar ilerlemesi">${Array.from({ length: n }, (_, i) => `<i class="${i < w.streak ? 'f' : ''}"></i>`).join('')}</div>`;
    const altW = (w.alts || []).flatMap(a => a[1]).filter(x => x.toLowerCase() !== String(w.meaning).toLowerCase()).slice(0, 3);
    return `<div class="wc${w.learned ? ' learned' : ''}">
      <div class="top"><h4>${esc(w.word)}</h4><button class="speak sm" data-say="${esc(w.word)}" aria-label="Dinle">${ic('vol')}</button>${w.phonetic ? `<span class="ph">${esc(w.phonetic)}</span>` : ''}</div>
      <div class="m">${esc(w.meaning)}${altW.length ? ` <span>· ${esc(altW.join(', '))}</span>` : ''}</div>
      ${synLine(w.word, 4)}
      ${ex}
      ${w.note ? `<div class="usr">${ic('pen')}<span>${esc(w.note)}</span></div>` : ''}
      <div class="foot">${dots}
        ${w.examples && w.examples.length > 1 ? `<button class="ib" title="Başka örnek cümle" data-act="ex" data-id="${w.id}">${ic('refresh')}</button>` : ''}
        <button class="ib${w.learned ? ' on' : ''}" title="${w.learned ? 'Tekrar çalış' : 'Öğrendim'}" data-act="learn" data-id="${w.id}" data-v="${w.learned ? 0 : 1}">${ic('check')}</button>
        <button class="ib" title="Düzenle" data-act="edit" data-id="${w.id}" data-m="${esc(w.meaning)}" data-n="${esc(w.note || '')}" data-w="${esc(w.word)}">${ic('edit')}</button>
        <button class="ib del" title="Sil" data-act="del" data-id="${w.id}" data-w="${esc(w.word)}">${ic('trash')}</button>
      </div></div>`;
  }).join('');
}
$('#w-grid').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const id = +b.dataset.id;
  if (b.dataset.act === 'learn') { setStats(await api.set_learned(id, b.dataset.v === '1')); loadWords(); if (b.dataset.v === '1') toast('Öğrenildi olarak işaretlendi'); }
  if (b.dataset.act === 'del') {
    if (b.dataset.armed) { setStats(await api.delete_word(id)); loadWords(); toast(`“${b.dataset.w}” silindi`); }
    else { b.dataset.armed = 1; b.style.color = 'var(--bad)'; toast('Silmek için çöp kutusuna bir kez daha dokun'); setTimeout(() => { delete b.dataset.armed; b.style.color = ''; }, 2500); }
  }
  if (b.dataset.act === 'edit') openEdit(id, b.dataset.w, b.dataset.m, b.dataset.n);
  if (b.dataset.act === 'ex') { await api.refresh_examples(id); loadWords(); }
});
function openEdit(id, w, m, n) {
  $('#m-title').textContent = w; $('#m-meaning').value = m; $('#m-note').value = n; $('#modal').classList.add('on');
  $('#m-save').onclick = async () => { await api.update_word(id, $('#m-meaning').value.trim(), $('#m-note').value.trim()); $('#modal').classList.remove('on'); loadWords(); };
}
$('#m-cancel').onclick = () => $('#modal').classList.remove('on');
$('#modal').addEventListener('keydown', e => { if (e.key === 'Enter') $('#m-save').click(); if (e.key === 'Escape') $('#m-cancel').click(); });

/* ---------------- GEÇMİŞ */
let hMode = 'recent';
segment('#h-seg', v => { hMode = v; loadHistory(); });
$('#h-clear').onclick = async () => { if (confirm('Tüm geçmiş silinsin mi? Sözlüğün etkilenmez.')) { setStats(await api.clear_history()); ST.recent = []; loadHistory(); } };
async function loadHistory() {
  const hs = await api.history(hMode);
  if (!hs.length) { $('#h-list').innerHTML = `<div class="card empty"><div class="big">Henüz bir şeye bakmadın</div><p>Çevir bölümünde baktığın kelimeler burada birikir.</p></div>`; return; }
  $('#h-list').innerHTML = `<div class="list">${hs.map(h => `<div class="li">
    <div class="en" data-look="${esc(h.en)}">${esc(h.en)}</div><div class="trr">${esc(h.tr)}</div>
    <div class="c">${h.n > 1 ? `<b>${h.n}×</b> bakıldı` : '1×'}</div><div class="tm">${esc(h.looked_at)}</div>
    ${h.inDict ? `<span class="pill in">${ic('check')}Sözlükte</span>` : `<button class="pill add" data-add="${esc(h.en)}" data-tr="${esc(h.tr)}">${ic('plus')}Ekle</button>`}
  </div>`).join('')}</div>`;
}
$('#h-list').addEventListener('click', async e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  b.textContent = '…'; setStats(await api.add_word(b.dataset.add, b.dataset.tr, '')); toast(`“${b.dataset.add}” sözlüğe eklendi`); loadHistory();
});

/* ---------------- TEKRAR */
let rDir = 'en', rCard = null, rLast = null, flipped = false, sess = [0, 0];
segment('#r-seg', v => { rDir = v; nextCard(); });
$('#r-all').onchange = nextCard;
async function nextCard() {
  const w = await api.review_next($('#r-all').checked, rLast);
  rCard = w; flipped = false;
  if (!w) { $('#r-area').innerHTML = `<div class="card empty" style="max-width:720px;margin:0 auto"><div class="big">Çalışılacak kelime yok</div><p>Çevir bölümünden aklında kalmayan kelimeleri sözlüğe ekle,<br>sonra burada kartlarla tekrar et.</p></div>`; return; }
  rLast = w.id; const n = ST.learnStreak;
  const front = rDir === 'en' ? `<h2>${esc(w.word)}</h2>${w.phonetic ? `<div class="ph">${esc(w.phonetic)}</div>` : ''}
      <button class="speak sm" style="margin-top:14px" data-say="${esc(w.word)}" aria-label="Dinle">${ic('vol')}</button>` : `<div class="meaning" style="font-size:44px;margin:0 auto">${esc(w.meaning)}</div>`;
  const ex = w.examples && w.examples[0] ? exampleHTML(w.examples[0]) : '';
  $('#r-area').innerHTML = `<div class="scene"><div class="flip" id="flip">
    <div class="face"><div class="lbl">${rDir === 'en' ? 'Bu kelimenin anlamı ne?' : 'İngilizcesi ne?'}</div>${front}
      <div class="hint" style="margin-top:26px">Cevabı görmek için karta dokun${api.DESKTOP ? ' ya da <kbd>Boşluk</kbd>' : ''}</div></div>
    <div class="face b"><div class="lbl">Cevap</div>
      <div class="hw" style="justify-content:center;margin:0"><h2 style="font-size:44px">${esc(w.word)}</h2><button class="speak sm" data-say="${esc(w.word)}" aria-label="Dinle">${ic('vol')}</button></div>
      <div class="meaning">${esc(w.meaning)}</div>
      ${w.alts && w.alts[0] ? `<div class="alt">${esc(w.alts[0][0])}: ${esc(w.alts[0][1].slice(0, 4).join(', '))}</div>` : ''}
      ${synLine(w.word, 5)}
      ${ex}
    </div></div></div>
    <div class="rv-btns" id="rv-btns"><button class="btn pri" id="rv-show">Cevabı göster ${api.DESKTOP ? '<kbd>Boşluk</kbd>' : ''}</button></div>
    <div class="score"><span>Bu oturum: <b>${sess[0]}</b> bildin · <b>${sess[1]}</b> bilemedin</span><span>Seri: <b>${w.streak}/${n}</b></span></div>`;
  $('#flip').onclick = e => { if (!e.target.closest('.w,[data-say]')) reveal(); };
  $('#rv-show').onclick = reveal;
}
function reveal() {
  if (!rCard || flipped) return; flipped = true; $('#flip').classList.add('back');
  $('#rv-btns').innerHTML = `<button class="btn bad" id="rv-no">${ic('x')}Bilemedim ${api.DESKTOP ? '<kbd>2</kbd>' : ''}</button><button class="btn good" id="rv-ok">${ic('check')}Bildim ${api.DESKTOP ? '<kbd>1</kbd>' : ''}</button>`;
  $('#rv-ok').onclick = () => answer(true); $('#rv-no').onclick = () => answer(false);
}
async function answer(ok) {
  if (!rCard || !flipped) return; const w = rCard; rCard = null;
  const r = await api.review_answer(w.id, ok); sess[ok ? 0 : 1]++; setStats(r.stats);
  if (r.learnedNow) toast(`Harika! “${w.word}” artık öğrenildi`);
  hideBubble(); nextCard();
}
document.addEventListener('keydown', e => {
  if (page() !== 'review' || e.target.matches('input,select')) return;
  if (e.code === 'Space') { e.preventDefault(); reveal(); }
  else if (e.key === '1' || e.key === 'ArrowRight') answer(true);
  else if (e.key === '2' || e.key === 'ArrowLeft') answer(false);
});

/* ---------------- AYARLAR: yedek */
async function saveFile(name, text, mime) {
  const py = api.py();
  if (api.DESKTOP && py) { const p = await py.save_file(name, text); if (p) toast('Kaydedildi'); return; }
  const blob = new Blob([text], { type: mime });
  const file = new File([blob], name, { type: mime });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const stamp = () => new Date().toISOString().slice(0, 10);
$('#bk-save').onclick = async () => saveFile(`sozlugum-yedek-${stamp()}.json`, await api.exportJSON(), 'application/json');
$('#csv').onclick = async () => saveFile(`sozlugum-${stamp()}.csv`, await api.csv(), 'text/csv');
$('#bk-load').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const n = await api.importJSON(await f.text()); setStats(await api.stats()); toast(`${n} kelime yüklendi`); }
  catch (err) { toast('Yedek dosyası okunamadı'); }
  e.target.value = '';
};

/* ---------------- yardımcılar */
function segment(sel, fn) { $$(sel + ' button').forEach(b => b.onclick = () => { $$(sel + ' button').forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); }); }
window.UI = { $, $$, esc, ic, sentence, wrapWords, toast, go, setStats, say, synLine };
let toastT; function toast(m) { const t = $('#toast'); t.querySelector('span').textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }
})();
