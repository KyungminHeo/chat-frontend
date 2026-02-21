# 💬 Chat Platform Frontend

MSA(Microservice Architecture) 기반 실시간 채팅 플랫폼의 프론트엔드 애플리케이션입니다.

## 🛠 기술 스택

| 구분 | 기술 |
|------|------|
| Framework | React 19 |
| Build Tool | Vite 7 |
| Language | JavaScript (JSX) |
| 실시간 통신 | WebSocket |
| 인증 | JWT (JSON Web Token) |
| 코드 품질 | ESLint 9 |

## 📁 프로젝트 구조

```
src/
├── pages/            # 페이지 컴포넌트
│   ├── LoginPage.jsx     # 로그인 / 회원가입 페이지
│   └── ChatPage.jsx      # 채팅 페이지
├── hooks/            # 커스텀 React Hooks
│   ├── useAuth.js        # 인증 상태 관리 (로그인, 회원가입, 로그아웃)
│   └── useWebSocket.js   # WebSocket 연결 및 실시간 메시지 관리
├── services/         # API 서비스
│   └── api.js            # REST API 및 WebSocket 클라이언트
├── assets/           # 정적 리소스
├── App.jsx           # 메인 앱 컴포넌트
├── main.jsx          # 엔트리 포인트
└── index.css         # 글로벌 스타일
```

## ✨ 주요 기능

- **JWT 인증** — 로그인 / 회원가입 및 토큰 기반 인증
- **실시간 채팅** — WebSocket을 통한 실시간 메시지 송수신
- **채팅방 관리** — 메시지 히스토리 조회, 입장/퇴장 이벤트
- **온라인 사용자** — 채팅방 내 접속 중인 사용자 목록 표시
- **알림 시스템** — 사용자별 알림 조회 및 읽음 처리

## 🚀 시작하기

### 사전 요구사항

- [Node.js](https://nodejs.org/) 18 이상
- npm 또는 yarn

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 미리보기
npm run preview
```

### 환경 설정

API 서버 주소는 `src/services/api.js`의 `API_BASE` 변수에서 설정합니다.

```js
const API_BASE = 'http://localhost/api';
```

## 🏗 백엔드 연동

이 프론트엔드는 다음 MSA 백엔드 서비스들과 연동됩니다:

| 서비스 | 엔드포인트 | 설명 |
|--------|-----------|------|
| User Service | `/api/users/*` | 회원가입, 로그인, 사용자 조회 |
| Chat Service | `/api/chat/*` | 채팅방, 메시지, WebSocket |
| Notification Service | `/api/notify/*` | 알림 조회 및 읽음 처리 |

## 📜 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 실행 (HMR 지원) |
| `npm run build` | 프로덕션 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint 코드 검사 |
