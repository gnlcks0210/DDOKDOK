const express = require('express');
const router = express.Router();

// 리뷰 게시판
router.get('/', (req, res) => {
  const isLoggedIn = req.session.isLoggedIn || false;
  
  // 목업 데이터
  const reviews = [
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
    },
    {
      id: 5,
      title: "《사피엔스》",
      author: "역사애호가",
      time: "10시간 전",
      rating: 5,
      summary: "인류 역사를 새로운 관점에서 바라볼 수 있게 해준 책. 유발 하라리의 통찰력이 놀랍습니다.",
      comments: 12
    }
  ];

  res.render('review/index', {
    title: '요약 & 별점 게시판 - 똑독',
    isLoggedIn,
    reviews
  });
});

// 리뷰 상세
router.get('/:id', (req, res) => {
  const reviewId = parseInt(req.params.id);
  const isLoggedIn = req.session.isLoggedIn || false;
  
  // 목업 데이터
  const review = {
    id: reviewId,
    title: "《82년생 김지영》",
    author: "책벌레123",
    time: "1시간 전",
    rating: 4,
    summary: "현실적이고 공감되는 이야기였습니다. 여성의 삶에 대해 다시 한번 생각해보게 되었어요.",
    content: "조남주 작가의 《82년생 김지영》을 읽었습니다. 이 책은 한국 사회에서 여성이 겪는 차별과 억압을 담담하게 그려낸 작품입니다.\n\n특히 인상 깊었던 것은 작가가 통계와 사실을 바탕으로 소설을 구성했다는 점입니다. 김지영이라는 인물을 통해 우리 사회의 많은 여성들이 겪는 현실을 생생하게 보여주었어요.\n\n읽는 내내 불편하고 답답한 감정이 들었지만, 그것이 바로 이 책의 힘이라고 생각합니다. 우리가 당연하게 여겨왔던 것들에 대해 다시 생각해보게 만드는 책이었습니다.",
    comments: 5
  };

  const comments = [
    {
      id: 1,
      author: "공감독자",
      time: "30분 전",
      content: "정말 공감되는 리뷰네요. 저도 이 책 읽고 많은 생각을 했어요."
    },
    {
      id: 2,
      author: "책읽는사람",
      time: "15분 전",
      content: "좋은 리뷰 감사합니다. 이 책 꼭 읽어봐야겠어요."
    }
  ];

  res.render('review/detail', {
    title: `${review.title} 리뷰 - 똑독`,
    isLoggedIn,
    review,
    comments
  });
});

// 리뷰 작성 페이지
router.get('/write', (req, res) => {
  if (!req.session.isLoggedIn) {
    return res.redirect('/auth/login');
  }
  
  res.render('review/write', {
    title: '리뷰 작성 - 똑독',
    isLoggedIn: true
  });
});

// 리뷰 작성 처리
router.post('/write', (req, res) => {
  if (!req.session.isLoggedIn) {
    return res.redirect('/auth/login');
  }
  
  const { title, rating, summary, content } = req.body;
  
  // 여기서 실제로는 데이터베이스에 저장
  console.log('새 리뷰:', { title, rating, summary, content, author: req.session.user.name });
  
  res.redirect('/review');
});

module.exports = router;