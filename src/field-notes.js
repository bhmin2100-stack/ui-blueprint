// Concrete examples, limits, and useful comparisons for browsing without a search term.
const rows=`
semanticZoom|긴 파일 목록에서 몇 달 전의 검사 자료로 바로 이동할 때|전체 보기로 돌아가면 마지막으로 연 묶음에 표시와 키보드 초점을 남겨요. 묶음별 파일 수도 보여 주세요.|tree thumbs list
columnMapping|엑셀에서 내보낸 CSV와 프로그램의 열 이름이 다를 때|원본 열 이름과 예시 값을 나란히 보여 줘요. 필수 열 누락, 중복 연결과 단위 불일치를 확인하고 승인 전에는 저장하지 않아요.|upload transfer grid
linkedCursor|같은 공정 설비에서 FDC 값이 튄 날의 WF 두께를 함께 볼 때|두 그래프의 공정일 눈금을 맞추고 단위는 따로 표시해요. 날짜만으로 짝짓지 말고 LOT·WF·RUN을 확인해요. 계측일은 따로 표기하고 짝이 없는 지점은 비워 둬요.|fdcTrend wfThk fdcThk
button|검사 시작, 저장, 조회처럼 한 번 실행할 때|켜진 상태를 유지해야 한다면 스위치를 써요.|switch split busyBtn
switch|자동 저장처럼 바꾸자마자 반영할 설정|저장 버튼을 눌러야 반영된다면 체크박스가 더 자연스러워요.|check radio button
check|내보낼 열을 여러 개 고를 때|하나만 고를 수 있다면 라디오 버튼을 써요.|radio checks switch
radio|원본과 사본 중 하나를 고를 때|선택지가 많아지면 펼치는 목록을 고려해요.|select check segments
slider|사진 밝기를 보면서 대략 맞출 때|정확한 값이 필요하면 숫자 입력도 제공해요.|number range color
segments|일간·주간·월간 보기를 빠르게 바꿀 때|선택지 이름이 길면 한 줄에 억지로 넣지 않아요.|tabs radio crossFade
icon|자주 쓰는 확대나 즐겨찾기 명령|뜻을 추측해야 한다면 글자를 붙여요.|tip button toolbar
split|바로 저장과 다른 이름으로 저장을 묶을 때|화살표를 눌렀을 때 기본 명령이 실행되지 않게 해요.|button select context
checks|폴더 아래 파일의 전체 선택과 일부 선택을 구분할 때|일부 선택 상태와 선택 해제를 서로 다르게 보여 줘요.|check tree batchBar
rating|만족도를 1점부터 5점까지 받을 때|점수를 숫자로도 읽고 선택을 취소할 수 있게 해요.|slider radio segments
input|프로젝트명처럼 짧은 값을 받을 때|입력 후에도 어떤 칸인지 알 수 있게 이름을 남겨요.|memo combo error
shortcutEditor|자주 쓰는 명령을 한 손으로 실행하도록 키 조합을 바꿀 때|지정할 때만 키 입력을 받고 기존 명령과 겹치면 명령 이름을 알려 주세요. 적용 전에는 원래 조합을 유지하고 취소와 기본값 복구를 제공해요.|keyTips command toolbar
find|파일명 일부로 목록을 좁힐 때|검색어를 한 번에 지우고 전체 목록으로 돌아갈 수 있게 해요.|filters combo empty
number|두께를 0.1mm 단위로 맞출 때|최솟값과 최댓값, 단위와 증감 폭을 밝혀요.|slider input error
select|정해진 품목이나 부서 중 하나를 고를 때|자주 쓰는 항목 몇 개라면 전부 보이는 선택지가 빨라요.|combo radio multi
combo|여러 부품명 중 일부를 쳐서 찾을 때|새 값도 허용하는지 기존 값만 가능한지 알려 줘요.|select find multi
multi|한 업무에 여러 담당자를 추가할 때|선택된 값을 개별 삭제할 수 있게 해요.|chips checks combo
memo|검사 의견을 여러 줄로 적을 때|Enter가 곧바로 제출로 이어지지 않게 해요.|input code error
password|인증 값을 화면에 가려야 할 때|표시 전환 여부를 분명히 알리고 예시에는 실제 값을 쓰지 않아요.|input error switch
color|주석 선이나 그래프 색을 지정할 때|색상 코드와 현재 선택도 함께 보여 줘요.|slider legend colorbar
upload|여러 이미지를 한꺼번에 불러올 때|끌어 놓기 외에 파일 선택 버튼도 둬요.|path dropLine progress
menubar|파일·보기·도구로 데스크톱 명령을 구분할 때|자주 쓰는 명령이 너무 깊은 단계에 숨지 않게 해요.|toolbar ribbon context
toolbar|자르기·회전·확대를 계속 사용할 때|선택 중인 도구와 지금 실행할 수 없는 도구를 구분해요.|icon ribbon tip
sidebar|업무 목록과 설정 같은 서로 다른 화면을 오갈 때|접힌 상태에서도 현재 위치를 알 수 있게 해요.|tree tabs drawer
tree|폴더를 열어 하위 폴더를 탐색할 때|펼치는 동작과 선택하는 동작을 구분해요.|treegrid crumb checks
tabs|같은 파일의 기본 정보와 이력을 바꿔 볼 때|탭을 바꿔도 작성 중인 값은 유지해요.|segments crossFade sidebar
crumb|폴더가 여러 단계일 때 상위 위치로 이동하기|현재 위치는 구분하고 이전 단계는 이동할 수 있게 해요.|tree sidebar path
pages|수백 건의 조회 결과에서 특정 쪽으로 돌아갈 때|쪽을 이동해도 필터와 정렬을 유지해요.|grid filters keepData
steps|가져오기, 열 연결, 확인 순서로 진행할 때|현재 단계와 완료한 단계, 돌아갈 수 있는 범위를 알려 줘요.|progress tabs dialog
context|선택한 파일에만 적용되는 명령을 열 때|우클릭을 몰라도 같은 명령을 찾을 수 있게 해요.|toolbar popover frosted
command|단축키 하나로 프로그램 명령을 검색할 때|실행할 수 없는 명령은 이유를 알려 줘요.|find menubar combo
window|열어 둔 문서 여러 개를 구분할 때|창을 끌 수 있는 빈 공간을 남겨요.|menubar status tabs
tearOff|측정값을 보며 다른 탭의 메모를 이어서 작성할 때|분리와 복귀 과정에서 입력 내용과 선택 위치를 보존해요. 놓을 수 있는 창을 강조하고 드래그 없이도 버튼으로 옮길 수 있게 해요.|tabs dock snapLayouts
status|이미지의 좌표와 확대 배율을 계속 확인할 때|즉시 대응해야 하는 오류를 이곳에만 표시하지 않아요.|log banner progress
splitter|탐색기와 결과 표의 너비를 직접 조절할 때|두 영역의 최소 크기와 원래 배치로 돌아갈 방법을 둬요.|dock sidebar slideIn
dock|측정 도구 창을 옆이나 아래에 고정할 때|패널이 사라졌을 때 다시 찾을 메뉴를 제공해요.|splitter drawer property
property|선택한 도형의 좌표, 회전, 선 굵기를 볼 때|여러 개를 고르면 값이 서로 다른 속성을 구분해요.|group inlineCell dock
group|하나의 검사 조건에 속하는 입력란을 묶을 때|그룹 안에 다시 여러 테두리를 겹치지 않아요.|accordion property tabs
accordion|드물게 쓰는 고급 옵션을 숨겨 둘 때|입력 오류가 든 부분은 자동으로 열어 줘요.|rowExpand group drawer
drawer|목록을 유지하면서 선택 항목을 수정할 때|닫을 때 미저장 내용이 어떻게 되는지 알려 줘요.|slideIn dialog splitter
ribbon|편집 명령이 많고 작업 단계별로 나눌 수 있을 때|간단한 화면에는 짧은 도구 모음으로 충분해요.|toolbar menubar tabs
scroll|긴 표에서 현재 위치와 남은 범위를 보일 때|여러 겹의 스크롤 영역이 겹치지 않게 해요.|pages overview splitter
grid|행별 수치를 정렬하고 서로 비교할 때|숫자는 오른쪽으로 맞추고 단위를 열 머리에 둬요.|tableSk cellFlash inlineCell
rangeStats|표에서 웨이퍼 몇 장의 특정 위치만 골라 두께를 비교할 때|같은 단위끼리만 집계해요. 0은 포함하고 빈칸은 제외한 뒤 제외 개수를 표시해요. 숫자가 없으면 평균을 비워 두고 키보드로도 범위를 바꾸게 해요.|grid pinColumn batchBar
pivot|부서별 월간 처리량처럼 가로와 세로로 집계할 때|합계와 평균 중 무엇으로 집계했는지 명시해요.|grid heat stack
treegrid|조립품과 하위 부품의 규격을 같은 표에서 볼 때|정렬해도 부모와 자식의 관계를 유지해요.|tree rowExpand grid
list|사용 가능한 설정 묶음 중 하나를 고를 때|한 번 클릭이 선택인지 실행인지 구분해요.|select tree card
card|이미지와 이름, 요약을 함께 보고 고를 때|여러 수치를 세로로 비교해야 하면 표가 더 편해요.|grid metricBox connected
kanban|작업을 대기·진행·완료 열 사이에서 옮길 때|드래그 외에도 상태를 바꿀 메뉴를 제공해요.|dropLine steps timeline
timeline|승인과 반려 이력을 시간순으로 읽을 때|가장 최근 기록이 어느 방향인지 밝혀요.|log gantt steps
metricBox|현재 불량률과 지난주 차이를 한눈에 볼 때|기준 기간과 단위, 값이 아직 없는 경우를 표시해요.|spark pulseSk gauge
badge|완료와 보류 상태를 짧게 구분할 때|색깔과 함께 상태 이름을 적어요.|chips banner status
progress|전체 파일 수와 처리한 개수를 알 때|전체를 모르면 임의로 퍼센트를 만들지 않아요.|spinner steps skeleton
dialog|계속하기 전에 중요한 결정을 받아야 할 때|확인 버튼에 어떤 동작이 실행되는지 적어요.|drawer popover undoToast
banner|연결 끊김처럼 해결 전까지 남아야 할 안내|다시 연결하거나 원인을 확인할 동작을 함께 둬요.|toast error keepData
toast|복사 성공처럼 짧게 확인하고 지나가도 될 때|꼭 읽거나 대응해야 하는 문제는 사라지지 않게 해요.|undoToast banner status
tip|아이콘의 쓰임이나 단축키를 덧붙일 때|키보드 포커스에서도 내용을 볼 수 있게 해요.|popover icon spotlight
popover|버튼 옆에서 색이나 간단한 옵션을 고를 때|긴 입력 작업이라면 닫히기 쉬운 작은 창을 피하세요.|tip drawer frosted
spinner|끝나는 시간을 모르는 짧은 계산을 알릴 때|무슨 일을 기다리는지 문구를 덧붙여요.|busyBtn skeleton progress
skeleton|사용자 정보처럼 들어올 내용의 모양을 알 때|이미 보던 결과가 있다면 지우지 않고 갱신할 수 있어요.|tableSk shimmer pulseSk
empty|첫 사용과 검색 결과 없음을 설명할 때|처음에는 추가하기를, 조건이 안 맞으면 초기화를 안내해요.|find filters banner
error|허용한 범위를 벗어난 숫자를 입력했을 때|입력한 값을 지우지 말고 수정할 범위를 알려 줘요.|number input banner
log|이미지 일괄 분석 중 어느 파일에서 멈췄는지 볼 때|새 기록이 추가돼도 읽는 위치를 강제로 옮기지 않아요.|timeline status keepData
calendar|요일과 주말을 보면서 날짜를 정할 때|선택일과 오늘을 서로 다르게 표시해요.|date dateRange schedule
date|마감일처럼 날짜 하나를 받을 때|직접 날짜를 입력할 때 쓸 형식도 알려 줘요.|calendar dateRange time
dateRange|지난달 검사 기록을 시작일부터 종료일까지 볼 때|종료일을 포함하는지와 범위 오류를 표시해요.|date filters gantt
time|작업 시작 시각을 지정할 때|오전·오후 또는 24시간 표기 중 하나로 통일해요.|date schedule number
gantt|여러 공정의 기간과 겹치는 구간을 볼 때|작업 간 선후 관계와 실제 지연을 구분해요.|timeline schedule steps
schedule|회의실과 장비 예약 시간을 맞출 때|겹치는 예약과 빈 시간을 분명히 표시해요.|calendar gantt time
filters|날짜, 상태, 담당자로 조회 범위를 좁힐 때|적용된 조건과 초기화 방법을 함께 보여 줘요.|chips dateRange find
savedFilters|매일 같은 팀과 상태를 골라 작업 목록을 확인할 때|결과 대신 조건을 저장하고 불러올 때 최신 결과를 보여 줘요. 같은 이름으로 덮어쓰지 않도록 하고 임시 변경과 저장 범위를 알려 주세요.|filters ruleBuilder chips
chips|필터를 닫아도 적용된 조건을 확인하고 싶을 때|개별 조건 해제와 전체 초기화를 구분해요.|filters multi badge
path|폴더나 파일 하나를 골라 분석을 시작할 때|긴 경로에서도 파일명과 확장자를 확인할 수 있게 해요.|upload crumb tree
code|수식이나 설정 파일을 여러 줄로 수정할 때|오류가 발생한 줄과 위치를 알려 줘요.|memo error log
bars|설비별 처리 수량을 비교할 때|막대 길이 비교를 위해 기준선을 0에서 시작해요.|lineplot stack hist
lineplot|시간에 따른 온도나 불량률을 볼 때|누락된 구간은 실제 관측값과 구분해요.|areaPlot band spark
donut|전체에서 각 상태가 차지하는 비중을 볼 때|항목이 많거나 비율이 비슷하면 막대로 비교해요.|pie bars stack
areaPlot|시간에 따라 변하는 양의 규모를 강조할 때|여러 면이 서로 가려지지 않게 해요.|lineplot stack wave
stack|월별 합계와 세부 구성비를 함께 볼 때|가운데 조각끼리 정밀 비교하려면 별도 막대로 나눠요.|bars donut areaPlot
pie|서로 겹치지 않는 몇 항목의 비율을 보일 때|하나의 전체를 이루는 값인지 먼저 확인해요.|donut bars legend
gauge|온도처럼 한 값이 허용 범위 어디쯤인지 볼 때|정상 범위와 실제 숫자를 함께 보여 줘요.|metricBox progress band
spark|표 안에서 항목별 최근 방향만 빠르게 볼 때|정확한 수치를 확인할 값이나 상세 차트를 제공해요.|lineplot grid metricBox
radar|여러 특성을 같은 기준으로 환산해서 볼 때|축 순서와 척도를 모든 대상에서 동일하게 유지해요.|bars legend heat
funnelPlot|접수부터 최종 승인까지 단계별 잔여 건수를 볼 때|같은 모집단이 순서대로 지나가는 단계인지 확인해요.|steps bars timeline
scatter|온도와 오차가 같이 변하는지 살필 때|점의 분포만으로 원인과 결과를 단정하지 않아요.|bubble heat hist
hist|측정값이 어느 구간에 몰렸는지 볼 때|구간 폭과 경계값을 표시해요.|bars boxplot scatter
heat|장비와 시간대별 오류 집중 구간을 찾을 때|결측값과 실제 0을 서로 다르게 표현해요.|colorbar pivot scatter
boxplot|여러 집단의 중앙값과 퍼짐을 비교할 때|수염의 정의와 이상값 표시 기준을 밝혀요.|hist scatter bars
wave|짧은 시간에 변하는 센서 신호를 볼 때|축 단위와 표본 간격을 알려 주고 확대를 제공해요.|lineplot range zoom
bubble|두 축의 관계에 생산량까지 함께 표현할 때|원의 넓이로 값을 표현하고 크기 범례를 둬요.|scatter legend heat
band|공정이 통계적 관리 한계를 벗어나는지 확인할 때|관리 한계와 제품의 규격 한계를 구분해요.|lineplot scatter gauge
pareto|불량 유형별로 발생 빈도와 설비 정지 시간의 순위가 다른지 볼 때|집계 기준에 따라 내림차순으로 다시 정렬하고 왼쪽 축에 단위, 오른쪽 축에 누적 비율을 표시해요. 기준선을 처음 넘거나 만나는 항목까지 포함하고 빈도가 원인을 입증하지는 않는다고 안내해요.|bars lineplot stack
colorbar|열지도나 이미지의 색을 수치로 읽을 때|단위와 실제 최솟값, 최댓값을 표시해요.|heat legend color
legend|여러 선이나 막대가 가리키는 대상을 구분할 때|색 이외에 기호나 선 모양도 함께 써요.|colorbar lineplot stack
range|긴 파형 중 일부 시간 구간만 살펴볼 때|양쪽 끝의 정확한 숫자와 전체 범위 복원을 제공해요.|slider wave zoom
viewer|한 장의 사진을 이동하며 원본을 확인할 때|표시 배율이 바뀌어도 원본 비율을 유지해요.|blurUp connected lens
zProjection|여러 단면에 흩어진 밝은 점이나 어두운 자국을 한 장에서 찾을 때|좌표와 배율이 같은 단면만 겹치고 시작과 끝 번호, 투영 방식을 표시해요. 투영하면 깊이 구분이 사라지므로 원본 단면과 비교할 수 있게 해요.|viewer threshold lineProfile
thumbs|여러 이미지에서 이전과 다음 장면을 빠르게 고를 때|선택한 장면이 화면 안에 남도록 스크롤해요.|viewer connected overview
zoom|전체 보기와 원본 크기를 오갈 때|확대의 중심과 현재 배율을 표시해요.|lens overview viewer
layers|원본, 검출 결과, 주석을 따로 켜고 끌 때|선택 중인 레이어와 보이는 레이어를 구분해요.|switch viewer dropLine
roi|사진 전체에서 분석할 부분만 지정할 때|화면 배율과 관계없이 원본 좌표를 저장해요.|crosshair ruler snapGuide
compare|보정 전후 같은 위치를 한 화면에서 볼 때|두 이미지의 위치와 배율을 일치시켜요.|viewer splitter crossFade
ruler|이미지 속 두 점 사이 거리를 잴 때|실제 길이 환산 기준이 없으면 픽셀 단위로 표시해요.|angle lens crosshair
angle|기준점과 두 방향으로 기울기를 잴 때|꼭짓점이 어느 점인지와 각도 단위를 밝혀요.|ruler crosshair lens
crosshair|커서가 가리키는 픽셀을 정확히 읽을 때|좌표의 원점과 축 방향을 확인할 수 있게 해요.|lens roi ruler
overview|확대한 부분이 원본 어디인지 잃어버릴 때|현재 영역과 원본 비율이 일치하게 해요.|zoom viewer roi
tableSk|처음 조회하는 표의 열 구성이 정해져 있을 때|새로 고칠 때마다 기존 행을 지우면 비교가 어려워져요.|keepData shimmer grid
shimmer|여러 줄의 목록이 로딩 중임을 알릴 때|너무 밝거나 빠르게 반복하지 말고 동작 줄이기에서는 멈춰요.|skeleton pulseSk staged
pulseSk|숫자 한두 개가 늦게 도착하는 요약 화면|값이 0인 것처럼 보이지 않게 해요.|shimmer metricBox keepData
staged|요약 수치와 큰 차트의 준비 시간이 다를 때|영역이 채워질 때 읽던 위치가 밀리지 않게 해요.|tableSk keepData blurUp
blurUp|큰 원본보다 작은 미리보기를 먼저 열 수 있을 때|화질이 낮은 상태에서 정밀 판독과 측정을 시작하지 않아요.|connected viewer lens
keepData|같은 조건으로 표나 그래프가 주기적으로 갱신될 때|다른 조건의 예전 값을 최신 값처럼 보이지 않게 해요.|cellFlash tableSk status
busyBtn|저장처럼 한 번에 한 건씩 처리해야 할 때|실패했는데 계속 눌리지 않는 상태로 남기지 않아요.|button spinner toast
connected|어느 사진을 열었는지 맥락을 이어 갈 때|멀리 움직이는 효과는 짧게 하고 동작 줄이기를 존중해요.|thumbs blurUp crossFade
slideIn|목록에서 항목을 바꿔 가며 상세 정보를 볼 때|패널이 원본의 핵심 열을 가리지 않게 해요.|drawer rowExpand splitter
crossFade|같은 데이터를 다른 차트로 바꿔 볼 때|두 값이 섞여 보이는 시간을 길게 두지 않아요.|tabs connected slideIn
cellFlash|수시로 갱신되는 측정 표를 지켜볼 때|색만 바꾸지 말고 증감 기호와 수치도 표시해요.|keepData grid spark
inlineCell|수량이나 이름을 연달아 수정할 때|저장 여부와 취소 방법을 분명히 보여 줘요.|grid error number
rowExpand|한 행에 속하는 짧은 이력이나 세부 값을 확인할 때|내용이 길다면 옆 패널이 더 편할 수 있어요.|slideIn accordion treegrid
batchBar|파일을 여러 개 선택해 같은 명령을 내릴 때|현재 선택한 범위와 개수를 분명히 알려 줘요.|checks toolbar kanban
undoToast|옮기기나 보관처럼 원상 복구할 수 있는 작업|복구할 수 없는 변경에는 미리 확인을 받아요.|toast dialog timeline
spotlight|처음 보는 기능의 위치를 한 번 알려 줄 때|안내가 반복해서 작업을 가로막지 않게 해요.|tip popover banner
snapGuide|도형이나 이미지 영역의 모서리를 맞출 때|미세 조정이 필요한 경우 정렬을 풀 수 있게 해요.|dropLine roi crosshair
dropLine|파일이나 레이어의 순서를 끌어서 바꿀 때|겹쳐 놓기와 사이에 끼워 넣기를 구분해요.|snapGuide layers kanban
lens|원본 전체를 유지하며 정확한 측정점을 찍을 때|확대경이 커서와 다음 측정점을 가리지 않게 해요.|zoom crosshair angle
frosted|사진 위에 잠깐 나타나는 메뉴의 경계를 보일 때|글자가 배경에 묻히면 불투명한 바탕을 사용해요.|context popover drawer
keyTips|명령이 많은 도구 모음에서 마우스 없이 메뉴를 찾을 때|같은 화면의 키가 겹치지 않게 하고 Esc를 누르면 원래 위치로 돌아가게 해요.|ribbon toolbar command
transfer|내보낼 열이나 표시할 도구를 여러 개 고를 때|이동 방향과 선택된 항목 수를 표시하고 키보드로도 되돌릴 수 있게 해요.|checks list multi
brush|긴 측정 기록에서 이상이 생긴 구간만 골라 볼 때|선택한 양 끝의 값과 단위를 보여 주고 직접 입력과 선택 해제도 제공해요.|range wave lineplot
jumpList|프로그램을 먼저 열지 않고 어제 작업한 문서부터 바로 이어서 볼 때|고정한 파일과 최근 파일을 구분하고, 열 수 없는 파일은 이유와 목록에서 지우는 방법을 안내해요.|context path menubar
errorSummary|입력할 칸이 많아 화면 밖에 있는 오류까지 찾아야 할 때|제출에 실패하면 요약에 키보드 초점을 두고 각 오류 문구를 입력란 옆에도 똑같이 표시해요.|error input banner
threshold|검사 사진에서 밝은 점이나 어두운 흠집이 차지하는 면적을 확인할 때|원본을 보존하고 양 끝값을 포함한 밝기 범위와 선택 픽셀 수를 표시해요. 덧칠을 끄고 원본과 비교할 수 있어야 해요.|hist roi colorbar
snapLayouts|작업 창과 참고 자료를 한 화면에 나란히 놓을 때|고른 칸에 들어갈 창을 미리 보여 주세요. 창의 최소 크기를 지키고 키보드로도 칸 선택과 복구가 가능하게 해요.|window splitter dock
ruleBuilder|진행 중이면서 우선순위가 높은 일과 두 조건 중 하나만 맞는 일을 구분할 때|조건마다 항목과 비교 방식, 값을 구분해요. 모두 일치와 하나라도 일치의 차이를 결과 건수로 보여 주고 조건을 다 지우면 전체를 보여 주세요.|filters chips grid
lineProfile|검사 이미지의 경계를 가로질러 밝기가 급격히 바뀌는 위치를 찾을 때|원본 픽셀을 읽고 가로축은 시작점부터의 거리와 단위, 세로축은 밝기 범위를 표시해요. 사진의 지점과 그래프의 점을 함께 움직여 주세요.|crosshair threshold ruler
renamePreview|폴더에 모인 검사 파일의 접두어를 한꺼번에 바꾸기 전|확장자를 보존하고 원래 이름과 바뀔 이름을 나란히 보여 주세요. 중복되거나 쓸 수 없는 이름을 표시하고 확인 전에는 파일을 바꾸지 않아요.|path batchBar undoToast
pinColumn|넓은 측정 표에서 오른쪽 수치를 읽으면서 어떤 웨이퍼의 값인지 확인할 때|고정한 열의 경계와 해제 방법을 표시해요. 좁은 화면에서도 다른 열이 보일 공간을 남기고 표 안에서만 가로로 스크롤해요.|grid transfer treegrid
lasso|압력과 두께가 함께 튀는 점들을 골라 해당 LOT와 WF를 찾을 때|선의 끝을 시작점과 잇고 점의 중심이 안에 있는 기록을 골라요. 선택 수와 식별자를 표시하고 키보드로도 목록에서 개별 선택과 해제를 할 수 있게 해요.|scatter brush fdcThk
thkMap|웨이퍼 한 장의 위치별 두께를 확인할 때|노치 방향, 좌표 원점, 단위와 색 범위를 함께 표시해요. 측정하지 않은 위치는 비워 두고 보간값과 실측값을 구분해요.|thkProfile thkDelta siteTrend
fdcTrend|장비와 파라미터를 바꿔 가며 날짜별 변동을 살필 때|가로축은 공정 시각, 세로축은 선택한 센서의 단위예요. 레시피·STEP·집계 방식을 밝히고 점마다 LOT, WF와 RUN을 연결해요.|fdcTrace wfThk fdcThk
wfThk|특정 설비로 진행한 웨이퍼만 추려 날짜별 두께를 볼 때|공정 설비와 계측 설비를 구분해요. 공정 단계와 LOT·WF·RUN을 확인해 이력을 연결하고 공정일과 계측일 중 어느 기준인지 표시해요.|lotThk thkMap fdcTrend
lotThk|어느 LOT부터 두께가 달라졌는지 찾을 때|LOT의 순서 기준, 포함된 WF 수와 집계 방법을 표시해요. 계측 누락은 0으로 넣지 않아요.|wfThk chamberThk thkRange
thkProfile|중앙과 양 끝의 두께를 같은 축 위에서 비교할 때|실측점의 좌표와 축 방향을 표시해요. 선택한 선 위에 실측점이 없으면 보간 여부를 알려 주세요.|thkMap siteTrend thkRange
thkRange|한 장 안의 두께 산포를 웨이퍼 간 비교할 때|범위는 같은 WF의 유효 측정점 중 최댓값에서 최솟값을 뺀 값이에요. 측정점 수와 포함 기준도 표시해요.|thkMap lotThk thkProfile
thkDelta|공정 전후 어느 위치에서 두께가 바뀌었는지 확인할 때|동일 WF와 동일 좌표만 비교하고 뺄셈 방향을 표시해요. 0을 중심으로 색 범위를 대칭으로 잡고 짝이 없는 점은 제외해요.|thkMap compare thkProfile
fdcTrace|이상 변화가 발생한 공정 단계를 찾을 때|경과 시간 단위와 실제 STEP 전환 시각을 표시해요. 센서 누락 구간을 임의의 선으로 잇지 않아요.|runOverlay fdcTrend brush
runOverlay|기준 RUN과 다른 파형을 확인할 때|같은 레시피·센서·단위만 겹치고 시작 시각 또는 STEP 기준을 명확히 해요. 원본 시간과 정렬된 시간을 구분해요.|fdcTrace fdcTrend chamberThk
chamberThk|같은 설비 안의 챔버별 편차를 비교할 때|제품과 레시피 및 계측 조건을 맞추고 각 챔버의 WF 개수와 평균을 함께 표시해요.|wfThk lotThk boxplot
fdcThk|공정 파라미터와 두께가 함께 변하는지 탐색할 때|LOT·WF·공정·RUN 기준으로 짝을 확인해요. 중복과 미연결 수를 알리고 상관관계로 원인을 단정하지 않아요.|fdcTrend wfThk scatter
siteTrend|중심과 가장자리 두께가 서로 다르게 움직이는지 살필 때|같은 맵 방향과 좌표계를 사용해요. 좌표와 단위를 표시하고 누락된 사이트를 다른 지점으로 대체하지 않아요.|thkProfile thkMap wfThk
`
export const notes=Object.fromEntries(rows.trim().split('\n').map(line=>{
  const [id,when,caution,related]=line.split('|')
  return [id,{when,caution,related:related.split(' ')}]
}))
