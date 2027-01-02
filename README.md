# SmartThings Dashboard Card

Home Assistant의 방(영역)과 기기를 **SmartThings 앱과 비슷한 타일**로 보여주는
대시보드 카드입니다. (삼성전자와 무관한 비공식 카드입니다.)

YAML을 길게 복사할 필요 없이, **카드 편집 화면에서 마우스로** 설정합니다.

- HA에 설정된 **방이 자동으로** 나옵니다. 표시할 방을 고르고 ↑↓로 순서를 바꿀 수 있어요.
- 방마다 **표시할 기기를 선택**하고, 순서·종류(이미지)·이름을 바꿀 수 있어요.
- 기기 종류를 자동으로 판별합니다. 조명, 에어컨, 난방, TV, 공기청정기, 가습기,
  선풍기·환풍기, 로봇청소기, 블라인드, 도어락, 냉장고·세탁기 같은 가전,
  동작·문열림·누수 센서, 온도·습도·공기질 센서 등.
- 에어모니터처럼 센서가 많은 기기는 이름 앞부분이 같은 센서들을
  기기 타일 하나로 묶어 값들을 줄로 보여줍니다. 편집기에서 기기마다
  "합칠 대표 기기"를 골라 수동으로 묶을 수도 있어요. 묶인 기기 타일을
  누르면 센서들을 모아 보여주는 기기 화면이 열리고, HA 기기 화면으로
  바로 가는 버튼도 있습니다.
- 재실(BLE 등)도 지원합니다. `device_tracker.xxx` 타일에 같은 이름의
  `sensor.xxx` 상태(방 이름 등)와 거리(m)가 자동으로 붙습니다.
- 한 기기에 온도·습도·전력 센서가 함께 있으면 타일 위쪽에 자동으로 붙여 보여줍니다.
- 타일 오른쪽 버튼으로 켜기/끄기, 재생/일시정지 등을 하고,
  타일을 누르면 HA 기본 상세 화면이 열립니다. TV처럼 켜기/끄기를
  지원하는 media_player는 재생 버튼 대신 전원 버튼이 나옵니다.
- 3구 스위치처럼 한 기기에 스위치·조명이 여러 개면 각각 타일로
  나눠 보여줍니다. (편집 화면에서 끌 수 있어요.)
- 에어컨·난방은 기본이 짧은 타일이고, 기기 설정에서
  "한 줄 전체 너비로 표시"를 켜면 온도 +/-, 운전 모드, 풍량 버튼이
  들어 있는 한 줄 컨트롤형이 됩니다. 타일 정보는 미세먼지 같은
  센서값보다 현재온도·설정온도가 먼저 표시됩니다.
- 에어컨 아이콘은 방으로 구분합니다. 거실은 스탠드형, 안방·침실 등
  방은 벽걸이형으로 표시되고, 다르면 편집 화면에서 종류를 직접
  바꿀 수 있습니다.
- 가상 방을 추가해 여러 방의 기기를 모아 볼 수 있습니다. 즐겨찾기도
  가상 방의 하나이며, 편집 화면에서 기기를 골라 넣습니다. 기기 설정
  (이름·종류·한 줄 표시·1·2단 정보)은 원래 방 값을 그대로 씁니다.
  가상 방은 일반 방 사이에 끼워 넣을 수 있습니다. 편집 화면의 방
  목록에서 ☰ 손잡이를 끌거나 ↑↓로 순서를 바꾸세요. 가상 방은 이름
  옆 보라색 아이콘으로 구분됩니다. (실제 대시보드 화면에는 아이콘이
  표시되지 않습니다.)
- 조명은 이름으로도 알아봅니다. `light` 기기는 이름과 상관없이
  조명이고, `switch` 기기는 이름이 "불"이나 "등"으로 끝나거나
  (예: 거실불, 취침등, 무드등) 이름에 램프·샹들리에·전구·다운라이트가
  들어가면 조명으로 인식합니다.
- 기기별 "위쪽/아래쪽 정보"에는 엔티티뿐 아니라 HA 템플릿
  `{{ ... }}`도 쓸 수 있습니다. 예:
  `{{ state_attr('sensor.ble_kjy', 'distance') | round(1) }} m`
  (단위는 템플릿 뒤에 직접 적어 주세요.)
- 조명 밝기, 스피커 볼륨, 블라인드 열기/닫기, 로봇청소기 복귀도 타일에서 됩니다.
- 방 이름 옆 아이콘으로 방을 접고 펼 수 있고, 접어둔 상태는 브라우저에
  기억됩니다. 다른 화면을 보고 돌아와도, 새로고침해도 그대로입니다.
  맨 위 방 옆 아이콘으로 전체 접기/펴기도 됩니다. (기기마다 따로 기억)
