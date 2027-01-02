/**
 * SmartThings Dashboard Card for Home Assistant (비공식)
 *
 * Home Assistant에 설정된 방(영역)과 기기를 자동으로 읽어
 * SmartThings 앱과 비슷한 타일 형태로 보여주는 Lovelace 커스텀 카드입니다.
 *
 * - 방 선택 / 순서 변경, 기기 표시 선택 / 순서 / 종류 / 이름 변경은
 *   카드 편집 화면(시각 편집기)에서 마우스로 할 수 있습니다.
 * - 기기 이미지는 기본적으로 /local/icon/ 아래의 파일명을 참조합니다.
 *   (이미지 파일 자체는 이 카드에 포함되어 있지 않습니다.
 *    이미지가 없으면 자동으로 mdi 아이콘으로 대체 표시됩니다.)
 *
 * 사용법은 README.md를 참고하세요.
 */

const CARD_VERSION = "2.6.2";

/* ------------------------------------------------------------------ */
/* 기기 종류 정의                                                       */
/* on/off: image_base(/local/icon) 아래 상대 경로. 원래 대시보드에서     */
/* 쓰던 파일명을 그대로 사용합니다.                                     */
/* ------------------------------------------------------------------ */
const TYPE_DEFS = {
  light:        { label: "조명",        icon: "mdi:lightbulb",            order: 10, on: "조명/조명 켜짐.png", off: "조명/조명 꺼짐.png", kw: ["조명", "전등", "램프", "샹들리에", "전구", "다운라이트", "light", "lamp", "bulb"] },
  switch:       { label: "스위치",      icon: "mdi:toggle-switch",        order: 11, on: "스위치/스위치 켜짐.png", off: "스위치/스위치 꺼짐.png", kw: ["스위치", "switch"] },
  plug:         { label: "스마트 플러그", icon: "mdi:power-plug",         order: 12, on: "스마트 플러그/스마트 플러그 켜짐.png", off: "스마트 플러그/스마트 플러그 꺼짐.png", kw: ["플러그", "콘센트", "plug", "outlet", "socket"] },
  stand_aircon: { label: "스탠드 에어컨", icon: "mdi:air-conditioner",    order: 20, on: "스탠드형 에어컨/스탠드형 에어컨 작동 중.png", off: "스탠드형 에어컨/스탠드형 에어컨 꺼짐.png", kw: ["스탠드형", "스탠드 에어컨", "스탠드에어컨", "stand aircon"] },
  wall_aircon:  { label: "벽걸이 에어컨", icon: "mdi:air-conditioner",    order: 20, on: "벽걸이형 에어컨/벽걸이형 에어컨 작동 중.png", off: "벽걸이형 에어컨/벽걸이형 에어컨 꺼짐.png", kw: ["벽걸이형", "벽걸이 에어컨", "벽걸이에어컨", "wall aircon"] },
  system_aircon:{ label: "시스템 에어컨", icon: "mdi:air-conditioner",    order: 20, on: "시스템 에어컨/시스템 에어컨 작동 중.png", off: "시스템 에어컨/시스템 에어컨 꺼짐.png", kw: ["시스템 에어컨", "시스템에어컨"] },
  aircon:       { label: "에어컨",      icon: "mdi:air-conditioner",      order: 20, on: "벽걸이형 에어컨/벽걸이형 에어컨 작동 중.png", off: "벽걸이형 에어컨/벽걸이형 에어컨 꺼짐.png", kw: ["에어컨", "aircon", "air conditioner"] },
  heater:       { label: "난방",        icon: "mdi:radiator",             order: 21, on: "온도 조절 장치/온도 조절 장치 켜짐.png", off: "온도 조절 장치/온도 조절 장치 꺼짐.png", kw: ["난방", "보일러", "온도조절", "heater", "thermostat", "boiler"] },
  fan:          { label: "선풍기",      icon: "mdi:fan",                  order: 22, on: "환기구/환기구 작동 중.png", off: "환기구/환기구 꺼짐.png", kw: ["선풍기", "fan"] },
  ventilator:   { label: "환풍기",      icon: "mdi:fan",                  order: 22, on: "환기구/환기구 작동 중.png", off: "환기구/환기구 꺼짐.png", kw: ["환풍기", "환기구", "전열교환", "ventilator", "exhaust"] },
  air_purifier: { label: "공기청정기",  icon: "mdi:air-purifier",         order: 23, on: "공기청정기/공기청정기 작동 중.png", off: "공기청정기/공기청정기 꺼짐.png", kw: ["공기청정기", "air purifier", "purifier"] },
  humidifier:   { label: "가습기",      icon: "mdi:air-humidifier",       order: 24, on: "가습기/가습기 켜짐.png", off: "가습기/가습기 꺼짐.png", kw: ["가습기", "humidifier"] },
  dehumidifier: { label: "제습기",      icon: "mdi:air-humidifier-off",   order: 24, on: "가습기/가습기 켜짐.png", off: "가습기/가습기 꺼짐.png", kw: ["제습기", "dehumidifier"] },
  tv:           { label: "TV",          icon: "mdi:television",           order: 30, on: "TV/TV 켜짐.png", off: "TV/TV 꺼짐.png", kw: ["tv", "티비", "텔레비전"] },
  settop:       { label: "셋톱박스",    icon: "mdi:set-top-box",          order: 31, on: "셋톱박스/셋톱박스 사용 가능.png", off: "셋톱박스/셋톱박스 오프라인.png", kw: ["셋톱", "settop", "set-top", "iptv"] },
  soundbar:     { label: "사운드바",    icon: "mdi:soundbar",             order: 32, on: "사운드바/사운드바 켜짐.png", off: "사운드바/사운드바 꺼짐.png", kw: ["사운드바", "soundbar", "sound bar"] },
  galaxy_home:  { label: "갤럭시 홈",   icon: "mdi:speaker",              order: 33, on: "갤럭시 홈/갤럭시 홈 켜짐.png", off: "갤럭시 홈/갤럭시 홈 꺼짐.png", playing: "갤럭시 홈/갤럭시 홈 재생 중.png", kw: ["갤럭시홈미니", "갤럭시 홈 미니", "갤럭시홈", "빅스비", "bixby"] },
  google_home:  { label: "구글 홈",     icon: "mdi:google-home",          order: 33, on: "갤럭시 홈 미니/갤럭시 홈 미니 켜짐.png", off: "갤럭시 홈 미니/갤럭시 홈 미니 꺼짐.png", kw: ["구글홈", "구글 홈", "google home", "nest mini", "nest hub"] },
  speaker:      { label: "스피커",      icon: "mdi:speaker",              order: 33, on: "갤럭시 홈 미니/갤럭시 홈 미니 켜짐.png", off: "갤럭시 홈 미니/갤럭시 홈 미니 꺼짐.png", kw: ["스피커", "speaker"] },
  computer:     { label: "컴퓨터",      icon: "mdi:desktop-tower-monitor",order: 34, on: "스위치/스위치 켜짐.png", off: "스위치/스위치 꺼짐.png", kw: ["컴퓨터", "노트북", "computer", "notebook", "laptop", "pc"] },
  refrigerator: { label: "냉장고",      icon: "mdi:fridge",               order: 40, on: "4도어 냉장고/냉장고 켜짐.png", off: "4도어 냉장고/냉장고 꺼짐.png", kw: ["냉장고", "refrigerator", "fridge"] },
  kimchi:       { label: "김치냉장고",  icon: "mdi:fridge",               order: 40, on: "김치냉장고/김치냉장고 켜짐.png", off: "김치냉장고/김치냉장고 꺼짐.png", kw: ["김치냉장고", "김치 냉장고"] },
  wine:         { label: "와인셀러",    icon: "mdi:glass-wine",           order: 40, on: "와인셀러/와인셀러 켜짐.png", off: "와인셀러/와인셀러 꺼짐.png", kw: ["와인셀러", "와인 셀러", "wine"] },
  washer:       { label: "세탁기",      icon: "mdi:washing-machine",      order: 41, on: "세탁기/세탁기 작동 중.png", off: "세탁기/세탁기 꺼짐.png", kw: ["세탁기", "washer", "washing"] },
  dryer:        { label: "건조기",      icon: "mdi:tumble-dryer",         order: 41, on: "건조기/건조기 작동 중.png", off: "건조기/건조기 꺼짐.png", kw: ["건조기", "dryer"] },
  dresser:      { label: "에어드레서",  icon: "mdi:tshirt-crew",          order: 41, on: "에어드레서/에어드레서 작동 중.png", off: "에어드레서/에어드레서 꺼짐.png", kw: ["에어드레서", "스타일러", "dresser", "styler"] },
  dishwasher:   { label: "식기세척기",  icon: "mdi:dishwasher",           order: 42, on: "식기세척기/식기세척기 세척 중.png", off: "식기세척기/식기세척기 꺼짐.png", kw: ["식기세척기", "dishwasher"] },
  oven:         { label: "오븐",        icon: "mdi:stove",                order: 42, on: "오븐/오븐 작동 중.png", off: "오븐/오븐 꺼짐.png", kw: ["오븐", "oven"] },
  microwave:    { label: "전자레인지",  icon: "mdi:microwave",            order: 42, on: "전자레인지/전자레인지 켜짐.png", off: "전자레인지/전자레인지 꺼짐.png", kw: ["전자레인지", "microwave"] },
  hood:         { label: "후드",        icon: "mdi:range-hood",           order: 42, on: "후드/후드 작동 중.png", off: "후드/후드 꺼짐.png", kw: ["후드", "hood"] },
  water_purifier:{ label: "정수기",     icon: "mdi:water",                order: 43, on: "정수기/정수기.png", off: "정수기/정수기 2.png", kw: ["정수기", "water purifier"] },
  vacuum:       { label: "로봇청소기",  icon: "mdi:robot-vacuum",         order: 44, on: "로봇청소기/로봇청소기 청소 중.png", off: "로봇청소기/로봇청소기 대기 중.png", offline: "로봇청소기/로봇청소기 오프라인.png", kw: ["로봇청소기", "청소기", "vacuum"] },
  blind:        { label: "블라인드",    icon: "mdi:blinds",               order: 50, on: "블라인드/블라인드 열림.png", off: "블라인드/블라인드 닫힘.png", kw: ["블라인드", "커튼", "blind", "curtain", "shade"] },
  lock:         { label: "도어락",      icon: "mdi:lock",                 order: 51, on: "스마트 도어락/도어락.png", off: "스마트 도어락/도어락 잠김.png", kw: ["도어락", "door lock", "lock"] },
  gas_valve:    { label: "가스 밸브",   icon: "mdi:valve",                order: 52, on: "가스 밸브/가스 밸브 열림.png", off: "가스 밸브/가스 밸브 닫힘.png", kw: ["가스밸브", "가스 밸브", "gas valve"] },
  valve:        { label: "밸브",        icon: "mdi:valve",                order: 52, on: "밸브/밸브 켜짐.png", off: "밸브/밸브 꺼짐.png", kw: ["밸브", "valve"] },
  sprinkler:    { label: "스프링클러",  icon: "mdi:sprinkler",            order: 52, on: "스프링클러/스프링클러 켜짐.png", off: "스프링클러/스프링클러 꺼짐.png", kw: ["스프링클러", "sprinkler"] },
  elevator:     { label: "엘리베이터",  icon: "mdi:elevator",             order: 53, on: "엘리베이터/엘리베이터 열림.png", off: "엘리베이터/엘리베이터 닫힘.png", kw: ["엘리베이터", "elevator"] },
  garage:       { label: "차고 문",     icon: "mdi:garage",               order: 53, on: "차고 문/차고 문 열림.png", off: "차고 문/차고 문.png", kw: ["차고", "garage"] },
  door:         { label: "문",          icon: "mdi:door",                 order: 54, on: "다목적 센서/다목적 센서 열림.png", off: "다목적 센서/다목적 센서 닫힘.png", kw: ["현관문", "대문"] },
  motion:       { label: "동작감지센서", icon: "mdi:motion-sensor",       order: 60, on: "동작감지센서/동작감지센서 감지됨 2.png", off: "동작감지센서/동작감지센서 감지 안 됨 2.png", kw: ["동작감지", "모션", "motion", "occupancy"] },
  contact:      { label: "다목적 센서", icon: "mdi:door-closed",          order: 61, on: "다목적 센서/다목적 센서 열림.png", off: "다목적 센서/다목적 센서 닫힘.png", kw: ["다목적", "문열림", "contact", "door sensor"] },
  presence:     { label: "출입 감지 센서", icon: "mdi:account-check",     order: 62, on: "출입 감지 센서/출입 감지 센서 감지됨.png", off: "출입 감지 센서/출입 감지 센서 감지 안 됨.png", kw: ["출입감지", "재실", "presence"] },
  leak:         { label: "누수감지센서", icon: "mdi:water-alert",         order: 63, on: "누수감지센서/누수 감지됨.png", off: "누수감지센서/누수감지센서 꺼짐.png", kw: ["누수", "leak", "moisture"] },
  bell:         { label: "초인종",      icon: "mdi:doorbell",             order: 64, on: "초인종/초인종 울림.png", off: "초인종/초인종.png", kw: ["초인종", "doorbell", "bell"] },
  temperature:  { label: "온도 센서",   icon: "mdi:thermometer",          order: 70, on: "온도 조절 장치/온도 조절 장치 켜짐.png", kw: ["온도", "temperature"] },
  humidity:     { label: "습도 센서",   icon: "mdi:water-percent",        order: 71, on: "누수감지센서/누수감지센서 켜짐.png", kw: ["습도", "humidity"] },
  air_sensor:   { label: "공기질 센서", icon: "mdi:air-filter",           order: 72, on: "공기질 센서/공기질 센서 켜짐.png", kw: ["공기질", "미세먼지", "pm10", "pm2", "air quality"] },
  co2:          { label: "CO2 센서",    icon: "mdi:molecule-co2",         order: 72, on: "cs_cabon.png", kw: ["co2", "이산화탄소"] },
  illuminance:  { label: "조도 센서",   icon: "mdi:brightness-6",         order: 73, on: "카메라/카메라 켜짐.png", kw: ["조도", "illuminance", "lux"] },
  energy:       { label: "에너지 모니터", icon: "mdi:flash",              order: 74, on: "에너지 모니터/에너지 모니터 2.png", kw: ["에너지", "전력", "power", "energy"] },
  camera:       { label: "카메라",      icon: "mdi:cctv",                 order: 80, on: "카메라/카메라 켜짐.png", kw: ["카메라", "camera"] },
  weather:      { label: "날씨",        icon: "mdi:weather-partly-cloudy",order: 81, on: "cs_weather.png", kw: ["날씨", "weather"] },
  sensor:       { label: "센서",        icon: "mdi:gauge",                order: 75, on: "헬스 트래커/헬스 트래커 켜짐.png", kw: [] },
  generic:      { label: "기기",        icon: "mdi:devices",              order: 90, on: "스위치/스위치 켜짐.png", off: "스위치/스위치 꺼짐.png", kw: [] },
};

