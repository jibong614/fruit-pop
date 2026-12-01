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

## 작업 인수인계

최근 변경 요약, 확인한 내용, VS/모바일 테스트 체크리스트는 [WORK_HANDOFF.md](WORK_HANDOFF.md)에 기록되어 있습니다.
