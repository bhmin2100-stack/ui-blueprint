import {extraParts,effects,isEffect,questions,situations} from './effects.js'
import {notes} from './field-notes.js'
import {newIds,newGroup} from './updates.js'
// Each line describes an original sample. D = desktop, W = web, A = analysis.
const source=`
#버튼과 선택
button|버튼|Button|눌러서 한 번 실행해요.|단추 클릭 저장 확인 실행|DWA|144 48
switch|토글 스위치|Toggle Switch|한 번 눌러 기능을 켜고 꺼요.|켜고 끄기 켜기 끄기 껐다 켰다 켰다 끄는 온오프 on off 스위치 토글 전원|DWA|184 48
check|체크박스|Checkbox|여러 항목을 함께 선택해요.|체크 상자 네모 중복 다중 선택|DWA|200 48
radio|라디오 버튼|Radio Button|여러 선택지 중 하나만 골라요.|동그라미 단일 선택 원형 옵션|DWA|224 48
slider|슬라이더|Slider|손잡이를 밀어 값을 바꿔요.|볼륨 밝기 조절 막대 드래그 범위|DWA|272 56
segments|분할 선택|Segmented Control|나란히 놓인 보기 중 하나를 골라요.|버튼 그룹 토글 전환 모드|WA|288 56
icon|아이콘 버튼|Icon Button|그림만 있는 작은 버튼을 눌러요.|아이콘 그림 도구 즐겨찾기 별|DWA|48 48
split|분할 버튼|Split Button|기본 실행 옆 화살표로 다른 명령을 골라요.|저장 다른 이름 드롭다운 화살표|DW|208 48
checks|전체 선택|Tri-state Checkbox|일부만 선택한 상태도 표시해요.|중간 상태 반만 체크 전체 해제|DW|232 128
rating|별점|Rating|별 개수로 평가를 입력해요.|평점 점수 즐겨찾기|W|192 48
#글자와 값 입력
input|한 줄 입력란|Text Field|짧은 이름이나 값을 입력해요.|텍스트 박스 글자 입력창 textbox|DWA|288 48
shortcutEditor|단축키 지정기|Keyboard Shortcut Editor|원하는 키 조합을 눌러 명령에 연결하고 다른 명령과 겹치는지 확인해요.|키보드 단축키 설정 키 바꾸기 직접 지정 중복 충돌 키 조합 변경 핫키 단축키 만들기 hotkey keybinding|D|384 200
find|검색창|Search Box|돋보기 옆에 찾을 단어를 입력해요.|찾기 필터 검색 바 돋보기|DWA|336 48
number|숫자 증감기|Spin Box|위아래 버튼으로 숫자를 조절해요.|숫자 입력 스핀 박스 스테퍼 플러스 마이너스 수량|DA|176 48
select|드롭다운|Select|펼쳐진 목록에서 하나를 골라요.|셀렉트 아래 화살표 콤보박스 선택 상자|DWA|240 48
combo|직접 입력 목록|Combobox|목록에서 고르거나 직접 입력해요.|콤보 박스 자동완성 검색 선택|DW|272 48
multi|여러 값 입력|Multi-select|고른 값을 꼬리표로 모아 보여 줘요.|여러 개 태그 칩 다중 선택 추가 삭제|W|360 56
memo|여러 줄 입력란|Text Area|긴 설명과 메모를 여러 줄로 적어요.|멀티라인 메모장 줄바꿈 텍스트 박스|DW|368 144
password|비밀번호 입력|Password Field|입력한 글자를 가려서 보여 줘요.|암호 마스킹 점 로그인 눈 가리기|W|288 48
color|색상 선택기|Color Picker|색을 고르거나 색상 코드를 확인해요.|팔레트 컬러 피커 색깔 RGB HEX|DA|208 48
upload|파일 놓기 영역|Drop Zone|파일을 끌어다 놓는 자리를 표시해요.|업로드 첨부 드래그 드롭 불러오기|DWA|384 168
#메뉴와 탐색
semanticZoom|월별 묶음 이동|Semantic Zoom|월별로 모아 보고 원하는 달을 눌러 그 달의 파일로 바로 이동해요.|폴더 한눈에 전체 보기 월별 점프 그룹 목록 빠른 이동 시맨틱 줌 날짜별 모아 보기|DA|448 232
menubar|상단 메뉴 바|Menu Bar|파일·편집 같은 명령을 묶어 둬요.|윈도우 위쪽 메뉴 모음 풀다운|D|656 48
toolbar|도구 모음|Toolbar|자주 쓰는 명령을 아이콘으로 모아요.|툴바 도구 상자 단축 버튼 상단|DA|456 56
keyTips|키 안내 배지|KeyTips|Alt를 누르면 메뉴 위에 실행 키가 떠요.|단축키 키보드 알트 글자 힌트 리본 키팁 마우스 없이 메뉴|D|352 144
sidebar|왼쪽 메뉴|Sidebar|옆에서 주요 화면으로 이동해요.|사이드바 좌측 메뉴 네비게이션 내비게이션|DW|224 384
tree|트리 탐색기|Tree View|폴더와 하위 항목을 펼치고 접어요.|탐색기 계층 트리뷰 폴더 왼쪽 메뉴 가지|DA|248 336
tabs|탭|Tabs|같은 자리에서 여러 화면을 전환해요.|상단 탭 페이지 전환 탭바|DWA|392 56
crumb|경로 표시줄|Breadcrumb|상위 폴더부터 현재 위치까지 보여 줘요.|빵 부스러기 경로 위치 주소 브레드크럼|DW|384 48
pages|페이지 이동|Pagination|긴 목록에서 앞뒤 페이지로 이동해요.|페이지네이션 번호 다음 이전 페이징|W|288 48
steps|단계 표시기|Stepper|절차 중 현재 단계를 표시해요.|단계별 진행 마법사 순서 스텝|W|400 72
context|우클릭 메뉴|Context Menu|선택한 대상에 맞는 명령을 보여 줘요.|오른쪽 클릭 마우스 팝업 컨텍스트|DA|232 184
jumpList|점프 목록|Jump List|작업 표시줄에서 앱을 우클릭해 최근 파일을 열거나 자주 쓰는 파일을 고정해요.|아이콘 오른쪽 클릭 최근 문서 고정 핀 작업표시줄 바로 가기 다시 열기 시작 메뉴 즐겨찾기 점프 리스트|D|336 192
command|명령 검색창|Command Palette|이름으로 명령을 찾아 실행해요.|명령어 단축키 검색 팔레트 ctrl k|DW|416 200
#창과 패널
window|창 제목 표시줄|Title Bar|창 이름과 최소화·최대화·닫기를 둬요.|윈도우 창 맨 위 닫기 X 타이틀바|D|800 48
snapLayouts|창 배치 선택기|Snap Layouts|분할 그림에서 칸을 골라 현재 창을 그 위치와 크기에 맞춰요.|윈도우 최대화 버튼 두 창 나란히 화면 반으로 나누기 바둑판 정렬 창 붙이기 좌우 분할 스냅 레이아웃|D|360 192
tearOff|탭 분리와 합치기|Tab Tear-Out|탭을 밖으로 끌어 별도 창에서 보고 다시 원래 창으로 옮겨요.|탭 떼기 탭 빼기 새 창으로 열기 분리하기 두 창 나란히 비교 탭 떼어내기 다시 붙이기 합치기 드래그 윈도우 detachable tab|D|456 240
status|하단 상태 표시줄|Status Bar|화면 아래에 상태와 좌표를 표시해요.|밑줄 상태바 하단 정보 확대 배율|DA|672 40
splitter|분할 패널|Split Pane|경계를 끌어 두 영역의 크기를 조절해요.|화면 나누기 좌우 구분 스플리터 분할선|DWA|560 280
dock|도킹 패널|Dock Panel|도구 창을 화면 가장자리에 붙여요.|도킹 창 고정 분리 핀 창 패널|D|304 312
property|속성창|Property Grid|선택한 대상의 설정값을 표로 편집해요.|오른쪽 속성 패널 인스펙터 설정 창 속성표|DA|288 336
group|그룹 상자|Group Box|관련 설정을 테두리와 제목으로 묶어요.|그룹박스 묶음 옵션 박스 프레임|D|320 184
accordion|접이식 목록|Accordion|제목을 눌러 세부 내용을 펼쳐요.|아코디언 펼치기 접기 더보기|DW|368 200
drawer|옆에서 여는 패널|Drawer|화면을 유지하며 옆에 상세 창을 열어요.|서랍 오른쪽 슬라이드 메뉴 사이드 패널|W|344 432
ribbon|리본 메뉴|Ribbon|탭 아래에 관련 도구를 묶어 놓아요.|엑셀 오피스 위쪽 메뉴 도구 그룹|D|784 112
scroll|스크롤 막대|Scrollbar|가려진 내용을 위아래로 살펴봐요.|스크롤바 세로 이동 손잡이|DWA|40 296
#표와 목록
columnMapping|CSV 열 연결|Column Mapping|가져올 파일의 각 열을 어디에 넣을지 예시 값을 보며 맞춰요.|엑셀 열 맞추기 필드 매핑 매칭 불러오기 업로드 헤더 가져오기 중복 누락 컬럼 대응|DW|448 232
grid|데이터 표|Data Grid|행과 열로 데이터를 정렬하고 선택해요.|그리드 표 엑셀 정렬 테이블 리스트 조회|DWA|648 328
rangeStats|선택한 셀 통계|Cell Range Statistics|표에서 숫자를 쓸어 선택하면 유효한 값의 개수와 평균, 최솟값, 최댓값을 바로 보여 줘요.|엑셀 셀 드래그 선택 영역 평균 구하기 빠른 계산 범위 요약 상태줄 최소 최대 개수 표 THK 두께 계측 빈칸 빼고 집계|DWA|480 248
pinColumn|표 열 고정|Column Pinning|표를 옆으로 밀어도 기준 열을 왼쪽이나 오른쪽에 남겨 둬요.|엑셀 틀 고정 첫 열 고정 가로 스크롤 옆으로 넘겨도 이름 보이게 붙이기 열 잠금 고정 열 sticky frozen column|DWA|496 256
transfer|두 목록 간 이동|Transfer List|왼쪽에서 필요한 항목을 골라 오른쪽에 모아요.|좌우 화살표 목록 옮기기 열 선택 양쪽 리스트 추가 빼기 선택 해제|DW|496 256
pivot|피벗 테이블|Pivot Table|행과 열의 교차 기준으로 집계해요.|교차표 합계 요약표 피봇 집계|WA|504 248
treegrid|계층형 표|Tree Grid|표의 행을 펼쳐 하위 항목을 봐요.|트리 그리드 계층표 부모 자식 접기|D|552 272
list|목록 상자|List Box|나열된 항목 중 원하는 행을 선택해요.|리스트박스 목록 선택 리스트뷰|DWA|280 224
card|정보 카드|Card|한 대상의 이름과 요약을 묶어요.|카드 타일 설명 미리보기|W|320 176
kanban|칸반 보드|Kanban Board|작업 카드를 진행 단계별로 분류해요.|업무 보드 할일 진행 완료 컬럼|W|656 344
timeline|이력 타임라인|Timeline|시간 순으로 사건과 변경 기록을 봐요.|로그 히스토리 세로 연혁 변경 내역|DW|368 264
metricBox|핵심 수치|KPI Tile|중요한 숫자와 변화를 바로 보여 줘요.|KPI 지표 대시보드 통계 카드 건수|WA|256 152
badge|상태 배지|Badge|상태를 짧은 글자와 색으로 구분해요.|뱃지 배찌 라벨 태그 상태 표시 칩|DW|112 40
progress|진행 막대|Progress Bar|전체 작업 중 완료한 비율을 표시해요.|프로그레스바 퍼센트 로딩 진행률|DWA|360 48
#알림과 상태
dialog|확인 대화상자|Modal Dialog|계속하기 전에 확인이나 취소를 받아요.|팝업 창 모달 다이얼로그 승인 취소|DWA|424 224
banner|알림 띠|Alert Banner|계속 보여야 하는 안내를 화면에 붙여요.|주의 경고 안내 메시지 배너|W|480 80
toast|잠깐 뜨는 알림|Toast|작업 결과를 짧게 알리고 사라져요.|토스트 하단 팝업 저장 완료 스낵바|DW|336 72
tip|마우스 도움말|Tooltip|아이콘에 마우스를 올리면 설명을 보여 줘요.|툴팁 호버 말풍선 힌트 커서 오버|DWA|184 64
popover|클릭 도움창|Popover|누른 곳 가까이에 작은 설정창을 열어요.|팝오버 말풍선 설명 옵션 클릭|W|288 168
spinner|로딩 표시|Spinner|남은 시간을 모를 때 처리 중임을 알려요.|회전 대기 동그라미 빙글 로더|DWA|144 64
skeleton|기본 스켈레톤|Skeleton Screen|내용이 들어올 자리를 먼저 보여 줘요.|뼈대 회색 줄 네모 스켈레톤 불러오기 로딩 자리 표시 틀이 표시 윤곽|DWA|360 128
empty|빈 화면 안내|Empty State|목록이 비었을 때 다음 행동을 알려요.|결과 없음 데이터 없음 검색 결과|W|336 200
error|입력 오류|Validation Message|틀린 값 바로 아래에 수정법을 알려요.|경고 빨간 글자 유효성 검사 에러|DW|304 96
errorSummary|오류 요약|Error Summary|양식 위에 잘못 입력한 항목을 모아 보여 주고 누르면 해당 칸으로 이동해요.|폼 오류 목록 어디가 틀렸는지 빈칸 빠진 항목 한번에 모아 보기 누락 필수 입력 검증 에러 바로 가기|DW|464 216
log|실행 로그|Log Console|시간순으로 프로그램의 동작을 기록해요.|콘솔 터미널 하단 메시지 디버그 작업 내역|DA|592 208
#날짜와 업무
calendar|달력|Calendar|한 달의 날짜를 격자로 골라요.|캘린더 날짜 일자 달력|DW|312 312
date|날짜 선택기|Date Picker|입력란에서 날짜 하나를 선택해요.|일자 달력 데이트피커 날짜 입력|DW|224 48
dateRange|기간 선택기|Date Range Picker|시작일과 종료일을 함께 정해요.|날짜 범위 기간 달력 언제부터 언제까지|WA|368 48
time|시간 선택기|Time Picker|시와 분을 입력하거나 골라요.|시계 타임 피커 시간 선택|DW|168 48
gantt|간트 차트|Gantt Chart|작업별 시작과 종료를 막대로 봐요.|일정표 기간 공정 스케줄 프로젝트|DW|648 264
schedule|주간 일정표|Scheduler|요일과 시간대별 일정을 배치해요.|스케줄러 시간표 예약 주간 달력|W|640 320
filters|필터 모음|Filter Bar|여러 조건을 조합해 결과를 좁혀요.|필터바 검색 조건 조회 초기화 검색바|DW|704 64
savedFilters|조회 조건 즐겨찾기|Saved Filter Sets|자주 쓰는 검색 조건에 이름을 붙여 뒀다가 한 번에 다시 불러와요.|필터 저장 검색 조건 기억 조회 조건 저장 다시 쓰기 내 목록 즐겨찾기 자주 쓰는 검색 프리셋 북마크 불러오기|DWA|432 224
ruleBuilder|검색 조건 만들기|Filter Builder|조건을 한 줄씩 추가하고 모두 맞아야 할지 하나만 맞아도 될지 정해요.|고급 검색 필터 빌더 조건 추가 조합 그리고 또는 AND OR 맞춤 여러 조건 동시에 하나라도 일치|DWA|448 240
chips|적용된 조건|Filter Chips|선택된 조건을 보고 하나씩 해제해요.|태그 지우기 필터 칩 삭제 조건|W|352 48
path|파일 경로 선택|File Picker|찾아보기로 파일의 위치를 지정해요.|폴더 열기 불러오기 파일 선택 경로|DA|456 48
renamePreview|파일명 일괄 변경 미리보기|Bulk Rename Preview|여러 파일 이름에서 같은 글자를 한 번에 바꾼 결과를 적용 전에 비교해요.|파일명 한번에 바꾸기 파일 이름 여러 개 동시에 변경 찾기 바꾸기 일괄 치환 전후 비교 중복 이름 윈도우 PowerRename|D|448 232
code|코드 편집기|Code Editor|줄 번호와 함께 코드를 편집해요.|에디터 소스 텍스트 편집 코드창|DWA|512 288
#기본 차트
bars|막대 차트|Bar Chart|항목마다 값의 크기를 비교해요.|그래프 세로 막대 바 차트 컬럼|WA|432 280
lineplot|꺾은선 차트|Line Chart|시간에 따라 값이 변하는 흐름을 봐요.|그래프 선 라인 추세 추이 시계열|WA|480 280
donut|도넛 차트|Doughnut Chart|전체 중 각 항목의 비중을 봐요.|원형 그래프 비율 링 도넛 파이|WA|336 288
areaPlot|영역 차트|Area Chart|선 아래를 채워 변화의 규모를 봐요.|면적 그래프 영역 추이|WA|464 272
stack|누적 막대|Stacked Bar Chart|총량과 세부 구성의 변화를 함께 봐요.|누적 그래프 막대 스택|WA|480 264
pie|원형 차트|Pie Chart|항목별 비율을 원의 조각으로 봐요.|파이 그래프 점유율 원그래프|WA|320 280
gauge|게이지|Gauge|범위 안에서 현재 값의 위치를 봐요.|계기판 속도계 반원 진행률|DA|312 200
spark|작은 추세선|Sparkline|한 줄의 작은 그래프로 추세를 봐요.|미니 차트 그래프 스파크라인|WA|224 80
radar|방사형 차트|Radar Chart|여러 특성을 중심에서 뻗는 축으로 봐요.|레이더 그래프 거미줄 다각형|WA|344 296
funnelPlot|깔때기 차트|Funnel Chart|단계가 지날 때마다 남는 수를 봐요.|퍼널 그래프 단계 전환|W|352 264
#데이터 분석
scatter|산점도|Scatter Plot|두 측정값의 관계를 점으로 봐요.|점 그래프 분포 상관관계 산포도|A|464 296
lasso|산점도 올가미 선택|Lasso Selection|점 그래프에서 원하는 점들을 손으로 둘러 그 안에 든 측정 기록만 골라요.|자유 선택 마우스로 동그라미 그려 점 묶기 드래그 감싸기 여러 점 선택 이상치 산포도 웨이퍼 WF LOT FDC THK 라쏘|DWA|496 256
hist|히스토그램|Histogram|구간마다 측정값이 몇 개인지 봐요.|분포 빈도 그래프 도수 막대|A|464 288
heat|열지도|Heatmap|값의 크기를 칸마다 색의 진하기로 봐요.|히트맵 색상 행렬 밀도 분포|A|456 296
boxplot|상자 수염 그림|Box Plot|중앙값과 퍼진 정도를 비교해요.|박스플롯 이상치 사분위수 분포|A|440 288
wave|파형 보기|Waveform|연속 신호의 진폭과 주기를 봐요.|오실로스코프 신호 그래프 파동|DA|520 240
bubble|거품 차트|Bubble Chart|점의 크기로 세 번째 값을 나타내요.|버블 그래프 산점도 크기|A|432 280
band|관리도|Control Chart|측정값이 관리 한계를 벗어났는지 봐요.|상한 하한 기준선 SPC 공정 품질|A|520 280
pareto|파레토 차트|Pareto Chart|항목을 큰 순서로 세우고 상위 몇 개가 전체의 몇 퍼센트를 차지하는지 봐요.|불량 유형 순위 많은 순 설비 정지 시간 손실 발생 건수 누적 비율 누적선 막대 꺾은선 복합 그래프 원인별 우선순위 80 20 법칙 품질|DWA|512 264
colorbar|색상 눈금|Color Scale|색과 실제 값의 대응 관계를 보여 줘요.|컬러바 범례 그라데이션 스케일|A|320 72
legend|범례|Legend|선이나 점의 색이 뜻하는 항목을 알려요.|라벨 그래프 설명 구분|WA|320 48
range|구간 조절기|Range Slider|손잡이 두 개로 볼 범위를 좁혀요.|양쪽 슬라이더 최소 최대 범위 선택 줌|A|360 64
brush|차트 구간 선택|Chart Brush|그래프 위를 쓸어 관심 구간을 표시해요.|영역 드래그 차트 범위 기간 선택 브러시 브러싱 확대 추세|AW|440 224
#이미지와 측정
viewer|이미지 뷰어|Image Viewer|원본 이미지를 작업 영역에 표시해요.|사진 보기 작업 화면 그림 캔버스|DA|608 400
zProjection|이미지 Z축 투영|Z Projection|여러 깊이에서 찍은 사진의 같은 위치끼리 밝기를 비교해 한 장으로 합쳐요.|검사 사진 여러 장 겹치기 이미지 합치기 가장 밝은 점만 어두운 부분 평균 밝기 단면 깊이 현미경 초점 스택 최대 강도 투영 MIP z project|DA|496 256
threshold|밝기 마스크|Threshold Mask|사진에서 밝기가 지정한 범위에 드는 픽셀만 덧칠해요.|이미지 임계값 밝은 부분만 어두운 부분만 빨갛게 강조 영역 분리 이진화 문턱값 픽셀 추출 검사|DA|432 224
lineProfile|밝기 단면도|Line Profile|사진에 가로선을 긋고 선을 따라 픽셀 밝기가 어떻게 변하는지 그래프로 봐요.|사진 한 줄 밝기 그래프 명암 변화 밝기 분포 경계 검사 라인 프로파일 픽셀값 단면 plot profile|DA|448 232
thumbs|미리보기 띠|Filmstrip|작은 사진을 나열해 원하는 장면을 골라요.|썸네일 필름스트립 이미지 미리보기 목록|DA|528 104
zoom|확대 도구|Zoom Control|화면 배율을 바꾸거나 원래대로 돌려요.|확대 축소 돋보기 배율 줌 플러스 마이너스|DA|224 48
layers|레이어 패널|Layer Panel|겹쳐진 그림의 순서와 표시 여부를 정해요.|레이어 눈 보이기 숨기기 목록|DA|264 256
roi|관심 영역 선택|Region of Interest|사각형을 그려 분석할 부분을 지정해요.|ROI 박스 드래그 영역 선택 사각형|DA|424 288
compare|전후 비교선|Comparison Slider|경계선을 밀어 두 이미지를 비교해요.|비포 애프터 좌우 비교 원본 결과|DA|456 304
ruler|거리 측정|Distance Tool|두 점 사이의 길이를 재요.|자 길이 눈금 직선 거리 재기 픽셀|A|360 240
angle|각도 측정|Angle Tool|세 점을 찍어 두 선 사이의 각을 재요.|각도기 측정 각도 재기 선 기울기|A|360 240
crosshair|십자선|Crosshair|커서가 가리키는 지점의 좌표를 봐요.|십자 커서 조준선 좌표 픽셀 위치|DA|352 248
overview|전체 위치 보기|Minimap|확대한 부분이 전체 어디인지 확인해요.|미니맵 내비게이터 네비게이터 전체보기|DA|240 176
#반도체 공정 분석
linkedCursor|FDC·THK 연동 커서|Synchronized Crosshairs|같은 공정일의 두 그래프에서 세로선을 함께 움직여 한 웨이퍼의 센서 값과 평균 두께를 읽어요.|차트 같이 움직이는 선 마우스 동기화 십자선 날짜별 트렌드 비교 파라미터 설비 LOT WF 겹쳐 보기 동시 툴팁 압력|DWA|512 264
thkMap|THK 맵|Film Thickness Map|웨이퍼의 각 계측 위치에 막 두께를 색과 숫자로 표시해요.|THK map 두께맵 박막 웨이퍼맵 wafer WF 두께 분포 사이트 측정점|DWA|488 256
fdcTrend|날짜별 FDC 산점도|FDC Parameter Trend|파라미터별로 공정 진행일에 따른 FDC 값을 점으로 봐요.|파라메터 parameter 날짜별 센서 데이터 data 트렌드 트랜드 점 그래프 설비 압력 유량 RF|DWA|512 264
wfThk|설비별 WF 두께 추이|Wafer THK Trend|선택한 설비를 거친 웨이퍼의 THK 계측값을 날짜별로 봐요.|WF 웨이퍼 wafer 설비별 장비 호기 EQP 진행일 측정일 계측일 점 그래프 두께 트랜드 트렌드|DWA|512 264
lotThk|LOT별 THK 추이|Lot THK Trend|랏별 웨이퍼 두께의 평균과 최소·최대 범위를 비교해요.|랏 로트 lot thk 트랜드 트렌드 평균 막두께 추세|DWA|488 256
thkProfile|THK 직경 프로파일|Diameter Profile|웨이퍼 중심을 지나는 한 줄의 두께를 위치별로 읽어요.|THK 웨이퍼 단면 두께 중앙 가장자리 센터 엣지 edge center 편차 가로 세로|DWA|456 240
thkRange|WF별 두께 범위|Within-Wafer Range|한 장 안에서 두께 최댓값과 최솟값의 차이를 비교해요.|WIW 두께 균일도 불균일 편차 범위 THK range 웨이퍼 산포|DWA|448 232
thkDelta|전후 THK 차이 맵|Thickness Delta Map|같은 웨이퍼의 같은 위치에서 전후 두께 차이를 봐요.|THK delta map 박막 두께 변화량 제거량 전후 비교 차이맵|DWA|488 256
fdcTrace|STEP별 FDC 파형|FDC Step Trace|한 RUN의 센서 값이 시간에 따라 변하는 모습과 STEP 경계를 봐요.|FDC trace 센서 트렌드 트랜드 시계열 레시피 구간 스텝 공정 시간 파형|DWA|512 264
runOverlay|RUN 파형 겹치기|Run Overlay|여러 RUN의 같은 파라미터를 시작 시각에 맞춰 겹쳐 봐요.|FDC trace overlay 오버레이 비교 겹쳐보기 중첩 파형 설비|DWA|512 264
chamberThk|챔버별 THK 분포|Chamber THK Comparison|챔버마다 측정한 웨이퍼 두께를 개별 점과 평균으로 비교해요.|장비 설비별 챔버 chamber 매칭 산포 차이 호기 ch THK|DWA|456 240
fdcThk|FDC와 THK 상관도|FDC vs THK|같은 웨이퍼에서 짝지은 센서 값과 두께를 산점도로 봐요.|공정 데이터 분석 상관 관계 correlation 산점도 parameter 산포도 두께|DWA|488 256
siteTrend|측정점별 THK 추이|Site THK Trend|중심과 가장자리의 지정 위치에서 측정한 두께를 날짜별로 비교해요.|특정 위치 좌표 site 사이트 두께 장비 WF 날짜별 THK 트렌드 트랜드|DWA|488 256
`