- 다크 모드는 맨 위 방 옆 아이콘을 누를 때마다 자동(HA 테마) → 켜기 →
  끄기 순으로 바뀌고, 기기마다 따로 기억됩니다. 폰은 다크, PC는 라이트처럼
  쓸 수 있습니다. 편집 화면의 다크 모드 설정은 기본값입니다.

## 설치

### 방법 1. HACS (권장)

1. HACS → 우측 상단 ⋮ → **사용자 지정 저장소**
2. 이 저장소 주소를 넣고 종류는 **Dashboard**로 선택
3. "SmartThings Dashboard Card"를 다운로드
4. 브라우저 새로고침 (Ctrl+F5)

### 방법 2. 수동 설치

1. `dist/smartthings-dashboard-card.js` 파일을 HA의
   `config/www/community/st_dashboard/` 폴더에 복사
2. 설정 → 대시보드 → 우측 상단 ⋮ → **리소스** → 추가
   - URL: `/local/community/st_dashboard/smartthings-dashboard-card.js`
   - 종류: JavaScript 모듈
3. 브라우저 새로고침 (Ctrl+F5)

## 이미지 넣기

기본 상태에서는 HA 기본 아이콘(mdi)으로 표시됩니다. 스마트싱스 앱의
아이콘 파일은 저작권 때문에 이 카드에 포함되어 있지 않습니다.

전원 버튼·에어컨 모드·방 아이콘은 `icons/st_icon.zip`에 포함되어
있습니다. 압축을 풀어 `config/www/icon/` 폴더에 넣어 주세요.
이미지 폴더 기본값이 `/local/icon`이라 따로 설정할 필요가 없습니다.

기기 이미지는 네이버 카페의 공유 글에서 받을 수 있습니다.

- 아이콘 공유 글: https://cafe.naver.com/stsmarthome/37026

- 파일 이름은 `image-file-list.txt`와 같아야 합니다.
- 이미지가 없는 기기는 자동으로 기본 아이콘(mdi)으로 표시됩니다.

## 사용법

1. 먼저 HA **설정 → 영역 및 구역**에서 기기마다 방을 지정해 주세요.
   (기기 화면에서 영역을 고르면 됩니다. 이 카드가 그 방 구성을 그대로 읽습니다.)
2. **설정 → 대시보드 → 대시보드 추가** → Community dashboards 목록에서
   **"SmartThings 대시보드"**를 고르면 방·기기가 자동으로 채워진
   대시보드가 만들어집니다. (HA 2026.5 이상)
3. 기존 대시보드에 넣고 싶으면 대시보드 편집 → **카드 추가** →
   "SmartThings Dashboard Card"를 선택하세요.
4. 편집 화면에서 방을 고르고 순서를 바꾸고, "기기 선택"을 눌러
   방마다 보여줄 기기를 체크하세요.

방이 지정되지 않은 기기도 보고 싶으면 편집 화면의 방 목록에서
"방 미지정"을 표시하기로 켜세요.

## YAML로 직접 설정하기 (선택)

편집 화면으로 설정한 내용은 아래처럼 YAML로 저장됩니다. 직접 써도 됩니다.

```yaml
type: custom:smartthings-dashboard-card
columns: 2            # 방 안에서 한 줄에 타일 몇 개
room_columns: auto    # 방 그룹 열 수 (auto면 화면 너비에 따라 1~4열)
dark_mode: auto       # auto | on | off
image_base: /local/icon
virtual_rooms:        # 가상 방 (즐겨찾기도 가상 방의 하나)
  - name: 즐겨찾기
    entities:
      - light.livingroom
  - name: 난방
    entities:
      - climate.livingroom_heat
areas:                # 위에서부터 이 순서로 표시
  - area_id: living_room
    hidden_entities:  # 이 방에서 숨길 기기
      - switch.something
    entity_order:     # 기기 순서 (적은 것부터, 나머지는 종류순)
      - climate.livingroom_aircon
      - light.livingroom
    overrides:        # 기기별 수정
      switch.purifier:
        name: 공기청정기
        type: air_purifier      # 종류 강제 지정
        top_entity: sensor.pm25 # 타일 위쪽에 보여줄 센서 ({{ ... }} 템플릿도 가능)
        bottom_entity: sensor.humidity # 아래쪽도 템플릿 가능
        wide: false             # 한 줄 전체 너비
  - area_id: bedroom
    name: 안방        # 방 이름 바꾸기
```

`areas`를 아예 적지 않으면 HA의 모든 방이 이름순으로 표시됩니다.
특정 기기만 보여주고 싶으면 방 아래에 `entities:` 목록을 적으면 됩니다.

