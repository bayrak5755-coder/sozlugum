/* İngilizce Sözlüğüm — motor
 * Çevrimdışı sözlük (data/*.json) + kelime defteri (IndexedDB) + ses.
 * Bilgisayar uygulamasında (pywebview) Python tarafı ek olarak: doğal ses, internet köprüsü, pano, yedek.
 * Arayüz sadece window.Backend'i kullanır.
 */
(() => {
'use strict';

const DESKTOP = new URLSearchParams(location.search).has('masaustu');
const LEARN_STREAK = 5;
const now = () => { const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const trLower = s => s.toLocaleLowerCase('tr-TR');
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').replace(/[’‘]/g, "'");
const escHTML = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ------------------------------------------------------------------ Python köprüsü (sadece masaüstü) */
let py = null;
const pyReady = DESKTOP ? new Promise(res => {
  if (window.pywebview && window.pywebview.api) { py = window.pywebview.api; return res(py); }
  window.addEventListener('pywebviewready', () => { py = window.pywebview.api; res(py); });
  setTimeout(() => res(null), 4000);
}) : Promise.resolve(null);

/* ------------------------------------------------------------------ veri */
let EN = null, FORMS = null, TR = null, TRL = null, EX = null, ESA = null, enKeys = null, trKeys = null;   // ESA: eş anlamlılar (syn.json)
const ENC = {}, CAPT = {};   // ENC: küçük harf → sözlükteki yazılış (monday → Monday) · CAPT: büyük harfli ikizi olan kelimeler (march → March)
/* sözlükte olmayan, sık aranan kelimeler: konuşma dili, kısaltmalar */
const ek = (tr, pos, gloss, ph = '', r = 3000) => [ph, r, tr, [[pos, gloss, tr]], []];
const EN_EK = {
  okay: ek('tamam | olur | peki', 'ünlem', 'all right; expression of agreement', '/ˌoʊˈkeɪ/', 552),
  alright: ek('tamam | peki | iyi', 'ünlem', 'all right', '/ɔːlˈɹaɪt/', 900),
  gonna: ek('-ecek | -acak', '', 'going to (informal)', '', 1500),
  wanna: ek('istemek', '', 'want to (informal)', '', 1800),
  gotta: ek('-meli | -malı | zorunda olmak', '', 'got to, have to (informal)', '', 2500),
  kinda: ek('biraz | bir nevi', 'zarf', 'kind of (informal)', '', 3000),
  sorta: ek('bir bakıma | biraz', 'zarf', 'sort of (informal)', '', 6000),
  dunno: ek('bilmiyorum', '', "don't know (informal)", '', 5000),
  lemme: ek('izin ver | bırak da', '', 'let me (informal)', '', 6000),
  gimme: ek('bana ver', '', 'give me (informal)', '', 6000),
  wifi: ek('kablosuz internet | Wi-Fi', 'isim', 'wireless network', '/ˈwaɪfaɪ/', 4000),
  'wi-fi': ek('kablosuz internet | Wi-Fi', 'isim', 'wireless network', '/ˈwaɪfaɪ/', 4000),
  cuz: ek('çünkü', 'bağlaç', 'because (informal)', '', 6000),
  btw: ek('bu arada', '', 'by the way', '', 8000),
  thx: ek('teşekkürler', '', 'thanks', '', 8000),
  pls: ek('lütfen', '', 'please', '', 8000),
  plz: ek('lütfen', '', 'please', '', 8000),
  basically: ek('temel olarak | aslında | kısacası', 'zarf', 'essentially, fundamentally', '/ˈbeɪsɪkli/', 2000),
};
const TR_EK = {   // Türkçe kalıplar: [İngilizceleri, sıklık]
  'nasılsın': ['how are you', 300], 'nasılsınız': ['how are you', 900], 'iyiyim': ["I'm fine | I'm good", 600],
  'kolay gelsin': ['take it easy | good luck with your work', 3000], 'ne haber': ["what's up | how's it going", 3000],
  'seni seviyorum': ['I love you', 2000], 'seni özledim': ['I miss you', 3000], 'sıkılmak': ['get bored | be bored', 5000],
  'canım sıkılıyor': ["I'm bored", 6000],
};
async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.json(); }
const dataReady = (async () => {
  const [en, tr, es] = await Promise.all([getJSON('data/en.json'), getJSON('data/tr.json'), getJSON('data/syn.json').catch(() => ({ s: {} }))]);
  EN = en.w; FORMS = en.forms; TR = tr.w; ESA = es.s || {};
  for (const k of Object.keys(EN)) {   // "Monday", "Turkish", "North Korea": küçük harfle yazılınca da bulunsun
    const l = k.toLowerCase(); if (l === k) continue;
    if (!EN[l]) { EN[l] = EN[k]; ENC[l] = k; } else if (!CAPT[l]) CAPT[l] = k;   // march / March: ikisi de gösterilir
  }
  for (const k in EN_EK) if (!EN[k]) EN[k] = EN_EK[k];
  const MOJ = { 'ý': 'ı', 'þ': 'ş', 'ð': 'ğ', 'Ý': 'İ', 'Þ': 'Ş', 'Ð': 'Ğ' }, moj = x => x.replace(/[ýþðÝÞÐ]/g, c => MOJ[c]);
  for (const k in EN) { const e = EN[k]; if (/[ýþðÝÞÐ]/.test(e[2])) e[2] = moj(e[2]); for (const sn of e[3]) if (/[ýþðÝÞÐ]/.test(sn[2])) sn[2] = moj(sn[2]); }
  if (EN.english && /^Ingiliz/.test(EN.english[2])) EN.english[2] = 'İngilizce | İngiliz | ' + EN.english[2];
  if (EN.basic && !/temel/.test(EN.basic[2])) { EN.basic[2] = 'temel | basit | ' + EN.basic[2]; EN.basic[3].unshift(['sıfat', 'fundamental, elementary', 'temel | basit']); }
  for (const k in TR_EK) if (!TR[k]) TR[k] = TR_EK[k];
  TRL = {}; for (const k in TR) { const l = trLower(k); if (!(l in TRL)) TRL[l] = k; }
  enKeys = Object.keys(EN).filter(k => k === k.toLowerCase()).sort();
  trKeys = Object.keys(TRL).sort();
  getJSON('data/ex.json').then(x => { EX = x.s; }).catch(() => { EX = []; });
})();
const exReady = async () => { await dataReady; while (!EX) await new Promise(r => setTimeout(r, 50)); };

/* ------------------------------------------------------------------ İngilizce kök bulma (veri_hazirla.py ile aynı) */
function cands(t) {
  const c = [];
  if (t.endsWith("'s")) t = t.slice(0, -2);
  const L = t.length, end = s => t.endsWith(s);
  if (end('ies') && L > 4) c.push(t.slice(0, -3) + 'y');
  if (end('es') && L > 3) c.push(t.slice(0, -2), t.slice(0, -1));
  if (end('s') && !end('ss') && L > 3) c.push(t.slice(0, -1));
  if (end('ied') && L > 4) c.push(t.slice(0, -3) + 'y');
  if (end('ed') && L > 4) { c.push(t.slice(0, -2), t.slice(0, -1)); if (L > 5 && t[L-3] === t[L-4]) c.push(t.slice(0, -3)); }
  if (end('ing') && L > 5) { c.push(t.slice(0, -3), t.slice(0, -3) + 'e'); if (L > 6 && t[L-4] === t[L-5]) c.push(t.slice(0, -4)); }
  if (end('ier') && L > 4) c.push(t.slice(0, -3) + 'y');
  if (end('iest') && L > 5) c.push(t.slice(0, -4) + 'y');
  if (end('er') && L > 4) c.push(t.slice(0, -2), t.slice(0, -1));
  if (end('est') && L > 5) c.push(t.slice(0, -3), t.slice(0, -2));
  if (end('ly') && L > 5) c.push(t.slice(0, -2));
  if (end('ically') && L > 7) c.push(t.slice(0, -4));             // basically → basic
  if (end('ily') && L > 5) c.push(t.slice(0, -3) + 'y');          // happily → happy
  if (end('ly') && L > 5) c.push(t.slice(0, -2) + 'le');   // simply → simple
  return c.filter(x => x.length >= 3);
}
function lemmas(t) {
  t = t.toLowerCase().replace(/[’‘]/g, "'");
  if (t.endsWith("'s")) t = t.slice(0, -2);
  const out = [];
  if (EN[t]) out.push(t);
  if (FORMS[t] && EN[FORMS[t]] && !out.includes(FORMS[t])) out.push(FORMS[t]);
  if (!out.length) for (const x of cands(t)) if (EN[x]) { out.push(x); break; }
  return out;
}
function rootInfo(t) {
  t = t.toLowerCase();
  if (FORMS[t]) return { word: FORMS[t], kind: 'düzensiz hali' };
  if (!EN[t]) for (const x of cands(t)) if (EN[x]) {
    const kind = /ing$/.test(t) ? '-ing hali' : /ed$/.test(t) ? 'geçmiş hali' : /s$/.test(t) ? 'çoğulu / -s hali'
      : /(er|est)$/.test(t) ? 'karşılaştırma hali' : /ly$/.test(t) ? 'zarf hali' : 'çekimli hali';
    return { word: x, kind };
  }
  return null;
}

/* ------------------------------------------------------------------ yardımcı kelimeler */
const FW = {
  am:['-im, -yım (olmak)','yardımcı fiil · be'], is:['-dir, -dır (olmak)','yardımcı fiil · be'],
  are:['-dir, -sin, -yiz (olmak)','yardımcı fiil · be'], was:['idi, -di (olmak, geçmiş)','yardımcı fiil · be'],
  were:['idi, -diler (olmak, geçmiş)','yardımcı fiil · be'], be:['olmak','fiil'], been:['olmuş (be fiilinin 3. hali)','fiil'],
  being:['olmak, olan','fiil'], do:['yapmak · soru/olumsuz yardımcısı','fiil'], does:['yapar · soru/olumsuz yardımcısı','fiil'],
  did:['yaptı · geçmiş zaman yardımcısı','fiil'], done:['yapılmış, bitmiş','fiil'], have:['sahip olmak · -miş (yardımcı)','fiil'],
  has:['sahip · -miş (yardımcı)','fiil'], had:['sahipti · -mişti (yardımcı)','fiil'], will:['-ecek (gelecek zaman)','yardımcı fiil'],
  would:['-erdi, -ecekti','yardımcı fiil'], can:['-ebilmek','yardımcı fiil'], could:['-ebilirdi, -ebildi','yardımcı fiil'],
  must:['-meli, zorunda olmak','yardımcı fiil'], should:['-meli (tavsiye)','yardımcı fiil'], may:['-ebilir (olasılık, izin)','yardımcı fiil'],
  might:['belki -ebilir','yardımcı fiil'], shall:['-ecek (resmî)','yardımcı fiil'], the:['belirli tanımlık — Türkçede karşılığı yok','tanımlık'],
  a:['bir','tanımlık'], an:['bir','tanımlık'], to:['-e, -a · fiilden önce: -mek','edat'], of:['-in, -nın (iyelik)','edat'],
  in:['içinde, -de','edat'], on:['üstünde, -de','edat'], at:['-de (yer, zaman)','edat'], for:['için','edat'], with:['ile','edat'],
  from:['-den','edat'], by:['tarafından, yanında','edat'], about:['hakkında','edat'], into:['içine','edat'], than:['-den (karşılaştırma)','bağlaç'],
  i:['ben','zamir'], you:['sen, siz','zamir'], he:['o (erkek)','zamir'], she:['o (kadın)','zamir'], it:['o (cansız, hayvan)','zamir'],
  we:['biz','zamir'], they:['onlar','zamir'], me:['beni, bana','zamir'], him:['onu, ona (erkek)','zamir'], her:['onu, ona · onun (kadın)','zamir'],
  us:['bizi, bize','zamir'], them:['onları, onlara','zamir'], my:['benim','zamir'], your:['senin, sizin','zamir'], his:['onun (erkek)','zamir'],
  its:['onun (cansız)','zamir'], our:['bizim','zamir'], their:['onların','zamir'], this:['bu','zamir'], that:['şu, o · ki','zamir'],
  these:['bunlar','zamir'], those:['şunlar','zamir'], and:['ve','bağlaç'], or:['veya','bağlaç'], but:['ama','bağlaç'], not:['değil, -me','zarf'],
  if:['eğer','bağlaç'], because:['çünkü','bağlaç'], there:['orada · there is/are: var','zarf'], what:['ne','soru'], who:['kim','soru'],
  where:['nerede','soru'], when:['ne zaman · -dığında','soru'], why:['neden','soru'], how:['nasıl','soru'],
  "i'm":['ben …-im (I am)','kısaltma'], "you're":['sen …-sin (you are)','kısaltma'], "it's":['o …-dir (it is)','kısaltma'],
  "that's":['bu …-dir (that is)','kısaltma'], "there's":['var (there is)','kısaltma'], "let's":['hadi …-elim (let us)','kısaltma'],
  "don't":['-me (do not)','kısaltma'], "doesn't":['-mez (does not)','kısaltma'], "didn't":['-medi (did not)','kısaltma'],
  "can't":['-emez (cannot)','kısaltma'], "won't":['-meyecek (will not)','kısaltma'], "isn't":['değil (is not)','kısaltma'],
  "aren't":['değil (are not)','kısaltma'], "wasn't":['değildi (was not)','kısaltma'], "i've":['ben …-miş (I have)','kısaltma'],
  "i'll":['ben …-eceğim (I will)','kısaltma'], "i'd":['ben …-erdim (I would / I had)','kısaltma'], "we're":['biz …-iz (we are)','kısaltma'],
  "they're":['onlar …-ler (they are)','kısaltma'], "what's":['ne (what is)','kısaltma'], "he's":['o …-dir (he is)','kısaltma'],
  "she's":['o …-dir (she is)','kısaltma'], "you've":['sen …-miş (you have)','kısaltma'], "couldn't":['-emedi, -emezdi','kısaltma'],
  "wouldn't":['-mezdi','kısaltma'], "shouldn't":['-memeli','kısaltma'], "haven't":['-medim, -memiş','kısaltma'],
};

/* ------------------------------------------------------------------ sözlük girdisi */
const split = s => String(s || '').split(' | ').map(x => x.trim()).filter(Boolean);
function sentenceFor(head, i) {
  const [en, tr] = EX[i] || ['', ''];
  return { en: markSentence(en, head), tr };
}
// cümlede aranan kelimeyi (çekimli halleri dahil) <b>..</b> ile işaretler
function markSentence(text, head) {
  const parts = text.split(/([A-Za-z]+(?:['’][A-Za-z]+)?)/);
  const words = head.toLowerCase().split(' ');
  const toks = [];
  for (let i = 1; i < parts.length; i += 2) toks.push(i);
  const hit = new Set();
  for (let k = 0; k < toks.length; k++) {
    const t = parts[toks[k]].toLowerCase();
    const okFirst = t === words[0] || lemmas(t).includes(words[0]);
    if (!okFirst) continue;
    let ok = true;
    for (let j = 1; j < words.length; j++) {
      if (!toks[k + j] || parts[toks[k + j]].toLowerCase() !== words[j]) { ok = false; break; }
    }
    if (ok) { for (let j = 0; j < words.length; j++) hit.add(toks[k + j]); if (words.length === 1) continue; }
  }
  return parts.map((p, i) => hit.has(i) ? `<b>${escHTML(p)}</b>` : escHTML(p)).join('');
}
function sensesOf(key) {
  const e = EN[key]; if (!e) return [];
  return e[3].map(([pos, gloss, tr]) => ({ pos, gloss, tr: split(tr) }));
}
function groupAlts(senses, main) {
  const g = new Map();
  for (const s of senses) for (const w of s.tr) {
    if (w.toLowerCase() === String(main).toLowerCase()) continue;
    const p = s.pos || 'diğer'; if (!g.has(p)) g.set(p, []);
    if (!g.get(p).includes(w)) g.get(p).push(w);
  }
  return [...g.entries()].map(([p, ws]) => [p, ws.slice(0, 8)]);
}
function enResult(key, typed) {
  const e = EN[key];
  const senses = sensesOf(key);
  const main = split(e[2])[0] || (senses[0] && senses[0].tr[0]) || '';
  return {
    src: 'en', en: typed || key, tr: main, phonetic: e[0] || '',
    senses: senses.slice(0, 8), alts: groupAlts(senses, main),
    definition: senses[0] ? senses[0].gloss : '',
    examples: (e[4] || []).map(i => sentenceFor(key, i)), en_alts: [], offline: true,
  };
}
function enKey(low) {
  if (EN[low]) return low;
  const ls = lemmas(low); return ls[0] || null;
}

/* Türkçe ekleri soyup sözlükteki kökü bulur: kitaplar -> kitap, evlerde -> ev, arabayı -> araba */
const TR_SUF = ['lardan','lerden','larda','lerde','ları','leri','lara','lere','ların','lerin','lar','ler',
  'ımız','imiz','umuz','ümüz','ınız','iniz','unuz','ünüz','dan','den','tan','ten','nın','nin','nun','nün',
  'yla','yle','da','de','ta','te','ya','ye','yı','yi','yu','yü','ın','in','un','ün','ım','im','um','üm',
  'nı','ni','nu','nü','ı','i','u','ü','a','e'];
function trStem(w) {
  const fix = s => s.replace(/b$/, 'p').replace(/c$/, 'ç').replace(/d$/, 't').replace(/ğ$/, 'k');
  let cur = [w];
  for (let round = 0; round < 3; round++) {
    const next = [];
    for (const x of cur) for (const s of TR_SUF) if (x.endsWith(s) && x.length - s.length >= 2) {
      const b = x.slice(0, -s.length);
      for (const c of [b, fix(b)]) if (TRL[c] && TR[TRL[c]][1] < 200000) return TRL[c];
      next.push(b);
    }
    cur = next.slice(0, 40);
  }
  return null;
}

/* Türkçe fiil çekimi: gidiyorum → gitmek, özledim → özlemek, okuyacağım → okumak, nasılsın → nasıl */
const TR_V = ['ıyorsunuz','iyorsunuz','uyorsunuz','üyorsunuz','yorsunuz','ıyorlar','iyorlar','uyorlar','üyorlar','yorlar',
  'ıyoruz','iyoruz','uyoruz','üyoruz','yoruz','ıyorsun','iyorsun','uyorsun','üyorsun','yorsun','ıyorum','iyorum','uyorum','üyorum','yorum',
  'ıyor','iyor','uyor','üyor','yor','acaksınız','eceksiniz','acaklar','ecekler','acağız','eceğiz','acaksın','eceksin','acağım','eceğim','acak','ecek',
  'mışsınız','mişsiniz','muşsunuz','müşsünüz','mışlar','mişler','muşlar','müşler','mışız','mişiz','muşuz','müşüz',
  'mışsın','mişsin','muşsun','müşsün','mışım','mişim','muşum','müşüm','mış','miş','muş','müş',
  'dınız','diniz','dunuz','dünüz','tınız','tiniz','tunuz','tünüz','dılar','diler','dular','düler','tılar','tiler','tular','tüler',
  'dık','dik','duk','dük','tık','tik','tuk','tük','dın','din','dun','dün','tın','tin','tun','tün','dım','dim','dum','düm','tım','tim','tum','tüm',
  'dı','di','du','dü','tı','ti','tu','tü','malısın','melisin','malıyım','meliyim','malı','meli','abilir','ebilir','abil','ebil','ama','eme','ma','me','m'];
const TR_KISI = ['sınız','siniz','sunuz','sünüz','yım','yim','yum','yüm','yız','yiz','yuz','yüz','sın','sin','sun','sün','ım','im','um','üm','ız','iz','uz','üz'];
function trVerb(w) {
  const has = k => (TRL[k] && TR[TRL[k]][1] < 200000) ? TRL[k] : null;
  const fix = b => b.replace(/d$/, 't').replace(/ğ$/, 'k').replace(/b$/, 'p').replace(/c$/, 'ç');
  for (const s of TR_KISI) if (w.endsWith(s) && w.length - s.length >= 3) { const n = has(w.slice(0, -s.length)); if (n) return { key: n, kind: 'çekimli hali (Türkçe)' }; }   // nasıl-sın, mutlu-yum
  let cur = [w];
  for (let round = 0; round < 3 && cur.length; round++) {
    const next = [];
    for (const x of cur) for (const s of TR_V) if (x.endsWith(s) && x.length - s.length >= 2) {
      const b = x.slice(0, -s.length);
      for (const c of new Set([b, fix(b), b + 'a', b + 'e', b.replace(/y$/, '')])) {   // bekl-iyor → bekle · gid-iyor → git · okuy-acak → oku
        const v = c.length >= 2 && (has(c + 'mak') || has(c + 'mek')); if (v) return { key: v, kind: 'fiil çekimi (Türkçe)' };
      }
      next.push(b);
    }
    cur = [...new Set(next)].slice(0, 40);
  }
  return null;
}
const FOLDC = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const foldTr = s => s.replace(/[çğıöşü]/g, c => FOLDC[c]);
let ENA = null;   // aksansız yazılış → sözlükteki kelime: cafe → café, fiance → fiancé
const deacc = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function accKey(low) {
  if (!ENA) { ENA = {}; for (const k of enKeys) if (/[^\x00-\x7f]/.test(k) && !ENC[k]) { const a = deacc(k); if (a !== k && !EN[a] && !(a in ENA)) ENA[a] = k; } }   // özel isimler (Uşak, Malmö) hariç
  return ENA[low] || null;
}
let FOLD = null;   // Türkçe harfleri düzleştirilmiş anahtarlar: ogretmen → öğretmen
function foldIdx() {
  if (FOLD) return FOLD;
  const m = new Map(), all = trKeys.map(foldTr);
  trKeys.forEach((k, i) => { if (all[i] !== k) { const a = m.get(all[i]); if (a) a.push(k); else m.set(all[i], [k]); } });
  for (const a of m.values()) a.sort((x, y) => TR[TRL[x]][1] - TR[TRL[y]][1]);
  return (FOLD = { m, keys: [...m.keys()].sort(), all });
}
function osa(a, b, max) {   // harf ekleme/silme/değiştirme/yer değiştirme sayısı (max'ı geçince erken çıkar)
  const la = a.length, lb = b.length; if (Math.abs(la - lb) > max) return max + 1;
  let p2 = null, p1 = Array.from({ length: lb + 1 }, (_, j) => j);
  for (let i = 1; i <= la; i++) {
    const cur = [i]; let lo = i;
    for (let j = 1; j <= lb; j++) {
      let v = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      cur[j] = v; if (v < lo) lo = v;
    }
    if (lo > max) return max + 1;
    p2 = p1; p1 = cur;
  }
  return p1[lb];
}
function didYouMean(text, n = 4) {   // "Bunu mu demek istedin?": yanlış yazılmış ya da Türkçe harfsiz yazılmış kelimeye en yakın sözlük kelimeleri
  const t0 = norm(text); if (t0.length < 3 || t0.length > 32) return [];
  const low = t0.toLowerCase(), tl = trLower(t0), trC = /[çğıöşü]/.test(tl), sp = low.includes(' '), F = foldIdx(), out = new Map();
  const add = (w, lang, d, r) => { const k = lang + w.toLowerCase(); const o = out.get(k); if (!o || o.d > d) out.set(k, { w, lang, d, r }); };
  if (!trC) for (const k of F.m.get(low) || []) add(TRL[k], 'tr', 0, TR[TRL[k]][1]);
  const max = low.length <= 5 ? 1 : 2;
  if (!trC) for (const k of enKeys) {
    if (Math.abs(k.length - low.length) > max || k.includes(' ') !== sp || k === low) continue;
    const d = osa(low, k, max); if (d <= max) add(ENC[k] || k, 'en', d, EN[k][1]);
  }
  const ft = foldTr(tl);
  for (let i = 0; i < trKeys.length; i++) {
    const k = trKeys[i]; if (Math.abs(k.length - tl.length) > max || k.includes(' ') !== sp || k === tl) continue;
    const d = osa(ft, F.all[i], max); if (d <= max) add(TRL[k], 'tr', d, TR[TRL[k]][1]);
  }
  const enNear = [...out.values()].some(x => x.lang === 'en' && x.d <= 1);
  return [...out.values()].filter(x => (x.d < 2 || x.r < 60000) && !(enNear && x.lang === 'tr' && x.d >= 2)).sort((a, b) => a.d - b.d || a.r - b.r).slice(0, n)
    .map(x => ({ w: x.w, lang: x.lang, d: x.d, tr: x.lang === 'en' ? (split(EN[x.w.toLowerCase()][2])[0] || '') : (split(TR[x.w][0])[0] || '') }));
}
const PART = new Set(['with', 'of', 'to', 'for', 'on', 'at', 'in', 'from', 'about', 'up', 'into', 'over', 'out', 'off', 'away', 'down', 'back']);
function phraseKey(low) {   // "got along with" → "get along" · "running out of" → "run out"
  const ws = low.split(' '); if (ws.length < 2) return null;
  const l0 = FORMS[ws[0]] || lemmas(ws[0])[0] || ws[0], tries = [[l0, ...ws.slice(1)]];
  for (let n = ws.length - 1; n >= 2 && PART.has(ws[n]); n--) tries.push([l0, ...ws.slice(1, n)], ws.slice(0, n));
  for (const t of tries) { const k = t.join(' '); if (k !== low && EN[k]) return k; }
  return null;
}

/* ------------------------------------------------------------------ arama */
async function lookupOffline(text) {
  await dataReady; await exReady();
  const t = norm(text), low = t.toLowerCase(), tl = trLower(t);
  const trChars = /[çğıöşüÇĞİÖŞÜ]/.test(t);
  let trKey = TRL[tl], trRoot = null;
  if (!trKey && !EN[low] && !enKey(low) && !accKey(low)) {
    const f = !trChars && foldIdx().m.get(tl);   // ogretmen → öğretmen
    const s = f ? null : trStem(tl), v = f || s ? null : trVerb(tl);
    if (f) { trKey = TRL[f[0]]; trRoot = { word: trKey, kind: 'Türkçe harfsiz yazılışı' }; }
    else if (s) { trKey = s; trRoot = { word: s, kind: 'çekimli hali (Türkçe)' }; }
    else if (v) { trKey = v.key; trRoot = { word: v.key, kind: v.kind }; }
  }
  const exact = EN[low] ? low : null;
  let lang;
  if (trChars && trKey) lang = 'tr';
  else if (trKey && exact && TR[trKey][1] < EN[exact][1]) lang = 'tr';   // "araba": Türkçede çok daha sık
  else if (exact || FW[low]) lang = 'en';
  else if (trKey) lang = 'tr';
  else if (enKey(low) || accKey(low)) lang = 'en';
  else lang = trChars ? 'tr' : 'en';

  if (lang === 'tr' && trKey) {
    const ens = split(TR[trKey][0]);
    const mainEn = ens[0];
    const k = enKey(mainEn.toLowerCase());
    const base = k ? enResult(k, mainEn) : { phonetic: '', senses: [], alts: [], definition: '', examples: [] };
    return Object.assign(base, { src: 'tr', en: mainEn, tr: trRoot ? trKey : t, en_alts: ens.length > 1 ? [['', ens.slice(1, 9)]] : [],
      offline: true, root: trRoot ? { word: trKey, kind: trRoot.kind, typed: t } : null });
  }
  if (lang === 'en') {
    if (FW[low]) {
      const k = enKey(low);
      const base = k && k !== low ? enResult(k, t) : (EN[low] ? enResult(low, t) : { senses: [], alts: [], examples: [], phonetic: '', definition: '' });
      return Object.assign(base, { src: 'en', en: t, tr: FW[low][0], fwPos: FW[low][1], offline: true,
        root: k && k !== low ? { word: k, kind: 'çekimli hali' } : null, capTwin: CAPT[low] ? { word: CAPT[low], senses: sensesOf(CAPT[low]).slice(0, 3) } : null });
    }
    const root = rootInfo(low);
    if (exact && root && FORMS[low]) {          // "fell": hem kendi maddesi hem "fall"ın geçmişi
      const r = enResult(root.word, t);
      r.root = root; r.alsoSelf = { word: low, senses: sensesOf(low).slice(0, 3) };
      r.phonetic = EN[low][0] || '';
      return r;
    }
    const ak = !exact && !enKey(low) ? accKey(low) : null;   // cafe → café
    const k = exact || enKey(low) || ak;
    if (k) {
      const r = enResult(k, ak || (ENC[k] && t === low ? ENC[k] : t));   // monday → Monday
      if (ak) r.root = { word: ak, kind: 'aksansız yazılışı' };
      else if (k !== low) { r.root = root || { word: ENC[k] || k, kind: 'çekimli hali' }; r.phonetic = ''; }
      if (CAPT[k]) r.capTwin = { word: CAPT[k], senses: sensesOf(CAPT[k]).slice(0, 3) };   // march → ayrıca March = mart
      return r;
    }
  }
  const pk = lang === 'en' && phraseKey(low);
  if (pk) { const r = enResult(pk, t); r.root = { word: pk, kind: 'kalıbı' }; return r; }
  // sözlükte yok: kelime kelime
  const toks = t.split(' ');
  return { src: lang, en: t, tr: '', notFound: true, phonetic: '', senses: [], alts: [], definition: '', examples: [], en_alts: [],
    words: toks.length > 1 ? toks : [], offline: true, dym: didYouMean(t) };
}

/* ------------------------------------------------------------------ internet (varsa) */
async function netGet(url, ms = 5000) {
  if (DESKTOP) { await pyReady; if (py) { try { return await py.net_get(url); } catch (e) { return null; } } }
  if (!navigator.onLine) return null;
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), ms);
    const r = await fetch(url, { signal: ctl.signal }); clearTimeout(tm);
    return r.ok ? await r.text() : null;
  } catch (e) { return null; }
}
async function gtx(text, sl, tl, dts) {
  const p = new URLSearchParams([['client', 'gtx'], ['sl', sl], ['tl', tl], ...dts.map(d => ['dt', d]), ['q', text]]);
  const t = await netGet('https://translate.googleapis.com/translate_a/single?' + p);
  if (!t) return null;
  try { return JSON.parse(t); } catch (e) { return null; }
}
const gMain = d => (d && d[0] || []).map(p => p && p[0] || '').join('').trim();
const gAlts = d => ((d && d[1]) || []).filter(b => b && b[1] && b[1].length).map(b => [b[0], b[1]]);
const POS_TR = { noun:'isim', verb:'fiil', adjective:'sıfat', adverb:'zarf', pronoun:'zamir', preposition:'edat', conjunction:'bağlaç',
  interjection:'ünlem', abbreviation:'kısaltma', phrase:'deyim', article:'tanımlık', prefix:'önek', suffix:'sonek', 'auxiliary verb':'yardımcı fiil', exclamation:'ünlem' };
function tidy(out, src) {
  if (out && /^[a-z]/.test(src) && /^[A-ZÇĞİÖŞÜ]/.test(out) && out.split(' ').length <= 4) return (out[0] === 'İ' ? 'i' : out[0].toLowerCase()) + out.slice(1);
  return out;
}
async function enhance(res) {
  if (res.src === 'tr' && !res.notFound) return null;      // Türkçe girişte çevrimdışı sonuç yeterli
  const text = res.en;
  let sl = res.notFound && res.src === 'tr' ? 'tr' : 'auto';
  let d = await gtx(text, sl, sl === 'tr' ? 'en' : 'tr', ['t', 'bd', 'ex', 'md']);
  if (!d) return null;
  const src = d[2];
  if (sl === 'auto' && src === 'tr') { sl = 'tr'; d = await gtx(text, 'tr', 'en', ['t', 'bd']); if (!d) return null; }   // Türkçe çıktı: İngilizcesini iste
  if (src === 'tr' || sl === 'tr') {
    const en = tidy(gMain(d), text);
    if (!en || en.toLowerCase() === text.toLowerCase()) return null;
    const off = await lookupOffline(en);
    return Object.assign(off.notFound ? res : off, { src: 'tr', en, tr: text, notFound: false, offline: false,
      en_alts: gAlts(d).map(([p, ws]) => [POS_TR[p] || p, ws.slice(0, 6)]) });
  }
  let main = gMain(d); const alts = gAlts(d);
  const flat = alts.flatMap(a => a[1]);
  if (flat.length && text.split(' ').length <= 3 && !flat.map(x => x.toLowerCase()).includes(main.toLowerCase())) main = flat[0];
  main = tidy(main, text);
  if (!main) return null;
  // çekimli/düzensiz biçimlerde ("fell", "went") ve yardımcı kelimelerde çevrimdışı anlam daha doğru: onu koru
  const keepOffline = !res.notFound && (res.root || res.fwPos);
  const out = Object.assign({}, res, { tr: keepOffline ? res.tr : main, notFound: false, offline: false });
  // Google'ın anlam grupları, çevrimdışı olanlara eklenir
  const merged = new Map(res.alts.map(([p, ws]) => [p, ws.slice()]));
  for (const [p, ws] of alts) { const k = POS_TR[p] || p; if (!merged.has(k)) merged.set(k, []);
    for (const w of ws.slice(0, 8)) if (w.toLowerCase() !== main.toLowerCase() && !merged.get(k).includes(w)) merged.get(k).push(w); }
  out.alts = [...merged.entries()].map(([p, ws]) => [p, ws.slice(0, 10)]).filter(a => a[1].length);
  if (!out.definition) { try { out.definition = d[12][0][1][0][0]; } catch (e) {} }
  if (out.examples.length < 3) {
    try {
      const exs = (d[13][0] || []).map(x => x[0]).filter(s => s && s.replace(/<[^>]+>/g, '').length <= 120).sort((a, b) => a.length - b.length);
      const need = exs.slice(0, 3 - out.examples.length);
      if (need.length) {
        const plain = need.map(s => s.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'"));
        const t2 = await gtx(plain.join('\n'), 'en', 'tr', ['t']);
        const trs = gMain(t2).split('\n');
        need.forEach((s, i) => out.examples.push({ en: s, tr: trs.length === need.length ? trs[i].trim() : '' }));
      }
    } catch (e) {}
  }
  if (!out.phonetic && !text.includes(' ')) {
    const t3 = await netGet('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(text.toLowerCase()), 3500);
    try { const j = JSON.parse(t3); out.phonetic = j[0].phonetic || (j[0].phonetics.find(p => p.text) || {}).text || ''; } catch (e) {}
  }
  return out;
}

/* ------------------------------------------------------------------ baloncuk */
function stem(trWord) {
  let w = trLower(String(trWord).trim().split(' ').pop() || '');
  w = w.replace(/(mak|mek|mış|miş|muş|müş|[ıiuü]yor|d[ıiuü]|t[ıiuü]|ma|me)$/, '');
  return w.length > 4 ? w.slice(0, -1) : w;
}
async function quick(word, ctxTr) {
  await dataReady;
  const key = word.toLowerCase().replace(/[’‘]/g, "'");
  if (FW[key]) return { word, tr: FW[key][0], pos: FW[key][1], alts: [], ctx: false };
  const ls = lemmas(key);
  const root = rootInfo(key);
  const order = FORMS[key] ? [FORMS[key], ...ls.filter(x => x !== FORMS[key])] : (EN[key] ? ls : ls);
  const cands = [];   // [tr, pos, lemma]
  for (const l of order) {
    for (const w of split(EN[l][2])) cands.push([w, '', l]);
    for (const s of sensesOf(l)) for (const w of s.tr) cands.push([w, s.pos, l]);
  }
  for (const c of cands) if (!c[1]) { const s = cands.find(x => x[0] === c[0] && x[1]); if (s) c[1] = s[1]; }
  let pick = null, ctx = false;
  if (ctxTr) {
    const low = trLower(ctxTr);
    for (const c of cands) {
      const s = stem(c[0]);
      if (s.length >= 2 && new RegExp('(^|[^a-zçğıöşü])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(low)) { pick = c; ctx = true; break; }
    }
  }
  if (!pick && cands.length) pick = cands[0];
  if (!pick) {   // çevrimdışı sözlükte yok -> internet varsa Google
    const d = await gtx(word, 'en', 'tr', ['t', 'bd']);
    if (!d) return { word, tr: '', pos: '', alts: [], ctx: false, missing: true };
    const alts = gAlts(d); const flat = alts.flatMap(a => a[1]);
    return { word, tr: tidy(gMain(d), key), pos: alts[0] ? (POS_TR[alts[0][0]] || alts[0][0]) : '', alts: flat.slice(0, 4), ctx: false };
  }
  const others = [];
  for (const c of cands) if (c[0] !== pick[0] && !others.includes(c[0])) others.push(c[0]);
  return { word, tr: pick[0], pos: pick[1], alts: others.slice(0, 4), ctx,
    root: pick[2] !== key ? { word: pick[2], kind: (root && root.word === pick[2] ? root.kind : 'kökü') } : null };
}

/* ------------------------------------------------------------------ öneriler (arama çubuğu) */
function lowerBound(arr, x) { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < x) lo = m + 1; else hi = m; } return lo; }
function prefixed(keys, p, max = 600) {
  const out = []; for (let i = lowerBound(keys, p); i < keys.length && out.length < max; i++) { if (!keys[i].startsWith(p)) break; out.push(keys[i]); }
  return out;
}
async function suggest(text, n = 8) {
  await dataReady;
  const t = norm(text); if (!t) return [];
  const low = t.toLowerCase(), tl = trLower(t);
  const trChars = /[çğıöşüÇĞİÖŞÜ]/.test(t);
  const items = [];
  if (!trChars) for (const k of prefixed(enKeys, low)) {
    const e = EN[k]; if (!e) continue;
    items.push({ w: ENC[k] || k, tr: split(e[2])[0] || '', lang: 'en', s: (k === low ? -1e9 : 0) + e[1] + k.length * 3 });
  }
  for (const k of prefixed(trKeys, tl)) {
    const e = TR[TRL[k]];
    items.push({ w: TRL[k], tr: split(e[0])[0] || '', lang: 'tr', s: (k === tl ? -1e9 : 0) + e[1] * (trChars ? 0.5 : 2.5) + k.length * 3 });
  }
  if (!trChars && low.length >= 3) { const F = foldIdx(); for (const f of prefixed(F.keys, low, 200)) for (const k of F.m.get(f)) {   // ogret → öğretmen
    const e = TR[TRL[k]];
    items.push({ w: TRL[k], tr: split(e[0])[0] || '', lang: 'tr', s: (f === low ? -1e9 : 0) + e[1] * 1.5 + k.length * 3 });
  } }
  if (!items.length && low.length >= 4) return didYouMean(t, 5).filter(x => x.d <= 1).map(x => Object.assign(x, { fz: 1 }));   // yazarken: yalnız çok yakın olanlar
  items.sort((a, b) => a.s - b.s);
  const seen = new Set(), out = [];
  for (const it of items) { const k = it.lang + it.w.toLowerCase(); if (seen.has(k)) continue; seen.add(k); out.push(it); if (out.length >= n) break; }
  return out;
}

/* ------------------------------------------------------------------ kelime defteri (IndexedDB) */
let dbp = null;
function idb() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open('ingilizce-sozlugum', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      const w = d.createObjectStore('words', { keyPath: 'id', autoIncrement: true });
      w.createIndex('key', 'key', { unique: true });
      const h = d.createObjectStore('history', { keyPath: 'id', autoIncrement: true });
      h.createIndex('key', 'key');
    };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function st(name, mode = 'readonly') { return (await idb()).transaction(name, mode).objectStore(name); }
const all = async name => reqP((await st(name)).getAll());
const getByKey = async (name, key) => reqP((await st(name)).index('key').get(key));
const put = async (name, obj) => { const id = await reqP((await st(name, 'readwrite')).put(obj)); changed(); return id; };
const del = async (name, id) => { await reqP((await st(name, 'readwrite')).delete(id)); changed(); };
let backupT = null;
function changed() {   // masaüstünde her değişiklikten sonra yedek dosyası yazılır
  if (!DESKTOP) return; clearTimeout(backupT);
  backupT = setTimeout(async () => { await pyReady; if (py) py.save_backup(await exportJSON()); }, 1500);
}

async function stats() {
  const ws = await all('words'), h = (await all('history')).length, t = dayKey();
  return { total: ws.length, learned: ws.filter(w => w.learned).length, history: h, due: ws.filter(w => isDue(w, t)).length };
}

/* ------------------------------------------------------------------ aralıklı tekrar
 * Her kelimenin bir aşaması (lv) ve tekrar günü (due) var. Bildikçe aralar uzar: 1 gün, 3 gün, 1 hafta, 2 hafta, 1 ay.
 * 1 ay sonra da hatırlanırsa "öğrenildi" (sonra 3 ayda bir yoklanır). Bilemediğin ertesi gün yine gelir. */
const SRS_DAYS = [1, 3, 7, 14, 30, 90], SRS_TOP = SRS_DAYS.length;   // lv 6 = öğrenildi
const addDays = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dayKey(d); };
const isDue = (w, t = dayKey()) => !w.due || w.due <= t;
async function ensureSrs() {   // eski kelimeler: zayıflar bugün, gerisi günde 15'er; eskiden "öğrenildi" olanlar bir hafta içinde bir kez yoklanır
  const t = dayKey(), ws = (await all('words')).filter(w => w.lv == null);
  if (!ws.length) return 0;
  ws.sort((a, b) => (a.streak || 0) - (b.streak || 0) || b.id - a.id);
  let i = 0, j = 0;
  for (const w of ws) {
    if (w.learned) { w.lv = SRS_TOP - 1; w.due = addDays(t, 1 + (j++ % 7)); }
    else { const k = w.streak || 0; w.lv = k >= 3 ? 2 : k >= 1 ? 1 : 0; w.due = addDays(t, Math.floor(i++ / 15)); }
    await put('words', w);
  }
  return ws.length;
}
async function srsAnswer(id, ok) {
  const w = await reqP((await st('words')).get(id)); if (!w) return null;
  const t = dayKey(), first = w.rvd !== t, was = !!w.learned, lv0 = w.lv || 0;
  if (ok) { w.correct = (w.correct || 0) + 1; w.streak = (w.streak || 0) + 1; }
  else { w.wrong = (w.wrong || 0) + 1; w.streak = 0; }
  let moved = false;
  if (ok && first && isDue(w, t)) { w.lv = Math.min(lv0 + 1, SRS_TOP); w.due = addDays(t, SRS_DAYS[w.lv - 1]); moved = true; }   // günün ilk doğru cevabı aşama atlatır
  if (!ok) { if (first) w.lv = Math.max(0, lv0 - 2); w.due = addDays(t, 1); moved = true; }   // bilemediğin yarın yine gelir
  if (moved) w.learned = w.lv >= SRS_TOP ? 1 : 0;
  w.rvd = t; w.last_review = now(); await put('words', w); Prog.track('rv');
  return { lv: w.lv, due: w.due, moved, learnedNow: !was && !!w.learned, stats: await stats() };
}
const lookable = key => { const k = enKey(String(key || '').toLowerCase()); return !!(k && EN[k] && !FW[k]); };   // geçmişte "en" hep İngilizce kelime (Türkçe aramada da)
async function lookupsPending(max = 8) {   // önceki günlerde (son 7 gün) baktığın, sözlüğünde olmayan, henüz sorulmamış kelimeler
  const t = dayKey(), since = addDays(t, -7), lq = Prog.get().lq || {}, inDict = new Set((await all('words')).map(w => w.key));
  const hs = (await all('history')).sort((a, b) => b.id - a.id), out = [], seen = new Set();
  for (const h of hs) {
    const d = String(h.looked_at || '').slice(0, 10); if (!d || d >= t) continue; if (d < since) break;
    if (seen.has(h.key)) continue; seen.add(h.key);
    if (inDict.has(h.key) || lq[h.key] || !lookable(h.key)) continue;
    out.push({ en: h.en, tr: h.tr, key: h.key, day: d, src: h.src || 'en' }); if (out.length >= max) break;
  }
  return out;
}
const minsAgo = s => (Date.now() - new Date(String(s).replace(' ', 'T')).getTime()) / 60000;
async function addWord(en, tr, note, details, auto) {
  const key = en.toLowerCase();
  const old = await getByKey('words', key);
  const d = details || {};
  const rec = Object.assign(old || { added_at: now(), learned: 0, correct: 0, wrong: 0, streak: 0, last_review: null, lv: 0, due: dayKey(), auto: auto ? 1 : 0 }, {
    word: en, key, meaning: tr || (old && old.meaning) || '',
    alts: d.alts || (old && old.alts) || [], examples: (d.examples && d.examples.length ? d.examples : (old && old.examples)) || [],
    phonetic: d.phonetic || (old && old.phonetic) || '', definition: d.definition || (old && old.definition) || '',
    note: note || (old && old.note) || '',
  });
  await put('words', rec);
  if (!old) Prog.track('add');
}

/* ------------------------------------------------------------------ yedek */
async function exportJSON() {
  return JSON.stringify({ app: 'ingilizce-sozlugum', v: 1, date: now(), words: await all('words'), history: await all('history'),
    ogrenme: Prog._d, ad: Settings.get('ad', '') });
}
async function importJSON(text, merge = true) {
  const d = JSON.parse(text);
  if (!d || !Array.isArray(d.words)) throw new Error('Geçersiz yedek dosyası');
  let n = 0;
  for (const w of d.words) {
    const key = String(w.word || '').toLowerCase(); if (!key) continue;
    const old = await getByKey('words', key);
    if (old && merge) continue;
    const rec = Object.assign({}, w, { key }); delete rec.id; if (old) rec.id = old.id;
    await put('words', rec); n++;
  }
  if (d.ogrenme && typeof d.ogrenme === 'object' && !Object.keys(Prog._d.u || {}).length) { Prog._d = d.ogrenme; Prog.save(); }
  if (d.ad && !Settings.get('ad')) Settings.set('ad', d.ad);
  if (Array.isArray(d.history) && !(await all('history')).length)
    for (const h of d.history) { const r = Object.assign({}, h, { key: String(h.en || '').toLowerCase() }); delete r.id; await put('history', r); }
  await ensureSrs();
  return n;
}
async function migrateLegacy() {   // eski bilgisayar sürümündeki (sozluk.db) kelimeleri bir kez taşı
  await pyReady; if (!py) return;
  const L = await py.legacy_data(); if (!L) return;
  for (const w of L.words) {
    const key = w.word.toLowerCase(); if (await getByKey('words', key)) continue;
    await put('words', { word: w.word, key, meaning: w.meaning || '', alts: w.alts || [], examples: w.examples || [],
      phonetic: w.phonetic || '', definition: w.definition || '', note: w.note || '', added_at: w.added_at || now(),
      learned: w.learned || 0, correct: w.correct || 0, wrong: w.wrong || 0, streak: w.streak || 0, last_review: w.last_review || null });
  }
  for (const h of L.history) await put('history', { en: h.en, tr: h.tr, looked_at: h.looked_at, key: String(h.en).toLowerCase() });
  await py.legacy_done();
}

/* ------------------------------------------------------------------ ses */
let voices = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return [];
  voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
  const score = v => (/premium|enhanced|natural|neural/i.test(v.name) ? 0 : 10) + (/en[-_]US/i.test(v.lang) ? 0 : 2) + (v.localService ? 0 : 1)
    + (/ava|samantha|zoe|evan|nathan|google us/i.test(v.name) ? -1 : 0);
  voices.sort((a, b) => score(a) - score(b));
  return voices;
}
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); window.onVoicesChanged && window.onVoicesChanged(); }; }
function webSpeak(text, slow) {
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const name = Settings.get('webVoice');
  const v = voices.find(x => x.name === name) || voices[0];
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
  u.rate = slow ? 0.7 : 0.95;
  return new Promise(res => { u.onend = u.onerror = () => res(true); speechSynthesis.speak(u); });
}

