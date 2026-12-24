/* =========================================================================
       1. CLOUDFLARE WORKERS API CONFIGURATION, LOGO & AUDIO SOURCE
       ========================================================================= */
    const API_CONFIG = {
      BASE_URL: "https://alfares.morhaf-ali-5r.workers.dev",
      ENDPOINTS: {
        all: "/api/all",
        products: "/api/products",
        news: "/api/news",
        reviews: "/api/reviews",
        shipping: "/api/shipping",
        settings: "/api/settings"
      }
    };

    // Put your official AL FARES logo PNG/SVG URL here to replace the minimalist AF monogram automatically:
    const BRAND_LOGO_URL = "";

    // Track display title shown on the floating Liquid Glass audio button
    const TRACK_TITLE = "Night Window";

    // Optional custom MP3 path for GitHub Pages (e.g. "./my-jazz.mp3").
    // Leave empty to play the built-in 58-second seamless-loop "Gallery Jazz" studio MP3 embedded below.
    const AUDIO_URL = "";
    const DEFAULT_AUDIO_PATH = "./assets/night-window.mp3";

    // إعدادات التواصل المباشر (عدّل اسم مستخدم إنستغرام أو رقم واتساب بسهولة من هنا)
    const WHATSAPP_NUMBER = "963984869135";
    const INSTAGRAM_USERNAME = "al.fares_company";
    const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_USERNAME}`;

    // Curated Horology History & Care Trivia (Gali Font — changes every 10 seconds)
    const HOROLOGY_TRIVIA = [
      "أول ساعة معصم في التاريخ صُنعت عام 1810 خصيصاً لملكة نابولي، لتبدأ بعدها رحلة الأناقة المحمولة على المعصم.",
      "تضم الساعة الميكانيكية الفاخرة أكثر من 130 قطعة معدنية دقيقة تتناغم معاً بأجزاء من المليمتر دون الحاجة لبطارية.",
      "الزجاج الياقوتي (Sapphire Crystal) يحتل المرتبة التاسعة على مقياس موهس للصلابة، ولا يخدشه تقريباً سوى الألماس.",
      "نصيحة للعناية: رش عطرك دائماً قبل ارتداء ساعتك بدقيقتين للحفاظ على بريق الطلاء الذهبي ومرونة السوار الجلدي.",
      "عقارب الساعة في الصور الترويجية تُضبط عادةً على 10:10 لأنها تشكّل إطاراً متوازناً يبرز جمال الميناء والاسم.",
      "اختيار مقاس الساعة المثالي يعتمد على محيط معصمك: مقاسات 38 إلى 41 ملم تمنح حضوراً كلاسيكياً متزناً يناسب معظم الأذواق."
    ];

    /* =========================================================================
       2. DEFAULT EMBEDDED DATA (100% OFFLINE-READY FALLBACK)
       ========================================================================= */
    const DEFAULT_DATA = {
      settings: {
        brandNameAr: "شركة الفارس",
        brandNameArStylized: "شركـــة الفـــارس",
        brandNameEn: "AL FARES",
        heroPillText: "ساعات مختارة بعناية — سوريا",
        heroTagline: "فخامـــة الوقـــت... بأفضل قيمـــة مقابل السعـــر",
        heroDesc: "تشكيلة منتقاة تجمع بين نقاء التصميم ودقة التفاصيل، مع تغليف هدايا راقٍ وشحن موثوق يصل إلى جميع المحافظات السورية.",
        trustPrepText: "يخضع كل طلب لفحص دقيق للماكينة، الزجاج، والسوار قبل التغليف، ثم يُجهز داخل علبة فاخرة مبطنة ومؤمّنة بالكامل لتصل ساعتك بحالة العرض المثالية سواء للاستخدام الشخصي أو كهدية راقية.",
        trustWhyText: "نلتزم بالشفافية الكاملة في عرض المواصفات والصور الواقعية، ونحرص على تقديم أعلى مستوى خامة مقابل السعر مع متابعة مباشرة منذ لحظة الطلب وحتى استلامك من أقرب فرع شحن.",
        footerTagline: "فخامة الوقت... بأفضل قيمة مقابل السعر — شحن موثوق لجميع المحافظات السورية.",
        instagramHandle: "@al.fares_company",
        instagramUrl: INSTAGRAM_URL,
        whatsappNumber: WHATSAPP_NUMBER,
        logoUrl: BRAND_LOGO_URL,
        audioUrl: AUDIO_URL,
        trackTitle: TRACK_TITLE,
        categories: ["كلاسيك", "فاخر", "رياضي"],
        showOffersFilter: true,
        trivia: HOROLOGY_TRIVIA
      },

      products: [
        {
          id: "af-royal-chrono",
          ref: "AF-901",
          name: "رويال كرونوجراف",
          nameEn: "ROYAL CHRONOGRAPH",
          category: "فاخر",
          price: "$149",
          oldPrice: "$185",
          isOffer: true,
          offerBadge: "خصم 19%",
          image: "./assets/fallback/af-royal-chrono.webp",
          description: "تحفة كرونوجراف بميناء عنابي عميق متدرج وعقارب ذهبية مصقولة، تمنح معصمك حضوراً ملكياً متوازناً في المناسبات والاجتماعات الرفيعة.",
          specs: {
            "المقاس": "41 ملم",
            "الماكينة": "كرونوجراف ياباني عالي الدقة",
            "الزجاج": "ياقوتي مقاوم للخدش (Sapphire)",
            "السوار": "جلد طبيعي فاخر بلون الماهوغني",
            "مقاومة الماء": "5 ATM (50 متر)"
          }
        },
        {
          id: "af-imperial-skeleton",
          ref: "AF-908",
          name: "إمبيريال سكيليتون",
          nameEn: "IMPERIAL SKELETON",
          category: "فاخر",
          price: "$220",
          image: "./assets/fallback/af-imperial-skeleton.webp",
          description: "ساعة أوتوماتيك هيكلية تكشف عن تروس الحركة الذهبية بدقة متناهية، مع سوار ستانلس ستيل مطلي بلونين يجمع الفخامة والقوة.",
          specs: {
            "المقاس": "42 ملم",
            "الماكينة": "أوتوماتيك ميكانيكي مفتوح (Skeleton)",
            "الزجاج": "كريستال مقاوم للخدش أمامي وخلفي",
            "السوار": "ستانلس ستيل 316L ذهبي وفضي",
            "مقاومة الماء": "5 ATM (50 متر)"
          }
        },
        {
          id: "af-heritage-classic",
          ref: "AF-402",
          name: "هيريتيج كلاسيك",
          nameEn: "HERITAGE CLASSIC",
          category: "كلاسيك",
          price: "$135",
          image: "./assets/fallback/af-heritage-classic.webp",
          description: "تصميم كلاسيكي فائق النحافة بميناء شامبانيا دافئ ومؤشرات ذهبية رشيقة، الخيار الأمثل للبدلات الرسمية والأناقة الهادئة.",
          specs: {
            "المقاس": "39 ملم (سماكة 7.2 ملم)",
            "الماكينة": "كوارتز سويسري فائق النحافة",
            "الزجاج": "مقوى بطبقة مضادة للانعكاس",
            "السوار": "جلد بنقشة تمساح بلون إسبريسو",
            "مقاومة الماء": "3 ATM (مقاومة لرذاذ الماء)"
          }
        },
        {
          id: "af-monaco-slim",
          ref: "AF-415",
          name: "موناكو سليم",
          nameEn: "MONACO SLIM",
          category: "كلاسيك",
          price: "$145",
          image: "./assets/fallback/af-monaco-slim.webp",
          description: "بساطة فاخرة بميناء أسود مطفي وتفاصيل ذهبية ناعمة مع سوار ميلانيز شبكي قابل للتعديل بسهولة لراحة تدوم طوال اليوم.",
          specs: {
            "المقاس": "40 ملم",
            "الماكينة": "كوارتز ياباني صامت",
            "الزجاج": "معدني مقوى عالي الصفاء",
            "السوار": "شبكي ميلانيز ذهبي مقاوم للصدأ",
            "مقاومة الماء": "3 ATM (30 متر)"
          }
        },
        {
          id: "af-apex-diver",
          ref: "AF-704",
          name: "أپيكس دايفر",
          nameEn: "APEX DIVER",
          category: "رياضي",
          price: "$195",
          image: "./assets/fallback/af-apex-diver.webp",
          description: "ساعة غوص رياضية فاخرة بإطار سيراميك عنابي دوار ومؤشرات مضيئة في الظلام، مصممة لتحمل الإيقاع اليومي بأناقة لافتة.",
          specs: {
            "المقاس": "42 ملم",
            "الماكينة": "أوتوماتيك مع تعبئة يدوية",
            "الإطار": "سيراميك عنابي دوار باتجاه واحد",
            "السوار": "ستانلس ستيل 316L مع قفل أمان",
            "مقاومة الماء": "10 ATM (100 متر)"
          }
        },
        {
          id: "af-titan-chrono",
          ref: "AF-712",
          name: "تيتان كرونو سبورت",
          nameEn: "TITAN CHRONO SPORT",
          category: "رياضي",
          price: "$139",
          oldPrice: "$175",
          isOffer: true,
          offerBadge: "خصم 21%",
          image: "./assets/fallback/af-titan-chrono.webp",
          description: "حضور رياضي جريء بهيكل أسود مطفي وإطار تاكيميتر ذهبي لامع مع سوار سيليكون فلكانيزد مريح للارتداء اليومي والرحلات.",
          specs: {
            "المقاس": "43 ملم",
            "الماكينة": "كرونوجراف رياضي مع قياس سرعة",
            "الزجاج": "كريستال مقاوم للصدمات والخدش",
            "السوار": "مطاط رياضي فاخر مضاد للتعرق",
            "مقاومة الماء": "10 ATM (100 متر)"
          }
        }
      ],

      news: [
        {
          id: "care-guide",
          number: "01",
          tag: "دليل العناية",
          readTime: "3 دقائق قراءة",
          title: "كيف تحافظ على ساعتك وكأنها جديدة؟",
          excerpt: "خطوات بسيطة وعملية لحماية الطلاء الذهبي والجلد الطبيعي والزجاج من العطور والرطوبة والصدمات اليومية.",
          paragraphs: [
            "الساعة الفاخرة ليست مجرد أداة لمعرفة الوقت، بل قطعة استثمارية تعكس ذوقك الشخصي. العناية الدورية البسيطة تضاعف عمرها وتحافظ على بريقها الأصلي لسنوات طويلة.",
            "احرص دائماً على مسح هيكل الساعة والسوار بقطعة قماش مايكروفايبر ناعمة بعد كل استخدام لإزالة آثار التعرق والغبار التي قد تؤثر على اللمعان مع مرور الوقت."
          ],
          tips: [
            "تجنب رش العطور أو المعقمات مباشرة على الساعة؛ ضع العطر أولاً وانتظر جفافه قبل ارتداء الساعة.",
            "احفظ ساعتك داخل علبتها المبطنة بعيداً عن المجالات المغناطيسية القوية مثل السماعات ومغناطيس الحقائب.",
            "للساعات ذات السوار الجلدي، ابتعد عن تعرضها المباشر للماء الساخن أو البخار للحفاظ على مرونة الجلد ولونه.",
            "تأكد من إحكام إغلاق التاج (المفتاح الجانبي) دائماً بعد ضبط الوقت لمنع تسرب الرطوبة إلى الماكينة."
          ]
        },
        {
          id: "real-vs-fake",
          number: "02",
          tag: "دليل الأصالة",
          readTime: "4 دقائق قراءة",
          title: "الفرق بين الساعة الأصلية والتقليد (Real vs Fake)",
          excerpt: "أهم 5 مؤشرات بصرية وميكانيكية تكشف جودة التصنيع الحقيقية وتساعدك على اختيار ساعة تستحق قيمتها.",
          paragraphs: [
            "مع انتشار النسخ التجارية الرديئة في الأسواق، يصبح من الضروري معرفة الفروقات الجوهرية في جودة التشطيب، الوزن، وحركة العقارب قبل اتخاذ قرار الشراء.",
            "نؤمن بوعي العميل؛ لذلك نشاركك أهم العلامات التي تفصل بين القطعة المتقنة والنسخة الرديئة:"
          ],
          tips: [
            "دقة الميناء والخطوط: القطعة عالية الجودة تتمتع بطباعة حادة وخالية من التعرجات، وتطابق تام في محاذاة المؤشرات.",
            "الوزن وتوازن المعدن: الستانلس ستيل الحقيقي (316L) يمنح ثقلاً متوازناً وملمساً مصقولاً خالياً من الحواف الحادة.",
            "انسيابية حركة العقارب: في الساعات الأوتوماتيكية والمعتمدة، تتحرك العقارب بسلاسة متناغمة دون اهتزاز أو صوت مزعج.",
            "جودة القفل والنقش الخلفي: النقش الليزري العميق وقفل السوار المحكم مؤشر مباشر على مستوى المصنعية.",
            "شفافية البائع والفحص قبل الشحن: التاجر الموثوق يقدم صوراً حقيقية واضحة ويفحص الساعة قبل تغليفها."
          ]
        },
        {
          id: "new-season",
          number: "03",
          tag: "إصدارات الموسم",
          readTime: "2 دقيقة قراءة",
          title: "تشكيلة الموسم الجديد",
          excerpt: "نظرة حصرية على توجهات الموسم: اندماج الميناء العنابي العميق مع الذهب المعدني الساتاني وتصاميم السكيليتون.",
          paragraphs: [
            "يحمل الموسم الجديد لغة تصميمية جريئة تمزج بين دفء اللون العنابي الملكي (Deep Burgundy) ولمعان الذهب المعدني المصقول، وهي توليفة تمنح الساعة حضوراً لافتاً تحت الإضاءة النهارية والمسائية.",
            "سواء كنت تفضل الساعات الكلاسيكية فائقة النحافة أو ساعات الكرونوغراف والغوص الرياضية، فإن الدفعة الجديدة تركز على تقديم أعلى مواصفات الزجاج والماكينة بأفضل قيمة مقابل السعر."
          ],
          tips: [
            "توسيع خيارات الميناء العنابي والأسود المطفي بإطارات ذهبية مصقولة.",
            "توفر علب هدايا محدثة ومبطنة بتصميم فاخر مرفقة مع تجهيز الطلبات.",
            "إمكانية الاستشارة المباشرة عبر إنستغرام @al.fares_company لاختيار المقاس الأنسب لمعصمك قبل الشحن."
          ]
        }
      ],

      reviews: [
        {
          name: "أحمد السالم",
          city: "دمشق",
          rating: 5,
          text: "الساعة على الواقع أجمل من الصور بكثير، التغليف مرتب جداً ووصلتني لفرع الحمرا بسرعة وبدون أي ملاحظات. قيمة ممتازة فعلاً مقابل السعر."
        },
        {
          name: "كريم حلبية",
          city: "حلب",
          rating: 5,
          text: "تعامل راقٍ ومصداقية عالية، ساعدوني باختيار المقاس المناسب للبدلة ووصلت الساعة لفرع الفرقان مغلفة كهدية فخمة."
        },
        {
          name: "نور الدين العلي",
          city: "حمص",
          rating: 5,
          text: "طلبت موديل الكرونوغراف العنابي، الوزن والخامة ممتازين جداً واللون خطير باللبس. شكراً لفريقكم على الاهتمام والتفاصيل."
        },
        {
          name: "طارق محمود",
          city: "اللاذقية",
          rating: 5,
          text: "أول تجربة طلب أونلاين وتطلع بهالدقة، الفحص قبل الشحن واضح والمتابعة مستمرة حتى استلمت الطرد من شركة مسارات."
        },
        {
          name: "مصطفى الخلف",
          city: "الرقة",
          rating: 5,
          text: "وصلتني الساعة عبر شركة الكرم بنفس اليوم المتفق عليه، التغليف محكم والساعة شغالة بدقة رائعة. بالتوفيق دائماً."
        }
      ],

      /* EXACT SHIPPING DIRECTORY DATASET — EMBEDDED VERBATIM */
      shipping: {
        "carriers": [
          {
            "company": "شركة الكرم للشحن (المنطقة الشرقية)",
            "governorates": {
              "الرقة": [
                { "branch": "فرع الرقة التوسعية", "address": "خلف بناية الجميلي، مقابل صيدلية ريم إسماعيل علي، المحل دليفري أبشر", "hours": "11 صباحاً - 6 مساءً", "phone": "963985708491" },
                { "branch": "فرع الطبقة", "address": "الشارع الرئيسي، مقابل حلويات ومعجنات النور", "hours": "9 صباحاً - 6 مساءً", "phone": "0983199187" },
                { "branch": "فرع المنصورة", "address": "الطريق العام، جانب كهرباء الواصل للتجارة العامة", "hours": "9 صباحاً - 5 مساءً", "phone": "0980143167" }
              ],
              "دير الزور": [
                { "branch": "فرع الميادين", "address": "الشارع العام، مقابل سفريات فرح (التوصيل دليفري ضمن الميادين فقط)", "hours": "8:30 صباحاً - 5 مساءً", "phone": "0996617125" },
                { "branch": "فرع الدير", "address": "حي الجورة، شارع الوادي، نهاية الحارة المقابلة لصيدلية الآسيل", "hours": "9 صباحاً - 3 ظهراً", "phone": "0930749867" }
              ],
              "الحسكة": [
                { "branch": "فرع الحسكة", "address": "ساحة الحرية، مقابل بنك التمويل الدولي، بناية المسلط", "hours": "", "phone": "0962457340" },
                { "branch": "فرع القامشلي", "address": "الشارع العام، غرب دوار عفرين بـ 50 متر، شركة براكو كرم للشحن", "hours": "", "phone": "0984487359" }
              ]
            }
          },
          {
            "company": "شركة مسارات للشحن (باقي المحافظات)",
            "governorates": {
              "دمشق وريفها": [
                { "branch": "الفرع الأول - صناعة كراج الست", "address": "قسم الوارد: تقاطع الكراج جانب الماللي | قسم الصادر: دخلة نادي النضال", "phone": "0989555831" },
                { "branch": "الفرع الثاني - برامكة", "address": "دخلة حلويات شامية، جانب نقليات باشوري (صادر + وارد طرود بريدية)", "phone": "" },
                { "branch": "الفرع الرابع - الحمرا", "address": "شارع الحمرا، مقابل مول لاميرادا (صادر + طرود بريدية)", "phone": "0989555834" },
                { "branch": "الفرع الخامس - جرمانا", "address": "مقابل مفرق القريات الضيق على الشارع العام", "phone": "0989555836" },
                { "branch": "الفرع السادس - نهر عيشة", "address": "خلف التاون سنتر، شارع المصانع", "phone": "0989555839" },
                { "branch": "الفرع السابع - أشرفية صحنايا", "address": "مقابل المستوصف", "phone": "0989555854" },
                { "branch": "الفرع الثامن - عربين", "address": "ساحة الهرم، مقابل الهرم المالي", "phone": "0989555724" },
                { "branch": "الفرع التاسع - عدرا الصناعية", "address": "جانب شركة الهرم للحوالات المالية", "phone": "0989555915" },
                { "branch": "الفرع العاشر - يبرود", "address": "مقابل جامع أبو بكر الصديق", "phone": "0989555856" },
                { "branch": "الفرع الحادي عشر - الكسوة", "address": "مقابل الكازية العسكرية", "phone": "0989555858" },
                { "branch": "الفرع الثاني عشر - القطيفة", "address": "محمصة ومجمع السلطان، جانب الهرم للحوالات المالية", "phone": "0989555882" },
                { "branch": "الفرع الثالث عشر - معربا", "address": "حي الشرق، مقابل منتزه الخال", "phone": "0989555780" }
              ],
              "حلب": [
                { "branch": "الفرع الأول - القوتلي", "address": "جانب عبارة الكهرباء", "phone": "0989555816" },
                { "branch": "الفرع الثاني - الفرقان", "address": "جانب إشارات الشرطة", "phone": "0989555818" },
                { "branch": "الفرع الثالث - بستان الباشا", "address": "جانب مشفى الحميات", "phone": "0989555821" },
                { "branch": "الفرع الرابع - السليمانية", "address": "جانب كازية تتان", "phone": "0989555807" },
                { "branch": "الفرع الخامس - بستان كل آب", "address": "شارع الكوكتيلات", "phone": "0989555825" },
                { "branch": "الفرع السادس - الصالحين", "address": "جانب المقبرة", "phone": "0989555811" }
              ],
              "حمص": [
                { "branch": "الفرع الأول - الصناعة", "address": "المدخل الأول، خلف الدفاع المدني، مقابل القدسي للزيت", "phone": "0989555881" },
                { "branch": "الفرع الثاني - الدبلان", "address": "غرب جامع الدروبي، دخلة مطعم أبو العز", "phone": "0989555877" },
                { "branch": "الفرع الثالث - شين", "address": "جانب مكتب الهرم للحوالات المالية", "phone": "0989555895" },
                { "branch": "الفرع الرابع - عين العجوز", "address": "الطريق العام، جانب مجوهرات الراشد", "phone": "0989555890" },
                { "branch": "الفرع الخامس - الرستن", "address": "الطريق العام", "phone": "0989555779" },
                { "branch": "الفرع السادس - مرمريتا", "address": "الطريق العام، جانب الهرم المالي", "phone": "0989555787" }
              ],
              "حماة": [
                { "branch": "الفرع الأول - الحاضر", "address": "خلف الهجرة والجوازات", "phone": "0989555870" },
                { "branch": "الفرع الثاني - مغيلة", "address": "خلف نادي السيف", "phone": "0989555778" },
                { "branch": "الفرع الثالث - السقيلبية", "address": "جنوب الكراج", "phone": "0989555898" },
                { "branch": "الفرع الرابع - محردة", "address": "جانب الهرم المالي", "phone": "0989555892" },
                { "branch": "الفرع الخامس - مصياف", "address": "شارع شتيوي سيفو، مقابل بناء الأسمر", "phone": "0989555891" },
                { "branch": "الفرع السادس - سلحب", "address": "شارع البلدية، جانب بالة ياسر", "phone": "0939823498" },
                { "branch": "الفرع السابع - السلمية", "address": "الكراج الجنوبي", "phone": "0989555830" }
              ],
              "اللاذقية": [
                { "branch": "الفرع الأول - الريجة", "address": "خلف كراج البرلمان، مقابل رافي للحديد", "phone": "0989555886" },
                { "branch": "الفرع الثاني - المنطقة الصناعية", "address": "طريق المخفر، ليزر تك", "phone": "0989555866" },
                { "branch": "الفرع الثالث - الزراعة", "address": "شارع الهجرة والجوازات، مقابل/خلف مبنى الريجة", "phone": "0989555867" },
                { "branch": "الفرع الرابع - جبلة الصناعية", "address": "جانب مسجد علي بن أبي طالب", "phone": "0988555863" },
                { "branch": "الفرع الخامس - جبلة الكراج القديم", "address": "مقابل الباب الغربي", "phone": "0989555885" },
                { "branch": "الفرع السادس - القرداحة", "address": "طريق الفرن الآلي، قبل دوار المتحلق", "phone": "0989555826" }
              ],
              "طرطوس": [
                { "branch": "الفرع الأول - الصناعة", "address": "جنب المخفر", "phone": "0989555859" },
                { "branch": "الفرع الثاني - شارع الثورة", "address": "مقابل السورية للتجارة", "phone": "0989555857" },
                { "branch": "الفرع الثالث - مفرق الصفصافة", "address": "جانب معصرة الخليل", "phone": "0989555878" },
                { "branch": "الفرع الرابع - خراب مرقية", "address": "أوتستراد طرطوس بانياس، جانب الهرم المالي", "phone": "0989555879" },
                { "branch": "الفرع الخامس - دريكيش", "address": "شارع المحكمة، قرب الهرم المالي", "phone": "0989555897" },
                { "branch": "الفرع السادس - صافيتا", "address": "الشارع الرئيسي، جانب المستوصف", "phone": "0989555896" },
                { "branch": "الفرع السابع - بانياس", "address": "الكراج الجديد", "phone": "0989555884" }
              ],
              "إدلب": [
                { "branch": "الفرع الأول - إدلب", "address": "جانب الجامع الكبير، مقابل المجمع التربوي، خلف الأمن الجنائي", "phone": "0989555871" },
                { "branch": "الفرع الثاني - سرمدا", "address": "طريق باب الهوى القديم، مقابل مكتبة الفداء", "phone": "0989555872" }
              ],
              "درعا": [
                { "branch": "الفرع الأول - الصنمين", "address": "طريق دمشق درعا القديم", "phone": "0989555806" },
                { "branch": "الفرع الثاني - المنطقة الصناعية", "address": "الشارع الرئيسي", "phone": "0989555887" }
              ]
            }
          }
        ]
      }
    };

    const GOVERNORATE_ORDER = [
      "دمشق وريفها",
      "حلب",
      "حمص",
      "حماة",
      "اللاذقية",
      "طرطوس",
      "إدلب",
      "درعا",
      "الرقة",
      "دير الزور",
      "الحسكة"
    ];

    /* =========================================================================
       3. APP STATE & CLOUDFLARE WORKERS DATA LOADER
       ========================================================================= */
    const state = {
      data: structuredClone(DEFAULT_DATA),
      selectedCategory: "الكل",
      selectedGov: "دمشق وريفها",
      searchQuery: "",
      productSearchQuery: "",
      productFilters: {
        categories: [],
        onlyOffers: false,
        colors: [],
        priceMin: "",
        priceMax: "",
        specs: {}
      },
      audioPlaying: false,
      assetsReady: false,
      productSelections: {}
    };

    function getActiveSettings() {
      return {
        ...DEFAULT_DATA.settings,
        ...(state.data && state.data.settings ? state.data.settings : {})
      };
    }

    function getTrackTitle() {
      return TRACK_TITLE;
    }

    function getActiveAudioUrl() {
      return AUDIO_URL;
    }

    function getInstagramHandle() {
      const s = getActiveSettings();
      const raw = String(s.instagramHandle || s.instagram_handle || s.igHandle || `@${INSTAGRAM_USERNAME}`).trim();
      if (!raw) return `@${INSTAGRAM_USERNAME}`;
      return raw.startsWith("@") ? raw : `@${raw}`;
    }

    function getInstagramUsername() {
      const s = getActiveSettings();
      const handle = String(s.instagramHandle || s.instagram_handle || s.igHandle || "").trim().replace(/^@+/, "");
      if (handle) return handle;
      const url = String(s.instagramUrl || s.instagram_url || s.igUrl || "").trim();
      const match = url.match(/instagram\.com\/([^/?#]+)/i);
      if (match && match[1]) return match[1];
      return INSTAGRAM_USERNAME;
    }

    function getInstagramUrl() {
      const s = getActiveSettings();
      const rawUrl = String(s.instagramUrl || s.instagram_url || s.igUrl || "").trim();
      if (rawUrl) return rawUrl;
      return `https://instagram.com/${getInstagramUsername()}`;
    }

    function getWhatsAppNumber() {
      const s = getActiveSettings();
      const raw = String(s.whatsappNumber || s.whatsapp_number || s.whatsapp || WHATSAPP_NUMBER).replace(/[^0-9]/g, "");
      return raw || WHATSAPP_NUMBER;
    }

    function getActiveTriviaList() {
      const s = getActiveSettings();
      const list = s.trivia || s.horologyTrivia || s.splashTrivia;
      if (Array.isArray(list) && list.length) {
        const cleaned = list.map((t) => String(t || "").trim()).filter(Boolean);
        if (cleaned.length) return cleaned;
      }
      return HOROLOGY_TRIVIA;
    }

    function applyBrandLogo() {
      const s = getActiveSettings();
      const logoUrl = String(s.logoUrl || s.brandLogoUrl || s.logo_url || BRAND_LOGO_URL || "").trim();
      if (!logoUrl) return;
      const brandEn = String(s.brandNameEn || s.brand_name_en || "AL FARES").trim();
      const splashSlot = document.getElementById("splash-logo-slot");
      const navSlot = document.getElementById("nav-logo-slot");
      const lockSlot = document.getElementById("site-lock-logo-slot");
      if (splashSlot) splashSlot.innerHTML = `<img src="${logoUrl}" alt="${brandEn} Logo">`;
      if (navSlot) navSlot.innerHTML = `<img src="${logoUrl}" alt="${brandEn}">`;
      if (lockSlot) lockSlot.innerHTML = `<img src="${logoUrl}" alt="${brandEn} Logo">`;
    }

    function isMusicEnabled() {
      const s = getActiveSettings();
      return s.musicEnabled !== false;
    }

    let qalamFontPromise = null;
    function preloadQalamFont() {
      if (qalamFontPromise) return qalamFontPromise;
      if (!document.fonts || !document.fonts.load) {
        qalamFontPromise = Promise.resolve(true);
        return qalamFontPromise;
      }
      qalamFontPromise = Promise.all([
        document.fonts.load("400 22px 'V1'", "شركة الفارس"),
        document.fonts.load("400 18px 'V1'", "عميلنا العزيز")
      ]).then(() => true).catch(() => false);
      return qalamFontPromise;
    }

    async function ensureQalamFontLoaded(timeoutMs = 8000) {
      if (!document.fonts || !document.fonts.load) return true;
      try {
        if (document.fonts.check("20px 'V1'", "شركة الفارس")) return true;
      } catch (_e) {}
      const p = preloadQalamFont();
      await Promise.race([
        p,
        new Promise((resolve) => setTimeout(resolve, timeoutMs))
      ]);
      return true;
    }

    /* =========================================================================
       SCROLL FREEZE MANAGER (Desktop + iOS Safari + Android)
       ========================================================================= */
    const scrollLockManager = (() => {
      let locked = false;
      let savedY = 0;

      function hasAnyOpenOverlay() {
        const splash = document.getElementById("splash-curtain");
        if (splash && !splash.classList.contains("hidden-curtain")) return true;
        if (document.querySelector(".modal-backdrop.open")) return true;
        if (document.getElementById("af-cart-drawer")?.classList.contains("open")) return true;
        if (document.getElementById("af-ai-drawer")?.classList.contains("open")) return true;
        if (document.getElementById("mobile-drawer")?.classList.contains("open")) return true;
        return false;
      }

      function lock() {
        if (locked) return;
        savedY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        locked = true;
        document.documentElement.classList.add("af-scroll-locked");
        document.body.classList.add("modal-open", "af-scroll-locked");
        document.body.style.top = `-${savedY}px`;
      }

      function unlock() {
        if (!locked) return;
        locked = false;
        document.documentElement.classList.remove("af-scroll-locked");
        document.body.classList.remove("modal-open", "af-scroll-locked");
        document.body.style.top = "";
        window.scrollTo({ top: savedY, behavior: "instant" });
      }

      function sync() {
        if (hasAnyOpenOverlay()) lock();
        else unlock();
      }

      function initObserver() {
        const observer = new MutationObserver(() => sync());
        const targets = [
          document.getElementById("splash-curtain"),
          ...document.querySelectorAll(".modal-backdrop"),
          document.getElementById("af-cart-drawer"),
          document.getElementById("af-ai-drawer"),
          document.getElementById("mobile-drawer")
        ].filter(Boolean);
        targets.forEach((el) => {
          observer.observe(el, { attributes: true, attributeFilter: ["class"] });
        });
        sync();
      }

      return { sync, lock, unlock, initObserver };
    })();

    function applySettings() {
      const s = getActiveSettings();
      const setText = (id, val) => {
        if (val === undefined || val === null) return;
        const text = String(val).trim();
        if (!text) return;
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };
      const setHref = (id, url) => {
        if (!url) return;
        const el = document.getElementById(id);
        if (el) el.setAttribute("href", url);
      };

      const brandEn = String(s.brandNameEn || s.brand_name_en || "AL FARES").trim();
      const brandAr = String(s.brandNameAr || s.brand_name_ar || "شركة الفارس").trim();
      const hasCustomAr = Boolean((s.brandNameAr || s.brand_name_ar) && brandAr !== DEFAULT_DATA.settings.brandNameAr);
      const brandArStylized = String(
        s.brandNameArStylized ||
        s.brandNameArKashida ||
        s.brand_name_ar_stylized ||
        (hasCustomAr ? brandAr : DEFAULT_DATA.settings.brandNameArStylized)
      ).trim();

      const splashBrandEn = s.splashBrandEn || brandEn;
      const splashBrandAr = s.splashBrandAr || brandArStylized;
      const heroPillText = s.heroPillText || s.heroPill || s.hero_pill || DEFAULT_DATA.settings.heroPillText;
      const heroTagline = s.heroTaglineText || s.heroTagline || s.tagline || s.hero_tagline || DEFAULT_DATA.settings.heroTagline;
      const heroDesc = s.heroDescText || s.heroDesc || s.heroDescription || s.hero_desc || DEFAULT_DATA.settings.heroDesc;
      const trustPrep = s.trustPrepText || s.trustPrep || s.prepText || s.trust_prep || DEFAULT_DATA.settings.trustPrepText;
      const trustWhy = s.trustWhyText || s.trustWhy || s.whyUsText || s.trust_why || DEFAULT_DATA.settings.trustWhyText;
      const footerTagline = s.footerTaglineText || s.footerTagline || s.footer_tagline || DEFAULT_DATA.settings.footerTagline;
      const footerCopyBrand = s.footerCopyBrand || s.footer_copy_brand || `${brandAr} | ${brandEn}`;
      const igHandle = getInstagramHandle();
      const igUrl = getInstagramUrl();

      setText("splash-brand-en", splashBrandEn);
      setText("splash-brand-ar", splashBrandAr);
      setText("nav-brand-en", s.navBrandEn || brandEn);
      setText("nav-brand-ar", s.navBrandAr || brandAr);
      setHref("nav-ig-link", igUrl);

      setText("hero-watermark", s.heroWatermark || brandEn);
      setText("hero-pill-text", heroPillText);
      setText("hero-title-en", s.heroTitleEn || brandEn);
      setText("hero-brand-ar", s.heroBrandAr || brandArStylized);
      setText("hero-tagline-text", heroTagline);
      setText("hero-desc-text", heroDesc);
      setHref("hero-ig-link", igUrl);
      setText("hero-ig-handle", igHandle);

      setText("trust-prep-text", trustPrep);
      setText("trust-why-text", trustWhy);

      setText("footer-brand-en", s.footerBrandEn || brandEn);
      setText("footer-brand-ar", s.footerBrandAr || brandArStylized);
      setText("footer-tagline-text", footerTagline);
      setHref("footer-ig-link", igUrl);
      setText("footer-ig-handle", igHandle);
      setText("footer-copy-brand", footerCopyBrand);

      const audioBtn = document.getElementById("audio-toggle-btn");
      const musicOn = isMusicEnabled();
      if (audioBtn) {
        audioBtn.setAttribute("aria-label", `تشغيل أو كتم ${getTrackTitle()}`);
        audioBtn.style.display = musicOn ? "" : "none";
      }
      if (!musicOn && typeof audioEngine !== "undefined" && audioEngine.pauseImmediate) {
        audioEngine.pauseImmediate();
      }
      updateAudioUI();
      applyBrandLogo();
      if (typeof siteLockController !== "undefined" && siteLockController.sync) {
        siteLockController.sync();
      }
    }

    function normalizeProduct(raw, idx = 0) {
      if (!raw || typeof raw !== "object") return null;
      const item = { ...raw };
      item.id = item.id ? String(item.id) : `af-item-${idx + 1}`;
      item.ref = item.ref || item.modelRef || item.code || "";
      item.name = item.name || item.title || "";
      item.nameEn = item.nameEn || item.name_en || item.subtitleEn || "";
      item.category = item.category || "كلاسيك";
      item.price = item.price !== undefined && item.price !== null ? String(item.price) : "";
      const rawOldPrice = item.oldPrice ?? item.old_price ?? item.originalPrice ?? item.original_price ?? "";
      item.oldPrice = rawOldPrice !== undefined && rawOldPrice !== null ? String(rawOldPrice).trim() : "";
      const rawOfferFlag = item.isOffer ?? item.is_offer ?? item.onSale ?? item.on_sale ?? item.offer;
      item.isOffer = Boolean(
        rawOfferFlag === true ||
        rawOfferFlag === 1 ||
        String(rawOfferFlag).toLowerCase() === "true" ||
        item.category === "ساعات العروض" ||
        item.oldPrice !== ""
      );
      const rawBadge = item.offerBadge ?? item.offer_badge ?? item.discountBadge ?? item.discount_badge ?? item.discount ?? "";
      item.offerBadge = rawBadge !== undefined && rawBadge !== null ? String(rawBadge).trim() : "";
      const rawImgs = Array.isArray(item.images) ? item.images : [];
      const normImgs = [];
      rawImgs.forEach((im, i) => {
        const u = typeof im === "string" ? im.trim() : String((im && im.url) || "").trim();
        if (!u) return;
        normImgs.push({
          id: (im && im.id) || `img-${i}`,
          url: u,
          label: (im && im.label) ? String(im.label) : "",
          isMain: Boolean(im && im.isMain)
        });
      });
      const legacyImg = String(item.image || item.imageUrl || item.image_url || "").trim();
      if (legacyImg && !normImgs.some((x) => x.url === legacyImg)) {
        normImgs.unshift({ id: "img-main", url: legacyImg, label: "الصورة الرئيسية", isMain: true });
      }
      if (normImgs.length && !normImgs.some((x) => x.isMain)) {
        normImgs[0].isMain = true;
      }
      const mainImg = normImgs.find((x) => x.isMain) || normImgs[0];
      item.images = normImgs;
      item.image = (mainImg && mainImg.url) || legacyImg || "";
      item.colors = Array.isArray(item.colors)
        ? item.colors.filter((c) => c && (c.name || c.imageUrl)).map((c, i) => ({
            id: c.id || `c-${i}`,
            name: String(c.name || "").trim(),
            hex: String(c.hex || "#1a1a1a").trim(),
            imageUrl: String(c.imageUrl || "").trim()
          }))
        : [];
      item.options = Array.isArray(item.options)
        ? item.options.map((g, gi) => ({
            id: (g && g.id) || `og-${gi}`,
            name: String((g && g.name) || "").trim(),
            values: Array.isArray(g && g.values)
              ? g.values.filter((v) => v && v.label).map((v, vi) => ({
                  id: v.id || `ov-${gi}-${vi}`,
                  label: String(v.label || "").trim(),
                  imageUrl: String(v.imageUrl || "").trim(),
                  price: String(v.price || "").trim()
                }))
              : []
          })).filter((g) => g.name && g.values.length)
        : [];
      item.description = item.description || item.desc || "";
      if (typeof item.specs === "string") {
        try {
          item.specs = JSON.parse(item.specs);
        } catch (_e) {
          item.specs = {};
        }
      }
      if (!item.specs || typeof item.specs !== "object") {
        item.specs = {};
      }
      return item;
    }

    function normalizeProductsList(rawProducts, rawOffers) {
      const list = Array.isArray(rawProducts)
        ? rawProducts
        : (rawProducts && Array.isArray(rawProducts.products) ? rawProducts.products : []);
      const normalized = list.map((p, i) => normalizeProduct(p, i)).filter(Boolean);
      const extraOffers = Array.isArray(rawOffers) ? rawOffers : [];
      if (extraOffers.length) {
        const byId = new Map(normalized.map((p) => [p.id, p]));
        extraOffers.forEach((rawOff, i) => {
          const off = normalizeProduct({ ...rawOff, isOffer: true }, normalized.length + i);
          if (!off) return;
          if (byId.has(off.id)) {
            const existing = byId.get(off.id);
            existing.isOffer = true;
            if (off.oldPrice && !existing.oldPrice) existing.oldPrice = off.oldPrice;
            if (off.offerBadge && !existing.offerBadge) existing.offerBadge = off.offerBadge;
          } else {
            normalized.push(off);
            byId.set(off.id, off);
          }
        });
      }
      return normalized;
    }

    function applyRemoteDataPayload(payload) {
      if (!payload || typeof payload !== "object") return false;
      const source = (payload.data && typeof payload.data === "object" && !Array.isArray(payload.data))
        ? payload.data
        : payload;
      let updated = false;

      if (source.settings && typeof source.settings === "object") {
        state.data.settings = { ...DEFAULT_DATA.settings, ...source.settings };
        updated = true;
      }
      if (Array.isArray(source.products) || (source.products && Array.isArray(source.products.products))) {
        const normalizedProducts = normalizeProductsList(source.products, source.offers);
        if (normalizedProducts.length) {
          state.data.products = normalizedProducts;
          updated = true;
        }
      }
      if (Array.isArray(source.news) && source.news.length) {
        state.data.news = source.news;
        updated = true;
      }
      if (Array.isArray(source.reviews) && source.reviews.length) {
        state.data.reviews = source.reviews;
        updated = true;
      }
      if (source.shipping) {
        if (Array.isArray(source.shipping.carriers) && source.shipping.carriers.length) {
          state.data.shipping = source.shipping;
          updated = true;
        } else if (Array.isArray(source.shipping) && source.shipping.length) {
          state.data.shipping = { carriers: source.shipping };
          updated = true;
        }
      }
      return updated;
    }

    const AL_FARES_CACHE_KEY = "alfares_store_cache_v1";

    function hydrateFromLocalCache() {
      try {
        const raw = localStorage.getItem(AL_FARES_CACHE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.payload && applyRemoteDataPayload(parsed.payload)) {
          return true;
        }
      } catch (_e) {}
      return false;
    }

    function saveToLocalCache(payload) {
      try {
        if (!payload || typeof payload !== "object") return;
        localStorage.setItem(AL_FARES_CACHE_KEY, JSON.stringify({ ts: Date.now(), payload }));
      } catch (_e) {}
    }

    async function fetchEndpoint(key, timeoutMs = 4500) {
      if (!API_CONFIG.BASE_URL) return null;
      const endpoint = API_CONFIG.ENDPOINTS[key];
      if (!endpoint) return null;
      const base = API_CONFIG.BASE_URL.replace(/\/+$/, "");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(`${base}${endpoint}`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: controller.signal
        });
        clearTimeout(timer);
        if (!res.ok) return null;
        return await res.json();
      } catch (_err) {
        clearTimeout(timer);
        return null;
      }
    }

    async function loadAppData() {
      if (API_CONFIG.BASE_URL) {
        const allPayload = await fetchEndpoint("all", 4500);
        const loadedFromAll = applyRemoteDataPayload(allPayload);
        if (loadedFromAll) {
          saveToLocalCache(allPayload);
        } else {
          const keys = ["products", "news", "reviews", "shipping", "settings"];
          const results = await Promise.all(keys.map((k) => fetchEndpoint(k, 4000)));
          const combined = {};
          keys.forEach((key, idx) => {
            if (results[idx]) combined[key] = results[idx];
          });
          if (applyRemoteDataPayload(combined)) {
            saveToLocalCache(combined);
          }
        }
      }
      const grid = document.getElementById("products-grid");
      if (grid) grid.dataset.hydrated = "true";
      applySettings();
      renderAll();
      checkWatchDeepLink();
    }

    /* =========================================================================
       4. FULL ASSET PRELOADER GATE (FONTS + IMAGES + AUDIO) & 10-SEC TRIVIA
       ========================================================================= */
    function initTriviaRotator() {
      const textEl = document.getElementById("splash-trivia-text");
      const boxEl = document.getElementById("splash-trivia-box");
      const initialList = getActiveTriviaList();
      let idx = Math.floor(Math.random() * initialList.length);
      textEl.textContent = initialList[idx];

      function nextTrivia() {
        const list = getActiveTriviaList();
        textEl.classList.add("fading");
        setTimeout(() => {
          idx = (idx + 1) % list.length;
          textEl.textContent = list[idx];
          textEl.classList.remove("fading");
        }, 500);
      }

      // Rotate calmly every 10 seconds
      const timer = setInterval(() => {
        if (document.hidden) return;
        const curtain = document.getElementById("splash-curtain");
        if (!curtain || curtain.classList.contains("hidden-curtain")) {
          clearInterval(timer);
          return;
        }
        nextTrivia();
      }, 10000);

      boxEl.addEventListener("click", nextTrivia);
    }

    function setLoaderProgress(pct, statusText) {
      const clamped = Math.min(100, Math.max(0, Math.round(pct)));
      document.getElementById("loader-fill").style.width = `${clamped}%`;
      document.getElementById("loader-percent").textContent = `${clamped}%`;
      if (statusText) {
        document.getElementById("loader-status").textContent = statusText;
      }
    }

    function withTimeout(promise, ms) {
      return Promise.race([
        promise.catch(() => null),
        new Promise((resolve) => setTimeout(resolve, ms))
      ]);
    }

    function renderProductSkeletons(count = 6) {
      const grid = document.getElementById("products-grid");
      if (!grid || grid.dataset.hydrated === "true") return;
      grid.innerHTML = Array.from({ length: count }).map(() => `
        <article class="product-card product-skeleton-card" aria-hidden="true">
          <div class="product-media skel-shimmer"></div>
          <div class="product-body">
            <div class="skel-line skel-shimmer" style="width:68%;height:18px;margin-bottom:10px;"></div>
            <div class="skel-line skel-shimmer" style="width:45%;height:14px;margin-bottom:14px;"></div>
            <div class="skel-line skel-shimmer" style="width:90%;height:12px;margin-bottom:8px;"></div>
            <div class="skel-line skel-shimmer" style="width:55%;height:26px;margin-top:12px;border-radius:999px;"></div>
          </div>
        </article>
      `).join("");
    }

    async function preloadEverything() {
      const startTime = performance.now();
      setLoaderProgress(25, "جاري تجهيز الخطوط والواجهة...");

      const fontsTask = (document.fonts && document.fonts.load)
        ? withTimeout(
            Promise.all([
              document.fonts.load("700 24px 'Thmanyah-Bold'"),
              document.fonts.load("400 16px 'Gali'"),
              document.fonts.load("600 24px 'Cinzel'")
            ]),
            850
          )
        : Promise.resolve();

      await fontsTask;
      setLoaderProgress(80, "جاري اللمسات الأخيرة...");

      // Preload Qalam (V1) font silently in background; audio lazy-loads on user play
      preloadQalamFont();

      const elapsed = performance.now() - startTime;
      if (elapsed < 450) {
        await new Promise((resolve) => setTimeout(resolve, 450 - elapsed));
      }

      setLoaderProgress(100, "التجربة جاهزة للدخول");
      state.assetsReady = true;

      const curtain = document.getElementById("splash-curtain");
      if (curtain) {
        curtain.classList.remove("is-loading");
        curtain.classList.add("is-ready");
      }

      const enterBtn = document.getElementById("enter-experience-btn");
      const enterLabel = document.getElementById("enter-btn-label");
      if (enterLabel) enterLabel.textContent = "دخول التجربة";
      if (enterBtn) {
        enterBtn.disabled = false;
        enterBtn.classList.add("ready");
      }
    }

    /* =========================================================================
       5. ORGANIC FLUID BURGUNDY WAVES + INTERACTIVE GOLD ORBS (60FPS CANVAS)
       ========================================================================= */
    function initFluidCanvas() {
      const canvas = document.getElementById("fluid-canvas");
      const ctx = canvas.getContext("2d", { alpha: false });
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let width = 0;
      let height = 0;
      let isMobile = false;
      let bgGrad = null;
      const pointer = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 };
      let animId = null;
      let lastFrameTime = 0;

      function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        isMobile = width <= 760;
        const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bgGrad = ctx.createLinearGradient(0, 0, width, height);
        bgGrad.addColorStop(0, "#0F0204");
        bgGrad.addColorStop(0.5, "#1D0307");
        bgGrad.addColorStop(1, "#0F0204");
      }

      let resizeTimer = null;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 120);
      }, { passive: true });

      if (window.matchMedia && window.matchMedia("(hover: hover)").matches) {
        window.addEventListener("pointermove", (e) => {
          pointer.tx = e.clientX / Math.max(width, 1);
          pointer.ty = e.clientY / Math.max(height, 1);
        }, { passive: true });
      }

      resize();

      function drawWave(t, yBaseRatio, amp, freq, speed, colorTop, colorBottom) {
        const yBase = height * yBaseRatio;
        ctx.beginPath();
        ctx.moveTo(0, height);
        const step = Math.max(isMobile ? 36 : 24, Math.floor(width / (isMobile ? 24 : 38)));
        for (let x = 0; x <= width + step; x += step) {
          const nx = x / Math.max(width, 1);
          const wave1 = Math.sin(nx * freq + t * speed) * amp;
          const wave2 = Math.cos(nx * (freq * 1.6) - t * (speed * 0.7)) * (amp * 0.42);
          const mouseInfluence = (pointer.y - 0.5) * 26 * Math.sin(nx * Math.PI);
          const y = yBase + wave1 + wave2 + mouseInfluence;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, yBase - amp, 0, height);
        grad.addColorStop(0, colorTop);
        grad.addColorStop(1, colorBottom);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      function render(now) {
        animId = requestAnimationFrame(render);
        if (document.hidden || document.body.classList.contains("modal-open")) return;
        const minInterval = isMobile ? 42 : 24;
        if (now - lastFrameTime < minInterval) return;
        lastFrameTime = now;

        const t = now * 0.00048;
        pointer.x += (pointer.tx - pointer.x) * 0.04;
        pointer.y += (pointer.ty - pointer.y) * 0.04;

        ctx.fillStyle = bgGrad || "#0F0204";
        ctx.fillRect(0, 0, width, height);

        const orbs = [
          {
            x: width * (0.24 + Math.sin(t * 0.65) * 0.07 + (pointer.x - 0.5) * 0.07),
            y: height * (0.24 + Math.cos(t * 0.55) * 0.06 + (pointer.y - 0.5) * 0.07),
            r: Math.max(width, height) * 0.42,
            c0: "rgba(74, 14, 23, 0.52)",
            c1: "rgba(43, 6, 12, 0)"
          },
          {
            x: width * (0.76 + Math.cos(t * 0.5) * 0.08 - (pointer.x - 0.5) * 0.09),
            y: height * (0.70 + Math.sin(t * 0.6) * 0.07 - (pointer.y - 0.5) * 0.07),
            r: Math.max(width, height) * 0.46,
            c0: "rgba(74, 14, 23, 0.48)",
            c1: "rgba(15, 2, 4, 0)"
          },
          {
            x: width * pointer.x,
            y: height * pointer.y,
            r: Math.min(width, height) * 0.34,
            c0: "rgba(212, 175, 55, 0.095)",
            c1: "rgba(212, 175, 55, 0)"
          }
        ];

        for (const orb of orbs) {
          const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
          g.addColorStop(0, orb.c0);
          g.addColorStop(1, orb.c1);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.fill();
        }

        drawWave(t, 0.60, 38, 3.0, 0.85, "rgba(74, 14, 23, 0.32)", "rgba(15, 2, 4, 0.05)");
        drawWave(t + 1.9, 0.72, 32, 3.9, -0.7, "rgba(43, 6, 12, 0.5)", "rgba(15, 2, 4, 0.34)");
        if (!isMobile) {
          drawWave(t + 3.5, 0.84, 24, 3.5, 0.55, "rgba(74, 14, 23, 0.34)", "rgba(15, 2, 4, 0.82)");
        }
      }

      if (prefersReduced) {
        render(0);
        if (animId) cancelAnimationFrame(animId);
        return;
      }

      if (animId) cancelAnimationFrame(animId);
      animId = requestAnimationFrame(render);
    }

    /* =========================================================================
       6. GALLERY JAZZ AUDIO ENGINE (58s SEAMLESS-LOOP MP3 + CUSTOM AUDIO_URL)
       ========================================================================= */
    const audioEngine = (() => {
      let htmlAudio = null;
      let audioCtx = null;
      let decodedBuffer = null;
      let bufferSource = null;
      let gainNode = null;
      let pauseOffset = 0;
      let startTimestamp = 0;

      function getActiveSource() {
        return AUDIO_URL || DEFAULT_AUDIO_PATH;
      }

      async function prepareBuffer() {
        if (decodedBuffer || AUDIO_URL) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        try {
          if (!audioCtx) audioCtx = new AudioCtx();
          const resp = await fetch(DEFAULT_AUDIO_PATH);
          if (!resp.ok) return;
          const rawBuf = await resp.arrayBuffer();
          if (rawBuf) {
            decodedBuffer = await audioCtx.decodeAudioData(rawBuf);
          }
        } catch (_err) {
          decodedBuffer = null;
        }
      }

      function startWebAudioLoop() {
        if (!audioCtx || !decodedBuffer) return false;
        try {
          if (bufferSource) {
            try { bufferSource.stop(); } catch (_e) {}
            bufferSource.disconnect();
          }
          if (!gainNode) {
            gainNode = audioCtx.createGain();
            gainNode.connect(audioCtx.destination);
          }
          bufferSource = audioCtx.createBufferSource();
          bufferSource.buffer = decodedBuffer;
          bufferSource.loop = true;
          // Trim tiny MP3 encoder padding (~0.04s) for mathematically seamless loop
          bufferSource.loopStart = 0.04;
          bufferSource.loopEnd = Math.max(decodedBuffer.duration - 0.04, 1.0);
          bufferSource.connect(gainNode);

          const now = audioCtx.currentTime;
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(0.001, now);
          gainNode.gain.linearRampToValueAtTime(0.72, now + 0.9);

          const offset = pauseOffset % Math.max(decodedBuffer.duration - 0.1, 1.0);
          bufferSource.start(0, Math.max(0.04, offset));
          startTimestamp = now - offset;
          return true;
        } catch (_err) {
          return false;
        }
      }

      let wasPlayingBeforeHide = false;

      async function play() {
        if (!isMusicEnabled() || document.hidden) return;
        const src = getActiveSource();
        if (!src) return;

        // Use gapless Web Audio buffer loop for the embedded Gallery Jazz MP3
        if (!AUDIO_URL) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            if (!audioCtx) audioCtx = new AudioCtx();
            if (audioCtx.state === "suspended") {
              await audioCtx.resume();
            }
            if (!decodedBuffer) await prepareBuffer();
            if (startWebAudioLoop()) {
              state.audioPlaying = true;
              updateAudioUI();
              return;
            }
          }
        }

        // Standard HTML5 Audio (for custom AUDIO_URL or fallback)
        try {
          if (!htmlAudio) {
            htmlAudio = new Audio(src);
            htmlAudio.loop = true;
            htmlAudio.volume = 0.58;
          }
          await htmlAudio.play();
          state.audioPlaying = true;
          updateAudioUI();
        } catch (_err) {
          state.audioPlaying = false;
          updateAudioUI();
        }
      }

      function pause() {
        if (bufferSource && audioCtx) {
          const now = audioCtx.currentTime;
          pauseOffset = now - startTimestamp;
          if (gainNode) {
            gainNode.gain.cancelScheduledValues(now);
            gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.25);
          }
          const dying = bufferSource;
          bufferSource = null;
          setTimeout(() => {
            try { dying.stop(); dying.disconnect(); } catch (_e) {}
          }, 260);
        }
        if (htmlAudio && !htmlAudio.paused) {
          htmlAudio.pause();
        }
        state.audioPlaying = false;
        updateAudioUI();
      }

      function pauseImmediate() {
        if (bufferSource && audioCtx) {
          try {
            const now = audioCtx.currentTime;
            pauseOffset = now - startTimestamp;
            if (gainNode) {
              gainNode.gain.cancelScheduledValues(now);
              gainNode.gain.setValueAtTime(0.0001, now);
            }
            bufferSource.stop();
            bufferSource.disconnect();
          } catch (_e) {}
          bufferSource = null;
        }
        if (audioCtx && audioCtx.state === "running") {
          try { audioCtx.suspend(); } catch (_e) {}
        }
        if (htmlAudio && !htmlAudio.paused) {
          try { htmlAudio.pause(); } catch (_e) {}
        }
        state.audioPlaying = false;
        updateAudioUI();
      }

      function toggle() {
        if (!isMusicEnabled()) {
          pauseImmediate();
          return;
        }
        if (state.audioPlaying) {
          wasPlayingBeforeHide = false;
          pause();
        } else {
          play();
        }
      }

      async function preload() {
        const src = getActiveSource();
        if (!src) return;
        if (!AUDIO_URL) {
          await prepareBuffer();
          return;
        }
        await new Promise((resolve) => {
          try {
            if (!htmlAudio) {
              htmlAudio = new Audio(src);
              htmlAudio.loop = true;
              htmlAudio.volume = 0.58;
              htmlAudio.preload = "auto";
            }
            if (htmlAudio.readyState >= 3) { resolve(); return; }
            const done = () => {
              htmlAudio.removeEventListener("canplaythrough", done);
              htmlAudio.removeEventListener("loadeddata", done);
              htmlAudio.removeEventListener("error", done);
              resolve();
            };
            htmlAudio.addEventListener("canplaythrough", done, { once: true });
            htmlAudio.addEventListener("loadeddata", done, { once: true });
            htmlAudio.addEventListener("error", done, { once: true });
            htmlAudio.load();
          } catch (_e) {
            resolve();
          }
        });
      }

      function init() {
        // Immediately silence music when tab/app is backgrounded or closed on mobile
        // while allowing background page loading to continue uninterrupted
        const handleBackgroundHide = () => {
          if (state.audioPlaying) {
            wasPlayingBeforeHide = true;
          }
          pauseImmediate();
        };

        document.addEventListener("visibilitychange", () => {
          if (document.hidden) {
            handleBackgroundHide();
          } else if (wasPlayingBeforeHide && isMusicEnabled()) {
            wasPlayingBeforeHide = false;
            play();
          }
        });

        window.addEventListener("pagehide", () => {
          wasPlayingBeforeHide = false;
          pauseImmediate();
        });

        window.addEventListener("freeze", () => {
          handleBackgroundHide();
        });

        const isTouchMobile = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
          || /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
        if (isTouchMobile) {
          window.addEventListener("blur", () => {
            if (state.audioPlaying) {
              wasPlayingBeforeHide = true;
              pauseImmediate();
            }
          });
          window.addEventListener("focus", () => {
            if (!document.hidden && wasPlayingBeforeHide && isMusicEnabled()) {
              wasPlayingBeforeHide = false;
              play();
            }
          });
        }
      }

      return { init, preload, play, pause, pauseImmediate, toggle };
    })();

    function updateAudioUI() {
      const btn = document.getElementById("audio-toggle-btn");
      const label = document.getElementById("audio-status-label");
      if (!btn || !label) return;
      const title = getTrackTitle();
      if (state.audioPlaying) {
        btn.classList.add("playing");
        label.textContent = title;
      } else {
        btn.classList.remove("playing");
        label.textContent = `${title} • صامت`;
      }
    }

    /* =========================================================================
       7. DYNAMIC SPECULAR GLARE & 3D CARD TILT
       ========================================================================= */
    function bindGlassPointerEffects(container) {
      if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;
      const cards = container.querySelectorAll(".liquid-glass");
      cards.forEach((card) => {
        if (card.dataset.glareBound) return;
        card.dataset.glareBound = "1";
        card.addEventListener("pointermove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);

          if (card.classList.contains("product-card") && window.innerWidth > 760) {
            const rx = ((y / rect.height) - 0.5) * -6;
            const ry = ((x / rect.width) - 0.5) * 6;
            card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
          }
        });
        card.addEventListener("pointerleave", () => {
          if (card.classList.contains("product-card")) {
            card.style.transform = "";
          }
        });
      });
    }

    /* =========================================================================
       8. RENDER PRODUCTS & PRODUCT MODAL
       ========================================================================= */
    function isOfferWatch(item) {
      if (!item) return false;
      const rawFlag = item.isOffer ?? item.is_offer ?? item.onSale ?? item.on_sale;
      const rawOld = item.oldPrice ?? item.old_price ?? item.originalPrice ?? item.original_price;
      return Boolean(
        rawFlag === true ||
        rawFlag === 1 ||
        String(rawFlag).toLowerCase() === "true" ||
        item.category === "ساعات العروض" ||
        (rawOld && String(rawOld).trim() !== "")
      );
    }

    function getOfferBadgeText(item) {
      if (item && item.offerBadge && String(item.offerBadge).trim() !== "") {
        return String(item.offerBadge).trim();
      }
      if (item && item.oldPrice && item.price) {
        const oldNum = parseFloat(String(item.oldPrice).replace(/[^0-9.]/g, ""));
        const newNum = parseFloat(String(item.price).replace(/[^0-9.]/g, ""));
        if (oldNum > 0 && newNum > 0 && oldNum > newNum) {
          const pct = Math.round(((oldNum - newNum) / oldNum) * 100);
          if (pct > 0) return `خصم ${pct}%`;
        }
      }
      return "عرض خاص";
    }

    function getStoreCategories() {
      const s = getActiveSettings();
      const configured = Array.isArray(s.categories) && s.categories.length
        ? s.categories.map((c) => (typeof c === "string" ? c.trim() : String((c && (c.name || c.label)) || "").trim())).filter(Boolean)
        : ["كلاسيك", "فاخر", "رياضي"];
      const seen = new Set(configured);
      (state.data.products || []).forEach((p) => {
        const cat = String(p.category || "").trim();
        if (cat && cat !== "الكل" && cat !== "ساعات العروض" && !seen.has(cat)) {
          seen.add(cat);
          configured.push(cat);
        }
      });
      return configured;
    }

    function renderCategoryFilters() {
      const filterWrap = document.getElementById("product-filters");
      if (!filterWrap) return;
      const s = getActiveSettings();
      const cats = getStoreCategories();
      const showOffers = s.showOffersFilter !== false;
      const valid = ["الكل", ...cats, ...(showOffers ? ["ساعات العروض"] : [])];
      if (!valid.includes(state.selectedCategory)) {
        state.selectedCategory = "الكل";
      }
      filterWrap.innerHTML = [
        `<button type="button" class="filter-pill ${state.selectedCategory === "الكل" ? "active" : ""}" data-category="الكل" role="tab" aria-selected="${state.selectedCategory === "الكل" ? "true" : "false"}">الكل</button>`,
        ...cats.map((c) => `
          <button type="button" class="filter-pill ${state.selectedCategory === c ? "active" : ""}" data-category="${c.replace(/"/g, "&quot;")}" role="tab" aria-selected="${state.selectedCategory === c ? "true" : "false"}">${c}</button>
        `),
        showOffers ? `<button type="button" class="filter-pill filter-pill-offer ${state.selectedCategory === "ساعات العروض" ? "active" : ""}" data-category="ساعات العروض" role="tab" aria-selected="${state.selectedCategory === "ساعات العروض" ? "true" : "false"}">✦ ساعات العروض</button>` : ""
      ].join("");
    }

    function getProductGallery(item) {
      if (!item) return [];
      const list = [];
      const seen = new Set();
      const pushImg = (url, label) => {
        const clean = String(url || "").trim();
        if (!clean || seen.has(clean)) return;
        seen.add(clean);
        list.push({ url: clean, label: label || "" });
      };
      if (Array.isArray(item.images)) {
        item.images.forEach((im) => {
          if (typeof im === "string") pushImg(im, "");
          else if (im && im.url) pushImg(im.url, im.label || "");
        });
      }
      if (item.image) pushImg(item.image, "");
      if (Array.isArray(item.colors)) {
        item.colors.forEach((c) => {
          if (c && c.imageUrl) pushImg(c.imageUrl, c.name || "");
        });
      }
      if (Array.isArray(item.options)) {
        item.options.forEach((grp) => {
          if (grp && Array.isArray(grp.values)) {
            grp.values.forEach((v) => {
              if (v && v.imageUrl) pushImg(v.imageUrl, v.label || "");
            });
          }
        });
      }
      return list;
    }

    function getProductSelection(item) {
      if (!state.productSelections[item.id]) {
        const sel = { colorIdx: -1, optionIdxByGroup: {}, activeImage: item.image };
        if (item.colors && item.colors.length) {
          const matchIdx = item.colors.findIndex((c) => c.imageUrl && c.imageUrl === item.image);
          sel.colorIdx = matchIdx >= 0 ? matchIdx : -1;
        }
        state.productSelections[item.id] = sel;
      }
      return state.productSelections[item.id];
    }

    function resolveActivePrice(item, sel) {
      let price = item.price || "";
      if (item.options && sel && sel.optionIdxByGroup) {
        item.options.forEach((grp, gi) => {
          const vi = sel.optionIdxByGroup[gi];
          if (vi !== undefined && grp.values[vi] && grp.values[vi].price) {
            price = grp.values[vi].price;
          }
        });
      }
      return price;
    }

    
    /* =========================================================================
       DUAL CURRENCY (USD + SYP) IN THMANYAH FONT & GLOBAL BRIDGE FOR COMMERCE.JS
       ========================================================================= */
    function getExchangeRate() {
      const s = getActiveSettings();
      const raw = Number(s.exchangeRate || s.usdToSyp || 11500);
      return Number.isFinite(raw) && raw > 0 ? raw : 11500;
    }

    function extractUsdNumeric(priceStr) {
      if (typeof priceStr === "number" && Number.isFinite(priceStr)) return priceStr;
      const cleaned = String(priceStr || "").replace(/,/g, "");
      const m = cleaned.match(/(\d+(?:\.\d+)?)/);
      return m ? parseFloat(m[1]) : 0;
    }

    function formatSypFromUsd(usdAmount) {
      const rate = getExchangeRate();
      const syp = Math.round((Number(usdAmount) || 0) * rate);
      if (!syp) return "";
      return `${syp.toLocaleString("en-US")} ل.س`;
    }

    function formatDualPriceHtml(priceStr, isModal = false) {
      const usdVal = extractUsdNumeric(priceStr);
      const sypText = usdVal > 0 ? formatSypFromUsd(usdVal) : "";
      if (isModal) {
        return `
          <div class="product-price-dual">
            <div id="pm-price" class="product-price" style="font-size:1.65rem;">${priceStr}</div>
            ${sypText ? `<div id="pm-price-syp" class="modal-price-syp">${sypText}</div>` : `<div id="pm-price-syp" class="modal-price-syp"></div>`}
          </div>
        `;
      }
      return `
        <div class="product-price-dual">
          <span class="product-price">${priceStr}</span>
          ${sypText ? `<span class="product-price-syp">${sypText}</span>` : ""}
        </div>
      `;
    }

    window.ALFARES_APP = {
      getState: () => state,
      getActiveSettings: () => getActiveSettings(),
      getExchangeRate,
      extractUsdNumeric,
      formatSypFromUsd,
      getProductSelection: (item) => getProductSelection(item),
      getProductGallery: (item) => getProductGallery(item),
      resolveActivePrice: (item, sel) => resolveActivePrice(item, sel),
      showCopyToast: (msg) => showCopyToast(msg),
      copyTextToClipboard: (txt) => copyTextToClipboard(txt),
      ensureQalamFontLoaded,
      preloadQalamFont,
      isMusicEnabled,
      syncScrollLock: () => scrollLockManager.sync(),
      getShippingCarriers: () => (state.data.shipping && Array.isArray(state.data.shipping.carriers)) ? state.data.shipping.carriers : [],
      dismissSplashForMagicLink: () => {
        const splash = document.getElementById("splash-curtain");
        if (splash) splash.classList.add("hidden-curtain");
        document.body.classList.remove("splash-active"); document.documentElement.classList.remove("splash-locked"); scrollLockManager.sync();
      },
      openProductModal: (id) => openProductModal(id),
      getWhatsAppNumber: () => getWhatsAppNumber(),
      getProducts: () => (state.data && Array.isArray(state.data.products)) ? state.data.products : [],
      getData: () => state.data,
      getProductColorsList: (item) => getProductColorsList(item),
      workerBase: API_CONFIG.BASE_URL
    };

    function renderProductCardHtml(item) {
      const miniSpecs = Object.values(item.specs || {}).slice(0, 2);
      const isOffer = isOfferWatch(item);
      const offerBadgeText = isOffer ? getOfferBadgeText(item) : "";
      const hasOldPrice = Boolean(item.oldPrice && String(item.oldPrice).trim() !== "");
      const sel = getProductSelection(item);
      const gallery = getProductGallery(item);
      const displayImg = sel.activeImage || item.image || (gallery[0] && gallery[0].url) || "";
      const displayPrice = resolveActivePrice(item, sel);
      const imgCount = gallery.length;
      const activeImgIdx = Math.max(0, gallery.findIndex((g) => g.url === displayImg));
      const hasColors = item.colors && item.colors.length > 0;
      const hasOptions = item.options && item.options.length > 0;
      const activeColorName = hasColors && sel.colorIdx >= 0 && item.colors[sel.colorIdx] ? item.colors[sel.colorIdx].name : "";

      const variantsHtml = (hasColors || hasOptions) ? `
        <div class="card-variant-strip">
          ${hasColors ? `
            <div class="card-swatches-row">
              <span class="card-swatch-label">${activeColorName ? `اللون: ${activeColorName}` : "الألوان:"}</span>
              ${item.colors.map((c, ci) => `
                <button type="button"
                  class="color-swatch-btn ${sel.colorIdx === ci ? "active" : ""}"
                  style="background:${c.hex || "#1a1a1a"};"
                  title="${(c.name || "").replace(/"/g, "&quot;")}"
                  aria-label="${(c.name || "لون").replace(/"/g, "&quot;")}"
                  data-card-color="${item.id}"
                  data-color-idx="${ci}"></button>
              `).join("")}
            </div>
          ` : ""}
          ${hasOptions ? `
            <div class="card-options-row">
              ${item.options[0].values.slice(0, 4).map((v, vi) => `
                <button type="button"
                  class="option-pill-btn ${sel.optionIdxByGroup[0] === vi ? "active" : ""}"
                  data-card-opt="${item.id}"
                  data-group-idx="0"
                  data-val-idx="${vi}">${v.label}</button>
              `).join("")}
            </div>
          ` : ""}
        </div>
      ` : "";

      return `
        <article class="product-card liquid-glass${isOffer ? " is-offer-card" : ""}" data-product-id="${item.id}">
          <div class="product-media${imgCount > 1 ? " is-swipeable" : ""}" data-card-swipe-pid="${item.id}">
            <span class="product-cat-badge">${item.category}</span>
            ${isOffer ? `
              <span class="product-offer-badge">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2l2.35 5.26L20 8.27l-4.12 3.87L16.94 18 12 15.17 7.06 18l1.06-5.86L4 8.27l5.65-1.01L12 2z"/>
                </svg>
                <span>${offerBadgeText}</span>
              </span>
            ` : ""}
            <span class="product-ref-badge">${item.ref}</span>
            ${imgCount > 1 ? `<span class="product-img-count-badge font-num">${imgCount} صور</span>` : ""}
            <img src="${displayImg}" alt="${item.name}" loading="lazy" decoding="async">
            ${imgCount > 1 ? `
              <div class="card-swipe-dots" aria-hidden="true">
                ${gallery.slice(0, 6).map((_, gi) => `<span class="card-swipe-dot ${gi === activeImgIdx ? "active" : ""}"></span>`).join("")}
              </div>
            ` : ""}
          </div>
          <div class="product-body">
            <h3 class="product-title">${item.name}</h3>
            <div class="product-subtitle-en">${item.nameEn}</div>
            <div class="product-specs-mini">
              ${miniSpecs.map((s) => `<span class="spec-chip">${s}</span>`).join("")}
            </div>
            ${variantsHtml}
            <div class="product-footer">
              <div class="product-price-wrap">
                <span class="product-price-label${isOffer ? " offer-label" : ""}">${isOffer ? "سعر العرض" : "السعر التقريبي"}</span>
                <div class="product-price-row">
                  ${formatDualPriceHtml(displayPrice, false)}
                  ${hasOldPrice ? `<span class="product-old-price">${item.oldPrice}</span>` : ""}
                </div>
              </div>
              <div class="product-card-btns">
                <button type="button" class="product-cart-btn" data-quick-add-cart="${item.id}" title="أضف إلى السلة" aria-label="أضف إلى السلة">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                </button>
                <button type="button" class="product-detail-btn" data-open-product="${item.id}">
                  التفاصيل والطلب
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }

    function handleCardVariantClick(e) {
      const colorBtn = e.target.closest("[data-card-color]");
      if (colorBtn) {
        e.stopPropagation();
        const pid = colorBtn.dataset.cardColor;
        const ci = Number(colorBtn.dataset.colorIdx);
        const item = (state.data.products || []).find((p) => p.id === pid);
        if (!item || !item.colors || !item.colors[ci]) return;
        const sel = getProductSelection(item);
        sel.colorIdx = ci;
        if (item.colors[ci].imageUrl) sel.activeImage = item.colors[ci].imageUrl;
        updateProductCardsInDOM(item);
        return true;
      }
      const optBtn = e.target.closest("[data-card-opt]");
      if (optBtn) {
        e.stopPropagation();
        const pid = optBtn.dataset.cardOpt;
        const gi = Number(optBtn.dataset.groupIdx);
        const vi = Number(optBtn.dataset.valIdx);
        const item = (state.data.products || []).find((p) => p.id === pid);
        if (!item || !item.options || !item.options[gi] || !item.options[gi].values[vi]) return;
        const sel = getProductSelection(item);
        sel.optionIdxByGroup[gi] = vi;
        const val = item.options[gi].values[vi];
        if (val.imageUrl) sel.activeImage = val.imageUrl;
        updateProductCardsInDOM(item);
        return true;
      }
      return false;
    }

    function updateProductCardsInDOM(item) {
      const sel = getProductSelection(item);
      const nextImg = sel.activeImage || item.image;
      const nextPrice = resolveActivePrice(item, sel);
      document.querySelectorAll(`.product-card[data-product-id="${CSS.escape(item.id)}"]`).forEach((card) => {
        const imgEl = card.querySelector(".product-media img");
        if (imgEl && imgEl.getAttribute("src") !== nextImg) {
          imgEl.classList.add("img-switching");
          setTimeout(() => {
            imgEl.src = nextImg;
            imgEl.classList.remove("img-switching");
          }, 120);
        }
        const priceEl = card.querySelector(".product-price");
        if (priceEl && nextPrice) priceEl.textContent = nextPrice;
        card.querySelectorAll("[data-card-color]").forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.colorIdx) === sel.colorIdx);
        });
        const lbl = card.querySelector(".card-swatch-label");
        if (lbl && item.colors && sel.colorIdx >= 0 && item.colors[sel.colorIdx]) {
          lbl.textContent = `اللون: ${item.colors[sel.colorIdx].name}`;
        }
        card.querySelectorAll("[data-card-opt]").forEach((b) => {
          const gi = Number(b.dataset.groupIdx);
          const vi = Number(b.dataset.valIdx);
          b.classList.toggle("active", sel.optionIdxByGroup[gi] === vi);
        });
        const gallery = getProductGallery(item);
        const activeIdx = Math.max(0, gallery.findIndex((g) => g.url === nextImg));
        card.querySelectorAll(".card-swipe-dot").forEach((dot, di) => {
          dot.classList.toggle("active", di === activeIdx);
        });
      });
    }

    function bindCardImageSwipes(container) {
      if (!container) return;
      container.querySelectorAll(".product-media.is-swipeable").forEach((mediaEl) => {
        if (mediaEl.dataset.swipeBound) return;
        mediaEl.dataset.swipeBound = "1";
        let startX = 0, startY = 0, tracking = false;

        mediaEl.addEventListener("touchstart", (e) => {
          if (!e.touches || e.touches.length !== 1) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          tracking = true;
        }, { passive: true });

        mediaEl.addEventListener("touchend", (e) => {
          if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
          tracking = false;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) < 34 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
          const pid = mediaEl.dataset.cardSwipePid;
          const item = (state.data.products || []).find((p) => p.id === pid);
          if (!item) return;
          const gallery = getProductGallery(item);
          if (gallery.length < 2) return;
          const sel = getProductSelection(item);
          const curIdx = Math.max(0, gallery.findIndex((g) => g.url === (sel.activeImage || item.image)));
          const nextIdx = dx < 0
            ? (curIdx + 1) % gallery.length
            : (curIdx - 1 + gallery.length) % gallery.length;
          sel.activeImage = gallery[nextIdx].url;
          updateProductCardsInDOM(item);
        }, { passive: true });
      });
    }

    /* ==================== DOMAIN FAVICON FALLBACK ==================== */
    const FALLBACK_DOMAIN_LOGO_URL = "https://lh3.googleusercontent.com/d/1jThM2jvCOSfFggr7nPjZvooL1AlC66o6";
    (function initDomainFaviconFallback() {
      const testImg = new Image();
      testImg.onerror = () => {
        ["site-favicon", "site-shortcut-icon", "site-apple-icon"].forEach((id) => {
          const linkEl = document.getElementById(id);
          if (linkEl) linkEl.setAttribute("href", FALLBACK_DOMAIN_LOGO_URL);
        });
      };
      testImg.src = "./ALFARES-icon.jpg";
    })();

    /* ==================== WATCHES SEARCH & MULTI-FILTER ENGINE ==================== */
    const COLOR_KEYWORD_MAP = [
      { name: "ذهبي", hex: "#D4AF37", keywords: ["ذهبي", "ذهبيه", "ذهبية", "ذهب", "gold", "golden"] },
      { name: "فضي", hex: "#C8CDD4", keywords: ["فضي", "فضيه", "فضية", "سيلفر", "silver", "ستيل", "ستانلس"] },
      { name: "أسود", hex: "#1B1B1E", keywords: ["اسود", "أسود", "سوداء", "black", "مطفي"] },
      { name: "عنابي", hex: "#6E1322", keywords: ["عنابي", "عنابية", "برغندي", "burgundy", "خمرى", "خمري"] },
      { name: "شامبانيا", hex: "#E6CFA0", keywords: ["شامبانيا", "شمبانيا", "champagne", "بيج", "كريمي"] },
      { name: "بني / ماهوغني", hex: "#5C3322", keywords: ["بني", "ماهوغني", "إسبريسو", "اسبريسو", "جلد", "brown", "espresso", "mahogany"] },
      { name: "أزرق", hex: "#1E4C8A", keywords: ["ازرق", "أزرق", "كحلي", "blue", "navy"] },
      { name: "أخضر", hex: "#1F5B3C", keywords: ["اخضر", "أخضر", "زيتي", "زمردي", "green", "emerald"] },
      { name: "أبيض", hex: "#F4F4F2", keywords: ["ابيض", "أبيض", "لؤلؤي", "white"] },
      { name: "روز غولد", hex: "#C88A78", keywords: ["روز", "نحاسي", "rose gold", "rosegold"] },
      { name: "رمادي", hex: "#6E737B", keywords: ["رمادي", "رصاصي", "تيتانيوم", "grey", "gray"] }
    ];

    function normalizeSearchText(str) {
      return String(str || "")
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي")
        .replace(/پ/g, "ب")
        .replace(/\s+/g, " ")
        .trim();
    }

    function escapeFilterHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function parseWatchPriceNumber(priceStr) {
      if (priceStr === null || priceStr === undefined) return NaN;
      const cleaned = String(priceStr)
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
        .replace(/,/g, "")
        .replace(/[^0-9.]/g, "");
      if (!cleaned) return NaN;
      const num = parseFloat(cleaned);
      return Number.isFinite(num) ? num : NaN;
    }

    function detectCatalogCurrency(products) {
      for (const p of products || []) {
        const s = String(p.price || "").trim();
        if (!s) continue;
        if (s.includes("$")) return "$";
        if (s.includes("ل.س") || s.includes("SYP")) return "ل.س";
        if (s.includes("€")) return "€";
        if (s.includes("ر.س")) return "ر.س";
      }
      return "$";
    }

    function getProductAllPrices(item) {
      const nums = [];
      const base = parseWatchPriceNumber(item && item.price);
      if (Number.isFinite(base)) nums.push(base);
      if (item && Array.isArray(item.options)) {
        item.options.forEach((grp) => {
          (grp.values || []).forEach((v) => {
            const vn = parseWatchPriceNumber(v && v.price);
            if (Number.isFinite(vn)) nums.push(vn);
          });
        });
      }
      return nums;
    }

    function getProductColorsList(item) {
      const result = [];
      const seen = new Set();
      if (item && Array.isArray(item.colors) && item.colors.length) {
        item.colors.forEach((c) => {
          const name = String((c && c.name) || "").trim();
          if (!name) return;
          const key = normalizeSearchText(name);
          if (!seen.has(key)) {
            seen.add(key);
            result.push({ name, hex: (c && c.hex) || "#D4AF37" });
          }
        });
      }
      const haystack = normalizeSearchText([
        item && item.name,
        item && item.nameEn,
        item && item.description,
        ...Object.values((item && item.specs) || {})
      ].join(" "));
      COLOR_KEYWORD_MAP.forEach((entry) => {
        const key = normalizeSearchText(entry.name);
        if (seen.has(key)) return;
        if (entry.keywords.some((kw) => haystack.includes(normalizeSearchText(kw)))) {
          seen.add(key);
          result.push({ name: entry.name, hex: entry.hex });
        }
      });
      return result;
    }

    function getProductSearchCorpus(item) {
      const parts = [
        item.name,
        item.nameEn,
        item.ref,
        item.category,
        item.price,
        item.oldPrice,
        item.offerBadge,
        item.description,
        isOfferWatch(item) ? "عرض عروض خصم تخفيض ساعات العروض" : ""
      ];
      if (item.specs && typeof item.specs === "object") {
        Object.entries(item.specs).forEach(([k, v]) => {
          parts.push(k, v);
        });
      }
      if (Array.isArray(item.colors)) {
        item.colors.forEach((c) => { if (c && c.name) parts.push(c.name); });
      }
      if (Array.isArray(item.options)) {
        item.options.forEach((g) => {
          if (g && g.name) parts.push(g.name);
          (g && g.values || []).forEach((v) => {
            if (v && v.label) parts.push(v.label);
            if (v && v.price) parts.push(v.price);
          });
        });
      }
      getProductColorsList(item).forEach((c) => parts.push(c.name));
      return normalizeSearchText(parts.join(" "));
    }

    function getActiveFilterCount() {
      const f = state.productFilters;
      let count = 0;
      count += f.categories.length;
      if (f.onlyOffers) count += 1;
      count += f.colors.length;
      if (String(f.priceMin).trim() !== "" || String(f.priceMax).trim() !== "") count += 1;
      Object.values(f.specs || {}).forEach((arr) => {
        if (Array.isArray(arr)) count += arr.length;
      });
      return count;
    }

    function getFilteredProducts() {
      const all = state.data.products || [];
      const f = state.productFilters;
      const qNorm = normalizeSearchText(state.productSearchQuery);
      const qTerms = qNorm ? qNorm.split(" ").filter(Boolean) : [];
      const minVal = parseWatchPriceNumber(f.priceMin);
      const maxVal = parseWatchPriceNumber(f.priceMax);
      const hasMin = Number.isFinite(minVal);
      const hasMax = Number.isFinite(maxVal);

      return all.filter((item) => {
        // 1. Category / Offers filter
        if (f.categories.length > 0 && f.onlyOffers) {
          if (!f.categories.includes(item.category) && !isOfferWatch(item)) return false;
        } else if (f.categories.length > 0) {
          if (!f.categories.includes(item.category)) return false;
        } else if (f.onlyOffers) {
          if (!isOfferWatch(item)) return false;
        } else if (state.selectedCategory && state.selectedCategory !== "الكل") {
          if (state.selectedCategory === "ساعات العروض") {
            if (!isOfferWatch(item)) return false;
          } else if (item.category !== state.selectedCategory) {
            return false;
          }
        }

        // 2. Budget / Price range filter
        if (hasMin || hasMax) {
          const prices = getProductAllPrices(item);
          if (!prices.length) return false;
          const matchesBudget = prices.some((p) => {
            if (hasMin && p < minVal) return false;
            if (hasMax && p > maxVal) return false;
            return true;
          });
          if (!matchesBudget) return false;
        }

        // 3. Multi-select Color filter
        if (f.colors.length > 0) {
          const itemColorKeys = new Set(getProductColorsList(item).map((c) => normalizeSearchText(c.name)));
          const matchesColor = f.colors.some((selColor) => itemColorKeys.has(normalizeSearchText(selColor)));
          if (!matchesColor) return false;
        }

        // 4. Multi-select Specs & Options filter
        const specEntries = Object.entries(f.specs || {}).filter(([, vals]) => Array.isArray(vals) && vals.length > 0);
        for (const [specKey, selectedVals] of specEntries) {
          const itemVals = [];
          if (item.specs && item.specs[specKey]) {
            itemVals.push(String(item.specs[specKey]).trim());
          }
          if (Array.isArray(item.options)) {
            item.options.forEach((g) => {
              if (g && g.name === specKey) {
                (g.values || []).forEach((v) => {
                  if (v && v.label) itemVals.push(String(v.label).trim());
                });
              }
            });
          }
          const matchesSpec = selectedVals.some((sv) => itemVals.includes(sv));
          if (!matchesSpec) return false;
        }

        // 5. Full-text Search filter
        if (qTerms.length > 0) {
          const corpus = getProductSearchCorpus(item);
          if (!qTerms.every((term) => corpus.includes(term))) return false;
        }

        return true;
      });
    }

    function syncTopCategoryPillsUI() {
      const filterWrap = document.getElementById("product-filters");
      if (!filterWrap) return;
      const f = state.productFilters;
      const hasMulti = f.categories.length > 0 || f.onlyOffers;
      filterWrap.querySelectorAll(".filter-pill").forEach((pill) => {
        const cat = pill.dataset.category;
        let isActive = false;
        if (hasMulti) {
          isActive = (cat === "ساعات العروض" && f.onlyOffers) || f.categories.includes(cat);
        } else {
          isActive = cat === state.selectedCategory;
        }
        pill.classList.toggle("active", isActive);
        pill.setAttribute("aria-selected", isActive ? "true" : "false");
      });
    }

    function updateFilterBadgeAndBar(filteredCount, totalCount) {
      const count = getActiveFilterCount();
      const badge = document.getElementById("product-filter-badge");
      const openBtn = document.getElementById("product-filter-open-btn");
      if (badge) {
        badge.textContent = String(count);
        badge.classList.toggle("visible", count > 0);
      }
      if (openBtn) {
        openBtn.classList.toggle("has-active", count > 0);
      }

      const applyBtn = document.getElementById("fm-apply-btn");
      if (applyBtn) {
        applyBtn.innerHTML = `<span>عرض النتائج</span> <span class="font-num">(${filteredCount})</span> <span>${filteredCount === 1 ? "ساعة" : "ساعات"}</span>`;
      }

      const bar = document.getElementById("active-filters-bar");
      if (!bar) return;
      const f = state.productFilters;
      const hasQuery = String(state.productSearchQuery || "").trim() !== "";
      const hasAny = count > 0 || hasQuery;

      bar.classList.toggle("visible", hasAny);
      if (!hasAny) {
        bar.innerHTML = "";
        return;
      }

      const currency = detectCatalogCurrency(state.data.products || []);
      const chips = [];
      if (hasQuery) {
        chips.push(`<button type="button" class="active-filter-chip" data-remove-filter="search">بحث: «${escapeFilterHtml(state.productSearchQuery.trim())}» <span aria-hidden="true">×</span></button>`);
      }
      f.categories.forEach((cat) => {
        chips.push(`<button type="button" class="active-filter-chip" data-remove-filter="category" data-val="${escapeFilterHtml(cat)}">الصنف: ${escapeFilterHtml(cat)} <span aria-hidden="true">×</span></button>`);
      });
      if (f.onlyOffers) {
        chips.push(`<button type="button" class="active-filter-chip" data-remove-filter="offers">✦ ساعات العروض <span aria-hidden="true">×</span></button>`);
      }
      if (String(f.priceMin).trim() !== "" || String(f.priceMax).trim() !== "") {
        const minTxt = String(f.priceMin).trim() !== "" ? `${currency}${f.priceMin}` : "أي سعر";
        const maxTxt = String(f.priceMax).trim() !== "" ? `${currency}${f.priceMax}` : "بدون حد";
        chips.push(`<button type="button" class="active-filter-chip" data-remove-filter="price">الميزانية: ${escapeFilterHtml(minTxt)} — ${escapeFilterHtml(maxTxt)} <span aria-hidden="true">×</span></button>`);
      }
      f.colors.forEach((col) => {
        chips.push(`<button type="button" class="active-filter-chip" data-remove-filter="color" data-val="${escapeFilterHtml(col)}">اللون: ${escapeFilterHtml(col)} <span aria-hidden="true">×</span></button>`);
      });
      Object.entries(f.specs || {}).forEach(([k, vals]) => {
        (vals || []).forEach((v) => {
          chips.push(`<button type="button" class="active-filter-chip" data-remove-filter="spec" data-key="${escapeFilterHtml(k)}" data-val="${escapeFilterHtml(v)}">${escapeFilterHtml(k)}: ${escapeFilterHtml(v)} <span aria-hidden="true">×</span></button>`);
        });
      });

      bar.innerHTML = `
        <span class="active-results-count">النتائج: <span class="font-num">${filteredCount}</span> من أصل <span class="font-num">${totalCount}</span></span>
        ${chips.join("")}
        <button type="button" class="active-filter-clear-all" data-remove-filter="all">مسح الكل</button>
      `;
    }

    function resetAllProductFilters() {
      state.selectedCategory = "الكل";
      state.productSearchQuery = "";
      state.productFilters = {
        categories: [],
        onlyOffers: false,
        colors: [],
        priceMin: "",
        priceMax: "",
        specs: {}
      };
      const searchInput = document.getElementById("product-search-input");
      const clearBtn = document.getElementById("product-search-clear");
      if (searchInput) searchInput.value = "";
      if (clearBtn) clearBtn.classList.remove("visible");
      syncTopCategoryPillsUI();
      renderProducts();
      if (document.getElementById("filter-modal").classList.contains("open")) {
        renderFilterModalContent();
      }
    }

    function renderFilterModalContent() {
      const wrap = document.getElementById("fm-sections");
      if (!wrap) return;
      const all = state.data.products || [];
      const f = state.productFilters;
      const cats = getStoreCategories();
      const currency = detectCatalogCurrency(all);

      // Compute price range across catalog
      const allPrices = all.flatMap((p) => getProductAllPrices(p));
      const minCatalog = allPrices.length ? Math.floor(Math.min(...allPrices)) : 0;
      const maxCatalog = allPrices.length ? Math.ceil(Math.max(...allPrices)) : 0;

      // Dynamic budget presets
      const budgetPresets = [];
      if (allPrices.length >= 2 && maxCatalog > minCatalog) {
        const span = maxCatalog - minCatalog;
        const t1 = Math.round(minCatalog + span * 0.35);
        const t2 = Math.round(minCatalog + span * 0.7);
        budgetPresets.push(
          { label: `حتى ${currency}${t1}`, min: "", max: String(t1) },
          { label: `${currency}${t1} — ${currency}${t2}`, min: String(t1), max: String(t2) },
          { label: `أكثر من ${currency}${t2}`, min: String(t2), max: "" }
        );
      }

      // Dynamic color catalog
      const colorMap = new Map();
      all.forEach((p) => {
        getProductColorsList(p).forEach((c) => {
          const k = normalizeSearchText(c.name);
          if (!colorMap.has(k)) colorMap.set(k, c);
        });
      });
      const colorOptions = Array.from(colorMap.values());

      // Dynamic specs & options catalog
      const specsMap = new Map();
      all.forEach((p) => {
        if (p.specs && typeof p.specs === "object") {
          Object.entries(p.specs).forEach(([k, v]) => {
            const key = String(k || "").trim();
            const val = String(v || "").trim();
            if (!key || !val) return;
            if (!specsMap.has(key)) specsMap.set(key, new Set());
            specsMap.get(key).add(val);
          });
        }
        if (Array.isArray(p.options)) {
          p.options.forEach((g) => {
            const key = String((g && g.name) || "").trim();
            if (!key) return;
            if (!specsMap.has(key)) specsMap.set(key, new Set());
            (g.values || []).forEach((v) => {
              const val = String((v && v.label) || "").trim();
              if (val) specsMap.get(key).add(val);
            });
          });
        }
      });

      const sectionsHtml = [];

      // Section 1: Categories (multi-select)
      sectionsHtml.push(`
        <div class="fm-group">
          <div class="fm-group-head">
            <h4 class="fm-group-title">الصنف / التصنيف</h4>
            <span class="fm-group-hint">يمكنك اختيار أكثر من تصنيف</span>
          </div>
          <div class="fm-chips">
            ${cats.map((cat) => `
              <button type="button" class="fm-chip ${f.categories.includes(cat) ? "selected" : ""}" data-fm-cat="${escapeFilterHtml(cat)}">${escapeFilterHtml(cat)}</button>
            `).join("")}
            <button type="button" class="fm-chip ${f.onlyOffers ? "selected" : ""}" data-fm-offers="1">✦ ساعات العروض</button>
          </div>
        </div>
      `);

      // Section 2: Budget / Price Range
      sectionsHtml.push(`
        <div class="fm-group">
          <div class="fm-group-head">
            <h4 class="fm-group-title">اختيار الميزانية (السعر)</h4>
            ${allPrices.length ? `<span class="fm-group-hint">المتوفر: ${currency}${minCatalog} — ${currency}${maxCatalog}</span>` : ""}
          </div>
          <div class="fm-budget-grid">
            <div class="fm-field">
              <label for="fm-price-min">المبلغ الابتدائي (من)</label>
              <div class="fm-input-box">
                <span class="fm-currency-tag">${escapeFilterHtml(currency)}</span>
                <input id="fm-price-min" type="number" min="0" step="any" inputmode="decimal" placeholder="${allPrices.length ? minCatalog : "0"}" value="${escapeFilterHtml(f.priceMin)}">
              </div>
            </div>
            <div class="fm-field">
              <label for="fm-price-max">المبلغ النهائي (إلى)</label>
              <div class="fm-input-box">
                <span class="fm-currency-tag">${escapeFilterHtml(currency)}</span>
                <input id="fm-price-max" type="number" min="0" step="any" inputmode="decimal" placeholder="${allPrices.length ? maxCatalog : "500"}" value="${escapeFilterHtml(f.priceMax)}">
              </div>
            </div>
          </div>
          ${budgetPresets.length ? `
            <div class="fm-chips">
              ${budgetPresets.map((bp) => {
                const isSel = String(f.priceMin) === bp.min && String(f.priceMax) === bp.max;
                return `<button type="button" class="fm-chip ${isSel ? "selected" : ""}" data-fm-budget-min="${escapeFilterHtml(bp.min)}" data-fm-budget-max="${escapeFilterHtml(bp.max)}">${escapeFilterHtml(bp.label)}</button>`;
              }).join("")}
            </div>
          ` : ""}
        </div>
      `);

      // Section 3: Colors (multi-select)
      if (colorOptions.length) {
        sectionsHtml.push(`
          <div class="fm-group">
            <div class="fm-group-head">
              <h4 class="fm-group-title">اللون</h4>
              <span class="fm-group-hint">يمكنك اختيار أكثر من لون</span>
            </div>
            <div class="fm-chips">
              ${colorOptions.map((col) => {
                const isSel = f.colors.includes(col.name);
                return `
                  <button type="button" class="fm-chip ${isSel ? "selected" : ""}" data-fm-color="${escapeFilterHtml(col.name)}">
                    <span class="fm-color-dot" style="background:${escapeFilterHtml(col.hex)};"></span>
                    <span>${escapeFilterHtml(col.name)}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `);
      }

      // Section 4+: Dynamic Specifications (multi-select per spec)
      Array.from(specsMap.entries()).forEach(([specKey, valSet]) => {
        const vals = Array.from(valSet);
        if (vals.length < 2) return;
        const selectedForKey = (f.specs && f.specs[specKey]) || [];
        sectionsHtml.push(`
          <div class="fm-group">
            <div class="fm-group-head">
              <h4 class="fm-group-title">${escapeFilterHtml(specKey)}</h4>
              <span class="fm-group-hint">تحديد متعدد</span>
            </div>
            <div class="fm-chips">
              ${vals.map((val) => `
                <button type="button" class="fm-chip ${selectedForKey.includes(val) ? "selected" : ""}" data-fm-spec-key="${escapeFilterHtml(specKey)}" data-fm-spec-val="${escapeFilterHtml(val)}">${escapeFilterHtml(val)}</button>
              `).join("")}
            </div>
          </div>
        `);
      });

      wrap.innerHTML = sectionsHtml.join("");

      // Bind live price inputs inside modal
      const minInput = document.getElementById("fm-price-min");
      const maxInput = document.getElementById("fm-price-max");
      const onPriceInput = () => {
        state.productFilters.priceMin = minInput ? minInput.value.trim() : "";
        state.productFilters.priceMax = maxInput ? maxInput.value.trim() : "";
        wrap.querySelectorAll("[data-fm-budget-min]").forEach((btn) => {
          const isSel = btn.dataset.fmBudgetMin === state.productFilters.priceMin && btn.dataset.fmBudgetMax === state.productFilters.priceMax;
          btn.classList.toggle("selected", isSel);
        });
        renderProducts();
      };
      if (minInput) minInput.addEventListener("input", onPriceInput);
      if (maxInput) maxInput.addEventListener("input", onPriceInput);

      updateFilterBadgeAndBar(getFilteredProducts().length, all.length);
    }

    function openFilterModal() {
      // Sync single top-bar category selection into modal categories on open if modal categories are empty
      if (state.productFilters.categories.length === 0 && !state.productFilters.onlyOffers && state.selectedCategory && state.selectedCategory !== "الكل") {
        if (state.selectedCategory === "ساعات العروض") {
          state.productFilters.onlyOffers = true;
        } else {
          state.productFilters.categories = [state.selectedCategory];
        }
      }
      renderFilterModalContent();
      document.getElementById("filter-modal").classList.add("open");
      document.body.classList.add("modal-open");
    }

    function renderProducts() {
      const grid = document.getElementById("products-grid");
      const all = state.data.products || [];
      const filtered = getFilteredProducts();

      updateFilterBadgeAndBar(filtered.length, all.length);

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="products-empty-state liquid-glass">
            <div class="glass-refract-layer"></div>
            <h3>لا توجد ساعات مطابقة لبحثك حالياً</h3>
            <p>جرّب تعديل كلمات البحث أو توسيع نطاق الميزانية والمواصفات المختارة لاستعراض بقية ساعات الفارس.</p>
            <button type="button" class="products-search-btn" data-reset-products-filters="1">عرض جميع الساعات</button>
          </div>
        `;
        bindGlassPointerEffects(grid);
        return;
      }

      grid.innerHTML = filtered.map((item) => renderProductCardHtml(item)).join("");
      bindGlassPointerEffects(grid);
      bindCardImageSwipes(grid);
    }

    function renderOffers() {
      const grid = document.getElementById("offers-grid");
      if (!grid) return;
      const offers = (state.data.products || []).filter((p) => isOfferWatch(p));
      if (!offers.length) {
        grid.innerHTML = `<div class="offers-empty-state liquid-glass">لا توجد عروض نشطة حالياً — ترقّبوا عروضنا الحصرية القادمة قريباً.</div>`;
        bindGlassPointerEffects(grid);
        return;
      }
      grid.innerHTML = offers.map((item) => renderProductCardHtml(item)).join("");
      bindGlassPointerEffects(grid);
      bindCardImageSwipes(grid);
    }

    let copyToastTimer = null;

    function buildWatchOrderMessage(item) {
      const s = getActiveSettings();
      const brandAr = String(s.brandNameAr || s.brand_name_ar || "شركة الفارس").trim();
      const sel = getProductSelection(item);
      const activePrice = resolveActivePrice(item, sel);
      const lines = [
        `مرحباً ${brandAr}، أرغب بطلب أو الاستفسار عن الساعة التالية:`,
        `• اسم الساعة: ${item.name || ""}${item.nameEn ? ` (${item.nameEn})` : ""}`
      ];
      if (item.ref) {
        lines.push(`• رمز الموديل: ${item.ref}`);
      }
      if (item.colors && sel.colorIdx >= 0 && item.colors[sel.colorIdx] && item.colors[sel.colorIdx].name) {
        lines.push(`• اللون المختار: ${item.colors[sel.colorIdx].name}`);
      }
      if (item.options && item.options.length) {
        item.options.forEach((grp, gi) => {
          const vi = sel.optionIdxByGroup[gi];
          if (vi !== undefined && grp.values[vi]) {
            lines.push(`• ${grp.name}: ${grp.values[vi].label}`);
          }
        });
      }
      if (isOfferWatch(item)) {
        lines.push(`• العرض: ${getOfferBadgeText(item)}`);
        if (item.oldPrice) {
          lines.push(`• السعر قبل الخصم: ${item.oldPrice}`);
        }
        if (activePrice) {
          lines.push(`• سعر العرض: ${activePrice}`);
        }
      } else if (activePrice) {
        lines.push(`• السعر: ${activePrice}`);
      }
      lines.push(`• رابط الصفحة: ${window.location.href}`);
      return lines.join("\n");
    }

    function copyTextToClipboard(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
        return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
      }
      return Promise.resolve(fallbackCopyText(text));
    }

    function fallbackCopyText(text) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);
        document.execCommand("copy");
        document.body.removeChild(textarea);
        return true;
      } catch (err) {
        return false;
      }
    }

    function showCopyToast(message) {
      const toast = document.getElementById("copy-toast");
      const toastText = document.getElementById("copy-toast-text");
      if (!toast || !toastText) return;
      toastText.textContent = message;
      toast.classList.add("show");
      if (copyToastTimer) clearTimeout(copyToastTimer);
      copyToastTimer = setTimeout(() => {
        toast.classList.remove("show");
      }, 3200);
    }

    function handleWhatsAppOrder(item) {
      const message = buildWatchOrderMessage(item);
      const whatsappUrl = `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }

    function handleInstagramOrder(item) {
      const message = buildWatchOrderMessage(item);
      copyTextToClipboard(message);
      showCopyToast("تم نسخ تفاصيل الساعة! الصقها في محادثة إنستغرام الآن");
      setTimeout(() => {
        const igDmUrl = `https://ig.me/m/${getInstagramUsername()}`;
        const opened = window.open(igDmUrl, "_blank", "noopener,noreferrer");
        if (!opened) {
          window.location.href = igDmUrl;
        }
      }, 600);
    }

    function openProductModal(productId) {
      const item = (state.data.products || []).find((p) => p.id === productId);
      if (!item) return;

      const sel = getProductSelection(item);
      const gallery = getProductGallery(item);
      const currentImg = sel.activeImage || item.image || (gallery[0] && gallery[0].url) || "";
      const initialIdx = Math.max(0, gallery.findIndex((g) => g.url === currentImg));
      const hasMulti = gallery.length > 1;
      const currentPrice = resolveActivePrice(item, sel);

      const specsHtml = Object.entries(item.specs || {}).map(([k, v]) => `
        <li><span>${k}</span><span class="font-num">${v}</span></li>
      `).join("");

      const slidesHtml = gallery.map((im, i) => `
        <div class="modal-gallery-slide">
          <img src="${im.url}" alt="${(im.label || item.name).replace(/"/g, "&quot;")}" decoding="async">
        </div>
      `).join("");

      const galleryStageHtml = `
        <div id="pm-gallery-stage" class="modal-gallery-stage${hasMulti ? " is-swipeable" : ""}">
          <div id="pm-gallery-track" class="modal-gallery-track" style="transform:translate3d(-${initialIdx * 100}%,0,0);">
            ${slidesHtml}
          </div>
          ${hasMulti ? `
            <span id="pm-gallery-counter" class="mg-counter font-num">${initialIdx + 1} / ${gallery.length}</span>
            <button type="button" id="pm-gallery-prev" class="mg-nav-btn mg-prev" aria-label="الصورة السابقة">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <button type="button" id="pm-gallery-next" class="mg-nav-btn mg-next" aria-label="الصورة التالية">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <div id="pm-gallery-dots" class="mg-dots" role="tablist" aria-label="صور الساعة">
              ${gallery.map((_, i) => `<button type="button" class="mg-dot ${i === initialIdx ? "active" : ""}" data-pm-dot="${i}" aria-label="صورة ${i + 1}"></button>`).join("")}
            </div>
          ` : ""}
        </div>
      `;

      const thumbsHtml = hasMulti ? `
        <div class="modal-thumbs-row" id="pm-thumbs">
          ${gallery.map((im, i) => `
            <button type="button" class="modal-thumb-btn ${i === initialIdx ? "active" : ""}" data-pm-thumb-idx="${i}" data-pm-thumb="${im.url.replace(/"/g, "&quot;")}" title="${(im.label || `صورة ${i + 1}`).replace(/"/g, "&quot;")}">
              <img src="${im.url}" alt="${im.label || item.name}" loading="lazy" decoding="async">
            </button>
          `).join("")}
        </div>
      ` : "";

      const colorsHtml = (item.colors && item.colors.length) ? `
        <div class="modal-variant-block">
          <div class="modal-variant-title">اللون: <span id="pm-color-name">${sel.colorIdx >= 0 && item.colors[sel.colorIdx] ? item.colors[sel.colorIdx].name : "اختر اللون"}</span></div>
          <div class="modal-swatches-list" id="pm-colors-list">
            ${item.colors.map((c, ci) => `
              <button type="button" class="modal-color-chip ${sel.colorIdx === ci ? "active" : ""}" data-pm-color="${ci}">
                <span class="modal-color-dot" style="background:${c.hex || "#1a1a1a"};"></span>
                <span>${c.name || `لون ${ci + 1}`}</span>
              </button>
            `).join("")}
          </div>
        </div>
      ` : "";

      const optionsHtml = (item.options && item.options.length) ? item.options.map((grp, gi) => `
        <div class="modal-variant-block">
          <div class="modal-variant-title">${grp.name}: <span data-pm-opt-val="${gi}">${sel.optionIdxByGroup[gi] !== undefined && grp.values[sel.optionIdxByGroup[gi]] ? grp.values[sel.optionIdxByGroup[gi]].label : "اختر"}</span></div>
          <div class="card-options-row">
            ${grp.values.map((v, vi) => `
              <button type="button" class="option-pill-btn ${sel.optionIdxByGroup[gi] === vi ? "active" : ""}" data-pm-opt-g="${gi}" data-pm-opt-v="${vi}">${v.label}</button>
            `).join("")}
          </div>
        </div>
      `).join("") : "";

      const content = document.getElementById("pm-content");
      content.innerHTML = `
        <div class="modal-product-grid">
          <div class="modal-gallery-wrap">
            ${galleryStageHtml}
            ${thumbsHtml}
          </div>
          <div>
            <div class="modal-badges-row">
              <span class="news-tag" style="display:inline-block;">${item.category} • <span class="font-num">${item.ref}</span></span>
              ${isOfferWatch(item) ? `<span class="modal-offer-badge">✦ ${getOfferBadgeText(item)}</span>` : ""}
            </div>
            <h3 id="pm-title" class="product-title" style="font-size:1.55rem;margin-bottom:4px;">${item.name}</h3>
            <div class="product-subtitle-en" style="margin-bottom:12px;">${item.nameEn}</div>
            <div class="modal-price-row">
              ${formatDualPriceHtml(currentPrice, true)}
              ${item.oldPrice ? `<div class="modal-old-price font-num">${item.oldPrice}</div>` : ""}
            </div>
            <p style="color:var(--text-champagne);font-size:0.93rem;line-height:1.85;">${item.description}</p>
            ${colorsHtml}
            ${optionsHtml}
            <ul class="modal-specs-list">${specsHtml}</ul>
            <div class="modal-order-actions">
              <button type="button" id="pm-add-to-cart" class="btn-add-cart-modal">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                <span>أضف إلى السلة — الدفع عبر الشام كاش</span>
              </button>
              <button type="button" id="pm-order-whatsapp" class="btn-gold btn-order-whatsapp">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.89 11.89 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42zm-8.46 18.33h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.85 9.85 0 0 1-1.52-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.88-9.89 9.88zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/>
                </svg>
                <span>طلب عبر واتساب</span>
              </button>
              <button type="button" id="pm-order-instagram" class="btn-glass btn-order-instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
                <span>طلب عبر إنستغرام</span>
              </button>
              <button type="button" id="pm-copy-watch-link" class="btn-glass btn-copy-watch-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                </svg>
                <span>نسخ رابط الساعة</span>
              </button>
            </div>
          </div>
        </div>
      `;

      let activeSlideIdx = initialIdx;
      const stageEl = document.getElementById("pm-gallery-stage");
      const trackEl = document.getElementById("pm-gallery-track");
      const counterEl = document.getElementById("pm-gallery-counter");

      function goToSlide(idx, wrap = true) {
        if (!gallery.length) return;
        let next = idx;
        if (wrap) {
          next = ((idx % gallery.length) + gallery.length) % gallery.length;
        } else {
          next = Math.max(0, Math.min(gallery.length - 1, idx));
        }
        activeSlideIdx = next;
        if (trackEl) {
          trackEl.style.transform = `translate3d(-${activeSlideIdx * 100}%, 0, 0)`;
        }
        if (counterEl) {
          counterEl.textContent = `${activeSlideIdx + 1} / ${gallery.length}`;
        }
        const activeUrl = gallery[activeSlideIdx].url;
        sel.activeImage = activeUrl;
        content.querySelectorAll("[data-pm-dot]").forEach((d) => {
          d.classList.toggle("active", Number(d.dataset.pmDot) === activeSlideIdx);
        });
        content.querySelectorAll("[data-pm-thumb-idx]").forEach((t) => {
          const isAct = Number(t.dataset.pmThumbIdx) === activeSlideIdx;
          t.classList.toggle("active", isAct);
          if (isAct && typeof t.scrollIntoView === "function") {
            t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
          }
        });
        updateProductCardsInDOM(item);
      }

      function setModalImage(url) {
        if (!url) return;
        const foundIdx = gallery.findIndex((g) => g.url === url);
        if (foundIdx >= 0) {
          goToSlide(foundIdx, false);
        } else {
          sel.activeImage = url;
          updateProductCardsInDOM(item);
        }
      }

      window.__pmGalleryStep = hasMulti ? (delta) => goToSlide(activeSlideIdx + delta, true) : null;

      if (hasMulti && stageEl && trackEl) {
        const prevBtn = document.getElementById("pm-gallery-prev");
        const nextBtn = document.getElementById("pm-gallery-next");
        if (prevBtn) prevBtn.addEventListener("click", (e) => { e.stopPropagation(); goToSlide(activeSlideIdx - 1, true); });
        if (nextBtn) nextBtn.addEventListener("click", (e) => { e.stopPropagation(); goToSlide(activeSlideIdx + 1, true); });

        content.querySelectorAll("[data-pm-dot]").forEach((dot) => {
          dot.addEventListener("click", (e) => {
            e.stopPropagation();
            goToSlide(Number(dot.dataset.pmDot), false);
          });
        });

        let dragStartX = 0, dragStartY = 0, dragDx = 0, isDragging = false, axisLocked = null, dragStartTime = 0;

        const onDragStart = (x, y) => {
          dragStartX = x;
          dragStartY = y;
          dragDx = 0;
          isDragging = true;
          axisLocked = null;
          dragStartTime = Date.now();
        };

        const onDragMove = (x, y, evt) => {
          if (!isDragging) return;
          const dx = x - dragStartX;
          const dy = y - dragStartY;
          if (!axisLocked) {
            if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
            axisLocked = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
            if (axisLocked === "x") stageEl.classList.add("is-dragging");
          }
          if (axisLocked !== "x") return;
          if (evt && evt.cancelable) evt.preventDefault();
          // Subtle rubber-band resistance at first/last edges
          let adjusted = dx;
          if ((activeSlideIdx === 0 && dx > 0) || (activeSlideIdx === gallery.length - 1 && dx < 0)) {
            adjusted = dx * 0.32;
          }
          dragDx = adjusted;
          const widthPx = Math.max(stageEl.clientWidth, 1);
          const offsetPct = (adjusted / widthPx) * 100;
          trackEl.style.transform = `translate3d(calc(-${activeSlideIdx * 100}% + ${offsetPct}%), 0, 0)`;
        };

        const onDragEnd = () => {
          if (!isDragging) return;
          isDragging = false;
          stageEl.classList.remove("is-dragging");
          if (axisLocked === "x") {
            const elapsed = Math.max(Date.now() - dragStartTime, 1);
            const velocity = Math.abs(dragDx) / elapsed;
            const threshold = Math.min(stageEl.clientWidth * 0.16, 48);
            if (Math.abs(dragDx) > threshold || (Math.abs(dragDx) > 22 && velocity > 0.35)) {
              if (dragDx < 0) goToSlide(activeSlideIdx + 1, false);
              else goToSlide(activeSlideIdx - 1, false);
            } else {
              goToSlide(activeSlideIdx, false);
            }
          }
          axisLocked = null;
          dragDx = 0;
        };

        // Touch swipe (mobile & tablet)
        stageEl.addEventListener("touchstart", (e) => {
          if (!e.touches || e.touches.length !== 1) return;
          if (e.target.closest("button")) return;
          onDragStart(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        stageEl.addEventListener("touchmove", (e) => {
          if (!e.touches || e.touches.length !== 1) return;
          onDragMove(e.touches[0].clientX, e.touches[0].clientY, e);
        }, { passive: false });
        stageEl.addEventListener("touchend", onDragEnd, { passive: true });
        stageEl.addEventListener("touchcancel", onDragEnd, { passive: true });

        // Mouse drag (desktop & laptop)
        stageEl.addEventListener("mousedown", (e) => {
          if (e.button !== 0 || e.target.closest("button")) return;
          e.preventDefault();
          onDragStart(e.clientX, e.clientY);
          const onMouseMove = (me) => onDragMove(me.clientX, me.clientY, me);
          const onMouseUp = () => {
            onDragEnd();
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
          };
          window.addEventListener("mousemove", onMouseMove);
          window.addEventListener("mouseup", onMouseUp);
        });
      }

      content.querySelectorAll("[data-pm-thumb-idx]").forEach((btn) => {
        btn.addEventListener("click", () => goToSlide(Number(btn.dataset.pmThumbIdx), false));
      });

      content.querySelectorAll("[data-pm-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ci = Number(btn.dataset.pmColor);
          sel.colorIdx = ci;
          content.querySelectorAll("[data-pm-color]").forEach((b) => b.classList.toggle("active", Number(b.dataset.pmColor) === ci));
          const lbl = document.getElementById("pm-color-name");
          if (lbl && item.colors[ci]) lbl.textContent = item.colors[ci].name;
          if (item.colors[ci] && item.colors[ci].imageUrl) {
            setModalImage(item.colors[ci].imageUrl);
          } else {
            updateProductCardsInDOM(item);
          }
        });
      });

      content.querySelectorAll("[data-pm-opt-g]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const gi = Number(btn.dataset.pmOptG);
          const vi = Number(btn.dataset.pmOptV);
          sel.optionIdxByGroup[gi] = vi;
          content.querySelectorAll(`[data-pm-opt-g="${gi}"]`).forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.pmOptV) === vi);
          });
          const valObj = item.options[gi] && item.options[gi].values[vi];
          const valLbl = content.querySelector(`[data-pm-opt-val="${gi}"]`);
          if (valLbl && valObj) valLbl.textContent = valObj.label;
          const priceEl = document.getElementById("pm-price");
          const newP = resolveActivePrice(item, sel); if (priceEl) priceEl.textContent = newP; const sypEl = document.getElementById("pm-price-syp"); if (sypEl) sypEl.textContent = formatSypFromUsd(extractUsdNumeric(newP));
          if (valObj && valObj.imageUrl) {
            setModalImage(valObj.imageUrl);
          } else {
            updateProductCardsInDOM(item);
          }
        });
      });

      const cartAddBtn = document.getElementById("pm-add-to-cart");
      if (cartAddBtn) {
        cartAddBtn.addEventListener("click", () => {
          if (window.ALFARES_COMMERCE) {
            window.ALFARES_COMMERCE.addProductToCart(item.id);
          }
        });
      }
      const waBtn = document.getElementById("pm-order-whatsapp");
      const igBtn = document.getElementById("pm-order-instagram");
      const copyLinkBtn = document.getElementById("pm-copy-watch-link");
      if (waBtn) waBtn.addEventListener("click", () => handleWhatsAppOrder(item));
      if (igBtn) igBtn.addEventListener("click", () => handleInstagramOrder(item));
      if (copyLinkBtn) {
        copyLinkBtn.addEventListener("click", () => {
          const watchKey = encodeURIComponent(item.ref || item.id);
          const shareUrl = `https://alfares-company.com/?watch=${watchKey}`;
          copyTextToClipboard(shareUrl);
          showCopyToast("تم نسخ رابط الساعة بنجاح ✦");
        });
      }

      document.getElementById("product-modal").classList.add("open");
      document.body.classList.add("modal-open");
    }

    /* =========================================================================
       9. RENDER NEWS / JOURNAL & READING MODAL
       ========================================================================= */
    function renderNews() {
      const grid = document.getElementById("news-grid");
      const articles = state.data.news || [];
      grid.innerHTML = articles.map((article) => `
        <article class="news-card liquid-glass" data-open-news="${article.id}">
          <div class="glass-refract-layer"></div>
          <div class="news-meta">
            <span class="news-tag">${article.tag}</span>
            <span class="news-readtime font-num">${article.readTime}</span>
          </div>
          <div class="news-icon-num gold-text font-num">${article.number}</div>
          <h3 class="news-title">${article.title}</h3>
          <p class="news-excerpt">${article.excerpt}</p>
          <button type="button" class="news-cta" data-open-news="${article.id}">
            <span>اقرأ المقال كاملاً</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </button>
        </article>
      `).join("");

      bindGlassPointerEffects(grid);
    }

    function openNewsModal(articleId) {
      const article = (state.data.news || []).find((a) => a.id === articleId);
      if (!article) return;

      const content = document.getElementById("nm-content");
      content.innerHTML = `
        <div class="article-prose">
          <div class="news-meta" style="margin-bottom:14px;">
            <span class="news-tag">${article.tag}</span>
            <span class="news-readtime font-num">${article.readTime}</span>
          </div>
          <h3 id="nm-title" class="section-title gold-text" style="font-size:1.75rem;text-align:right;margin-bottom:18px;">${article.title}</h3>
          ${(article.paragraphs || []).map((p) => `<p>${p}</p>`).join("")}
          ${article.tips && article.tips.length ? `<ul>${article.tips.map((t) => `<li>${t}</li>`).join("")}</ul>` : ""}
          <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding-top:18px;border-top:1px solid rgba(212,175,55,0.16);">
            <span style="color:var(--text-muted);font-size:0.86rem;">هل لديك استفسار حول موديل معين؟</span>
            <a href="${getInstagramUrl()}" target="_blank" rel="noopener noreferrer" class="btn-glass" style="padding:10px 22px;font-size:0.86rem;">
              تواصل مع مستشارنا
            </a>
          </div>
        </div>
      `;

      document.getElementById("news-modal").classList.add("open");
      document.body.classList.add("modal-open");
    }

    function closeModals() {
      document.getElementById("product-modal").classList.remove("open");
      document.getElementById("news-modal").classList.remove("open");
      const filterModal = document.getElementById("filter-modal");
      if (filterModal) filterModal.classList.remove("open");
      document.body.classList.remove("modal-open");
    }

    /* =========================================================================
       10. RENDER REVIEWS CAROUSEL
       ========================================================================= */
    function renderReviews() {
      const track = document.getElementById("reviews-track");
      const reviews = state.data.reviews || [];
      track.innerHTML = reviews.map((rev) => `
        <article class="review-card liquid-glass">
          <div class="glass-refract-layer"></div>
          <div>
            <div class="review-stars" aria-label="تقييم ${rev.rating} من 5">${"★".repeat(rev.rating || 5)}</div>
            <p class="review-quote">«${rev.text}»</p>
          </div>
          <div class="review-author">
            <span class="review-name">${rev.name}</span>
            <span class="review-city">${rev.city}</span>
          </div>
        </article>
      `).join("");

      bindGlassPointerEffects(track);
    }

    /* =========================================================================
       11. INTERACTIVE SYRIAN SHIPPING DIRECTORY
       ========================================================================= */
    function getShippingIndex() {
      const carriers = (state.data.shipping && state.data.shipping.carriers) || [];
      const govMap = new Map();
      const flatList = [];

      carriers.forEach((carrier) => {
        const govs = carrier.governorates || {};
        Object.entries(govs).forEach(([govName, branches]) => {
          const branchList = Array.isArray(branches) ? branches : [];
          const existing = govMap.get(govName);
          if (existing) {
            if (!existing.companies.includes(carrier.company)) {
              existing.companies.push(carrier.company);
              existing.company = existing.companies.join(" • ");
            }
            branchList.forEach((b) => {
              existing.branches.push({ ...b, _company: carrier.company });
            });
          } else {
            govMap.set(govName, {
              company: carrier.company,
              companies: [carrier.company],
              branches: branchList.map((b) => ({ ...b, _company: carrier.company }))
            });
          }
          branchList.forEach((b) => {
            flatList.push({ ...b, governorate: govName, company: carrier.company });
          });
        });
      });

      return { govMap, flatList };
    }

    function renderGovTabs() {
      const tabsWrap = document.getElementById("gov-tabs");
      const { govMap } = getShippingIndex();
      const orderedGovs = GOVERNORATE_ORDER.filter((g) => govMap.has(g));
      govMap.forEach((_val, key) => {
        if (!orderedGovs.includes(key)) orderedGovs.push(key);
      });

      if (!govMap.has(state.selectedGov) && orderedGovs.length) {
        state.selectedGov = orderedGovs[0];
      }

      tabsWrap.innerHTML = orderedGovs.map((gov) => `
        <button
          type="button"
          class="gov-tab ${gov === state.selectedGov && !state.searchQuery ? "active" : ""}"
          data-gov="${gov}"
          role="tab"
          aria-selected="${gov === state.selectedGov && !state.searchQuery ? "true" : "false"}"
        >${gov}</button>
      `).join("");
    }

    function renderBranches() {
      const grid = document.getElementById("branches-grid");
      const carrierLabel = document.getElementById("carrier-name-text");
      const { govMap, flatList } = getShippingIndex();
      const q = state.searchQuery.trim().toLowerCase();

      let items = [];
      if (q) {
        items = flatList.filter((item) =>
          item.branch.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q) ||
          item.governorate.toLowerCase().includes(q) ||
          item.company.toLowerCase().includes(q) ||
          (item.phone && item.phone.includes(q))
        );
        carrierLabel.innerHTML = `نتائج البحث في كافة المحافظات (<span class="font-num">${items.length}</span>)`;
      } else {
        const active = govMap.get(state.selectedGov);
        if (active) {
          carrierLabel.textContent = active.company;
          items = active.branches.map((b) => ({
            ...b,
            governorate: state.selectedGov,
            company: b._company || active.company
          }));
        }
      }

      if (!items.length) {
        grid.innerHTML = `
          <div class="empty-state liquid-glass">
            <p style="font-size:1.06rem;font-family:var(--font-sub);color:var(--gold-light);margin-bottom:6px;">لم يتم العثور على فروع مطابقة</p>
            <p style="font-size:0.88rem;color:var(--text-muted);">جرّب البحث باسم منطقة أخرى أو اختر المحافظة من القائمة أعلاه.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = items.map((item) => {
        const hasHours = Boolean(item.hours && item.hours.trim());
        const hasPhone = Boolean(item.phone && item.phone.trim());
        const cleanTel = hasPhone ? item.phone.replace(/\s+/g, "") : "";
        return `
          <article class="branch-card liquid-glass">
            <div class="glass-refract-layer"></div>
            <div class="branch-head">
              <h3 class="branch-name">${item.branch}</h3>
              <span class="branch-gov-pill">${item.governorate}</span>
            </div>
            <div class="branch-carrier-mini">${item.company}</div>

            <div class="branch-detail">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>${item.address}</span>
            </div>

            ${hasHours ? `
              <div class="branch-detail">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>الدوام: <span class="font-num">${item.hours}</span></span>
              </div>
            ` : ""}

            <div class="branch-actions">
              ${hasPhone ? `
                <a href="tel:${cleanTel}" class="branch-call-btn font-num">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                  <span>${item.phone}</span>
                </a>
              ` : `
                <span class="branch-no-phone">الاستلام والتسليم مباشرة في الفرع</span>
              `}
            </div>
          </article>
        `;
      }).join("");

      bindGlassPointerEffects(grid);
    }

    function renderAll() {
      renderCategoryFilters();
      renderProducts();
      renderOffers();
      renderNews();
      renderReviews();
      renderGovTabs();
      renderBranches();
      bindGlassPointerEffects(document);
    }

    /* =========================================================================
       12. EVENT WIRING & SCROLL OBSERVERS
       ========================================================================= */
    function initInteractions() {
      const splash = document.getElementById("splash-curtain");
      const enterBtn = document.getElementById("enter-experience-btn");
      enterBtn.addEventListener("click", () => {
        if (!state.assetsReady) return;
        splash.classList.add("hidden-curtain");
        document.body.classList.remove("splash-active"); document.documentElement.classList.remove("splash-locked"); scrollLockManager.sync();
        if (isMusicEnabled()) audioEngine.play();
      });

      document.getElementById("audio-toggle-btn").addEventListener("click", () => {
        audioEngine.toggle();
      });

      const drawer = document.getElementById("mobile-drawer");
      document.getElementById("mobile-menu-toggle").addEventListener("click", () => {
        drawer.classList.toggle("open");
      });
      drawer.addEventListener("click", (e) => {
        if (e.target.closest("a")) drawer.classList.remove("open");
      });

      const filterWrap = document.getElementById("product-filters");
      filterWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-pill");
        if (!btn) return;
        const cat = btn.dataset.category;
        state.selectedCategory = cat;
        if (cat === "الكل") {
          state.productFilters.categories = [];
          state.productFilters.onlyOffers = false;
        } else if (cat === "ساعات العروض") {
          state.productFilters.categories = [];
          state.productFilters.onlyOffers = true;
        } else {
          state.productFilters.categories = [cat];
          state.productFilters.onlyOffers = false;
        }
        syncTopCategoryPillsUI();
        renderProducts();
      });

      const prodSearchInput = document.getElementById("product-search-input");
      const prodSearchBtn = document.getElementById("product-search-btn");
      const prodSearchClear = document.getElementById("product-search-clear");
      const runProductSearch = (scrollToGrid = false) => {
        state.productSearchQuery = prodSearchInput ? prodSearchInput.value : "";
        if (prodSearchClear) {
          prodSearchClear.classList.toggle("visible", state.productSearchQuery.trim() !== "");
        }
        renderProducts();
        if (scrollToGrid) {
          const grid = document.getElementById("products-grid");
          if (grid) grid.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      };
      if (prodSearchInput) {
        prodSearchInput.addEventListener("input", () => runProductSearch(false));
        prodSearchInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            runProductSearch(true);
          }
        });
      }
      if (prodSearchBtn) {
        prodSearchBtn.addEventListener("click", () => {
          if (prodSearchInput && prodSearchInput.value.trim() === "") {
            prodSearchInput.focus();
          }
          runProductSearch(true);
        });
      }
      if (prodSearchClear) {
        prodSearchClear.addEventListener("click", () => {
          if (prodSearchInput) {
            prodSearchInput.value = "";
            prodSearchInput.focus();
          }
          runProductSearch(false);
        });
      }

      const openFilterBtn = document.getElementById("product-filter-open-btn");
      if (openFilterBtn) openFilterBtn.addEventListener("click", openFilterModal);

      const fmClose = document.getElementById("fm-close");
      const fmApply = document.getElementById("fm-apply-btn");
      const fmReset = document.getElementById("fm-reset-btn");
      const fmBackdrop = document.getElementById("filter-modal");
      const fmSections = document.getElementById("fm-sections");
      if (fmClose) fmClose.addEventListener("click", closeModals);
      if (fmApply) fmApply.addEventListener("click", () => {
        renderProducts();
        closeModals();
        const grid = document.getElementById("products-grid");
        if (grid) grid.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      if (fmReset) fmReset.addEventListener("click", resetAllProductFilters);
      if (fmBackdrop) {
        fmBackdrop.addEventListener("click", (e) => {
          if (e.target.id === "filter-modal") closeModals();
        });
      }
      if (fmSections) {
        fmSections.addEventListener("click", (e) => {
          const catBtn = e.target.closest("[data-fm-cat]");
          if (catBtn) {
            const cat = catBtn.dataset.fmCat;
            const list = state.productFilters.categories;
            const idx = list.indexOf(cat);
            if (idx >= 0) list.splice(idx, 1);
            else list.push(cat);
            state.selectedCategory = list.length === 1 && !state.productFilters.onlyOffers ? list[0] : "الكل";
            catBtn.classList.toggle("selected", list.includes(cat));
            syncTopCategoryPillsUI();
            renderProducts();
            return;
          }
          const offersBtn = e.target.closest("[data-fm-offers]");
          if (offersBtn) {
            state.productFilters.onlyOffers = !state.productFilters.onlyOffers;
            if (state.productFilters.onlyOffers && state.productFilters.categories.length === 0) {
              state.selectedCategory = "ساعات العروض";
            } else if (!state.productFilters.onlyOffers && state.productFilters.categories.length === 0) {
              state.selectedCategory = "الكل";
            }
            offersBtn.classList.toggle("selected", state.productFilters.onlyOffers);
            syncTopCategoryPillsUI();
            renderProducts();
            return;
          }
          const budgetBtn = e.target.closest("[data-fm-budget-min]");
          if (budgetBtn) {
            const bMin = budgetBtn.dataset.fmBudgetMin;
            const bMax = budgetBtn.dataset.fmBudgetMax;
            const already = state.productFilters.priceMin === bMin && state.productFilters.priceMax === bMax;
            state.productFilters.priceMin = already ? "" : bMin;
            state.productFilters.priceMax = already ? "" : bMax;
            const minIn = document.getElementById("fm-price-min");
            const maxIn = document.getElementById("fm-price-max");
            if (minIn) minIn.value = state.productFilters.priceMin;
            if (maxIn) maxIn.value = state.productFilters.priceMax;
            fmSections.querySelectorAll("[data-fm-budget-min]").forEach((b) => {
              const isSel = b.dataset.fmBudgetMin === state.productFilters.priceMin && b.dataset.fmBudgetMax === state.productFilters.priceMax;
              b.classList.toggle("selected", isSel);
            });
            renderProducts();
            return;
          }
          const colorBtn = e.target.closest("[data-fm-color]");
          if (colorBtn) {
            const col = colorBtn.dataset.fmColor;
            const list = state.productFilters.colors;
            const idx = list.indexOf(col);
            if (idx >= 0) list.splice(idx, 1);
            else list.push(col);
            colorBtn.classList.toggle("selected", list.includes(col));
            renderProducts();
            return;
          }
          const specBtn = e.target.closest("[data-fm-spec-key]");
          if (specBtn) {
            const sk = specBtn.dataset.fmSpecKey;
            const sv = specBtn.dataset.fmSpecVal;
            if (!state.productFilters.specs[sk]) state.productFilters.specs[sk] = [];
            const list = state.productFilters.specs[sk];
            const idx = list.indexOf(sv);
            if (idx >= 0) list.splice(idx, 1);
            else list.push(sv);
            if (!list.length) delete state.productFilters.specs[sk];
            specBtn.classList.toggle("selected", list.includes(sv));
            renderProducts();
          }
        });
      }

      const activeBar = document.getElementById("active-filters-bar");
      if (activeBar) {
        activeBar.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-remove-filter]");
          if (!btn) return;
          const kind = btn.dataset.removeFilter;
          if (kind === "all") {
            resetAllProductFilters();
            return;
          }
          if (kind === "search") {
            state.productSearchQuery = "";
            if (prodSearchInput) prodSearchInput.value = "";
            if (prodSearchClear) prodSearchClear.classList.remove("visible");
          } else if (kind === "category") {
            const val = btn.dataset.val;
            state.productFilters.categories = state.productFilters.categories.filter((c) => c !== val);
            if (!state.productFilters.categories.length && !state.productFilters.onlyOffers) {
              state.selectedCategory = "الكل";
            }
          } else if (kind === "offers") {
            state.productFilters.onlyOffers = false;
            if (!state.productFilters.categories.length) state.selectedCategory = "الكل";
          } else if (kind === "price") {
            state.productFilters.priceMin = "";
            state.productFilters.priceMax = "";
          } else if (kind === "color") {
            const val = btn.dataset.val;
            state.productFilters.colors = state.productFilters.colors.filter((c) => c !== val);
          } else if (kind === "spec") {
            const k = btn.dataset.key;
            const v = btn.dataset.val;
            if (state.productFilters.specs[k]) {
              state.productFilters.specs[k] = state.productFilters.specs[k].filter((x) => x !== v);
              if (!state.productFilters.specs[k].length) delete state.productFilters.specs[k];
            }
          }
          syncTopCategoryPillsUI();
          renderProducts();
        });
      }

      document.getElementById("products-grid").addEventListener("click", (e) => {
        if (e.target.closest("[data-reset-products-filters]")) {
          resetAllProductFilters();
          return;
        }
        if (handleCardVariantClick(e)) return;
        const trigger = e.target.closest("[data-open-product]");
        if (trigger) openProductModal(trigger.dataset.openProduct);
      });

      const offersGrid = document.getElementById("offers-grid");
      if (offersGrid) {
        offersGrid.addEventListener("click", (e) => {
          if (handleCardVariantClick(e)) return;
          const trigger = e.target.closest("[data-open-product]");
          if (trigger) openProductModal(trigger.dataset.openProduct);
        });
      }

      document.getElementById("news-grid").addEventListener("click", (e) => {
        const trigger = e.target.closest("[data-open-news]");
        if (trigger) openNewsModal(trigger.dataset.openNews);
      });

      document.getElementById("pm-close").addEventListener("click", closeModals);
      document.getElementById("nm-close").addEventListener("click", closeModals);
      document.getElementById("product-modal").addEventListener("click", (e) => {
        if (e.target.id === "product-modal") closeModals();
      });
      document.getElementById("news-modal").addEventListener("click", (e) => {
        if (e.target.id === "news-modal") closeModals();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          closeModals();
          return;
        }
        const pm = document.getElementById("product-modal");
        if (pm && pm.classList.contains("open") && typeof window.__pmGalleryStep === "function") {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            window.__pmGalleryStep(1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            window.__pmGalleryStep(-1);
          }
        }
      });

      const track = document.getElementById("reviews-track");
      document.getElementById("reviews-prev").addEventListener("click", () => {
        track.scrollBy({ left: 340, behavior: "smooth" });
      });
      document.getElementById("reviews-next").addEventListener("click", () => {
        track.scrollBy({ left: -340, behavior: "smooth" });
      });

      const govTabs = document.getElementById("gov-tabs");
      const shippingToggleBtn = document.getElementById("shipping-accordion-trigger");
      const shippingCollapsible = document.getElementById("shipping-collapsible-body");
      const shippingTriggerTitle = document.getElementById("shipping-trigger-title");
      const shippingTriggerPill = document.getElementById("shipping-trigger-pill");
      if (shippingToggleBtn && shippingCollapsible) {
        shippingToggleBtn.addEventListener("click", () => {
          const isOpen = shippingCollapsible.classList.toggle("is-open");
          shippingToggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
          shippingCollapsible.setAttribute("aria-hidden", isOpen ? "false" : "true");
          if (shippingTriggerTitle) {
            shippingTriggerTitle.textContent = isOpen ? "إخفاء دليل فروع الشحن المعتمدة" : "عرض دليل فروع الشحن المعتمدة";
          }
          if (shippingTriggerPill) {
            shippingTriggerPill.textContent = isOpen ? "إغلاق الدليل" : "افتح الدليل";
          }
        });
      }

      const searchInput = document.getElementById("shipping-search");

      govTabs.addEventListener("click", (e) => {
        const tab = e.target.closest(".gov-tab");
        if (!tab) return;
        state.selectedGov = tab.dataset.gov;
        state.searchQuery = "";
        searchInput.value = "";
        renderGovTabs();
        renderBranches();
      });

      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderGovTabs();
        renderBranches();
      });

      const revealEls = document.querySelectorAll(".reveal");
      const sections = document.querySelectorAll("section[id]");
      const navLinks = document.querySelectorAll(".nav-links a");

      if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              revealObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0, rootMargin: '0px 0px 140px 0px' });
        revealEls.forEach((el) => { if (el.id === 'products' || el.id === 'offers' || el.scrollHeight > window.innerHeight * 0.75) { el.classList.add('visible'); } else { revealObserver.observe(el); } });

        const navObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
              });
            }
          });
        }, { rootMargin: "-35% 0px -55% 0px" });
        sections.forEach((sec) => navObserver.observe(sec));
      } else {
        revealEls.forEach((el) => el.classList.add("visible"));
      }
    }


    /* =========================================================================
       SITE LOCK CONTROLLER (MANUAL LOCK, CUSTOM MESSAGE, PASSWORD & SCHEDULE)
       ========================================================================= */
    const DEFAULT_SITE_LOCK = {
      manualLocked: false,
      title: "المعـــرض مغلـــق مؤقتـــاً",
      message: "نعمل حالياً على تحديث تشكيلة الساعات الفاخرة وتجهيز عروض مميزة لكم.\nنعود إليكم قريباً — ويسعدنا تواصلكم عبر واتساب في أي وقت.",
      showContactButtons: true,
      showScheduleBadge: true,
      passwordEnabled: false,
      passwordHash: "",
      passwordSalt: "",
      passwordVersion: 0,
      scheduleEnabled: false,
      scheduleMode: "lock_during",
      timezone: "Asia/Damascus",
      scheduleRules: []
    };

    function afSha256Pure(ascii) {
      const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
      const maxWord = Math.pow(2, 32);
      let result = "";
      const words = [];
      const bytes = Array.from(new TextEncoder().encode(String(ascii)));
      const bitLen = bytes.length * 8;
      const hash = [];
      const k = [];
      let primeCounter = 0;
      const isComposite = {};
      for (let candidate = 2; primeCounter < 64; candidate++) {
        if (!isComposite[candidate]) {
          for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
          hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
          k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
        }
      }
      bytes.push(0x80);
      while (bytes.length % 64 !== 56) bytes.push(0);
      for (let i = 0; i < bytes.length; i++) {
        words[i >> 2] |= bytes[i] << ((3 - (i % 4)) * 8);
      }
      words[words.length] = (bitLen / maxWord) | 0;
      words[words.length] = bitLen | 0;
      for (let j = 0; j < words.length;) {
        const w = words.slice(j, (j += 16));
        const oldHash = hash.slice(0);
        for (let i = 0; i < 64; i++) {
          const w15 = w[i - 15], w2 = w[i - 2];
          const a = hash[0], e = hash[4];
          const temp1 = (hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] + (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0)) | 0;
          const temp2 = ((rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]))) | 0;
          hash.unshift((temp1 + temp2) | 0);
          hash[4] = (hash[4] + temp1) | 0;
          hash.pop();
        }
        for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
      }
      for (let i = 0; i < 8; i++) {
        for (let j = 3; j >= 0; j--) {
          const b = (hash[i] >> (j * 8)) & 255;
          result += (b < 16 ? "0" : "") + b.toString(16);
        }
      }
      return result;
    }

    async function hashSiteLockPassword(password, salt) {
      const payload = `AF_LOCK_V1:${String(salt || "")}:${String(password || "")}`;
      if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === "function") {
        try {
          const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
          return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
        } catch (_e) {}
      }
      return afSha256Pure(payload);
    }

    function getSiteLockConfig() {
      const s = getActiveSettings();
      const raw = (s && s.siteLock && typeof s.siteLock === "object") ? s.siteLock : {};
      return {
        ...DEFAULT_SITE_LOCK,
        ...raw,
        scheduleRules: Array.isArray(raw.scheduleRules) ? raw.scheduleRules : []
      };
    }

    function getTimePartsInZone(dateObj, tz) {
      const weekMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      if (tz && tz !== "local") {
        try {
          const parts = new Intl.DateTimeFormat("en-US", {
            timeZone: tz,
            weekday: "short",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
          }).formatToParts(dateObj);
          const getP = (t) => (parts.find((p) => p.type === t) || {}).value;
          const dayIdx = weekMap[getP("weekday")];
          let hh = parseInt(getP("hour"), 10);
          const mm = parseInt(getP("minute"), 10);
          if (hh === 24) hh = 0;
          if (Number.isFinite(dayIdx) && Number.isFinite(hh) && Number.isFinite(mm)) {
            return { dayIdx, hour: hh, minute: mm, totalMin: hh * 60 + mm };
          }
        } catch (_e) {}
      }
      const hh = dateObj.getHours();
      const mm = dateObj.getMinutes();
      return { dayIdx: dateObj.getDay(), hour: hh, minute: mm, totalMin: hh * 60 + mm };
    }

    function parseTimeToMin(str) {
      const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || "").trim());
      if (!m) return null;
      const h = parseInt(m[1], 10);
      const min = parseInt(m[2], 10);
      if (h < 0 || h > 23 || min < 0 || min > 59) return null;
      return h * 60 + min;
    }

    function isLockRuleActiveNow(rule, dayIdx, totalMin) {
      if (!rule || rule.enabled === false) return false;
      const days = Array.isArray(rule.days) ? rule.days.map(Number).filter((d) => d >= 0 && d <= 6) : [];
      if (!days.length) return false;
      if (rule.allDay) return days.includes(dayIdx);
      const start = parseTimeToMin(rule.startTime);
      const end = parseTimeToMin(rule.endTime);
      if (start === null || end === null || start === end) return days.includes(dayIdx);
      if (start < end) {
        return days.includes(dayIdx) && totalMin >= start && totalMin < end;
      }
      const prevDay = (dayIdx + 6) % 7;
      return (days.includes(dayIdx) && totalMin >= start) || (days.includes(prevDay) && totalMin < end);
    }

    function evaluateSiteLock(cfg, now = new Date()) {
      const timeInfo = getTimePartsInZone(now, cfg.timezone || "Asia/Damascus");
      if (cfg.manualLocked) {
        return { locked: true, reason: "manual", activeRule: null, timeInfo };
      }
      if (cfg.scheduleEnabled) {
        const rules = (cfg.scheduleRules || []).filter((r) => r && r.enabled !== false && Array.isArray(r.days) && r.days.length > 0);
        if (rules.length > 0) {
          const matchedRule = rules.find((r) => isLockRuleActiveNow(r, timeInfo.dayIdx, timeInfo.totalMin)) || null;
          if (cfg.scheduleMode === "open_during") {
            return matchedRule
              ? { locked: false, reason: "schedule_open", activeRule: matchedRule, timeInfo }
              : { locked: true, reason: "schedule_closed", activeRule: null, timeInfo };
          }
          return matchedRule
            ? { locked: true, reason: "schedule_locked", activeRule: matchedRule, timeInfo }
            : { locked: false, reason: "open", activeRule: null, timeInfo };
        }
      }
      return { locked: false, reason: "open", activeRule: null, timeInfo };
    }

    const siteLockController = (() => {
      const UNLOCK_STORAGE_KEY = "alfares_sitelock_unlock_v1";
      let wired = false;
      let timerId = null;

      function isSessionUnlocked(cfg) {
        if (!cfg.passwordEnabled || !cfg.passwordHash) return false;
        try {
          const saved = sessionStorage.getItem(UNLOCK_STORAGE_KEY);
          return Boolean(saved && saved === cfg.passwordHash);
        } catch (_e) {
          return false;
        }
      }

      function markSessionUnlocked(hash) {
        try {
          sessionStorage.setItem(UNLOCK_STORAGE_KEY, hash);
        } catch (_e) {}
      }

      function formatDaysAr(days) {
        const names = { 6: "السبت", 0: "الأحد", 1: "الإثنين", 2: "الثلاثاء", 3: "الأربعاء", 4: "الخميس", 5: "الجمعة" };
        const order = [6, 0, 1, 2, 3, 4, 5];
        const sorted = order.filter((d) => days.includes(d));
        if (sorted.length === 7) return "يومياً";
        return sorted.map((d) => names[d]).join("، ");
      }

      function buildScheduleHintText(cfg, evalRes) {
        if (!cfg.showScheduleBadge || evalRes.reason === "manual") return "";
        if (evalRes.reason === "schedule_locked" && evalRes.activeRule) {
          const r = evalRes.activeRule;
          const label = r.label ? `${r.label} — ` : "";
          const range = r.allDay ? "طوال اليوم" : `من ${r.startTime} حتى ${r.endTime}`;
          return `${label}مغلق تلقائياً (${formatDaysAr(r.days || [])} • ${range})`;
        }
        if (evalRes.reason === "schedule_closed") {
          const openRules = (cfg.scheduleRules || []).filter((r) => r && r.enabled !== false && Array.isArray(r.days) && r.days.length);
          if (openRules.length === 1) {
            const r = openRules[0];
            const range = r.allDay ? "طوال اليوم" : `من ${r.startTime} حتى ${r.endTime}`;
            return `أوقات فتح الموقع: ${formatDaysAr(r.days)} • ${range}`;
          }
          return "الموقع مغلق حالياً خارج أوقات العمل المحددة";
        }
        return "";
      }

      function sync() {
        const overlay = document.getElementById("site-lock-overlay");
        if (!overlay) return;
        const cfg = getSiteLockConfig();
        const s = getActiveSettings();
        const evalRes = evaluateSiteLock(cfg, new Date());
        const shouldShow = evalRes.locked && !isSessionUnlocked(cfg);

        // Keep brand & contact links synced
        const brandEnEl = document.getElementById("site-lock-brand-en");
        const brandArEl = document.getElementById("site-lock-brand-ar");
        if (brandEnEl) brandEnEl.textContent = String(s.brandNameEn || "AL FARES").trim();
        if (brandArEl) brandArEl.textContent = String(s.brandNameArStylized || s.brandNameAr || "شركـــة الفـــارس").trim();

        const titleEl = document.getElementById("site-lock-title");
        const msgEl = document.getElementById("site-lock-message");
        const pillTextEl = document.getElementById("site-lock-pill-text");
        const schedNoteEl = document.getElementById("site-lock-schedule-note");
        const passForm = document.getElementById("site-lock-pass-form");
        const contactsWrap = document.getElementById("site-lock-contacts");
        const waLink = document.getElementById("site-lock-wa-link");
        const igLink = document.getElementById("site-lock-ig-link");

        if (titleEl) titleEl.textContent = (cfg.title || "").trim() || DEFAULT_SITE_LOCK.title;
        if (msgEl) {
          const msgTxt = (cfg.message || "").trim();
          msgEl.textContent = msgTxt;
          msgEl.style.display = msgTxt ? "" : "none";
        }
        if (pillTextEl) {
          pillTextEl.textContent = evalRes.reason === "manual" ? "الموقع مغلق مؤقتاً" : "مغلق حسب جدول المواعيد";
        }
        if (schedNoteEl) {
          const hint = buildScheduleHintText(cfg, evalRes);
          schedNoteEl.textContent = hint;
          schedNoteEl.style.display = hint ? "" : "none";
        }
        if (passForm) {
          passForm.style.display = (cfg.passwordEnabled && cfg.passwordHash) ? "" : "none";
        }
        if (contactsWrap) {
          contactsWrap.style.display = cfg.showContactButtons === false ? "none" : "flex";
        }
        if (waLink) {
          const waNum = String(s.whatsappNumber || "963984869135").replace(/\D/g, "") || "963984869135";
          waLink.href = `https://wa.me/${waNum}`;
        }
        if (igLink) {
          const igUrl = String(s.instagramUrl || "https://www.instagram.com/alfaress.watch").trim();
          igLink.href = igUrl || "https://www.instagram.com/alfaress.watch";
        }

        if (shouldShow) {
          overlay.classList.add("is-active");
          overlay.setAttribute("aria-hidden", "false");
          document.body.classList.add("site-locked");
          if (typeof audioEngine !== "undefined" && audioEngine.pauseImmediate) {
            audioEngine.pauseImmediate();
          }
        } else {
          overlay.classList.remove("is-active");
          overlay.setAttribute("aria-hidden", "true");
          document.body.classList.remove("site-locked");
        }
      }

      function init() {
        if (wired) return;
        wired = true;

        const form = document.getElementById("site-lock-pass-form");
        const input = document.getElementById("site-lock-pass-input");
        const errEl = document.getElementById("site-lock-pass-error");
        const eyeBtn = document.getElementById("site-lock-pass-eye");
        const card = document.querySelector("#site-lock-overlay .site-lock-card");

        if (eyeBtn && input) {
          eyeBtn.addEventListener("click", () => {
            input.type = input.type === "password" ? "text" : "password";
          });
        }

        if (form && input) {
          form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const cfg = getSiteLockConfig();
            const entered = input.value;
            if (!entered) {
              if (errEl) errEl.textContent = "يرجى إدخال كلمة المرور أولاً";
              return;
            }
            if (errEl) errEl.textContent = "";
            const hashed = await hashSiteLockPassword(entered, cfg.passwordSalt);
            if (hashed && hashed === cfg.passwordHash) {
              markSessionUnlocked(cfg.passwordHash);
              input.value = "";
              sync();
            } else {
              if (errEl) errEl.textContent = "كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى";
              if (card) {
                card.classList.remove("shake");
                void card.offsetWidth;
                card.classList.add("shake");
              }
              input.select();
            }
          });
        }

        if (timerId) clearInterval(timerId);
        timerId = setInterval(() => {
          if (!document.hidden) sync();
        }, 30000);
        sync();
      }

      return { init, sync };
    })();

    let __deepLinkHandled = false;
    function getDeepLinkWatchParam() {
      try {
        const sp = new URLSearchParams(window.location.search);
        const q = sp.get("watch");
        if (q) return q.trim();
        const hm = (window.location.hash || "").match(/watch=([^&]+)/i);
        if (hm) return decodeURIComponent(hm[1]).trim();
      } catch (_e) {}
      return "";
    }

    function checkWatchDeepLink() {
      if (__deepLinkHandled) return;
      const target = getDeepLinkWatchParam();
      if (!target) return;
      const needle = target.toLowerCase();
      const match = (state.data.products || []).find(
        (p) =>
          String(p.id || "").toLowerCase() === needle ||
          String(p.ref || "").toLowerCase() === needle
      );
      if (match) {
        __deepLinkHandled = true;
        if (window.ALFARES_APP && window.ALFARES_APP.dismissSplashForMagicLink) {
          window.ALFARES_APP.dismissSplashForMagicLink();
        }
        openProductModal(match.id);
      }
    }

    window.addEventListener("DOMContentLoaded", async () => {
      siteLockController.init();
      applyBrandLogo();
      initTriviaRotator();
      let hadCache = false; try { hadCache = Boolean(localStorage.getItem(AL_FARES_CACHE_KEY)); } catch (_e) {}
      hydrateFromLocalCache();
      applySettings();
      if (hadCache) {
        const grid = document.getElementById("products-grid");
        if (grid) grid.dataset.hydrated = "true";
        renderAll();
        checkWatchDeepLink();
      } else {
        renderAll();
        renderProductSkeletons(6);
      }
      audioEngine.init();
      initFluidCanvas();
      initInteractions();
      scrollLockManager.initObserver();
      preloadQalamFont();
      // Fetch live API data & preload critical fonts in parallel (non-blocking fast boot)
      loadAppData();
      await preloadEverything();
    });
