/* Wealth Path Planner: languages.
   English is the default. For another language the menu, headings and common buttons come from the
   hand-made dictionary below (marked notranslate), and everything else on the page is translated
   live by Google's website translator. Arabic and Urdu read right to left. */
(function () {
  var LANGS = [
    ['en', 'English', 'EN', 'en-GB'],
    ['ar', 'العربية', 'ع', 'ar-SA'],
    ['hi', 'हिन्दी', 'हि', 'hi-IN'],
    ['ur', 'اردو', 'اُ', 'ur-PK'],
    ['ne', 'नेपाली', 'ने', 'ne-NP'],
    // more languages (Sam, 9 Dec 2026): everything on the page is translated live by Google for these
    ['bn', 'বাংলা', 'বা', 'bn-BD'], ['ta', 'தமிழ்', 'த', 'ta-IN'], ['te', 'తెలుగు', 'తె', 'te-IN'], ['ml', 'മലയാളം', 'മ', 'ml-IN'],
    ['kn', 'ಕನ್ನಡ', 'ಕ', 'kn-IN'], ['mr', 'मराठी', 'म', 'mr-IN'], ['gu', 'ગુજરાતી', 'ગુ', 'gu-IN'], ['pa', 'ਪੰਜਾਬੀ', 'ਪੰ', 'pa-IN'],
    ['si', 'සිංහල', 'සි', 'si-LK'], ['tl', 'Filipino', 'PH', 'fil-PH'], ['id', 'Bahasa Indonesia', 'ID', 'id-ID'], ['ms', 'Bahasa Melayu', 'MS', 'ms-MY'],
    ['th', 'ไทย', 'TH', 'th-TH'], ['vi', 'Tiếng Việt', 'VI', 'vi-VN'], ['zh-CN', '中文 (简体)', '中', 'zh-CN'], ['ja', '日本語', '日', 'ja-JP'],
    ['ko', '한국어', '한', 'ko-KR'], ['ru', 'Русский', 'RU', 'ru-RU'], ['uk', 'Українська', 'UA', 'uk-UA'], ['fa', 'فارسی', 'فا', 'fa-IR'],
    ['ps', 'پښتو', 'پ', 'ps-AF'], ['tr', 'Türkçe', 'TR', 'tr-TR'], ['fr', 'Français', 'FR', 'fr-FR'], ['de', 'Deutsch', 'DE', 'de-DE'],
    ['es', 'Español', 'ES', 'es-ES'], ['pt', 'Português', 'PT', 'pt-PT'], ['it', 'Italiano', 'IT', 'it-IT'], ['nl', 'Nederlands', 'NL', 'nl-NL'],
    ['pl', 'Polski', 'PL', 'pl-PL'], ['ro', 'Română', 'RO', 'ro-RO'], ['el', 'Ελληνικά', 'EL', 'el-GR'], ['he', 'עברית', 'HE', 'he-IL'],
    ['sw', 'Kiswahili', 'SW', 'sw-KE'], ['am', 'አማርኛ', 'AM', 'am-ET'], ['so', 'Soomaali', 'SO', 'so-SO'], ['my', 'မြန်မာ', 'MY', 'my-MM']
  ];
  var RTL = { ar: 1, ur: 1, fa: 1, ps: 1, he: 1 };
  var L = 'en';
  try { L = localStorage.getItem('pl_lang') || 'en' } catch (e) {}
  if (!LANGS.some(function (x) { return x[0] === L })) L = 'en';

  // [en, ar, hi, ur, ne]
  var ROWS = [
    ['Home', 'الرئيسية', 'होम', 'ہوم', 'गृहपृष्ठ'],
    // real-estate words (Sam, 13 Dec 2026): machine translation picked the wrong meaning ("Properties" as qualities, "Plot" as a story)
    ['Properties', 'العقارات', 'प्रॉपर्टीज़', 'جائیدادیں', 'घरजग्गा'],
    ['My Properties', 'عقاراتي', 'मेरी प्रॉपर्टीज़', 'میری جائیدادیں', 'मेरो घरजग्गा'],
    ['My properties', 'عقاراتي', 'मेरी प्रॉपर्टीज़', 'میری جائیدادیں', 'मेरो घरजग्गा'],
    ['Property', 'العقار', 'प्रॉपर्टी', 'جائیداد', 'घरजग्गा'],
    ['Plot', 'قطعة أرض', 'प्लॉट', 'پلاٹ', 'जग्गा'],
    ['My Plot', 'قطعة أرضي', 'मेरा प्लॉट', 'میرا پلاٹ', 'मेरो जग्गा'],
    ['Land', 'أرض', 'ज़मीन', 'زمین', 'जग्गा'],
    ['Real Estate', 'العقارات', 'रियल एस्टेट', 'رئیل اسٹیٹ', 'घरजग्गा'],
    ['Off-plan', 'على الخارطة', 'ऑफ-प्लान', 'آف پلان', 'निर्माणाधीन (अफ-प्लान)'],
    ['Handover', 'التسليم', 'हैंडओवर', 'ہینڈ اوور', 'हस्तान्तरण'],
    ['Landlord', 'المالك', 'मकान मालिक', 'مالک مکان', 'घरधनी'],
    ['Tenant', 'المستأجر', 'किरायेदार', 'کرایہ دار', 'भाडावाल'],
    ['Rent', 'الإيجار', 'किराया', 'کرایہ', 'भाडा'],
    ['Rented', 'مؤجَّر', 'किराये पर', 'کرائے پر', 'भाडामा'],
    ['Assets', 'الأصول', 'संपत्तियाँ', 'اثاثے', 'सम्पत्ति'],
    ['Other Assets', 'أصول أخرى', 'अन्य संपत्तियाँ', 'دیگر اثاثے', 'अन्य सम्पत्ति'],
    ['Asset Allocation', 'توزيع الأصول', 'संपत्ति आवंटन', 'اثاثوں کی تقسیم', 'सम्पत्ति बाँडफाँड'],
    ['Apps', 'التطبيقات', 'ऐप्स', 'ایپس', 'एपहरू'],
    ['Settings', 'الإعدادات', 'सेटिंग्स', 'ترتیبات', 'सेटिङ'],
    ['Goals', 'الأهداف', 'लक्ष्य', 'اہداف', 'लक्ष्यहरू'],
    ['Studio', 'الاستوديو', 'स्टूडियो', 'اسٹوڈیو', 'स्टुडियो'],
    ['Path', 'المسار', 'रास्ता', 'راستہ', 'बाटो'],
    ['Calendar', 'التقويم', 'कैलेंडर', 'کیلنڈر', 'पात्रो'],
    ['Money', 'المال', 'पैसा', 'پیسہ', 'पैसा'],
    ['Portfolio', 'المحفظة', 'पोर्टफोलियो', 'پورٹ فولیو', 'पोर्टफोलियो'],
    ['Future', 'المستقبل', 'भविष्य', 'مستقبل', 'भविष्य'],
    ['Routine', 'الروتين', 'दिनचर्या', 'معمول', 'दिनचर्या'],
    ['Journal', 'اليوميات', 'डायरी', 'ڈائری', 'डायरी'],
    ['Tutorial', 'الدروس', 'ट्यूटोरियल', 'رہنمائی', 'ट्युटोरियल'],
    ['Admin', 'الإدارة', 'एडमिन', 'ایڈمن', 'एडमिन'],
    ['More', 'المزيد', 'और', 'مزید', 'थप'],
    ['Report', 'التقرير', 'रिपोर्ट', 'رپورٹ', 'रिपोर्ट'],
    ['Worth', 'الثروة', 'संपत्ति', 'مالیت', 'सम्पत्ति'],
    ['I own', 'أملك', 'मेरे पास', 'میرے اثاثے', 'मेरो स्वामित्व'],
    ['I owe', 'عليّ', 'मेरा कर्ज़', 'میرے قرض', 'मेरो ऋण'],
    ['In vs out', 'الداخل والخارج', 'आय बनाम खर्च', 'آمدن بمقابلہ خرچ', 'आय र खर्च'],
    ['Rich Dad', 'الأب الغني', 'रिच डैड', 'رچ ڈیڈ', 'रिच ड्याड'],
    ['Today', 'اليوم', 'आज', 'آج', 'आज'],
    ['My goal', 'هدفي', 'मेरा लक्ष्य', 'میرا ہدف', 'मेरो लक्ष्य'],
    ["Today's journal", 'يوميات اليوم', 'आज की डायरी', 'آج کی ڈائری', 'आजको डायरी'],
    ['My win today', 'إنجازي اليوم', 'आज की मेरी जीत', 'آج کی میری جیت', 'आजको मेरो जित'],
    ["I'm grateful for", 'أنا ممتن لـ', 'मैं आभारी हूँ', 'میں شکر گزار ہوں', 'म आभारी छु'],
    ['What I learned / tomorrow I will', 'ما تعلمته / غدًا سأفعل', 'मैंने क्या सीखा / कल मैं करूँगा', 'میں نے کیا سیکھا / کل میں کروں گا', 'मैले के सिकें / भोलि म गर्नेछु'],
    ['Past entries', 'المدخلات السابقة', 'पिछली प्रविष्टियाँ', 'پچھلے اندراجات', 'पुराना प्रविष्टिहरू'],
    ["Log today's numbers", 'سجّل أرقام اليوم', 'आज के आँकड़े दर्ज करें', 'آج کے اعداد درج کریں', 'आजका अंकहरू लेख्नुहोस्'],
    ['Leads received', 'العملاء المحتملون', 'मिले लीड', 'موصول لیڈز', 'प्राप्त लिडहरू'],
    ['Conversations had', 'المحادثات', 'हुई बातचीत', 'ہونے والی گفتگو', 'भएका कुराकानी'],
    ['Meetings / proposals', 'الاجتماعات / العروض', 'मीटिंग / प्रस्ताव', 'میٹنگز / تجاویز', 'बैठक / प्रस्ताव'],
    ['Clients won', 'العملاء المكتسبون', 'जीते गए ग्राहक', 'حاصل کردہ کلائنٹس', 'जितेका ग्राहक'],
    ['Submit my end-of-day report', 'أرسل تقرير نهاية اليوم', 'दिन के अंत की रिपोर्ट भेजें', 'دن کے آخر کی رپورٹ بھیجیں', 'दिनको अन्तिम रिपोर्ट पठाउनुहोस्'],
    ['Commission meter', 'عدّاد العمولة', 'कमीशन मीटर', 'کمیشن میٹر', 'कमिसन मिटर'],
    ['My deals & commission', 'صفقاتي وعمولتي', 'मेरी डील और कमीशन', 'میری ڈیلز اور کمیشن', 'मेरा डिल र कमिसन'],
    ['My results', 'نتائجي', 'मेरे परिणाम', 'میرے نتائج', 'मेरो नतिजा'],
    ['My net worth', 'صافي ثروتي', 'मेरी कुल संपत्ति', 'میری کل مالیت', 'मेरो कुल सम्पत्ति'],
    ['My Net Worth', 'صافي ثروتي', 'मेरी कुल संपत्ति', 'میری کل مالیت', 'मेरो कुल सम्पत्ति'],
    ['What I own', 'ما أملكه', 'मेरी संपत्तियाँ', 'میرے اثاثے', 'मसँग के छ'],
    ['What I owe', 'ما عليّ من ديون', 'मेरे कर्ज़', 'میرے قرض', 'मेरो ऋण'],
    ['My money goals', 'أهدافي المالية', 'मेरे पैसे के लक्ष्य', 'میرے مالی اہداف', 'मेरो पैसाका लक्ष्य'],
    ['Moment of Truth', 'لحظة الحقيقة', 'सच का पल', 'سچ کا لمحہ', 'सत्यको क्षण'],
    ['Rich Dad check', 'اختبار الأب الغني', 'रिच डैड जाँच', 'رچ ڈیڈ جانچ', 'रिच ड्याड जाँच'],
    ['Projections', 'التوقعات', 'अनुमान', 'تخمینے', 'प्रक्षेपण'],
    ['My Future', 'مستقبلي', 'मेरा भविष्य', 'میرا مستقبل', 'मेरो भविष्य'],
    ['My number', 'رقمي', 'मेरा नंबर', 'میرا نمبر', 'मेरो नम्बर'],
    ['My retirement goal', 'هدف تقاعدي', 'मेरा रिटायरमेंट लक्ष्य', 'میرا ریٹائرمنٹ ہدف', 'मेरो अवकाश लक्ष्य'],
    ['My daily routine', 'روتيني اليومي', 'मेरी दैनिक दिनचर्या', 'میرا روزمرہ معمول', 'मेरो दैनिक दिनचर्या'],
    ['My savings goal', 'هدف ادخاري', 'मेरा बचत लक्ष्य', 'میرا بچت ہدف', 'मेरो बचत लक्ष्य'],
    ['My monthly budget', 'ميزانيتي الشهرية', 'मेरा मासिक बजट', 'میرا ماہانہ بجٹ', 'मेरो मासिक बजेट'],
    ['My money meter', 'عدّاد أموالي', 'मेरा मनी मीटर', 'میرا منی میٹر', 'मेरो पैसा मिटर'],
    ['Goal Meter', 'عدّاد الهدف', 'लक्ष्य मीटर', 'ہدف میٹر', 'लक्ष्य मिटर'],
    ['My goal flowchart', 'مخطط هدفي', 'मेरा लक्ष्य फ्लोचार्ट', 'میرا ہدف فلو چارٹ', 'मेरो लक्ष्य फ्लोचार्ट'],
    ['My whole picture', 'صورتي الكاملة', 'मेरी पूरी तस्वीर', 'میری پوری تصویر', 'मेरो पूरा तस्वीर'],
    ['Reels Studio', 'استوديو الريلز', 'रील्स स्टूडियो', 'ریلز اسٹوڈیو', 'रिल्स स्टुडियो'],
    ['My account', 'حسابي', 'मेरा खाता', 'میرا اکاؤنٹ', 'मेरो खाता'],
    ['Your reminders', 'تذكيراتك', 'आपके रिमाइंडर', 'آپ کی یاد دہانیاں', 'तपाईंका सम्झनाहरू'],
    ['Need help?', 'تحتاج مساعدة؟', 'मदद चाहिए?', 'مدد چاہیے؟', 'मद्दत चाहियो?'],
    ['WhatsApp Sam', 'واتساب سام', 'सैम को व्हाट्सऐप करें', 'سام کو واٹس ایپ کریں', 'स्यामलाई ह्वाट्सएप'],
    ['Save', 'حفظ', 'सेव करें', 'محفوظ کریں', 'सेभ गर्नुहोस्'],
    ['Save goal', 'حفظ الهدف', 'लक्ष्य सेव करें', 'ہدف محفوظ کریں', 'लक्ष्य सेभ गर्नुहोस्'],
    ['Save entry', 'حفظ', 'प्रविष्टि सेव करें', 'اندراج محفوظ کریں', 'प्रविष्टि सेभ गर्नुहोस्'],
    ['+ Add', '+ إضافة', '+ जोड़ें', '+ شامل کریں', '+ थप्नुहोस्'],
    ['Add', 'إضافة', 'जोड़ें', 'شامل کریں', 'थप्नुहोस्'],
    ['Submit', 'إرسال', 'भेजें', 'جمع کریں', 'पठाउनुहोस्'],
    ['Cancel', 'إلغاء', 'रद्द करें', 'منسوخ کریں', 'रद्द गर्नुहोस्'],
    ['Edit', 'تعديل', 'बदलें', 'ترمیم', 'सम्पादन'],
    ['Delete', 'حذف', 'हटाएँ', 'حذف کریں', 'हटाउनुहोस्'],
    ['Close', 'إغلاق', 'बंद करें', 'بند کریں', 'बन्द गर्नुहोस्'],
    ['Open', 'فتح', 'खोलें', 'کھولیں', 'खोल्नुहोस्'],
    ['Set it', 'حدّده', 'तय करें', 'طے کریں', 'तय गर्नुहोस्'],
    ['Check', 'تحقق', 'जाँचें', 'جانچیں', 'जाँच गर्नुहोस्'],
    ['Learn', 'تعلّم', 'सीखें', 'سیکھیں', 'सिक्नुहोस्'],
    ['Write', 'اكتب', 'लिखें', 'لکھیں', 'लेख्नुहोस्'],
    ['Plan', 'خطّط', 'योजना बनाएँ', 'منصوبہ بنائیں', 'योजना बनाउनुहोस्'],
    ['Take the test', 'خذ الاختبار', 'टेस्ट दें', 'ٹیسٹ دیں', 'परीक्षा दिनुहोस्'],
    ['Take it', 'ابدأ', 'शुरू करें', 'شروع کریں', 'सुरु गर्नुहोस्'],
    ['See data', 'اعرض البيانات', 'डेटा देखें', 'ڈیٹا دیکھیں', 'डाटा हेर्नुहोस्'],
    ['Open Money', 'افتح المال', 'पैसा खोलें', 'پیسہ کھولیں', 'पैसा खोल्नुहोस्'],
    ['Send to Sam', 'أرسل إلى سام', 'सैम को भेजें', 'سام کو بھیجیں', 'स्यामलाई पठाउनुहोस्'],
    ['SamAI, read it to me', 'سام إيه آي، اقرأها لي', 'SamAI, मुझे पढ़कर सुनाओ', 'SamAI، مجھے پڑھ کر سنائیں', 'SamAI, मलाई पढेर सुनाऊ'],
    ['Open my day', 'افتح يومي', 'मेरा दिन खोलें', 'میرا دن کھولیں', 'मेरो दिन खोल्नुहोस्'],
    ['Briefing times', 'أوقات الإحاطة', 'ब्रीफ़िंग का समय', 'بریفنگ کے اوقات', 'ब्रिफिङ समय'],
    ['Morning briefing', 'إحاطة الصباح', 'सुबह की ब्रीफ़िंग', 'صبح کی بریفنگ', 'बिहानको ब्रिफिङ'],
    ['Midday check-in', 'مراجعة الظهيرة', 'दोपहर की जाँच', 'دوپہر کی جانچ', 'मध्याह्न जाँच'],
    ['Evening wrap-up', 'ختام المساء', 'शाम का सार', 'شام کا خلاصہ', 'साँझको सारांश'],
    ['Log out', 'تسجيل الخروج', 'लॉग आउट', 'لاگ آؤٹ', 'लग आउट'],
    ['Language', 'اللغة', 'भाषा', 'زبان', 'भाषा'],
    ['🔄 ReTest: see where you stand now', '🔄 أعد الاختبار: اعرف أين تقف الآن', '🔄 फिर से टेस्ट: देखें अभी आप कहाँ हैं', '🔄 دوبارہ ٹیسٹ: دیکھیں آپ ابھی کہاں ہیں', '🔄 फेरि टेस्ट: अहिले तपाईं कहाँ हुनुहुन्छ हेर्नुहोस्'],
    ['You are here', 'أنت هنا', 'आप यहाँ हैं', 'آپ یہاں ہیں', 'तपाईं यहाँ हुनुहुन्छ'],
    ['Builder', 'البنّاء', 'निर्माता', 'معمار', 'निर्माता'],
    ['Dreamer', 'الحالم', 'सपने देखने वाला', 'خواب دیکھنے والا', 'सपना देख्ने'],
    ['Decider', 'صاحب القرار', 'निर्णायक', 'فیصلہ ساز', 'निर्णायक'],
    ['Saver', 'المدّخر', 'बचतकर्ता', 'بچت کرنے والا', 'बचतकर्ता'],
    ['Owner', 'المالك', 'मालिक', 'مالک', 'मालिक'],
    ['Multiplier', 'المضاعِف', 'गुणक', 'بڑھانے والا', 'गुणक'],
    ['Free Earner', 'الكاسب الحر', 'मुक्त कमाने वाला', 'آزاد کمانے والا', 'स्वतन्त्र कमाउने'],
    ['Legacy', 'الإرث', 'विरासत', 'ورثہ', 'विरासत'],
    ['YOU', 'أنت', 'आप', 'آپ', 'तपाईं']
  ];
  var IX = { ar: 1, hi: 2, ur: 3, ne: 4 }[L];
  var ON = L !== 'en';   // any language other than English: dictionary where we have it, live translation for the rest
  if (L !== 'en' && !(window.PL_DICT && window.PL_DICT[L])) { try { document.write('<script src="lang/' + L + '.js?v=46"><\/script>') } catch (e) {} }
  var UNAME = ''; try { UNAME = ((JSON.parse(localStorage.getItem('pl_s') || '{}').name || '') + '').trim().split(/\s+/)[0] } catch (e) {}
  var LEAD = /^[\s\u2022\u00b7\u25b6\u2713\u2716\u2795\u231a\ufe0f\u200d\p{Extended_Pictographic}]+/u, TAIL = /[\s\ufe0f\u200d\p{Extended_Pictographic}]+$/u;
  function DXL() { return (window.PL_DICT && window.PL_DICT[L]) || {} }
  function fill(t, nums) { return t.replace(/\{(\d+)\}/g, function (_, i) { return nums[+i] != null ? nums[+i] : '' }).replace(/\{u\}/g, UNAME) }
  function look(core, depth) {
    var DX = DXL(); if (!core) return null;
    if (DX[core] != null) return DX[core];
    if (D[core.toLowerCase()]) return D[core.toLowerCase()];
    var nums = [], k = 0, key = core.replace(/\d[\d,]*(?:\.\d+)?/g, function (m) { nums.push(m); return '{' + (k++) + '}' });
    if (DX[key] != null) return fill(DX[key], nums);
    if (UNAME && key.indexOf(UNAME) >= 0) { var k2 = key.split(UNAME).join('{u}'); if (DX[k2] != null) return fill(DX[k2], nums) }
    if (UNAME && UNAME !== 'Sam' && key.indexOf(UNAME) >= 0) { var k3 = key.split(UNAME).join('Sam'); if (DX[k3] != null) return fill(DX[k3], nums) }
    var tl = core.match(TAIL); if (tl) { var r0 = look(core.slice(0, -tl[0].length), depth); if (r0 != null) return r0 + tl[0] }
    if ((depth || 0) < 3) {
      var parts = core.split(/(\s+\u2022\s+|\s\u00b7\s|:\s+|\s+\(|\)\s*$|\s\u2192\s|\s=\s?)/), any = false, out = parts.map(function (x, i) {
        if (i % 2 === 1 || !x.trim()) return x; var lead = (x.match(LEAD) || [''])[0], c = x.slice(lead.length).trim(), t = look(c, (depth || 0) + 1);
        if (t != null) { any = true; return lead + x.slice(lead.length).replace(c, t) } return x });
      if (any && parts.length > 1) return out.join('');
    }
    return null;
  }
  function translate(v) { var lead = (v.match(LEAD) || [''])[0], rest = v.slice(lead.length), m = rest.match(/^([\s\S]*?)(\s*)$/), core = m[1].trim(); if (!core || !/\p{L}/u.test(core)) return null; var t = look(core.replace(/\u2019/g, '\u2019'), 0); if (t == null) t = look(core.replace(/\u2019/g, "'"), 0); return t == null ? null : lead + t + m[2] }
  var D = {};
  if (IX) ROWS.forEach(function (r) { D[r[0].toLowerCase()] = r[IX] });

  function trText(n) {
    var v = n.nodeValue; if (!v || !v.trim()) return;
    var p = n.parentNode; if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA') return;
    var t = translate(v); if (t == null || t === v) return;
    var s = document.createElement('span'); s.className = 'notranslate'; s.setAttribute('translate', 'no'); s.setAttribute('data-i18n', v.trim());
    s.textContent = t; p.replaceChild(s, n);
  }
  function walk(root) {
    if (!ON || !root) return;
    if (root.nodeType === 3) { if (DONE.has(root)) return; if (!(root.parentNode && root.parentNode.getAttribute && root.parentNode.getAttribute('data-i18n') !== null)) { var par = root.parentNode; trText(root); if (root.isConnected) liveText(root) } return }
    if (root.nodeType !== 1 || root.getAttribute('data-i18n') !== null || /^(SCRIPT|STYLE|TEXTAREA|svg)$/i.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), a = [], x;
    while ((x = w.nextNode())) { var pe = x.parentNode; if (pe && !(pe.closest && pe.closest('[data-i18n],script,style,textarea,svg'))) a.push(x) }
    a.forEach(trText);
    var w2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), b2 = [], y;
    while ((y = w2.nextNode())) b2.push(y);
    b2.forEach(liveText);
    if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('[placeholder],[title],[aria-label]'), liveAttr);
    [].forEach.call(root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title]') : [], function (e) {
      ['placeholder', 'aria-label', 'title'].forEach(function (k) { var v = e.getAttribute(k), t = v && translate(v); if (t && t !== v) { e.setAttribute(k, t); e.setAttribute('data-tr-' + k, t) } });
    });
  }

  // Live translation for everything the dictionary doesn't cover (descriptions, tasks, tips, your own text).
  // Results are kept on this phone, so each sentence is fetched once.
  var CK = 'pl_tr2_' + L, CACHE = {};   // v2: translations made before the real-estate wording fix are fetched again
  try { localStorage.removeItem('pl_tr_' + L) } catch (e) {}
  try { CACHE = JSON.parse(localStorage.getItem(CK) || '{}') } catch (e) {}
  var DONE = new WeakSet(), WANT = {}, wantN = 0, timer = 0, saveT = 0;
  function persist() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(CK, JSON.stringify(CACHE)) } catch (e) { CACHE = {}; } }, 800) }
  function cookie(v) {
    var host = location.hostname, base = host.split('.').slice(-2).join('.');
    [';path=/', ';path=/;domain=' + host, ';path=/;domain=.' + base].forEach(function (d) { document.cookie = 'googtrans=' + d + ';expires=Thu, 01 Jan 1970 00:00:00 GMT' });
  }
  function worth(t) { return t && /\p{L}{2}/u.test(t) && t.length < 600 && !/^(SamAI|AED|EOI|EOIs|BRN|DLD|SamSurya|Sam Surya Tamang|@\S+)$/i.test(t) }
  function applyNode(n, src) {
    var tr = CACHE[src]; if (!tr || !n.isConnected) return false;
    var v = n.nodeValue, m = v.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (m[2] !== src) return false;
    DONE.add(n); n.nodeValue = m[1] + tr + m[3]; n.__trv = n.nodeValue; return true;
  }
  function liveText(n) {
    if (DONE.has(n)) return;
    var p = n.parentNode; if (!p || !p.closest || p.closest('[data-i18n],.notranslate,[translate=no],script,style,textarea,svg,code')) return;
    var src = n.nodeValue.trim(); if (!worth(src)) return;
    if (CACHE[src]) { applyNode(n, src); return }
    (WANT[src] = WANT[src] || []).push(n); wantN++; schedule();
  }
  function liveAttr(e) {
    ['placeholder', 'title', 'aria-label'].forEach(function (k) {
      var v = e.getAttribute(k); if (!v || e.getAttribute('data-tr-' + k) === v) return; var src = v.trim(); if (!worth(src)) return;
      if (CACHE[src]) { e.setAttribute(k, CACHE[src]); e.setAttribute('data-tr-' + k, CACHE[src]); return }
      (WANT[src] = WANT[src] || []).push({ el: e, k: k }); wantN++; schedule();
    });
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(flush, 180) }
  function get(url) { return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json() }) }
  function fetchBatch(list) {
    // give the translator the real-estate meaning: "Properties" → real estate, "Plot" → land plot (Sam, 13 Dec 2026)
    var ctx = function (x) { return x.replace(/\bMy Properties\b/g, 'My real estate properties').replace(/\bProperties\b/g, 'Real estate properties').replace(/\bproperties\b/g, 'real estate properties').replace(/\bProperty\b/g, 'Real estate property').replace(/\bproperty\b/g, 'real estate property')
      .replace(/\bPlots\b/g, 'Land plots').replace(/\bPlot\b/g, 'Land plot').replace(/\bplots?\b/g, function (m) { return 'land ' + m }).replace(/\b[Oo]ff-plan\b/g, function (m) { return m + ' (under construction)' }).replace(/\b[Hh]andover\b/g, function (m) { return 'property ' + m.toLowerCase() }) };
    var q = list.map(function (x) { return ctx(x.replace(/\n/g, ' ')) }).join('\n');
    var u1 = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + L + '&dt=t&q=' + encodeURIComponent(q);
    return get(u1).then(function (d) { return (d[0] || []).map(function (x) { return x[0] || '' }).join('').split('\n') })
      .catch(function () {
        var u2 = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=' + L + '&q=' + encodeURIComponent(q);
        return get(u2).then(function (d) { var t = Array.isArray(d) ? (Array.isArray(d[0]) ? d[0][0] : d[0]) : (d.sentences || []).map(function (x) { return x.trans || '' }).join(''); return String(t || '').split('\n') });
      });
  }
  function flush() {
    var keys = Object.keys(WANT); if (!keys.length) return;
    var batches = [], cur = [], len = 0;
    keys.forEach(function (k) { var l = encodeURIComponent(k).length + 3; if (cur.length && (len + l > 1700 || cur.length >= 40)) { batches.push(cur); cur = []; len = 0 } cur.push(k); len += l });
    if (cur.length) batches.push(cur);
    var want = WANT; WANT = {}; wantN = 0;
    batches.forEach(function (b, bi) {
      setTimeout(function () {
        fetchBatch(b).then(function (out) {
          if (out.length !== b.length) { // split went wrong: translate one by one
            b.forEach(function (k) { fetchBatch([k]).then(function (o) { done1(k, o.join(' ')) }).catch(function () {}) }); return;
          }
          b.forEach(function (k, i) { done1(k, out[i]) });
        }).catch(function () {});
      }, bi * 120);
    });
    function done1(k, t) {
      t = (t || '').trim(); if (!t) return; CACHE[k] = t; persist();
      (want[k] || []).forEach(function (x) { if (x.nodeType === 3) applyNode(x, k); else if (x.el && x.el.getAttribute(x.k) && x.el.getAttribute(x.k).trim() === k) { x.el.setAttribute(x.k, t); x.el.setAttribute('data-tr-' + x.k, t) } });
    }
  }

  if (L === 'en') cookie(null); else cookie('/en/' + L);
  document.documentElement.lang = L;
  if (RTL[L]) document.documentElement.setAttribute('dir', 'rtl');

  function start() {
    if (!ON) return;
    var st = document.createElement('style');
    st.textContent = 'span[data-i18n]{font-size:inherit!important;line-height:inherit!important}.tabs button{overflow:hidden;word-break:break-word;line-height:1.15;padding-left:2px!important;padding-right:2px!important;text-align:center}' +
      '[dir=rtl] .tabs,[dir=rtl] .secbar,[dir=rtl] .pt-tabs{direction:rtl}[dir=rtl] input[type=number],[dir=rtl] .mono{direction:ltr;text-align:right}';
    document.head.appendChild(st);
    document.body.classList.add('i18n-' + L);
    walk(document.body);
    var q = [], busy = false;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === 'childList') [].forEach.call(m.addedNodes, function (n) { q.push(n) }); else if (m.type === 'characterData' && m.target.__trv !== m.target.nodeValue) { DONE.delete(m.target); q.push(m.target) } });
      if (!busy) { busy = true; (window.queueMicrotask || setTimeout)(function () { var a = q; q = []; busy = false; a.forEach(function (n) { if (n.isConnected) walk(n) }) }) }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.PLLANG = {
    list: LANGS, get: function () { return L }, rtl: function () { return !!RTL[L] },
    speech: function () { return (LANGS.filter(function (x) { return x[0] === L })[0] || LANGS[0])[3] },
    t: function (s) { return D[String(s).toLowerCase()] || s },
    set: function (l) { try { localStorage.setItem('pl_lang', l); localStorage.setItem('pl_lang_chg', String(Date.now())) } catch (e) {} cookie(l === 'en' ? null : '/en/' + l); location.reload() },
    adopt: function (l) { try { localStorage.setItem('pl_lang', l) } catch (e) {} cookie(l === 'en' ? null : '/en/' + l); location.reload() },
    picker: function () {
      var o = document.createElement('div'); o.className = 'notranslate'; o.setAttribute('translate', 'no');
      o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(3,8,20,.8);display:flex;align-items:center;justify-content:center;padding:16px';
      o.innerHTML = '<div class="card" style="max-width:360px;width:100%;margin:0"><div class="h2">🌐 Language · اللغة · भाषा</div><p class="sub">Choose the language for the whole Planner.</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:52vh;overflow:auto;margin-top:8px">' + LANGS.map(function (x) { return '<button class="btn ' + (x[0] === L ? '' : 'ghost ') + 'sm" data-l="' + x[0] + '" style="justify-content:space-between;display:flex;width:100%"><span>' + x[1] + '</span><span>' + (x[0] === L ? '✓' : '') + '</span></button>' }).join('') + '</div>' +
        '<p class="sub" style="font-size:12px;margin-top:10px">Menus and headings are translated by us; the rest is translated automatically (needs internet the first time) and may not be perfect.</p><button class="btn ghost full" data-x style="margin-top:6px">Close</button></div>';
      document.body.appendChild(o);
      o.onclick = function (e) { var b = e.target.closest('[data-l],[data-x]'); if (e.target === o || (b && b.hasAttribute('data-x'))) { o.remove(); return } if (b) { var l = b.getAttribute('data-l'); if (l === L) o.remove(); else PLLANG.set(l) } };
    }
  };
})();

