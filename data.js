const DAYS = [
  { id: "1231", label: "12/31", week: "四", name: "大晦日" },
  { id: "0101", label: "1/1", week: "五", name: "元日" },
  { id: "0102", label: "1/2", week: "六", name: "初二" },
  { id: "0103", label: "1/3", week: "日", name: "初三" },
  { id: "0104", label: "1/4", week: "一", name: "初四" }
];

const KINDS = ["全部", "參拜", "商場", "車站", "通宵"];

const VENUES = [
  {
    name: "太宰府天滿宮",
    area: "太宰府",
    kind: "參拜",
    confidence: "官方",
    source: "太宰府天滿宮，2026-12-01",
    url: "https://www.dazaifutenmangu.or.jp/archives/2005",
    note: "御守、祈願、御朱印喺開門期間都辦。御本殿正面參拜已於 2026-09-19 恢復。有交通管制；1/1–1/3 往太宰府嘅「旅人」巴士停駛，請改搭西鐵電車。",
    hours: {
      "1231": "06:30 開門，通宵",
      "0101": "24 小時",
      "0102": "24 小時",
      "0103": "24 小時",
      "0104": "開至 21:00"
    }
  },
  {
    name: "筥崎宮",
    area: "東區",
    kind: "參拜",
    confidence: "官方",
    source: "筥崎宮，2026-11-24",
    url: "https://hakozakigu.or.jp/2026/11/24/1126/",
    note: "地鐵箱崎線箱崎宮前。參拜 1/1 00:00 至 1/2 21:00 連續開放。授與：12/31 08:30–17:00、1/1 00:00 至 1/2 20:30、1/3 08:30–20:30。1/1–6 巴士改道；1/3 玉取祭。",
    hours: {
      "1231": "大門未核實；授與08:30–17:00",
      "0101": "0:00 起通宵",
      "0102": "開至 21:00",
      "0103": "06:00–21:00",
      "0104": "06:00–19:00"
    }
  },
  {
    name: "櫛田神社",
    area: "博多",
    kind: "參拜",
    confidence: "未公布鐘點",
    source: "福岡縣觀光資訊（交通）",
    url: "https://www.crossroadfukuoka.jp/spot/12510",
    note: "由七隈線櫛田神社前站行約 2 分鐘。跨年參拜時段未確認。",
    hours: {
      "1231": "鐘點未公布",
      "0101": "鐘點未公布",
      "0102": "鐘點未公布",
      "0103": "鐘點未公布",
      "0104": "鐘點未公布"
    }
  },
  {
    name: "住吉神社",
    area: "博多",
    kind: "參拜",
    confidence: "官方",
    source: "筑前國一之宮 住吉神社",
    url: "https://www.nihondaiichisumiyoshigu.jp/news/3273/",
    note: "1/1–2 全日開放；1/3 09:00 三日惠比須神社例祭，1/4–5 06:00–19:00。授與所 12/31 23:00 起，1/1 至22:00，1/2–3 08:00–22:00。",
    hours: {
      "1231": "大門未核實；授與23:00起",
      "0101": "全日",
      "0102": "全日",
      "0103": "開至 22:00",
      "0104": "06:00–19:00"
    }
  },
  {
    name: "宗像大社",
    area: "宗像",
    kind: "參拜",
    confidence: "官方",
    source: "宗像大社，2026-12-25",
    url: "https://munakata-taisha.or.jp/archives/1579",
    note: "1/1 00:00 至 1/4 00:00 神門及授與所連續開放；1/1–3 祈願、御朱印 08:00–19:00。1/4–11 神門 06:00–17:00，授與／祈願／御朱印 08:00–17:00。JR 東郷站玄海 BRT 12/31–1/3 停駛。",
    hours: {
      "1231": "跨日 00:00 開門",
      "0101": "全日",
      "0102": "全日",
      "0103": "全日（至1/4 00:00）",
      "0104": "06:00–17:00"
    }
  },
  {
    name: "Canal City 博多",
    area: "博多",
    kind: "商場",
    confidence: "官方",
    source: "キャナルシティ博多，2026-12-16",
    url: "https://canalcity.co.jp/information/detail/66",
    note: "部分店唔同時鐘。ラーメンスタジアム元旦至初三，ろくでなし・錦・一黒丸 11:00–22:00；チャーシュードリーム收到 21:00。Eggs 'n Things 11:00–22:00。1/1–3 11:00–17:00 免費書初，另有舞獅及表演。",
    hours: {
      "1231": "店 10:00–19:00",
      "0101": "店 10:00–21:00",
      "0102": "店 10:00–21:00",
      "0103": "店 10:00–21:00",
      "0104": "店 10:00–21:00"
    }
  },
  {
    name: "Canal City 餐廳",
    area: "博多",
    kind: "商場",
    confidence: "官方",
    source: "キャナルシティ博多，2026-12-16",
    url: "https://canalcity.co.jp/information/detail/66",
    note: "餐廳大時段。個別店會早收或元旦休息，例如もつ焼きふる矢元旦休。",
    hours: {
      "1231": "11:00–21:00",
      "0101": "11:00–23:00",
      "0102": "11:00–23:00",
      "0103": "11:00–23:00",
      "0104": "11:00–23:00"
    }
  },
  {
    name: "博多阪急",
    area: "博多站",
    kind: "商場",
    confidence: "官方",
    source: "博多阪急",
    url: "https://www.hankyu-dept.co.jp/hakata/map/index.html",
    note: "平常全館 10:00–20:00。12月31日 1–8 樓收到 18:00，地庫食品 9:30 起。1月2日全館 10:00–18:00，可能因人多提早開。",
    hours: {
      "1231": "10:00–18:00",
      "0101": "休",
      "0102": "10:00–18:00",
      "0103": "平常 10:00–20:00",
      "0104": "平常 10:00–20:00"
    }
  },
  {
    name: "岩田屋本店",
    area: "天神",
    kind: "商場",
    confidence: "官方",
    source: "岩田屋・福岡三越，2026-12-07",
    url: "https://www.iwataya-mitsukoshi.mistore.jp/iwataya/minishop/news_list/nenmatsunenshi.html",
    note: "食品樓 12月31日 9:30 起。新館 7 樓食堂大晦日收到 18:00，1月2日 11:00–20:00。愛馬仕、卡地亞大晦日休。",
    hours: {
      "1231": "10:00–18:00",
      "0101": "休",
      "0102": "10:00–18:00",
      "0103": "回復平常",
      "0104": "平常"
    }
  },
  {
    name: "福岡三越",
    area: "天神",
    kind: "商場",
    confidence: "官方",
    source: "岩田屋・福岡三越，2026-12-07",
    url: "https://www.iwataya-mitsukoshi.mistore.jp/mitsukoshi/news_list/nenmatsunenshi.html",
    note: "地下 2 食品大晦日 9:30–18:00。1月2日 10:00–18:00。6 樓休息室暫時關閉，與新年無關。",
    hours: {
      "1231": "10:00–18:00",
      "0101": "休",
      "0102": "10:00–18:00",
      "0103": "回復平常",
      "0104": "平常"
    }
  },
  {
    name: "AMU 廣場博多",
    area: "博多站",
    kind: "商場",
    confidence: "官方",
    source: "JR博多シティ，2026-11-26",
    url: "https://www.jrhakatacity.com/newsevent/detail/?cd=000904",
    note: "主商場 1–8 樓元旦休；但 2F Starbucks、B1 部分店（例如麥當勞 11:00–21:00）例外。9–10 樓食堂元旦休；1/2 或提早開。",
    hours: {
      "1231": "10:00–18:00",
      "0101": "1–8 樓休",
      "0102": "通常營業",
      "0103": "通常營業",
      "0104": "通常營業"
    }
  },
  {
    name: "AMU EST",
    area: "博多站",
    kind: "商場",
    confidence: "官方",
    source: "JR博多シティ，2026-11-26",
    url: "https://www.jrhakatacity.com/newsevent/detail/?cd=000904",
    note: "元旦基本上休，有個別店例外。",
    hours: {
      "1231": "10:00–18:00",
      "0101": "休",
      "0102": "10:00–20:00",
      "0103": "通常營業",
      "0104": "通常營業"
    }
  },
  {
    name: "啦啦寶都福岡",
    area: "博多區那珂",
    kind: "商場",
    confidence: "官方",
    source: "ららぽーと福岡，2026-12-02",
    url: "https://mitsui-shopping-park.com/lalaport/fukuoka/info/3704341.html",
    note: "JR 竹下站步行約 9 分鐘。元旦餐廳同美食廣場 11:00–20:00，個別店可能唔同。",
    hours: {
      "1231": "店 10:00–18:00",
      "0101": "店 10:00–19:00",
      "0102": "通常營業",
      "0103": "通常營業",
      "0104": "通常營業"
    }
  },
  {
    name: "天神地下街",
    area: "天神",
    kind: "商場",
    confidence: "官方",
    source: "天神地下街，2026-12-15",
    url: "https://www.tenchika.com/topics/detail.php?id=585",
    note: "12/31 餐飲最早 07:00 開、一般 17:00 關，部分店至 19:00。1/1 店舖同停車場休；1/2 初賣，餐飲各店不同。日本時間。",
    hours: {
      "1231": "商店 10:00–17:00",
      "0101": "休",
      "0102": "商店 10:00–20:00",
      "0103": "平常",
      "0104": "平常"
    }
  },
  {
    name: "博多デイトス 麵街道",
    area: "博多站",
    kind: "車站",
    confidence: "官方",
    source: "JR博多シティ，2026-11-26",
    url: "https://www.jrhakatacity.com/newsevent/detail/?cd=000904",
    note: "2 樓。店與店之間可能有少少差別。由機場落地可以先嚟呢度。",
    hours: {
      "1231": "11:00–18:00",
      "0101": "11:00–18:00",
      "0102": "通常營業",
      "0103": "通常營業",
      "0104": "通常營業"
    }
  },
  {
    name: "博多のごはん処",
    area: "博多站",
    kind: "車站",
    confidence: "官方",
    source: "JR博多シティ，2026-11-26",
    url: "https://www.jrhakatacity.com/newsevent/detail/?cd=000904",
    note: "デイトス地下。元旦有飯食。",
    hours: {
      "1231": "11:00–20:00",
      "0101": "11:00–20:00",
      "0102": "通常營業",
      "0103": "通常營業",
      "0104": "通常營業"
    }
  },
  {
    name: "みやげもん市場",
    area: "博多站",
    kind: "車站",
    confidence: "官方",
    source: "JR博多シティ，2026-11-26",
    url: "https://www.jrhakatacity.com/newsevent/detail/?cd=000904",
    note: "手信。元旦照開，鐘點比平日短。",
    hours: {
      "1231": "08:00–19:00",
      "0101": "09:00–18:00",
      "0102": "通常營業",
      "0103": "通常營業",
      "0104": "通常營業"
    }
  },
  {
    name: "Yodobashi 博多",
    area: "博多站", kind: "商場", confidence: "官方",
    source: "Yodobashi，2026-12-4", url: "https://www.yodobashi.com/ec/support/news/2612040033654/index.html",
    note: "網購取貨24小時不等於店內營業時間；商場其他店另計。",
    hours: { "1231": "09:30–20:00", "0101": "08:00–21:00", "0102": "09:30–21:00", "0103": "09:30–21:00", "0104": "09:30–22:00" }
  },
  {
    name: "博多一番街",
    area: "博多站", kind: "車站", confidence: "官方",
    source: "博多一番街，2026-12-21", url: "https://hakata-1bangai.com/news/detail323.html",
    note: "元旦僅6店：Inaba 09–19:30、Longhu 11–18、Hyakusai 10–20、 一幸舍10–17、Kanaya 07–23、大山11–23；其他日期各店時段不同。",
    hours: { "1231": "多數至20:00；個別較晚", "0101": "6間店開", "0102": "通常（各店）", "0103": "通常（各店）", "0104": "通常（各店）" }
  },
  {
    name: "柳橋連合市場",
    area: "柳橋", kind: "商場", confidence: "官方",
    source: "市場協會，2026-12-24", url: "https://yanagibashi-rengo.net/news/2026%E5%B9%B4%E6%9C%AB%E3%81%AE%E5%96%B6%E6%A5%AD%E3%81%AE%E3%81%8A%E3%81%97%E3%82%89%E3%81%9B/",
    note: "市場1/1–4原則休市、1/5初賣，12/31各店營業各異。",
    hours: { "1231": "各店不同", "0101": "休市（原則）", "0102": "休市（原則）", "0103": "休市（原則）", "0104": "休市（原則）" }
  },
  {
    name: "唐吉訶德中洲",
    area: "中洲",
    kind: "通宵",
    confidence: "通宵店慣例",
    source: "中洲分店一般營業時間",
    url: "https://www.donki-global.com/zhtw/store/shop_detail.php?shop_id=278",
    note: "官網通常24小時，2026–27 特別假日時段未核實。藥妝、食物、轉換插頭，出發前先查分店。",
    hours: {
      "1231": "通常24小時；節日未核實",
      "0101": "通常24小時；節日未核實",
      "0102": "通常24小時；節日未核實",
      "0103": "通常24小時；節日未核實",
      "0104": "通常24小時；節日未核實"
    }
  },
  {
    name: "便利店",
    area: "全市",
    kind: "通宵",
    confidence: "全國慣例",
    source: "7-Eleven／Lawson／FamilyMart",
    url: "https://www.sej.co.jp/",
    note: "元旦最穩陣的飯同熱飲。車站同機場出面都有。",
    hours: {
      "1231": "多數 24 小時",
      "0101": "多數 24 小時",
      "0102": "多數 24 小時",
      "0103": "多數 24 小時",
      "0104": "多數 24 小時"
    }
  }
];

