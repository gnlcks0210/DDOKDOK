const express = require('express');
const router = express.Router();

// 마이페이지
router.get('/mypage', (req, res) => {
  if (!req.session.isLoggedIn) {
    return res.redirect('/auth/login');
  }
  
  const user = req.session.user;
  
  // 목업 데이터 - 사용자가 작성한 글들
  const myPosts = [
    {
      id: 1,
      type: 'bookclub',
      title: "《데미안》 읽기 모임 - 청춘의 성장과 자아찾기",
      time: "2일 전",
      comments: 12,
      likes: 8
    },
    {
      id: 2,
      type: 'review',
      title: "《미드나잇 라이브러리》",
      time: "1주 전",
      rating: 5,
      comments: 8
    }
  ];

  const myComments = [
    {
      id: 1,
      postTitle: "SF 소설 클럽 - 《삼체》 시리즈 토론",
      content: "정말 흥미로운 작품이네요! 참여하고 싶어요.",
      time: "1일 전"
    },
    {
      id: 2,
      postTitle: "《사피엔스》",
      content: "좋은 리뷰 감사합니다. 저도 읽어봐야겠어요.",
      time: "3일 전"
    }
  ];

  res.render('user/mypage', {
    title: '마이페이지 - 똑독',
    isLoggedIn: true,
    user,
    myPosts,
    myComments
  });
});

module.exports = router;