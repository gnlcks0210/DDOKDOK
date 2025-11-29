const express = require('express');
const router = express.Router();

// 로그인 페이지
router.get('/login', (req, res) => {
  if (req.session.isLoggedIn) {
    return res.redirect('/');
  }
  res.render('auth/login', {
    title: '로그인 - 똑독',
    error: null
  });
});

// 로그인 처리
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  // 간단한 로그인 검증 (실제 환경에서는 데이터베이스와 암호화 사용)
  if (email === 'test@example.com' && password === '123456') {
    req.session.isLoggedIn = true;
    req.session.user = {
      id: 1,
      email: email,
      name: '테스트 사용자'
    };
    res.redirect('/');
  } else {
    res.render('auth/login', {
      title: '로그인 - 똑독',
      error: '이메일 또는 비밀번호가 올바르지 않습니다.'
    });
  }
});

// 회원가입 페이지
router.get('/register', (req, res) => {
  if (req.session.isLoggedIn) {
    return res.redirect('/');
  }
  res.render('auth/register', {
    title: '회원가입 - 똑독',
    error: null
  });
});

// 회원가입 처리
router.post('/register', (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  
  if (password !== confirmPassword) {
    return res.render('auth/register', {
      title: '회원가입 - 똑독',
      error: '비밀번호가 일치하지 않습니다.'
    });
  }
  
  // 여기서 실제로는 데이터베이스에 사용자 저장
  req.session.isLoggedIn = true;
  req.session.user = {
    id: Date.now(), // 임시 ID
    email: email,
    name: name
  };
  
  res.redirect('/');
});

// 로그아웃
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
    }
    res.redirect('/');
  });
});

module.exports = router;