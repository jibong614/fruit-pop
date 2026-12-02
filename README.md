# 과일 팡!

## Visual Studio에서 실행 및 수정

.NET 10 및 WPF를 지원하는 Visual Studio에서 FruitPop.sln을 열고 FruitPop.Desktop을 실행하세요.
명령줄에서는 솔루션 폴더에서 다음을 실행해도 됩니다.

    dotnet run --project FruitPop.Desktop

게임은 Web 폴더에서 수정합니다. 빌드하면 이 폴더의 게임 파일이 EXE 옆에 복사됩니다.

- Web/assets/fruits/에서 이미지를 교체합니다.
- Web/fruit-config.js에서 이미지 파일명, 합체 순서, 충돌 반경을 수정합니다.
- Web/game.js에서 물리와 효과를, Web/styles.css에서 화면을 수정합니다.

Windows x64 배포 폴더를 다시 만들려면 다음을 실행하세요.

    dotnet publish FruitPop.Desktop -c Release -r win-x64 --self-contained true -o artifacts/win-x64

## 웹 소스 및 게시 준비

정적 호스팅에는 Web 폴더의 파일을 웹 루트에 그대로 올리세요. index.html과 assets 폴더의 상대 경로를 유지하세요. GitHub Pages에 반영하기 전에는 WORK_HANDOFF.md의 확인 항목을 검토하세요.

웹에는 PWA 설치 지원이 포함되어 있습니다. HTTPS 호스팅에서 설치할 수 있으며, 설치 가능한 모바일 브라우저에서는 화면 아래쪽에 설치 배너가 표시됩니다. iPhone/iPad Safari에서는 배너의 안내에 따라 공유 메뉴에서 “홈 화면에 추가”를 선택합니다. 설치 후에는 방문한 리소스를 오프라인 캐시에 저장합니다.

모드별 배경음악은 Web/assets/bgm-basic.mp3와 Web/assets/bgm-switch.mp3입니다. 기본 모드는 Pixabay의 “Puzzle Game Loop - Bright Casual Video Game Music”(Cyberwave-Orchestra), 스위치 모드는 사용자가 제공한 원본 배경음을 사용합니다. Pixabay 곡의 상세 라이선스와 출처는 Web/assets/bg-music-license.txt에 기록되어 있습니다. Windows 앱에서는 모드가 바뀌면 해당 음악으로 전환하고 반복 재생합니다. 브라우저에서 자동 재생이 제한되면 첫 조작으로 재생이 시작됩니다. 상단의 배경음 및 효과음 버튼으로 각각 조절할 수 있습니다.

설정의 “게임 모드”에서 기본 모드는 고정된 사각형 점수/다음 패널을, 스위치 모드는 흔들리는 투명풍선을 사용합니다. “득점 모드”의 기본 방식은 수박 두 개가 합쳐지지 않고, 무제한 모드에서는 둘이 합쳐져 사라집니다. 선택한 득점 모드는 다시 실행해도 유지됩니다. 배경음과 효과음은 설정에서 조절합니다.

## 이번 목표: 이어하기, 닉네임, 랭킹, 테마

- 홈으로 돌아가거나 앱이 백그라운드로 이동해도 진행 중 상태를 기기에 저장합니다. 시작 화면에 `이어하기`가 표시되면 마지막 게임을 복구할 수 있습니다.
- 메인 화면의 닉네임은 기기에 저장되며 수정할 수 있습니다. 첫 실행에는 기분 + 과일 이름 조합을 임의로 만듭니다.
- 게임 종료 점수는 로컬 기록에 저장하고, 인터넷 연결과 Firebase 설정이 준비되면 전체 이용자 랭킹에도 제출합니다. 랭킹 보기에서 일일/주간/월간 상위 50명을 확인할 수 있습니다. 기간 기준은 한국 시간이며 주간은 월요일에 시작합니다.
- Firebase 연동 전에 저장한 로컬 점수는 자동으로 올리지 않습니다. 연동 후 종료한 게임부터 공용 랭킹에 등록됩니다.
- 기본 모드에서는 설정의 `테마별 컬러`에서 살구 크림, 복숭아 라떼, 말차 꿀, 베리 우유 프리셋을 고르거나 `커스텀`에서 배경, 게임 상자, 장식 요소 색을 직접 바꿀 수 있습니다. 선택은 기기에 저장되고, 게임 배경과 상자, 점수/다음 패널, 세로 PWA 상단 바에 적용됩니다. 스위치 모드에서는 테마 항목을 숨깁니다.
- PWA 게임 화면의 세로 당겨서 새로고침 제스처는 비활성화해 화면 배치가 다시 바뀌지 않게 합니다.

## Firebase 설정

이 저장소는 `fruit-pop-df5dc` Firebase 프로젝트의 공개 웹 설정을 `Web/firebase-config.js`에 사용합니다. 웹 API 키는 브라우저 앱 식별용 공개 설정이며, 관리자 키나 서비스 계정 비밀은 저장하지 않습니다. 점수 작성에는 익명 인증을 사용하고, Firestore 규칙은 사용자 UID와 닉네임/점수/기간 필드를 확인하며 점수 기록을 수정하거나 지우는 것을 차단합니다.

기능을 다른 Firebase 프로젝트로 옮길 때는 Firebase Console에서 웹 앱을 등록하고 Authentication의 익명 로그인과 Cloud Firestore를 켠 뒤 다음 항목을 반영하세요.

1. 새 웹 앱의 설정을 `Web/firebase-config.js`에 넣습니다.
2. Firestore의 규칙에 `firebase/firestore.rules`를 게시합니다.
3. `firebase/firestore.indexes.json`에 정의된 일일/주간/월간 복합 색인을 만듭니다. 현재 프로젝트에는 세 색인이 생성되어 사용 설정되었습니다.
4. Authentication의 승인된 도메인에 실제 웹 호스트를 추가합니다. 현재 `jibong614.github.io`와 WPF WebView 호스트 `fruitpop.localhost`가 등록되어 있습니다.

Firebase 점수 제출은 네트워크가 없거나 서비스 초기화가 실패하면 로컬 기록에만 남고, 로컬 랭킹 화면은 계속 쓸 수 있습니다. Firebase 모듈은 CDN에서 불러오므로 오프라인 상태에서는 클라우드 랭킹을 사용할 수 없습니다. 익명 인증+클라이언트 제출 방식은 악의적인 점수 조작을 완전히 막는 치트 방지 서버가 아닙니다. 점수는 UID에 귀속되고 불변으로 보관되지만, 서버 검증이 필요한 경쟁 랭킹으로 공개하기 전에는 별도의 신뢰 가능한 검증 서버가 필요합니다. 공개 랭킹에는 닉네임과 점수가 다른 이용자에게 표시됩니다.

## 작업 인수인계

최근 변경 요약, 확인한 내용, VS/모바일 테스트 체크리스트는 [WORK_HANDOFF.md](WORK_HANDOFF.md)에 기록되어 있습니다.
