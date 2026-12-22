/* Dilbilgisi konuları — konu anlatımı + alıştırmalar (özgün içerik).
 * Soru biçimi: ["Cümle ---- .", "seçenek|*doğru seçenek", "açıklama"]  ·  yazarak: ["...", "=cevap/diğer cevap", "açıklama"] */
window.DERS = window.DERS || { units: [], mesajlar: [] };
DERS.units.push(

{ id: 'g-be', tur: 'gramer', sev: 1, ad: 'To be: am / is / are', ozet: 'Olmak fiili: ben -im, o -dir, onlar -dir',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<h4>Ne zaman hangisi?</h4>
<div class="tw"><table><tr><th>Özne</th><th>Olumlu</th><th>Olumsuz</th><th>Soru</th></tr>
<tr><td>I</td><td>I am (I'm)</td><td>I am not</td><td>Am I…?</td></tr>
<tr><td>he / she / it · tekil isim</td><td>is ('s)</td><td>is not (isn't)</td><td>Is he…?</td></tr>
<tr><td>you / we / they · çoğul isim</td><td>are ('re)</td><td>are not (aren't)</td><td>Are they…?</td></tr></table></div>
<p class="en">My brother <b>is</b> a teacher.</p><p class="tr">Kardeşim öğretmendir.</p>
<p class="en">Eggs <b>are</b> a healthy food.</p><p class="tr">Yumurta sağlıklı bir yiyecektir. (eggs çoğul → are)</p>
<div class="ip"><b>Dikkat:</b> Özne birden fazla şeyse (Ali <b>and</b> Ayşe) fiil <b>are</b> olur. <i>news, mathematics, everybody, nobody</i> tekildir → <b>is</b>. <i>people, children, police, jeans, glasses</i> çoğuldur → <b>are</b>.</div>`,
  s: [
    ["My sister ---- a nurse at a big hospital.", "*is|are", "My sister tekil (= she) → *is*."],
    ["Tomatoes and peppers ---- full of vitamins.", "is|*are", "İki şey sayılıyor (tomatoes and peppers) → *are*."],
    ["I ---- very tired today.", "*am|is", "I ile her zaman *am* kullanılır."],
    ["The weather in Antalya ---- usually hot in summer.", "*is|are", "The weather tekil → *is*."],
    ["My parents ---- not at home right now.", "is|*are", "parents çoğul → *are*."],
    ["---- you ready for the exam?", "Is|*Are", "you ile *are* kullanılır."],
    ["The children ---- in the garden.", "is|*are", "children, child kelimesinin düzensiz çoğuludur → *are*."],
    ["Everybody ---- happy with the new teacher.", "*is|are", "everybody, everyone, nobody tekil fiil alır → *is*."],
    ["The news ---- good today.", "*is|are", "news sonu -s ile bitse de tekildir → *is*."],
    ["My new jeans ---- too tight.", "is|*are", "jeans, trousers, glasses gibi çift parçalı eşyalar çoğuldur → *are*."],
    ["The police ---- looking for the thief.", "is|*are", "police her zaman çoğul fiil alır → *are*."],
    ["Physics ---- my favourite subject at school.", "*is|are", "Ders adları (physics, mathematics) tekildir → *is*."],
    ["Where ---- (be) my keys? I can't find them.", "=are", "keys çoğul → *are*."],
    ["It ---- (be) very cold outside, so take your coat.", "=is/'s", "it → *is*."],
  ] },

{ id: 'g-there', tur: 'gramer', sev: 1, ad: 'There is / are · some / any · much / many', ozet: 'Var / yok, biraz, çok',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<h4>There is / There are = …var</h4>
<p><b>There is</b> + tekil ya da sayılamayan isim, <b>there are</b> + çoğul isim.</p>
<p class="en">There <b>is</b> a cat under the table.</p><p class="tr">Masanın altında bir kedi var.</p>
<p class="en">There <b>are</b> two banks on this street.</p><p class="tr">Bu sokakta iki banka var.</p>
<h4>some / any</h4>
<p><b>some</b> olumlu cümlelerde ve ikram/istek sorularında, <b>any</b> olumsuz cümlelerde ve sorularda kullanılır.</p>
<p class="en">Would you like <b>some</b> tea?</p><p class="tr">Biraz çay ister misin?</p>
<p class="en">There isn't <b>any</b> milk in the fridge.</p><p class="tr">Buzdolabında hiç süt yok.</p>
<h4>much / many · a few / a little</h4>
<div class="tw"><table><tr><th></th><th>Sayılabilen (apples, friends)</th><th>Sayılamayan (water, money, time)</th></tr>
<tr><td>çok</td><td>many</td><td>much</td></tr><tr><td>biraz, birkaç</td><td>a few</td><td>a little</td></tr>
<tr><td>her ikisi</td><td colspan="2">a lot of / lots of</td></tr></table></div>`,
  s: [
    ["There ---- a big park near my house.", "*is|are", "a big park tekil → *there is*."],
    ["There ---- some apples in the fridge.", "is|*are", "apples çoğul → *there are*."],
    ["There isn't ---- milk left. Can you buy some?", "some|*any", "Olumsuz cümlede *any*."],
    ["Would you like ---- coffee?", "*some|any", "İkram ederken soru olsa da *some* kullanılır."],
    ["Are there ---- good restaurants near here?", "some|*any", "Normal sorularda *any*."],
    ["How ---- money do you have?", "*much|many", "money sayılamaz → *much*."],
    ["How ---- languages can you speak?", "much|*many", "languages sayılabilir → *many*."],
    ["We don't have ---- time. Let's hurry.", "*much|many", "time (zaman) sayılamaz → *much*."],
    ["I have ---- friends in Ankara, so I visit them often.", "*a few|a little", "friends sayılabilir → *a few* (birkaç)."],
    ["Add ---- salt to the soup, please.", "a few|*a little", "salt sayılamaz → *a little* (biraz)."],
    ["There ---- a lot of people at the concert.", "is|*are", "people çoğul → *are*."],
    ["There ---- (be) some bread on the table.", "=is/'s", "bread sayılamaz, tekil fiil alır → *there is*."],
  ] },

{ id: 'g-zamir', tur: 'gramer', sev: 1, ad: 'Zamirler: I, me, my, mine, myself', ozet: 'Özne, nesne, iyelik ve dönüşlü zamirler',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<div class="tw"><table><tr><th>Özne</th><th>Nesne</th><th>İyelik sıfatı</th><th>İyelik zamiri</th><th>Dönüşlü</th></tr>
<tr><td>I (ben)</td><td>me</td><td>my</td><td>mine</td><td>myself</td></tr>
<tr><td>you</td><td>you</td><td>your</td><td>yours</td><td>yourself / yourselves</td></tr>
<tr><td>he</td><td>him</td><td>his</td><td>his</td><td>himself</td></tr>
<tr><td>she</td><td>her</td><td>her</td><td>hers</td><td>herself</td></tr>
<tr><td>it</td><td>it</td><td>its</td><td>—</td><td>itself</td></tr>
<tr><td>we</td><td>us</td><td>our</td><td>ours</td><td>ourselves</td></tr>
<tr><td>they</td><td>them</td><td>their</td><td>theirs</td><td>themselves</td></tr></table></div>
<p class="en">Ali is my friend. I see <b>him</b> every day.</p><p class="tr">Ali arkadaşım. Onu her gün görürüm.</p>
<p class="en">This bag isn't mine. It's <b>hers</b>.</p><p class="tr">Bu çanta benim değil, onun.</p>
<p class="en">She taught <b>herself</b> to play the guitar.</p><p class="tr">Gitar çalmayı kendi kendine öğrendi.</p>
<div class="ip"><b>Karıştırma:</b> <b>its</b> = onun (iyelik) · <b>it's</b> = it is. İsimden önce iyelik sıfatı (<i>my car</i>), tek başına iyelik zamiri (<i>it's mine</i>) gelir.</div>`,
  s: [
    ["Ali is my friend. I see ---- every day.", "he|*him", "Fiilden sonra nesne zamiri → *him*."],
    ["This bag isn't mine. It's ----.", "her|*hers", "Tek başına kullanılan iyelik zamiri → *hers*."],
    ["We love ---- new house.", "*our|ours", "İsimden (house) önce iyelik sıfatı → *our*."],
    ["The dog is wagging ---- tail.", "*its|it's", "*its* = onun. it's = it is."],
    ["The children made the cake ----.", "*themselves|theirselves", "Doğru biçim *themselves*. 'theirselves' diye bir kelime yok."],
    ["Can you help ----? We are lost.", "we|*us", "Nesne konumunda → *us*."],
    ["Is this your phone or ----?", "my|*mine", "İsim yok, tek başına → *mine*."],
    ["She taught ---- to play the guitar.", "her|*herself", "Kendi kendine yaptı → dönüşlü zamir *herself*."],
    ["My brother and ---- went to the cinema.", "*I|me", "Cümlenin öznesi → *I*."],
    ["Elephants are huge, but ---- are gentle animals.", "*they|them", "Özne konumunda → *they*."],
    ["Our teacher gave ---- a lot of homework.", "we|*us", "Nesne → *us*."],
    ["That car belongs to us. It's ----.", "=ours", "İsimsiz iyelik zamiri → *ours*."],
  ] },

{ id: 'g-present', tur: 'gramer', sev: 1, ad: 'Geniş zaman ve şimdiki zaman', ozet: 'Present Simple mı, Present Continuous mu?',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<h4>Present Simple — alışkanlık, genel gerçek</h4>
<p>he / she / it ile fiile <b>-s</b> gelir. Olumsuz: <b>don't / doesn't + fiil</b>. Soru: <b>Do / Does … + fiil?</b></p>
<p class="en">Water <b>boils</b> at 100 degrees.</p><p class="tr">Su 100 derecede kaynar. (genel gerçek)</p>
<p class="en">My father usually <b>goes</b> to work by bus.</p><p class="tr">Babam genellikle işe otobüsle gider. (alışkanlık)</p>
<p>İpucu kelimeler: <i>always, usually, often, sometimes, never, every day</i></p>
<h4>Present Continuous — şu an ya da bu aralar olan</h4>
<p><b>am / is / are + fiil-ing</b></p>
<p class="en">Look! The baby <b>is sleeping</b>.</p><p class="tr">Bak! Bebek uyuyor.</p>
<p class="en">These days more people <b>are working</b> from home.</p><p class="tr">Bu aralar daha çok insan evden çalışıyor. (değişen durum)</p>
<p>İpucu kelimeler: <i>now, right now, at the moment, Look!, Listen!, these days, currently</i></p>
<div class="ip"><b>Durum fiilleri</b> (know, like, love, want, understand, believe, need, prefer) genelde -ing almaz: <i>I <b>understand</b> you</i> (I am understanding ✗).</div>`,
  s: [
    ["Water ---- at 100 degrees Celsius.", "*boils|is boiling", "Bilimsel / genel gerçek → geniş zaman."],
    ["Look! The baby ----.", "sleeps|*is sleeping", "Look! → şu an oluyor → *is sleeping*."],
    ["My father usually ---- to work by bus.", "*goes|is going", "usually → alışkanlık → *goes*."],
    ["Be quiet, please. I ---- to the news.", "listen|*am listening", "Şu anda yapılan iş → *am listening*."],
    ["These days more and more people ---- online.", "shop|*are shopping", "these days → değişen durum → şimdiki zaman."],
    ["The Earth ---- around the Sun.", "*moves|is moving", "Değişmeyen genel gerçek → *moves*."],
    ["She ---- coffee; she prefers tea.", "*doesn't like|isn't liking", "like durum fiilidir, -ing almaz."],
    ["I ---- what you mean.", "*understand|am understanding", "understand durum fiilidir → geniş zaman."],
    ["Prices ---- quickly this year.", "rise|*are rising", "this year → şu dönemde süren değişim."],
    ["How often ---- you ---- your grandparents?", "*do / visit|are / visiting", "How often (ne sıklıkla) → alışkanlık → *do … visit*."],
    ["Right now, my brother ---- for an important exam.", "studies|*is studying", "Right now → *is studying*."],
    ["Koalas ---- most of the day sleeping.", "*spend|are spending", "Hayvanın genel özelliği → geniş zaman."],
    ["She ---- (work) in a bank in İzmir.", "=works", "she ile geniş zamanda fiile -s gelir → *works*."],
    ["We ---- (not / watch) TV at the moment; we are reading.", "=are not watching/aren't watching/'re not watching", "at the moment → *are not watching*."],
  ] },

{ id: 'g-past', tur: 'gramer', sev: 1, ad: 'Geçmiş zaman: was / were, -ed, düzensiz fiiller', ozet: 'Past Simple',
  talimat: 'Doğru seçeneği işaretle ya da fiilin geçmiş halini yaz',
  ders: `<h4>was / were</h4>
<p>I / he / she / it → <b>was</b> · you / we / they → <b>were</b></p>
<p class="en">I <b>was</b> at home yesterday.</p><p class="tr">Dün evdeydim.</p>
<h4>Düzenli fiiller: -ed</h4>
<p class="en">We <b>watched</b> a great film last night.</p><p class="tr">Dün gece harika bir film izledik.</p>
<h4>Düzensiz fiiller — ezberlenir</h4>
<div class="tw"><table><tr><th>V1</th><th>V2 (geçmiş)</th><th>V1</th><th>V2</th></tr>
<tr><td>go</td><td>went</td><td>buy</td><td>bought</td></tr><tr><td>eat</td><td>ate</td><td>write</td><td>wrote</td></tr>
<tr><td>see</td><td>saw</td><td>take</td><td>took</td></tr><tr><td>come</td><td>came</td><td>make</td><td>made</td></tr></table></div>
<h4>Olumsuz ve soru: did</h4>
<p><b>didn't + V1</b> · <b>Did … + V1?</b> — did'den sonra fiil yalın haline döner.</p>
<p class="en">He <b>didn't finish</b> his homework.</p><p class="tr">Ödevini bitirmedi.</p>
<p>İpucu kelimeler: <i>yesterday, last week, ago, in 2010, when I was a child</i></p>`,
  s: [
    ["I ---- at home yesterday evening.", "*was|were", "I → *was*."],
    ["They ---- very happy at the wedding.", "was|*were", "they → *were*."],
    ["We ---- a great film last night.", "*watched|watch", "last night → geçmiş zaman."],
    ["She ---- the bus this morning, so she was late.", "*missed|misses", "this morning bitti, sonucu 'was late' → geçmiş."],
    ["---- you see the match on Sunday?", "*Did|Were", "Fiil (see) var → soru *Did* ile yapılır."],
    ["He didn't ---- his homework.", "*finish|finished", "didn't'ten sonra fiil yalın (V1)."],
    ["When I was a child, I ---- afraid of the dark.", "*was|am", "when I was a child → geçmiş."],
    ["Last summer we ---- (go) to Bodrum.", "=went", "go → *went*."],
    ["I ---- (buy) a new phone two days ago.", "=bought", "buy → *bought*."],
    ["She ---- (write) a long letter to her grandmother.", "=wrote", "write → *wrote*."],
    ["The children ---- (eat) all the cake!", "=ate", "eat → *ate*."],
    ["He ---- (not / come) to the party.", "=didn't come/did not come", "Olumsuz: *didn't + come*."],
    ["We ---- (see) a dolphin near the boat.", "=saw", "see → *saw*."],
  ] },

{ id: 'g-future', tur: 'gramer', sev: 1, ad: 'Gelecek zaman: will / be going to', ozet: 'Tahmin, plan, anlık karar',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<h4>will</h4>
<ul><li>Konuşma anında verilen karar: <i>The phone is ringing. — I'<b>ll</b> answer it.</i></li>
<li>Söz, teklif: <i>I <b>won't</b> tell anyone.</i></li><li>Kişisel tahmin (I think, probably, perhaps): <i>I think it <b>will</b> be sunny.</i></li></ul>
<h4>be going to</h4>
<ul><li>Önceden yapılmış plan: <i>We<b>'re going to</b> visit Rome; we've bought the tickets.</i></li>
<li>Görünen bir işarete dayalı tahmin: <i>Look at those clouds! It<b>'s going to</b> rain.</i></li></ul>
<div class="ip"><b>Zaman cümleciği:</b> when, after, before, as soon as, if'ten sonra gelecek anlamı olsa da <b>will kullanılmaz</b>: <i>When I <b>get</b> home, I will call you.</i></div>`,
  s: [
    ["Look at those dark clouds! It ---- rain.", "*is going to|will", "Görünen işaret (bulutlar) → *is going to*."],
    ["The phone is ringing. — OK, I ---- answer it.", "*will|am going to", "Konuşma anında verilen karar → *will*."],
    ["We ---- visit Rome next month; we have already bought the tickets.", "*are going to|will", "Önceden yapılmış plan → *are going to*."],
    ["I think robots ---- many factory jobs in the future.", "*will do|are doing", "I think + kişisel tahmin → *will*."],
    ["Don't worry, I ---- tell anyone your secret.", "*won't|don't", "Söz verme → *won't* (will not)."],
    ["What ---- you ---- this weekend? — I'm meeting some friends.", "*are / doing|do / do", "Ayarlanmış plan sorulurken şimdiki zaman kullanılabilir."],
    ["When I ---- home, I will call you.", "*get|will get", "when'li zaman cümleciğinde will kullanılmaz."],
    ["If it ---- tomorrow, we will stay at home.", "*rains|will rain", "if'li cümlecikte will kullanılmaz."],
    ["Perhaps she ---- the job. She is very qualified.", "*will get|gets", "perhaps + tahmin → *will*."],
    ["I've decided. I ---- learn to drive this year.", "*am going to|will", "I've decided → önceden verilmiş karar → *going to*."],
  ] },

{ id: 'g-compare', tur: 'gramer', sev: 1, ad: 'Karşılaştırma: -er, more, the most, as … as', ozet: 'Daha … / en … / kadar',
  talimat: 'Doğru seçeneği işaretle ya da yaz',
  ders: `<div class="tw"><table><tr><th>Sıfat</th><th>Daha (than)</th><th>En (the)</th></tr>
<tr><td>Kısa: big, fast, cheap</td><td>bigger, faster</td><td>the biggest, the fastest</td></tr>
<tr><td>-y ile biten: easy, happy</td><td>easier, happier</td><td>the easiest</td></tr>
<tr><td>Uzun: expensive, beautiful</td><td>more expensive</td><td>the most expensive</td></tr>
<tr><td>Düzensiz: good / bad / far</td><td>better / worse / farther</td><td>the best / the worst / the farthest</td></tr></table></div>
<p class="en">An elephant is <b>bigger than</b> a horse.</p><p class="tr">Fil attan daha büyüktür.</p>
<p class="en">Today is not <b>as cold as</b> yesterday.</p><p class="tr">Bugün dün kadar soğuk değil.</p>
<p class="en"><b>The more</b> you practise, <b>the better</b> you get.</p><p class="tr">Ne kadar çok pratik yaparsan o kadar iyi olursun.</p>`,
  s: [
    ["An elephant is ---- than a horse.", "*bigger|biggest", "than → karşılaştırma → *bigger*."],
    ["This is the ---- day of my life!", "*happiest|happier", "the + en → *happiest*."],
    ["İstanbul is ---- than Ankara.", "*more crowded|crowdeder", "crowded uzun sıfat → *more crowded*."],
    ["My exam results were ---- than last year.", "*better|gooder", "good → better → the best."],
    ["This is the ---- film I have ever seen.", "*worst|baddest", "bad → worse → the worst."],
    ["Today is not as ---- as yesterday.", "*cold|colder", "as … as arasında sıfat yalın kalır."],
    ["Mount Everest is the ---- mountain in the world.", "*highest|higher", "in the world → en → *highest*."],
    ["Learning English is ---- than I thought.", "*easier|more easy", "easy → *easier* (-y → -ier)."],
    ["The ---- you practise, the better you get.", "*more|most", "the more …, the better … kalıbı."],
    ["She runs ---- than her brother.", "*faster|more fast", "fast kısa → *faster*."],
    ["Gold is ---- (expensive) than silver.", "=more expensive", "Uzun sıfat → *more expensive*."],
    ["Which is the ---- (long) river in the world?", "=longest", "the + en → *longest*."],
  ] },

{ id: 'g-perfect', tur: 'gramer', sev: 2, ad: 'Present Perfect: have / has + V3', ozet: 'since, for, yet, already, ever',
  talimat: 'Doğru seçeneği işaretle ya da fiilin 3. halini yaz',
  ders: `<h4>Yapı</h4><p><b>have / has + V3</b> (he / she / it → has)</p>
<h4>Ne zaman kullanılır?</h4>
<ul><li>Geçmişte başlayıp hâlâ devam eden: <i>I <b>have lived</b> here <b>for</b> five years.</i> (hâlâ burada)</li>
<li>Ne zaman olduğu söylenmeyen deneyim: <i>Have you <b>ever eaten</b> sushi?</i></li>
<li>Etkisi şimdi görülen yakın geçmiş: <i>Someone <b>has broken</b> the window!</i></li></ul>
<p class="en">We <b>have known</b> each other <b>since</b> 2015.</p><p class="tr">2015'ten beri birbirimizi tanıyoruz.</p>
<div class="tw"><table><tr><th>for</th><th>since</th></tr><tr><td>süre: for three months, for ages</td><td>başlangıç noktası: since 2015, since Monday, since I was a child</td></tr></table></div>
<p><b>already</b> (çoktan) olumlu cümlede · <b>yet</b> (henüz / daha) olumsuz ve soru cümlesinde, sonda.</p>
<div class="ip"><b>Dikkat:</b> Belli bir geçmiş zaman (yesterday, in 2010, last year, ago) varsa present perfect değil <b>geçmiş zaman</b> kullanılır: <i>They <b>got</b> married in 2010.</i></div>`,
  s: [
    ["I ---- in Ankara for five years, and I still live here.", "*have lived|lived", "Hâlâ devam ediyor (still live) → *have lived*."],
    ["She ---- her keys yesterday.", "*lost|has lost", "yesterday belli bir geçmiş zaman → geçmiş zaman."],
    ["Have you ever ---- sushi?", "*eaten|ate", "have + V3 → *eaten*."],
    ["We ---- each other since 2015.", "*have known|know", "since → present perfect."],
    ["They ---- married in 2010.", "*got|have got", "in 2010 → geçmiş zaman."],
    ["He has worked here ---- three months.", "*for|since", "Süre → *for*."],
    ["I haven't seen her ---- last summer.", "*since|for", "Başlangıç noktası → *since*."],
    ["Has the film started ----?", "*yet|already", "Soru cümlesinde sonda → *yet*."],
    ["I have ---- finished my homework, so I can go out now.", "*already|yet", "Olumlu cümlede 'çoktan' → *already*."],
    ["This is the first time I ---- a horse.", "*have ridden|rode", "This is the first time … → present perfect."],
    ["Look! Someone ---- the window.", "*has broken|breaks", "Etkisi şu an görülüyor → present perfect."],
    ["She has ---- (write) three novels so far.", "=written", "write → wrote → *written*."],
    ["Have you ever ---- (be) to Paris?", "=been", "be → was/were → *been*."],
    ["They have ---- (go) home; the office is empty now.", "=gone", "go → went → *gone*."],
  ] },

{ id: 'g-pastcont', tur: 'gramer', sev: 2, ad: 'Past Continuous ve Past Perfect', ozet: '-iyordu ve -mişti',
  talimat: 'Doğru seçeneği işaretle ya da yaz',
  ders: `<h4>Past Continuous: was / were + -ing</h4>
<p>Geçmişte bir anda devam etmekte olan eylem. Çoğunlukla kısa bir olayla (geçmiş zaman) bölünür.</p>
<p class="en">I <b>was having</b> a shower when the phone <b>rang</b>.</p><p class="tr">Telefon çaldığında duş alıyordum.</p>
<p class="en"><b>While</b> we <b>were eating</b> dinner, the lights went out.</p><p class="tr">Akşam yemeği yerken ışıklar söndü.</p>
<h4>Past Perfect: had + V3</h4>
<p>Geçmişteki iki olaydan <b>daha önce</b> olanı anlatır.</p>
<p class="en">When we arrived, the film <b>had already started</b>.</p><p class="tr">Vardığımızda film çoktan başlamıştı.</p>
<p class="en">She was tired because she <b>had worked</b> all day.</p><p class="tr">Bütün gün çalışmış olduğu için yorgundu.</p>
<div class="ip"><b>by the time</b> + geçmiş zaman → ana cümle genelde <b>past perfect</b>: <i>By the time the doctor arrived, the patient had recovered.</i></div>`,
  s: [
    ["I ---- a shower when the phone rang.", "*was having|had", "Devam eden eylem kısa bir olayla bölündü → *was having*."],
    ["While we ---- dinner, the lights went out.", "*were eating|ate", "while + devam eden eylem → past continuous."],
    ["When we arrived at the cinema, the film ---- already ----.", "*had / started|has / started", "Bizim varmamızdan önce → past perfect."],
    ["She was tired because she ---- all day.", "*had worked|has worked", "Yorgunluktan önceki eylem → *had worked*."],
    ["At 8 o'clock last night I ---- TV, so I didn't hear the doorbell.", "*was watching|watched", "Belli bir anda devam eden eylem → past continuous."],
    ["By the time the ambulance arrived, the injured man ---- .", "*had fainted|faints", "by the time → past perfect."],
    ["He ---- his leg while he was skiing.", "*broke|was breaking", "Kısa, ani olay → geçmiş zaman."],
    ["I didn't recognise her because she ---- her hair.", "*had changed|was changing", "Tanımamadan önce saçını değiştirmişti → past perfect."],
    ["They ---- for two hours when the bus finally came.", "*had been waiting|are waiting", "Otobüs gelene kadar süren bekleme → *had been waiting*."],
    ["It ---- (rain) when we left the house.", "=was raining", "Evden çıktığımız anda devam ediyordu → *was raining*."],
    ["She ---- (never / fly) before her trip to Japan last year.", "=had never flown", "Geziden önceki deneyim → *had never flown*."],
    ["What ---- you doing when I called you?", "*were|did", "Past continuous sorusu: *were … doing*."],
  ] },

{ id: 'g-modal', tur: 'gramer', sev: 2, ad: 'Modal fiiller: can, must, should, have to, may, might', ozet: 'Yetenek, zorunluluk, tavsiye, olasılık',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<div class="tw"><table><tr><th>Modal</th><th>Anlamı</th><th>Örnek</th></tr>
<tr><td>can / could</td><td>-ebilmek (yetenek, izin)</td><td>She <b>could</b> swim at five.</td></tr>
<tr><td>must</td><td>-meli (güçlü zorunluluk / kesin çıkarım)</td><td>He worked 12 hours. He <b>must</b> be tired.</td></tr>
<tr><td>mustn't</td><td>yasak</td><td>You <b>mustn't</b> smoke here.</td></tr>
<tr><td>have to</td><td>zorunda olmak (dış kural)</td><td>Drivers <b>have to</b> wear seat belts.</td></tr>
<tr><td>don't have to</td><td>gerek yok</td><td>It's Sunday; I <b>don't have to</b> get up early.</td></tr>
<tr><td>should</td><td>-meli (tavsiye)</td><td>You <b>should</b> see a doctor.</td></tr>
<tr><td>may / might</td><td>belki, -ebilir (olasılık)</td><td>It <b>might</b> rain later.</td></tr>
<tr><td>can't</td><td>olamaz (kesin olumsuz çıkarım)</td><td>That <b>can't</b> be true.</td></tr></table></div>
<div class="ip"><b>Geçmiş:</b> must → <b>had to</b> · <b>should have + V3</b> = -meliydi (pişmanlık, eleştiri): <i>You <b>should have told</b> me.</i></div>`,
  s: [
    ["You ---- smoke here. It's forbidden.", "*mustn't|don't have to", "Yasak → *mustn't*."],
    ["Tomorrow is Sunday, so I ---- get up early.", "*don't have to|mustn't", "Gerek yok → *don't have to*."],
    ["You look tired. You ---- go to bed early.", "*should|mustn't", "Tavsiye → *should*."],
    ["---- I open the window? It's hot in here.", "*May|Must", "İzin isteme → *May I…?*"],
    ["She ---- speak four languages when she was ten.", "*could|can", "Geçmişteki yetenek → *could*."],
    ["Take an umbrella; it ---- rain later.", "*might|must", "Olasılık → *might*."],
    ["He has been working for twelve hours. He ---- be exhausted.", "*must|can't", "Kesin çıkarım → *must*."],
    ["That ---- be Ahmet at the door; he is in Germany this week.", "*can't|must", "İmkânsız → *can't*."],
    ["In Turkey, drivers ---- wear seat belts. It's the law.", "*have to|might", "Kanun → zorunluluk → *have to*."],
    ["I'm sorry, I ---- come to your party. I'm ill.", "*can't|mustn't", "Yapamamak → *can't*."],
    ["You ---- have told me earlier! Now it's too late.", "*should|must", "Pişmanlık / eleştiri → *should have + V3*."],
    ["We ---- go to the bank yesterday because we needed cash.", "*had to|must", "must'ın geçmişi → *had to*."],
  ] },

{ id: 'g-passive', tur: 'gramer', sev: 2, ad: 'Edilgen yapı (Passive Voice)', ozet: '-ilir, -ildi, -ilmiş',
  talimat: 'Doğru seçeneği işaretle ya da yaz',
  ders: `<h4>Yapı: be + V3</h4>
<p>Eylemi kimin yaptığı önemli değilse ya da bilinmiyorsa edilgen kullanılır. Yapan söylenecekse <b>by</b> eklenir.</p>
<div class="tw"><table><tr><th>Zaman</th><th>Edilgen</th></tr>
<tr><td>Geniş</td><td>English <b>is spoken</b> here.</td></tr><tr><td>Geçmiş</td><td>The bridge <b>was built</b> in 1973.</td></tr>
<tr><td>Şimdiki</td><td>A hospital <b>is being built</b>.</td></tr><tr><td>Present perfect</td><td>My car <b>has been stolen</b>.</td></tr>
<tr><td>Modal</td><td>The report <b>must be finished</b> today.</td></tr></table></div>
<p class="en">The Mona Lisa <b>was painted by</b> Leonardo da Vinci.</p><p class="tr">Mona Lisa, Leonardo da Vinci tarafından yapıldı.</p>`,
  s: [
    ["English ---- in many countries.", "*is spoken|speaks", "İngilizce konuşmaz, konuşulur → edilgen."],
    ["This bridge ---- in 1973.", "*was built|built", "Köprü inşa edildi → *was built*."],
    ["The letters ---- every morning.", "*are delivered|deliver", "Mektuplar dağıtılır → *are delivered*."],
    ["The thief ---- by the police last night.", "*was caught|caught", "by the police → edilgen."],
    ["A new hospital ---- in our town at the moment.", "*is being built|is building", "Şu an inşa ediliyor → *is being built*."],
    ["The report must ---- by Friday.", "*be finished|finish", "Modal + be + V3."],
    ["Millions of photos ---- online every day.", "*are shared|share", "Fotoğraflar paylaşılır → edilgen."],
    ["Our car ----! We can't find it anywhere.", "*has been stolen|has stolen", "Araba çalındı (etkisi şimdi) → *has been stolen*."],
    ["The Mona Lisa ---- by Leonardo da Vinci.", "*was painted|painted", "by + yapan → edilgen."],
    ["The meeting ---- until next week.", "*has been postponed|has postponed", "Toplantı ertelendi → edilgen."],
    ["Rice ---- (grow) in many parts of Asia.", "=is grown", "Pirinç yetiştirilir → *is grown*."],
    ["The window ---- (break) by the children yesterday.", "=was broken", "Geçmiş edilgen → *was broken*."],
  ] },

{ id: 'g-if', tur: 'gramer', sev: 2, ad: 'If cümleleri (Conditionals)', ozet: '0, 1, 2 ve 3. tip koşul cümleleri',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<div class="tw"><table><tr><th>Tip</th><th>If cümleciği</th><th>Ana cümle</th><th>Anlam</th></tr>
<tr><td>0</td><td>If + geniş zaman</td><td>geniş zaman</td><td>Her zaman doğru: <i>If you heat ice, it <b>melts</b>.</i></td></tr>
<tr><td>1</td><td>If + geniş zaman</td><td>will + V1</td><td>Gerçek olasılık: <i>If it rains, we <b>will</b> stay home.</i></td></tr>
<tr><td>2</td><td>If + geçmiş zaman</td><td>would + V1</td><td>Şimdiki hayal: <i>If I <b>had</b> money, I <b>would</b> travel.</i></td></tr>
<tr><td>3</td><td>If + had + V3</td><td>would have + V3</td><td>Geçmişe dair hayal / pişmanlık: <i>If you <b>had called</b>, I <b>would have helped</b>.</i></td></tr></table></div>
<div class="ip"><b>If I were you</b> = Senin yerinde olsam (2. tip, tavsiye) · <b>unless</b> = if … not (-medikçe).</div>`,
  s: [
    ["If you heat ice, it ----.", "*melts|would melt", "Her zaman doğru → 0. tip → *melts*."],
    ["If it rains tomorrow, we ---- the picnic.", "*will cancel|would cancel", "Gerçek olasılık → 1. tip → *will*."],
    ["If I ---- a lot of money, I would travel around the world.", "*had|have", "would → 2. tip → if + geçmiş zaman."],
    ["If I were you, I ---- that job.", "*would take|will take", "If I were you → *would*."],
    ["If she had studied harder, she ---- the exam.", "*would have passed|would pass", "If + had V3 → *would have + V3*."],
    ["If you ---- me, I would have helped you.", "*had called|called", "would have → 3. tip → *had called*."],
    ["Unless you hurry, you ---- the train.", "*will miss|won't miss", "unless = if not → acele etmezsen kaçırırsın."],
    ["I would buy that car if it ---- so expensive.", "*weren't|isn't", "would → 2. tip → *weren't*."],
    ["What would you do if you ---- a snake in your tent?", "*found|find", "2. tip → geçmiş zaman."],
    ["If I ---- my umbrella, I wouldn't have got wet.", "*had taken|took", "3. tip → *had taken*."],
    ["If the temperature ---- below zero, water freezes.", "*falls|would fall", "0. tip → geniş zaman."],
    ["If I ---- (be) rich, I would help everyone.", "=were/was", "2. tip → *were* (günlük dilde was da olur)."],
  ] },

{ id: 'g-relative', tur: 'gramer', sev: 2, ad: 'Sıfat cümlecikleri: who, which, that, whose, where', ozet: 'Relative clauses',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<div class="tw"><table><tr><th>Kelime</th><th>Ne için?</th><th>Örnek</th></tr>
<tr><td>who</td><td>insan</td><td>The woman <b>who</b> lives next door is a doctor.</td></tr>
<tr><td>which</td><td>eşya, hayvan, fikir</td><td>This is the book <b>which</b> I bought.</td></tr>
<tr><td>that</td><td>insan veya eşya (virgülsüz cümlede)</td><td>The film <b>that</b> we watched was boring.</td></tr>
<tr><td>whose</td><td>-in (iyelik)</td><td>I have a friend <b>whose</b> father is a pilot.</td></tr>
<tr><td>where</td><td>yer</td><td>That's the café <b>where</b> we met.</td></tr>
<tr><td>when</td><td>zaman</td><td>I remember the day <b>when</b> we met.</td></tr></table></div>
<div class="ip"><b>Virgüllü cümlecikte that kullanılmaz:</b> <i>Ankara, <b>which</b> is the capital, is in Central Anatolia.</i> · Edat sonda kalırsa <b>where</b> değil <b>which</b>: <i>the town <b>which</b> I was born <b>in</b></i> = <i>the town <b>where</b> I was born</i>.</div>`,
  s: [
    ["The woman ---- lives next door is a doctor.", "*who|which", "İnsan → *who*."],
    ["This is the book ---- I told you about.", "*which|who", "Eşya → *which*."],
    ["That's the restaurant ---- we had our first date.", "*where|which", "Yer, cümlede edat yok → *where*."],
    ["I have a friend ---- father is a pilot.", "*whose|who's", "Arkadaşımın babası (iyelik) → *whose*."],
    ["The film ---- we watched last night was boring.", "*that|what", "Eşya, virgülsüz → *that* (what kullanılamaz)."],
    ["Do you remember the day ---- we met?", "*when|which", "Zaman → *when*."],
    ["Ankara, ---- is the capital of Turkey, is in Central Anatolia.", "*which|that", "Virgüllü cümlecikte that kullanılmaz → *which*."],
    ["The students ---- passed the exam got a certificate.", "*who|whose", "İnsan, özne → *who*."],
    ["What's the name of the man ---- car you borrowed?", "*whose|who", "Adamın arabası → *whose*."],
    ["This is the town ---- I was born in.", "*which|where", "Edat (in) sonda → *which*."],
    ["Everything ---- she said was true.", "*that|what", "everything, all, nothing'den sonra *that*."],
    ["My brother, ---- lives in Canada, is coming to visit us.", "*who|that", "Virgüllü, insan → *who*."],
  ] },

{ id: 'g-gerund', tur: 'gramer', sev: 3, ad: 'Gerund ve infinitive: -ing mi, to mu?', ozet: 'enjoy doing, decide to do…',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<h4>-ing alan fiiller (gerund)</h4><p>enjoy, avoid, mind, finish, keep, suggest, consider, give up, can't stand, look forward to, be interested in…</p>
<p class="en">I enjoy <b>swimming</b> in the sea.</p><p class="tr">Denizde yüzmekten hoşlanırım.</p>
<p><b>Edattan sonra</b> fiil her zaman -ing alır: <i>interested in <b>taking</b>, good at <b>cooking</b>, before <b>leaving</b></i>.</p>
<h4>to + fiil alanlar (infinitive)</h4><p>decide, want, hope, agree, plan, refuse, afford, manage, promise, need, would like…</p>
<p class="en">She decided <b>to study</b> abroad.</p><p class="tr">Yurt dışında okumaya karar verdi.</p>
<h4>Anlamı değişenler</h4>
<div class="tw"><table><tr><th></th><th>+ -ing</th><th>+ to</th></tr>
<tr><td>stop</td><td>bırakmak (stop smoking)</td><td>bir şey yapmak için durmak (stop to buy bread)</td></tr>
<tr><td>remember / forget</td><td>yapmış olduğunu hatırlamak</td><td>yapmayı hatırlamak / unutmak</td></tr></table></div>
<div class="ip"><b>make / let + nesne + V1</b> (to almaz): <i>The manager made us <b>work</b> late.</i></div>`,
  s: [
    ["I enjoy ---- in the sea.", "*swimming|to swim", "enjoy + -ing."],
    ["She decided ---- abroad.", "*to study|studying", "decide + to."],
    ["He is interested in ---- photographs.", "*taking|to take", "Edattan (in) sonra -ing."],
    ["They agreed ---- us with the project.", "*to help|helping", "agree + to."],
    ["Would you mind ---- the door?", "*closing|to close", "mind + -ing."],
    ["I'm looking forward to ---- you again.", "*seeing|see", "look forward to'daki to edattır → -ing."],
    ["We can't afford ---- a new car this year.", "*to buy|buying", "afford + to."],
    ["She avoided ---- the question.", "*answering|to answer", "avoid + -ing."],
    ["It's no use ---- about it now.", "*worrying|to worry", "It's no use + -ing kalıbı."],
    ["I stopped ---- because it was bad for my health.", "*smoking|to smoke", "stop + -ing = bırakmak."],
    ["On the way home, I stopped ---- some bread.", "*to buy|buying", "stop + to = bir şey yapmak için durmak."],
    ["Please remember ---- the lights when you leave.", "*to turn off|turning off", "Yapmayı hatırla (gelecek) → *to*."],
    ["I'll never forget ---- the sea for the first time.", "*seeing|to see", "Yaşanmış anıyı unutmamak → -ing."],
    ["The manager made us ---- late.", "*work|to work", "make + nesne + V1."],
  ] },

{ id: 'g-prep', tur: 'gramer', sev: 2, ad: 'Edatlar: in / on / at ve kalıplar', ozet: 'Zaman edatları, sıfat + edat',
  talimat: 'Doğru seçeneği işaretle',
  ders: `<h4>Zaman: in / on / at</h4>
<div class="tw"><table><tr><th>in</th><th>on</th><th>at</th></tr>
<tr><td>ay, yıl, mevsim, yüzyıl: in May, in 2020, in summer</td><td>gün, tarih: on Monday, on 15 March, on my birthday</td><td>saat, kısa an: at 9 o'clock, at noon, at night</td></tr></table></div>
<h4>Sık kullanılan kalıplar</h4>
<div class="tw"><table><tr><th>Kalıp</th><th>Anlam</th></tr>
<tr><td>good at</td><td>-de iyi</td></tr><tr><td>afraid of</td><td>-den korkmak</td></tr><tr><td>depend on</td><td>-e bağlı olmak</td></tr>
<tr><td>married to</td><td>ile evli</td></tr><tr><td>interested in</td><td>ile ilgili</td></tr><tr><td>famous for</td><td>ile ünlü</td></tr>
<tr><td>apologise for</td><td>için özür dilemek</td></tr><tr><td>tired of</td><td>-den bıkmak</td></tr><tr><td>arrive at / in</td><td>-e varmak (arrive to ✗)</td></tr></table></div>`,
  s: [
    ["My birthday is ---- May.", "*in|on|at", "Ay → *in*."],
    ["The meeting starts ---- 9 o'clock.", "in|on|*at", "Saat → *at*."],
    ["We usually go to the beach ---- Sundays.", "in|*on|at", "Gün → *on*."],
    ["She was born ---- 15 March 1998.", "in|*on|at", "Tam tarih → *on*."],
    ["He is very good ---- mathematics.", "*at|in|on", "good at."],
    ["Are you afraid ---- spiders?", "*of|from|with", "afraid of."],
    ["It depends ---- the weather.", "*on|of|from", "depend on."],
    ["She is married ---- a doctor.", "*to|with", "married to."],
    ["I'm tired ---- waiting for you.", "*of|from", "tired of = -den bıkmış."],
    ["We arrived ---- the airport two hours early.", "*at|to", "arrive at (havalimanı gibi bir nokta)."],
    ["He apologised ---- being late.", "*for|about", "apologise for."],
    ["The children are interested ---- dinosaurs.", "*in|on|about", "interested in."],
    ["Turkey is famous ---- its delicious food.", "*for|with|about", "famous for."],
  ] },

{ id: 'g-baglac', tur: 'gramer', sev: 3, ad: 'Bağlaçlar: although, despite, however, unless…', ozet: 'YDS\'nin en çok sorduğu konu',
  talimat: 'Boşluğa en uygun bağlacı seç',
  ders: `<div class="tw"><table><tr><th>Anlam</th><th>+ cümle (özne + fiil)</th><th>+ isim / -ing</th><th>Cümle başı, noktalı virgülden sonra</th></tr>
<tr><td>-e rağmen</td><td>although, even though, though</td><td>despite, in spite of</td><td>however, nevertheless</td></tr>
<tr><td>çünkü / -den dolayı</td><td>because, since, as</td><td>because of, due to, owing to</td><td>—</td></tr>
<tr><td>bu yüzden</td><td>so</td><td>—</td><td>therefore, thus, consequently</td></tr>
<tr><td>oysa, -iken</td><td>whereas, while</td><td>—</td><td>on the other hand</td></tr>
<tr><td>ayrıca</td><td>—</td><td>besides, in addition to</td><td>moreover, furthermore</td></tr>
<tr><td>-sın diye</td><td>so that, in order that</td><td>in order to + V1</td><td>—</td></tr>
<tr><td>-medikçe / aksi halde</td><td>unless</td><td>—</td><td>otherwise</td></tr>
<tr><td>ihtimaline karşı</td><td>in case</td><td>in case of</td><td>—</td></tr></table></div>
<p class="en"><b>Although</b> it was raining, they went out.</p><p class="tr">Yağmur yağmasına rağmen dışarı çıktılar.</p>
<p class="en"><b>Despite</b> the rain, they went out.</p><p class="tr">Yağmura rağmen dışarı çıktılar.</p>
<div class="ip"><b>YDS taktiği:</b> Önce boşluktan sonra cümle mi isim mi geldiğine bak, sonra iki tarafın anlam ilişkisini (zıtlık, sebep, sonuç) bul.</div>`,
  s: [
    ["---- it was raining heavily, they went out for a walk.", "*Although|Because|Unless|So that|Since", "Yağmur ↔ yürüyüş zıt → *Although*."],
    ["She didn't get the job ---- her excellent qualifications.", "*despite|although|because|whereas|so", "Boşluktan sonra isim → *despite*."],
    ["The roads were icy; ----, many schools were closed.", "*therefore|however|although|whereas|despite", "Sebep → sonuç → *therefore*."],
    ["He is very rich. ----, he is not happy.", "*However|Therefore|Because|Moreover|Unless", "Zenginlik ↔ mutsuzluk zıt → *However*."],
    ["You won't pass the exam ---- you study regularly.", "*unless|if|although|because|so", "Düzenli çalışmadıkça → *unless*."],
    ["My brother loves football, ---- I prefer basketball.", "*whereas|because|so that|unless|since", "İki kişiyi karşılaştırma → *whereas*."],
    ["She saved money ---- she could buy a new laptop.", "*so that|even though|unless|whereas|in spite of", "Amaç (alabilsin diye) → *so that*."],
    ["---- the heavy traffic, we arrived on time.", "*In spite of|Although|Because|Even if|Unless", "İsim + zıtlık → *In spite of*."],
    ["The museum was closed ---- a power cut.", "*due to|because|although|so that|unless", "İsim + sebep → *due to*."],
    ["Not only is he a talented singer, ---- he also writes his own songs.", "*but|and|so|or|yet", "not only … but also kalıbı."],
    ["---- you finish your homework, you can't watch TV.", "*Until|Although|Whereas|Despite|So that", "Bitirene kadar → *Until*."],
    ["The plan is cheap; ----, it can be carried out quickly.", "*moreover|however|nevertheless|otherwise|instead", "Olumlu + olumlu, ekleme → *moreover*."],
    ["Take a map with you; ----, you might get lost.", "*otherwise|therefore|moreover|thus|besides", "Aksi halde → *otherwise*."],
    ["---- he had a bad cold, he went to work.", "*Even though|Since|As long as|Unless|In case", "Hastalık ↔ işe gitme zıt → *Even though*."],
    ["Bring a jacket ---- it gets cold in the evening.", "*in case|unless|whereas|although|so that", "Soğuk olma ihtimaline karşı → *in case*."],
  ] },

);
