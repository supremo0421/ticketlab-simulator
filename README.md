# 티켓랩

React, TypeScript, Vite로 만든 로컬 티켓팅·공방 신청 연습 시뮬레이터입니다.

실제 티켓 사이트, 외부 CAPTCHA, 결제 시스템과 연결되지 않으며 모든 훈련 기록은 접속한 브라우저의 LocalStorage에만 저장됩니다.

## 실행

```bash
npm ci
npm run dev
```

## 검증

```bash
npm run lint
npm test
npm run build
```

## 배포

`main` 브랜치에 변경 사항을 푸시하면 GitHub Actions가 자동으로 GitHub Pages에 배포합니다.
