const express = require('express');
const router = express.Router();

// 북클럽 게시판
router.get('/', (req, res) => {
  const isLoggedIn = req.session.isLoggedIn || false;
  
  // 목업 데이터 - 더 많은 게시글
  const posts = [
    {
      id: 1,
      title: "《데미안》 읽기 모임 - 청춘의 성장과 자아찾기",
      author: "독서러버",
      time: "2시간 전",
      comments: 12,
      likes: 8,
      content: "헤르만 헤세의 대표작 데미안을 함께 읽고 토론해요. 청춘의 성장과 자아찾기에 대한 깊이 있는 이야기를 나누고 싶습니다."
    },
    {
      id: 2,
      title: "SF 소설 클럽 - 《삼체》 시리즈 토론",
      author: "SF매니아",
      time: "4시간 전",
      comments: 15,
      likes: 23,
      content: "류츠신의 삼체 시리즈를 읽고 있는 분들과 함께 토론하고 싶어요. 과학과 철학이 만나는 지점에서의 생각들을 공유해요."
    },
    {
      id: 3,
      title: "자기계발서 함께 읽기 - 《아무튼, 워라밸》",
      author: "성장하는사람",
      time: "6시간 전",
      comments: 7,
      likes: 12,
      content: "직장인들의 필독서! 일과 삶의 균형에 대해 함께 고민해보아요."
    },
    {
      id: 4,
      title: "추리소설 애호가 모임 - 아가사 크리스티 작품들",
      author: "추리소설팬",
      time: "8시간 전",
      comments: 9,
      likes: 15,
      content: "추리소설의 여왕 아가사 크리스티의 작품들을 차례대로 읽어가며 추리의 재미를 만끽해요."
    },
    {
      id: 5,
      title: "고전문학 읽기 모임 - 《안나 카레니나》",
      author: "고전애호가",
      time: "12시간 전",
      comments: 6,
      likes: 10,
      content: "톨스토이의 대작을 천천히 읽어가며 인간 내면의 복잡함을 탐구해보아요."
    }
  ];

  res.render('bookclub/index', {
    title: '북클럽 게시판 - 똑독',
    isLoggedIn,
    posts
  });
});

// 북클럽 게시글 상세
router.get('/:id', (req, res) => {
  const postId = parseInt(req.params.id);
  const isLoggedIn = req.session.isLoggedIn || false;
  
  // 목업 데이터
  const post = {
    id: postId,
    title: "《데미안》 읽기 모임 - 청춘의 성장과 자아찾기",
    author: "독서러버",
    time: "2시간 전",
    comments: 12,
    likes: 8,
    content: "헤르만 헤세의 대표작 데미안을 함께 읽고 토론해요. 청춘의 성장과 자아찾기에 대한 깊이 있는 이야기를 나누고 싶습니다."
  };

  const comments = [
    {
      id: 1,
      author: "책사랑",
      time: "1시간 전",
      content: "데미안 정말 좋은 책이죠! 참여하고 싶어요."
    },
    {
      id: 2,
      author: "독서광",
      time: "30분 전",
      content: "언제 모임 시작하나요? 기대됩니다."
    }
  ];

  res.render('bookclub/detail', {
    title: `${post.title} - 북클럽`,
    isLoggedIn,
    post,
    comments
  });
});

// 북클럽 글 작성 페이지
router.get('/write', (req, res) => {
  if (!req.session.isLoggedIn) {
    return res.redirect('/auth/login');
  }
  
  res.render('bookclub/write', {
    title: '북클럽 글 작성 - 똑독',
    isLoggedIn: true
  });
});

// 북클럽 글 작성 처리
router.post('/write', (req, res) => {
  if (!req.session.isLoggedIn) {
    return res.redirect('/auth/login');
  }
  
  const { title, content } = req.body;
  
  // 여기서 실제로는 데이터베이스에 저장
  console.log('새 북클럽 게시글:', { title, content, author: req.session.user.name });
  
  res.redirect('/bookclub');
});

module.exports = router;