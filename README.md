# 과일 팡!

## Windows에서 실행

Windows x64 실행 ZIP 전체를 같은 폴더에 풀고 FruitPop.exe를 실행하세요.
.NET 런타임이 패키지에 포함되어 있습니다. Microsoft Edge WebView2 Runtime은 Windows에 설치되어 있어야 합니다.

## 솔루션에서 개발

.NET 10 및 WPF를 지원하는 Visual Studio에서 FruitPop.sln을 열고 FruitPop.Desktop을 실행하세요.
명령줄에서는 솔루션 폴더에서 다음을 실행해도 됩니다.

    dotnet run --project FruitPop.Desktop

게임은 Web 폴더에서 수정합니다. 빌드하면 이 폴더의 게임 파일이 EXE 옆에 복사됩니다.

- Web/assets/fruits/에서 이미지를 교체합니다.
- Web/fruit-config.js에서 이미지 파일명, 합체 순서, 충돌 반경을 수정합니다.
- Web/game.js에서 물리와 효과를, Web/styles.css에서 화면을 수정합니다.

Windows x64 배포 폴더를 다시 만들려면 다음을 실행하세요.

    dotnet publish FruitPop.Desktop -c Release -r win-x64 --self-contained true -o artifacts/win-x64

## 나중에 웹만 게시

Web 폴더의 내용물을 정적 호스팅의 웹 루트에 올리세요. index.html과 assets 폴더의 상대 경로를 유지하세요.
웹 게시용 ZIP도 같은 파일로 구성됩니다. ZIP을 풀어 index.html이 호스팅 루트에 오도록 올리면 PC와 휴대폰 브라우저에서 플레이할 수 있습니다.

배경음악은 Web/assets/bgm.mp3에서 교체할 수 있습니다. Windows 앱에서는 화면이 열리면 배경음악이 반복 재생됩니다. 브라우저에서 자동 재생이 제한되면 첫 조작으로 재생이 시작됩니다. 상단의 배경음 및 효과음 버튼으로 각각 조절할 수 있습니다.