/* ------------------------------------------------------------------ ayarlar */
const Settings = {
  _d: (() => { try { return JSON.parse(localStorage.getItem('ayarlar') || '{}'); } catch (e) { return {}; } })(),
  get(k, def) { return k in this._d ? this._d[k] : def; },
  set(k, v) { this._d[k] = v; localStorage.setItem('ayarlar', JSON.stringify(this._d)); },
};

/* ------------------------------------------------------------------ öğrenme ilerlemesi + günlük görevler */
const dayKey = (d = new Date()) => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; };
const Prog = {
  _d: (() => { try { return JSON.parse(localStorage.getItem('ogrenme') || '{}'); } catch (e) { return {}; } })(),
  get() { const d = this._d; d.u = d.u || {}; d.y = d.y || []; d.g = d.g || {}; return d; },
  save() { localStorage.setItem('ogrenme', JSON.stringify(this._d)); changed(); },
  day(k = dayKey()) { const g = this.get().g; return g[k] || (g[k] = {}); },
  track(key, n = 1) { const t = this.day(); t[key] = (t[key] || 0) + n; this.save(); window.onTrack && window.onTrack(key); },
};
let wodList = null;
function wordOfDay(k) {   // günün kelimesi: tarihe göre seçilir, iki telefonda da aynı kelime çıkar
  if (!wodList) wodList = Object.keys(EN).filter(w => /^[a-z]{4,}$/.test(w) && !ENC[w] && !EN_EK[w] && EN[w][4] && EN[w][4].length && EN[w][2] && EN[w][1] >= 1500 && EN[w][1] <= 9000).sort();
  let h = 2166136261; for (const c of 'gk' + k) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return wodList[(h >>> 0) % wodList.length];
}