/* Wealth Path Planner: my currency (Sam, 9 Dec 2026). Members pick the currency they earn and spend in;
   every "AED" the Planner shows becomes their currency. Amounts are kept as typed (no conversion), unless they
   choose to convert their saved numbers once at today's rate. */
(function () {
  var CURS = [['AED', 'UAE dirham'], ['SAR', 'Saudi riyal'], ['QAR', 'Qatari riyal'], ['KWD', 'Kuwaiti dinar'], ['BHD', 'Bahraini dinar'], ['OMR', 'Omani rial'],
    ['USD', 'US dollar'], ['EUR', 'Euro'], ['GBP', 'British pound'], ['INR', 'Indian rupee'], ['NPR', 'Nepali rupee'], ['PKR', 'Pakistani rupee'], ['BDT', 'Bangladeshi taka'],
    ['LKR', 'Sri Lankan rupee'], ['PHP', 'Philippine peso'], ['IDR', 'Indonesian rupiah'], ['MYR', 'Malaysian ringgit'], ['THB', 'Thai baht'], ['VND', 'Vietnamese dong'],
    ['CNY', 'Chinese yuan'], ['JPY', 'Japanese yen'], ['KRW', 'Korean won'], ['SGD', 'Singapore dollar'], ['HKD', 'Hong Kong dollar'], ['AUD', 'Australian dollar'],
    ['CAD', 'Canadian dollar'], ['CHF', 'Swiss franc'], ['RUB', 'Russian ruble'], ['TRY', 'Turkish lira'], ['EGP', 'Egyptian pound'], ['JOD', 'Jordanian dinar'],
    ['LBP', 'Lebanese pound'], ['NGN', 'Nigerian naira'], ['KES', 'Kenyan shilling'], ['ZAR', 'South African rand'], ['ETB', 'Ethiopian birr'], ['BRL', 'Brazilian real'], ['MXN', 'Mexican peso']];
  // Main currency + screen currency (Sam, 9 Dec 2026): every amount is SAVED in the member's main currency (C, fixed, chosen by
  // them) and never rewritten. Choosing another currency (V) only changes what the screen shows: each "AED 1,234" (or "<main> 1,234")
  // drawn by the app is shown converted at today's rate. Typing still happens in the main currency.
  var C = 'AED', V = ''; try { C = localStorage.getItem('pl_cur') || 'AED'; V = localStorage.getItem('pl_view') || '' } catch (e) {}
  if (!V) V = C;
  var WJ = '⁠', RATE = 0, RT = null;   // WJ (invisible) marks an amount already converted, so it is never converted twice
  try { RT = JSON.parse(localStorage.getItem('pl_rates') || 'null') } catch (e) {}
  var setRate = function () { var R = RT && RT.R; RATE = V === C ? 1 : (R && R[V] && R[C] ? R[V] / R[C] : 0) }; setRate();
  var codes = C === 'AED' ? 'AED' : 'AED|' + C;
  var RXL = new RegExp('\\b(' + codes + ')\\b(?!' + WJ + ')', 'g');
  var RXN = new RegExp('\\b(?:' + codes + ')\\b(?!' + WJ + ')(\\s?[-−]?)([\\d][\\d,]*(?:\\.\\d+)?)(\\s?(?:[KMB]\\b|bn\\b|mn\\b|million\\b|billion\\b))?', 'g');
  var MUL = { k: 1e3, m: 1e6, b: 1e9, bn: 1e9, mn: 1e6, million: 1e6, billion: 1e9 };
  function num(n, d) { return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) }
  function conv(t) {
    var out = t.replace(RXN, function (all, sp, n, suf) {
      if (!RATE) return V === C ? C + sp + n + (suf || '') : all;
      var v = +n.replace(/,/g, ''), dec = (n.split('.')[1] || '').length, u = suf ? suf.trim() : '';
      if (V === C) return C + sp + n + (suf || '');
      v = v * (u ? MUL[u.toLowerCase()] : 1) * RATE;
      var s;
      if (u) { var a = Math.abs(v), k = a >= 1e9 ? ['B', 1e9] : a >= 1e6 ? ['M', 1e6] : a >= 1e3 ? ['K', 1e3] : ['', 1]; var x = v / k[1]; s = num(x, x >= 100 || k[1] === 1 ? 0 : 1).replace(/\.0$/, '') + (suf.charAt(0) === ' ' ? ' ' : '') + k[0] }
      else s = num(v, Math.min(dec, 2));
      return V + WJ + sp + s;
    });
    return out.replace(RXL, function () { return RATE && V !== C ? C : C });   // a bare currency label (e.g. "Rent (AED)") is for typing: main currency
  }
  function fix(n) {
    if ((C === 'AED' && V === 'AED') || !n) return;
    if (n.nodeType === 3) { var p = n.parentNode; if (!p || (p.closest && p.closest('[data-aed],script,style,textarea'))) return; var t = n.nodeValue; if (!/[A-Z]{3}/.test(t)) return; var o = conv(t); if (o !== t) n.nodeValue = o; return }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.nodeName) || (n.closest && n.closest('[data-aed]'))) return;
    var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, null), x, a = []; while ((x = w.nextNode())) a.push(x); a.forEach(fix);
    [].forEach.call(n.querySelectorAll ? n.querySelectorAll('[placeholder],[aria-label]') : [], function (e) { ['placeholder', 'aria-label'].forEach(function (k) { var v = e.getAttribute(k); if (v && RXL.test(v)) { RXL.lastIndex = 0; e.setAttribute(k, v.replace(RXL, C)) } RXL.lastIndex = 0 }) });
  }
  function pill() {
    if (V === C || document.getElementById('vwpill')) return;
    var b = document.createElement('button'); b.id = 'vwpill'; b.setAttribute('data-aed', '1'); b.className = 'notranslate';
    b.style.cssText = 'position:fixed;right:10px;top:' + (innerWidth < 1000 ? 'calc(env(safe-area-inset-top) + 72px)' : '62px') + ';max-width:70vw;z-index:61;background:#0f2a4f;color:#ffd23f;border:1px solid #ffd23f55;border-radius:999px;padding:5px 10px;font-size:11px;box-shadow:0 4px 14px rgba(0,0,0,.4)';
    b.textContent = '👁 ' + V + (RATE ? '' : ' (loading rate…)') + ' · tap for ' + C;
    b.onclick = function () { if (window.PLCUR && PLCUR.onView) PLCUR.onView(C); else { try { localStorage.setItem('pl_view', C) } catch (e) {} location.reload() } };
    document.body.appendChild(b);
  }
  function start() {
    if (C === 'AED' && V === 'AED') return; fix(document.body); pill();
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'childList') [].forEach.call(m.addedNodes, fix); else fix(m.target) }) }).observe(document.body, { childList: true, subtree: true, characterData: true });
    if (V !== C && (!RT || RT.d !== new Date().toISOString().slice(0, 10) || !RATE))
      fetch('https://open.er-api.com/v6/latest/USD').then(function (r) { return r.json() }).then(function (j) { if (!j || !j.rates) return; var had = RATE; RT = { d: new Date().toISOString().slice(0, 10), R: j.rates }; try { localStorage.setItem('pl_rates', JSON.stringify(RT)) } catch (e) {} setRate(); if (!had && RATE) location.reload() }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PLCUR = {
    list: CURS, get: function () { return C }, view: function () { return V }, rate: function () { return RATE },
    // for amounts the app prints WITHOUT a currency code next to them (tiles like "42K"): cv() turns a saved amount into the screen
    // currency, lab() is the code to print with it (marked so the text layer does not convert it a second time)
    cv: function (n) { n = +n || 0; return V !== C && RATE ? n * RATE : n }, lab: function () { return V !== C && RATE ? V + WJ : C },
    onView: null,
    // opts: { main, view, setView(c), setMain(c) }
    picker: function (opts) {
      opts = opts || {}; var main = opts.main || C, view = opts.view || V, mode = 'v';
      var o = document.createElement('div'); o.setAttribute('data-aed', '1');
      o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(3,8,20,.8);display:flex;align-items:center;justify-content:center;padding:16px';
      o.innerHTML = '<div class="card" style="max-width:400px;width:100%;margin:0"><div class="h2">💱 Currency</div>' +
        '<p class="sub">🏠 Main currency: <b style="color:#ffd23f">' + main + '</b>. Your amounts are saved in it and never change.</p>' +
        '<div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-m="v" style="flex:1">👁 Show in…</button><button class="btn ghost sm" data-m="h" style="flex:1">🏠 Main currency…</button></div>' +
        '<p class="sub" id="cuh" style="font-size:12px;margin-top:6px"></p>' +
        '<input class="in" id="cuq" placeholder="Search, e.g. INR or rupee" style="margin-top:4px"><div id="cul" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:44vh;overflow:auto;margin-top:8px"></div>' +
        '<button class="btn ghost full" data-x style="margin-top:8px">Close</button></div>';
      document.body.appendChild(o);
      var hint = function () { o.querySelector('#cuh').innerHTML = mode === 'v' ? 'Only the screen changes, at today\'s rate. Your saved numbers stay in <b>' + main + '</b>. Showing now: <b>' + view + '</b>.' : 'Pick the currency you type your amounts in. Your numbers are <b>not</b> converted; only the label changes. Use this if your amounts are really in another currency.';
        [].forEach.call(o.querySelectorAll('[data-m]'), function (b) { b.className = 'btn ' + (b.getAttribute('data-m') === mode ? '' : 'ghost ') + 'sm' }) };
      var draw = function (q) { q = (q || '').toLowerCase(); var cur = mode === 'v' ? view : main; o.querySelector('#cul').innerHTML = CURS.filter(function (c) { return !q || (c[0] + ' ' + c[1]).toLowerCase().indexOf(q) >= 0 }).map(function (c) {
        return '<button class="btn ' + (c[0] === cur ? '' : 'ghost ') + 'sm" data-c="' + c[0] + '" style="width:100%;display:flex;justify-content:space-between"><b>' + c[0] + (c[0] === main && mode === 'v' ? ' 🏠' : '') + '</b><small style="opacity:.75;font-size:10.5px;text-align:right">' + c[1] + '</small></button>' }).join('') };
      hint(); draw(); o.querySelector('#cuq').oninput = function () { draw(this.value) };
      o.onclick = function (e) {
        var m = e.target.closest('[data-m]'); if (m) { mode = m.getAttribute('data-m'); hint(); draw(o.querySelector('#cuq').value); return }
        var b = e.target.closest('[data-c],[data-x]'); if (e.target === o || (b && b.hasAttribute('data-x'))) { o.remove(); return }
        if (!b) return; var c = b.getAttribute('data-c');
        if (mode === 'v') { if (c === view) { o.remove(); return } b.textContent = '…'; if (opts.setView) opts.setView(c); return }
        if (c === main) { o.remove(); return }
        if (!confirm('Make ' + c + ' your main currency?\n\nYour numbers will NOT be converted. Only the label changes from ' + main + ' to ' + c + '. Do this only if the amounts you typed are really in ' + c + '.')) return;
        b.textContent = '…'; if (opts.setMain) opts.setMain(c);
      };
    }
  };
})();