/* 이름 키워드로 종류를 찾을 때 긴 키워드가 먼저 걸리도록 정렬해 둡니다. */
const KEYWORD_TYPES = Object.entries(TYPE_DEFS)
  .flatMap(([key, def]) => (def.kw || []).map((kw) => ({ key, kw: kw.toLowerCase() })))
  .sort((a, b) => b.kw.length - a.kw.length);

/* 기본으로 표시할 도메인. config.include_domains 로 바꿀 수 있습니다. */
const DEFAULT_DOMAINS = [
  "light", "switch", "climate", "fan", "humidifier", "media_player",
  "vacuum", "cover", "lock", "valve", "water_heater", "alarm_control_panel",
  "binary_sensor", "sensor", "camera", "weather", "input_boolean",
  "device_tracker", "person",
];

/* 한 기기에 엔티티가 여러 개일 때 대표로 보여줄 우선순위 */
const PRIMARY_PRIORITY = [
  "climate", "light", "media_player", "vacuum", "cover", "lock", "fan",
  "humidifier", "water_heater", "valve", "switch", "input_boolean",
  "alarm_control_panel", "camera", "binary_sensor", "sensor",
  "device_tracker", "person", "weather",
];

const STATE_TEXT = {
  on: "켜짐", off: "꺼짐", open: "열림", closed: "닫힘", opening: "여는 중",
  closing: "닫는 중", locked: "잠김", unlocked: "열림", locking: "잠그는 중",
  unlocking: "여는 중", playing: "재생 중", paused: "일시정지", idle: "대기 중",
  standby: "대기 중", buffering: "불러오는 중", cleaning: "청소 중",
  docked: "충전 중", returning: "복귀 중", error: "오류", home: "집",
  not_home: "외출", detected: "감지됨", clear: "감지 안 됨", wet: "누수 감지",
  dry: "정상", heat: "난방 중", cool: "냉방 중", auto: "자동", heat_cool: "자동",
  fan_only: "송풍", unavailable: "연결 안 됨", unknown: "준비 중",
};

const HVAC_TEXT = {
  auto: "자동", cool: "냉방", dry: "제습", fan_only: "송풍", heat: "난방",
  heat_cool: "자동", off: "꺼짐",
};
const FAN_TEXT = { auto: "자동", low: "약", medium: "중", high: "강", turbo: "터보", silent: "정숙", "1": "1", "2": "2", "3": "3", "4": "4" };
/* 원본 순서: 풍량은 auto가 맨 처음, 그다음 풍량1(약)부터 */
const FAN_ORDER = ["auto", "silent", "low", "1", "medium", "2", "high", "3", "turbo", "4"];
const HVAC_ORDER = ["auto", "cool", "dry", "fan_only", "heat", "heat_cool"];
const sortByOrder = (list, order) =>
  [...list].sort((a, b) => order.indexOf(a) - order.indexOf(b));

/* ------------------------------------------------------------------ */
/* 작은 도우미                                                          */
/* ------------------------------------------------------------------ */
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const domainOf = (entityId) => String(entityId || "").split(".")[0];

function isOnState(stateObj) {
  if (!stateObj) return false;
  const s = stateObj.state;
  if (["on", "open", "opening", "unlocked", "playing", "cleaning", "home",
       "heat", "cool", "auto", "dry", "fan_only", "heat_cool"].includes(s)) return true;
  if (domainOf(stateObj.entity_id) === "binary_sensor") return s === "on";
  if (domainOf(stateObj.entity_id) === "sensor") return !["unavailable", "unknown"].includes(s);
  return false;
}

function stateText(stateObj, typeKey) {
  if (!stateObj) return "연결 안 됨";
  const s = stateObj.state;
  const dc = stateObj.attributes?.device_class;
  if (domainOf(stateObj.entity_id) === "sensor") {
    const unit = stateObj.attributes?.unit_of_measurement || "";
    return unit ? `${s} ${unit}` : s;
  }
  if (domainOf(stateObj.entity_id) === "binary_sensor") {
    if (dc === "motion" || dc === "occupancy" || typeKey === "motion" || typeKey === "presence")
      return s === "on" ? "감지됨" : "감지 안 됨";
    if (dc === "door" || dc === "window" || dc === "opening" || typeKey === "contact" || typeKey === "door")
      return s === "on" ? "열림" : "닫힘";
    if (dc === "moisture" || typeKey === "leak") return s === "on" ? "누수 감지" : "정상";
  }
  if (typeKey === "heater" && s === "fan_only") return "외출모드";
  if (["aircon","stand_aircon","wall_aircon","system_aircon"].includes(typeKey))
    return s === "off" ? "꺼짐" : "작동 중";
  return STATE_TEXT[s] || s;
}

/** 엔티티 이름·도메인·device_class로 기기 종류를 추정합니다. */
function inferType(entityId, stateObj, device, areaName = "") {
  const domain = domainOf(entityId);
  const dc = stateObj?.attributes?.device_class || "";
  const name = `${stateObj?.attributes?.friendly_name || ""} ${device?.name_by_user || device?.name || ""} ${device?.model || ""}`.toLowerCase();
  const objectId = String(entityId).split(".").slice(1).join(".").replace(/_/g, " ").toLowerCase();
  const byKeyword = () =>
    KEYWORD_TYPES.find(({ kw }) => name.includes(kw)) ||
    KEYWORD_TYPES.find(({ kw }) => objectId.includes(kw));

  // 기기 이름 자체가 종류를 나타내면(후드, 세탁기 등) 센서 종류보다 우선
  const deviceName = (device?.name_by_user || device?.name || "").toLowerCase();
  if (deviceName) {
    const appliance = KEYWORD_TYPES.find(({ key, kw }) =>
      deviceName.includes(kw) &&
      !["switch", "plug", "light", "sensor", "energy", "generic"].includes(key));
    if (appliance && domain !== "light" && domain !== "climate") return appliance.key;
  }
  if (domain === "sensor") {
    if (dc === "temperature") return "temperature";
    if (dc === "humidity") return "humidity";
    if (dc === "pm10" || dc === "pm25" || dc === "pm1" || dc === "aqi") return "air_sensor";
    if (dc === "carbon_dioxide") return "co2";
    if (dc === "illuminance") return "illuminance";
    if (dc === "power" || dc === "energy") return "energy";
  }
  if (domain === "binary_sensor") {
    if (dc === "motion" || dc === "occupancy") return "motion";
    if (dc === "door" || dc === "window" || dc === "opening" || dc === "garage_door") return "contact";
    if (dc === "moisture") return "leak";
    if (dc === "presence") return "presence";
  }
  if (domain === "cover" && (dc === "garage" || dc === "gate")) return "garage";
  if (domain === "humidifier") return dc === "dehumidifier" ? "dehumidifier" : "humidifier";
  if (domain === "device_tracker" || domain === "person") return "presence";
  if (domain === "vacuum") return "vacuum";
  if (domain === "lock") return "lock";
  if (domain === "camera") return "camera";
  if (domain === "weather") return "weather";
  if (domain === "climate") {
    const modes = stateObj?.attributes?.hvac_modes || [];
    const byName = byKeyword();
    if (byName && ["system_aircon", "heater"].includes(byName.key)) return byName.key;
    if (!modes.includes("cool")) return "heater";
    // 방으로 구분: 거실은 스탠드, 그 외 방은 벽걸이가 대부분
    // (기기 이름에 둘 다 "스탠드형"이 붙는 경우가 있어 방을 우선합니다)
    const room = `${areaName} ${stateObj?.attributes?.friendly_name || ""}`;
    if (/거실|living/i.test(room)) return "stand_aircon";
    if (/안방|침실|아이방|서재|방|bedroom/i.test(room)) return "wall_aircon";
    if (byName && ["stand_aircon", "wall_aircon"].includes(byName.key)) return byName.key;
    return "aircon";
  }
  if (domain === "light") return "light";
  if (domain === "switch") {
    const names = [device?.name_by_user, device?.name,
      stateObj?.attributes?.friendly_name].filter(Boolean);
    if (names.some((n) => /(불|등)$/.test(n.trim()))) return "light";
  }
  const byName = byKeyword();
  if (domain === "media_player") {
    if (byName && ["tv", "settop", "soundbar", "galaxy_home", "google_home",
                   "speaker", "computer"].includes(byName.key)) return byName.key;
    if (dc === "tv") return "tv";
    if (dc === "receiver") return "soundbar";
    const sources = (stateObj?.attributes?.source_list || []).join(" ").toLowerCase();
    if (/hdmi|qled|oled|neo qled/.test(name + " " + sources)) return "tv";
    return "speaker";
  }
  if (domain === "fan")
    return byName && ["ventilator", "air_purifier", "hood"].includes(byName.key) ? byName.key : "fan";
  if (byName) return byName.key;
  if (domain === "cover") return "blind";
  if (domain === "media_player") return "speaker";
  if (domain === "switch" || domain === "input_boolean") return "switch";
  if (domain === "sensor" || domain === "binary_sensor") return "sensor";
  return "generic";
}

/** config를 기본값과 합치고 areas 항목을 객체 형태로 통일합니다. */
function normalizeConfig(config = {}) {
  const areas = (config.areas || []).map((a) =>
    typeof a === "string" ? { area_id: a } : { ...a });
  return {
    image_base: "/local/icon",   // 비우면 기본 아이콘(mdi)만 사용
    dark_mode: "auto",           // auto | on | off
    columns: 2,              // 방 안에서 한 줄에 타일 몇 개
    room_columns: "auto",    // 방 그룹 열 수: auto | 1 | 2 | 3 | 4
    room_min_width: 340,     // auto일 때 방 그룹 최소 너비(px)
    show_room_header: true,
    collapsible: true,
    default_collapsed: false,
    show_unassigned: false,      // 방이 지정되지 않은 기기 표시
    show_all_entities: false,    // 기기 대표 엔티티만이 아니라 전부 표시
    show_sensors: true,
    group_sensors: true,
    max_info_lines: 2,
    split_multi_switch: true,
    strip_room_name: true,   // 타일 이름 앞의 방 이름 떼기     // 이름 앞부분이 같은 센서들을 기기 타일 하나로 묶기
    sort_by_type: true,          // 종류 순서대로 정렬
    wide_climate: true,          // 에어컨/난방 타일을 한 줄 전체로
    climate_controls: true,      // 온도 +/- , 모드, 풍량 버튼 표시
    climate_style: "short",      // short(짧은 타일, 기본) | control(한 줄 컨트롤형)
    favorites: [],
    virtual_rooms: [],  // [{id, name, entities}] 즐겨찾기도 가상 방의 하나
    room_order: [],     // ["v:<가상방id>", "a:<area_id>", ...] 섞인 방 순서
    hidden_entities: [],
    overrides: {},
    ...config,
    areas,
  };
}

