# 똑독 (DDokDok) - Express.js 버전

효율적인 독서를 위한 웹 서비스 "똑독"의 Node.js + Express + EJS 버전입니다.

## 🚀 주요 기능

- **메인 페이지**: 인기 북클럽과 최신 요약을 한눈에 확인
- **북클럽 게시판**: 독서 모임 만들기 및 참여
- **요약 & 별점 게시판**: 책 리뷰 작성 및 공유
- **사용자 인증**: 로그인/회원가입 시스템
- **마이페이지**: 개인 활동 내역 관리
- **반응형 디자인**: 모바일/데스크탑 모두 지원

## 🛠 기술 스택

- **Backend**: Node.js, Express.js
- **View Engine**: EJS
- **Frontend**: Vanilla JavaScript, CSS3
- **Session Management**: express-session
- **Styling**: 커스텀 CSS (Tailwind 스타일 기반)

## 📦 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 개발 서버 실행
```bash
npm run dev
```

### 3. 프로덕션 실행
```bash
npm start
```

서버는 기본적으로 `http://localhost:3000`에서 실행됩니다.

## 📁 프로젝트 구조

```
├── app.js                 # 메인 애플리케이션 파일
├── package.json           # 프로젝트 설정
├── routes/                # 라우터 파일들
│   ├── index.js          # 메인 페이지
│   ├── auth.js           # 인증 관련
│   ├── bookclub.js       # 북클럽 게시판
│   ├── review.js         # 리뷰 게시판
│   └── user.js           # 사용자 관련
├── views/                 # EJS 템플릿 파일들
│   ├── layout.ejs        # 기본 레이아웃
│   ├── index.ejs         # 메인 페이지
│   ├── partials/         # 재사용 컴포넌트
│   ├── auth/             # 인증 관련 페이지
│   ├── bookclub/         # 북클럽 관련 페이지
│   ├── review/           # 리뷰 관련 페이지
│   └── user/             # 사용자 관련 페이지
└── public/                # 정적 파일들
    ├── css/
    │   └── styles.css    # 메인 스타일시트
    └── js/
        └── main.js       # 클라이언트 JavaScript
```

## 🎨 디자인 시스템

- **컬러 팔레트**: 아이보리 배경 (#fdfdf7)과 어두운 초록 포인트 (#2f5233)
- **타이포그래피**: 시스템 폰트 기반의 깔끔한 디자인
- **컴포넌트**: 카드 기반 레이아웃, 일관된 버튼 스타일
- **반응형**: 모바일 우선 접근 방식

## 🔐 테스트 계정

개발/테스트용 계정:
- **이메일**: test@example.com
- **비밀번호**: 123456

## 📄 주요 라우트

- `/` - 메인 페이지
- `/auth/login` - 로그인 페이지
- `/auth/register` - 회원가입 페이지
- `/bookclub` - 북클럽 게시판
- `/bookclub/write` - 북클럽 글 작성
- `/review` - 리뷰 게시판
- `/review/write` - 리뷰 작성
- `/user/mypage` - 마이페이지

## 🚀 배포 가이드

### Heroku 배포
```bash
# Heroku CLI 로그인
heroku login

# 앱 생성
heroku create your-app-name

# 환경 변수 설정
heroku config:set NODE_ENV=production

# 배포
git push heroku main
```

### PM2를 사용한 프로덕션 배포
```bash
# PM2 설치
npm install -g pm2

# 앱 시작
pm2 start app.js --name "ddokdok"

# 프로세스 저장
pm2 save
pm2 startup
```

## 🛡 보안 고려사항

현재 버전은 개발/데모용으로 제작되었으며, 프로덕션 환경에서 사용하려면 다음 사항들을 개선해야 합니다:

- 실제 데이터베이스 연동 (MongoDB, PostgreSQL 등)
- 비밀번호 해싱 (bcrypt)
- CSRF 보호
- 입력 데이터 검증 및 새니타이징
- HTTPS 설정
- 환경 변수를 통한 시크릿 키 관리

## 📝 개발 참고사항

- 세션은 메모리에 저장되므로 서버 재시작 시 로그인 상태가 초기화됩니다
- 현재는 목업 데이터를 사용하며, 실제 데이터베이스 연동이 필요합니다
- 파일 업로드 기능은 구현되지 않았습니다
- 실시간 댓글/알림 기능은 구현되지 않았습니다

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 있습니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.