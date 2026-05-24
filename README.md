# 마지막 전시실

한국어 단서 기반 방탈출 게임입니다. 현재 버전은 정적 웹앱이며, Capacitor로 감싸면 App Store와 Google Play 제출용 네이티브 프로젝트를 만들 수 있습니다.

## 로컬 실행

`index.html`을 브라우저에서 열면 바로 실행됩니다.

또는 로컬 서버로 실행합니다.

```sh
npm run serve
```

## 스토어 앱 준비

1. Apple Developer Program과 Google Play Console 계정을 준비합니다.
2. Node.js, Xcode, Android Studio를 설치합니다.
3. 의존성을 설치하고 네이티브 프로젝트를 생성합니다.

```sh
npm install
npm run build
npm install @capacitor/core @capacitor/cli
npx cap add ios
npx cap add android
npx cap sync
```

4. iOS는 `npm run open:ios`로 Xcode에서 열어 서명, 번들 ID, 아이콘, 스크린샷을 설정한 뒤 Archive로 제출합니다.
5. Android는 `npm run open:android`로 Android Studio에서 열어 앱 서명, 패키지명, 아이콘, 스크린샷을 설정한 뒤 AAB로 제출합니다.

## 배포 전에 바꿔야 할 것

- `capacitor.config.json`의 `appId`: 실제 소유 도메인 기준 패키지명으로 변경
- 앱 아이콘: `assets/icon.svg`를 기준으로 iOS/Android용 PNG 아이콘 생성
- 개인정보 처리방침: `privacy.html`의 연락처와 사업자 정보를 실제 정보로 수정
- 스토어 등록 이미지: 휴대폰 화면 기준 스크린샷 2장 이상 준비