function moveItem(list, fromId, toId, idOf = (x) => x) {
  const from = list.findIndex((x) => idOf(x) === fromId);
  const to = list.findIndex((x) => idOf(x) === toId);
  if (from === -1 || to === -1 || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function areaConfigOf(cfg, areaId) {
  return cfg.areas.find((a) => a.area_id === areaId) || {};
}
function overrideOf(cfg, areaId, entityId) {
  return {
    ...(cfg.overrides?.[entityId] || {}),
    ...(areaConfigOf(cfg, areaId).overrides?.[entityId] || {}),
  };
}

/* ------------------------------------------------------------------ */
/* 방 / 기기 목록 만들기                                                */
/* ------------------------------------------------------------------ */

/**
 * hass의 영역·기기·엔티티 레지스트리를 이용해 방별 기기 목록을 만듭니다.
 * 한 기기에 엔티티가 여럿이면 대표 엔티티 하나만 타일로 만들고,
 * 온도·습도·전력 같은 나머지 센서는 타일 위쪽 정보로 붙입니다.
 */
/** 센서 값 표시 통일: 온도·습도는 소수점 1자리, 나머지는 정수 */
function fmtSensorValue(state, unit, deviceClass) {
  const v = Number(state);
  if (!Number.isFinite(v)) return unit ? `${state} ${unit}` : String(state);
  const oneDecimal = deviceClass === "temperature" || deviceClass === "humidity" ||
    unit === "°C" || unit === "%";
  const text = oneDecimal ? v.toFixed(1) : String(Math.round(v));
  return unit ? `${text} ${unit}` : text;
}

function buildModel(hass, cfg, { ignoreHidden = false, ignoreMerge = false, templateResults = null } = {}) {
  const states = hass?.states || {};
  const registry = hass?.entities || {};
  const devices = hass?.devices || {};
  const areasReg = hass?.areas || {};
  const includeDomains = cfg.include_domains?.length ? cfg.include_domains : DEFAULT_DOMAINS;

  const areaOfEntity = (reg) =>
    reg?.area_id || (reg?.device_id ? devices[reg.device_id]?.area_id : null) || null;

  const usable = (entityId) => {
    const reg = registry[entityId];
    if (reg && (reg.hidden || reg.hidden_by || reg.disabled_by)) return false; // 통합구성요소/사용자 숨김 제외
    if (reg?.entity_category && !cfg.show_all_entities) return false; // 설정/진단용 제외
    if (!includeDomains.includes(domainOf(entityId))) return false;
    if (!cfg.show_sensors && ["sensor", "binary_sensor"].includes(domainOf(entityId))) return false;
    return true;
  };

  // 방 -> 기기(device_id 또는 entity_id) -> 엔티티 목록
  const byArea = new Map();
  const push = (areaId, key, entityId) => {
    if (!byArea.has(areaId)) byArea.set(areaId, new Map());
    const m = byArea.get(areaId);
    if (!m.has(key)) m.set(key, []);
    m.get(key).push(entityId);
  };

  const allIds = [...new Set([...Object.keys(registry), ...Object.keys(states)])];
  // 재실: device_tracker.ble_kjy 의 짝 sensor.ble_kjy 는 타일에 붙여 표시
  const trackerObjects = new Set(allIds
    .filter((id) => ["device_tracker", "person"].includes(domainOf(id)))
    .map((id) => id.split(".").slice(1).join(".")));
  const SENSOR_SUFFIX = ["미세먼지 건강 영향", "초미세먼지 건강 영향", "공기질 지수",
    "건강 영향", "극초미세먼지", "초미세먼지", "미세먼지", "이산화탄소", "공기질",
    "온도", "습도", "조도", "기압", "전력", "전압", "전류", "배터리", "냄새", "지수",
    "pm10", "pm2.5", "pm25", "pm1", "co2", "tvoc", "voc", "lux",
    "temperature", "humidity", "pressure", "battery", "power"];
  const sensorPrefix = (entityId) => {
    let name = (states[entityId]?.attributes?.friendly_name || "").trim();
    let stripped = false;
    for (let round = 0; round < 4; round++) {
      const lower = name.toLowerCase();
      const kw = [...SENSOR_SUFFIX].sort((a, b) => b.length - a.length)
        .find((k) => lower.endsWith(k));
      if (!kw) break;
      name = name.slice(0, name.length - kw.length).replace(/[\s_\-·]+$/, "").trim();
      stripped = true;
    }
    if (!stripped || !name) return null;
    // "거실 에어모니터 거실 에어모니터"처럼 같은 말이 두 번 붙은 경우 하나로
    const words = name.split(/\s+/);
    if (words.length % 2 === 0) {
      const half = words.length / 2;
      if (words.slice(0, half).join(" ") === words.slice(half).join(" "))
        name = words.slice(0, half).join(" ");
    }
    return name;
  };
  // 제어 엔티티(에어컨 등)가 있는 기기의 센서는 그 기기에 붙이고,
  // 센서만 있는 기기는 이름이 같으면 device가 달라도 하나로 묶습니다.
  const deviceHasControl = new Set();
  for (const id of allIds) {
    const reg = registry[id];
    if (reg?.device_id && domainOf(id) !== "sensor")
      deviceHasControl.add(reg.device_id);
  }
  const mergedInto = {};   // 대표 엔티티 -> 합쳐진 엔티티 목록 (수동 묶기)
  // 3구 스위치: 한 기기에 스위치/조명이 여러 개면 각각 타일로 나눕니다.
  const controlCount = {}, firstControl = {};
  for (const id of allIds) {
    const reg = registry[id];
    if (!reg?.device_id || !usable(id)) continue;
    if (["switch", "light"].includes(domainOf(id))) {
      controlCount[reg.device_id] = (controlCount[reg.device_id] || 0) + 1;
      firstControl[reg.device_id] = firstControl[reg.device_id] || id;
    }
  }
  const multiControl = new Set(Object.keys(controlCount)
    .filter((d) => cfg.split_multi_switch && controlCount[d] >= 2));
  for (const entityId of allIds) {
    if (!usable(entityId)) continue;
    if (!cfg.show_all_entities && domainOf(entityId) === "sensor" &&
        trackerObjects.has(entityId.split(".").slice(1).join("."))) continue;
    const reg = registry[entityId];
    const areaId = areaOfEntity(reg) || "__unassigned__";
    if (!ignoreMerge && !cfg.show_all_entities) {
      const mergeInto = overrideOf(cfg, areaId, entityId).merge_into;
      if (mergeInto && mergeInto !== entityId) {
        (mergedInto[mergeInto] = mergedInto[mergeInto] || []).push(entityId);
        continue;
      }
    }
    if (!ignoreMerge && reg?.device_id && multiControl.has(reg.device_id) &&
        domainOf(entityId) === "sensor" && firstControl[reg.device_id]) {
      const first = firstControl[reg.device_id];
      (mergedInto[first] = mergedInto[first] || []).push(entityId);
      continue;
    }
    let key = cfg.show_all_entities || !reg?.device_id ? entityId : reg.device_id;
    if (reg?.device_id && multiControl.has(reg.device_id) &&
        ["switch", "light"].includes(domainOf(entityId))) key = entityId;
    if (!ignoreMerge && cfg.group_sensors && !cfg.show_all_entities &&
        domainOf(entityId) === "sensor" &&
        !(reg?.device_id && deviceHasControl.has(reg.device_id))) {
      const prefix = sensorPrefix(entityId);
      if (prefix) key = `sensor-group:${prefix}`;
    }
    push(areaId, key, entityId);
  }

  const siblingInfo = (entityIds, primaryId) => {
    const wanted = [
      ["temperature", "°C"], ["humidity", "%"], ["illuminance", "lx"],
      ["carbon_dioxide", "ppm"], ["pm25", "㎍"], ["pm10", "㎍"],
      ["power", "W"], ["battery", "%"],
    ];
    const found = [];
    for (const [dc, unit] of wanted) {
      const id = entityIds.find((e) =>
        e !== primaryId && domainOf(e) === "sensor" &&
        states[e]?.attributes?.device_class === dc &&
        !["unavailable", "unknown"].includes(states[e]?.state));
      if (id) {
        found.push(fmtSensorValue(states[id].state, unit, dc));
      }
      if (found.length >= 2) break;
    }
    return found;
  };

  const makeTile = (areaId, entityIds, groupName = null) => {
    // 같은 도메인 안에서는 동작·문열림 같은 상태가 온도 등 측정값보다 대표
    const DC_PRIMARY = { motion: 0, occupancy: 0, presence: 0, door: 0, window: 0,
      opening: 0, moisture: 1, smoke: 1, gas: 1, vibration: 2, tamper: 3,
      temperature: 50, humidity: 51, illuminance: 52, battery: 90 };
    const primaryRank = (id) =>
      PRIMARY_PRIORITY.indexOf(domainOf(id)) * 100 +
      (DC_PRIMARY[states[id]?.attributes?.device_class] ?? 40);
    const sorted = [...entityIds].sort((a, b) => primaryRank(a) - primaryRank(b));
    const entityId = sorted[0];
    const stateObj = states[entityId];
    const reg = registry[entityId];
    const device = reg?.device_id ? devices[reg.device_id] : null;
    const ov = overrideOf(cfg, areaId, entityId);
    const allIds = [...entityIds, ...(mergedInto[entityId] || [])];
    const type = ov.type && TYPE_DEFS[ov.type] ? ov.type
      : groupName ? "air_sensor" : inferType(entityId, stateObj, device, areasReg[areaId]?.name || "");
    const info = siblingInfo(allIds, entityId);
    // 우선순위: 온도 > 습도 > 조도 > 이산화탄소 > ... > 공기질(PM/AQI)
    const DC_LABEL = { temperature: "온도", humidity: "습도", illuminance: "조도",
      carbon_dioxide: "CO2", pressure: "기압", volatile_organic_compounds: "TVOC",
      pm25: "PM2.5", pm10: "PM10", pm1: "PM1", aqi: "공기질",
      battery: "배터리", power: "전력" };
    const DC_ORDER = Object.keys(DC_LABEL);
    const infoLines = allIds
      .filter((id) => domainOf(id) === "sensor" &&
        !["unavailable", "unknown"].includes(states[id]?.state))
      .sort((a, b) => {
        const rank = (id) => {
          const i = DC_ORDER.indexOf(states[id]?.attributes?.device_class);
          return i === -1 ? 999 : i;   // 모르는 종류(공기질 상태 등)는 맨 뒤
        };
        return rank(a) - rank(b);
      })
      .map((id) => {
        const s = states[id];
        return fmtSensorValue(s.state, s.attributes?.unit_of_measurement || "",
          s.attributes?.device_class);
      })
      .slice(0, Math.max(0, Math.min(6, Number(cfg.max_info_lines ?? 2))));
    let presenceTop = "", presenceBottom = "";
    if (["device_tracker", "person"].includes(domainOf(entityId))) {
      const pair = states[`sensor.${entityId.split(".").slice(1).join(".")}`];
      if (pair && !["unknown", "unavailable"].includes(pair.state)) {
        presenceTop = pair.state;
        const d = Number(pair.attributes?.distance);
        if (pair.state !== "not_home" && Number.isFinite(d))
          presenceBottom = `${Math.round(d * 10) / 10} m`;
      }
    }
    const fmtExtra = (id) => {
      // {{ ... }} 형식이면 HA 템플릿 계산 결과를 표시합니다.
      if (/^\s*(\{\{|\{%)/.test(String(id)))
        return templateResults?.get(String(id)) ?? "";
      const s = states[id];
      if (!s) return "";
      const unit = s.attributes?.unit_of_measurement || "";
      return unit ? fmtSensorValue(s.state, unit, s.attributes?.device_class)
                  : stateText(s, inferType(id, s, null));
    };
    return {
      entityId,
      deviceId: reg?.device_id || null,
      areaId,
      type,
      name: ov.name || groupName || (() => {
        const friendly = stateObj?.attributes?.friendly_name || "";
        const deviceName = device?.name_by_user || device?.name || "";
        // "스탠드형 에어컨 거실 에어컨"처럼 기기 이름이 앞에 붙으면 떼어 냅니다.
        let name = friendly;
        if (deviceName && name.startsWith(deviceName) && name.length > deviceName.length)
          name = name.slice(deviceName.length).replace(/^[\s_\-·:]+/, "").trim() || name;
        // 방 이름이 이미 제목으로 있으니 타일 이름 앞의 방 이름은 떼어 냅니다.
        const areaName = areasReg[areaId]?.name || "";
        if (cfg.strip_room_name && areaName && name.startsWith(areaName + " "))
          name = name.slice(areaName.length).trim() || name;
        return name || (entityIds.length > 1 && deviceName) || entityId;
      })(),
      image: ov.image || null,
      icon: ov.icon || null,
      wide: ov.wide,
      climateStyle: ov.climate_style || null,
      stateObj,
      // 에어컨·난방은 1단 현재온도, 2단 설정온도가 기본입니다.
      top: ov.top_entity ? fmtExtra(ov.top_entity)
        : (ov.top || presenceTop ||
           (domainOf(entityId) === "climate" && stateObj?.attributes?.current_temperature != null
             ? `${stateObj.attributes.current_temperature} °C` : info[0] || "")),
      bottom: ov.bottom_entity ? fmtExtra(ov.bottom_entity)
        : (ov.bottom || presenceBottom ||
           (domainOf(entityId) === "climate" && stateObj?.attributes?.temperature != null
             ? `${stateObj.attributes.temperature} °C` : info[1] || "")),
      siblings: allIds,
      infoLines: (() => {
        // 위/아래 정보를 직접 지정했으면 자동 정보줄 대신 그 값을 씁니다.
        if (ov.top_entity || ov.bottom_entity) return null;
        if (domainOf(entityId) === "climate") {
          const a = stateObj?.attributes || {};
          const lines = [a.current_temperature != null ? `${a.current_temperature} °C` : "",
                         a.temperature != null ? `${a.temperature} °C` : ""].filter(Boolean);
          if (lines.length) return lines;
        }
        if (type === "air_purifier") {
          // 공기청정기 기본 정보: 1단 PM10, 2단 PM2.5, 3단 PM1
          const pm = ["pm10", "pm25", "pm1"].map((dc) =>
            allIds.find((id) => domainOf(id) === "sensor" &&
              states[id]?.attributes?.device_class === dc &&
              !["unavailable", "unknown"].includes(states[id]?.state)))
            .filter(Boolean)
            .map((id) => fmtSensorValue(states[id].state,
              states[id].attributes?.unit_of_measurement || "㎍/㎥", "pm10"));
          if (pm.length) return pm.slice(0, Math.max(1, Number(cfg.columns) || 2));
        }
        return allIds.length >= 3 && infoLines.length ? infoLines : null;
      })(),
    };
  };

  const tilesForArea = (areaId) => {
    const acfg = areaConfigOf(cfg, areaId);
    let tiles = [];
    for (const [key, ids] of byArea.get(areaId)?.entries() || []) {
      if (String(key).startsWith("sensor-group:") && ids.length >= 3) {
        tiles.push(makeTile(areaId, ids, String(key).slice("sensor-group:".length)));
      } else if (String(key).startsWith("sensor-group:")) {
        tiles.push(...ids.map((id) => makeTile(areaId, [id])));
      } else {
        tiles.push(makeTile(areaId, ids));
      }
    }

    if (acfg.entities?.length) {
      // 명시 목록이 있으면 그 순서대로, 그 기기들만
      const byId = new Map(tiles.map((t) => [t.entityId, t]));
      tiles = acfg.entities
        .map((id) => byId.get(id) || (states[id] ? makeTile(areaId, [id]) : null))
        .filter(Boolean);
    } else if (!ignoreHidden) {
      const hidden = new Set([...(cfg.hidden_entities || []), ...(acfg.hidden_entities || [])]);
      tiles = tiles.filter((t) => !hidden.has(t.entityId));
    }

    const order = acfg.entity_order || [];
    tiles.sort((a, b) => {
      const ia = order.indexOf(a.entityId), ib = order.indexOf(b.entityId);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 9999 : ia) - (ib === -1 ? 9999 : ib);
      if (cfg.sort_by_type) {
        const d = (TYPE_DEFS[a.type]?.order ?? 90) - (TYPE_DEFS[b.type]?.order ?? 90);
        if (d) return d;
      }
      return a.name.localeCompare(b.name, "ko");
    });
    return tiles;
  };

  // 표시할 방 결정: config.areas가 있으면 그 순서대로, 없으면 HA의 모든 방
  let areaIds;
  if (cfg.areas.length) {
    areaIds = cfg.areas.map((a) => a.area_id);
  } else {
    areaIds = Object.values(areasReg)
      .sort((a, b) => (a.name || "").localeCompare(b.name || "", "ko"))
      .map((a) => a.area_id);
  }
  if (cfg.show_unassigned && !areaIds.includes("__unassigned__")) areaIds.push("__unassigned__");

  const rooms = areaIds.map((areaId) => {
    const acfg = areaConfigOf(cfg, areaId);
    const tiles = tilesForArea(areaId);
    return {
      orderKey: `a:${areaId}`,
      areaId,
      name: acfg.name || areasReg[areaId]?.name ||
        (areaId === "__unassigned__" ? "방 미지정" : areaId),
      image: acfg.image || null,
      tiles,
      onCount: tiles.filter((t) => isOnState(t.stateObj)).length,
    };
  }).filter((r) => r.tiles.length || cfg.areas.length);

  // 가상 방: 즐겨찾기도 이름이 정해진 가상 방의 하나입니다.
  // 기기 설정(이름·종류·한 줄 표시·1·2단 정보)은 원래 방 값을 그대로 씁니다.
  const vroomDefs = [
    ...((cfg.favorites || []).length
      ? [{ name: "즐겨찾기", entities: cfg.favorites }] : []),
    ...(cfg.virtual_rooms || []),
  ];
  const tileByEntity = new Map();
  rooms.forEach((r) => r.tiles.forEach((tile) => {
    if (!tileByEntity.has(tile.entityId))
      tileByEntity.set(tile.entityId, { tile, roomName: r.name });
  }));
  const vroomNameCount = {};
  const virtualRooms = vroomDefs.map((def, i) => {
    const tiles = (def.entities || [])
      .map((entry) => String(entry).trim().replace(/\*$/, "").trim())
      .filter((id) => states[id])
      .map((id) => {
        const found = tileByEntity.get(id);
        if (found) {
          const tile = { ...found.tile };
          // 가상 방에서는 어느 방 기기인지 보이게 방 이름을 앞에 붙입니다.
          if (found.roomName && !tile.name.startsWith(found.roomName))
            tile.name = `${found.roomName} ${tile.name}`;
          return tile;
        }
        // 원래 방이 숨겨진 경우: 설정이 있는 방을 찾아 그 값으로 만듭니다.
        const srcArea = (cfg.areas || []).find((a) => a.overrides?.[id])?.area_id;
        return makeTile(srcArea || "__favorites__", [id]);
      });
    const vroomName = def.name || (i === 0 ? "즐겨찾기" : "가상 방");
    // 접힘 상태는 순서가 아니라 이름으로 기억합니다. 가상 방을 추가하거나
    // 순서를 바꿔도 접어둔 방이 다른 방으로 옮겨가지 않습니다.
    const dup = (vroomNameCount[vroomName] = (vroomNameCount[vroomName] || 0) + 1);
    return {
      orderKey: `v:${def.id || vroomName}`,
      areaId: `__vroom_${vroomName}${dup > 1 ? `_${dup}` : ""}__`,
      name: vroomName,
      tiles,
      onCount: tiles.filter((tile) => isOnState(tile.stateObj)).length,
    };
  }).filter((r) => r.tiles.length);

  return { rooms, virtualRooms, favorites: virtualRooms[0]?.tiles || [], areasReg };
}

function isDark(hass, cfg) {
  if (cfg.dark_mode === "on") return true;
  if (cfg.dark_mode === "off") return false;
  return !!hass?.themes?.darkMode;
}

function imageUrl(cfg, rel) {
  if (!rel || !cfg.image_base) return null;
  if (/^(https?:|data:|\/)/.test(rel)) return encodeURI(rel);
  return encodeURI(`${String(cfg.image_base || "/local/icon").replace(/\/$/, "")}/${rel}`);
}

function tileImage(cfg, tile, dark) {
  if (tile.image) return imageUrl(cfg, tile.image);
  const def = TYPE_DEFS[tile.type] || TYPE_DEFS.generic;
  const s = tile.stateObj?.state;
  let rel;
  if (s === "unavailable" && def.offline) rel = def.offline;
  else if (s === "playing" && def.playing) rel = def.playing;
  else rel = domainOf(tile.entityId) !== "sensor" && isOnState(tile.stateObj)
    ? (def.on || def.off) : (def.off || def.on);
  return imageUrl(cfg, rel);
}

function actionImage(cfg, kind, dark) {
  const map = {
    switch: dark ? "st_switch_dark.png" : "st_switch.png",
    play: dark ? "st_play_dark.png" : "st_play.png",
    pause: dark ? "st_pause_dark.png" : "st_pause.png",
    offline: dark ? "st_offline_dark.png" : "st_offline.png",
    refresh: dark ? "st_refresh_dark.png" : "st_refresh.png",
    elevator: dark ? "st_elevator_dark.png" : "st_elevator.png",
  };
  return imageUrl(cfg, map[kind]);
}

/* ------------------------------------------------------------------ */
/* 타일 HTML                                                            */
/* ------------------------------------------------------------------ */

function actionButton(cfg, dark, tile) {
  const domain = domainOf(tile.entityId);
  const s = tile.stateObj?.state;
  const btn = (action, imgKind, icon, label) => {
    const img = actionImage(cfg, imgKind, dark);
    return `
    <button class="action" data-action="${action}" data-entity="${esc(tile.entityId)}"
      title="${esc(label)}" aria-label="${esc(label)}">
      ${img ? `<img src="${esc(img)}" alt=""
        onerror="this.style.display='none';this.nextElementSibling.style.display='block'">
      <ha-icon icon="${icon}" style="display:none"></ha-icon>`
            : `<ha-icon icon="${icon}"></ha-icon>`}
    </button>`;
  };

  if (s === "unavailable") return btn("none", "offline", "mdi:cloud-off-outline", "연결 안 됨");
  if (["light", "switch", "input_boolean", "fan", "humidifier", "valve", "climate", "water_heater"].includes(domain))
    return btn("toggle", "switch", "mdi:power", "켜기/끄기");
  if (domain === "media_player") {
    // supported_features: TURN_ON=128, TURN_OFF=256
    const features = tile.stateObj?.attributes?.supported_features || 0;
    if (features & (128 | 256))
      return btn("media_toggle", "switch", "mdi:power", "켜기/끄기");
    return s === "off"
      ? btn("media_on", "switch", "mdi:power", "켜기")
      : s === "playing"
      ? btn("media_pause", "pause", "mdi:pause", "일시정지")
      : btn("media_play", "play", "mdi:play", "재생");
  }
  if (domain === "vacuum")
    return s === "cleaning"
      ? btn("vacuum_pause", "pause", "mdi:pause", "일시정지")
      : btn("vacuum_start", "play", "mdi:play", "청소 시작");
  if (domain === "lock")
    return btn("lock_toggle", "switch", s === "locked" ? "mdi:lock-open" : "mdi:lock",
      s === "locked" ? "열기" : "잠그기");
  if (domain === "cover")
    return btn("cover_toggle", "refresh", "mdi:blinds", "열기/닫기");
  if (tile.type === "elevator")
    return btn("toggle", "elevator", "mdi:elevator", "호출");
  return "";
}

function climateControls(cfg, dark, tile, compact = false) {
  if (!cfg.climate_controls) return "";
  const a = tile.stateObj?.attributes || {};
  const target = a.temperature;
  const step = a.target_temp_step || 1;
  const isHeat = tile.type === "heater" || tile.stateObj?.state === "heat";
  const color = isHeat ? "#f97a5f" : "#4ba7ef";
  const modes = sortByOrder((a.hvac_modes || []).filter((m) => HVAC_ORDER.includes(m) && m !== "heat_cool"), HVAC_ORDER);
  const modeImg = (m) => {
    const base = { auto: "db_mode_auto", cool: "db_mode_cool", dry: "db_mode_dry", fan_only: "db_mode_fanonly" }[m];
    if (!base) return null;
    const suffix = tile.stateObj.state === m ? "_on" : dark ? "_dark" : "";
    return imageUrl(cfg, `${base}${suffix}.png`);
  };
  const fanModes = sortByOrder((a.fan_modes || []).filter((f) => FAN_TEXT[f]), FAN_ORDER);

  return `
  <div class="controls" data-stop>
    ${target != null ? `
    <div class="temp-row">
      <button class="ctl" style="color:${color}" data-action="temp_down" data-step="${step}"
        data-entity="${esc(tile.entityId)}" aria-label="온도 낮추기"><ha-icon icon="mdi:minus"></ha-icon></button>
      <span class="target">${esc(target)}°C</span>
      <button class="ctl" style="color:${color}" data-action="temp_up" data-step="${step}"
        data-entity="${esc(tile.entityId)}" aria-label="온도 높이기"><ha-icon icon="mdi:plus"></ha-icon></button>
    </div>` : ""}
    ${!compact && modes.length > 1 ? `<div class="mode-row">${modes.map((m) => {
      const img = modeImg(m);
      return `<button class="mode ${tile.stateObj.state === m ? "active" : ""}"
        data-action="hvac_mode" data-value="${m}" data-entity="${esc(tile.entityId)}"
        title="${HVAC_TEXT[m] || m}">
        ${img ? `<img src="${esc(img)}" alt="${HVAC_TEXT[m] || m}"
          onerror="this.outerHTML='<span>${HVAC_TEXT[m] || m}</span>'">`
              : `<span>${HVAC_TEXT[m] || m}</span>`}
      </button>`;
    }).join("")}</div>` : ""}
    ${!compact && fanModes.length > 1 ? `<div class="fan-row">${fanModes.map((f) => `
      <button class="fanbtn ${a.fan_mode === f ? "active" : ""}"
        data-action="fan_mode" data-value="${f}" data-entity="${esc(tile.entityId)}">
        ${FAN_TEXT[f]}</button>`).join("")}</div>` : ""}
  </div>`;
}

/**
 * 한 줄 컨트롤형 에어컨 컨트롤. 원본 template_aircon_control처럼
 * 윗줄은 운전 모드, 아랫줄은 풍량(팬 아이콘)으로 나눕니다.
 */
function climateWideControls(cfg, dark, tile) {
  if (!cfg.climate_controls) return "";
  const a = tile.stateObj?.attributes || {};
  const target = a.temperature;
  const step = a.target_temp_step || 1;
  const isHeat = tile.type === "heater" || tile.stateObj?.state === "heat";
  const color = isHeat ? "#f97a5f" : "#4ba7ef";
  const modes = sortByOrder((a.hvac_modes || []).filter((m) => HVAC_ORDER.includes(m) && m !== "heat_cool"), HVAC_ORDER);
  const modeImg = (m) => {
    const base = { auto: "db_mode_auto", cool: "db_mode_cool", dry: "db_mode_dry", fan_only: "db_mode_fanonly" }[m];
    if (!base) return null;
    const suffix = tile.stateObj.state === m ? "_on" : dark ? "_dark" : "";
    return imageUrl(cfg, `${base}${suffix}.png`);
  };
  const fanModes = sortByOrder((a.fan_modes || []).filter((f) => FAN_TEXT[f]), FAN_ORDER);
  // 아이콘은 이름이 아니라 순서 기준: auto 다음부터 1, 2, 3
  let speed = 0;
  const fanIcon = {};
  for (const f of fanModes) {
    if (f === "auto") fanIcon[f] = "mdi:fan";
    else if (f === "silent") fanIcon[f] = "mdi:fan-off";
    else fanIcon[f] = `mdi:fan-speed-${Math.min(++speed, 3)}`;
  }
  const tempBtn = (action, icon, label) => `
    <button class="ctl" style="color:${color}" data-action="${action}" data-step="${step}"
      data-entity="${esc(tile.entityId)}" aria-label="${label}"><ha-icon icon="${icon}"></ha-icon></button>`;

  // 난방은 모드·풍량 버튼이 없어 - 온도 + 한 줄로 표시합니다.
  if (tile.type === "heater") {
    return `
  <div class="cw-controls" data-stop>
    <div class="cw-row" style="justify-content:center;gap:18px">
      ${target != null ? tempBtn("temp_down", "mdi:minus", "온도 낮추기") : ""}
      ${target != null ? `<span class="target">${esc(target)}°C</span>` : ""}
      ${target != null ? tempBtn("temp_up", "mdi:plus", "온도 높이기") : ""}
    </div>
  </div>`;
  }
  return `
  <div class="cw-controls" data-stop>
    <div class="cw-row">
      ${target != null ? tempBtn("temp_up", "mdi:plus", "온도 높이기") : ""}
      <div class="mode-row">${modes.map((m) => {
        const img = modeImg(m);
        return `<button class="mode ${tile.stateObj.state === m ? "active" : ""}"
          data-action="hvac_mode" data-value="${m}" data-entity="${esc(tile.entityId)}"
          title="${HVAC_TEXT[m] || m}">
          ${img ? `<img src="${esc(img)}" alt="${HVAC_TEXT[m] || m}"
            onerror="this.outerHTML='<span>${HVAC_TEXT[m] || m}</span>'">`
                : `<span>${HVAC_TEXT[m] || m}</span>`}
        </button>`;
      }).join("")}</div>
    </div>
    <div class="cw-row">
      ${target != null ? tempBtn("temp_down", "mdi:minus", "온도 낮추기") : ""}
      <div class="fan-row">${fanModes.map((f) => `
        <button class="fanicon ${a.fan_mode === f ? "active" : ""}"
          data-action="fan_mode" data-value="${f}" data-entity="${esc(tile.entityId)}"
          title="풍량 ${FAN_TEXT[f]}" aria-label="풍량 ${FAN_TEXT[f]}">
          <ha-icon icon="${fanIcon[f] || "mdi:fan"}"></ha-icon>
        </button>`).join("")}</div>
    </div>
  </div>`;
}

function extraControls(cfg, tile) {
  const domain = domainOf(tile.entityId);
  const a = tile.stateObj?.attributes || {};
  if (domain === "light" && a.brightness != null && tile.stateObj.state === "on") {
    const pct = Math.round((a.brightness / 255) * 100);
    return `<div class="controls" data-stop>
      <input type="range" min="1" max="100" value="${pct}" class="slider"
        data-action-input="brightness" data-entity="${esc(tile.entityId)}" aria-label="밝기">
    </div>`;
  }
  if (domain === "media_player" && a.volume_level != null) {
    return `<div class="controls row" data-stop>
      <button class="ctl" data-action="volume_down" data-entity="${esc(tile.entityId)}" aria-label="볼륨 낮추기"><ha-icon icon="mdi:volume-minus"></ha-icon></button>
      <span class="target">${Math.round(a.volume_level * 100)}%</span>
      <button class="ctl" data-action="volume_up" data-entity="${esc(tile.entityId)}" aria-label="볼륨 높이기"><ha-icon icon="mdi:volume-plus"></ha-icon></button>
    </div>`;
  }
  if (domain === "cover") {
    return `<div class="controls row" data-stop>
      <button class="ctl" data-action="cover_open" data-entity="${esc(tile.entityId)}" aria-label="열기"><ha-icon icon="mdi:arrow-up"></ha-icon></button>
      <button class="ctl" data-action="cover_stop" data-entity="${esc(tile.entityId)}" aria-label="정지"><ha-icon icon="mdi:stop"></ha-icon></button>
      <button class="ctl" data-action="cover_close" data-entity="${esc(tile.entityId)}" aria-label="닫기"><ha-icon icon="mdi:arrow-down"></ha-icon></button>
      ${a.current_position != null ? `<span class="target">${a.current_position}%</span>` : ""}
    </div>`;
  }
  if (domain === "vacuum" && ["cleaning", "paused", "idle"].includes(tile.stateObj.state)) {
    return `<div class="controls row" data-stop>
      <button class="textbtn" data-action="vacuum_home" data-entity="${esc(tile.entityId)}">충전대로 복귀</button>
      ${a.battery_level != null ? `<span class="target">${a.battery_level}%</span>` : ""}
    </div>`;
  }
  return "";
}

function tileHTML(cfg, dark, tile) {
  const def = TYPE_DEFS[tile.type] || TYPE_DEFS.generic;
  const domain = domainOf(tile.entityId);
  // 센서류는 켜고 끄는 기기가 아니므로 항상 꺼진 모양으로 표시
  const on = domain === "sensor" ? false : isOnState(tile.stateObj);
  const climateStyle = domain === "climate"
    ? (tile.climateStyle ||
       // 한 줄 전체 너비를 고른 에어컨은 컨트롤형으로 표시합니다.
       (tile.wide ? "control" :
       // 난방은 원본에 컨트롤형이 없어 항상 짧은 타일이 기본입니다.
       "short"))
    : null;
  const wide = domain === "climate" ? climateStyle === "control" : (tile.wide ?? false);
  const img = tileImage(cfg, tile, dark);
  const a = tile.stateObj?.attributes || {};

  let status = "";
  if (domain === "climate" && tile.stateObj.state !== "off") {
    status = [HVAC_TEXT[tile.stateObj.state] || tile.stateObj.state,
              a.fan_mode ? `풍량 ${FAN_TEXT[a.fan_mode] || a.fan_mode}` : ""]
      .filter(Boolean).join(" / ");
  } else if (domain === "media_player" && a.media_title) {
    status = a.app_name ? `${a.app_name} · ${a.media_title}` : a.media_title;
  }

  const top = tile.top ||
    (domain === "climate" && a.current_temperature != null ? `${a.current_temperature} °C` : "");
  const bottom = tile.bottom ||
    (domain === "climate" && a.temperature != null ? `${a.temperature} °C` : "");

  if (domain === "climate" && climateStyle === "control" && wide) {
    // 원본 button_*_aircon_control: 한 줄 전체, 높이는 일반 타일 수준
    return `
  <article class="tile climate-wide ${on ? "on" : "off"} wide"
    data-entity="${esc(tile.entityId)}" tabindex="0" role="button"
    aria-label="${esc(tile.name)} ${esc(stateText(tile.stateObj, tile.type))}">
    <div class="cw-left">
      <div class="pic">
        ${img ? `<img src="${esc(img)}" alt="" loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block'">` : ""}
        <ha-icon icon="${esc(tile.icon || def.icon)}" style="${img ? "display:none" : ""}"></ha-icon>
      </div>
      <div class="cw-temps">
        ${top ? `<div class="info-line">${esc(top)}</div>` : ""}
        ${bottom ? `<div class="info-line">${esc(bottom)}</div>` : ""}
      </div>
      ${actionButton(cfg, dark, tile)}
    </div>
    <div class="cw-main">
      <div class="name" title="${esc(tile.name)}">${esc(tile.name)}</div>
      <div class="state">${esc(stateText(tile.stateObj, tile.type))}${status ? ` · ${esc(status)}` : ""}</div>
    </div>
    ${climateWideControls(cfg, dark, tile)}
  </article>`;
  }

  return `
  <article class="tile ${on ? "on" : "off"} ${wide ? "wide" : ""}"
    data-entity="${esc(tile.entityId)}" tabindex="0" role="button"
    aria-label="${esc(tile.name)} ${esc(stateText(tile.stateObj, tile.type))}">
    <div class="tile-head">
      <div class="pic">
        ${img ? `<img src="${esc(img)}" alt="" loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block'">` : ""}
        <ha-icon icon="${esc(tile.icon || def.icon)}" style="${img ? "display:none" : ""}"></ha-icon>
      </div>
      <div class="info">
        ${tile.infoLines
          ? tile.infoLines.map((line) => `<div class="info-line">${esc(line)}</div>`).join("")
          : `${top ? `<div class="info-line">${esc(top)}</div>` : ""}
             ${bottom ? `<div class="info-line">${esc(bottom)}</div>` : ""}`}
      </div>
      ${actionButton(cfg, dark, tile)}
    </div>
    ${status ? `<div class="status">${esc(status)}</div>` : ""}
    <div class="name" title="${esc(tile.name)}">${esc(tile.name)}</div>
    <div class="state">${esc(tile.infoLines && domain === "sensor" ? (TYPE_DEFS[tile.type]?.label || "센서") : stateText(tile.stateObj, tile.type))}</div>
    ${domain === "climate" ? climateControls(cfg, dark, tile, climateStyle === "short") : extraControls(cfg, tile)}
  </article>`;
}

const CARD_CSS = `
  :host { display:block; }
  .wrap { font-family: var(--primary-font-family, inherit);
    color:var(--primary-text-color); padding:14px; box-sizing:border-box; }
  .rooms { display:grid; gap:18px; align-items:start; }
  .room-col { display:flex; flex-direction:column; gap:18px; min-width:0; }
  .room { margin-bottom:0; }
  .room-head { display:flex; align-items:center; gap:8px; width:100%;
    background:none; border:none; cursor:pointer; padding:6px 4px; color:inherit;
    font:inherit; text-align:left; }
  .room-head .room-name { font-size:19px; font-weight:700; min-width:0;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .room-head .room-count { font-size:13px; opacity:.75; }
  .room-head ha-icon { margin-left:auto; opacity:.75; }
  .room-head-wrap { display:flex; align-items:center; }
  .room-head-wrap .room-head { flex:1; min-width:0; }
  .all-toggle { background:none; border:none; cursor:pointer; color:inherit;
    padding:6px 2px; opacity:.75; display:flex; }
  .grid { display:grid; gap:10px; }
  .grid > *, .rooms > *, .room, .room-col { min-width:0; }
  .tile { position:relative; border-radius:16px; padding:12px; cursor:pointer; min-width:0; overflow:hidden;
    min-height:118px; box-sizing:border-box; outline:none;
    background:var(--st-tile-bg, #a7aeb6); color:#333;
    box-shadow: 0 1px 4px rgba(0,0,0,.08); }
  .tile.on { background:var(--st-tile-on-bg, #fff); }
  .tile:focus-visible { box-shadow:0 0 0 2px var(--primary-color); }
  .tile.wide { grid-column:1 / -1; }
  .tile.off .pic img, .tile.off .pic ha-icon { opacity:.45; filter:grayscale(.3); }
  .tile.off .name { color:#4b5563; }
  /* 원본 다크모드: 타일이 어두워지고 켜진 타일은 검정 */
  .dark .tile { color:#e8edf2; }
  .dark .tile.off { background:var(--st-tile-off-bg, rgba(255,255,255,.06)); }
  .dark .tile.on { background:var(--st-tile-on-bg, #000); }
  .dark .tile.off .name { color:#cbd5e1; }
  .dark .info-line, .dark .state, .dark .status { color:#aeb9c4; }
  .dark .fanicon.active { color:#fff; }
  .tile-head { display:flex; align-items:flex-start; gap:8px; }
  @media (max-width:600px) {
    .tile { padding:10px; }
    .tile-head { gap:4px; }
    .pic { width:44px; height:44px; flex-basis:44px; margin-left:-2px; }
    .pic img { max-width:44px; max-height:44px; }
    .pic ha-icon { --mdc-icon-size:34px; }
    .action { width:34px; height:34px; }
    .action img { width:30px; height:30px; }
    .info-line { font-size:12.5px; }
  }
  .pic { width:52px; height:52px; flex:0 0 52px; display:flex; align-items:center; justify-content:center; }
  .pic img { max-width:52px; max-height:52px; object-fit:contain; }
  .pic ha-icon { --mdc-icon-size:40px; color:var(--primary-color); }
  .info { flex:1; min-width:0; padding-top:4px; }
  .info-line { font-size:13px; color:#6b7280; white-space:nowrap;
    overflow:hidden; text-overflow:ellipsis; }
  .action { flex:0 0 auto; width:40px; height:40px; border:none; background:transparent;
    cursor:pointer; padding:0; display:flex; align-items:center; justify-content:center; }
  .action img { width:34px; height:34px; object-fit:contain; }
  .action ha-icon { --mdc-icon-size:28px; color:var(--secondary-text-color); }
  .status { font-size:12px; font-weight:600; color:#6b7280;
    margin-top:6px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .name { font-size:15px; font-weight:700; margin-top:8px;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .state { font-size:14px; color:#6b7280; margin-top:2px; }
  .controls { margin-top:10px; display:flex; flex-direction:column; gap:8px; }
  .controls.row, .temp-row { flex-direction:row; align-items:center; gap:6px; display:flex; }
  .ctl { border:none; background:transparent; cursor:pointer; padding:6px; color:var(--secondary-text-color); }
  .ctl ha-icon { --mdc-icon-size:26px; }
  .target { font-size:15px; font-weight:700; min-width:56px; text-align:center; }
  .mode-row, .fan-row { display:flex; gap:6px; flex-wrap:wrap; }
  .mode { border:none; background:transparent; cursor:pointer; border-radius:14px; padding:2px; }
  .mode img { width:40px; height:40px; object-fit:contain; display:block; }
  .mode span, .fanbtn, .textbtn { font-size:13px; padding:6px 12px; border-radius:14px;
    border:1px solid var(--divider-color, #ddd); background:transparent; color:inherit; cursor:pointer; }
  .mode.active, .fanbtn.active { border-color:#4ba7ef; box-shadow:-1px -1px 2px #4ba7ef, 1px 1px 2px #4ba7ef; }
  .slider { width:100%; accent-color:var(--primary-color); }
  .climate-wide { min-height:0; display:flex; flex-direction:column; gap:2px; }
  .cw-left { display:flex; align-items:flex-start; gap:10px; }
  .cw-left .action { margin-left:auto; }
  .cw-temps { padding-top:4px; }
  .cw-main { flex:1; min-width:0; }
  .cw-main .name { margin-top:0; }
  .cw-controls { display:flex; flex-direction:column; gap:2px; margin-top:2px; }
  .cw-row { display:flex; align-items:center; gap:8px; min-height:40px; }
  .cw-row .mode-row, .cw-row .fan-row { flex:1; justify-content:space-evenly; }
  .climate-wide .mode img { width:38px; height:38px; }
  .climate-wide .target { min-width:52px; text-align:right; }
  .fanicon { border:none; background:transparent; cursor:pointer; padding:6px;
    color:var(--disabled-text-color, #bdbdbd); border-radius:14px; }
  .fanicon ha-icon { --mdc-icon-size:26px; }
  .fanicon.active { color:#1c1c1c; }
  .detail-backdrop { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:10;
    display:flex; align-items:flex-end; justify-content:center; }
  .detail-sheet { background:var(--ha-card-background, var(--card-background-color, #fff));
    color:var(--primary-text-color); width:min(480px,100%); max-height:82vh; overflow:auto;
    border-radius:20px 20px 0 0; padding:16px; box-sizing:border-box; }
  @media (min-width:600px){ .detail-backdrop{align-items:center}
    .detail-sheet{border-radius:20px} }
  .detail-head { display:flex; align-items:center; margin-bottom:8px; }
  .detail-title { flex:1; font-size:18px; font-weight:700; min-width:0;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mini-x { border:none; background:transparent; color:inherit; font-size:17px;
    cursor:pointer; padding:6px; }
  .detail-hero { text-align:center; padding:8px 0 16px; }
  .detail-hero img { width:96px; height:96px; object-fit:contain; }
  .detail-state { font-size:15px; font-weight:700; margin-top:6px; }
  .detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .detail-card { display:flex; flex-direction:column; align-items:flex-start; gap:4px;
    border:none; border-radius:16px; background:var(--secondary-background-color, rgba(127,127,127,.08));
    color:inherit; padding:14px; cursor:pointer; font:inherit; text-align:left; min-width:0; }
  .detail-name { font-size:13px; color:var(--secondary-text-color); min-width:0;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
  .detail-value { font-size:19px; font-weight:700; }
  .detail-device { width:100%; margin-top:12px; padding:12px; border-radius:12px;
    border:1px solid var(--divider-color,#ddd); background:transparent; color:inherit;
    cursor:pointer; font:inherit; }
  .empty { padding:20px; text-align:center; color:var(--secondary-text-color); line-height:1.6; }
`;


/** 화면 너비로 방 그룹 열 수를 정합니다. */
function roomColumnCount(cfg, width) {
  if (cfg.room_columns && cfg.room_columns !== "auto")
    return Math.max(1, Math.min(6, Number(cfg.room_columns) || 1));
  const min = Number(cfg.room_min_width) || 340;
  if (!width) return 1;
  return Math.max(1, Math.min(4, Math.floor((width + 18) / (min + 18))));
}

/**
 * 방 그룹을 열에 나눠 담습니다. 방마다 기기 수가 달라 높이가 다르므로
 * 예상 높이가 가장 낮은 열에 다음 방을 넣어 빈 공간을 줄입니다.
 */
function distributeRooms(rooms, colCount, tileColumns, collapsed) {
  const cols = Array.from({ length: colCount }, () => []);
  const heights = Array(colCount).fill(0);
  const estimate = (room) => {
    if (collapsed?.has(room.areaId)) return 48;
    let rows = 0, used = 0;
    for (const tile of room.tiles) {
      const span = (tile.wide ?? (domainOf(tile.entityId) === "climate" && tile.type !== "heater" && tile.climateStyle === "control")) ? tileColumns : 1;
      if (used + span > tileColumns) { rows++; used = 0; }
      used += span;
      if (used >= tileColumns) { rows++; used = 0; }
    }
    if (used) rows++;
    return 48 + rows * 138;
  };
  for (const room of rooms) {
    const i = heights.indexOf(Math.min(...heights));
    cols[i].push(room);
    heights[i] += estimate(room) + 18;
  }
  return cols;
}


/** 기기 타일을 눌렀을 때 여는 기기 화면: 묶인 엔티티를 모두 보여줍니다. */
function deviceDetailHTML(tile, hass, cfg, dark) {
  // 센서 이름 앞의 기기 이름(공통 접두사)은 빼고 보여줍니다.
  const names = (tile.siblings || [tile.entityId])
    .map((id) => hass?.states?.[id]?.attributes?.friendly_name || id);
  let common = names[0] || "";
  for (const n of names.slice(1)) {
    let i = 0;
    while (i < common.length && i < n.length && common[i] === n[i]) i++;
    common = common.slice(0, i);
  }
  common = common.replace(/\S+$/, "").trim();   // 단어 단위로만 자르기
  const shortName = (name) => {
    let s = name;
    if (tile.name && s.startsWith(tile.name)) s = s.slice(tile.name.length);
    else if (common && s.startsWith(common)) s = s.slice(common.length);
    s = s.replace(/^[\s_\-·:]+/, "").trim();
    return s || name;
  };
  const rows = (tile.siblings || [tile.entityId]).map((id) => {
    const s = hass?.states?.[id];
    if (!s) return "";
    const unit = s.attributes?.unit_of_measurement || "";
    const value = domainOf(id) === "sensor"
      ? `${s.state}${unit ? " " + unit : ""}`
      : stateText(s, inferType(id, s, null));
    return `<button class="detail-card" data-detail-entity="${esc(id)}">
      <span class="detail-value">${esc(value)}</span>
      <span class="detail-name">${esc(shortName(s.attributes?.friendly_name || id))}</span>
    </button>`;
  }).join("");
  return `
  <div class="detail-backdrop" data-detail-close>
    <div class="detail-sheet" role="dialog" aria-label="${esc(tile.name)}">
      <div class="detail-head">
        <span class="detail-title">${esc(tile.name)}</span>
        <button class="mini-x" data-detail-close aria-label="닫기">✕</button>
      </div>
      <div class="detail-hero">
        ${cfg ? `<img src="${esc(tileImage(cfg, tile, dark) || "")}" alt=""
          onerror="this.style.display='none'">` : ""}
        <div class="detail-state">${esc(stateText(tile.stateObj, tile.type))}</div>
      </div>
      <div class="detail-grid">${rows}</div>
      ${tile.deviceId ? `<button class="detail-device" data-device-page="${esc(tile.deviceId)}">
        HA 기기 화면 열기</button>` : ""}
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 카드 본체                                                            */
/* ------------------------------------------------------------------ */
class SmartThingsDashboardCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._collapsed = new Set();
    this._collapseInit = false;
    try {
      const saved = JSON.parse(localStorage.getItem("st-dashboard-collapsed") || "null");
      if (Array.isArray(saved)) { this._collapsed = new Set(saved); this._collapseInit = true; }
    } catch (e) { /* 저장값을 못 읽으면 기본값으로 시작 */ }
    try {
      const dm = localStorage.getItem("st-dashboard-dark-mode");
      if (["auto", "on", "off"].includes(dm)) this._darkMode = dm;
    } catch (e) { /* 무시 */ }
    this._templateResults = new Map();
    this._templateSubs = new Map();
    this._signature = "";
    if (typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver(() => {
        const w = this.clientWidth;
        if (w && Math.abs(w - (this._width || 0)) > 40) {
          this._width = w;
          this._signature = "";
          this._render();
        }
      });
      this._ro.observe(this);
    }
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("change", (e) => this._onChange(e));
    this.shadowRoot.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("tile")) {
        e.preventDefault();
        this._moreInfo(e.target.dataset.entity);
      }
    });
  }

  static getConfigElement() {
    return document.createElement("smartthings-dashboard-card-editor");
  }
  static getStubConfig() {
    return { columns: 2 };
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._signature = "";
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  get hass() { return this._hass; }

  disconnectedCallback() {
    for (const unsub of this._templateSubs.values())
      Promise.resolve(unsub).then((fn) => fn?.()).catch(() => {});
    this._templateSubs.clear();
  }

  _ensureTemplates(cfg) {
    const wanted = new Set();
    const collect = (ov) => {
      for (const v of [ov?.top_entity, ov?.bottom_entity])
        if (v && /^\s*(\{\{|\{%)/.test(String(v))) wanted.add(String(v));
    };
    Object.values(cfg.overrides || {}).forEach(collect);
    (cfg.areas || []).forEach((a) =>
      Object.values(a.overrides || {}).forEach(collect));
    for (const [tpl, unsub] of this._templateSubs) {
      if (!wanted.has(tpl)) {
        Promise.resolve(unsub).then((fn) => fn?.()).catch(() => {});
        this._templateSubs.delete(tpl);
        this._templateResults.delete(tpl);
      }
    }
    if (!this._hass?.connection?.subscribeMessage) return;
    for (const tpl of wanted) {
      if (this._templateSubs.has(tpl)) continue;
      const sub = this._hass.connection.subscribeMessage(
        (msg) => {
          const result = msg?.result == null ? "" : String(msg.result);
          if (this._templateResults.get(tpl) !== result) {
            this._templateResults.set(tpl, result);
            this._signature = "";
            this._render();
          }
        },
        { type: "render_template", template: tpl },
      ).catch(() => { this._templateResults.set(tpl, ""); });
      this._templateSubs.set(tpl, sub);
    }
  }

  _moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      detail: { entityId }, bubbles: true, composed: true,
    }));
  }
  _call(domain, service, data) {
    this._hass?.callService(domain, service, data);
  }

  _onChange(e) {
    const el = e.target.closest("[data-action-input]");
    if (!el) return;
    if (el.dataset.actionInput === "brightness")
      this._call("light", "turn_on", { entity_id: el.dataset.entity, brightness_pct: Number(el.value) });
  }

  _onClick(e) {
    const devicePage = e.target.closest("[data-device-page]");
    if (devicePage) {
      const path = `/config/devices/device/${devicePage.dataset.devicePage}`;
      history.pushState(null, "", path);
      window.dispatchEvent(new CustomEvent("location-changed"));
      return;
    }
    const detailRow = e.target.closest("[data-detail-entity]");
    if (detailRow) { this._moreInfo(detailRow.dataset.detailEntity); return; }
    if (e.target.closest("[data-detail-close]") &&
        !e.target.closest(".detail-sheet") || e.target.closest(".mini-x")) {
      this._detail = null;
      this._signature = "";
      this._render();
      return;
    }
    if (e.target.closest("[data-dark-toggle]")) {
      const order = ["auto", "on", "off"];
      const cur = this._darkMode || this._config?.dark_mode || "auto";
      this._darkMode = order[(order.indexOf(cur) + 1) % 3];
      try { localStorage.setItem("st-dashboard-dark-mode", this._darkMode); }
      catch (err) { /* 무시 */ }
      this._signature = "";
      this._render();
      return;
    }
    const allToggle = e.target.closest("[data-collapse-all],[data-expand-all]");
    if (allToggle) {
      this._collapsed = allToggle.hasAttribute("data-collapse-all")
        ? new Set(this._allRoomIds || []) : new Set();
      try {
        localStorage.setItem("st-dashboard-collapsed",
          JSON.stringify([...this._collapsed]));
      } catch (err) { /* 저장 실패해도 화면 동작은 유지 */ }
      this._signature = "";
      this._render();
      return;
    }
    const roomHead = e.target.closest("[data-room-toggle]");
    if (roomHead) {
      const id = roomHead.dataset.roomToggle;
      this._collapsed.has(id) ? this._collapsed.delete(id) : this._collapsed.add(id);
      try {
        localStorage.setItem("st-dashboard-collapsed",
          JSON.stringify([...this._collapsed]));
      } catch (e) { /* 저장 실패해도 화면 동작은 유지 */ }
      this._signature = "";
      this._render();
      return;
    }
    const btn = e.target.closest("[data-action]");
    if (btn) {
      e.stopPropagation();
      const id = btn.dataset.entity;
      const domain = domainOf(id);
      const state = this._hass?.states?.[id];
      switch (btn.dataset.action) {
        case "toggle": this._call(domain, "toggle", { entity_id: id }); break;
        case "media_on": this._call("media_player", "turn_on", { entity_id: id }); break;
        case "media_toggle": {
          const st = this._hass?.states?.[id]?.state;
          this._call("media_player", st === "off" ? "turn_on" : "turn_off", { entity_id: id });
          break;
        }
        case "media_play": this._call("media_player", "media_play", { entity_id: id }); break;
        case "media_pause": this._call("media_player", "media_pause", { entity_id: id }); break;
        case "volume_up": this._call("media_player", "volume_up", { entity_id: id }); break;
        case "volume_down": this._call("media_player", "volume_down", { entity_id: id }); break;
        case "vacuum_start": this._call("vacuum", "start", { entity_id: id }); break;
        case "vacuum_pause": this._call("vacuum", "pause", { entity_id: id }); break;
        case "vacuum_home": this._call("vacuum", "return_to_base", { entity_id: id }); break;
        case "lock_toggle":
          this._call("lock", state?.state === "locked" ? "unlock" : "lock", { entity_id: id }); break;
        case "cover_toggle": this._call("cover", "toggle", { entity_id: id }); break;
        case "cover_open": this._call("cover", "open_cover", { entity_id: id }); break;
        case "cover_close": this._call("cover", "close_cover", { entity_id: id }); break;
        case "cover_stop": this._call("cover", "stop_cover", { entity_id: id }); break;
        case "temp_up": case "temp_down": {
          const cur = state?.attributes?.temperature;
          if (cur == null) break;
          const step = Number(btn.dataset.step || 1) * (btn.dataset.action === "temp_up" ? 1 : -1);
          const min = state.attributes.min_temp ?? 7, max = state.attributes.max_temp ?? 35;
          this._call("climate", "set_temperature", {
            entity_id: id, temperature: Math.min(max, Math.max(min, cur + step)),
          });
          break;
        }
        case "hvac_mode":
          this._call("climate", "set_hvac_mode", { entity_id: id, hvac_mode: btn.dataset.value }); break;
        case "fan_mode":
          this._call("climate", "set_fan_mode", { entity_id: id, fan_mode: btn.dataset.value }); break;
        case "none": break;
      }
      return;
    }
    if (e.target.closest("[data-stop]")) return;
    const tile = e.target.closest(".tile");
    if (tile) {
      const found = this._tilesById?.get(tile.dataset.entity);
      if (found && (found.infoLines || (found.siblings?.length || 0) >= 3)) {
        this._detail = found;
        this._signature = "";
        this._render();
      } else {
        this._moreInfo(tile.dataset.entity);
      }
    }
  }

  _render() {
    if (!this._config || !this._hass) return;
    const cfg = this._config;
    this._ensureTemplates(cfg);
    const model = buildModel(this._hass, cfg, { templateResults: this._templateResults });
    this._tilesById = new Map(
      [...model.virtualRooms.flatMap((r) => r.tiles), ...model.rooms.flatMap((r) => r.tiles)]
        .map((t) => [t.entityId, t]));
    if (this._detail) this._detail = this._tilesById.get(this._detail.entityId) || null;
    const darkMode = this._darkMode || cfg.dark_mode;
    const dark = isDark(this._hass, { ...cfg, dark_mode: darkMode });

    if (!this._collapseInit) {
      this._collapseInit = true;
      if (cfg.default_collapsed) model.rooms.forEach((r) => this._collapsed.add(r.areaId));
    }

    // 표시 중인 기기의 상태가 바뀔 때만 다시 그립니다. (슬라이더 조작 보호)
    const sig = JSON.stringify([
      dark, cfg, roomColumnCount(cfg, this.clientWidth || this._width || 0), this._detail?.entityId || "",
      model.virtualRooms.map((r) => [r.name, this._collapsed.has(r.areaId), r.tiles.map((t) => t.entityId)]),
      model.rooms.map((r) => [r.areaId, r.name, this._collapsed.has(r.areaId),
        r.tiles.map((t) => [t.entityId, t.name, t.type, t.top, t.bottom,
          t.stateObj?.state, t.stateObj?.attributes])]),
    ]);
    if (sig === this._signature) return;
    this._signature = sig;

    const columns = Math.max(1, Math.min(6, Number(cfg.columns) || 2));
    const section = (title, areaId, tiles, onCount, isFirst) => {
      const collapsed = cfg.show_room_header && cfg.collapsible && this._collapsed.has(areaId);
      return `
      <section class="room">
        ${cfg.show_room_header ? `
        <div class="room-head-wrap">
        <button class="room-head" data-room-toggle="${esc(areaId)}"
          aria-expanded="${!collapsed}">
          <span class="room-name">${esc(title)}</span>
          ${onCount ? `<span class="room-count">${onCount}개 켜짐</span>` : ""}
          ${cfg.collapsible ? `<ha-icon icon="${collapsed ? "mdi:chevron-down" : "mdi:chevron-up"}"></ha-icon>` : ""}
        </button>
        ${isFirst ? `
          <button class="all-toggle" data-dark-toggle
            title="다크 모드: ${{ auto: "자동", on: "켜기", off: "끄기" }[darkMode] || "자동"} (눌러서 변경)"
            aria-label="다크 모드 변경"><ha-icon icon="${{ auto: "mdi:theme-light-dark", on: "mdi:weather-night", off: "mdi:white-balance-sunny" }[darkMode] || "mdi:theme-light-dark"}"></ha-icon></button>` : ""}
        ${isFirst && cfg.collapsible ? `
          <button class="all-toggle" data-collapse-all title="전체 접기"
            aria-label="전체 접기"><ha-icon icon="mdi:chevron-double-up"></ha-icon></button>
          <button class="all-toggle" data-expand-all title="전체 펴기"
            aria-label="전체 펴기"><ha-icon icon="mdi:chevron-double-down"></ha-icon></button>` : ""}
        </div>` : ""}
        ${collapsed ? "" : `
        <div class="grid" style="grid-template-columns:repeat(${columns},1fr)">
          ${tiles.map((t) => tileHTML(cfg, dark, t)).join("")}
        </div>`}
      </section>`;
    };

    const colCount = roomColumnCount(cfg, this.clientWidth || this._width || 0);
    // 기본은 가상 방이 앞, room_order가 있으면 그 순서대로 섞어 표시
    const orderIdx = new Map((cfg.room_order || []).map((k, i) => [k, i]));
    const allRooms = [...model.virtualRooms, ...model.rooms]
      .map((r, i) => [r, i])
      .sort((x, y) => (orderIdx.get(x[0].orderKey) ?? 1e6 + x[1]) -
                      (orderIdx.get(y[0].orderKey) ?? 1e6 + y[1]))
      .map(([r]) => r);
    this._allRoomIds = allRooms.map((r) => r.areaId);
    const roomCols = distributeRooms(allRooms, colCount, columns, this._collapsed);
    const body = `
      <div class="rooms" style="grid-template-columns:repeat(${colCount},1fr)">
        ${roomCols.map((col) => `<div class="room-col">
          ${col.map((r) => section(r.name, r.areaId, r.tiles, r.onCount, r.areaId === allRooms[0]?.areaId)).join("")}
        </div>`).join("")}
      </div>`;

    this.shadowRoot.innerHTML = `
      <style>${CARD_CSS}</style>
      <div class="wrap ${dark ? "dark" : ""}">
        ${body || `<div class="empty">
          표시할 방과 기기가 아직 없어요.<br>
          Home Assistant의 <b>설정 → 영역 및 구역</b>에서 기기에 방을 지정한 뒤,<br>
          이 카드의 편집 화면에서 방을 선택해 주세요.
        </div>`}
        ${this._detail ? deviceDetailHTML(this._detail, this._hass, cfg, dark) : ""}
      </div>`;
  }
}

/* ------------------------------------------------------------------ */
/* 시각 편집기                                                          */
/* 방 선택·순서, 기기 표시·순서·종류·이름을 마우스로 바꿉니다.          */
/* ------------------------------------------------------------------ */
const EDITOR_CSS = `
  :host{display:block;font-family:var(--primary-font-family,inherit);color:var(--primary-text-color)}
  h3{font-size:15px;margin:18px 0 8px} h3:first-child{margin-top:0}
  .hint{font-size:12px;color:var(--secondary-text-color);line-height:1.5;margin:4px 0 10px}
  .row{display:flex;align-items:center;gap:8px;padding:7px 8px;border:1px solid var(--divider-color,#e0e0e0);
    border-radius:10px;margin-bottom:6px;background:var(--card-background-color,#fff)}
  .row .grow{flex:1;min-width:0}
  .row .sub{font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vroom-icon{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;margin-left:6px;border-radius:6px;vertical-align:-5px;background:#7c4dff;color:#fff}
  .vroom-icon svg{width:13px;height:13px;fill:currentColor}
  button.mini{border:1px solid var(--divider-color,#ddd);background:transparent;color:inherit;
    border-radius:8px;padding:4px 8px;cursor:pointer;font-size:13px}
  button.mini:disabled{opacity:.35;cursor:default}
  label.f{display:flex;flex-direction:column;gap:4px;font-size:13px;margin-bottom:10px}
  label.c{display:flex;align-items:center;gap:8px;font-size:14px;padding:5px 0;cursor:pointer}
  input[type=text],select,textarea{padding:8px;border:1px solid var(--divider-color,#ccc);
    border-radius:8px;background:var(--card-background-color,#fff);color:inherit;font:inherit;font-size:14px}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  details{border:1px solid var(--divider-color,#e0e0e0);border-radius:10px;margin-bottom:6px;padding:0 8px}
  summary{cursor:pointer;padding:8px 0;font-size:14px}
  .ent{padding:8px 0;border-top:1px solid var(--divider-color,#eee)}
  .ent-head{display:flex;align-items:center;gap:8px}
  .ent-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 4px 28px}
  .ent-opts label{font-size:12px;display:flex;flex-direction:column;gap:3px}
  .drag-handle{cursor:grab;padding:4px 2px;color:var(--secondary-text-color);
    touch-action:none;user-select:none;font-size:16px;line-height:1}
  .drag-handle:active{cursor:grabbing}
  .drag-over{outline:2px solid var(--primary-color);outline-offset:-2px;border-radius:10px}
  .dragging{opacity:.45}
`;

class SmartThingsDashboardCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._openRooms = new Set();
    if (typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver(() => {
        const w = this.clientWidth;
        if (w && Math.abs(w - (this._width || 0)) > 40) {
          this._width = w;
          this._signature = "";
          this._render();
        }
      });
      this._ro.observe(this);
    }
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("change", (e) => this._onField(e));
    this.shadowRoot.addEventListener("dragstart", (e) => this._onDragStart(e));
    this.shadowRoot.addEventListener("dragover", (e) => this._onDragOver(e));
    this.shadowRoot.addEventListener("drop", (e) => this._onDrop(e));
    this.shadowRoot.addEventListener("dragend", () => this._clearDrag());
    this.shadowRoot.addEventListener("input", (e) => {
      if (e.target.matches("[data-text]")) this._onField(e, true);
    });
  }
  setConfig(config) {
    if (JSON.stringify(config || {}) === this._lastEmitted) return;
    this._raw = JSON.parse(JSON.stringify(config || {}));
    this._render();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._render();
  }
  get hass() { return this._hass; }

  _cfg() { return normalizeConfig(this._raw || {}); }
  _emit(mutator, rerender = false) {
    const raw = JSON.parse(JSON.stringify(this._raw || {}));
    mutator(raw);
    this._raw = raw;
    this._lastEmitted = JSON.stringify(raw);
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: raw }, bubbles: true, composed: true,
    }));
    if (rerender) this._render();
  }
  _ensureAreas(raw) {
    if (!Array.isArray(raw.areas)) {
      // 처음 편집할 때: 지금 보이는 모든 방을 선택 상태로 고정합니다.
      const model = buildModel(this._hass, this._cfg());
      raw.areas = model.rooms.map((r) => ({ area_id: r.areaId }));
    }
    raw.areas = raw.areas.map((a) => (typeof a === "string" ? { area_id: a } : a));
    return raw.areas;
  }
  // 즐겨찾기를 첫 가상 방으로 합친 목록. 편집하면 virtual_rooms 하나로 저장합니다.
  _virtualList(raw) {
    const list = [];
    if ((raw.favorites || []).length)
      list.push({ id: "favorites", name: "즐겨찾기",
        entities: raw.favorites.map((e) => String(e).trim().replace(/\*$/, "")) });
    (raw.virtual_rooms || []).forEach((v, i) =>
      list.push({ id: v.id || (v.name === "즐겨찾기" ? "favorites" : `v${i}_${v.name || "가상 방"}`),
        name: v.name || "가상 방", entities: [...(v.entities || [])] }));
    if (!list.length) list.push({ id: "favorites", name: "즐겨찾기", entities: [] });
    return list;
  }
  _saveVirtual(raw, list) {
    raw.virtual_rooms = list.filter((v) => v.entities.length || v.name);
    delete raw.favorites;
  }
  // 실제 방과 가상 방을 섞은 순서 키 목록. 저장된 순서에 없는 방은 뒤에 붙입니다.
  _orderKeys(raw) {
    const vkeys = this._virtualList(raw).map((v) => `v:${v.id}`);
    const areas = Array.isArray(raw.areas) && raw.areas.length
      ? raw.areas.map((a) => (typeof a === "string" ? a : a.area_id))
      : buildModel(this._hass, normalizeConfig(raw), { ignoreHidden: true })
          .rooms.map((r) => r.areaId);
    const all = [...vkeys, ...areas.map((id) => `a:${id}`)];
    const saved = (raw.room_order || []).filter((k) => all.includes(k));
    return [...saved, ...all.filter((k) => !saved.includes(k))];
  }
  _moveOrder(raw, fromKey, toKey) {
    raw.room_order = moveItem(this._orderKeys(raw), fromKey, toKey);
  }
  _shiftOrder(raw, key, delta) {
    const keys = this._orderKeys(raw);
    const i = keys.indexOf(key), k = i + delta;
    if (i !== -1 && k >= 0 && k < keys.length) {
      [keys[i], keys[k]] = [keys[k], keys[i]];
      raw.room_order = keys;
    }
  }


  _clearDrag() {
    this._drag = null;
    this.shadowRoot.querySelectorAll(".drag-over,.dragging")
      .forEach((el) => el.classList.remove("drag-over", "dragging"));
  }
  _onDragStart(e) {
    const handle = e.target.closest("[data-drag-room],[data-drag-entity],[data-drag-vroom]");
    if (!handle) return;
    this._drag = handle.dataset.dragRoom
      ? { kind: "order", key: `a:${handle.dataset.dragRoom}` }
      : handle.dataset.dragVroom != null
        ? { kind: "order", key: handle.dataset.dragVroom }
        : { kind: "entity", area: handle.dataset.area, entity: handle.dataset.dragEntity };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", this._drag.key || this._drag.area);
    const row = handle.closest(".row,.ent");
    if (row) { row.classList.add("dragging"); e.dataTransfer.setDragImage(row, 20, 20); }
  }
  _dropTarget(e) {
    if (!this._drag) return null;
    if (this._drag.kind === "order") {
      const row = e.target.closest("[data-order-row]");
      return row ? { el: row, key: row.dataset.orderRow } : null;
    }
    const ent = e.target.closest("[data-ent-row]");
    return ent && ent.dataset.area === this._drag.area
      ? { el: ent, entity: ent.dataset.entRow } : null;
  }
  _onDragOver(e) {
    const target = this._dropTarget(e);
    if (!target) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    this.shadowRoot.querySelectorAll(".drag-over")
      .forEach((el) => el !== target.el && el.classList.remove("drag-over"));
    target.el.classList.add("drag-over");
  }
  _onDrop(e) {
    const target = this._dropTarget(e);
    if (!target || !this._drag) return;
    e.preventDefault();
    const drag = this._drag;
    this._clearDrag();
    this._emit((raw) => {
      if (drag.kind === "order") {
        this._moveOrder(raw, drag.key, target.key);
        return;
      }
      const areas = this._ensureAreas(raw);
      {
        const acfg = areas.find((a) => a.area_id === drag.area);
        if (!acfg) return;
        const model = buildModel(this._hass, normalizeConfig(raw), { ignoreHidden: true });
        const room = model.rooms.find((r) => r.areaId === drag.area);
        const order = (room?.tiles || []).map((t) => t.entityId);
        acfg.entity_order = moveItem(order, drag.entity, target.entity);
      }
    }, true);
  }

  _onField(e, isText = false) {
    const el = e.target;
    const key = el.dataset.key;
    if (key) {
      const val = el.type === "checkbox" ? el.checked
        : el.dataset.num ? Number(el.value) : el.value;
      this._emit((raw) => { raw[key] = val; }, key === "show_all_entities" || key === "show_unassigned");
      return;
    }
    if (el.dataset.vroomName != null) {
      const i = Number(el.dataset.vroomName);
      this._emit((raw) => {
        const list = this._virtualList(raw);
        if (list[i]) list[i].name = el.value;
        this._saveVirtual(raw, list);
      });
      return;
    }
    const { area, entity, field } = el.dataset;
    if (area && entity && field) {
      this._emit((raw) => {
        const areas = this._ensureAreas(raw);
        const acfg = areas.find((a) => a.area_id === area);
        if (!acfg) return;
        acfg.overrides = acfg.overrides || {};
        acfg.overrides[entity] = acfg.overrides[entity] || {};
        const v = el.type === "checkbox" ? el.checked : el.value;
        if (v === "" || v === false) delete acfg.overrides[entity][field];
        else acfg.overrides[entity][field] = v;
        if (!Object.keys(acfg.overrides[entity]).length) delete acfg.overrides[entity];
      });
      return;
    }
    if (area && field === "room_name") {
      this._emit((raw) => {
        const acfg = this._ensureAreas(raw).find((a) => a.area_id === area);
        if (acfg) { if (el.value) acfg.name = el.value; else delete acfg.name; }
      });
    }
  }

  _onClick(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn || btn.disabled) return;
    const { act, area, entity } = btn.dataset;

    if (act === "vroom_toggle") {
      const i = btn.dataset.vindex;
      this._openVrooms = this._openVrooms || new Set();
      this._openVrooms.has(i) ? this._openVrooms.delete(i) : this._openVrooms.add(i);
      this._render();
      return;
    }
    if (act.startsWith("vroom_")) {
      const i = Number(btn.dataset.vindex);
      this._emit((raw) => {
        const list = this._virtualList(raw);
        if (act === "vroom_add") list.push({ name: "새 가상 방", entities: [] });
        if (act === "vroom_remove" && list[i]?.name !== "즐겨찾기") list.splice(i, 1);
        if ((act === "vroom_move_up" || act === "vroom_move_down") && list[i])
          this._shiftOrder(raw, `v:${list[i].id}`, act === "vroom_move_up" ? -1 : 1);
        if ((act === "vroom_up" || act === "vroom_down") && list[i]) {
          const ents = list[i].entities;
          const j = ents.indexOf(entity);
          const k = act === "vroom_up" ? j - 1 : j + 1;
          if (j !== -1 && k >= 0 && k < ents.length)
            [ents[j], ents[k]] = [ents[k], ents[j]];
        }
        this._saveVirtual(raw, list);
      }, true);
      return;
    }
    if (act === "room_toggle_open") {
      this._openRooms.has(area) ? this._openRooms.delete(area) : this._openRooms.add(area);
      this._render();
      return;
    }
    this._emit((raw) => {
      const areas = this._ensureAreas(raw);
      const idx = areas.findIndex((a) => a.area_id === area);
      if (act === "room_add" && idx === -1) areas.push({ area_id: area });
      if (act === "room_remove" && idx !== -1) areas.splice(idx, 1);
      if (act === "room_up") this._shiftOrder(raw, `a:${area}`, -1);
      if (act === "room_down") this._shiftOrder(raw, `a:${area}`, 1);

      if (entity && idx !== -1) {
        const acfg = areas[idx];
        acfg.hidden_entities = acfg.hidden_entities || [];
        acfg.entity_order = acfg.entity_order || [];
        if (act === "ent_show")
          acfg.hidden_entities = acfg.hidden_entities.filter((x) => x !== entity);
        if (act === "ent_hide" && !acfg.hidden_entities.includes(entity))
          acfg.hidden_entities.push(entity);
        if (act === "ent_up" || act === "ent_down") {
          // 현재 표시 순서를 기준으로 순서를 고정합니다.
          const model = buildModel(this._hass, normalizeConfig(raw), { ignoreHidden: true });
          const room = model.rooms.find((r) => r.areaId === area);
          const order = (room?.tiles || []).map((t) => t.entityId);
          const i = order.indexOf(entity);
          const j = act === "ent_up" ? i - 1 : i + 1;
          if (i !== -1 && j >= 0 && j < order.length) {
            [order[i], order[j]] = [order[j], order[i]];
            acfg.entity_order = order;
          }
        }
      }
    }, true);
  }

  _render() {
    if (!this._hass || !this._raw) {
      this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style><div class="hint">불러오는 중…</div>`;
      return;
    }
    const cfg = this._cfg();
    const model = buildModel(this._hass, cfg, { ignoreHidden: true, ignoreMerge: true });
    const allAreas = Object.values(this._hass.areas || {})
      .sort((a, b) => (a.name || "").localeCompare(b.name || "", "ko"));
    const selectedIds = cfg.areas.length
      ? cfg.areas.map((a) => a.area_id)
      : model.rooms.map((r) => r.areaId);
    const orderedAreas = [
      ...selectedIds.map((id) => ({
        area_id: id,
        name: cfg.areas.find((a) => a.area_id === id)?.name ||
          this._hass.areas?.[id]?.name || (id === "__unassigned__" ? "방 미지정" : id),
        selected: true,
      })),
      ...allAreas.filter((a) => !selectedIds.includes(a.area_id))
        .map((a) => ({ area_id: a.area_id, name: a.name, selected: false })),
      ...(selectedIds.includes("__unassigned__") ? [] :
        [{ area_id: "__unassigned__", name: "방 미지정", selected: false }]),
    ];
    const typeOptions = (cur) =>
      `<option value="">자동 판별</option>` + Object.entries(TYPE_DEFS)
        .map(([k, d]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${d.label}</option>`).join("");
    const entityIds = Object.keys(this._hass.states || {}).sort();

    const roomBlock = (room) => {
      if (!room.selected) return `
        <div class="row"><span class="grow">${esc(room.name)}</span>
          <button class="mini" data-act="room_add" data-area="${esc(room.area_id)}">표시하기</button></div>`;
      const idx = selectedIds.indexOf(room.area_id);
      const tiles = model.rooms.find((r) => r.areaId === room.area_id)?.tiles || [];
      const acfg = areaConfigOf(cfg, room.area_id);
      const hidden = new Set(acfg.hidden_entities || []);
      const open = this._openRooms.has(room.area_id);
      return `
      <div class="row" data-order-row="a:${esc(room.area_id)}">
        <span class="drag-handle" draggable="true" data-drag-room="${esc(room.area_id)}"
          title="끌어서 순서 바꾸기">☰</span>
        <span class="grow"><b>${esc(room.name)}</b>
          <span class="sub">기기 ${tiles.length}개</span></span>
        <button class="mini" data-act="room_up" data-area="${esc(room.area_id)}">↑</button>
        <button class="mini" data-act="room_down" data-area="${esc(room.area_id)}">↓</button>
        <button class="mini" data-act="room_toggle_open" data-area="${esc(room.area_id)}">${open ? "기기 닫기" : "기기 선택"}</button>
        <button class="mini" data-act="room_remove" data-area="${esc(room.area_id)}">숨기기</button>
      </div>
      ${open ? `<div style="margin:0 0 12px 8px">
        <label class="f">방 이름 바꾸기 (비우면 원래 이름)
          <input type="text" data-text data-area="${esc(room.area_id)}" data-field="room_name"
            value="${esc(acfg.name || "")}" placeholder="${esc(room.name)}"></label>
        ${tiles.length ? tiles.map((t, i) => {
          const ov = overrideOf(cfg, room.area_id, t.entityId);
          const shown = !hidden.has(t.entityId);
          return `<div class="ent" data-ent-row="${esc(t.entityId)}" data-area="${esc(room.area_id)}">
            <div class="ent-head">
              <span class="drag-handle" draggable="true" data-drag-entity="${esc(t.entityId)}"
                data-area="${esc(room.area_id)}" title="끌어서 순서 바꾸기">☰</span>
              <input type="checkbox" ${shown ? "checked" : ""}
                data-act-check data-area="${esc(room.area_id)}" data-entity="${esc(t.entityId)}"
>
              <span class="grow"><b>${esc(t.name)}</b>
                <span class="sub">${esc(t.entityId)} · ${TYPE_DEFS[t.type]?.label || t.type}</span></span>
              <button class="mini" data-act="ent_up" data-area="${esc(room.area_id)}" data-entity="${esc(t.entityId)}" ${i === 0 ? "disabled" : ""}>↑</button>
              <button class="mini" data-act="ent_down" data-area="${esc(room.area_id)}" data-entity="${esc(t.entityId)}" ${i === tiles.length - 1 ? "disabled" : ""}>↓</button>
            </div>
            <div class="ent-opts">
              <label>종류 (이미지)
                <select data-area="${esc(room.area_id)}" data-entity="${esc(t.entityId)}" data-field="type">
                  ${typeOptions(ov.type)}</select></label>
              <label>이름 바꾸기
                <input type="text" data-text data-area="${esc(room.area_id)}" data-entity="${esc(t.entityId)}"
                  data-field="name" value="${esc(ov.name || "")}" placeholder="${esc(t.name)}"></label>
              <label>합칠 대표 기기 (이 기기는 대표 타일 안에 표시)
                <select data-area="${esc(room.area_id)}" data-entity="${esc(t.entityId)}" data-field="merge_into">
                  <option value="" ${!ov.merge_into ? "selected" : ""}>합치지 않음</option>
                  ${tiles.filter((x) => x.entityId !== t.entityId).map((x) =>
                    `<option value="${esc(x.entityId)}" ${ov.merge_into === x.entityId ? "selected" : ""}>${esc(x.name)}</option>`).join("")}
                </select></label>
              <label>위쪽 정보 엔티티 (예: 온도 센서, 또는 {{ states('sensor.x') }} 템플릿)
                <input type="text" data-text list="st-entities" data-area="${esc(room.area_id)}"
                  data-entity="${esc(t.entityId)}" data-field="top_entity"
                  value="${esc(ov.top_entity || "")}" placeholder="자동"></label>
              <label>아래쪽 정보 엔티티 (예: 습도 센서, 또는 {{ states('sensor.x') }} 템플릿)
                <input type="text" data-text list="st-entities" data-area="${esc(room.area_id)}"
                  data-entity="${esc(t.entityId)}" data-field="bottom_entity"
                  value="${esc(ov.bottom_entity || "")}" placeholder="자동"></label>
              <label class="c"><input type="checkbox" data-area="${esc(room.area_id)}"
                data-entity="${esc(t.entityId)}" data-field="wide" ${ov.wide ? "checked" : ""}>
                한 줄 전체 너비로 표시</label>
            </div>
          </div>`;
        }).join("") : `<div class="hint">이 방에 표시할 기기가 없어요. HA에서 기기에 이 방을 지정했는지 확인해 주세요.</div>`}
      </div>` : ""}`;
    };

    const vlist = this._virtualList(this._raw || {});
    this._openVrooms = this._openVrooms || new Set();
    const tileNameOf = (id) => {
      for (const r of model.rooms) {
        const tile = r.tiles.find((x) => x.entityId === id);
        if (tile) return `${r.name} ${tile.name}`;
      }
      return id;
    };
    const vroomBlockList = vlist.map((v, i) => {
      const open = this._openVrooms.has(String(i));
      const selected = new Set(v.entities);
      return `
      <div class="row" data-order-row="v:${esc(v.id)}">
        <span class="drag-handle" draggable="true" data-drag-vroom="v:${esc(v.id)}"
          title="끌어서 순서 바꾸기">☰</span>
        <span class="grow"><b>${esc(v.name || "가상 방")}</b><span class="vroom-icon" title="가상 방"><svg viewBox="0 0 24 24"><path d="M12 2 2 7l10 5 10-5-10-5zM2 12l10 5 10-5v3L12 20 2 15v-3zm0 5l10 5 10-5v3L12 25 2 20v-3z" transform="scale(0.92)"/></svg></span>
          <span class="sub">기기 ${v.entities.length}개</span></span>
        <button class="mini" data-act="vroom_move_up" data-vindex="${i}">↑</button>
        <button class="mini" data-act="vroom_move_down" data-vindex="${i}">↓</button>
        <button class="mini" data-act="vroom_toggle" data-vindex="${i}">${open ? "닫기" : "기기 선택"}</button>
        ${v.name !== "즐겨찾기" ? `<button class="mini" data-act="vroom_remove" data-vindex="${i}">삭제</button>` : ""}
      </div>
      ${open ? `<div style="margin:0 0 12px 8px">
        <label class="f">가상 방 이름
          <input type="text" data-text data-vroom-name="${i}" value="${esc(v.name || "")}"></label>
        ${v.entities.length ? `<div class="hint">선택한 기기 순서</div>
          ${v.entities.map((id, j) => `<div class="row">
            <span class="grow">${esc(tileNameOf(id))}</span>
            <button class="mini" data-act="vroom_up" data-vindex="${i}" data-entity="${esc(id)}" ${j === 0 ? "disabled" : ""}>↑</button>
            <button class="mini" data-act="vroom_down" data-vindex="${i}" data-entity="${esc(id)}" ${j === v.entities.length - 1 ? "disabled" : ""}>↓</button>
          </div>`).join("")}` : ""}
        ${model.rooms.map((r) => r.tiles.length ? `
          <div class="hint" style="margin-top:8px"><b>${esc(r.name)}</b></div>
          ${r.tiles.map((tile) => `<label class="c">
            <input type="checkbox" data-vroom-check data-vindex="${i}"
              data-entity="${esc(tile.entityId)}" ${selected.has(tile.entityId) ? "checked" : ""}>
            ${esc(tile.name)} <span class="sub">${esc(tile.entityId)}</span></label>`).join("")}` : "").join("")}
      </div>` : ""}`;
    });

    this.shadowRoot.innerHTML = `
    <style>${EDITOR_CSS}</style>
    <datalist id="st-entities">${entityIds.map((id) => `<option value="${esc(id)}">`).join("")}</datalist>

    <h3>방 선택과 순서</h3>
    <div class="hint">HA에 설정된 방이 자동으로 나옵니다. ☰ 손잡이를 끌어 순서를 바꾸거나 ↑↓를 쓰고,
      "기기 선택"을 눌러 방마다 표시할 기기를 고를 수 있어요.
      가상 방(즐겨찾기 포함)도 일반 방 사이에 끼워 넣을 수 있어요.</div>
    ${(() => {
      const blocks = new Map();
      orderedAreas.filter((r) => r.selected)
        .forEach((r) => blocks.set(`a:${r.area_id}`, roomBlock(r)));
      vlist.forEach((v, i) => blocks.set(`v:${v.id}`, vroomBlockList[i]));
      const keys = this._orderKeys(this._raw || {});
      const merged = keys.filter((k) => blocks.has(k)).map((k) => blocks.get(k)).join("");
      const unselected = orderedAreas.filter((r) => !r.selected).map(roomBlock).join("");
      return merged + unselected ||
        `<div class="hint">방이 없어요. HA 설정 → 영역 및 구역에서 먼저 방을 만들어 주세요.</div>`;
    })()}
    <button class="mini" data-act="vroom_add">가상 방 추가</button>

    <h3>기본 설정</h3>
    <div class="grid2">
      <label class="f">방 안에서 한 줄에 몇 개
        <select data-key="columns" data-num="1">
          ${[1, 2, 3, 4].map((n) => `<option value="${n}" ${Number(cfg.columns) === n ? "selected" : ""}>${n}개</option>`).join("")}
        </select></label>
      <label class="f">방 그룹 열 수
        <select data-key="room_columns">
          <option value="auto" ${cfg.room_columns === "auto" ? "selected" : ""}>자동 (화면 너비)</option>
          ${[1, 2, 3, 4].map((n) => `<option value="${n}" ${String(cfg.room_columns) === String(n) ? "selected" : ""}>${n}열</option>`).join("")}
        </select></label>
      <label class="f">방 그룹 너비 기준 (자동일 때)
        <select data-key="room_min_width" data-num="1">
          ${[300, 340, 380, 420].map((n) => `<option value="${n}" ${cfg.room_min_width === n ? "selected" : ""}>${n}px</option>`).join("")}
        </select></label>
      <label class="f">타일 정보 최대 줄 수
        <select data-key="max_info_lines" data-num="1">
          ${[0, 1, 2, 3, 4].map((n) => `<option value="${n}" ${Number(cfg.max_info_lines ?? 2) === n ? "selected" : ""}>${n === 0 ? "표시 안 함" : n + "줄"}</option>`).join("")}
        </select></label>
      <label class="f">다크 모드
        <select data-key="dark_mode">
          <option value="auto" ${cfg.dark_mode === "auto" ? "selected" : ""}>자동 (HA 테마)</option>
          <option value="on" ${cfg.dark_mode === "on" ? "selected" : ""}>항상 켜기</option>
          <option value="off" ${cfg.dark_mode === "off" ? "selected" : ""}>항상 끄기</option>
        </select></label>
      <label class="f">이미지 폴더
        <input type="text" data-text data-key="image_base" value="${esc(cfg.image_base)}"></label>
    </div>
    <label class="c"><input type="checkbox" data-key="collapsible" ${cfg.collapsible ? "checked" : ""}> 방 접기/펴기 사용</label>
    <label class="c"><input type="checkbox" data-key="default_collapsed" ${cfg.default_collapsed ? "checked" : ""}> 처음에는 방을 접어 두기</label>
    <label class="c"><input type="checkbox" data-key="show_sensors" ${cfg.show_sensors ? "checked" : ""}> 센서도 표시</label>
    <label class="c"><input type="checkbox" data-key="split_multi_switch" ${cfg.split_multi_switch ? "checked" : ""}> 스위치가 여러 개인 기기(3구 스위치 등)는 각각 타일로 나누기</label>
    <label class="c"><input type="checkbox" data-key="group_sensors" ${cfg.group_sensors ? "checked" : ""}> 이름이 같은 센서들을 기기 타일 하나로 묶기 (에어모니터 등)</label>
    <label class="c"><input type="checkbox" data-key="strip_room_name" ${cfg.strip_room_name ? "checked" : ""}> 타일 이름 앞의 방 이름 떼기 (거실 에어컨 → 에어컨)</label>
    <label class="c"><input type="checkbox" data-key="sort_by_type" ${cfg.sort_by_type ? "checked" : ""}> 종류 순서대로 정렬 (조명 → 에어컨 → … → 센서)</label>
    <label class="c"><input type="checkbox" data-key="climate_controls" ${cfg.climate_controls ? "checked" : ""}> 에어컨·난방 온도/모드 버튼 표시</label>
    <label class="c"><input type="checkbox" data-key="show_all_entities" ${cfg.show_all_entities ? "checked" : ""}> 기기의 모든 엔티티를 각각 표시 (고급)</label>

    `;

    this.shadowRoot.querySelectorAll("[data-vroom-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const i = Number(cb.dataset.vindex);
        const entity = cb.dataset.entity;
        this._emit((raw) => {
          const list = this._virtualList(raw);
          if (!list[i]) return;
          list[i].entities = cb.checked
            ? [...new Set([...list[i].entities, entity])]
            : list[i].entities.filter((x) => x !== entity);
          this._saveVirtual(raw, list);
        }, true);
      });
    });
    // 기기 표시 체크박스는 클릭 처리와 연결합니다.
    this.shadowRoot.querySelectorAll("[data-act-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const { area, entity } = cb.dataset;
        this._emit((raw) => {
          const acfg = this._ensureAreas(raw).find((a) => a.area_id === area);
          if (!acfg) return;
          acfg.hidden_entities = acfg.hidden_entities || [];
          acfg.hidden_entities = cb.checked
            ? acfg.hidden_entities.filter((x) => x !== entity)
            : [...new Set([...acfg.hidden_entities, entity])];
        }, true);
      });
    });
  }
}


/* ------------------------------------------------------------------ */
/* 대시보드 전략                                                        */
/* 설정 → 대시보드 → 대시보드 추가 화면의 Community dashboards 목록에  */
/* 나타나고, 고르면 방·기기가 자동으로 채워진 대시보드가 만들어집니다. */
/* ------------------------------------------------------------------ */
function makeDashboardConfig(config = {}) {
  const { type, card, view_title, ...rest } = config || {};
  const cardConfig = { ...(card || {}), ...rest };
  delete cardConfig.title;
  return {
    title: "SmartThings 대시보드",
    views: [{
      title: view_title || "홈",
      path: "home",
      icon: "mdi:home",
      type: "panel",
      cards: [{ type: "custom:smartthings-dashboard-card", ...cardConfig }],
    }],
  };
}

class SmartThingsDashboardStrategy extends HTMLElement {
  static async generate(config, hass) {
    return makeDashboardConfig(config);
  }
  static getCreateSuggestions(hass) {
    return { title: "SmartThings 대시보드", icon: "mdi:home" };
  }
  static getConfigElement() {
    return document.createElement("smartthings-dashboard-card-editor");
  }
}

/* ------------------------------------------------------------------ */
/* 등록                                                                 */
/* ------------------------------------------------------------------ */
if (typeof customElements !== "undefined") {
  if (!customElements.get("smartthings-dashboard-card"))
    customElements.define("smartthings-dashboard-card", SmartThingsDashboardCard);
  if (!customElements.get("smartthings-dashboard-card-editor"))
    customElements.define("smartthings-dashboard-card-editor", SmartThingsDashboardCardEditor);
  if (!customElements.get("ll-strategy-dashboard-smartthings"))
    customElements.define("ll-strategy-dashboard-smartthings", SmartThingsDashboardStrategy);
}
if (typeof window !== "undefined") {
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "smartthings-dashboard-card")) {
    window.customCards.push({
      type: "smartthings-dashboard-card",
      name: "SmartThings Dashboard Card",
      description: "HA의 방과 기기를 SmartThings 앱처럼 종류별 타일로 보여줍니다. 방·기기 선택과 순서 변경을 편집 화면에서 할 수 있어요.",
      preview: true,
    });
  }
  window.customStrategies = window.customStrategies || [];
  if (!window.customStrategies.some((s) => s.type === "smartthings" && s.strategyType === "dashboard")) {
    window.customStrategies.push({
      type: "smartthings",
      strategyType: "dashboard",
      name: "SmartThings 대시보드",
      description: "방과 기기를 SmartThings 앱처럼 종류별 타일로 보여주는 대시보드를 자동으로 만듭니다.",
    });
  }
  console.info(`%c SMARTTHINGS-DASHBOARD-CARD %c v${CARD_VERSION} `,
    "color:#fff;background:#038fc7;font-weight:700", "color:#038fc7;background:#fff");
}

/* 테스트용 내보내기 (브라우저에서는 사용하지 않음) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { TYPE_DEFS, inferType, normalizeConfig, buildModel, tileHTML, isDark, stateText, makeDashboardConfig, roomColumnCount, distributeRooms, moveItem, deviceDetailHTML };
}
