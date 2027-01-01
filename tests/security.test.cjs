const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('CSP is enforced on every route and permits only intended local assets', () => {
  const config = JSON.parse(read('vercel.json'));
  const entry = config.headers.find((rule) => rule.source === '/(.*)');
  const h = Object.fromEntries(entry.headers.map(({ key, value }) => [key.toLowerCase(), value]));
  const csp = Object.fromEntries(h['content-security-policy'].split(';').map((chunk) => {
    const [name, ...sources] = chunk.trim().split(/\s+/);
    return [name, sources];
  }));
  for (const key of ['default-src', 'connect-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors', 'worker-src']) {
    assert.deepEqual(csp[key], ["'none'"], key);
  }
  for (const key of ['script-src', 'style-src', 'font-src']) assert.deepEqual(csp[key], ["'self'"], key);
  assert.deepEqual(csp['img-src'], ["'self'", 'data:']);
  assert.equal(h['x-content-type-options'], 'nosniff');
  assert.equal(h['x-frame-options'], 'DENY');
  assert.equal(h['referrer-policy'], 'strict-origin-when-cross-origin');
  for (const feature of ['camera','microphone','geolocation','payment','usb']) assert.ok(h['permissions-policy'].includes(feature + '=()'));
  const html = read('index.html');
  for (const [, resource] of html.matchAll(/<script[^>]*src=["']([^"']+)["']/g)) {
    assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(resource));
    assert.ok(fs.existsSync(path.join(root, resource)));
  }
  for (const [, resource] of html.matchAll(/<link[^>]*href=["']([^"']+)["']/g)) {
    // The inline favicon is intentionally a data: image, never active script.
    if (resource.startsWith('data:image/svg+xml,')) continue;
    assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(resource));
    assert.ok(fs.existsSync(path.join(root, resource)));
  }
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/i);
  assert.doesNotMatch(html, /<script(?:\s[^>]*)?>\s*[^<\s]/i);
  assert.doesNotMatch(html, /\son\w+\s*=/i);
  assert.doesNotMatch(read('styles.css'), /@import|url\(\s*["']?(?:https?:|\/\/)/i);
});

test('real app initializes, only accepts allowlisted date hash values and supports date-specific flight filters', () => {
  function element() {
    return {
      children: [],
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
      setAttribute() {},
      listeners: {},
      addEventListener(type, fn) { this.listeners[type] = fn; },
      get childElementCount() { return this.children.length; },
    };
  }
  const selectors = new Map();
  const location = { hash: '#d=0103' };
  const ctx = vm.createContext({
    URLSearchParams, location,
    history: { replaceState(_state, _title, hash) { location.hash = hash; } },
    window: { matchMedia: () => ({ matches: true }), addEventListener() {} },
    document: {
      createElement: element,
      querySelector(selector) {
        if (!selectors.has(selector)) selectors.set(selector, element());
        return selectors.get(selector);
      },
    },
  });
  vm.runInContext(read('data.js'), ctx);
  vm.runInContext(read('app.js'), ctx);
  assert.equal(vm.runInContext('state.day', ctx), '0103');
  assert.ok(selectors.get('#venue-list').children.length > 0);
  for (const invalid of ['#d=constructor','#d=__proto__','#d=0105','#d=%3Cscript%3E','#d=','']) {
    location.hash = invalid;
    vm.runInContext('readHash()', ctx);
    assert.equal(vm.runInContext('state.day', ctx), '0103');
  }
  location.hash = '#d=1231';
  vm.runInContext('readHash(); render()', ctx);
  assert.equal(vm.runInContext('state.day', ctx), '1231');
  assert.match(selectors.get('#dock-label').textContent, /12\/31/);
  const filter = (name) => {
    const button = selectors.get('#city-filters').children.find((item) => item.textContent === name);
    assert.ok(button, name);
    button.listeners.click();
    return selectors.get('#city-list').children.slice(1).map((item) => item.id);
  };
  assert.deepEqual(filter('元旦當日無直飛'), ['city-komatsu']);
  const open = filter('元旦有直飛');
  assert.ok(open.includes('city-fukuoka'));
  assert.ok(!open.includes('city-komatsu'));
  assert.deepEqual(filter('季節線'), ['city-ishigaki','city-miyako']);
  assert.equal(filter('全部').length, 12);

});

test('dated weather advisory is static, prominent and separates forecasts from operation status', () => {
  const html = read('index.html');
  const advisory = html.match(/<aside class="weather-advisory"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(advisory);
  assert.ok(html.indexOf(advisory) < html.indexOf('<section class="hero">'));
  assert.match(advisory, /datetime="2026-12-28"/);
  assert.match(advisory, /12\/31–1\/1/);
  assert.match(advisory, /並非已確認停運/);
  for (const url of [
    'https://www.jma.go.jp/jma/press/2612/28a/20261228.html',
    'https://www.mlit.go.jp/report/press/mizukokudo06_hh_000369.html',
    'https://www3.jrhokkaido.co.jp/webunkou/area_spo_tc.html',
    'https://www.hokkaido-airports.com/zh-CHT/new-chitose/airport/fis/',
    'https://trafficinfo.westjr.co.jp/h_shinkansen.html',
    'https://komatsuairport.jp/flight/hongkong.html',
    'https://mybooking.hkexpress.com/ja/flight-status',
  ]) assert.ok(advisory.includes('href="' + url + '"'), url);
});

test('Fukuoka advisory is dated separately and distinguishes risk, schedules and closures', () => {
  const html = read('index.html');
  const advisory = html.match(/<div class="fukuoka-advisory" aria-labelledby="fukuoka-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(advisory);
  assert.ok(html.indexOf(advisory) < html.indexOf('<section class="hero">'));
  for (const phrase of ['datetime="2026-12-29"', '1/1–3', '平地亦可能積雪', '唔代表一定停運', '12/29–30', '1/2–3', '指定席', '≤100Wh', '部分航空公司', '戶外園區仍可進入', '資訊服務停用唔代表渡輪停航']) {
    assert.ok(advisory.includes(phrase), phrase);
  }
  for (const url of ['www.imoc.co.jp/', 'www.data.jma.go.jp/', '20261127_1204_Crowd_Forecast_Calendar.pdf', 'www.jrkyushu.co.jp/trains/unkou.php', 'subway.city.fukuoka.lg.jp/status/', 'www.fukuoka-airport.jp/tw/traffic_info.html', 'winterairportuse2026.html', 'news/detail/1106', 'news/detail/1108', 'kyakusen/shisei/oshirase.html']) {
    assert.ok(advisory.includes(url), url);
  }
});

test('countdown is a dedicated static section with ten sourced entries and transport caveats', () => {
  const html = read('index.html');
  const countdown = html.match(/<section id="countdown"[\s\S]*?<\/section>/)?.[0];
  assert.ok(countdown);
  assert.ok(html.includes('href="#countdown"'));
  assert.equal((countdown.match(/<li>/g) || []).length, 10);
  for (const phrase of ['毋須預約', '先查名額', '餘票先查官方', '含稅及服務費', '唔係真煙花', '市外', '只限新年住宿套餐客人', '只限住客', '不會放煙花', '唔係通宵', '未核實深夜去程及返程']) assert.ok(countdown.includes(phrase), phrase);
  for (const path of ['lvfevent261204/', 'lvy5oatnc/', 'theater/detail/50', 'dining/bar-fizz', 'fukuokatower.co.jp/lightup/', 'feature/fukuoka_coutdown', 'site/kanko/25304.html', 'event/11291', 'event/newyear-2027/', 'nennmatsunenshi_event/', 'topics/detail.php?id=2392', 'train/newyear_train2/']) assert.ok(countdown.includes(path), path);
});

test('Fukuoka Dec30 update has scoped transport and last-minute ticket details', () => {
  const html = read('index.html');
  const countdown = html.match(/<section id="countdown"[\s\S]*?<\/section>/)?.[0];
  for (const text of ['18 歲以下不可入場', '會員 18:00、ticketbook 19:00', '餘票未核實', '小倉 01:25→博多 02:50、01:23→行橋 01:54', '非築上町海岸返程車', '今年不舉行', '48465/?lang=ja', 'tour/44153/', '20261120_Kitakyushu_Countdown_Live_Special_Train.pdf']) assert.ok(countdown.includes(text), text);
  for (const text of ['天開稲荷下駐車場', '唔係太宰府站上車', '首尾班及班距未核實', 'Mahoroba 1/1–3 仍停駛', '12/31 23:00–1/1 18:00', '1/2–3 09:00–18:00', '31272.pdf', 'soshiki/20/45170.html', '熊本–鹿兒島中央', '唔代表福岡市交通停駛', 'top_info/area1.html']) assert.ok(html.includes(text), text);
});

test('Osaka countdown is a separate static section with three sourced entries and transport caveats', () => {
  const html = read('index.html');
  const countdown = html.match(/<section id="osaka-countdown"[\s\S]*?<\/section>/)?.[0];
  assert.ok(countdown);
  assert.ok(html.includes('href="#osaka-countdown"'));
  assert.equal((countdown.match(/<li>/g) || []).length, 3);
  for (const text of ['12/31 15:00–1/1 00:15', '免費入場（部分活動收費）', '唔係已確認煙花活動', 'Party Pass', '5,000 發煙花', '17:00–19:00 閉園', '普通票由 02:00', 'Stage 33', '不可瞓覺', '23:30–1/1 約 00:30', '12/30 23:59 JST', '無當日票', '23:00 前於海遊館西碼頭', '香港 22:59', '大阪港站 2 號出口的士有限', 'JR 難波屬大和路線', '261030_00_press_omisoka_rinji.pdf', '餘票未核實', '大阪 Metro／New Tram', '約每 20–30 分鐘', '唔代表全網通宵', 'namba-hiroba.jp/news/1444/', 'news/2026/1207', 'cruise/cruise-637/', 'dia_etsunen_20261130.html', 'detail/geishun.html', '2026_2027_nenmatsunenshi_dia.php']) assert.ok(countdown.includes(text), text);
});

test('Okinawa countdown is separately sourced and distinguishes event and ferry status', () => {
  const html = read('index.html');
  const section = html.match(/<section id="okinawa-countdown"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.ok(html.includes('href="#okinawa-countdown"'));
  assert.equal((section.match(/<li>/g) || []).length, 7);
  for (const phrase of ['estevent261125en/', 'notice/8595/', 'news/557/', 'southgatehotel.jp/topics/', '1716651', 'mabuni-festival/', 'chatan.hiltonjapan.co.jp/', '20 歲以下不可入場', '23:50 Hilton 雷射倒數', '並非午夜煙花', '20:00 預定真正煙花', '唔係全線通宵', '12/31–1/2 行祝日班次', '12/31 出行提示', 'Queen Zamami 高速船全日欠航', 'Marine Liner Tokashiki 四班全日欠航', '普通 Ferry Tokashiki 預定正常', '只限12/31', 'tokashiki-ferry.jp/Senpaku/portal', '12/27–1/3 停車場預計繁忙', '餘票未核實']) assert.ok(section.includes(phrase), phrase);
});

test('Tokyo countdown is separately sourced with weather decision, tickets and precise late trains', () => {
  const html = read('index.html');
  const section = html.match(/<section id="tokyo-countdown"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.ok(html.includes('href="#tokyo-countdown"'));
  assert.equal((section.match(/<li>/g) || []).length, 5);
  for (const phrase of ['tokyo-nighttime-project.jp/tny/', 'tokyo-nighttime-project.jp/tbr/', '無即場票', '現場倒數已取消', '往竹芝／淺草特別遊船亦取消', '12/31 約 19:00 JST（香港 18:00）', '不得到場或在附近觀賞', 'event_cancelled/index.html', '無觀眾舉行', '加班未重新確認', '獨立室內活動', 'tokyo-joypolis.com/event/all-night2026/index.html', '¥5,500 露台套票已售罄', '專票 ¥4,000', '22:59', 'prtimes.com/main/html/rd/p/000000470.000050845.html', '主展望台六類個人專票已售罄', '一般入場 09:00', 'Tokyo Teleport 至大崎末班 01:54', '往新木場末班 12/31 23:59', '02:22 為反方向抵達終點', '台場至新橋末班 01:14', '新橋 00:30 開往有明而非豐洲', '活動取消不代表臨時班次必然取消', 'narita-airport.jp/en/news/congestion/', 'detail_00080.html']) assert.ok(section.includes(phrase), phrase);
});

test('Sapporo planned weather reductions and New Year last trains are explicit in static and city notices', () => {
  const html = read('index.html');
  const notice = html.match(/<div class="fukuoka-advisory" aria-labelledby="sapporo-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for (const text of ['12/30 17:00 JST','12/31–1/2','約六成','無代行交通','21:49','23:30','22:31','22:53','23:21','未確認香港航班取消','20261230_KO_snow.pdf']) assert.ok(notice.includes(text), text);
  const data = read('data.js');
  const city = data.slice(data.indexOf('id: "sapporo"'),data.indexOf('id: "naha"'));
  for (const text of ['約六成','無代行交通','21:49','23:30','22:31','22:53','23:21','未確認香港航班取消']) assert.ok(city.includes(text), text);
});

test('Takamatsu Jan 1 cancellations are operator-specific and restoration remains conditional', () => {
  const html = read('index.html');
  const notice = html.match(/<div class="fukuoka-advisory" aria-labelledby="takamatsu-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for (const text of ['1/1','06:00','14:00','08:15','11:20','01:00','07:15','15:15','11:35','14:40','16:30','19:20','17:45','22:40','復航仍視海況','不代表其他營運商','news-76214']) assert.ok(notice.includes(text), text);
  const data = read('data.js');
  const city = data.slice(data.indexOf('id: "takamatsu"'), data.indexOf('id: "komatsu"'));
  assert.ok(city.includes('Jumbo Ferry')); assert.ok(city.includes('22:40')); assert.ok(city.includes('唔代表直島、豐島及其他船公司全停'));
});

test('Hiroshima warning separates a possible Jan 1 suspension from the planned timetable', () => {
  const html=read('index.html');
  const notice=html.match(/<div class="fukuoka-advisory" aria-labelledby="hiroshima-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['12/30 17:46 JST','可能導致停航或減班','回程未能按原定時間上船','尚未確認全日取消','1/2–3','06:25','先到先得','額滿可提前截止','往後日期按當日公告','jr-miyajimaferry.co.jp/']) assert.ok(notice.includes(text),text);
  const city=read('data.js').split('id: "hiroshima"')[1].split('id: "takamatsu"')[0];
  for(const text of ['原定除夕通宵','1/1 可能停航或減班','尚未確認全日取消','06:25','12/30 免費穿梭巴士']) assert.ok(city.includes(text),text);
});

test('Sendai wind advisory identifies exact routes, times and uncertainty', () => {
  const html=read('index.html');
  const notice=html.match(/<div class="fukuoka-advisory" aria-labelledby="sendai-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['可能延誤或停駛','09:00–21:00','12:00–18:00','仙石東北線仙台–石卷','仙石線高城町–石卷','東北本線白石–一關','無代行交通','仙台–利府原定正常','並非上述仙石線指定路段','松島日出船未確認取消','traininfo.jreast.co.jp']) assert.ok(notice.includes(text),text);
  const city=read('data.js').split('id: "sendai"')[1].split('id: "hiroshima"')[0];
  for(const text of ['強風可能延誤／停駛','仙台至松島海岸並非上述指定路段','日出船未確認取消']) assert.ok(city.includes(text),text);
});

test('Komatsu regional rail weather warning distinguishes risk from scheduled flights', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="komatsu-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['1/1 日間至 1/2','可能延誤或停駛','未確認取消','七尾線津幡–七尾','小濱線敦賀–東舞鶴','首班至晚間','元旦無香港定期直飛係原定班表','未確認香港至小松因天氣取消','en/h_shinkansen/','en/hokuriku/']) assert.ok(notice.includes(text),text);
  const city=read('data.js').split('id: "komatsu"')[1].split('id: "ishigaki"')[0];
  for(const text of ['12/30 17:16','七尾線津幡–七尾','小濱線敦賀–東舞鶴','香港至小松航班未確認因天氣取消']) assert.ok(city.includes(text),text);
});

test('Okinawa Jan 1–3 island suspension and Marix reroute are limited to named services', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="okinawa-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['1/1–3','座間味／阿嘉↔渡嘉敷阿波連','並非座間味↔阿嘉及那霸所有船班停航','12/30 18:00','名瀨（有條件靠港）','12/31 15:00','德之島、沖永良部島、與論島及本部港','指定航次','sempaku/mitsushima/','downstream20261230/']) assert.ok(notice.includes(text),text);
  const city=read('data.js').split('id: "naha"')[1].split('id: "sendai"')[0];
  for(const text of ['Mitsushima','12/31 15:00','本部港','只限該航次']) assert.ok(city.includes(text),text);
});

test('Osaka rail advisory separates north Kansai risks from unconfirmed local NYE train cancellations', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="osaka-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['12/30 16:40 JST','北陸線長濱–敦賀','琵琶湖線米原–長濱','湖西線近江今津–近江鹽津','由首班起可能延誤或停駛','Thunderbird／Shirasagi','12/31 約16:30 JST','並非已確認大阪環狀線或除夕臨時車取消','en/kansai/']) assert.ok(notice.includes(text),text);
  const city=read('data.js').split('id: "osaka"')[1].split('id: "nagoya"')[0];
  for(const text of ['北陸線長濱–敦賀','大阪環狀線或除夕臨時車已確認取消','夢咲線櫻島至西九條']) assert.ok(city.includes(text),text);
});

test('Fukuoka city ferries show planned holiday suspensions with departing port distinctions', () => {
  const html=read('index.html');
  for(const text of ['志賀島線 12/31–1/3','能古出發 05:00、06:00','姪浜出發 05:15、06:15','玄界島 1/1–2 由島出發 09:00、15:45','博多出發 09:45、16:30','小呂島 1/1 全日原定停航','1/2 島出發 09:00、姪浜出發 15:00','假日班表非天氣欠航','r8nenmatunensidaiya.pdf','資訊服務停用唔代表渡輪停航']) assert.ok(html.includes(text),text);
  const city=read('data.js').split('id: "fukuoka"')[1].split('id: "tokyo"')[0];
  for(const text of ['小呂島1/1停航','玄界島1/1–2','唔係天氣欠航']) assert.ok(city.includes(text),text);
});

test('Sapporo December 31 domestic airline disruption distinguishes ANA/JAL rules and international flights', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="sapporo-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['ANA 12/30 17:40 JST','部分 12/31 新千歲國內線已取消','個別班號未核實','12/31 新千歲合資格國內線由首班至尾班','免手續費改期一次或退款','第三方購票','國際機票內的國內航段另有規定','此非 JAL 指定航班取消公告','未確認香港航班取消','cms/other/ja/info.html','airport/time/']) assert.ok(notice.includes(text),text);
  assert.ok(read('data.js').includes('非 JAL 指定航班取消公告，未確認香港航班取消'));
});

test('Sendai Hitachi confirmed cancellations remain distinct from route risk and misleading onward coach', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="sendai-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['12/31 09:02 JST 確認停駛','Hitachi 13、22 號磐城–仙台段取消','無代行交通','其他上述路段仍只係預警','15:13抵磐城','12:55','16:20 標示停駛','另查東北新幹線運行及座位','非沿海各站替代服務','chyokyori.aspx','timetable-sendai_k/']) assert.ok(notice.includes(text),text);
  assert.ok(read('data.js').includes('唔好依賴磐城轉巴士'));
});

test('Takamatsu confirmed ferry schedule does not imply same-day return', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="takamatsu-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['16:30 高松東港出發→17:45 抵小豆島坂手港','17:45 坂手出發往神戶，唔係高松','坂手22:40→1/2 00:05','唔好依賴此航線作元旦即日遊','復航仍視海況','普通高松港前往土庄或池田','未保證開船','%68ome/takamatsu-shodoshima/','shikokuferry.com/','ryobi-shodoshima.jp/']) assert.ok(notice.includes(text),text);
  assert.ok(read('data.js').includes('1/2 00:05才抵達'));
});

test('Takamatsu afternoon notices supersede older ordinary ferry schedules and keep railway risk conditional', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="takamatsu-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['高松↔土庄高速艇全日取消','高松↔土庄、姬路↔福田上午取消','當時下午復航時間未公布','20:10→21:10','19:30 係倒數第二班','新岡山↔土庄兩方向首4班','高松08:12、10:14、12:40取消','15:35→16:25','宮浦07:00、09:07、11:30取消','17:00→18:00','19:45高速船取消','宇野06:10–12:15','宮浦06:00–12:45','宇野07:25–11:55','本村06:45–13:00','宇野13:30','宮浦13:55','不等同豐島航線取消','07:00–09:00兒島–宇多津／坂出','未確認特定列車取消','19171','post-4661/','post-4663/','post-4665/']) assert.ok(notice.includes(text),text);
  const city=read('data.js').split('id: "takamatsu"')[1].split('id: "komatsu"')[0];
  assert.doesNotMatch(city,/通常高松首08:12/); assert.ok(city.includes('1/2 00:05才抵達')); assert.ok(city.includes('15:35→16:25預定復航'));
});

test('Okinawa January 1 ferry cancellations supersede dated New Year Eve status', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="okinawa-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['1/1 11:58 JST 覆核','Ferry Zamami 3 普通渡輪及 Queen Zamami 全日欠航','Marine Liner 四班及普通 Ferry Tokashiki 兩班全取消','伊江08:00、本部09:00','餘下7班往返均標示欠航','無即日回程船','未確認1/2 狀況','12/31 歷史記錄','www.iejima.org/']) assert.ok(notice.includes(text),text);
  assert.ok(read('data.js').includes('1/1 11:58 JST覆核'));
});

test('Hiroshima January 1 confirms extra boats cancelled but not all services', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="hiroshima-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['1/1 最新公告','取消原定加班船，唔係全日停航','06:00–17:59','10、25、40、55分','汽車航送暫停，至18:10班','22:14','22:42','09:55','1500份','10:00加班取消','7b4aa84eb13e1a146b813b43f75afe5a.pdf']) assert.ok(notice.includes(text),text);
  assert.ok(read('data.js').includes('已確認取消原定加班船，並非全日停航'));
});

