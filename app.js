/* İngilizce Sözlüğüm — arayüz */
(() => {
'use strict';
const api = window.Backend;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ic = n => `<svg><use href="#i-${n}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dec = (() => { const t = document.createElement('textarea'); return s => { t.innerHTML = s; return t.value; }; })();
const SURUM_NO = ((document.currentScript && /[?&]v=(\d+)/.exec(document.currentScript.src)) || [])[1] || '';   // index.html'deki ?v=
let ST = { settings: {}, learnStreak: 5 }, cur = null, curFor = '', rid = 0, typeT = null, logT = null;

if (api.DESKTOP) document.body.classList.add('desktop');
{ const sv = document.getElementById('surum'); if (sv && SURUM_NO) sv.textContent = `Uygulama sürümü ${SURUM_NO}`; }
if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) document.body.classList.add('standalone');

/* iPhone ana ekran uygulamasında iOS'un bilinen hatası (WebKit 237961, 254868, 313800): klavye açılıp kapanınca, uygulamaya
   geri dönünce ya da bazen açılışta sayfa ekrandan saat çubuğu kadar kısa kalıyor ve en altta boş bir şerit oluşuyor.
   1) Klavye kapanınca / uygulamaya dönünce sayfayı bir anlığına gizleyip iOS'a ekranı yeniden ölçtür.
   2) Şerit yine de kalırsa html.kisa: şerit menüyle aynı renkte (style.css) ve menü ev çubuğu boşluğunu ikinci kez bırakmıyor. */
if (navigator.standalone === true && /iPhone|iPod/.test(navigator.userAgent)) {
  const de = document.documentElement, yaziyor = () => { const a = document.activeElement; return !!(a && a.matches && a.matches('input,textarea,select')); };
  const eksik = () => (innerWidth > innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height)) - innerHeight;
  const olc = () => { if (!yaziyor()) de.classList.toggle('kisa', eksik() > 20); };
  let bosuna = 0;   // üst üste işe yaramayan deneme sayısı: iOS bu sürümde izin vermiyorsa boşuna uğraşma
  const onar = () => {
    if (yaziyor() || eksik() <= 20 || bosuna >= 3) return olc();
    const m = $('#main'), y = m ? m.scrollTop : 0, b = document.body;
    scrollTo(0, 0);   // klavye sayfayı yukarı kaydırıp bırakmışsa geri al
    b.style.display = 'none'; void b.offsetHeight; b.style.display = '';   // sayfa yüksekliği bir anlığına sıfırlanır → iOS yeniden ölçer
    if (m) m.scrollTop = y;
    setTimeout(() => { bosuna = eksik() > 20 ? bosuna + 1 : 0; olc(); }, 260);
  };
  addEventListener('resize', olc);
  document.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('input,textarea,select')) setTimeout(onar, 140); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(onar, 300); });
  addEventListener('load', () => setTimeout(onar, 300));
  olc();
}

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
  $('#dict-info').textContent = 'Sözlük bu cihazda: ~48.000 İngilizce, ~43.000 Türkçe kelime, ~40.000 örnek cümle ve ~14.000 kelimenin eş anlamlıları. İnternet olmadan çalışır.';
  if (api.DESKTOP) { go('translate'); $('#q').focus(); } else go('today');
  netStatus();
  if ('serviceWorker' in navigator && !api.DESKTOP && location.protocol === 'https:') {
    const vardi = !!navigator.serviceWorker.controller;   // ilk kurulumda yenileme yok
    navigator.serviceWorker.addEventListener('controllerchange', () => {   // yeni sürüm indi
      if (!vardi || window.__yenilendi) return; window.__yenilendi = true;
      const a = document.activeElement;
      if (performance.now() < 30000 && !(a && a.matches && a.matches('input,textarea,select'))) location.reload();   // açılışın hemen ardından: hemen geç
      else toast('Yeni sürüm hazır — uygulamayı kapatıp açınca gelecek');
    });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
function bindToggle(sel, key) { const el = $(sel); el.checked = !!ST.settings[key]; el.onchange = () => { ST.settings[key] = el.checked; api.set_setting(key, el.checked); }; }
function applyTheme(t) { document.documentElement.dataset.theme = t; document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#0a0c11' : '#f5f3ee'; }
function setStats(s) {
  $('#b-total').textContent = s.total; $('#b-learning').textContent = s.due || 0;   // Tekrar rozeti: bugün sorulacak kelime sayısı
  $('#b-total').classList.toggle('zero', !s.total); $('#b-learning').classList.toggle('zero', !s.due);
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
        hint.innerHTML = '<b>Daha doğal ses için (bir kez, sonra internetsiz de çalışır):</b><br>iPhone Ayarlar › Erişilebilirlik › <b>Oku ve Seslendir</b> (eski iOS\'ta: Seslendirilen İçerik) › Sesler › İngilizce › <b>Ava</b> ya da <b>Zoe</b> › <b>Premium</b> (yoksa Gelişmiş) yanındaki indirme simgesi. Bulamazsan Ayarlar\'ın en üstündeki arama kutusuna <b>Sesler</b> yaz. Wi-Fi\'de indir (birkaç yüz MB). Sonra uygulamayı kapatıp aç ve bu listeden seç.';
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
  if (p === 'review') startReview();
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
    const w = it.w, n = it.fz ? 0 : w.toLowerCase().startsWith(low) || w.toLocaleLowerCase('tr-TR').startsWith(t.toLocaleLowerCase('tr-TR')) ? t.length : 0;
    return `${it.fz && i === 0 ? '<div class="sh">Bunu mu demek istedin?</div>' : ''}<div class="si" data-i="${i}"><span class="sw2"><b>${esc(w.slice(0, n))}</b>${esc(w.slice(n))}</span>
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
  logT = setTimeout(async () => {
    if (q.value.trim() !== t || !cur || cur.notFound) return;
    const s = await api.log(cur.en, cur.tr, cur.src === 'tr' ? 'tr' : 'en'); setStats(s);
    if (s.autoAdded && cur && cur.en === s.autoAdded && q.value.trim() === t) {   // ikinci kez baktı: sözlüğe kendiliğinden eklendi
      cur = Object.assign({}, cur, { inDict: true, auto: true }); renderResult(cur, false); toast(`“${cur.en}” sözlüğüne eklendi`);
    }
  }, 2000);
  if (online) {
    const r2 = await api.enhance(t, r).catch(() => null);
    if (my !== rid || t !== q.value.trim()) return;
    if (r2) { if (cur && cur.auto) r2.auto = true; cur = r2; renderResult(r2, false); }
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
      <div class="tip"><b>Akıllı tekrar</b>Eklediğin kelimeler 1 gün, 3 gün, 1 hafta… sonra yeniden sorulur. İki kez baktığın kelime kendiliğinden eklenir.</div>
    </div>
    ${rec.length ? `<div class="recent"><div class="sect"><h3>Son baktıkların</h3></div><div class="chips">${rec.map(r => `<button class="chip" data-look="${esc(r.en)}">${esc(r.en)}</button>`).join('')}</div>
      <button class="linkbtn" data-go="history">${ic('clock')}Tüm geçmiş</button></div>` : ''}
  </div>`;
}
const dymHTML = r => r.dym && r.dym.length ? `<div class="dym"><span>Bunu mu demek istedin?</span>${r.dym.map(x => `<button class="chip dy" data-look="${esc(x.w)}"><b>${esc(x.w)}</b>${x.tr ? `<i>${esc(x.tr)}</i>` : ''}</button>`).join('')}</div>` : '';
function renderResult(r, pending) {
  const noteVal = $('#note') && curFor === q.value.trim() ? $('#note').value : null;
  const srcLbl = r.offline ? 'çevrimdışı sözlük' : 'Google ile';
  if (r.notFound) {
    $('#out').innerHTML = `<div class="card result">
      <div class="dir"><i></i>${r.src === 'tr' ? 'Türkçe' : 'İngilizce'}</div>
      <div class="hw"><h2>${esc(r.en)}</h2>${r.src !== 'tr' ? `<button class="speak" data-say="${esc(r.en)}" aria-label="Dinle">${ic('vol')}</button>` : ''}</div>
      ${dymHTML(r)}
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
  if (r.auto) alert = `<div class="alert good">${ic('check')}<span>İkinci kez baktın, sözlüğüne ekledim — Tekrar'da karşına çıkacak.</span><button class="undo" id="undo-auto">Geri al</button></div>`;
  else if (r.inDict) alert = `<div class="alert good">${ic('check')}Bu kelime zaten sözlüğünde${r.learned ? ' — öğrenildi olarak işaretli' : ''}.</div>`;
  else if (r.lookCount >= 2) alert = `<div class="alert warn">${ic('alert')}Bu kelimeye ${r.lookCount} kez baktın — aklında kalmıyor gibi, sözlüğe ekleyelim mi?</div>`;
  const rootHTML = r.root ? `<div><span class="root" data-look="${esc(r.root.word)}"><b>${esc(r.root.word)}</b> kelimesinin ${esc(r.root.kind)} ${ic('arrow')}</span></div>` : '';
  const also = r.alsoSelf && r.alsoSelf.senses.length ? `<div class="sect"><h3>“${esc(r.alsoSelf.word)}” kendi başına</h3>${r.alsoSelf.senses.map(s => `<div class="sense"><div class="p">${esc(s.pos)}</div><div class="t">${esc(s.tr.join(', '))}</div>${s.gloss ? `<div class="g">${esc(s.gloss)}</div>` : ''}</div>`).join('')}</div>` : '';
  const twin = r.capTwin && r.capTwin.senses.length ? `<div class="sect"><h3>Büyük harfle “${esc(r.capTwin.word)}”</h3>${r.capTwin.senses.map(s => `<div class="sense"><div class="p">${esc(s.pos)}</div><div class="t">${esc(s.tr.slice(0, 4).join(', '))}</div>${s.gloss ? `<div class="g">${esc(s.gloss)}</div>` : ''}</div>`).join('')}</div>` : '';
  const syn = api.syn(r.en, 8);   // eş anlamlılar: dokununca o kelimeye bakılır
  const synHTML = syn.length ? `<div class="sect es"><h3>Eş anlamlıları</h3>${syn.map(g => `<div class="pos">${g.pos ? `<b>${esc(g.pos)}</b>` : ''}<div class="chips">${g.items.map(x => `<button class="chip sy" data-look="${esc(x.w)}">${esc(x.w)}${x.tr ? `<i>${esc(x.tr)}</i>` : ''}</button>`).join('')}</div></div>`).join('')}</div>` : '';
  $('#out').innerHTML = `<div class="card result">
    <div class="dir"><i></i>${r.src === 'tr' ? 'Türkçe → İngilizce' : 'İngilizce → Türkçe'} <span class="src">· ${srcLbl}</span></div>
    <div class="hw"><h2>${esc(r.en)}</h2>
      <button class="speak" data-say="${esc(r.en)}" aria-label="Dinle">${ic('vol')}</button>
      <button class="speak slow" data-say="${esc(r.en)}" data-slow="1" aria-label="Yavaş dinle">0.7×</button></div>
    ${r.phonetic ? `<div class="ph">${esc(r.phonetic)}</div>` : ''}
    ${rootHTML}${dymHTML(r)}
    <div class="meaning">${esc(r.tr)}</div>
    ${r.fwPos ? `<div class="fwpos">${esc(r.fwPos)}</div>` : ''}
    ${r.definition && !senses.length ? `<div class="def">“${esc(r.definition)}”</div>` : ''}
    ${pending ? `<div class="loading-line"><span class="dotspin"></span>İnternetten daha fazlası getiriliyor…</div>` : ''}
    ${alert}
    ${twin}${synHTML}${exHTML}${sensesHTML}${altsHTML}${enAlts}${also}
    <div class="actions">
      ${r.inDict ? `<button class="btn ok" id="addb">${ic('check')}Sözlükte</button>` : `<button class="btn pri" id="addb">${ic('plus')}Sözlüğe ekle ${api.DESKTOP ? '<kbd>Enter</kbd>' : ''}</button>`}
      <input class="note" id="note" placeholder="Kendi notun ya da örnek cümlen (isteğe bağlı)" value="${esc(noteVal != null ? noteVal : (r.note || ''))}">
    </div></div>`;
  $('#addb').onclick = addCurrent;
  $('#undo-auto') && ($('#undo-auto').onclick = async () => {
    setStats(await api.undo_auto(r.en)); cur = Object.assign({}, r, { inDict: false, auto: false, lookCount: 0 }); renderResult(cur, false); toast('Geri alındı — bu kelimeyi bir daha kendiliğinden eklemeyeceğim');
  });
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
  clearTimeout(logT); setStats(await api.log(cur.en, cur.tr, cur.src === 'tr' ? 'tr' : 'en')); setStats(s);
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
  const ws = await api.words(wq, wOnly);
  $('#w-lead').textContent = ws.length ? `${ws.length} kelime · her kelimenin cümle içindeki kullanımıyla` : '';
  if (!ws.length) { $('#w-grid').innerHTML = `<div class="card empty" style="grid-column:1/-1"><div class="big">${wq ? 'Sonuç yok' : 'Sözlüğün henüz boş'}</div><p>Çevir bölümünde aklında kalmayan kelimeleri sözlüğe ekle.</p></div>`; return; }
  $('#w-grid').innerHTML = ws.map(w => {
    const ex = w.examples && w.examples.length ? exampleHTML(w.examples[0]) : '';
    const dots = w.learned ? `<div class="dots"><em>${ic('check')}Öğrenildi</em></div>` : `<div class="dots" title="Tekrar aşaması ${Math.min(w.lv || 0, 6)}/6 · bildikçe aralar uzar">${lvDots(w.lv)}<small>${esc(dueLbl(w.due))}</small></div>`;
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
  if (b.dataset.act === 'learn') { setStats(await api.set_learned(id, b.dataset.v === '1')); loadWords(); toast(b.dataset.v === '1' ? 'Öğrenildi — 3 ay sonra bir kez yoklayacağım' : 'Baştan tekrar edilecek, bugün soracağım'); }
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

/* ---------------- TEKRAR: aralıklı tekrar — bildikçe aralar uzar, kelimenin aşamasına göre soru zorlaşır */
const shortM = m => String(m || '').split(/[,;|]/).map(x => x.trim()).filter(Boolean).slice(0, 2).join(', ');
const lvDots = lv => `<span class="lvd">${Array.from({ length: 6 }, (_, i) => `<i class="${i < (lv || 0) ? 'f' : ''}"></i>`).join('')}</span>`;
const dayDiff = k => Math.round((new Date(k + 'T12:00:00') - new Date(api.dayKey() + 'T12:00:00')) / 864e5);
function dueTxt(k) {
  const n = dayDiff(k);
  return n <= 0 ? 'bugün' : n === 1 ? 'yarın' : n === 7 ? '1 hafta sonra' : n === 14 ? '2 hafta sonra' : n === 30 ? '1 ay sonra' : n === 90 ? '3 ay sonra' : `${n} gün sonra`;
}
const dueLbl = k => !k || dayDiff(k) <= 0 ? 'bugün tekrar' : dueTxt(k);
const nrmA = x => String(x).toLowerCase().replace(/[’‘`´]/g, "'").replace(/^to\s+/, '').replace(/[.!?,;:]+$/g, '').replace(/\s+/g, ' ').trim();
function lev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } }
  return d[b.length];
}
let RV = null;   // { ids, i, ok, no, extra, again, w, q, answered, flipped, last }
let rMode = api.getSetting('rvMod', 'soru'), rDir = api.getSetting('rvDir', 'en');
function rvModeUI() {
  $$('#r-mode button').forEach(b => b.classList.toggle('on', b.dataset.v === rMode));
  $$('#r-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === rDir));
  $('#r-seg').style.display = rMode === 'kart' ? '' : 'none';
  $('#r-sub').textContent = rMode === 'kart' ? 'Kartı çevir, bildin mi bilemedin mi kendin söyle.' : 'Kelime ilerledikçe soru zorlaşır: önce seçersin, sonra cümlede kullanırsın, en sonda yazarsın.';
}
segment('#r-mode', v => { rMode = v; api.set_setting('rvMod', v); rvModeUI(); if (RV && RV.ids.length && RV.i < RV.ids.length) rvShow(); else startReview(RV ? RV.extra : false); });
segment('#r-seg', v => { rDir = v; api.set_setting('rvDir', v); if (RV && rMode === 'kart' && !RV.flipped && RV.i < RV.ids.length) rvShow(); });
rvModeUI();
async function startReview(extra = false) {
  RV = null; rvModeUI();
  $('#r-area').innerHTML = `<div class="rv"><div class="card rq"><div class="sk" style="height:16px;width:30%"></div><div class="sk" style="height:46px;width:55%;margin-top:18px"></div><div class="sk" style="height:120px;margin-top:20px"></div></div></div>`;
  const s = await api.srs_session(extra ? 'extra' : 'due');
  RV = { ids: s.ids.slice(), i: 0, ok: 0, no: 0, extra, again: new Set() };
  if (!RV.ids.length) return rvDone(true);
  rvShow();
}
async function rvShow() {
  if (rMode === 'kart') return cardShow();
  const d = await api.srs_q(RV.ids[RV.i]);
  if (!d) { RV.i++; return RV.i >= RV.ids.length ? rvDone() : rvShow(); }   // bu arada silinmiş
  Object.assign(RV, { w: d.w, q: d.q, answered: false, typo: false, flipped: false });
  const n = RV.ids.length;
  $('#r-area').innerHTML = `<div class="rv">
    <div class="rv-prog"><span>${RV.extra ? 'Serbest çalışma · ' : ''}${RV.i + 1}/${n}</span><div class="rv-bar"><i style="width:${Math.round(100 * RV.i / n)}%"></i></div><span><b class="g">${RV.ok}</b> doğru</span></div>
    <div class="card rq" id="rq"><div class="rq-top">${lvDots(d.w.lv)}<em>${esc(d.q.stageAd)}</em></div>${rvQHTML(d.w, d.q)}<div class="fb"></div></div>
    <div class="rv-next" id="rv-next"></div></div>`;
  const inp = $('#rv-in'); if (inp && !matchMedia('(max-width:820px)').matches) inp.focus();
}
function rvQHTML(w, q) {
  const opts = q.t === 'mc' ? `<div class="opts${q.o.some(o => o.length > 26) ? ' long' : ''}">${q.o.map((o, j) => `<button class="opt" data-j="${j}"><b>${j + 1}</b><span>${esc(o)}</span></button>`).join('')}</div>` : '';
  if (q.t === 'yaz') return `<div class="rq-ask">İngilizcesi ne?</div><div class="rq-big tr">${esc(q.m)}</div>
    <div class="rq-hint">${q.hint.split('').map(c => c === '_' ? '<i></i>' : c === ' ' ? '<s></s>' : `<b>${esc(c)}</b>`).join('')}<small>${q.a[0].replace(/[^A-Za-z]/g, '').length} harf</small></div>
    <div class="rv-yaz"><input class="note" id="rv-in" placeholder="İngilizcesini yaz" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><button class="btn pri" id="rv-chk">Kontrol</button></div>
    <button class="linkbtn" id="rv-idk">Hatırlamıyorum, cevabı göster</button>`;
  if (q.id.startsWith('m:')) return `<div class="rq-ask">Anlamı hangisi?</div><div class="rq-big"><span>${esc(w.word)}</span><button class="speak sm" data-say="${esc(w.word)}" aria-label="Dinle">${ic('vol')}</button></div>${w.phonetic ? `<div class="ph">${esc(w.phonetic)}</div>` : ''}${opts}`;
  if (q.id.startsWith('t:')) return `<div class="rq-ask">İngilizcesi hangisi?</div><div class="rq-big tr">${esc(shortM(w.meaning))}</div>${opts}`;
  return `<div class="rq-ask">Boşluğa hangisi gelir?</div><div class="qs rq-s">${q.s.split('----').map(t => wrapWords(t)).join('<span class="blank"></span>')}</div>
    ${q.tr ? `<div class="qtr"><i>TR</i><span>${esc(q.tr)}</span></div>` : ''}${opts}`;
}
function rvPick(j) {
  if (!RV || RV.answered || !RV.q || RV.q.t !== 'mc') return;
  const q = RV.q, ok = j === q.a, os = $$('#rq .opt');
  os[j].classList.add(ok ? 'right' : 'wrong'); if (!ok && os[q.a]) os[q.a].classList.add('right');
  $$('#rq .blank').forEach(b => { b.textContent = q.o[q.a]; b.classList.add('f', ok ? 'g' : 'r'); });
  rvAfter(ok);
}
function rvType(gaveUp) {
  if (!RV || RV.answered || !RV.q || RV.q.t !== 'yaz') return;
  const inp = $('#rv-in'), v = inp.value.trim();
  if (!v && !gaveUp) { inp.focus(); toast('Önce cevabını yaz'); return; }
  const a = nrmA(RV.q.a[0]), x = nrmA(v), ok = !gaveUp && (x === a || (a.length >= 5 && lev(x, a) <= 1));
  RV.typo = ok && x !== a; inp.disabled = true; $('#rv-chk').disabled = true; $('#rv-idk') && $('#rv-idk').remove();
  inp.classList.add(ok ? 'okin' : 'noin'); if (gaveUp) inp.value = '';
  rvAfter(ok);
}
async function rvAfter(ok) {
  if (RV.answered) return; RV.answered = true;
  const w = RV.w, left = RV.ids.length - RV.i - 1, again = !ok && !RV.again.has(w.id) && left >= 2;
  if (ok) RV.ok++; else RV.no++;
  if (again) { RV.again.add(w.id); RV.ids.splice(RV.i + 1 + Math.min(left, 3), 0, w.id); }   // araya 2-3 soru girdikten sonra bir kez daha sor
  const r = await api.srs_answer(w.id, ok); if (!r) return;
  setStats(r.stats);
  const when = ok ? (r.moved ? `Bir sonraki tekrar: <b>${dueTxt(r.due)}</b>` : RV.extra ? 'Serbest çalışma — tekrar günü değişmedi.' : 'Güzel. Yarın bir kez daha soracağım.')
    : `Yarın yine gelecek${again ? '; birazdan bir kez daha soracağım' : ''}.`;
  const ex = w.examples && w.examples[0] ? exampleHTML(w.examples[0]) : '';
  $('#rq .fb').innerHTML = `<div class="fbx ${ok ? 'ok' : 'no'}">${ic(ok ? 'check' : 'x')}<div><b>${ok ? (RV.typo ? 'Doğru! Küçük bir yazım hatası var:' : 'Doğru!') : 'Bilemedin. Doğrusu:'}</b>
    <p class="ans"><b>${esc(w.word)}</b> = ${esc(w.meaning)} <button class="speak xs" data-say="${esc(w.word)}" aria-label="Dinle">${ic('vol')}</button></p>
    <p class="when">${when}</p></div></div>${ex}${synLine(w.word, 4)}`;
  $('#rv-next').innerHTML = `<button class="btn pri" id="rv-go">${RV.i + 1 >= RV.ids.length ? 'Bitir' : 'Devam'} ${api.DESKTOP ? '<kbd>Enter</kbd>' : ''}${ic('arrow')}</button>`;
  if (r.learnedNow) toast(`Harika! “${w.word}” artık öğrenildi`);
  if (matchMedia('(max-width:820px)').matches) setTimeout(() => $('#rv-next').scrollIntoView({ behavior: 'smooth', block: 'end' }), 60);
}
function rvNext() { if (!RV || !RV.answered) return; hideBubble(); RV.i++; if (RV.i >= RV.ids.length) return rvDone(); rvShow(); $('#main').scrollTop = 0; }
/* kartlar: eskisi gibi çevir, "bildim / bilemedim" de — cevap aynı tekrar takvimine işlenir */
const rvProg = () => { const n = RV.ids.length; return `<div class="rv-prog"><span>${RV.extra ? 'Serbest çalışma · ' : ''}${RV.i + 1}/${n}</span><div class="rv-bar"><i style="width:${Math.round(100 * RV.i / n)}%"></i></div><span><b class="g">${RV.ok}</b> doğru</span></div>`; };
async function cardShow() {
  const w = await api.word(RV.ids[RV.i]);
  if (!w) { RV.i++; return RV.i >= RV.ids.length ? rvDone() : rvShow(); }
  Object.assign(RV, { w, q: null, answered: false, flipped: false });
  const en = rDir === 'en', ex = w.examples && w.examples[0] ? exampleHTML(w.examples[0]) : '';
  const front = en ? `<h2>${esc(w.word)}</h2>${w.phonetic ? `<div class="ph">${esc(w.phonetic)}</div>` : ''}
      <button class="speak sm" style="margin-top:14px" data-say="${esc(w.word)}" aria-label="Dinle">${ic('vol')}</button>` : `<div class="meaning" style="font-size:40px;margin:0 auto">${esc(w.meaning)}</div>`;
  $('#r-area').innerHTML = `<div class="rv rv-k">${rvProg()}
    <div class="scene"><div class="flip" id="flip">
    <div class="face"><div class="lbl">${en ? 'Bu kelimenin anlamı ne?' : 'İngilizcesi ne?'}</div><div class="lv-top">${lvDots(w.lv)}</div>${front}
      <div class="hint" style="margin-top:26px">Cevabı görmek için karta dokun${api.DESKTOP ? ' ya da <kbd>Boşluk</kbd>' : ''}</div></div>
    <div class="face b"><div class="lbl">Cevap</div>
      <div class="hw" style="justify-content:center;margin:0"><h2>${esc(w.word)}</h2><button class="speak sm" data-say="${esc(w.word)}" aria-label="Dinle">${ic('vol')}</button></div>
      <div class="meaning">${esc(w.meaning)}</div>
      ${w.alts && w.alts[0] ? `<div class="alt">${esc(w.alts[0][0])}: ${esc(w.alts[0][1].slice(0, 4).join(', '))}</div>` : ''}
      ${synLine(w.word, 5)}
      ${ex}
    </div></div></div>
    <div class="rv-btns" id="rv-btns"><button class="btn pri" id="rv-show">Cevabı göster ${api.DESKTOP ? '<kbd>Boşluk</kbd>' : ''}</button></div>
    <div class="score"><span>Bu oturum: <b>${RV.ok}</b> bildin · <b>${RV.no}</b> bilemedin</span>${RV.last ? `<em>${esc(RV.last)}</em>` : ''}</div></div>`;
}
function cardReveal() {
  if (!RV || rMode !== 'kart' || !RV.w || RV.flipped) return; RV.flipped = true; $('#flip').classList.add('back');
  $('#rv-btns').innerHTML = `<button class="btn bad" id="rv-no">${ic('x')}Bilemedim ${api.DESKTOP ? '<kbd>2</kbd>' : ''}</button><button class="btn good" id="rv-ok">${ic('check')}Bildim ${api.DESKTOP ? '<kbd>1</kbd>' : ''}</button>`;
}
async function cardAnswer(ok) {
  if (!RV || rMode !== 'kart' || !RV.flipped || RV.answered) return; RV.answered = true;
  const w = RV.w, left = RV.ids.length - RV.i - 1;
  if (ok) RV.ok++; else RV.no++;
  if (!ok && !RV.again.has(w.id) && left >= 2) { RV.again.add(w.id); RV.ids.splice(RV.i + 1 + Math.min(left, 3), 0, w.id); }
  const r = await api.srs_answer(w.id, ok); if (!r) return;
  setStats(r.stats);
  RV.last = `${w.word}: ${ok ? (r.moved ? dueTxt(r.due) + ' tekrar' : 'tekrar günü aynı') : 'yarın yine'}`;
  if (r.learnedNow) toast(`Harika! “${w.word}” artık öğrenildi`);
  hideBubble(); RV.i++; if (RV.i >= RV.ids.length) return rvDone(); rvShow();
}
async function rvDone(empty) {
  const s = await api.srs_session('due'), last = RV || {};
  const head = empty ? (s.total ? 'Bugünlük tekrar yok' : 'Tekrar edilecek kelime yok') : last.extra ? 'Serbest çalışma bitti' : s.ids.length ? 'Ara verdin' : 'Bugünkü tekrar bitti!';
  const sub = empty ? (s.total ? `Sıradaki tekrar ${s.next ? dueTxt(s.next) : 'yakında'}. Bildikçe aralar uzuyor: 1 gün, 3 gün, 1 hafta, 2 hafta, 1 ay.` : 'Çevir bölümünde aklında kalmayan kelimeleri sözlüğüne ekle; burada zamanı gelince sorarım.')
    : `${last.ok + last.no} cevap · <b>${last.ok}</b> doğru${last.no ? ` · bilemediklerin yarın yine gelecek` : ''}.`;
  RV = null;
  $('#r-area').innerHTML = `<div class="card empty rv-end"><div class="big">${head}</div><p>${sub}</p>
    ${!empty && s.tomorrow ? `<p>Yarın <b>${s.tomorrow}</b> kelime tekrar edilecek.</p>` : empty && s.tomorrow ? `<p>Yarın <b>${s.tomorrow}</b> kelime seni bekliyor.</p>` : ''}
    <div class="btn-row">${s.ids.length ? `<button class="btn pri" id="rv-again">${ic('cards')}Kalan ${s.ids.length} kelime</button>` : ''}
      ${s.total ? `<button class="btn ghost" id="rv-extra">${ic('refresh')}Yine de çalış (${Math.min(10, s.total - s.ids.length)} kelime)</button>` : `<button class="btn pri" data-go="translate">${ic('plus')}Kelime ekle</button>`}</div></div>`;
  if (s.total && s.total === s.ids.length) $('#rv-extra') && $('#rv-extra').remove();
}
$('#r-area').addEventListener('click', e => {
  if (e.target.closest('#rv-show')) return cardReveal();
  if (e.target.closest('#rv-ok')) return cardAnswer(true);
  if (e.target.closest('#rv-no')) return cardAnswer(false);
  if (e.target.closest('#flip') && !e.target.closest('.w,[data-say],[data-w]')) return cardReveal();
  const o = e.target.closest('.opt'); if (o) return rvPick(+o.dataset.j);
  if (e.target.closest('#rv-chk')) return rvType(false);
  if (e.target.closest('#rv-idk')) return rvType(true);
  if (e.target.closest('#rv-go')) return rvNext();
  if (e.target.closest('#rv-extra')) return startReview(true);
  if (e.target.closest('#rv-again')) return startReview(false);
});
document.addEventListener('keydown', e => {
  if (page() !== 'review' || !RV) return;
  if (rMode === 'kart') {
    if (e.target.matches('input,select,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); cardReveal(); }
    else if (e.key === '1' || e.key === 'ArrowRight') cardAnswer(true);
    else if (e.key === '2' || e.key === 'ArrowLeft') cardAnswer(false);
    return;
  }
  if (e.target.id === 'rv-in') { if (e.key === 'Enter') { e.preventDefault(); RV.answered ? rvNext() : rvType(false); } return; }
  if (e.target.matches('input,select,textarea')) return;
  if (/^[1-4]$/.test(e.key) && !RV.answered) rvPick(+e.key - 1);
  else if ((e.key === 'Enter' || e.code === 'Space') && RV.answered) { e.preventDefault(); rvNext(); }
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
