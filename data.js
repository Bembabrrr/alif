// Contenu de l'appli Alif, tiré du PDF « أَرَبْ » (alphabet, règles, exercices, lectures, Coran).
// Modifier ici puis relancer build.ps1 (qui régénère aussi les voix).
window.DATA = {
// [id, nom FR, lettre, nom arabe (pour la voix), son, ☀ ou ☾ ou '', s'attache à la suivante ?]
LETTERS: [
  ['alif','Alif','ا','أَلِف','a comme dans « papa » (sert aussi de support à la voyelle longue â)','',0],
  ['ba','Bā’','ب','بَاء','b comme dans « bébé »','☾',1],
  ['ta','Tā’','ت','تَاء','t comme dans « table »','☀',1],
  ['tha','Thā’','ث','ثَاء','th anglais comme dans « think » : le bout de la langue entre les dents, on souffle','☀',1],
  ['jim','Jīm','ج','جِيم','j comme dans « jour » (ou dj comme dans « Djibouti »)','☾',1],
  ['ha2','Ḥā’','ح','حَاء','h très soufflé du fond de la gorge, comme quand on souffle sur ses mains pour les réchauffer','☾',1],
  ['kha','Khā’','خ','خَاء','kh comme dans « Bach » en allemand ou la jota espagnole : un r raclé, sec','☾',1],
  ['dal','Dāl','د','دَال','d comme dans « donner »','☀',0],
  ['dhal','Dhāl','ذ','ذَال','dh anglais comme dans « this » : langue entre les dents, avec la voix','☀',0],
  ['ra','Rā’','ر','رَاء','r roulé avec le bout de la langue, comme en espagnol « pero »','☀',0],
  ['zay','Zāy','ز','زَاي','z comme dans « zèbre »','☀',0],
  ['sin','Sīn','س','سِين','s comme dans « soleil »','☀',1],
  ['shin','Shīn','ش','شِين','ch comme dans « chat »','☀',1],
  ['sad','Ṣād','ص','صَاد','s lourd : comme « sac » mais bouche en rond, le son est épais (« sô »)','☀',1],
  ['dad','Ḍād','ض','ضَاد','d lourd : comme « d » mais bouche en rond, langue plaquée en haut (« dô »)','☀',1],
  ['tta','Ṭā’','ط','طَاء','t lourd : comme « t » mais bouche en rond, le son est épais (« tô »)','☀',1],
  ['zza','Ẓā’','ظ','ظَاء','z lourd : comme le dh de « this » mais bouche en rond, son épais (« zô »)','☀',1],
  ['ayn','‘Ayn','ع','عَيْن','un « a » serré et étranglé, produit au fond de la gorge','☾',1],
  ['ghayn','Ghayn','غ','غَيْن','r du fond de la gorge, comme le r français de « rue »','☾',1],
  ['fa','Fā’','ف','فَاء','f comme dans « fou »','☾',1],
  ['qaf','Qāf','ق','قَاف','k tout au fond de la gorge, plus profond que le « k » de « coq »','☾',1],
  ['kaf','Kāf','ك','كَاف','k comme dans « kilo »','☾',1],
  ['lam','Lām','ل','لَام','l comme dans « lune »','☀',1],
  ['mim','Mīm','م','مِيم','m comme dans « maman »','☾',1],
  ['nun','Nūn','ن','نُون','n comme dans « nuit »','☀',1],
  ['ha','Hā’','ه','هَاء','h léger soufflé, comme « hello » en anglais','☾',1],
  ['waw','Wāw','و','وَاو','w comme dans « ouate » ; fait aussi le son « ou » long (oû comme « pou »)','☾',0],
  ['ya','Yā’','ي','يَاء','y comme dans « yaourt » ; fait aussi le son « i » long (î comme « ski »)','☾',1]
],

// Exercices « Entourez la lettre … » (pages 8 à 11 du PDF). t = lettres qui comptent.
FIND: [
  {l:'mim', t:'م', w:'حليمة ميلاد المخرج الفيلم الثامن متحف علامة محمد خيام باسم مكناس قفل اليمن كلمة أمام أصفر نسيم'},
  {l:'sin', t:'س', w:'وسيم سمسم مسلم الأيسر سكن سعيدة شبكة كرسيّ رسالة سبب رأس الشيخ مؤسسة يسكن عباس سافر'},
  {l:'ra', t:'ر', w:'سفر رئيس قطر وهران أربعة يزيد مرحبا رجب باريس صورة المغرب الجزائر القاهرة رسول طرابلس زرافة زوج'},
  {l:'ya', t:'يى', w:'مريم يرمي ناي يمين باريس مبلغ عيش روسي بندق أمير اليمن مستحيل أمان تنتسبين يعطي مريض'},
  {l:'nun', t:'ن', w:'أنت منار تسكنين نمر لبنان تونس وهران تكتبين باريس نانت نور بعيد تنّين بناية سبب'},
  {l:'alif', t:'اأإآ', w:'سامي ناس رسالة قطار سليم عالم مرحبا باريس صورة المغرب القاهرة صابر طرابلس لبنان جمال بيان العلوم'},
  {l:'dal', t:'د', w:'ميلاد بعيد مدرسة دم مداد الإسكندريّة دون يزيد دمعة يذوب دافئ هذا وقود قرد سديد مدينة عادل دينار'},
  {l:'ha2', t:'ح', w:'محبوب حبيب خديجة حدث جناح يحمل ملح جمال يمنح حليب محمد خمسة شائع جلال يحتمل صاحب صاخب حوت'},
  {l:'ba', t:'ب', w:'برد البارحة تسكن يشرب شبكة باسم طالب المغرب أبريل بداية مغلوب عنبر باريس مطلوب زينب باب بواب'},
  {l:'waw', t:'وؤ', w:'مروان بيروت سبر أبو تسكنون يزعم ولد محمود مولود وصل ورشة مسكون الشرق تونس وهران الكويت'},
  {l:'ta', t:'تة', name:'Tā’ et tā’ marbūṭa', w:'يتبع تلميذ تلفزيون تكتبين ثلج ستار محبة بنات كثير تتكلم صوت مئة مياه تونس تثبتين الكويت شابه شابة'},
  {l:'kaf', t:'ك', w:'سكينة مكان كانت مالك كامل مبارك ذلك كلام يكتب عامل مكتوب يسرّك كمال تسكنين كلثوم مسك كتب'},
  {l:'fa', t:'ف', w:'مصرف صندوق يعلف فيروز في سفينة فارس سافر صفاقس معلوف فاس فرنسا مفترق فاروق فلفل رفرف'},
  {l:'lam', t:'ل', w:'سليمة لبنان مالطا طالب عالم فرنسا العربية مالك هل تليفون لقاء كاتب يسأل فلفل الكويت صومالي'},
  {l:'ha', t:'ه', w:'هو وهران معه صديقته طالبة أهلا مها صاحبه مدرسة هي المهديّة شاهد مكروه وجهه شهرزاد تافه يتيه همهمة'},
  {l:'sad', t:'ص', w:'نصرف يضربنا صندوق يعصر ضارب صواب اضطرب صار مناص صورة مصر عاص الرباط إسطبل قبرص ظريف تخصيص'},
  {l:'ayn', t:'ع', w:'معين عيون ساعة سبعة المغرب عالم عربي غريب مطعم سعيدة يساعد شارع غلام العربية سريع غال مع نعنع الجامعة'},
  {l:'shin', t:'ش', w:'شمس مشوي حوش مسقط بسمة شارع مراكش شقيق تشرين مشمش يعيش شكرا قسم أبرش شنقيط يشرف بشير عرس عرش'},
  {l:'zay', t:'ز', w:'زين يزور زيارة هذه حزب الكرز تجاوز درس جزار مزركش زوج يزعج جارة زهرة جزيل توزيع ربّ تذهب'},
  {l:'kha', t:'خ', w:'خبز الخرطوم خريطة الخطوط خمسة فراخ فرحة رخيص خفيف محراب ساخر خليل مسلوخ طنجة خبّاز'},
  {l:'ghayn', t:'غ', w:'غنيّ المغربيّة يبيع صغير غير عنده نابغ سعيد طبعا صائغ مستعرب يستغرب يغتنم مغنيّة مطعم غضبان'},
  {l:'qaf', t:'ق', w:'قريب مسقط القرية بقرة نافذة الشرق شقيق حقوق قاض تعرف تعرق قطرات توفيق قسم مفترق قف'},
  {l:'dad', t:'ض', w:'بصل مريض يضحك قرص الضيف صائغ ينضبط قاض الأقصر ضفّة مضيفة سنصل حاضر قصر محضر ضرب'},
  {l:'jim', t:'ج', w:'جميل فنجان جامعة مجموع الجزائر يحمل حميد جواد جزيرة خمسة ساحرة يخرج محمد الخردل يجمع حجّ'},
  {l:'dhal', t:'ذ', w:'هذه تذهبين يتذمّر ذهاب أديب يأخذ مذكور هذا منقذ غذاء يستند برد ذلك دال زوج ماذا زهور'},
  {l:'tta', t:'ط', w:'طبيعة الرّباط يضرب مطار وطن طرابلس بصل ينظر مربوط طالب ظبية مطّاط صعب محيط أظنّ طبيب'},
  {l:'tha', t:'ث', w:'ثناء يستثني تكتب ثريّ شريك تلوّث ستار ثلاثة شتاء الإثنين شراب الثّلاثاء إرث شامي ثلج تثبتين تثير كثير'},
  {l:'zza', t:'ظ', w:'محظوظ ظريف الرباط الجاحظ الظرف الحظّ يظنّ طريف ظلّ صباح مخطوط مظلّة ظاهر ضجيج ظلام طبيبة يظهر'}
],

// Page 12 du PDF
SPLIT: ['يقضون','النهار','حركة','يذهبون','أماكن','يفكر','مسار','سمير','سيري','مسموم'],
POSITION: ['يجمعون','أشياء','تخطر','ببال','سمير','دنيا'],
JOIN: [['ر','م','س','ي','س'],['م','س','ي','ر'],['م','ر','س','م'],['ر','س','و','م'],['ر','ي','م'],['ر','س','م'],['ي','س','ر'],['م','ر','س','ا','ل'],['ن','ب','ح'],['ر','و','د']],
COMBINE: {letters:['م','ر','س'], words:['رسم','سمر','مرس','رمس','مسر','سرم']},

// Lectures (pages 13 à 25)
READ: [
  {id:'r11', star:1, title:'Verbes avec voyelles brèves (1)', note:'Page 11 : lis chaque mot, écoute, puis vérifie.',
   w:'أَخَذَ كَتَبَ فَهِمَ فَعَلَ قُرِئَ عُبِدَ ذَهَبَ غَسَلَ حَفِظَ قُتِلَ ضُعِفَ سَمِعَ ضَرَبَ طُبِخَ أَكَلَ رَفَضَ كَشَفَ كَثُرَ تَرَكَ دَرَسَ قُصِدَ خَرَجَ'},
  {id:'r12', star:1, title:'Verbes avec voyelles brèves (2)', note:'Page 12.',
   w:'جَلَسَ فَهِمَ حَفِظَ دَخَلَ سَمِعَ سَأَلَ دَرَسَ سَجَدَ قَطَعَ أَكَلَ طَبَخَ عَرَفَ وَصَفَ لَعِبَ وُضِعَ أُخِذَ مَلَكَ بَصَقَ نُهِيَ حَسِبَ'},
  {id:'r13a', star:2, title:'Mots avec voyelles longues (lire)', note:'Page 13, « 4- Lire ».',
   w:'سَمَر مَرَس رَسَمَ سادِس نَمِر دَنانير مدريد نادِر مَنار سِنام ودود مُدير يَرسُمُ مُساند سينما'},
  {id:'r13b', star:2, title:'Voyelles longues (lire et écrire)', note:'Page 13 : les lettres longues ا و ي prolongent le son de 2 temps.',
   w:'بَابُ قَالَ قِيلَ يَقُولُ صَارَ بَاتَ عَادَ مَرِيضُ مُرُورُ يَعُودُ سَاقَ يَسُوقُ فَاطِمَةُ عَالِيَةُ خَدِيجَةُ حَدِيثُ حَكِيمُ جَمِيلُ قَبِيحُ نَامَ دَعَا شَكَا ذُو جَدِيدُ يَفُوتُ يَعِيشُ فَاهُ طَبِيعِي مَنَادِيلُ مَفَاتِيحُ ضَادُ حَانَ'},
  {id:'r14a', star:4, title:'Tanwin', note:'Page 14 : le tanwin ٌ se lit « oun ».',
   w:'بَابٌ كِتَابٌ سُوقٌ سِوَاكٌ لَطِيفٌ رَحِيمٌ كَبِيرٌ حَدِيثٌ حَكِيمٌ جَمِيلٌ قَبِيحٌ'},
  {id:'r14b', star:4, title:'Tanwin et soukoun', note:'Page 14, « lis et écris ».',
   w:'مَكْتَبٌ مَكْتَبَةٌ مَعْرِفَةٌ مَسْجِدٌ رِحْلَةٌ رَحْمَانُ حَمْدٌ شِرْكٌ تَوْحِيدٌ نِعْمَةٌ نَعْبُدُ نَسْتَعِينُ يَأْكُلُ يَأْخُذُ يَطْبُخُ يَنْكَسِرُ'},
  {id:'r15a', star:3, title:'Soukoun', note:'Page 15 : avec le soukoun ْ on lit seulement le début de la lettre.',
   w:'أَبْ إِبْ أُبْ أَجْ إِجْ أُجْ بَكْ بِكْ بُكْ رَحْ رِحْ رُحْ'},
  {id:'r15b', star:5, title:'Chaddah', note:'Page 15 : la chaddah ّ double la lettre.',
   w:'غَفَّارٌ رَزَّاقٌ عَدَّ يَعُدُّ رَبٌّ رَدَّ إِيَّاكَ يَا رَبِّي خَلَّاقٌ كُفَّارٌ تَوَّابٌ'},
  {id:'r18', star:0, title:'Lecture de mots', note:'Page 18 : tout mélangé.',
   w:'مَرْسَم مَراسيم نِسرين نيسان ساس سِتّة سديد تُرِيدُ تَسيرُ مَدْرَسة مَرْوان يُحِبُّ تُريدونَ سِياسة رابِحة بَحْر بِحار حَميد حَمّود حَسيب حاسِب مَحْسوب حَسَبَ سَحَبَ مَدينة سَراح تَدْرُسينَ دَرْس سَنَحَتْ تَسْنَحُ يَحْمَدُ حَمَدان مَسْموح تَسْمَحُ مَحْبوب بَيْروت سَوَاد مُناوَرَة مُناوَرات حَميم بِنْت بَنات نَبات نَباتات نور مَسْرَحِيّة سَراب نَبْتة'}
],
// Page 11 : « Entourez les voyelles brèves des trois premiers mots »
VOWEL_SENT: 'إِنَّهُمْ يَقْضُونَ النَّهَارَ',

// Page 16 : masculin → féminin
FEM_PAIRS: [['سمير','سميرة'],['سادس','سادسة'],['كريم','كريمة'],['حبيب','حبيبة'],['يمني','يمنية'],['فريد','فريدة'],['سوري','سورية']],
FEM_MAKE: [['نديم','نديمة'],['سَمين','سَمينة'],['سامي','سامية'],['مُنير','مُنيرة'],['مَيْمون','مَيْمونة'],['نوري','نورية']],

// Page 17 : article défini. [mot, avec article vocalisé, solaire ?]
ARTICLE: [['قريب','القَرِيب',0],['غريب','الغَرِيب',0],['بقرة','البَقَرَة',0],['طالب','الطَّالِب',1],['كاتبة','الكَاتِبَة',0],['رقيب','الرَّقِيب',1],['ولد','الوَلَد',0],['رجل','الرَّجُل',1],['عِفريت','العِفْرِيت',0],
          ['شمس','الشَّمْس',1],['قمر','القَمَر',0],['خبز','الخُبْز',0],['نور','النُّور',1],['سماء','السَّمَاء',1],['كتاب','الكِتَاب',0],['دين','الدِّين',1],['صراط','الصِّرَاط',1],['حمد','الحَمْد',0],['جنة','الجَنَّة',0],['ليل','اللَّيْل',1]],

VOCAB: [
  ['إِسْلَام','islam'],['دُعَاء','invocation'],['إِيمَان','foi'],['رَحِيم','miséricordieux'],['نُور','lumière'],['صَبْر','patience'],['اللَّه','Allah'],['قُرْآن','Qur’an (Coran)'],
  ['سُورَة','sourate'],['تَجْوِيد','tajwid (règles de récitation)'],['صَلَاة','prière'],['إِمَام','imam'],['رَمَضَان','ramadan'],['تَوَكُّل','tawakkul (confiance en Allah)'],['تَوْبَة','tawbah (le repentir)'],
  ['جَنَّة','jannah (paradis)'],['نَار','naar (enfer)'],['إِنْ شَاءَ اللَّه','Insha’Allah (si Dieu le veut)'],['مُؤْمِنُون','croyants'],['اُكْتُبْ','écris !'],['اِقْرَأْ','lis !']
],

// Mots pour « Construis le mot » (mot vocalisé, sens)
WORDS: [
  ['كَلْب','chien'],['كَلْبَة','chienne'],['كِتَاب','livre'],['بَاب','porte'],['شَمْس','soleil'],['قَمَر','lune'],['خُبْز','pain'],['نُور','lumière'],['بَيْت','maison'],['وَلَد','garçon'],
  ['بِنْت','fille'],['سُوق','marché'],['مَسْجِد','mosquée'],['مَدْرَسَة','école'],['بَحْر','mer'],['قَلْب','cœur'],['يَد','main'],['عَيْن','œil'],['رَجُل','homme'],['أُمّ','mère'],
  ['أَب','père'],['مَاء','eau'],['حَلِيب','lait'],['سَمَك','poisson'],['جَمَل','chameau'],['أَسَد','lion'],['قِطّ','chat'],['شَجَرَة','arbre'],['وَرْدَة','rose'],['سَمَاء','ciel'],
  ['أَرْض','terre'],['نَجْم','étoile'],['جَبَل','montagne'],['صَبْر','patience'],['صَلَاة','prière'],['جَنَّة','paradis'],['سَلَام','paix'],['دَرْس','leçon'],['طَالِب','étudiant'],['مِفْتَاح','clé'],
  ['نَار','feu'],['رِيح','vent'],['قَلَم','stylo'],['تُفَّاح','pommes'],['مَلِك','roi'],['صَدِيق','ami'],['كَبِير','grand'],['صَغِير','petit'],['جَمِيل','beau'],['جَدِيد','nouveau']
],

// Signes du Coran (page 5)
SIGNS: [
  ['مـ','Pause obligatoire'],['س','Pause très courte sans reprendre son souffle'],['∴ ∴','Faire une pause à l’un des 2 endroits, pas aux 2'],
  ['قلى','« Qila » : préférable de s’arrêter'],['صلى','« Sila » : préférable de continuer'],['ج','50/50 : tu peux t’arrêter ou continuer'],
  ['لا','Ne pas terminer sa lecture ici (pause oui, arrêt non)'],['ۢم','Nūn suivi d’un bā’ : on prononce mīm au lieu de nūn'],
  ['ٓ','Madd : on prolonge de 4 temps'],['۩','Sujud : il faut se prosterner et faire des douaa'],['۞','Rub El-Hizb : fin d’un quart de hizb']
],

// Coran et prières. a = fichier audio de la récitation (Al-Husary), sinon voix de synthèse.
QURAN: [
  {id:'fatiha', title:'Al-Fâtiha', ar:'الفَاتِحَة', sub:'Sourate 1, l’Ouverture', v:[
    ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ','Bismi llâhi r-raḥmâni r-raḥîm','Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux.','001001'],
    ['الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ','Al-ḥamdu li-llâhi rabbi l-‘âlamîn','Louange à Allah, Seigneur des mondes,','001002'],
    ['الرَّحْمَٰنِ الرَّحِيمِ','Ar-raḥmâni r-raḥîm','le Tout Miséricordieux, le Très Miséricordieux,','001003'],
    ['مَالِكِ يَوْمِ الدِّينِ','Mâliki yawmi d-dîn','Maître du Jour de la rétribution.','001004'],
    ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ','Iyyâka na‘budu wa iyyâka nasta‘în','C’est Toi seul que nous adorons, et c’est Toi seul dont nous implorons le secours.','001005'],
    ['اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ','Ihdinâ ṣ-ṣirâṭa l-mustaqîm','Guide-nous dans le droit chemin,','001006'],
    ['صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ','Ṣirâṭa lladhîna an‘amta ‘alayhim, ghayri l-maghḍûbi ‘alayhim wa la ḍ-ḍâllîn','le chemin de ceux que Tu as comblés de bienfaits, non de ceux qui ont encouru Ta colère, ni des égarés.','001007']
  ]},
  {id:'ikhlas', title:'Al-Ikhlâs', ar:'الإِخْلَاص', sub:'Sourate 112, le Monothéisme pur', v:[
    ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ','Bismi llâhi r-raḥmâni r-raḥîm','Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux.','001001'],
    ['قُلْ هُوَ اللَّهُ أَحَدٌ','Qul huwa llâhu aḥad','Dis : « Il est Allah, Unique.','112001'],
    ['اللَّهُ الصَّمَدُ','Allâhu ṣ-ṣamad','Allah, le Seul à être imploré.','112002'],
    ['لَمْ يَلِدْ وَلَمْ يُولَدْ','Lam yalid wa lam yûlad','Il n’a jamais engendré, et n’a pas été engendré,','112003'],
    ['وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ','Wa lam yakun lahû kufuwan aḥad','et nul n’est égal à Lui. »','112004']
  ]},
  {id:'adhkar', title:'Paroles de la prière', ar:'أَذْكَارُ الصَّلَاة', sub:'Rukû‘, relèvement, sujûd (page 20-21)', v:[
    ['سُبْحَانَ رَبِّيَ الْعَظِيمِ','Subḥâna rabbiya l-‘aẓîm','Gloire à mon Seigneur, le Très Grand. (inclinaison)'],
    ['سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ','Sami‘a llâhu liman ḥamidah','Allah entend celui qui Le loue. (en se relevant)'],
    ['رَبَّنَا وَلَكَ الْحَمْدُ','Rabbanâ wa laka l-ḥamd','Notre Seigneur, à Toi la louange.'],
    ['سُبْحَانَ رَبِّيَ الْأَعْلَى','Subḥâna rabbiya l-a‘lâ','Gloire à mon Seigneur, le Très Haut. (prosternation)'],
    ['رَبِّ اغْفِرْ لِي','Rabbi ghfir lî','Seigneur, pardonne-moi. (assis entre les deux prosternations)']
  ]},
  {id:'tashahhud', title:'At-Tashahhud', ar:'التَّشَهُّد', sub:'Page 21', v:[
    ['التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ','At-taḥiyyâtu li-llâhi wa ṣ-ṣalawâtu wa ṭ-ṭayyibât','Les salutations sont à Allah, ainsi que les prières et les bonnes choses.'],
    ['السَّلَامُ عَلَى النَّبِيِّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ','As-salâmu ‘alâ n-nabiyyi wa raḥmatu llâhi wa barakâtuh','Que la paix soit sur le Prophète, ainsi que la miséricorde d’Allah et Ses bénédictions.'],
    ['السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ','As-salâmu ‘alaynâ wa ‘alâ ‘ibâdi llâhi ṣ-ṣâliḥîn','Que la paix soit sur nous et sur les serviteurs vertueux d’Allah.'],
    ['أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ','Ash-hadu an lâ ilâha illa llâh','J’atteste qu’il n’y a de divinité qu’Allah,'],
    ['وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ','Wa ash-hadu anna Muḥammadan ‘abduhû wa rasûluh','et j’atteste que Muhammad est Son serviteur et Son messager.']
  ]},
  {id:'salawat', title:'As-Salât al-Ibrâhîmiyya', ar:'الصَّلَاةُ الإِبْرَاهِيمِيَّة', sub:'Page 22', v:[
    ['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ','Allâhumma ṣalli ‘alâ Muḥammadin wa ‘alâ âli Muḥammad','Ô Allah, prie sur Muhammad et sur la famille de Muhammad,'],
    ['كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ','Kamâ ṣallayta ‘alâ Ibrâhîma wa ‘alâ âli Ibrâhîm','comme Tu as prié sur Ibrahim et sur la famille d’Ibrahim.'],
    ['إِنَّكَ حَمِيدٌ مَجِيدٌ','Innaka ḥamîdun majîd','Tu es certes Digne de louange et de gloire.'],
    ['وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ','Wa bârik ‘alâ Muḥammadin wa ‘alâ âli Muḥammad','Et bénis Muhammad et la famille de Muhammad,'],
    ['كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ','Kamâ bârakta ‘alâ Ibrâhîma wa ‘alâ âli Ibrâhîm','comme Tu as béni Ibrahim et la famille d’Ibrahim.'],
    ['إِنَّكَ حَمِيدٌ مَجِيدٌ','Innaka ḥamîdun majîd','Tu es certes Digne de louange et de gloire.']
  ]}
]
};