test('Takamatsu January 1 status includes latest restart estimates and Ikeda cancellations', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="takamatsu-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['1/1 午間最新覆核','高松15:10／土庄15:45','姬路15:10／福田15:30','二輪車乘船','新岡山↔土庄仍停航中','兩港均預定14:00復航','高松06:50、08:32、09:30、11:10、12:10','池田05:30、07:10、08:10、09:50、11:00','首7班各方向取消','14:10、14:48','13:00、13:40','未確認復航','news_5324/','非天氣欠航','09:52 JST公告當時瀨戶大橋正常運行','news_5320/','news_5322/']) assert.ok(notice.includes(text),text);
  assert.ok(read('data.js').includes('首7班各方向取消'));
});

test('Osaka January 1 confirms wind disruptions and qualified airport access warnings', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="osaka-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['1/1 12:07 JST 覆核','北陸線近江鹽津–敦賀','湖西線京都–近江鹽津','延誤及部分停駛','敦賀12:20','近江鹽津12:06','日根野–關西機場','不代表確定完全正常','南海11:58 JST','無代行巴士','未報20分鐘以上延誤','部分原有路線停運','未確認香港航班取消','dsosc.jriss.jp','railinfo/04.html','kate.co.jp']) assert.ok(notice.includes(text),text);
});