const PLANS = [
  {
    day: "1月1日",
    title: "想參拜",
    steps: [
      "想凌晨去太宰府，可搭西鐵除夕通宵車。由西鐵福岡（天神）出發，部分班次要喺西鐵二日市轉車。",
      "唔想出市區，就去筥崎宮。地鐵箱崎宮前，由零時開到初二晚上。",
      "櫛田神社由七隈線櫛田神社前站行約 2 分鐘。跨年參拜時段未確認，出發前先查。"
    ]
  },
  {
    day: "1月1日",
    title: "想食同買",
    steps: [
      "百貨店全休。去 Canal City，商店 10:00，餐廳 11:00。",
      "博多區那珂嘅啦啦寶都商店開到 19:00，JR 竹下站步行約 9 分鐘。",
      "只想快速食麵：博多站麵街道 11:00–18:00，唔使離開車站。"
    ]
  },
  {
    day: "1月2日",
    title: "想排福袋",
    steps: [
      "博多阪急、岩田屋、福岡三越都係 10:00–18:00。朝早會有人龍。",
      "AMU 1月2日回復通常營業，可能提早開。",
      "梅田阪急係初三先初賣。博多阪急跟自己的公告，初二已經開。"
    ]
  }
];

const CITIES = [
  {
    id: "fukuoka",
    name: "福岡",
    airport: "FUK",
    region: "九州",
    flight: "約 3 小時 10 分",
    band: "元旦有直飛",
    freq: "密",
    airlines: "國泰、香港快運、香港航空、大灣區航空",
    shop: "Canal City、啦啦寶都開。三間百貨店休。",
    hatsuuri: "博多阪急、岩田屋、三越：1月2日",
    shrine: "太宰府天滿宮 24 小時",
    body: "今次的主場。由香港落機，可以先搭接駁巴士再轉地鐵，或者喺國際線直接搭巴士入市區。元旦可以去神社或者 Canal City。",
    points: [
      "國際線免費接駁去國內線尾班 23:21（車程約 10 分鐘，未計等車），再搭地鐵去博多；國際線直達博多站筑紫口巴士尾班 21:00。深夜先確認地鐵尾班，趕唔切可搭的士。",
      "西鐵 12/31 至 1/1 通宵行車，天神至太宰府約每 30 分鐘一班；福岡市地鐵 12/30 至 1/3 行假日班次，1/1 凌晨 0 時至 2 時幾加開 30 班，唔係通宵。",
      "1/1–1/3 直達太宰府嘅「旅人」巴士及太宰府社區巴士 Mahoroba 停駛；可改喺天神搭西鐵日間直通「初詣號」。",
      "詳細鐘點喺上面開門表。"
    ]
  },
  {
    id: "tokyo",
    name: "東京",
    airport: "HND／NRT",
    region: "關東",
    flight: "羽田約 3 小時 30 分，成田約 3 小時 45 分",
    band: "元旦有直飛",
    freq: "密",
    airlines: "國泰、日本航空、全日空、香港快運、香港航空、大灣區航空、捷星日本",
    shop: "主要百貨元旦休；唐吉訶德一般 24 小時，假期逐店確認。便利店及機場店亦按各店。",
    hatsuuri: "三越伊勢丹 1月2日；高島屋、大丸東京 1月3日；東武池袋整館待核實",
    shrine: "明治神宮通宵至元日黃昏；淺草寺本堂元日 0:00 開",
    body: "兩個機場。住品川、新宿、澀谷，羽田近。成田用 Skyliner 去上野，大約 40 分鐘。",
    points: [
      "明治神宮：除夕通宵參拜至 1/1 18:30；1/2–3 閉門 18:00，1/4 17:30，1/5 16:20。御苑及授與另計。",
      "淺草寺：令和九年本堂 1/1 首場祈禱 00:00、20:30 關；1/2–5 分別 19:30、19:00、18:30、18:00 關。仲見世各店另計，境內其他區域及除夕夜間不推估。靖國神社：12/31 23:30 至 1/1 18:00，1/2–3 06:00–18:00、1/4 起 06:00–17:00。",
      "澀谷取消跨年倒數，八公像預定 12/31 06:00 至 1/1 01:00 圍封，部分道路 21:00 起管制。SHIBUYA SKY 1/1 無一般入場，只限日出特別票（先到先得）；12/31 10:00–21:00，1/2–3 縮時，按當日票務確認。宮下公園屋頂及運動設施 12/29–1/3 休，商場另計。",
      "東京 Metro、都營地下鐵包括淺草線除夕不通宵；JR 東日本僅指定六條路線有跨年臨時車。京王新宿至高尾山口通宵；京成指定市區至京成成田路段通宵並非 Skyliner 或機場全線；京急與東京 Monorail 亦非全線通宵。",
      "三越日本橋、伊勢丹新宿：1/1 休、1/2 10:00 初賣；新宿／日本橋高島屋及大丸東京 1/1–2 休、1/3 重開，新宿高島屋 09:30–18:30、日本橋本館 10:00–19:00。東武池袋整館今年休館日未核實。東京站一番街 Character Street 多數 1/1 10 或 11 點開至 18:00，店別時刻不同。",
      "晴空塔展望台 12/29–31 09:00–22:30，1/1–2 08:00–22:00，1/3 起 09:00–22:00；元旦日出特別票另抽選。Solamachi 12/31 商店至 19:00、餐飲至 21:00。哈利波特影城元旦 10:30–20:00，需預約場次。",
      "teamLab Planets 12/31–1/2 08:00–20:30；Borderless 12/31–1/5 08:30–21:00（末入 20:00），麻布台 Market 1/1–3 休不代表美術館休。森美術館 12/29、1/5 週二至 17:00，展望台另計。",
      "上野動物園 12/28–1/1、1/4 休，公園本身不等同動物園。東京國立博物館 1/1 12:00–20:00、1/2 09:30–20:00、1/4 休。兩個迪士尼園 12/29–1/5 09:00–21:00、除夕無跨年活動。築地場外市場各店營業不等同批發市場休市。"
    ]
  },
  {
    id: "osaka",
    name: "大阪",
    airport: "KIX",
    region: "關西",
    flight: "約 3 小時 30 分",
    band: "元旦有直飛",
    freq: "密",
    airlines: "國泰、香港快運、香港航空、樂桃",
    shop: "阪急梅田、阪神梅田及大丸梅田元旦同初二休。道頓堀食肆按各店假期公告。",
    hatsuuri: "阪急梅田、阪神梅田、大丸梅田：1月3日",
    shrine: "伏見稻荷境內終日開放",
    body: "關西機場。南海 Rapi:t 或 JR 去市區大約 40 至 50 分鐘。京都、奈良當一日遊。",
    points: [
      "伏見稻荷大社境內通年終日開放。令和九年授與所 1/1 至 21:00、1/2–3 06:30–21:00、1/4–5 07:30–19:30；御朱印只提供紙本，時間另計。除夕至元旦 02:00 前無露店，1/1 02:00 至 1/5 預定恢復。",
      "住吉大社：官方 12/31 22:00 至 1/1 20:00，1/2–3 06:00–19:00，1/4–5 06:00–18:00。12/31–1/5 無露店；12/31–1/3 停車場及五大力拾石關閉。南海部分空港急行 1/1–3 加停住吉大社站。",
      "阪急梅田、阪神梅田、大丸梅田 1/1–2 休、1/3 初賣。阪急地下 09:30–19:00、1–11 樓 10:00–19:00、12–13 樓餐廳 10:30–20:00；阪神 B1、1–8 樓主賣場 09:30–19:00、B2／9 樓 10:30–20:00，福袋 1/3–4；大丸 B1、1–3／6–8 樓 09:30–19:00，B2 Yamada Store 10:00–19:00，各店例外。",
      "元旦購物可選 Yodobashi 梅田相機賣場 08:00–21:00（12/31、1/2–3 09:30–21:00），Bic Camera 難波 1/1 10:00–19:00（1/2–3 至 21:00）；Namba Walk 12/31 10:00–17:00、1/1 休、1/2 11:00–20:00。",
      "大阪 Metro／New Tram 除夕不通宵，南海亦無通宵或延長。JR 大阪環狀線 1/1 00:00–約03:00、夢咲線櫻島至西九條 12/31 23:30–約03:00 加班，約 10 分鐘一班，其他段無除夕臨時車。京阪本線等指定路線通宵（大津線除外）；近鐵指定路段通宵，請按站查時間，唔代表所有路線。",
      "USJ：12/31 普通票至 17:00、17:00–19:00 閉園，跨年派對 19:00 至 1/1 21:00 要專用 Party Pass；1/1 普通票 02:00 起可入。JR 夢咲線 03:00 左右至清晨頭班之間停駛，唔好預有全晚回程。",
      "大阪城天守閣及豐臣石垣館 12/28–1/1 休，公園非同一休館範圍。海遊館 12/29–31 08:30–20:30、1/1 09:00–20:00、1/2–3 08:30–20:00（末入閉館前一小時），天保山商場店別另計。",
      "奈良東大寺大佛殿 1/1 00:00–08:00 免費，08:00 起正常收費。春日大社元日 00:00 初詣，1/1–11 只授紙本御朱印，春日五大龍神、水谷九社巡拜受付暫停；神社交通管制，宜搭公共交通。"
    ]
  },
  {
    id: "nagoya",
    name: "名古屋",
    airport: "NGO",
    region: "中部",
    flight: "約 3 小時 30 分",
    band: "元旦有直飛",
    freq: "密",
    airlines: "國泰、香港快運",
    shop: "松坂屋與 JR 名古屋高島屋 1/1–2 休，榮三越元旦休。部分電器店及 Outlet 元旦營業。",
    hatsuuri: "榮三越 1/2 09:00；松坂屋、JR 名古屋高島屋 1/3 09:30",
    shrine: "熱田神宮可24小時參拜，授與所假期夜間時段未核實",
    body: "中部機場。名鐵 μ-SKY 最快 28 分鐘到名鐵名古屋站，須另購特別車輛券。T1 Access Plaza 與 T2 有免費接駁巴士。可以作中部同北陸的入口。",
    points: [
      "熱田神宮官方 FAQ：一般可24小時參拜，授與所通常約 07:00 至日落、祈禱受付 08:30–16:00；本年跨年夜間授與時段未核實，唔好假設全晚開。2027 年 1/1 05:00 歲旦祭、1/3 07:00 元始祭、1/5 00:00 初惠比須。參拜停車場由 12/27–31 陸續封至 1/18 朝早，1/1–3 09:30–15:30 附近市巴改道及站位變更。",
      "除夕地鐵東山、名城、名港、鶴舞、櫻通線由尾班後通宵約每 30 分鐘，上飯田線除外，鶴舞線不直通名鐵犬山／豐田線，部分站口封閉。名鐵 12/29–1/3 假日班次，未見其通宵公告，勿依賴機場電車凌晨回程。JR 特急飛驒（ひだ）、信濃、南紀 12/25–1/5 全席指定。",
      "松坂屋 12/31 全館至18:00，1/1–2 休，1/3 09:30 開，1/3–11 大黃金展。JR 名古屋高島屋 1/1–2 休、1/3 09:30–20:00。榮三越 12/31 至18:00（B1食品09:00開）、1/1 休、1/2 09:00–19:00。元旦購物：Bic Camera 名古屋站西及 JR Gate Tower 都 10:00–19:00；1/2 站西至21:00、Gate Tower 至19:00。Yodobashi 名鐵名古屋店 1/1 08:00–21:00，Sunshine 榮店 09:30–21:00。",
      "名古屋城 12/29–1/1 休，取消往年元旦特別開門；1/2 09:00–16:30 起恢復（本丸御殿等末入16:00，天守閣不可入內）。名古屋市美術館 12/28–1/2 休、1/3–4 特別開、1/5 休。",
      "吉卜力公園及 Rotunda 風之丘 12/28–1/3 休，需提前按日期訂票。名古屋港水族館年末年始無休，冬期 09:30–17:00（末入16:00）；LEGOLAND 12/31 17:40 親子倒數秀（18:00 迎新年，非午夜倒數），觀覽區需預約。",
      "郊區長島 Jazz Dream Outlet 物販 12/31 10:00–17:00、1/1 09:00–20:00、1/2–3 09:00–21:00，餐飲個別。伊勢神宮內外宮及別宮由12/31 05:00起至1/4 20:00連續參拜，1/5–6 05:00–20:00；近鐵指定路線跨年通宵，按班次及座位預約。"
    ]
  },
  {
    id: "sapporo",
    name: "札幌",
    airport: "CTS",
    region: "北海道",
    flight: "約 5 小時（按航班）",
    band: "元旦有直飛",
    freq: "密",
    airlines: "國泰、香港航空、大灣區航空（實際航班按日期查）",
    shop: "JR Tower 及主要百貨元旦休（個別店例外）；機場及便利店按各店。",
    hatsuuri: "JR Tower、丸井今井、札幌三越 1月2日；大丸札幌 1月3日",
    shrine: "北海道神宮",
    body: "新千歲機場。JR Airport 快速最快 37 分鐘、特別快速最快 33 分鐘到札幌站。雪祭 2027/2/4–11，唔係元旦。",
    points: [
      "北海道神宮：札幌觀光協會列 12/31 07:00–17:00、1/1 00:00–18:00、1/2–3 06:00–18:00；1/4–5 官網觀光資料 07:00–16:00、報道引述 12/14 神宮公告則 06:00 開。神宮原始 2027 圖表未能直接核實，宜行前確認；不當作通宵開放。",
      "札幌地鐵 12/29–1/3 假日班次，無通宵加班；圓山公園尾班往大通／新札幌 00:10、往宮之澤 00:24。午夜初詣宜安排回程或改日間，附近會交通管制。市電 12/31–1/3 特別班次，按站查尾班。",
      "JR Tower 12/31–1/1 休（APiA、Stellar Place、T38），1/2 重開。元旦仍營業例子：APiA B1 Lawson 07:00–23:00、Starbucks 07:00–22:00；Stellar 1F 北海道四季 Marche 10:00–18:00、札幌農學校 11:00–17:30，KINOTOYA BAKE 休。",
      "大丸札幌 12/31 主賣場 10:00–17:00、B1 09:00–18:00；1/1–2 休、1/3 B1–8F 09:30–20:00（個別店例外）。丸井今井及札幌三越 1/1 休、1/2 主賣場 10:00–18:00，餐廳另計。狸小路、大通各店按公告。",
      "元旦景點：札幌電視塔全館休、12/31 09:00–22:00，1/2 正常；白色戀人公園 1/1–2 休，12/31 及 1/3 10:00–17:00（售票至15:30）。AOAO SAPPORO 水族館 12/31 10:00–16:00（末入14:30）、1/1 休、1/2 正常。圓山動物園 12/29–31 休，1/1 起冬季 09:30–16:00（末入15:30）。",
      "新千歲機場 JR 一般時刻列出 23:21 往手稻特別快速，並非已核實所有假日班次；按出遊日、雪況查運行及末班。機場通常國際線至21:00、國內線至23:30，閉館後不可留宿（住宿設施除外）；部分商戶年末年始營業。國內／國際線 3F 連接通道因工程預定封至 2027 年 6 月底，改走其他樓層。",
      "地面會結冰。帶防滑鞋，預留步行、轉車及航班延誤時間；每日實際航班以航空公司及新千歲機場按日期公告為準。"
    ]
  },
  {
    id: "naha",
    name: "沖繩・那霸",
    airport: "OKA",
    region: "沖繩",
    flight: "約 2 小時 35 分（按航班）",
    band: "元旦有直飛",
    freq: "密",
    airlines: "香港快運、香港航空",
    shop: "國際通按各店；第一牧志公設市場 1/1–3 休。",
    hatsuuri: "RYUBO 百貨 1/2 09:30；PARCO CITY、AEON Rycom 1/1 09:00",
    shrine: "波上宮",
    body: "單軌由那霸機場往國際通兩端，縣廳前站約 14 分鐘、牧志站約 16 分鐘。冬日海風較涼，留意當日天氣。",
    points: [
      "波上宮 2027 官方授與所：1/1 00:00–05:00、07:00–22:00；1/2–3 07:00–22:00；1/4 起09:00–17:00。祈禱另計，1/4 不受理。1/2 14:00 獅子舞、1/3 10:00 元始祭。以上非全境開門時刻，神社前指定道路12/31 23:00 至1/1 03:00 限行人。",
      "沖繩 Yui-Rail 12/31–1/3 加密假日班次；除夕跨年只有一班 1/1 00:00 由那霸機場往牧志，非全線通宵；1/1 星期五晚無深夜臨時車。1/1–3 首里山川一帶部分巴士改道，留意回程。",
      "首里城冬季收費區 08:30–18:00（末入17:30），免費區08:00–18:30。一般收費區不用預約，2026/11/23 重開的正殿內部任何日子均須指定時段（當日有名額才可補訂），非只限新春活動。1/1–2 朝拜御規式10:00，1/3 國王王妃出御10、11、12點。",
      "第一牧志公設市場 1/1–3 官方休市，國際通其他商戶各自安排。RYUBO 百貨 1/1 休、1/2 正門09:30初賣；浦添 PARCO CITY 1/1 09:00–21:00，AEON Rycom 專門店街 1/1 09:00–22:00，餐廳、個別店另計。",
      "沖繩美麗海水族館年末年始預定08:30–18:30（末入17:30），但 1/4–9 因修繕暫停海豚劇場表演，海洋博公園 12/30 部分設施（包括熱帶 Dream Center）休館，水族館照開。冬季可到海邊散步，波之上沙灘官方遊泳時段只限4–10月，元旦勿當泳季。"
    ]
  },
  {
    id: "sendai",
    name: "仙台",
    airport: "SDJ",
    region: "東北",
    flight: "約 4 至 5 小時",
    band: "元旦有直飛",
    freq: "每日",
    airlines: "香港快運、大灣區航空",
    shop: "三越及 S-PAL 多數店 1/1 休；仙台朝市 1/1–4 休（個別例外）。",
    hatsuuri: "1月2日：藤崎 09:00、三越及 S-PAL 08:00",
    shrine: "大崎八幡宮元旦初詣；祈禱分兩段",
    body: "仙台機場官方冬季公告：香港快運 12/3–2/25 每日一往返，大灣區航空 12/17–2/27 逢一、四、六。訂票仍按航空公司當日班次。冬天日落早。",
    points: [
      "大崎八幡宮令和九年初詣：祈禱 12/31 09:00–16:00，1/1 00:00–02:00、07:00–18:00，1/2–6 08:00–17:00。授與所 12/31 終日、1/1 00:00–18:00、1/2–6 08:00–18:00。境內單向通行；八幡小學臨時停車場不可用。",
      "瑞巖寺 12–1 月通常拝觀 08:30–15:30，末入 15:00；除夜鐘另有 12/31 約21:00 至 1/1 約04:00，唔等同通宵開放本堂。松島遊船仁王丸冬季通常 09:00–15:00 每小時一班，16:00 停航，天氣可影響。",
      "松島 1/1 日出船 06:20：預約已滿，少量即日票 05:30 開售。JR 仙石線仙台 05:20→松島海岸05:58，再步行約10–15分鐘，唔保證買到票或趕得切；可住松島或改看岸上。",
      "仙台市地鐵 12/31–1/1 年末年始班次約15–21分鐘一班，各端點尾班23:43–23:47，唔係通宵。市巴 12/31 路線起點發車至20:30，1/1 約08:00–19:30（實際站點另查）。1/1–3 Loople 不經仙台城跡、青葉山站、理學部自然史標本館，去城跡可搭地鐵到國際中心站步行約20分鐘。",
      "青葉城本丸會館：資料展示館 1/1 休、1/2–3 09:00–18:00；元旦賣店 08:00–18:00，Food Court 除夕23:30–翌02:00、元旦06:30–18:00（正餐10:00起），VR 1/1–8 暫停。",
      "仙台初賣 1/2：藤崎 09:00–18:00、三越 08:00–18:00、S-PAL 08:00 開門，個別店另計；1/1 S-PAL 除部分店休、三越休。仙台朝市商店街 1/1–4 官方休市，個別商戶可能營業。",
      "仙台機場屋頂觀景台元旦特別 06:10 開門；看日出仍需按天氣及交通安排。"
    ]
  },
  {
    id: "hiroshima",
    name: "廣島",
    airport: "HIJ",
    region: "中國",
    flight: "約 3 小時 15 分",
    band: "元旦有直飛",
    freq: "疏",
    airlines: "香港快運（國泰共用航班編號）",
    shop: "SOGO、三越 1/1 休；廣島站 ekie 多數開，minamoa 多數店 1/3 才開。",
    hatsuuri: "SOGO、三越 1月2日 09:00；minamoa 主賣場 1月3日",
    shrine: "嚴島神社元日 00:00–18:30",
    body: "機場巴士到廣島站新幹線口約45–50分鐘，12/26–1/3 官方提醒道路可能塞車。機場香港線至1/31 逢一、三、五、六，1/13、20、27 停航；國泰共用編號由香港快運執飛，回程日子一併訂。",
    points: [
      "嚴島神社 12/31 06:30–17:00，1/1 00:00–18:30，1/2–3 06:30–18:30，1/4 起06:30–17:30。千疊閣通常08:30–16:30、寶物館08:00–17:00。大鳥居潮汐看觀光協會表，1/1–3 日間最低預測潮位分別140、163、164厘米（廣島港基準），唔好假設可步行到鳥居，留意現場水勢。",
      "JR 宮島渡輪除夕通宵：1/1 宮島口／宮島由00:10 起，宮島返程尾班22:14；松大汽船宮島口12/31 22:45 恢復，凌晨約每15分鐘。JR 廣島站往宮島口 1/1 01:00、02:00、03:00、04:00，約28分鐘到；宮島口返廣島01:18、02:18、03:18、04:18。船與車需預留轉乘，天氣或客量可影響。",
      "廣電路面電車 12/31 年末特別班、1/1–3 年始特別班；宮島線日間加班約5分鐘一班，元旦另有商工中心入口05:34→廣電宮島口06:01，唔好假設通宵。市內3號線只行早朝，其餘路線個別調整。",
      "宮島水族館 2026/12/1–2027/3/31 維修休館；宮島纜車官方現時12、1月無指定預約日，通常上行09:00–16:00、下行09:20–16:30，元旦日出特別運行未核實，天氣差可停駛；1/18–3/1 全線點檢停駛。",
      "原爆圓頂係戶外；和平紀念資料館 12/30–31 休，1/1 通常07:30–18:00（末入17:30），常設展07:30–08:30、16:30–17:30 必須網上預約。廣島城天守2026/3/22已閉城，只能看外觀；二之丸12/29–31 休，1/1 重開。宵巡投影與平常燈光12/31–1/3 均不亮。",
      "廣島護國神社護符授與：1/1 00:00–23:00、1/2–3 08:00–22:00、1/4–7 08:00–18:00；祈禱1/1 00:00–18:00、1/2–7 08:00–18:00。正月境內不能停車。",
      "SOGO 12/31 10:00–18:00（B1/B2食品09:00起），1/1 休、1/2 09:00–19:00；三越12/31 09:30–18:00，1/1 休、1/2 09:00–18:00。廣島站 minamoa 主賣場1/1–2 休、1/3 重開，1F及7F影院元旦開、2F西多數1/2 開，部分店例外；ekie 元旦2F手信館09:00–21:00、飲食區11:00–20:00，1F KITCHEN及2F Pokémon Center 休、1/2 重開。"
    ]
  },
  {
    id: "takamatsu",
    name: "高松",
    airport: "TAK",
    region: "四國",
    flight: "約 3 小時 30 分",
    band: "元旦有直飛",
    freq: "疏",
    airlines: "香港快運",
    shop: "市區商店街元旦安靜。",
    hatsuuri: "看當地百貨店",
    shrine: "金刀比羅宮，令和九年時間表已出",
    body: "四國的入口。一星期幾班，唔好假設元旦當日去同返都有機。金刀比羅宮喺琴平，唔喺高松市中心。",
    points: [
      "大門：12月31日 6:00 起，一路開到 1月3日 20:00。1月4日 6:00–18:00。",
      "本宮：12月31日 7:00 開到元日 19:00。初二、初三 6:00–18:00。祈禱同授與元日開到 19:00。",
      "高松 JR 元旦臨時車 00:35 開、01:32 到琴平，琴平回程 01:40／04:26。屋島接駁巴士 12/31–1/2 無夜間服務。直島 Benesse 新網上預約暫停，恢復前須當日現場買票，已買票者留意館方通知。"
    ]
  },
  {
    id: "komatsu",
    name: "金澤・小松",
    airport: "KMQ",
    region: "北陸",
    flight: "約 3 小時 15 分",
    band: "元旦有直飛",
    freq: "疏",
    airlines: "香港快運",
    shop: "近江町市場元旦多數休。",
    hatsuuri: "百貨店看官網",
    shrine: "尾山神社",
    body: "飛機落小松，玩金澤。機場巴士大約 40 分鐘到金澤站。2027 年 1 月中有票賣，元旦前後先對官網，有班先訂酒店。",
    points: [
      "近江町市場 1/1–4 大部分店休，唔好假設元旦可以食蟹。",
      "兼六園 12/31–1/3 免費，跨年開至 1/1 08:00（夜間只有步道照明）；21 世紀美術館 12/28–1/1、1/4 休館。",
      "尾山神社係市內初詣。金澤 1月會落雪。"
    ]
  },
  {
    id: "ishigaki",
    name: "石垣",
    airport: "ISG",
    region: "沖繩",
    flight: "約 2 小時",
    band: "季節線",
    freq: "未飛",
    airlines: "香港快運（3月尾後按日期查）",
    shop: "元旦無直飛，唔使排商場。",
    hatsuuri: "—",
    shrine: "元旦未見直飛",
    body: "石垣機場 2027年1–2月公開時刻表未列香港定期直航；香港快運官網已見3月尾航班，確切復飛日及每週班次未核實。元旦計劃經那霸等地轉機。",
    points: [
      "元旦未見香港定期直航，臨時包機不在機場班表範圍。訂位時確認是否直航及實際出發日。",
      "3月尾之後，石垣的海、川平灣、竹富島先係這條線的理由。",
      "石垣市公設市場通常第2、4個星期日休；市政府列1/1–3休，店別另計，唔係每個星期一休。"
    ]
  },
  {
    id: "miyako",
    name: "宮古・下地島",
    airport: "SHI",
    region: "沖繩",
    flight: "約 2 小時",
    band: "季節線",
    freq: "未飛",
    airlines: "香港快運，夏季季節線",
    shop: "今個冬無香港直飛。",
    hatsuuri: "—",
    shrine: "夏季先飛",
    body: "下地島機場公布的 2026年10月25日至 2027年3月27日航班表，國際線只有韓國同台灣，冇香港。元旦去宮古要經那霸或其他地方轉。",
    points: [
      "香港快運官告此為季節線；2027 夏期復飛日尚未核實。冬期機場班表列 Skymark 每日兩班由那霸往下地島，按日確認及預留轉機。",
      "冬天風大，海唔適合當游泳行程。",
      "元旦若想直飛沖繩，優先查那霸航班；下地島須另作轉機安排。"
    ]
  }
];

