const express = require('express');
const router = express.Router();

// 메인 페이지
router.get('/', (req, res) => {
  const isLoggedIn = req.session.isLoggedIn || false;
  
  // 목업 데이터
  const bookClubPosts = [
    {
      id: 1,
      title: "《데미안》 읽기 모임 - 청춘의 성장과 자아찾기",
      author: "독서러버",
      time: "2시간 전",
      comments: 12,
      likes: 8
    },
    {
      id: 2,
      title: "SF 소설 클럽 - 《삼체》 시리즈 토론",
      author: "SF매니아",
      time: "4시간 전",
      comments: 15,
      likes: 23
    },
    {
      id: 3,
      title: "자기계발서 함께 읽기 - 《아무튼, 워라밸》",
      author: "성장하는사람",
      time: "6시간 전",
      comments: 7,
      likes: 12
    },
    {
      id: 4,
      title: "추리소설 애호가 모임 - 아가사 크리스티 작품들",
      author: "추리소설팬",
      time: "8시간 전",
      comments: 9,
      likes: 15
    }
  ];

  const reviewPosts = [
    {
      id: 1,
      title: "《82년생 김지영》",
      author: "책벌레123",
      time: "1시간 전",
      rating: 4,
      summary: "현실적이고 공감되는 이야기였습니다. 여성의 삶에 대해 다시 한번 생각해보게 되었어요.",
      comments: 5
    },
    {
      id: 2,
      title: "《미드나잇 라이브러리》",
      author: "독서노트",
      time: "3시간 전",
      rating: 5,
      summary: "인생의 선택과 후회에 대한 깊이 있는 성찰. 철학적이면서도 재미있게 읽었습니다.",
      comments: 8
    },
    {
      id: 3,
      title: "《코스모스》",
      author: "과학도",
      time: "5시간 전",
      rating: 5,
      summary: "우주에 대한 경이로움을 다시 느끼게 해준 책. 과학을 쉽게 설명해주는 칼 세이건의 능력에 감탄.",
      comments: 3
    },
    {
      id: 4,
      title: "《지금 이 순간을 살아라》",
      author: "마음챙김",
      time: "7시간 전",
      rating: 4,
      summary: "현재에 집중하는 것의 중요성을 알려주는 책. 실생활에 적용해볼 만한 내용들이 많았습니다.",
      comments: 6
    }
  ];

  res.render('index', {
    title: '똑독 - 효율적인 독서의 새로운 경험',
    isLoggedIn,
    bookClubPosts,
    reviewPosts
  });
});

module.exports = router;