### 전체 옵션

| 옵션 | 기본값 | 설명 |
|---|---|---|
| `columns` | `2` | 방 안에서 한 줄 타일 수 (1~4) |
| `room_columns` | `auto` | 방 그룹 열 수. `auto`면 화면 너비에 따라 1~4열 |
| `room_min_width` | `340` | 자동일 때 방 그룹 최소 너비(px) |
| `dark_mode` | `auto` | `auto` / `on` / `off` |
| `image_base` | `/local/icon` | 이미지 폴더 주소. 비우면 기본 아이콘만 사용 |
| `show_room_header` | `true` | 방 이름 표시 |
| `collapsible` | `true` | 방 접기/펴기 |
| `default_collapsed` | `false` | 처음에 접어 두기 |
| `show_sensors` | `true` | 센서 표시 |
| `max_info_lines` | `2` | 타일 정보 최대 줄 수 (0~4) |
| `show_all_entities` | `false` | 기기의 모든 엔티티를 각각 표시 (고급) |
| `sort_by_type` | `true` | 종류 순서대로 정렬 |
| `split_multi_switch` | `true` | 스위치·조명이 여러 개인 기기(3구 스위치 등)를 각각 타일로 나누기 |
| `climate_controls` | `true` | 온도/모드/풍량 버튼 |
| `virtual_rooms` | `[]` | 가상 방 목록 `[{name, entities}]` (기존 `favorites`도 즐겨찾기 가상 방으로 읽음) |
| `room_order` | `[]` | 실제 방과 가상 방을 섞은 표시 순서 (편집 화면에서 자동 저장) |
| `areas` | 모든 방 | 방 선택·순서·기기 설정 |
| `hidden_entities` | `[]` | 전체에서 숨길 엔티티 |
| `include_domains` | 기본 목록 | 표시할 도메인 직접 지정 |
| `overrides` | `{}` | 기기별 이름/종류/이미지/정보 센서 |

기기 종류(`type`) 값: `light`, `switch`, `plug`, `aircon`, `stand_aircon`,
`wall_aircon`, `system_aircon`, `heater`, `fan`, `ventilator`, `air_purifier`,
`humidifier`, `dehumidifier`, `tv`, `settop`, `soundbar`, `galaxy_home`,
`google_home`, `speaker`, `computer`, `refrigerator`, `kimchi`, `wine`,
`washer`, `dryer`, `dresser`, `dishwasher`, `oven`, `microwave`, `hood`,
`water_purifier`, `vacuum`, `blind`, `lock`, `gas_valve`, `valve`,
`sprinkler`, `elevator`, `garage`, `door`, `motion`, `contact`, `presence`,
`leak`, `bell`, `temperature`, `humidity`, `air_sensor`, `co2`,
`illuminance`, `energy`, `camera`, `weather`, `sensor`, `generic`

## 자주 묻는 것

**카드 추가 목록이나 대시보드 추가 목록에 안 보여요.**
리소스가 아직 안 불러와진 상태입니다. 설정 → 대시보드 → ⋮ → 리소스에
`/local/community/st_dashboard/smartthings-dashboard-card.js`(JavaScript 모듈)가 등록돼 있는지,
파일이 `config/www/community/st_dashboard/`에 있는지 확인하고 페이지를 새로고침(Ctrl+F5)한 뒤
목록을 다시 열어 주세요. 파일을 교체한 뒤에는 리소스 주소 끝에
`?v=2`처럼 버전을 붙이면 캐시를 피할 수 있습니다.

**방이나 기기가 안 보여요.**
HA에서 기기에 방(영역)이 지정되어 있어야 합니다. 설정 → 기기 및 서비스 →
기기를 눌러 영역을 지정해 주세요. 방을 지정하기 싫으면 편집 화면의
방 목록에서 "방 미지정"을 표시하기로 켜세요.

**기기 종류(이미지)가 잘못 나왔어요.**
이름으로 추정하기 때문에 가끔 틀릴 수 있습니다. 편집 화면 → 방 → 기기 선택에서
종류를 직접 골라 주세요.

**센서가 너무 많아요.**
기본으로는 기기마다 대표 타일 하나만 만들고 나머지 센서는 타일 안에 붙입니다.
그래도 많으면 편집 화면에서 센서 타일 체크를 해제하거나 "센서도 표시"를 끄세요.

**이미지가 안 나와요.**
이미지 파일이 `config/www/icon/` 아래에 목록과 같은 이름으로 있는지 확인하세요.
안 넣어도 기본 아이콘으로 표시됩니다.