let group=''
export const parts=[]
for (const line of source.trim().split('\n')){
  if(line.startsWith('#')){group=line.slice(1);continue}
  const [id,ko,en,use,aliases,scope,size]=line.split('|')
  const [w,h]=size.split(' ').map(Number)
  parts.push({id,ko,en,use,aliases,scope,w,h,group})
}
parts.push(...extraParts)
export const partGroups=[...new Set(parts.map(p=>p.group))]
export const byPart=Object.fromEntries(parts.map(p=>[p.id,p]))
export const partTool=id=>({type:'control',variant:id,name:byPart[id].ko})
const normalize=s=>s.toLowerCase().replace(/[\s·\-_.]/gu,'')
export function findParts({group='',scope='',query=''}={}){
  const value=normalize(query)
  const words=query.trim().split(/\s+/u).map(normalize)
  const pool=group===newGroup?[...newIds].map(id=>byPart[id]):parts
  return pool.filter(p=>{
    if((group&&group!==newGroup&&p.group!==group)||!p.scope.includes(scope))return false
    const text=normalize([p.ko,p.en,p.use,p.aliases,p.id,p.group,newIds.has(p.id)?'NEW 새로 추가 신규 최신 새 부품':'',questions[p.id],notes[p.id].when,situations.find(([,ids])=>ids.includes(p.id))?.[0]].join(' '))
    return text.includes(value)||words.every(word=>text.includes(word))
  })
}
export const effectSpec=id=>byPart[id].ko+' ('+byPart[id].en+') — '+effects[id].rule
export const partPrompt=p=>isEffect(p.id)
  ? '선택한 화면 영역에 다음 효과를 적용해 줘. 기존 기능과 데이터를 유지하고, 동작 줄이기 설정에서는 이동이나 반복 효과 없이 상태를 표시해 줘.\n'+effectSpec(p.id)
  : `프로그램 화면에 ${p.ko}(${p.en}) 부품을 추가해 줘. 기존 프로젝트의 공용 부품을 우선 사용하고 실제 동작은 내가 지정한 설명을 따라 줘.\n부품의 일반적인 용도 — ${p.use}\n설계 시 참고 — ${notes[p.id].caution}`
