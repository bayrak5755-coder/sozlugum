/* YDS soru tipleri (özgün sorular) + yazarak çeviri pratiği. Cloze metinlerinde (1)---- boşluk işaretidir. */
window.DERS = window.DERS || { units: [], mesajlar: [] };
DERS.units.push(

{ id: 'y-kelime-o', tur: 'yds', sev: 2, alt: 'Kelime bilgisi', ad: 'Kelime soruları — orta', ozet: 'Phrasal verb ve günlük kelimeler', talimat: 'Boşluğa en uygun kelimeyi seç',
  s: [
    ["It's very cold outside, so don't forget to ---- your coat.", "*put on|take off|turn on|give up|look for", "put on = giymek."],
    ["She ---- her mother; they both have green eyes and curly hair.", "*takes after|looks after|gets over|runs out of|puts off", "take after = (aileden birine) benzemek."],
    ["We have ---- milk. Could you buy some on your way home?", "*run out of|looked forward to|got on with|come across|made up", "run out of = tükenmek, bitirmek."],
    ["I was so ---- after the long journey that I fell asleep during the film.", "*exhausted|excited|curious|delighted|ashamed", "Uyuyakalma → exhausted (bitkin)."],
    ["The museum is free; you don't have to pay an ---- fee.", "*entrance|exit|empty|early|honest", "entrance fee = giriş ücreti."],
    ["He finally ---- his fear of flying and travelled to Japan.", "*overcame|caught|followed|refused|carried", "overcome a fear = korkuyu yenmek."],
    ["Please ---- the form carefully and sign it at the bottom.", "*fill in|break down|turn down|go off|set off", "fill in a form = form doldurmak."],
    ["This medicine may cause ----, so do not drive after taking it.", "*sleepiness|happiness|hunger|strength|honesty", "Araba kullanma → uyku hali."],
    ["The two cities are ---- by a long bridge.", "*connected|frightened|invited|promised|borrowed", "Köprü bağlar → connected."],
    ["Thank you for your ---- advice; it really helped me.", "*useful|useless|harmful|careless|boring", "Yardımcı oldu → useful."],
  ] },

{ id: 'y-kelime-y', tur: 'yds', sev: 3, alt: 'Kelime bilgisi', ad: 'Kelime soruları — YDS', ozet: 'Sınav seviyesinde 12 soru', talimat: 'Boşluğa en uygun kelimeyi seç',
  s: [
    ["The new medicine has proved highly ---- in reducing the symptoms of the disease, with few side effects reported.", "*effective|reluctant|obsolete|vulnerable|hostile", "effective = etkili."],
    ["Despite the government's efforts, unemployment remains a ---- problem in many rural areas.", "*persistent|tentative|negligible|fragile|redundant", "Çabalara rağmen sürüyor → persistent (kalıcı, inatçı)."],
    ["Archaeologists were able to ---- the age of the bones by using radiocarbon dating.", "*determine|abandon|confine|deprive|impose", "determine = belirlemek."],
    ["Many species of frogs are ---- to even small changes in temperature, which makes them good indicators of environmental health.", "*sensitive|indifferent|immune|superior|resistant", "Küçük değişimden etkilenir → sensitive (hassas)."],
    ["The company had to ---- hundreds of workers after its profits fell sharply.", "*lay off|look after|take after|put on|bring up", "lay off = işten çıkarmak."],
    ["Rising sea levels ---- a serious threat to low-lying coastal cities such as Venice.", "*pose|reach|attend|refer|consist", "pose a threat = tehdit oluşturmak."],
    ["The results of the experiment were ----, so the scientists decided to repeat it under more controlled conditions.", "*inconclusive|delicious|abundant|mandatory|generous", "Sonuç kesin değil → tekrar → inconclusive."],
    ["Smartphones have become so ---- that it is now difficult to imagine daily life without them.", "*widespread|scarce|optional|temporary|ambiguous", "widespread = yaygın."],
    ["The minister refused to ---- on the rumours, saying only that an official statement would be made the next day.", "*comment|insist|rely|depend|object", "comment on = hakkında yorum yapmak."],
    ["Children who are ---- to several languages from an early age often find it easier to learn new ones later in life.", "*exposed|attached|opposed|addicted|entitled", "be exposed to = maruz kalmak, karşılaşmak."],
    ["Volunteers worked ---- for weeks to rebuild the houses destroyed by the flood.", "*tirelessly|accidentally|barely|scarcely|merely", "tirelessly = yorulmadan."],
    ["The ancient city was ---- discovered by a farmer who was digging a well in his field.", "*accidentally|previously|deliberately|frequently|reluctantly", "Kuyu kazarken bulundu → accidentally (tesadüfen)."],
  ] },

{ id: 'y-gramer', tur: 'yds', sev: 3, alt: 'Dilbilgisi', ad: 'Dilbilgisi soruları — YDS', ozet: 'Zamanlar, devrik yapı, cümlecikler', talimat: 'Boşluğa en uygun seçeneği seç',
  s: [
    ["By the time the rescue team reached the village, most of the residents ----.", "*had already been evacuated|have already evacuated|are already evacuated|were already evacuating|will already be evacuated", "by the time + geçmiş → past perfect; sakinler tahliye edildi → edilgen."],
    ["If the government ---- more in renewable energy twenty years ago, we would not be facing such a severe energy crisis today.", "*had invested|invested|has invested|would invest|invests", "Geçmişteki koşul, bugünkü sonuç (karışık koşul) → had invested."],
    ["The bridge, ---- was completed in 1973, connects the European and Asian sides of İstanbul.", "*which|that|where|whose|what", "Virgüllü cümlecik, eşya → which."],
    ["Scientists believe that the dinosaurs ---- extinct after a huge asteroid hit the Earth.", "*became|have become|become|had been becoming|are becoming", "Geçmişte tamamlanmış olay → became."],
    ["Not until the 19th century ---- the importance of hygiene in preventing disease.", "*did doctors fully understand|doctors fully understood|doctors had fully understood|have doctors fully understood|doctors did fully understand", "Not until … başta → devrik yapı: did + özne + V1."],
    ["The more you read in English, ---- your vocabulary will become.", "*the richer|richer|the richest|more rich|as rich", "the more …, the …er kalıbı."],
    ["She is used to ---- early because she has worked as a nurse for years.", "*getting up|get up|have got up|got up|be getting up", "be used to + -ing = alışkın olmak."],
    ["Hardly ---- the stage when the audience started applauding.", "*had the singer stepped onto|the singer stepped onto|the singer has stepped onto|has the singer stepped onto|was the singer stepping onto", "Hardly had … when kalıbı (devrik)."],
    ["The documents ---- before the meeting starts tomorrow.", "*must be signed|must sign|must have signed|should signing|have to sign", "Belgeler imzalanmalı → edilgen modal."],
    ["You ---- the exam if you had read the questions more carefully.", "*could have passed|can pass|could pass|will have passed|must pass", "3. tip koşul → could have + V3."],
    ["The number of people who work from home ---- significantly since 2020.", "*has increased|have increased|increasing|are increased|were increasing", "The number of … tekil + since → has increased."],
    ["---- the heavy rain, the football match went ahead as planned.", "*Despite|Although|Because|Since|Unless", "İsim + zıtlık → Despite."],
    ["The museum, ---- collection includes more than 10,000 paintings, attracts millions of visitors every year.", "*whose|which|that|who|where", "Müzenin koleksiyonu → whose."],
  ] },

{ id: 'y-cloze1', tur: 'yds', sev: 2, alt: 'Cloze test', ad: 'Cloze: Tea Culture in Turkey', ozet: 'Paragrafta boşluk doldurma', talimat: 'Parçadaki numaralı boşluklara en uygun seçeneği seç',
  metin: [
    "Tea is (1)---- the most popular drink in Turkey. Although coffee has a much longer history in the country, tea became widespread only in the 20th century, (2)---- the government encouraged its cultivation along the Black Sea coast. Today, Turkey is one of the largest tea producers in the world, and Turkish people drink more tea per person (3)---- any other nation. Tea is usually served in small tulip-shaped glasses, which allow people to see its colour and keep it hot (4)---- long. Offering tea to guests is a sign of hospitality, and refusing a glass may even be considered (5)---- in some regions.",
  ],
  s: [
    ["(1)", "*probably|hardly|rarely|seldom|scarcely", "hardly, rarely, seldom, scarcely olumsuz anlam katar; 'en popüler içecek' ile uyan → probably."],
    ["(2)", "*when|which|where|whose|what", "20. yüzyıl → zaman → when."],
    ["(3)", "*than|as|from|to|with", "more … than."],
    ["(4)", "*for|since|during|by|until", "for long = uzun süre."],
    ["(5)", "*impolite|delicious|generous|healthy|expensive", "Misafirperverlik → reddetmek kaba sayılır → impolite."],
  ] },

{ id: 'y-cloze2', tur: 'yds', sev: 3, alt: 'Cloze test', ad: 'Cloze: Antibiotic Resistance', ozet: 'Paragrafta boşluk doldurma', talimat: 'Parçadaki numaralı boşluklara en uygun seçeneği seç',
  metin: [
    "Antibiotics are among the most important medical discoveries of the 20th century. (1)---- their introduction, infections that had once been fatal could be treated easily. However, the widespread and often unnecessary use of these drugs has (2)---- to the emergence of bacteria that no longer respond to them. When antibiotics are taken (3)---- they are not needed, for example against viral infections such as the common cold, resistant bacteria have a better chance of surviving and multiplying. Experts warn that, (4)---- urgent action is taken, simple operations could once again become life-threatening. They therefore call on doctors to prescribe antibiotics more carefully and on patients to complete the full course of treatment (5)---- they feel better.",
  ],
  s: [
    ["(1)", "*Thanks to|In spite of|Instead of|Regardless of|Apart from", "Sayesinde → Thanks to."],
    ["(2)", "*led|caused|resulted|brought|made", "lead to kalıbı: has led to."],
    ["(3)", "*even when|so that|in order that|as if|now that", "Gerekmediği zamanlarda bile → even when."],
    ["(4)", "*unless|provided that|as long as|in case|so that", "Acil önlem alınmazsa → unless."],
    ["(5)", "*even if|because|so that|unless|as soon as", "Kendini iyi hissetse bile tedaviyi tamamla → even if."],
  ] },

{ id: 'y-cloze3', tur: 'yds', sev: 3, alt: 'Cloze test', ad: 'Cloze: Working from Home', ozet: 'Paragrafta boşluk doldurma', talimat: 'Parçadaki numaralı boşluklara en uygun seçeneği seç',
  metin: [
    "The COVID-19 pandemic forced millions of employees to work from home almost overnight. What began as a temporary emergency measure has (1)---- a permanent feature of working life for many people. Supporters argue that remote work saves time that would otherwise be spent commuting and gives employees greater (2)---- over their daily schedules. Critics, (3)----, point out that working from home can blur the boundaries between professional and private life, (4)---- to longer working hours and feelings of isolation. As a result, many companies are now experimenting with hybrid models (5)---- employees divide their time between the office and home.",
  ],
  s: [
    ["(1)", "*become|changed|developed|transformed|converted", "has become a permanent feature = kalıcı bir özellik haline geldi."],
    ["(2)", "*control|interest|attention|respect|demand", "control over = üzerinde kontrol."],
    ["(3)", "*however|therefore|moreover|for instance|in other words", "Destekçiler ↔ eleştirmenler → zıtlık → however."],
    ["(4)", "*leading|led|to lead|having led|leads", "Virgülden sonra sonuç bildiren -ing yapısı → leading to."],
    ["(5)", "*in which|which|whom|what|whose", "Modellerde (içinde) → in which."],
  ] },

{ id: 'y-tamamlama', tur: 'yds', sev: 3, alt: 'Cümle tamamlama', ad: 'Cümle tamamlama', ozet: 'Cümleyi anlam ve dilbilgisi olarak tamamla', talimat: 'Cümleyi en uygun şekilde tamamlayan seçeneği seç',
  s: [
    ["Although the city has invested heavily in public transport, ----.", "*many residents still prefer to use their own cars|the buses have become more comfortable and faster|more people are using the metro than ever before|traffic congestion has decreased considerably|it has become easier to travel around the city", "Although → zıtlık: yatırıma rağmen insanlar hâlâ arabalarını kullanıyor."],
    ["If scientists can find a cheap way to store solar energy, ----.", "*fossil fuels will become far less important|the sun would have been a better source|many people had installed solar panels|solar panels were too expensive in the past|electricity was produced by coal", "If + geniş zaman → will (1. tip)."],
    ["----, the children were not allowed to play outside.", "*Because the air pollution level was dangerously high|As soon as the rain stopped|So that they could enjoy the sunshine|Now that the playground had been repaired|Since the teachers wanted them to get fresh air", "İzin verilmemesinin sebebi → hava kirliliği."],
    ["The museum, ----, attracts visitors from all over the world.", "*which houses one of the largest collections of Ottoman art|that it was opened to the public in 1914|who was founded by a famous sultan|where is located in the city centre|whose it has many paintings", "Virgüllü cümlecik, eşya → which + fiil."],
    ["Unless we reduce the amount of plastic we use, ----.", "*our oceans will be seriously polluted in the near future|recycling had been introduced in many countries|marine animals were protected by strict laws|we would have saved a lot of money|plastic bags have become cheaper", "Unless (1. tip) → will."],
    ["She had hardly finished her presentation ----.", "*when the audience started asking questions|because she was very nervous|that the slides were not ready|so the manager will be pleased|until the meeting ends", "hardly … when kalıbı."],
    ["So many people applied for the job ----.", "*that the company had to extend the interview process|because the salary was very low|although nobody was interested in it|so that the manager could leave early|unless the conditions were improved", "so many … that kalıbı."],
    ["----, he would have caught the train.", "*If he had left home ten minutes earlier|If he leaves home earlier|Unless he wakes up on time|When he arrives at the station|As long as he runs fast", "would have + V3 → If + had V3 (3. tip)."],
  ] },

{ id: 'y-ceviri-et', tur: 'yds', sev: 3, alt: 'Çeviri İng → Tr', ad: 'Çeviri: İngilizce → Türkçe', ozet: 'Cümlenin en doğru Türkçesini bul', talimat: 'İngilizce cümlenin en uygun Türkçe karşılığını seç',
  s: [
    ["Despite all the warnings, many people continue to use their phones while driving.", "*Bütün uyarılara rağmen birçok insan araba kullanırken telefonunu kullanmaya devam ediyor.|Bütün uyarılar yüzünden birçok insan araba kullanırken telefonunu kullanmayı bıraktı.|Birçok insan uyarıldığı için araba kullanırken telefonla konuşmuyor.|Uyarılara rağmen çok az insan araba kullanırken telefonunu kullanıyor.|Bütün uyarılara rağmen birçok insan araba kullanmaya devam ediyor.", "despite = -e rağmen · continue to use = kullanmaya devam etmek · while driving = araba kullanırken."],
    ["The more we learn about the universe, the more questions we seem to have.", "*Evren hakkında ne kadar çok şey öğrenirsek o kadar çok sorumuz varmış gibi görünüyor.|Evren hakkında daha çok şey öğrenmek için daha çok soru sormalıyız.|Evren hakkında çok şey öğrendik ama hâlâ birçok sorumuz var.|Evren hakkında öğrendiklerimiz sorularımızı azaltıyor gibi görünüyor.|Evren hakkında daha fazla soru sordukça daha çok şey öğreniyoruz.", "the more … the more = ne kadar … o kadar · seem to = gibi görünmek."],
    ["It was not until she moved to London that she realised how much she missed her family.", "*Ailesini ne kadar özlediğini ancak Londra'ya taşındığında fark etti.|Londra'ya taşınmadan önce ailesini çok özlediğini fark etmişti.|Ailesini özlediği için Londra'ya taşınmaya karar verdi.|Londra'ya taşındıktan sonra ailesini hiç özlemedi.|Londra'ya taşındığında ailesi onu ne kadar özlediğini fark etti.", "It was not until … that = ancak … -dığında."],
    ["Experts warn that the number of endangered species could double within the next fifty years.", "*Uzmanlar, nesli tükenmekte olan türlerin sayısının önümüzdeki elli yıl içinde iki katına çıkabileceği konusunda uyarıyor.|Uzmanlara göre son elli yılda nesli tükenen türlerin sayısı iki katına çıktı.|Uzmanlar, nesli tükenmekte olan türlerin sayısını elli yıl içinde yarıya indirmeyi planlıyor.|Uzmanlar, önümüzdeki elli yıl içinde iki kat daha fazla türün keşfedileceğini söylüyor.|Uzmanlar, nesli tükenmekte olan türlerin sayısının elli yıl sonra artmayacağını düşünüyor.", "could double = iki katına çıkabilir · within the next fifty years = önümüzdeki elli yıl içinde."],
    ["Had the doctors acted sooner, the patient might have survived.", "*Doktorlar daha erken müdahale etselerdi hasta hayatta kalabilirdi.|Doktorlar erken müdahale ettiği için hasta hayatta kaldı.|Hasta hayatta kalsaydı doktorlar daha erken müdahale ederdi.|Doktorların hastanın hayatta kalması için erken müdahale etmesi gerekir.|Doktorlar müdahale etmeseydi hasta hayatta kalamazdı.", "Had … acted = If … had acted (devrik 3. tip) → -seydi … -ebilirdi."],
  ] },

{ id: 'y-ceviri-te', tur: 'yds', sev: 3, alt: 'Çeviri Tr → İng', ad: 'Çeviri: Türkçe → İngilizce', ozet: 'Cümlenin en doğru İngilizcesini bul', talimat: 'Türkçe cümlenin en uygun İngilizce karşılığını seç',
  s: [
    ["Türkiye'de turizm, ekonominin en önemli gelir kaynaklarından biridir.", "*In Turkey, tourism is one of the most important sources of income for the economy.|Tourism in Turkey has become more important than the economy.|The Turkish economy depends only on tourism for its income.|In Turkey, the economy is the most important source of tourism.|Tourism was once an important source of income in Turkey.", "en önemli … biri = one of the most important …"],
    ["Yeterince uyumayan çocuklar okulda dikkatlerini toplamakta zorlanabilir.", "*Children who do not get enough sleep may find it difficult to concentrate at school.|Children who sleep too much cannot concentrate at school.|Children should sleep enough so that they can go to school.|Concentrating at school is difficult for children, so they sleep a lot.|Children who had enough sleep were able to concentrate at school.", "zorlanabilir = may find it difficult."],
    ["Bu proje, hükümet tarafından finanse edilmeseydi asla tamamlanamazdı.", "*This project could never have been completed if it had not been funded by the government.|The government will never fund this project unless it is completed.|This project was completed although the government did not fund it.|If the government funds this project, it will be completed soon.|The government could not complete this project because it had no funds.", "-meseydi … -emezdi = 3. tip koşul, edilgen."],
    ["Araştırmacılar, düzenli egzersizin hafızayı güçlendirdiğini keşfettiler.", "*Researchers have discovered that regular exercise strengthens memory.|Researchers have discovered that memory makes exercise easier.|Researchers exercise regularly to strengthen their memory.|According to researchers, exercise has no effect on memory.|Researchers are trying to discover whether exercise weakens memory.", "hafızayı güçlendirmek = strengthen memory."],
    ["Ne kadar erken başlarsan o kadar çabuk bitirirsin.", "*The earlier you start, the sooner you will finish.|If you had started early, you would have finished.|You should start early in order to finish.|You will finish soon although you started late.|As soon as you start, you will finish.", "ne kadar … o kadar = the …er, the …er."],
  ] },

{ id: 'y-paragraf', tur: 'yds', sev: 3, alt: 'Paragraf tamamlama', ad: 'Paragraf tamamlama', ozet: 'Boş bırakılan cümleyi bul', talimat: 'Paragraftaki boşluğa gelebilecek en uygun cümleyi seç',
  s: [
    ["Coffee was first discovered in Ethiopia, where, according to legend, a goat herder noticed that his goats became energetic after eating certain berries. ---- From there, it spread to the Ottoman Empire and later to Europe, where coffee houses became important centres of social life.", "*By the 15th century, coffee was being grown and drunk in Yemen.|Today, coffee is grown in more than fifty countries.|Too much coffee can cause sleeping problems.|Goats are known to eat almost anything.|Tea, on the other hand, originated in China.", "“From there” bir yer ister ve tarih sırası devam etmeli → Yemen cümlesi."],
    ["Many people believe that multitasking makes them more productive. ---- In reality, the brain does not do several things at once but switches rapidly between tasks, and each switch costs time and attention. As a result, people who multitask often make more mistakes.", "*Research, however, suggests the opposite.|For this reason, employers prefer workers who multitask.|Smartphones were invented in the early 2000s.|Some people work better in the morning.|This is why multitasking is taught in schools.", "İnanış → ama araştırmalar tersini gösteriyor → In reality …"],
    ["Bamboo is one of the fastest-growing plants on Earth; some species can grow almost a metre in a single day. It is also remarkably strong, comparable to steel in some tests. ---- In many Asian countries, it is used to build houses, bridges and scaffolding.", "*These qualities make it an excellent building material.|Pandas eat almost nothing but bamboo.|However, bamboo grows very slowly in cold climates.|Steel is produced by heating iron and carbon.|Many people find bamboo furniture uncomfortable.", "Hızlı büyüme + sağlamlık → iyi yapı malzemesi → evler, köprüler."],
    ["---- Instead, they rely on a combination of the Earth's magnetic field, the position of the sun and stars, and familiar landmarks. Some species travel thousands of kilometres and return to exactly the same nest every year.", "*Migrating birds do not use maps to find their way.|Birds are the descendants of dinosaurs.|Many birds cannot fly because they are too heavy.|Bird watching is a popular hobby in Europe.|Most birds build their nests in spring.", "“Instead” öncesinde olumsuz bir ifade ister → harita kullanmazlar."],
  ] },

{ id: 'y-bozan', tur: 'yds', sev: 3, alt: 'Anlamı bozan cümle', ad: 'Anlam bütünlüğünü bozan cümle', ozet: 'Paragrafa uymayan cümleyi bul', talimat: 'Parçadaki anlam bütünlüğünü bozan cümleyi bul',
  s: [
    ["(I) The Great Barrier Reef is the largest coral reef system in the world. (II) It is home to thousands of species of fish and other sea creatures. (III) Kangaroos, on the other hand, are found only in Australia and New Guinea. (IV) In recent years, rising ocean temperatures have caused widespread coral bleaching. (V) If this trend continues, large parts of the reef could die within decades.", "I|II|*III|IV|V", "Konu mercan resifi; kanguru cümlesi konudan sapıyor."],
    ["(I) Learning to play a musical instrument has many benefits for children. (II) It improves their memory and their ability to concentrate. (III) It also teaches them patience, since progress requires regular practice. (IV) Furthermore, playing in a group helps children develop social skills. (V) The piano was invented in Italy around the year 1700.", "I|II|III|IV|*V", "Konu çocuklara faydalar; piyanonun icadı konu dışı."],
    ["(I) Lack of sleep has become a common problem in modern societies. (II) Some animals, such as bats, sleep for up to twenty hours a day. (III) Many people spend the hours before bedtime looking at screens, which delays the release of the sleep hormone melatonin. (IV) Long working hours and stress also reduce the time people spend asleep. (V) The consequences include poor concentration and a higher risk of accidents.", "I|*II|III|IV|V", "Konu insanlarda uykusuzluk; yarasalar konu dışı."],
    ["(I) Olive oil has been a central part of Mediterranean cuisine for thousands of years. (II) It is rich in healthy fats and antioxidants, which protect the heart. (III) Studies show that people who consume olive oil regularly have a lower risk of heart disease. (IV) Olive trees can live for more than a thousand years. (V) For this reason, many doctors recommend using it instead of butter.", "I|II|III|*IV|V", "“For this reason” III. cümleye bağlanır; ağaçların ömrü araya girip akışı bozuyor."],
  ] },

{ id: 'c-temel', tur: 'ceviri', sev: 1, alt: 'Yazarak', ad: 'Çeviri pratiği: günlük cümleler', ozet: 'Kısa cümleleri Türkçeye çevir', talimat: 'Cümleyi Türkçeye çevir, Kontrol et\'e bas',
  s: [
    ["My brother is a doctor.", "~Kardeşim doktordur.", "kardeş doktor"],
    ["The weather is very hot today.", "~Bugün hava çok sıcak.", "bugün hava sıcak"],
    ["We are going to the cinema tonight.", "~Bu akşam sinemaya gidiyoruz.", "sinema gid"],
    ["She drinks tea every morning.", "~Her sabah çay içer.", "sabah çay iç"],
    ["I can't find my keys.", "~Anahtarlarımı bulamıyorum.", "anahtar bula"],
    ["Where is the nearest pharmacy?", "~En yakın eczane nerede?", "yakın eczane nerede"],
    ["Learning a new language takes time.", "~Yeni bir dil öğrenmek zaman alır.", "dil öğren zaman"],
    ["The children are playing in the garden.", "~Çocuklar bahçede oynuyor.", "çocuk bahçe oyn"],
    ["I have never been to Japan.", "~Japonya'ya hiç gitmedim.", "japonya hiç"],
    ["Could you speak more slowly, please?", "~Lütfen daha yavaş konuşabilir misiniz?", "yavaş konuş"],
    ["This book is more interesting than that one.", "~Bu kitap şundan daha ilginç.", "kitap ilginç"],
  ] },

{ id: 'c-orta', tur: 'ceviri', sev: 2, alt: 'Yazarak', ad: 'Çeviri pratiği: uzun cümleler', ozet: 'Zaman ve bağlaç içeren cümleler', talimat: 'Cümleyi Türkçeye çevir, Kontrol et\'e bas',
  s: [
    ["Regular exercise reduces the risk of heart disease.", "~Düzenli egzersiz kalp hastalığı riskini azaltır.", "düzenli egzersiz kalp risk azal"],
    ["If I had more free time, I would learn to play the guitar.", "~Daha fazla boş vaktim olsaydı gitar çalmayı öğrenirdim.", "boş gitar öğren"],
    ["The museum was built in the 19th century.", "~Müze 19. yüzyılda inşa edildi.", "müze yüzyıl"],
    ["Although it was late, they continued working.", "~Geç olmasına rağmen çalışmaya devam ettiler.", "geç rağmen çalış devam"],
    ["Scientists have discovered a new species of frog in the Amazon.", "~Bilim insanları Amazon'da yeni bir kurbağa türü keşfetti.", "bilim amazon kurbağa tür keşf"],
    ["Air pollution is a serious problem in many big cities.", "~Hava kirliliği birçok büyük şehirde ciddi bir sorundur.", "hava kirli ciddi sorun şehir"],
    ["She has been working at this company for ten years.", "~On yıldır bu şirkette çalışıyor.", "yıl şirket çalış"],
    ["The more you read, the more words you learn.", "~Ne kadar çok okursan o kadar çok kelime öğrenirsin.", "oku kelime öğren"],
    ["Vaccines help protect people against dangerous diseases.", "~Aşılar insanları tehlikeli hastalıklara karşı korumaya yardımcı olur.", "aşı tehlikeli hastalık koru"],
    ["Many young people prefer to live in big cities.", "~Birçok genç büyük şehirlerde yaşamayı tercih ediyor.", "genç şehir yaşa tercih"],
  ] },

);
