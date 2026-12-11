/* ==========================================================================
   宏錦水果行 — 全站商品與內容資料庫 (js/data.js)
   方便教學修改區：
   - SITE_PAGES：10 頁導覽與頁尾連結設定
   - FRUITS_DATA：15 項水果商品名稱、產地、價格、甜度與圖片路徑
   - GIFT_BOXES / SEASON_THEMES / FARM_STORIES / COUPONS / FAQS
   ========================================================================== */

(function (global) {
  "use strict";

  const SITE_CONFIG = {
    brandName: "宏錦水果行",
    brandEn: "HONG JIN FRUIT MARKET",
    freeShippingThreshold: 1200,
    shippingFee: 160,
    phone: "(04) ********",
    address: "台中市xx路一段xx號",
    businessHours: "週一至週日 08:30 - 21:00",
    promoText: "產地每日鮮採低溫直送｜全館滿 NT$1,200 免運費"
  };

  /* 10 頁完整架構設定（供共用導覽、手機抽屜與頁尾使用） */
  const SITE_PAGES = [
    { id: "home", title: "首頁", href: "index.html", group: "shop", inPrimaryNav: true },
    { id: "products", title: "鮮果選購", href: "products.html", group: "shop", inPrimaryNav: true },
    { id: "detail", title: "單品詳情", href: "product-detail.html", group: "shop", inPrimaryNav: false },
    { id: "giftbox", title: "客製禮盒", href: "gift-box.html", group: "service", inPrimaryNav: true },
    { id: "budget", title: "預算配對", href: "budget-match.html", group: "service", inPrimaryNav: true },
    { id: "seasonal", title: "產季日曆", href: "seasonal.html", group: "service", inPrimaryNav: true },
    { id: "story", title: "產地溯源", href: "farm-story.html", group: "brand", inPrimaryNav: true },
    { id: "cart", title: "購物車", href: "cart.html", group: "shop", inPrimaryNav: false },
    { id: "member", title: "會員訂單", href: "member-orders.html", group: "brand", inPrimaryNav: false },
    { id: "about", title: "關於與須知", href: "about-faq.html", group: "brand", inPrimaryNav: true }
  ];

  /* 15 項水果完整資料（嚴格對應 image 資料夾 15 張圖片） */
  const FRUITS_DATA = [
    {
      id: "fruit-01",
      sku: "HJ-001",
      name: "高山蜜蘋果",
      subtitle: "梨山高海拔日夜溫差孕育，果心結蜜脆甜多汁",
      category: "經典日常",
      origin: "台中梨山",
      seasons: [10, 11, 12, 1],
      sweetnessBrix: 14.5,
      sweetnessStars: 5,
      price: 380,
      unit: "盒（4入 / 約 1.1kg）",
      weightG: 1100,
      stock: 42,
      badge: "秋季人氣",
      isFeatured: true,
      image: "image/01－蘋果.png",
      description: "嚴選梨山海拔 1,800 公尺以上園區，堅持不套袋自然日曬，果皮紅潤帶自然果粉，切開可見迷人蜜腺，清脆香氣濃郁。",
      storageTip: "請置於冰箱冷藏室（2–4°C），可保鮮 14 天；食用前取出回溫 10 分鐘風味更佳。",
      specs: [
        { label: "4入輕享盒（1.1kg）", price: 380, weightG: 1100 },
        { label: "8入家庭箱（2.2kg）", price: 720, weightG: 2200 },
        { label: "12入精品禮盒（3.3kg）", price: 1050, weightG: 3300 }
      ]
    },
    {
      id: "fruit-02",
      sku: "HJ-002",
      name: "旗山北蕉王",
      subtitle: "果肉Ｑ彈綿密，帶有淡雅焦糖清香",
      category: "經典日常",
      origin: "高雄旗山",
      seasons: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      sweetnessBrix: 18.2,
      sweetnessStars: 5,
      price: 120,
      unit: "串（約 1.2kg）",
      weightG: 1200,
      stock: 68,
      badge: "每日現採",
      isFeatured: false,
      image: "image/02－香蕉.png",
      description: "高雄旗山溪沖積土壤栽培，生長週期足月採收，低溫催熟均勻黃透，口感紮實彈牙，運動補給與早餐首選。",
      storageTip: "請懸掛於陰涼通風處避免壓傷；表皮出現微糖斑時甜度最高，切勿直接放入冷凍未去皮保存。",
      specs: [
        { label: "1串日常量（1.2kg）", price: 120, weightG: 1200 },
        { label: "2串超值組（2.4kg）", price: 220, weightG: 2400 }
      ]
    },
    {
      id: "fruit-03",
      sku: "HJ-003",
      name: "枋山愛文芒果",
      subtitle: "海風吹拂在叢紅熟成，金黃果肉細緻零纖維",
      category: "當季鮮果",
      origin: "屏東枋山",
      seasons: [5, 6, 7, 8],
      sweetnessBrix: 15.8,
      sweetnessStars: 5,
      price: 490,
      unit: "盒（6入 / 約 2.0kg）",
      weightG: 2000,
      stock: 28,
      badge: "外銷等級",
      isFeatured: true,
      image: "image/03－芒果.png",
      description: "屏東枋山背山面海的強勁落山風與充足日照，造就愛文芒果特有的濃郁果香與高甜度，堅持樹上轉紅八分熟採收。",
      storageTip: "收到後若表皮尚微帶粉感可常溫放 1–2 天待果蒂散發香氣；熟軟後請冷藏並於 4 天內享用。",
      specs: [
        { label: "6入精選盒（2.0kg）", price: 490, weightG: 2000 },
        { label: "10入澎湃箱（3.2kg）", price: 780, weightG: 3200 }
      ]
    },
    {
      id: "fruit-04",
      sku: "HJ-004",
      name: "關廟金鑽鳳梨",
      subtitle: "連芯都清甜脆口，不咬舌的陽光黃金果",
      category: "當季鮮果",
      origin: "台南關廟",
      seasons: [3, 4, 5, 6, 7],
      sweetnessBrix: 16.0,
      sweetnessStars: 4,
      price: 220,
      unit: "組（2顆 / 約 2.6kg）",
      weightG: 2600,
      stock: 50,
      badge: "產地直送",
      isFeatured: false,
      image: "image/04－鳳梨.png",
      description: "台南關廟紅砂土坡地種植，排水性佳使糖分高度濃縮，果肉細緻金黃、酸甜黃金比例，切塊單吃或入菜皆宜。",
      storageTip: "整顆未切常溫陰涼處可放 4–5 天，建議倒放讓糖分回流；切塊後請裝保鮮盒冷藏。",
      specs: [
        { label: "2顆分享組（2.6kg）", price: 220, weightG: 2600 },
        { label: "4顆團購箱（5.2kg）", price: 410, weightG: 5200 }
      ]
    },
    {
      id: "fruit-05",
      sku: "HJ-005",
      name: "花蓮沙地大西瓜",
      subtitle: "秀姑巒溪畔砂礫地栽種，沙脆多汁消暑首選",
      category: "當季鮮果",
      origin: "花蓮玉里",
      seasons: [5, 6, 7, 8, 9],
      sweetnessBrix: 13.0,
      sweetnessStars: 4,
      price: 360,
      unit: "顆（約 6.5kg）",
      weightG: 6500,
      stock: 20,
      badge: "夏日必備",
      isFeatured: false,
      image: "image/05－西瓜.png",
      description: "花蓮純淨溪水灌溉，日照時數足、果肉呈亮紅起沙質地，敲擊聲渾厚清響，冰鎮後咬下瞬間沁涼解渴。",
      storageTip: "未切開請置於陰涼通風處；切開後請用保鮮膜緊密貼合果面並冷藏，3 天內食用風味最佳。",
      specs: [
        { label: "單顆精選（6.5kg）", price: 360, weightG: 6500 },
        { label: "特大顆家庭裝（9.0kg）", price: 490, weightG: 9000 }
      ]
    },
    {
      id: "fruit-06",
      sku: "HJ-006",
      name: "溪湖巨峰紫葡萄",
      subtitle: "果粉均勻飽滿，爆汁濃郁的紫寶石",
      category: "精品禮盒",
      origin: "彰化溪湖",
      seasons: [6, 7, 11, 12, 1],
      sweetnessBrix: 17.5,
      sweetnessStars: 5,
      price: 420,
      unit: "盒（2斤 / 約 1.2kg）",
      weightG: 1200,
      stock: 36,
      badge: "果粉滿分",
      isFeatured: true,
      image: "image/06－葡萄.png",
      description: "溫室疏果控產栽種，每串維持適中果粒數，讓養分完整集中，果皮覆蓋厚實天然果粉，皮薄多汁帶濃厚酒香。",
      storageTip: "先勿水洗！以紙巾包裹放入透氣袋冷藏可放 7 天；要吃時再連蒂剪下以流動清水沖洗。",
      specs: [
        { label: "2斤禮盒（1.2kg）", price: 420, weightG: 1200 },
        { label: "4斤雙層箱（2.4kg）", price: 790, weightG: 2400 }
      ]
    },
    {
      id: "fruit-07",
      sku: "HJ-007",
      name: "大湖香水草莓",
      subtitle: "清晨露水採摘，果型飽滿香甜微酸超迷人",
      category: "當季鮮果",
      origin: "苗栗大湖",
      seasons: [12, 1, 2, 3],
      sweetnessBrix: 12.8,
      sweetnessStars: 4,
      price: 450,
      unit: "盒（1斤 / 約 600g）",
      weightG: 600,
      stock: 25,
      badge: "冬季限定",
      isFeatured: true,
      image: "image/07－草莓.png",
      description: "大湖高架無毒培育，避開地面泥沙接觸，每日清晨現採直送，果肉粉紅柔嫩、香氣撲鼻，適合鮮食或搭配甜點。",
      storageTip: "嬌嫩怕水氣，請原盒鋪廚房紙巾冷藏，勿先拔蒂頭與清洗，2–3 天內儘早品嚐。",
      specs: [
        { label: "1斤特大果盒（600g）", price: 450, weightG: 600 },
        { label: "2斤派對雙盒（1.2kg）", price: 860, weightG: 1200 }
      ]
    },
    {
      id: "fruit-08",
      sku: "HJ-008",
      name: "大內網室紅木瓜",
      subtitle: "紅橘果肉滑順綿密，自然熟甜少澀味",
      category: "經典日常",
      origin: "台南大內",
      seasons: [1, 2, 3, 4, 8, 9, 10, 11, 12],
      sweetnessBrix: 13.5,
      sweetnessStars: 4,
      price: 180,
      unit: "組（2顆 / 約 1.6kg）",
      weightG: 1600,
      stock: 44,
      badge: "營養滿點",
      isFeatured: false,
      image: "image/08－木瓜.png",
      description: "網室防蟲安心栽培的台農二號木瓜，果肉橙紅厚實、口感像布丁般細膩，無論鮮食或打成木瓜牛奶都濃郁滑順。",
      storageTip: "果蒂呈黃色、輕按微軟即可切開食用；未完全轉黃前請放置室溫通風處後熟。",
      specs: [
        { label: "2顆家常組（1.6kg）", price: 180, weightG: 1600 },
        { label: "4顆鮮乳組（3.2kg）", price: 340, weightG: 3200 }
      ]
    },
    {
      id: "fruit-09",
      sku: "HJ-009",
      name: "燕巢珍珠芭樂",
      subtitle: "泥火山土壤富含礦物質，清脆回甘維他命C豐富",
      category: "經典日常",
      origin: "高雄燕巢",
      seasons: [1, 2, 3, 4, 9, 10, 11, 12],
      sweetnessBrix: 12.2,
      sweetnessStars: 4,
      price: 190,
      unit: "袋（3斤 / 約 1.8kg）",
      weightG: 1800,
      stock: 60,
      badge: "爽脆代表",
      isFeatured: false,
      image: "image/09－芭樂.png",
      description: "燕巢特有青灰岩泥火山土質孕育，果肉厚實籽少、入口清脆響亮，尾韻回甘帶淡淡清香，耐放又涮嘴。",
      storageTip: "連同套袋裝入塑膠袋綁緊冷藏，可維持脆度長達 10 天；切開後灑少許梅粉更添風味。",
      specs: [
        { label: "3斤爽脆袋（1.8kg）", price: 190, weightG: 1800 },
        { label: "6斤家庭箱（3.6kg）", price: 360, weightG: 3600 }
      ]
    },
    {
      id: "fruit-010",
      sku: "HJ-010",
      name: "古坑黃金柳橙",
      subtitle: "金黃皮薄汁多，天然柑橘精油香氣清甜",
      category: "經典日常",
      origin: "雲林古坑",
      seasons: [11, 12, 1, 2],
      sweetnessBrix: 13.8,
      sweetnessStars: 4,
      price: 210,
      unit: "箱（5斤 / 約 3.0kg）",
      weightG: 3000,
      stock: 55,
      badge: "冬季維C",
      isFeatured: false,
      image: "image/10－柳橙.png",
      description: "雲林古坑山坡老欉柳丁，果皮細緻光亮、果汁率高且酸度溫和，切丁鮮吃或現榨成 100% 純柳橙汁皆完美。",
      storageTip: "陰涼通風處可放 10 天，若天氣較暖建議置於冰箱蔬果室冷藏可保存 3 週以上。",
      specs: [
        { label: "5斤元氣箱（3.0kg）", price: 210, weightG: 3000 },
        { label: "10斤澎湃箱（6.0kg）", price: 390, weightG: 6000 }
      ]
    },
    {
      id: "fruit-011",
      sku: "HJ-011",
      name: "紐西蘭陽光金奇異果",
      subtitle: "Zespri 同級空運嚴選，金黃果肉酸甜熱帶香",
      category: "進口精選",
      origin: "紐西蘭豐盛灣",
      seasons: [4, 5, 6, 7, 8, 9, 10],
      sweetnessBrix: 16.5,
      sweetnessStars: 5,
      price: 350,
      unit: "盒（6入 / 約 750g）",
      weightG: 750,
      stock: 48,
      badge: "進口熱銷",
      isFeatured: false,
      image: "image/11－奇異果.png",
      description: "空運冷鏈直送的金黃奇異果，表皮光滑少絨毛，果肉柔滑多汁、富含奇異果酵素與高倍維他命 C，飯後一顆助消化。",
      storageTip: "想快點吃可與蘋果同放紙袋室溫催熟 1–2 天；熟軟後冷藏保存可放 10 天。",
      specs: [
        { label: "6入體驗盒（750g）", price: 350, weightG: 750 },
        { label: "12入家庭盒（1.5kg）", price: 660, weightG: 1500 }
      ]
    },
    {
      id: "fruit-012",
      sku: "HJ-012",
      name: "集集雙色紅火龍果",
      subtitle: "花青素滿滿、果肉清甜滑潤無草腥味",
      category: "當季鮮果",
      origin: "南投集集",
      seasons: [6, 7, 8, 9, 10, 11],
      sweetnessBrix: 14.2,
      sweetnessStars: 4,
      price: 280,
      unit: "盒（4入 / 約 1.8kg）",
      weightG: 1800,
      stock: 38,
      badge: "草生栽培",
      isFeatured: false,
      image: "image/12－火龍果.png",
      description: "南投集集草生栽培紅龍果，人工夜間授粉確保果實飽滿碩大，甜度高且口感水嫩滑順，富含膳食纖維與甜菜紅素。",
      storageTip: "可直接置於冰箱冷藏 10–14 天，冰冰涼涼切對半以湯匙挖食最過癮。",
      specs: [
        { label: "4入輕盈盒（1.8kg）", price: 280, weightG: 1800 },
        { label: "8入分享箱（3.6kg）", price: 520, weightG: 3600 }
      ]
    },
    {
      id: "fruit-013",
      sku: "HJ-013",
      name: "大樹玉荷包荔枝",
      subtitle: "核小肉厚晶瑩飽滿，爆汁清甜不燥熱",
      category: "精品禮盒",
      origin: "高雄大樹",
      seasons: [5, 6],
      sweetnessBrix: 18.8,
      sweetnessStars: 5,
      price: 540,
      unit: "盒（3斤 / 約 1.8kg）",
      weightG: 1800,
      stock: 22,
      badge: "極短產季",
      isFeatured: false,
      image: "image/13－荔枝.png",
      description: "高雄大樹高屏溪畔老欉玉荷包，果棘微刺、果肉雪白厚實且籽極小，輕輕一剝汁水四溢，每年僅約兩週的珍貴饗宴。",
      storageTip: "剪去枝葉保留少許果蒂，以微濕報紙包裹裝入保鮮袋冷藏，可鎖水保鮮 5 天。",
      specs: [
        { label: "3斤去枝禮盒（1.8kg）", price: 540, weightG: 1800 },
        { label: "5斤尊榮箱（3.0kg）", price: 850, weightG: 3000 }
      ]
    },
    {
      id: "fruit-014",
      sku: "HJ-014",
      name: "拉拉山雲霧水蜜桃",
      subtitle: "粉嫩柔絨多汁化口，送禮首選的高山甜香",
      category: "精品禮盒",
      origin: "桃園復興拉拉山",
      seasons: [6, 7, 8],
      sweetnessBrix: 15.2,
      sweetnessStars: 5,
      price: 680,
      unit: "盒（6入 / 約 1.2kg）",
      weightG: 1200,
      stock: 18,
      badge: "送禮首選",
      isFeatured: false,
      image: "image/14－水蜜桃.png",
      description: "高海拔雲霧滋養的頂級水蜜桃，果皮呈現天然玫瑰粉暈，成熟後輕撕即可去皮，入口即化、蜜汁滿盈唇齒留香。",
      storageTip: "水蜜桃怕碰傷，請小心以指腹輕托；若尚未熟軟請常溫放 1 天，變軟有香氣即放入冷藏。",
      specs: [
        { label: "6入尊貴禮盒（1.2kg）", price: 680, weightG: 1200 },
        { label: "8入御選禮盒（1.6kg）", price: 880, weightG: 1600 }
      ]
    },
    {
      id: "fruit-015",
      sku: "HJ-015",
      name: "林邊黑珍珠蓮霧",
      subtitle: "海風鹽分灌溉出的暗紅寶石，海綿少脆甜多汁",
      category: "精品禮盒",
      origin: "屏東林邊",
      seasons: [12, 1, 2, 3, 4],
      sweetnessBrix: 13.2,
      sweetnessStars: 4,
      price: 460,
      unit: "盒（8入 / 約 1.3kg）",
      weightG: 1300,
      stock: 30,
      badge: "海風孕育",
      isFeatured: false,
      image: "image/15－蓮霧.png",
      description: "屏東林邊沿海鹽分地帶栽種，造就色澤深紅發亮、果肚緊實無海綿心，清脆咬下滿口甜水，年節拜訪最具體面。",
      storageTip: "切勿清洗後才冰！原盒封好放入冰箱冷藏 5–7 天仍保清脆，食用前再以清水輕洗即可。",
      specs: [
        { label: "8入精品禮盒（1.3kg）", price: 460, weightG: 1300 },
        { label: "12入年節禮盒（2.0kg）", price: 680, weightG: 2000 }
      ]
    }
  ];

  /* 客製禮盒盒型選項（供第 4 頁使用） */
  const GIFT_BOXES = [
    { id: "box-6", name: "簡約原木 6 入禮盒", capacity: 6, boxFee: 120, desc: "溫潤牛皮手提盒，適合親友小聚與日常感謝" },
    { id: "box-9", name: "御選燙金 9 入禮盒", capacity: 9, boxFee: 180, desc: "經典墨綠燙金硬殼禮盒，體面大方送禮首選" },
    { id: "box-12", name: "企業尊榮 12 入大箱", capacity: 12, boxFee: 240, desc: "加厚防撞內襯大禮盒，適合節慶送禮或團隊分享" }
  ];

  /* 季節主題配色（供第 6 頁產季日曆使用） */
  const SEASON_THEMES = {
    spring: {
      label: "春採嫩綠季（3–5月）",
      bg: "#f4f8f1",
      accent: "#2d8a56",
      tint: "#dff2e6",
      note: "春雨滋潤後鳳梨、芭樂與初夏玉荷包陸續登場，酸甜爽口最開胃。"
    },
    summer: {
      label: "盛夏芒黃季（6–8月）",
      bg: "#fff9ec",
      accent: "#e07a16",
      tint: "#fdecc8",
      note: "陽光最熾熱的盛產期，芒果、大西瓜、水蜜桃與火龍果甜度直衝高峰。"
    },
    autumn: {
      label: "金秋豐收季（9–11月）",
      bg: "#fdf5ee",
      accent: "#c95b2b",
      tint: "#fae3d4",
      note: "秋風起、日夜溫差擴大，高山蜜蘋果與紅龍果進入最佳風味期。"
    },
    winter: {
      label: "暖冬紅寶石季（12–2月）",
      bg: "#fcf3f4",
      accent: "#bf3b4b",
      tint: "#fadde2",
      note: "低溫鎖住糖分，大湖草莓、林邊黑珍珠蓮霧與古坑柳橙接力甜蜜上市。"
    }
  };

  /* 產地果農故事（供第 7 頁產地溯源使用，座標對應 896x1200 真實台灣地形圖） */
  const FARM_STORIES = [
    {
      id: "farm-lishan",
      region: "台中梨山",
      farmer: "林伯伯果園（海拔 1,900m）",
      crop: "高山蜜蘋果",
      coords: { x: 562, y: 392 },
      years: 32,
      story: "堅持草生栽培與減藥管理，讓瓢蟲與蜜蜂回到果園，只為保留蘋果最純粹的蜜香與脆度。"
    },
    {
      id: "farm-dahu",
      region: "苗栗大湖",
      farmer: "陳家高架草莓園",
      crop: "香水草莓",
      coords: { x: 448, y: 338 },
      years: 18,
      story: "清晨五點趁著露水未乾前手採，導入溫控水耕營養液管理，讓每一顆草莓色澤紅亮、農藥零檢出。"
    },
    {
      id: "farm-guanmiao",
      region: "台南關廟",
      farmer: "許氏砂坡鳳梨班",
      crop: "關廟金鑽鳳梨",
      coords: { x: 316, y: 772 },
      years: 26,
      story: "依循四時節氣幫每顆鳳梨戴上防曬帽，防止烈日曬傷，切開後連鳳梨心都能爽脆入口。"
    },
    {
      id: "farm-fangshan",
      region: "屏東枋山",
      farmer: "海風向陽果園",
      crop: "枋山愛文芒果",
      coords: { x: 408, y: 1005 },
      years: 22,
      story: "在落山風與海風夾擊中紮根的芒果樹，為抵禦強風將養分全數鎖進果實，甜度常年維持 15 度以上。"
    }
  ];

  /* 優惠碼（供第 8 頁購物車使用） */
  const COUPONS = {
    HONGJIN100: { code: "HONGJIN100", label: "新客見面折 NT$100", type: "fixed", value: 100, minSpend: 600 },
    FRUIT88: { code: "FRUIT88", label: "鮮果季享 88 折", type: "percent", value: 0.88, minSpend: 1000 }
  };

  /* 示範會員歷史訂單（供第 9 頁會員專區使用） */
  const DEFAULT_ORDERS = [
    {
      orderId: "HJ2026112401",
      createdAt: "2026-11-24 14:20",
      status: "已送達",
      statusStep: 3,
      receiver: "王小明",
      address: "台北市大安區信義路四段 120 號",
      total: 1290,
      items: [
        { id: "fruit-01", name: "高山蜜蘋果", spec: "8入家庭箱（2.2kg）", price: 720, qty: 1, image: "image/01－蘋果.png" },
        { id: "fruit-06", name: "溪湖巨峰紫葡萄", spec: "2斤禮盒（1.2kg）", price: 420, qty: 1, image: "image/06－葡萄.png" }
      ]
    },
    {
      orderId: "HJ2026112809",
      createdAt: "2026-11-28 09:45",
      status: "低溫配送中",
      statusStep: 2,
      receiver: "王小明",
      address: "台中市西區公益路 210 號",
      total: 910,
      items: [
        { id: "fruit-07", name: "大湖香水草莓", spec: "1斤特大果盒（600g）", price: 450, qty: 1, image: "image/07－草莓.png" },
        { id: "fruit-15", name: "林邊黑珍珠蓮霧", spec: "8入精品禮盒（1.3kg）", price: 460, qty: 1, image: "image/15－蓮霧.png" }
      ]
    }
  ];

  /* 購物須知 FAQ（供第 10 頁使用） */
  const FAQS = [
    {
      q: "下單後多久會收到水果？如何配送？",
      a: "每日 14:00 前完成訂單，當日由產地與台中集貨中心完成分級包裝，隔日以全程 4°C 黑貓低溫冷藏宅配寄達（週日無配送）。"
    },
    {
      q: "收到水果若有壓傷或壞果怎麼辦？",
      a: "宏錦水果行提供「48 小時鮮度保證」。若開箱發現嚴重碰撞或腐壞，請於收貨 48 小時內拍照並透過客服表單或電話聯繫，我們將立即依比例退款或免費補寄。"
    },
    {
      q: "免運費門檻怎麼計算？",
      a: "全館常態滿 NT$1,200 即享免低溫運費（未滿酌收 NT$160 低溫宅配費）。客製禮盒與預算配對組合皆可合併計算。"
    },
    {
      q: "可以指定節慶賀卡內容或企業大宗採購嗎？",
      a: "可以！您可於「客製禮盒」頁面撰寫專屬賀詞；若企業採購超過 20 盒以上，歡迎於「關於與須知」頁面留言，將有專人提供報價與分批配送規劃。"
    }
  ];

  global.HONGJIN_DATA = {
    SITE_CONFIG,
    SITE_PAGES,
    FRUITS_DATA,
    GIFT_BOXES,
    SEASON_THEMES,
    FARM_STORIES,
    COUPONS,
    DEFAULT_ORDERS,
    FAQS
  };
})(window);