/* ------------------------------------------------------------------ sınırsız soru üretici
 * data/ex.json'daki 41.913 gerçek İngilizce–Türkçe cümleden (Tatoeba) her seferinde yeni boşluk doldurma üretir.
 * Cümlenin Türkçesi de gösterilir: böylece iki şıkkın birden uyduğu belirsiz sorular çıkmaz. */
const GROUPS = {
  be: { w: ['am', 'is', 'are', 'was', 'were'],
    e: 'I → *am* · he / she / it ve tekil isim → *is* · you / we / they ve çoğul → *are* · geçmişte: I / he / she / it → *was*, you / we / they → *were*.' },
  do: { w: ['do', 'does', 'did'], neg: ["don't", "doesn't", "didn't"],
    e: 'Geniş zaman: he / she / it → *does*, diğerleri → *do* · geçmiş zaman: hepsi → *did*. Olumsuzu: don\'t / doesn\'t / didn\'t.' },
  have: { w: ['have', 'has', 'had'], neg: ["haven't", "hasn't", "hadn't"],
    e: 'he / she / it → *has*, diğerleri → *have* · geçmiş ve past perfect → *had*.' },
  edat: { w: ['in', 'on', 'at', 'to', 'for', 'with', 'from', 'by', 'of', 'about'], not: { about: ['of', 'on'], of: ['about'], on: ['about'] } },
  baglac: { w: ['because', 'although', 'while', 'when', 'if', 'unless', 'until', 'before', 'after', 'but'], noQ: true },
};
const GNOTE = {
  in: 'içinde, -de · ay, yıl, şehir, ülke: in May, in 2020, in Paris', on: 'üstünde · gün ve tarih: on Monday, on 5 May',
  at: 'nokta gibi düşünülen yer ve saat: at home, at school, at 7 o\'clock', to: '-e, -a (yön): go to school',
  for: 'için · süre: for two hours', with: 'ile, birlikte', from: '-den, -dan (nereden)', by: 'tarafından · araç: by bus · -e kadar: by Friday',
  of: '-in, -ın (iyelik, parça): a cup of tea', about: 'hakkında',
  because: 'çünkü (+ cümle)', although: '-e rağmen, -diği halde (+ cümle)', while: '-ken · oysa', when: '-dığında, -ince',
  if: 'eğer, -se', unless: '-medikçe (= if … not)', until: '-e kadar', before: '-den önce', after: '-den sonra', but: 'ama, fakat',
};
const TOK = /[A-Za-z]+(?:'[A-Za-z]+)?/g;
// argo / küfür: bu kelimelerin geçtiği cümleler ve Türkçesi böyle olan şıklar hiç kullanılmaz
const EN_BAD = /\b(fuck\w*|shit\w*|bitch\w*|bastards?|dick|dicks|cocks?|pussy|whores?|sluts?|cunts?|ass|asses|asshole\w*|dumbass\w*|arse\w*|crap\w*|piss\w*|tits?|boobs?|horny|porn\w*|sex\w*|rap(e|ed|es|ist|ing)|nude|naked|bang\w*|screw\w*|damn\w*|wank\w*|nigg\w*|fag\w*|retard\w*|hell|bloody|suck\w*|butt|butts|condoms?|virgin\w*|orgasm\w*|erotic\w*|prostitut\w*|drunk\w*|molest\w*|pervert\w*|incest\w*|pa?edophil\w*|genital\w*|penis\w*|vagina\w*|nipples?|testic\w*|masturbat\w*|brothel\w*|hookers?|pimp\w*|effeminate|queer\w*|dyke\w*|bimbo\w*|tranny)\b/i;
const TR_BAD = /(^|[^a-zçğıöşü])(sik|sikmek|sikiş\w*|siktir\w*|amcık\w*|göt|götü|orospu\w*|piç|yarak|yarrak|ibne|pezevenk|kahpe|sürtük|taşak\w*|bok|kaltak|fahişe\w*|seks\w*|sevişmek|çıplak|tecavüz\w*)([^a-zçğıöşü]|$)/;
const TRSTOP = new Set(['bir', 'çok', 'daha', 'gibi', 'olan', 'olarak', 'için', 'ile', 'kendi', 'şey', 'veya', 'yer', 'yerde', 'kimse', 'birini', 'birine', 'bir şey']);
let GX = null;
const posOf = k => (EN[k] && EN[k][3] && EN[k][3][0] && EN[k][3][0][0]) || '';
const rankOf = k => (EN[k] && EN[k][1]) || 1e6;
const firstTr = k => split(EN[k] && EN[k][2]).slice(0, 2).join(', ').replace(/\s+/g, ' ');
function trFor(L, p, M) {   // M: elle yazılmış anlamlar (YDS listesi, senin kelimelerin)
  if (M && M.has(L)) return M.get(L);
  const s = ((EN[L] && EN[L][3]) || []).find(x => x[0] === p && x[2]);
  return s ? split(s[2]).slice(0, 2).join(', ').replace(/\s+/g, ' ') : firstTr(L);
}
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rnd = a => a[Math.floor(Math.random() * a.length)];
function mix(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function lemmaOf(t) { if (FORMS[t] && EN[FORMS[t]]) return FORMS[t]; return lemmas(t)[0] || null; }
function formOf(t, L) {
  if (t === L) return 'base';
  if (FORMS[t] === L) return 'irr';
  if (t.endsWith('ing')) return 'ing';
  if (t.endsWith('ed')) return 'ed';
  if (t.endsWith('s')) return 's';
  if (t.endsWith('est')) return 'est';
  if (t.endsWith('er')) return 'er';
  return '';
}
const toksOf = en => en.replace(/[’‘]/g, "'").match(TOK) || [];
function gx() {   // ilk kullanımda bir kez: kelime → cümleler dizini ve şık kovaları
  if (GX) return GX;
  const by = new Map(), cap = new Map(), bi = new Map(), REV = {}, PREP = new Set(GROUPS.edat.w);
  for (const f in FORMS) (REV[FORMS[f]] = REV[FORMS[f]] || []).push(f);
  for (let i = 0; i < EX.length; i++) {
    const [en, tr] = EX[i]; if (!tr || /["()\d]|--/.test(en) || EN_BAD.test(en) || TR_BAD.test(trLower(tr))) continue;
    const toks = toksOf(en); if (toks.length < 4 || toks.length > 16) continue;
    if (tr.split(/\s+/).length < toks.length * 0.45) continue;   // Türkçesi eksik çevrilmiş olabilir
    const seen = new Set();
    toks.forEach((t0, j) => {
      const t = t0.toLowerCase();
      if (j > 0 && t0[0] !== t[0]) cap.set(t, (cap.get(t) || 0) + 1);
      if (j > 0 && PREP.has(t)) { const k = toks[j - 1].toLowerCase() + ' ' + t; bi.set(k, (bi.get(k) || 0) + 1); }
      if (seen.has(t)) return; seen.add(t);
      let a = by.get(t); if (!a) by.set(t, a = []); a.push(i);
    });
  }
  const buckets = new Map();
  for (const [t, ids] of by) {
    if (t.length < 3 || t.includes("'") || FW[t] || (cap.get(t) || 0) * 2 > ids.length) continue;   // özel isimleri (Tom, Paris…) at
    const L = lemmaOf(t); if (!L || FW[L] || !EN[L][2] || EN_BAD.test(t) || EN_BAD.test(L) || TR_BAD.test(trLower(EN[L][2]))) continue;
    const f = formOf(t, L), p = f === 'ing' || f === 'ed' ? 'fiil' : posOf(L);
    if (!f || !p) continue;
    const key = p + '|' + f; let b = buckets.get(key); if (!b) buckets.set(key, b = []);
    b.push([t, L, rankOf(L)]);
  }
  return (GX = { by, buckets, REV, cap, bi });
}
function formsOf(L) {   // remember → remember, remembers, remembered, remembering
  const { by, REV, cap } = gx(), last = L[L.length - 1], e = L.replace(/e$/, ''), y = L.replace(/y$/, 'i');
  const c = [L, L + 's', L + 'es', L + 'd', L + 'ed', L + 'ing', e + 'ing', e + 'ed', y + 'es', y + 'ed', L + last + 'ed', L + last + 'ing',
    L + 'r', L + 'er', L + 'st', L + 'est', y + 'er', y + 'est', ...(REV[L] || [])];
  return [...new Set(c)].filter(x => by.has(x) && (cap.get(x) || 0) * 2 <= by.get(x).length && (x === L || lemmaOf(x) === L));
}
function trStems(m) {   // "terk etmek, bırakmak" → ["terk", "bıra"] : Türkçe cümlede bu anlamın geçtiğini yoklamak için
  const out = [];
  for (let p of String(m || '').split(/[,;|/]/)) {
    p = trLower(p).replace(/\(.*?\)/g, ' ').replace(/[^a-zçğıöşüâîû\s]/g, ' ').trim(); if (!p) continue;
    const ws = p.split(/\s+/).filter(x => x.length >= 3 && !TRSTOP.has(x)); if (!ws.length) continue;
    const w = ws.length === 1 ? ws[0].replace(/(mek|mak)$/, '') : ws[0];
    if (w.length >= 4) out.push(w.slice(0, Math.min(5, Math.max(4, w.length - 1))));
  }
  return [...new Set(out)];
}
const trHas = (tr, stems) => { const tt = trLower(tr).split(/[^a-zçğıöşüâîû]+/); return tt.some(t => stems.some(s => t.startsWith(s))); };
const capOf = (surf, x) => surf[0] !== surf[0].toLowerCase() ? x[0].toUpperCase() + x.slice(1) : x;
const blankOut = (en, surf) => en.replace(/[’‘]/g, "'").replace(new RegExp(`(^|[^A-Za-z'])${escRe(surf)}(?![A-Za-z'])`), '$1----');
function distractors(f, L, p, fo, toks, pref, mean, same) {   // aynı tür ve biçimde, benzer zorlukta, anlamı farklı kelimeler
  const { buckets } = gx(), b = buckets.get(p + '|' + fo) || [];
  const r = rankOf(L), lo = r / 3, hi = Math.max(r * 3, 2500);
  const inS = new Set(toks.map(t => t.toLowerCase()));
  const my = new Set([...split(EN[L][2]), ...String(mean || '').split(/[,;|/]/)].map(x => trLower(x.trim())).filter(Boolean));
  const ok = ([t, Lt], out) => t !== f && Lt !== L && !inS.has(t) && !out.some(o => o[1] === Lt) && !split(EN[Lt][2]).some(x => my.has(trLower(x))) && !(same && same(L, Lt));
  const out = [];
  if (pref) for (const x of mix(b.filter(x => pref.has(x[1])))) { if (out.length >= 2) break; if (ok(x, out)) out.push(x); }
  for (const x of mix(b.filter(x => x[2] >= lo && x[2] <= hi))) { if (out.length >= 3) break; if (ok(x, out)) out.push(x); }
  return out;
}
function vocabQ(tg, seen, pref, M, same) {   // kelimeyi gerçek bir cümlede boşluk yap
  const L = tg.w.toLowerCase().trim();
  if (L.includes(' ') || !EN[L]) return null;
  const { by } = gx(), forms = formsOf(L); if (!forms.length) return null;
  const stems = trStems(tg.m + '|' + (EN[L][2] || ''));
  const cand = [];
  for (const f of forms) for (const i of by.get(f)) if (!seen.has(i)) cand.push([i, f]);
  for (const [i, f] of mix(cand).slice(0, 80)) {
    const [en, tr] = EX[i], toks = toksOf(en);
    if (toks.filter(t => t.toLowerCase() === f).length !== 1) continue;
    if (stems.length && !trHas(tr, stems)) continue;   // cümlede başka bir anlamı kullanılmış olabilir
    const surf = toks.find(t => t.toLowerCase() === f), fo = formOf(f, L), p = fo === 'ing' || fo === 'ed' ? 'fiil' : posOf(L);
    const ds = distractors(f, L, p, fo, toks, pref, tg.m, same); if (ds.length < 3) continue;
    const o = mix([f, ...ds.map(d => d[0])]).map(x => capOf(surf, x));
    return { t: 'mc', s: blankOut(en, surf), o, a: o.indexOf(capOf(surf, f)), tr, sid: i, tw: tg.w, id: `g:${i}:${f}`, u: '_gen',
      e: `*${f}*${f !== L ? ` (${L})` : ''} = ${tg.m || firstTr(L)}. Diğer şıklar: ${ds.map(d => `${d[0]} (${trFor(d[1], p, M)})`).join(' · ')}` };
  }
  return null;
}
const shortM = m => String(m).split(/[,;|]/).map(s => s.trim()).filter(Boolean).slice(0, 2).join(', ');
const mKeys = m => String(m).split(/[,;|]/).map(s => trLower(s.replace(/\(.*?\)/g, '').trim())).filter(Boolean);
function meanQ(tg, list, dir, same) {   // anlam sorusu: EN → TR ya da TR → EN
  const mine = new Set(mKeys(tg.m)), pos = w => posOf(w.toLowerCase()), tp = pos(tg.w);
  const others = mix(list.filter(x => x.w.toLowerCase() !== tg.w.toLowerCase() && !mKeys(x.m).some(k => mine.has(k)) && !(same && same(tg.w, x.w))))
    .sort((a, b) => (pos(b.w) === tp) - (pos(a.w) === tp));
  const pick = []; for (const x of others) { if (pick.length >= 3) break; if (!pick.some(p => shortM(p.m) === shortM(x.m) || p.w === x.w)) pick.push(x); }
  if (pick.length < 3) return null;
  const o = mix([tg, ...pick]);
  return dir === 'en'
    ? { t: 'mc', s: `“${tg.w}” kelimesinin anlamı hangisi?`, o: o.map(x => shortM(x.m)), a: o.indexOf(tg), say: tg.w, tw: tg.w, id: `m:${tg.w}`, u: '_gen', e: `*${tg.w}* = ${tg.m}` }
    : { t: 'mc', s: `“${shortM(tg.m)}” İngilizcesi hangisi?`, o: o.map(x => x.w), a: o.indexOf(tg), tw: tg.w, id: `t:${tg.w}`, u: '_gen', e: `*${tg.w}* = ${tg.m}` };
}
/* ---- aralıklı tekrar soruları: kelimenin aşamasına göre zorlaşır (seç → cümlede kullan → yaz) */
function dictPool(key, n = 40) {   // şık için sözlükten aynı türde, benzer zorlukta kelimeler
  const k = enKey(String(key).toLowerCase()), p = (k && posOf(k)) || 'isim', r = k ? rankOf(k) : 3000;
  const b = (gx().buckets.get(p + '|base') || []).filter(x => x[2] >= r / 3 && x[2] <= Math.max(r * 3, 3000));
  return mix(b).slice(0, n).map(x => ({ w: x[1], m: firstTr(x[1]) })).filter(x => x.m && x.w !== k);
}
function typeQ(w) {   // Türkçesinden İngilizcesini yaz; ilk harf ipucu
  const k = norm(w.word), m = shortM(w.meaning || firstTr(enKey(k.toLowerCase()) || ''));
  return { t: 'yaz', s: `“${m}” İngilizcesi ne?`, m, a: [k], hint: k.split(' ').map(x => x[0] + x.slice(1).replace(/[A-Za-z]/g, '_')).join(' '),
    say: k, tw: k, id: 'y:' + k, e: `*${k}* = ${w.meaning || m}` };
}
function srsQ(w, words) {
  const lv = w.lv || 0, tg = { w: w.word, m: w.meaning || firstTr(enKey(w.word.toLowerCase()) || '') };
  const mine = words.filter(x => x.meaning && x.id !== w.id).map(x => ({ w: x.word, m: x.meaning }));
  const M = new Map(words.filter(x => x.meaning).map(x => [x.word.toLowerCase(), x.meaning]));
  let st = 3, q = lv >= 4 ? typeQ(w) : null;   // 0: anlamını seç · 1: İngilizcesini seç · 2-3: cümlede boşluk · 4+: yaz
  if (!q && lv >= 2) { q = vocabQ(tg, new Set(), new Set([...M.keys()].filter(l => EN[l])), M, null); st = 2; }
  if (!q) { q = meanQ(tg, mine.concat(dictPool(w.word)), lv === 0 ? 'en' : 'tr', null); st = 1; }
  if (!q) { q = typeQ(w); st = 3; }
  return Object.assign(q, { stage: st, stageAd: st === 3 ? 'Yazarak hatırla' : st === 2 ? 'Cümlede kullan' : q.id.startsWith('t:') ? 'İngilizcesini seç' : 'Anlamını seç' });
}
function gramQ(kind, seen) {   // am/is/are, edat, bağlaç… gerçek cümlede
  const G = GROUPS[kind]; if (!G) return null;
  const { by } = gx(), pool = G.neg && Math.random() < 0.3 ? G.neg : G.w;
  for (let tries = 0; tries < 60; tries++) {
    const ans = rnd(pool), ids = by.get(ans); if (!ids) continue;
    const i = rnd(ids); if (seen.has(i)) continue;
    const [en, tr] = EX[i]; if (G.noQ && /\?\s*$/.test(en)) continue;
    const toks = toksOf(en), low = toks.map(t => t.toLowerCase()); if (low.filter(t => t === ans).length !== 1) continue;
    const j = low.indexOf(ans), pw = low[j - 1] || '', nt = low[j + 1] || '';
    if (kind === 'edat' && ans === 'to' && nt && EN[nt] && posOf(nt) === 'fiil' && lemmaOf(nt) === nt) continue;   // mastar: want to go
    if (kind === 'baglac' && (!nt || (ans === 'after' && nt === 'all') || (ans === 'but' && /^(nothing|anything|all|everyone|everything|anyone|nobody|last)$/.test(pw)))) continue;
    const surf = toks[j], not = (G.not && G.not[ans]) || [];
    const alt = x => kind === 'edat' && pw && (gx().bi.get(pw + ' ' + x) || 0) >= 2;   // "get at" / "get to": ikisi de olabilir
    const others = mix(pool.filter(x => x !== ans && !not.includes(x) && !alt(x))).slice(0, 3);
    if (others.length < Math.min(3, pool.length - 1)) continue;
    const o = mix([ans, ...others]).map(x => capOf(surf, x));
    return { t: 'mc', s: blankOut(en, surf), o, a: o.indexOf(capOf(surf, ans)), tr, sid: i, id: `g:${i}:${ans}`, u: '_gen',
      e: G.e || `*${ans}*: ${GNOTE[ans] || ''}` };
  }
  return null;
}
/* ------------------------------------------------------------------ eş anlamlılar (Open English WordNet → data/syn.json) */
const ES_POS = { n: 'isim', v: 'fiil', a: 'sıfat', r: 'zarf' };
const trAll = k => EN[k] ? [...split(EN[k][2]), ...EN[k][3].flatMap(s => split(s[2]))] : [];
function esKey(text) {   // remembered → remember
  if (!ESA) return null;
  const low = String(text || '').trim().toLowerCase().replace(/[’‘]/g, "'");
  if (ESA[low]) return low;
  for (const x of [...lemmas(low), ...cands(low)]) if (ESA[x]) return x;
  return null;
}
function esOf(text, max = 10) {   // → [{ pos: 'fiil', items: [{ w: 'recall', tr: 'hatırlamak' }] }]
  const k = esKey(text); if (!k) return [];
  const tIdx = new Map(); trAll(k).forEach((x, i) => { const l = trLower(x); if (!tIdx.has(l)) tIdx.set(l, i); });
  const out = []; let left = max;
  for (const g of ESA[k].split('|')) {
    if (left <= 0) break;
    const i = g.indexOf(':'), pos = ES_POS[g.slice(0, i)] || '', ws = g.slice(i + 1).split(',').filter(w => EN[w]).slice(0, left);
    if (!ws.length) continue;
    out.push({ pos, items: ws.map(w => ({ w, tr: esTr(w, pos, tIdx) })) });
    left -= ws.length;
  }
  return out;
}
function esTr(w, pos, tIdx) {   // eş anlamlının Türkçesi: iki kelimenin de ana anlamlarına en yakın ortak karşılık (happy→fortunate: şanslı); yoksa aynı türdeki ilk anlamı
  let best = null, bi = 1e9;
  trAll(w).forEach((x, j) => { const i = tIdx.get(trLower(x)); if (i != null && 2 * i + j < bi) { bi = 2 * i + j; best = x; } });
  if (best) return best;
  const s = (EN[w][3] || []).find(x => x[0] === pos && x[2]);
  return (s ? split(s[2])[0] : split(EN[w][2])[0]) || '';
}
let ES_POOL = null;   // hedef kelime yetmezse: eş anlamlısı olan yaygın kelimeler
const esPool = () => ES_POOL || (ES_POOL = Object.keys(ESA).filter(k => !k.includes(' ') && rankOf(k) <= 9000).map(w => ({ w, m: firstTr(w) })));
function esQ(tw, M) {   // “remember” kelimesine anlamca en yakın kelime hangisi?
  const k = esKey(tw); if (!k || !EN[k]) return null;
  const groups = esOf(k, 10); if (!groups.length) return null;
  const g0 = groups[0], p = g0.pos;
  const pool = g0.items.filter(x => !x.w.includes(' ') && rankOf(x.w) <= 20000).slice(0, 3).sort((a, b) => rankOf(a.w) - rankOf(b.w)).slice(0, 2);   // yaygın olanlar
  if (!pool.length || !p) return null;
  const ans = rnd(pool).w, near = new Set([k, ...groups.flatMap(g => g.items.map(x => x.w)), ...esOf(ans, 10).flatMap(g => g.items.map(x => x.w))]);
  const mine = new Set([...trAll(k), ...trAll(ans)].map(trLower));
  const r = Math.max(rankOf(ans), rankOf(k)), lo = r / 4, hi = Math.max(r * 3, 3000);
  const cs = mix((gx().buckets.get(p + '|base') || []).filter(x => x[2] >= lo && x[2] <= hi)), out = [];
  for (const pass of [1, 0]) for (const [t, L] of cs) {   // önce WordNet'te de olan "gerçek" kelimeler
    if (out.length >= 3) break;
    if (t !== L || (pass && !ESA[L]) || near.has(L) || out.includes(L) || trAll(L).some(x => mine.has(trLower(x)))) continue;
    const back = esOf(L, 10).flatMap(g => g.items.map(x => x.w)); if (back.includes(k) || back.includes(ans)) continue;   // çeldirici de eş anlamlı çıkmasın
    out.push(L);
  }
  if (out.length < 3) return null;
  const o = mix([ans, ...out]), ansTr = g0.items.find(x => x.w === ans).tr;
  return { t: 'mc', s: `“${k}” kelimesine anlamca en yakın kelime hangisi?`, o, a: o.indexOf(ans), tr: `${k} = ${(M && M.get(k)) || firstTr(k)}`, say: k, tw, id: `s:${k}:${ans}`, u: '_gen', es: 1,
    e: `*${ans}* = ${ansTr}. Diğer şıklar: ${out.map(d => `${d} (${trFor(d, p)})`).join(' · ')}` };
}
function genSet(kind, n, opt = {}) {
  const seen = new Set(opt.seen || []), qs = [], ids = new Set();
  const push = q => { if (!q || ids.has(q.id)) return; ids.add(q.id); if (q.sid != null) seen.add(q.sid); qs.push(q); };
  if (kind === 'es') {   // eş anlamlısını bul: önce senin kelimelerin, sonra verilen liste, sonra yaygın kelimeler
    const T = (opt.targets || []).filter(t => t && t.w), M = new Map(T.filter(t => t.m).map(t => [t.w.toLowerCase(), t.m]));
    const F = new Set((opt.first || []).map(w => w.toLowerCase()));
    const order = [...mix(T.filter(t => F.has(t.w.toLowerCase()))), ...mix(T.filter(t => !F.has(t.w.toLowerCase()))), ...mix(esPool()).slice(0, 400)];
    for (const tg of order) { if (qs.length >= n) break; if (!qs.some(q => q.tw.toLowerCase() === tg.w.toLowerCase())) push(esQ(tg.w, M)); }
    return qs;
  }
  if (kind === 'kelime') {
    const T = (opt.targets || []).filter(t => t && t.w && t.m);
    const M = new Map(T.map(t => [t.w.toLowerCase(), t.m]));
    const pref = new Set([...M.keys()].filter(l => EN[l]));
    const nMean = Math.min(n, Math.max(2, Math.round(n * 0.3))), nEs = opt.es ? Math.min(2, n - nMean) : 0;
    const F = new Set((opt.first || []).map(w => w.toLowerCase()));   // önce bunlar (senin kelimelerin)
    const order = () => [...mix(T.filter(t => F.has(t.w.toLowerCase()))), ...mix(T.filter(t => !F.has(t.w.toLowerCase())))];
    const nCloze = n - nMean - nEs;
    for (const tg of order()) { if (qs.length >= nCloze) break; push(vocabQ(tg, seen, pref, M, opt.same)); }
    if (qs.length < nCloze) for (const tg of order()) { if (qs.length >= nCloze) break; if (!qs.some(q => q.tw === tg.w)) push(vocabQ(tg, new Set(), pref, M, opt.same)); }   // hepsi görüldüyse eskiler tekrar gelebilir
    if (nEs) { const k0 = qs.length; for (const tg of order()) { if (qs.length - k0 >= nEs) break; if (!qs.some(q => q.tw === tg.w)) push(esQ(tg.w, M)); } }   // eş anlamlısını bul
    for (const tg of order()) { if (qs.length >= n) break; if (!qs.some(q => q.tw === tg.w)) push(meanQ(tg, T, Math.random() < 0.5 ? 'en' : 'tr', opt.same)); }
    return mix(qs);
  }
  const kinds = kind.split(',');
  for (let t = 0; qs.length < n && t < n * 5; t++) push(gramQ(kinds[t % kinds.length], seen));
  for (let t = 0; qs.length < n && t < n * 5; t++) push(gramQ(kinds[t % kinds.length], new Set()));   // hepsi görüldüyse
  return qs;
}

/* ------------------------------------------------------------------ arayüzün kullandığı API */
const cache = new Map();
async function annotate(res) {
  const w = await getByKey('words', res.en.toLowerCase());
  const n = (await reqP((await st('history')).index('key').getAll(res.en.toLowerCase()))).length;
  return Object.assign(res, { inDict: !!w, learned: !!(w && w.learned), note: w ? w.note : '', lookCount: n });
}

window.Backend = {
  DESKTOP, LEARN_STREAK, dataReady,
  async init() {
    await dataReady;
    let desk = null;
    if (DESKTOP) { await pyReady; if (py) { desk = await py.init(); await migrateLegacy(); } }
    await ensureSrs();
    const hist = (await all('history')).sort((a, b) => b.id - a.id);
    const seen = new Set(), recent = [];
    for (const h of hist) { if (seen.has(h.key)) continue; seen.add(h.key); recent.push({ en: h.en, tr: h.tr }); if (recent.length >= 8) break; }
    const settings = Object.assign({ theme: Settings.get('theme', 'dark') }, desk ? desk.settings : {});
    return { desktop: !!desk, settings, voices: desk ? desk.voices : null, stats: await stats(), recent, learnStreak: LEARN_STREAK };
  },
  stats,
  webVoices: () => loadVoices().map(v => ({ id: v.name, name: v.name.replace(/^Microsoft /, '') + ' · ' + v.lang })),
  suggest,
  async lookup(text) {
    const k = norm(text).toLowerCase();
    if (!cache.has(k)) cache.set(k, await lookupOffline(text));
    return annotate(Object.assign({}, cache.get(k)));
  },
  async enhance(text, res) {
    const k = 'g:' + norm(text).toLowerCase();
    if (!cache.has(k)) { const r = await enhance(res); if (!r) return null; cache.set(k, r); cache.set(norm(text).toLowerCase(), r); }
    return annotate(Object.assign({}, cache.get(k)));
  },
  quick,
  async speak(text, slow, onEnd) {
    text = norm(text); if (!text) return;
    if (DESKTOP) { await pyReady; if (py) { const url = await py.speak(text, !!slow); if (url) return url; } }
    await webSpeak(text, slow); return null;
  },
  async log(en, tr, src) {   // src: 'en' | 'tr' (hangi yönde arandı) — aynı kelimeye 30 dakikadan uzun arayla ikinci kez bakınca sözlüğe kendiliğinden eklenir
    const key = en.toLowerCase(), before = await reqP((await st('history')).index('key').getAll(key));
    const h = (await all('history')).sort((a, b) => b.id - a.id)[0];
    if (!h || h.key !== key) await put('history', { en, tr, looked_at: now(), key, src: src || '' });
    let autoAdded = null;
    if (lookable(key) && before.some(x => minsAgo(x.looked_at) >= 30) && !(Prog.get().na || {})[key] && !(await getByKey('words', key))) {
      const d = cache.get('g:' + key) || cache.get(key) || await lookupOffline(en);
      await addWord(en, tr || d.tr, '', d.src === 'tr' ? null : d, true); autoAdded = en;
    }
    return Object.assign(await stats(), { autoAdded });
  },
  async undo_auto(en) {   // "geri al": sil ve bu kelimeyi bir daha kendiliğinden ekleme
    const key = en.toLowerCase(), w = await getByKey('words', key); if (w) await del('words', w.id);
    const d = Prog.get(), t = Prog.day(); (d.na = d.na || {})[key] = 1; if (w && t.add) t.add--; Prog.save(); return stats();
  },
  async add_word(en, tr, note) {
    const k = norm(en).toLowerCase();
    let d = cache.get('g:' + k) || cache.get(k);
    if (!d) { d = await lookupOffline(en); }
    await addWord(en, tr || d.tr, note, d.src === 'tr' && d.en.toLowerCase() !== k ? null : d);
    return stats();
  },
  async words(filt = '', only = 'all') {
    const f = trLower(filt);
    return (await all('words')).filter(w => (!f || trLower(w.word + ' ' + w.meaning + ' ' + (w.note || '')).includes(f))
      && (only === 'all' || (only === 'learned' ? w.learned : !w.learned))).sort((a, b) => b.id - a.id);
  },
  async update_word(id, meaning, note) { const w = await reqP((await st('words')).get(id)); w.meaning = meaning; w.note = note; await put('words', w); return true; },
  async delete_word(id) { await del('words', id); return stats(); },
  async set_learned(id, v) {   // elle "öğrendim": 3 ay sonra bir yoklama · "tekrar çalış": baştan, bugün
    const w = await reqP((await st('words')).get(id)), t = dayKey();
    Object.assign(w, v ? { learned: 1, lv: SRS_TOP, due: addDays(t, SRS_DAYS[SRS_TOP - 1]) } : { learned: 0, lv: 0, streak: 0, due: t });
    await put('words', w); return stats();
  },
  async refresh_examples(id) {
    const w = await reqP((await st('words')).get(id));
    await exReady();
    const k = enKey(w.word.toLowerCase());
    let pool = k ? (EN[k][4] || []).map(i => sentenceFor(k, i)) : [];
    for (const e of w.examples || []) if (!pool.some(p => p.en === e.en)) pool.push(e);
    if (pool.length > 1) {   // sıradaki cümleyi başa al
      const cur = w.examples && w.examples[0] ? pool.findIndex(p => p.en === w.examples[0].en) : -1;
      const nx = (cur + 1) % pool.length; pool = pool.slice(nx).concat(pool.slice(0, nx));
    }
    w.examples = pool; await put('words', w); return w.examples;
  },
  async history(mode = 'recent') {
    const hs = await all('history'); const words = new Set((await all('words')).map(w => w.key));
    const g = new Map();
    for (const h of hs) { const x = g.get(h.key) || { en: h.en, tr: h.tr, n: 0, looked_at: h.looked_at, last: 0 };
      x.n++; if (h.id > x.last) { x.last = h.id; x.looked_at = h.looked_at; x.en = h.en; x.tr = h.tr; } g.set(h.key, x); }
    const rows = [...g.values()].map(x => Object.assign(x, { inDict: words.has(x.en.toLowerCase()) }));
    rows.sort(mode === 'top' ? (a, b) => b.n - a.n || b.last - a.last : (a, b) => b.last - a.last);
    return rows.slice(0, 300);
  },
  async clear_history() { await reqP((await st('history', 'readwrite')).clear()); changed(); return stats(); },
  SRS_TOP, SRS_DAYS,
  async srs_session(mode = 'due') {   // due: bugün sorulacaklar (gecikenler önce) · extra: vakti gelmemişlerden en zayıf 10 kelime
    await ensureSrs();
    const t = dayKey(), ws = await all('words'), fut = ws.filter(w => !isDue(w, t)).map(w => w.due).sort();
    const info = { total: ws.length, tomorrow: fut.filter(d => d === addDays(t, 1)).length, next: fut[0] || null };
    if (mode === 'due') return Object.assign(info, { ids: ws.filter(w => isDue(w, t)).sort((a, b) => String(a.due || '').localeCompare(String(b.due || '')) || (a.lv || 0) - (b.lv || 0) || a.id - b.id).map(w => w.id) });
    const sc = w => (w.lv || 0) * 2 - (w.wrong || 0) + Math.random() * 3;
    return Object.assign(info, { ids: ws.filter(w => !isDue(w, t)).sort((a, b) => sc(a) - sc(b)).slice(0, 10).map(w => w.id) });
  },
  async word(id) { return reqP((await st('words')).get(id)); },
  async srs_q(id) { await exReady(); const ws = await all('words'), w = ws.find(x => x.id === id); return w ? { w, q: srsQ(w, ws) } : null; },
  srs_answer: srsAnswer,
  async lookups_pending() { await dataReady; return lookupsPending(8); },
  async lookups_set() {   // önceki günlerde baktığın kelimelerden "anlamı ne?" soruları
    await exReady();
    const items = await lookupsPending(8), yest = addDays(dayKey(), -1);
    const mine = (await all('words')).filter(x => x.meaning).map(x => ({ w: x.word, m: x.meaning })), qs = [];
    for (const it of items) {
      const k = enKey(it.key) || it.key, m = it.tr || firstTr(k);
      const q = meanQ({ w: it.en, m }, mine.concat(dictPool(k)), it.src === 'tr' ? 'tr' : 'en', null);   // Türkçesinden aradıysan İngilizcesini sor
      if (q) qs.push(Object.assign(q, { lk: it.en, lm: m, id: 'b:' + it.key }));
    }
    return { items, qs, label: items.length && items.every(x => x.day === yest) ? 'Dün baktığın kelimeler' : 'Son günlerde baktığın kelimeler' };
  },
  lookups_done(words) {   // soruldu: bir daha sorma (30 günden eskileri temizle)
    const d = Prog.get(), lq = d.lq = d.lq || {}, t = dayKey(), old = addDays(t, -30);
    for (const w of words) lq[String(w).toLowerCase()] = t;
    for (const k in lq) if (lq[k] < old) delete lq[k];
    Prog.save();
  },
  async csv() {
    const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    const rows = [['Kelime', 'Okunuş', 'Anlamı', 'Örnek cümle', 'Örnek (Türkçe)', 'Not', 'Eklendi', 'Öğrenildi']];
    for (const w of (await all('words')).sort((a, b) => a.word.localeCompare(b.word))) {
      const ex = (w.examples || [])[0] || { en: '', tr: '' };
      rows.push([w.word, w.phonetic, w.meaning, ex.en.replace(/<[^>]+>/g, ''), ex.tr, w.note, w.added_at, w.learned ? 'evet' : 'hayır']);
    }
    return '﻿' + rows.map(r => r.map(q).join(';')).join('\r\n');
  },
  exportJSON, importJSON,
  async set_setting(k, v) { Settings.set(k, v); if (DESKTOP && py) await py.set_setting(k, v); },
  getSetting: (k, d) => Settings.get(k, d),
  py: () => py,
  prog: () => Prog.get(), progSave: () => Prog.save(), track: (k, n) => Prog.track(k, n), day: k => Prog.day(k), dayKey,
  async wordOfDay(k) { await dataReady; const w = wordOfDay(k || dayKey()); return Object.assign({ key: w }, await lookupOffline(w)); },
  async gen(kind, n = 10, opt) { await exReady(); return genSet(kind, n, opt); },
  syn(text, max = 10) { return esOf(text, max); },   // eş anlamlılar; veri yüklenmediyse []
};
})();