test('Sapporo January 1 severe weather snapshot covers bus alternatives and venue closure', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="sapporo-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['1/1 午間覆核','11:10／11:05','11:10／11:10','11:30／12:30','10:15／10:48','10:49／11:53','非所有巴士已停','札幌10:55起、小樽11:40起','新千歲→小樽13:38取消','桑園、定山溪全日停運','巴士唔係保證後備選擇','強風纜車及吊椅暫停','雪樂園、咖啡店及商店','9號及直達線暫停','部分元旦新千歲國內線取消','延長至1/1','並非1/2或香港航班','support/stop/?ope=list','hokto.co.jp','tenguyama.ckk.chuo-bus.co.jp']) assert.ok(notice.includes(text),text);
});

test('Oita regional ferry advisory keeps ports, carriers and restart times distinct', () => {
  const notice=read('index.html').match(/<div class="fukuoka-advisory" aria-labelledby="oita-advisory-title">[\s\S]*?<\/div>/)?.[0];
  assert.ok(notice);
  for(const text of ['宇和島運輸10:30 JST','八幡濱→別府06:20、10:15','別府→八幡濱06:25、09:45','預定13:00起復航','預定14:00起','臼杵05:50、09:40、11:45、15:35','預定17:40起','八幡濱02:40、08:50、12:40、14:40、18:30','預定20:40起','Orange Ferry 12:00 JST','101–105班（至14:30）','106班18:45起','201–205班（至17:35）','206班22:20起','佐賀關→三崎預定16:00','三崎→佐賀關預定16:30','未核實實際開船','非大阪–別府／神戶–大分 Sunflower','未確認1/2 狀況']) assert.ok(notice.includes(text),text);
});