const SOURCES = [
  { name: "宗像大社初詣", url: "https://munakata-taisha.or.jp/archives/1579" },
  { name: "博多住吉神社初詣", url: "https://www.nihondaiichisumiyoshigu.jp/news/3273/" },
  { name: "糸島巴士年末年始", url: "https://www.showa-bus.jp/2026/12/17/newyear_202526/" },
  { name: "北九州 THE OUTLETS 年末年始", url: "https://the-outlets-kitakyushu.aeonmall.com/news/detail/6847" },
  { name: "福岡機場免費接駁巴士尾班", url: "https://www.fukuoka-airport.jp/access/bus2.html" },
  { name: "西鐵機場國際線往博多站筑紫口", url: "https://www.nishitetsu.jp/userfiles/page_contents/2870e9f25916adb1d92af8328e6b4d89.pdf" },
  { name: "太宰府初詣交通及社區巴士", url: "https://dazaifu.org/events/event5692/" },
  { name: "淺草寺令和九年本堂祈禱時間", url: "https://www.senso-ji.jp/manager/wp-content/uploads/2026/11/kitoujikan2027.pdf" },
  { name: "靖國神社令和九年初詣", url: "https://www.yasukuni.or.jp/news_detail.html?id=731" },
  { name: "澀谷區跨年公告", url: "https://www.city.shibuya.tokyo.jp/kusei/hodo/hodo-2026/hodo_20261210.html" },
  { name: "澀谷警察署跨年交通管制", url: "https://www.keishicho.metro.tokyo.lg.jp/about_mpd/shokai/ichiran/kankatsu/shibuya/about_ps/Shibuya_Station.html" },
  { name: "SHIBUYA SKY 票務", url: "https://www.shibuya-scramble-square.com/sky/ticket/" },
  { name: "宮下公園開放公告", url: "https://www.seibu-la.co.jp/park/miyashita-park/about/" },
  { name: "東京 Metro 年末年始", url: "https://www.tokyometro.jp/lang_en/news/225706.html" },
  { name: "都營地下鐵年末年始", url: "https://www.kotsu.metro.tokyo.jp/pickup_information/news/subway/2026/sub_i_2026113012915_h.html" },
  { name: "伊勢丹新宿年末年始", url: "https://www.mistore.jp/store/shinjuku/news_list/news_detail05.html" },
  { name: "日本橋三越年末年始", url: "https://www.mistore.jp/store/nihombashi/news/news_detail01.html" },
  { name: "大丸東京年末年始", url: "https://www.daimaru.co.jp/tokyo/news/15240.html" },
  { name: "JR 東日本跨年列車", url: "https://media.jreast.co.jp/articles/5331" },
  { name: "京王跨年列車", url: "https://www.keio.co.jp/news/update/news_release/news_release2026/pdf/nr20261210_syuuyaunntenn.pdf" },
  { name: "京成跨年列車公告", url: "https://prtimes.com/main/html/rd/p/000000109.000164008.html" },
  { name: "京急年末年始", url: "https://www.keikyu.co.jp/company/news/2026/20261130HP_26122RK.html" },
  { name: "東京 Monorail 年末年始", url: "https://www.tokyo-monorail.co.jp/news/pdf/press_20261209.pdf" },
  { name: "新宿高島屋年末年始", url: "https://www.takashimaya.co.jp/shinjuku/info/2_1_20261030132741/" },
  { name: "日本橋高島屋年末年始", url: "https://www.takashimaya.co.jp/nihombashi/departmentstore/businesshours/" },
  { name: "東京站一番街各店營業時間", url: "https://www.tokyoeki-1bangai.co.jp/news/detail/261211.html" },
  { name: "東京晴空塔年末年始及日出", url: "https://www.tokyo-skytree.jp/lp/first-sunrise2027/" },
  { name: "晴空街道 Solamachi 年末年始", url: "https://www.tokyo-solamachi.jp/event/nenmatsunenshi/" },
  { name: "哈利波特影城日曆", url: "https://www.wbstudiotour.jp/plan-your-visit/opening-times/" },
  { name: "teamLab Planets 營業時間", url: "https://art.team-lab.cn/zh-hant/e/planets/?autoplay=true" },
  { name: "teamLab Borderless 營業時間", url: "https://www.teamlab.art/zh-hant/e/tokyo/" },
  { name: "麻布台年末年始", url: "https://www.azabudai-hills.com/topics/202612/topic_0003.html?page=1&pagemax=30" },
  { name: "森美術館年末年始", url: "https://www.mori.art.museum/jp/news/2026/12/9192/" },
  { name: "上野動物園年末年始", url: "https://www.tokyo-zoo.net/ueno/news/14309/index.html" },
  { name: "東京國立博物館開館日曆", url: "https://www.tnm.jp/modules/r_free_page/index.php?id=113+&lang=ja" },
  { name: "東京迪士尼 12 月官曆", url: "https://www.tokyodisneyresort.jp/tdr/calendar/202612/" },
  { name: "東京迪士尼 1 月官曆", url: "https://www.tokyodisneyresort.jp/tdr/calendar/202701/" },
  { name: "築地場外市場日曆說明", url: "https://www.tsukiji.or.jp/calendar/" },
  { name: "明治神宮初詣", url: "https://www.meijijingu.or.jp/hatsumoude/" },
  { name: "SHIBUYA SKY 新年日出特別票", url: "https://www.shibuya-scramble-square.com/sky/sunrise/" },
  { name: "伏見稻荷大社令和九年初詣", url: "https://inari.jp/" },
  { name: "住吉大社令和九年初詣", url: "https://sumiyoshitaisha.net/newyear/" },
  { name: "阪急梅田年末年始", url: "https://www.hankyu-dept.co.jp/honten/map/index.html" },
  { name: "阪神梅田年末年始", url: "https://www.hanshin-dept.jp/hshonten/index.html" },
  { name: "大丸梅田年末年始", url: "https://www.daimaru.co.jp/umedamise/hours.html" },
  { name: "Namba Walk 年末年始", url: "https://walk.osaka-chikagai.jp/index.php/important" },
  { name: "Bic Camera 年末年始", url: "https://www.biccamera.co.jp/shopguide/news/newyear/2026-2027/" },
  { name: "Yodobashi 年末年始", url: "https://www.yodobashi.com/ec/support/news/2612040033654/index.html" },
  { name: "京阪年末年始運行", url: "https://www.keihan.co.jp/traffic/news/2026/detail/geishun.html" },
  { name: "近鐵年末年始運行", url: "https://www.kintetsu.co.jp/railway/Dia/dia_etsunen_20261130.html" },
  { name: "USJ 除夕及元旦入園公告", url: "https://www.usj.co.jp/web/ja/jp/news/2026/1207" },
  { name: "大阪城休館公告", url: "https://www.osakacastle.net/news/detail.html?id=338&lang=ja" },
  { name: "海遊館年末年始時刻", url: "https://www.kaiyukan.com/press/261223_newyear.pdf" },
  { name: "東大寺初詣", url: "https://www.todaiji.or.jp/ritual-261204/" },
  { name: "奈良縣觀光春日大社元旦初詣", url: "https://yamatoji.nara-kankou.or.jp/01shaji/01jinja/01north_area/kasugataisha/event/z03r30hn2h/" },
  { name: "春日大社年始御朱印限制", url: "https://www.kasugataisha.or.jp/news/2026/17110/" },
  { name: "春日大社初詣交通管制", url: "https://www.kasugataisha.or.jp/news/2026/9854/" },
  { name: "大阪 Metro 年末年始", url: "https://subway.osakametro.co.jp/guide/relief_service/2026_2027_nenmatsunenshi_dia.php" },
  { name: "南海年末年始", url: "https://www.nankai.co.jp/lib/company/news/pdf/261201_1.pdf" },
  { name: "JR 西日本大阪跨年臨時列車", url: "https://www.westjr.co.jp/press/article/2026/10/30/page_31174.html" },
  { name: "熱田神宮參拜及授與一般指引", url: "https://www.atsutajingu.or.jp/qa/" },
  { name: "熱田神宮令和九年參拜停車場", url: "https://www.atsutajingu.or.jp/jingu/" },
  { name: "愛知縣觀光 2027 初詣祭典", url: "https://aichinow.pref.aichi.jp/features/detail/131/" },
  { name: "熱田神宮初詣市巴改道", url: "https://www.kotsu.city.nagoya.jp/rp/bus/trp0005667.htm" },
  { name: "名鐵年末年始班次", url: "https://www.meitetsu.co.jp/info/1286355_8009.html" },
  { name: "JR 東海特急全席指定期間", url: "https://railway.jr-central.co.jp/zairai/" },
  { name: "中部機場年末年始交通", url: "https://www.centrair.jp/news/1348757_1781.html" },
  { name: "松坂屋名古屋年末年始", url: "https://www.matsuzakaya.co.jp/nagoya/hours.html" },
  { name: "松坂屋大黃金展", url: "https://www.matsuzakaya.co.jp/nagoya/topics/1_lux_event_ougonten_2701.html" },
  { name: "JR 名古屋站塔樓及高島屋年末年始", url: "https://www.towers.jp/news/253" },
  { name: "名古屋榮三越年末年始", url: "https://www.mitsukoshi.mistore.jp/nagoya/news_list/news_detail089.html" },
  { name: "名古屋城新年開門", url: "https://www.nagoyajo.city.nagoya.jp/topics/2026/10/20261021_4939.html" },
  { name: "名古屋市美術館休館日", url: "https://art-museum.city.nagoya.jp/information/20261224/" },
  { name: "吉卜力公園年末年始休業", url: "https://ghibli-park.jp/info/info20261224.html" },
  { name: "名古屋港水族館營業指引", url: "https://www.nagoyaaqua.jp/faq/" },
  { name: "LEGOLAND 親子倒數", url: "https://www.legoland.jp/operation/seasonal-events/new-year/2027/" },
  { name: "Jazz Dream 長島年末年始", url: "https://mitsui-shopping-park.com/mop/nagashima/information/" },
  { name: "伊勢神宮新年參拜時間（伊勢市觀光協會）", url: "https://ise-kanko.jp/hatumode-jingu2027/" },
  { name: "名古屋地鐵跨年列車", url: "https://www.city.nagoya.jp/houdou/3003942/3003951/3006258.html" },
  { name: "北海道神宮 12/14 原始時間表（本輪未能讀取）", url: "https://www.hokkaidojingu.or.jp/news/pdf/R081214_heimon.jpg" },
  { name: "北海道神宮 12/14 公告轉述（媒體，非神社原件）", url: "https://www.sapporooh.com/life/hokkaido-jingu-new-year-2027-notice/" },
  { name: "國泰香港至札幌航線", url: "https://flights.cathaypacific.com/destinations/en_HK/flights-from-hong-kong-to-sapporo" },
  { name: "新千歲機場連接通道工程公告", url: "https://www.hokkaido-airports.com/en/new-chitose/info/20261109-7624.html" },
  { name: "札幌市地下鐵年末年始", url: "https://www.city.sapporo.jp/st/s110/241679.html" },
  { name: "札幌市電年末年始", url: "https://www.stsp.or.jp/newyear-2027/" },
  { name: "大丸札幌年末年始", url: "https://www.daimaru.co.jp/sapporo/news/15033.html" },
  { name: "丸井今井札幌年末年始", url: "https://www.maruiimai.mistore.jp/sapporo/news_list/news_detail0311.html" },
  { name: "札幌三越年末年始", url: "https://www.mitsukoshi.mistore.jp/sapporo/news/news_detail0411.html" },
  { name: "札幌電視塔年末年始", url: "https://www.tv-tower.co.jp/ch/news.html?n=235" },
  { name: "白色戀人公園年末年始", url: "https://www.shiroikoibitopark.jp/information/uploads/a24bc4a731fc1cdad93b7b2df0570023.pdf" },
  { name: "AOAO SAPPORO 年末年始", url: "https://aoao-sapporo.blue/" },
  { name: "円山動物園年末年始", url: "https://www.city.sapporo.jp/zoo/s077/166519.html" },
  { name: "JR 北海道新千歲 Airport 快速", url: "https://www.jrhokkaido.co.jp/airport/" },
  { name: "新千歲機場開館時間", url: "https://www.hokkaido-airports.com/ja/new-chitose/service/" },
  { name: "新千歲機場航班時刻", url: "https://www.hokkaido-airports.com/zh-CHT/new-chitose/airport/time/" },
  { name: "札幌雪祭官方", url: "https://www.snowfes.com/" },
  { name: "札幌觀光協會北海道神宮", url: "https://www.sapporo.travel/spot/facility/hokkaido_shrine/" },
  { name: "札幌地下鐵圓山公園站時間表", url: "https://www.city.sapporo.jp/st/s110/94273.html" },
  { name: "札幌 JR Tower 年末年始", url: "https://www.jr-tower.jp/topics/20261218_02.html" },
  { name: "波上宮令和九年授與所", url: "https://www.naminouegu.jp/index.html" },
  { name: "沖繩縣警新年交通管制", url: "https://www.police.pref.okinawa.jp/docs/2026122400021/" },
  { name: "沖繩單軌機場各站時間", url: "https://www.yui-rail.co.jp/routemap/nahakuko/?t=timetable" },
  { name: "沖繩單軌星期五深夜列車", url: "https://yui-rail.co.jp/news/11714/" },
  { name: "首里山川巴士改道", url: "https://daiichibus.co.jp/news/2026122401/" },
  { name: "首里城冬季開放時間", url: "https://oki-park.jp/shurijo/info/15/" },
  { name: "首里城正殿內部參觀預約", url: "https://oki-park.jp/shurijo/ticket_guide/11416" },
  { name: "那霸市第一牧志公設市場休市日", url: "https://www.city.naha.okinawa.jp/business/sangyou/1003586/1003595/1003597.html" },
  { name: "RYUBO 百貨 2027 初商", url: "https://ryubo.jp/ryubo-newyears-sale2027/" },
  { name: "浦添 PARCO CITY 年末年始", url: "https://www.parcocity.jp/event/detail/index_cd-001505.html" },
  { name: "AEON Rycom 年末年始", url: "https://okinawarycom.aeonmall.jp/news/mallnews/8e2deb14-a605-4586-aaa7-b785289f3466" },
  { name: "沖繩美麗海水族館年末年始營業", url: "https://churaumi.okinawa/sp/guide/hour/" },
  { name: "海洋博公園部分開園日", url: "https://oki-park.jp/kaiyohaku/info/31/" },
  { name: "美麗海海豚劇場表演暫停", url: "https://oki-park.jp/kaiyohaku/inst/77" },
  { name: "波之上沙灘遊泳期間", url: "https://www.naminouebeach.jp/guidance/beach/" },
  { name: "香港快運香港至沖繩航線", url: "https://www.hkexpress.com/zh-hk/flights-from-hong-kong-to-okinawa" },
  { name: "石垣機場定期航班表", url: "https://www.ishigaki-airport.co.jp/fly/timetable/" },
  { name: "石垣市公設市場休市日", url: "https://www.city.ishigaki.okinawa.jp/kurashi_gyosei/shigoto_sangyo/sangyo/2240.html" },
  { name: "香港快運下地島季節線", url: "https://www.hkexpress.com/about-us/media-centre/hk-express-resumes-seasonal-flights-to-miyako_shimojishima-japan" },
  { name: "沖繩單軌跨年列車", url: "https://www.yui-rail.co.jp/announce/13007/" },
  { name: "首里城新春活動", url: "https://oki-park.jp/shurijo/events/detail/11583" },
  { name: "仙台機場香港冬季增班", url: "https://www.sendai-airport.co.jp/notice/20260826_hk_express.html" },
  { name: "大崎八幡宮令和九年初詣", url: "https://www.oosaki-hachiman.or.jp/pdf/hatsumode_r9.pdf" },
  { name: "瑞巖寺官方拝觀案內", url: "https://zuiganji.or.jp/guide/index.php" },
  { name: "宮城觀光協會瑞巖寺除夜鐘", url: "https://www.miyagi-kankou.or.jp/kakikomi/detail.php?id=4387" },
  { name: "松島仁王丸冬季班次", url: "https://www.matsushima.or.jp/timesheet/" },
  { name: "松島2027日出船", url: "https://www.matsushima.or.jp/blog/news/1433/" },
  { name: "JR仙石線首班", url: "https://timetables.jreast.co.jp/2701/train/040/044141.html" },
  { name: "仙台市地鐵年末年始", url: "https://www.kotsu.city.sendai.jp/news/toukiyusou_01/" },
  { name: "仙台商工會議所2027初賣", url: "https://www.sendaicci.or.jp/sendaihatsuuri/store.html" },
  { name: "仙台三越年末年始", url: "https://www.mitsukoshi.mistore.jp/sendai/shops/other/other_shopnews/business-hours/shopnews027.html" },
  { name: "S-PAL仙台2027初賣", url: "https://www.s-pal.jp/sendai/hatsuuri2027/" },
  { name: "S-PAL仙台元旦休館", url: "https://www.s-pal.jp/sendai/" },
  { name: "青葉城本丸會館令和九年安排", url: "https://honmarukaikan.com/?viewmode=pc" },
  { name: "仙台朝市年末年始", url: "https://www.sendaiasaichi.pro/information/view/150" },
  { name: "仙台機場元旦觀景台", url: "https://www.sendai-airport.co.jp/notice/2026smile-terrace.html" },
  { name: "仙台市巴士年末年始", url: "https://www.navi.kotsu.city.sendai.jp/dia0101/bustime/bus/index.cgi?MenuSelect=1" },
  { name: "仙台 Loople 改道", url: "https://loople-sendai.jp/news/1396/" },
  { name: "廣島機場香港冬季航班", url: "https://www.hij.airport.jp/flight/kokusai/hongkong.html" },
  { name: "廣島機場巴士時間", url: "https://www.hij.airport.jp/access/timetable/" },
  { name: "宮島松大汽船特別班次", url: "https://miyajima-matsudai.co.jp/schedule.html" },
  { name: "廣電年末年始電車巴士", url: "https://www.hiroden.co.jp/topics/2026/1211-endandnew.html" },
  { name: "宮島水族館維修休館", url: "https://miyajima-aqua.jp/guide/" },
  { name: "宮島纜車運行公告", url: "https://miyajima-ropeway.info/" },
  { name: "宮島觀光協會2027年1月潮汐", url: "https://miyajima.or.jp/sio/2027/sio01.php" },
  { name: "廣島城天守閉城", url: "https://hiroshimacastle.jp/news/news-2537/" },
  { name: "廣島城年末年始", url: "https://hiroshimacastle.jp/news/news-3288/" },
  { name: "廣島城燈光消燈", url: "https://hiroshimacastle.jp/news/news-3241/" },
  { name: "廣島護國神社初詣", url: "https://www.h-gokoku.or.jp/info/2026/12/3288/" },
  { name: "SOGO廣島年末年始", url: "https://www.sogo-seibu.jp/hiroshima/topics/nenmatsunenshi-2026-2027" },
  { name: "廣島三越年末年始", url: "https://www.mitsukoshi.mistore.jp/hiroshima/news_list/news_detail072111.html" },
  { name: "廣島站minamoa及ekie年末年始", url: "https://www.minamoa-ekie.jp/event/?id=43332" },
  { name: "JR 宮島渡輪特別班次", url: "https://jr-miyajimaferry.co.jp/timetable/newyear/" },
  { name: "JR 西日本廣島臨時列車", url: "https://www.westjr.co.jp/press/article/2026/12/04/page_31255.html" },
  { name: "廣島和平紀念資料館開放資訊", url: "https://www.city.hiroshima.lg.jp/faq/atomicbomb-peace/1001613/1002380.html" },
  { name: "嚴島神社參拜時間", url: "https://www.itsukushimajinja.jp/en/admission.html" },
  { name: "JR 四國跨年臨時車", url: "https://www.jr-shikoku.co.jp/03_news/jr_news/assets/2026/11/25/470_jR459neWs.pdf" },
  { name: "琴電屋島接駁年末年始", url: "https://www.kotoden.co.jp/publichtm/bus/new/2026/nenmatsunenshi2026/index.html" },
  { name: "Benesse 新網上票暫停", url: "https://benesse-artsite.jp/news/20261222-3703.html" },
  { name: "金澤觀光協會年末年始", url: "https://www.kanazawa-kankoukyoukai.or.jp/article/detail_486.html" },

  { name: "福岡機場：國際線／國內線免費接駁", url: "https://www.fukuoka-airport.jp/en/access/bus2.html" },
  { name: "福岡機場：直達市區巴士", url: "https://www.fukuoka-airport.jp/en/access/bus.html" },
  { name: "西鐵：除夕通宵列車時刻表", url: "https://www.nishitetsu.jp/train/newyear_train2/" },
  { name: "福岡市：地鐵年末年始班次", url: "https://www.city.fukuoka.lg.jp/shicho/koho/fsdweb/reiwa8_dayori/1215/0701.html" },
  { name: "福岡市地鐵：除夕加班車公告及時刻表", url: "https://subway.city.fukuoka.lg.jp/topics/detail.php?id=2392" },
  { name: "西鐵：年末年始巴士安排（福岡、宗像、二日市）", url: "https://www.nishitetsu.jp/userfiles/page_contents/aebc0d9bc27ea362d87c34478f704494.pdf" },
  { name: "西鐵：1/1–1/3 日間直通初詣號", url: "https://www.nishitetsu.jp/train/newyear_train3/" },
  { name: "太宰府天滿宮初詣", url: "https://www.dazaifutenmangu.or.jp/archives/2005" },
  { name: "筥崎宮初詣", url: "https://hakozakigu.or.jp/2026/11/24/1126/" },
  { name: "天神地下街年末年始營業時間", url: "https://www.tenchika.com/topics/detail.php?id=585" },
  { name: "啦啦寶都福岡交通", url: "https://mitsui-shopping-park.com/tw/lalaport/fukuoka/access/train.html" },
  { name: "Canal City 年末年始", url: "https://canalcity.co.jp/information/detail/66" },
  { name: "博多阪急營業時間", url: "https://www.hankyu-dept.co.jp/hakata/map/index.html" },
  { name: "岩田屋・福岡三越年末年始", url: "https://www.iwataya-mitsukoshi.mistore.jp/mitsukoshi/news_list/nenmatsunenshi.html" },
  { name: "JR博多城 AMU・デイトス", url: "https://www.jrhakatacity.com/newsevent/detail/?cd=000904" },
  { name: "啦啦寶都福岡", url: "https://mitsui-shopping-park.com/lalaport/fukuoka/info/3704341.html" },
  { name: "初賣 2027 百貨店日程", url: "https://otokuban.jp/campaigns/hatsuuri-2027" },
  { name: "金刀比羅宮令和九年時間表", url: "https://www.konpira.or.jp/articles_2026/20261206_HNY/materials/TY/timetable.pdf" },
  { name: "初詣 2027 參拜時間整理", url: "https://nozanoza-note.com/hatsumode2027/" },
  { name: "香港快運日本航點", url: "https://www.hkexpress.com/zh-hk/flights-from-hong-kong-to-japan" },
  { name: "國泰香港飛日本", url: "https://flights.cathaypacific.com/destinations/zh_HK/%E5%BE%9E%E9%A6%99%E6%B8%AF%E5%88%B0%E6%97%A5%E6%9C%AC%E7%9A%84%E8%88%AA%E7%8F%AD" },
  { name: "國泰冬季度福岡・札幌班次", url: "https://www.alojapan.com/1554672/cathay-pacific-to-operate-up-to-157-weekly-round-trips-on-japan-routes-in-winter-schedule/" },
  { name: "香港快運石垣航線（按日期查）", url: "https://www.hkexpress.com/zh-hk/flights-from-hong-kong-to-ishigaki" },
  { name: "下地島 2026 冬期無香港線", url: "https://shimojishima.jp/notice/notice-2914/" }
];
