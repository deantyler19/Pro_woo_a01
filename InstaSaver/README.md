# InstaSaver

인스타그램 게시물·릴스 링크를 붙여넣으면 영상을 내려받아 **사진 앱에 저장**하는 아이폰 앱입니다.

```
아이폰 앱(SwiftUI) ──링크──▶ 서버(FastAPI + yt-dlp) ──영상 주소──▶ 앱이 직접 다운로드 → 사진 앱 저장
```

iOS 앱 안에서는 인스타그램 영상 주소를 안정적으로 뽑을 수 없어서, 주소 추출은 작은 서버가 맡습니다.
영상 파일 자체는 서버를 거치지 않고 앱이 인스타그램 CDN에서 바로 받습니다.

> ⚠️ 본인 영상이나 저작권자가 허락한 영상만 저장하세요. 비공개 계정은 지원하지 않습니다.

## 1. 서버 실행

```bash
cd InstaSaver/server
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

- 환경변수: `API_KEY`(설정하면 앱에 같은 키 입력 필요), `RATE_LIMIT_PER_MIN`(기본 20), `IG_COOKIES`(선택, cookies.txt 경로)
- 배포: `Dockerfile` 포함 (Render / Fly.io / Railway 등). **HTTPS 주소**로 배포하세요(iOS 기본 보안 정책).
- 인스타그램이 자주 바뀌므로 동작이 멈추면 `pip install -U yt-dlp` 로 업데이트하세요.
- 테스트: `pip install pytest && pytest`

## 2. 아이폰 앱 빌드 (Mac + Xcode 필요)

```bash
brew install xcodegen
cd InstaSaver/ios
xcodegen            # InstaSaver.xcodeproj 생성
open InstaSaver.xcodeproj
```

1. Xcode에서 Signing → 본인 Team 선택 (`project.yml`의 번들 ID `com.example.instasaver` 는 본인 것으로 변경)
2. 아이폰을 연결하고 ▶︎ 실행 (무료 Apple ID면 7일마다 재설치 필요)
3. 앱 첫 실행 시 설정 화면에서 서버 주소(와 API 키) 입력

## 사용법

인스타그램에서 ⋯ → **링크 복사** → 앱의 붙여넣기 버튼 → **다운로드** → 사진 앱에 저장됩니다.

## 한계

- 이 개발 환경에서는 인스타그램에 접속할 수 없어 실제 다운로드와 iOS 빌드는 **검증하지 못했습니다**. 서버의 링크 검증·포맷 선택 로직만 테스트로 확인했습니다.
- 로그인이 필요한 게시물은 `IG_COOKIES` 를 설정해야 할 수 있으며, 계정 제재 위험이 있습니다.
