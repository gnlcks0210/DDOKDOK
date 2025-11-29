// --- 기본 모듈 설정 ---
const express = require('express');
const cors = require('cors');
const axios = require('axios'); // 카카오 로그인을 위한 axios
const db = require('./db');
const app = express();

app.use(cors());
app.use(express.json());


// --- 사용자 (회원) API ---

// 1. 일반 회원가입
app.post('/api/users/register', (req, res) => {
  const { 이메일, 비밀번호, 닉네임 } = req.body;
  const sql = 'INSERT INTO `회원` (이메일, 비밀번호, 닉네임) VALUES (?, ?, ?)';
  db.query(sql, [이메일, 비밀번호, 닉네임], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: result.insertId });
  });
});

// 2. 일반 로그인
app.post('/api/users/login', (req, res) => {
  const { 이메일, 비밀번호 } = req.body;
  const sql = 'SELECT 회원ID, 이메일, 닉네임, 프로필이미지, 생성일 FROM `회원` WHERE 이메일 = ? AND 비밀번호 = ?';
  db.query(sql, [이메일, 비밀번호], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(rows[0]);
  });
});

// 3. 회원 정보 수정 (프로필 업데이트)
app.put('/api/users/:id', (req, res) => {
  const userId = req.params.id;
  const { 닉네임, 이메일, 비밀번호 } = req.body;

  let updateFields = [];
  let params = [];

  if (닉네임) { updateFields.push('닉네임 = ?'); params.push(닉네임); }
  if (이메일) { updateFields.push('이메일 = ?'); params.push(이메일); }
  if (비밀번호) { updateFields.push('비밀번호 = ?'); params.push(비밀번호); }

  if (updateFields.length === 0) return res.status(400).json({ error: '수정할 정보가 없습니다.' });

  const sql = `UPDATE 회원 SET ${updateFields.join(', ')} WHERE 회원ID = ?`;
  params.push(userId);

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    
    const selectSql = 'SELECT 회원ID, 이메일, 닉네임, 프로필이미지, 생성일 FROM 회원 WHERE 회원ID = ?';
    db.query(selectSql, [userId], (selectErr, rows) => {
      if (selectErr) return res.status(500).json({ error: selectErr.message });
      res.json(rows[0]);
    });
  });
});

// 4. 카카오 로그인 처리
app.post('/api/users/kakao/login', async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: '인가 코드가 없습니다.' });

  const KAKAO_REST_API_KEY = '5a777b11eab41656cb3974b27e9ddfbe';
  const KAKAO_REDIRECT_URI = 'http://localhost:5173';
  
  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'authorization_code');
    params.append('client_id', KAKAO_REST_API_KEY);
    params.append('redirect_uri', KAKAO_REDIRECT_URI);
    params.append('code', code);

    const tokenResponse = await axios.post(
      'https://kauth.kakao.com/oauth/token',
      params,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
        },
      }
    );

    const accessToken = tokenResponse.data.access_token;
    
    const userResponse = await axios.get('https://kapi.kakao.com/v2/user/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-type': 'application/x-www-form-urlencoded;charset=utf-8',
      },
    });

    const kakaoUser = userResponse.data;
    const kakaoEmail = kakaoUser.kakao_account.email;
    const kakaoNickname = kakaoUser.properties.nickname;

    db.query('SELECT * FROM 회원 WHERE 이메일 = ?', [kakaoEmail], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (rows.length > 0) {
        res.json(rows[0]);
      } else {
        const newUserSql = 'INSERT INTO 회원 (이메일, 비밀번호, 닉네임) VALUES (?, ?, ?)';
        db.query(newUserSql, [kakaoEmail, 'kakao_login', kakaoNickname], (insertErr, result) => {
          if (insertErr) return res.status(500).json({ error: insertErr.message });
          db.query('SELECT * FROM 회원 WHERE 회원ID = ?', [result.insertId], (selectErr, newRows) => {
            if (selectErr) return res.status(500).json({ error: selectErr.message });
            res.status(201).json(newRows[0]);
          });
        });
      }
    });
  } catch (error) {
    console.error('카카오 로그인 처리 중 오류:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: '카카오 로그인 처리 중 서버 오류가 발생했습니다.' });
  }
});


// --- 게시글 (Posts) API ---

// 1. 모든 게시글 목록 조회 (사용자별 '좋아요' 상태 포함)
app.get('/api/posts', (req, res) => {
  const { userId } = req.query;
  const sql = `
    SELECT p.게시글ID, p.회원ID, p.제목, p.내용, p.별점, p.작성일, u.닉네임,
      (SELECT COUNT(*) FROM 댓글 WHERE 게시글ID = p.게시글ID) AS 댓글수,
      (SELECT COUNT(*) FROM 좋아요 WHERE 게시글ID = p.게시글ID) AS 좋아요수,
      CASE WHEN l.회원ID IS NOT NULL THEN 1 ELSE 0 END AS likedByCurrentUser
    FROM 게시글 p
    JOIN 회원 u ON p.회원ID = u.회원ID
    LEFT JOIN 좋아요 l ON p.게시글ID = l.게시글ID AND l.회원ID = ?
    ORDER BY p.작성일 DESC;
  `;
  db.query(sql, [userId || null], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 2. 특정 게시글 상세 조회
app.get('/api/posts/:id', (req, res) => {
  const sql = `
    SELECT p.게시글ID, p.회원ID, p.제목, p.내용, p.별점, p.작성일, u.닉네임,
      (SELECT COUNT(*) FROM 댓글 WHERE 게시글ID = p.게시글ID) AS 댓글수,
      (SELECT COUNT(*) FROM 좋아요 WHERE 게시글ID = p.게시글ID) AS 좋아요수
    FROM 게시글 p
    JOIN 회원 u ON p.회원ID = u.회원ID
    WHERE p.게시글ID = ?;
  `;
  db.query(sql, [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  });
});

// 3. 새 게시글 작성
app.post('/api/posts', (req, res) => {
  const { 회원ID, 제목, 내용, 별점 } = req.body;
  const sql = 'INSERT INTO `게시글` (회원ID, 제목, 내용, 별점) VALUES (?, ?, ?, ?)';
  db.query(sql, [회원ID, 제목, 내용, 별점 || null], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ 게시글ID: result.insertId });
  });
});

// 4. 게시글 삭제 (3단계 안전 삭제)
app.delete('/api/posts/:id', (req, res) => {
    const { 회원ID } = req.body;
    const 게시글ID = req.params.id;
    if (!회원ID) return res.status(400).json({ error: '회원ID가 필요합니다.' });

    db.query('SELECT 회원ID FROM 게시글 WHERE 게시글ID = ?', [게시글ID], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        if (rows.length === 0) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
        if (rows[0].회원ID !== parseInt(회원ID, 10)) return res.status(403).json({ error: '삭제 권한이 없습니다.' });

        db.query('DELETE FROM `좋아요` WHERE 게시글ID = ?', [게시글ID], (err1) => {
            if (err1) return res.status(500).json({ error: err1.message });
            db.query('DELETE FROM `댓글` WHERE 게시글ID = ?', [게시글ID], (err2) => {
                if (err2) return res.status(500).json({ error: err2.message });
                db.query('DELETE FROM `게시글` WHERE 게시글ID = ?', [게시글ID], (err3, result3) => {
                    if (err3) return res.status(500).json({ error: err3.message });
                    res.json({ affectedRows: result3.affectedRows });
                });
            });
        });
    });
});


// --- 댓글 (Comments) API ---
app.get('/api/comments/:postId', (req, res) => {
  const sql = `
    SELECT c.댓글ID, c.게시글ID, c.회원ID, c.내용, c.작성일, u.닉네임 
    FROM 댓글 c JOIN 회원 u ON c.회원ID = u.회원ID
    WHERE c.게시글ID = ? ORDER BY c.작성일 ASC;
  `;
  db.query(sql, [req.params.postId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/comments', (req, res) => {
  const { 게시글ID, 회원ID, 내용 } = req.body;
  const sql = 'INSERT INTO `댓글` (게시글ID, 회원ID, 내용) VALUES (?, ?, ?)';
  db.query(sql, [게시글ID, 회원ID, 내용], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ 댓글ID: result.insertId });
  });
});

app.delete('/api/comments/:id', (req, res) => {
  const { 회원ID } = req.body;
  if (!회원ID) return res.status(400).json({ error: '회원ID가 필요합니다.' });
  const sql = 'DELETE FROM `댓글` WHERE 댓글ID = ? AND 회원ID = ?';
  db.query(sql, [req.params.id, 회원ID], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(403).json({ error: '삭제 권한이 없습니다.' });
    res.json({ affectedRows: result.affectedRows });
  });
});


// --- 좋아요 (Likes) API ---
app.post('/api/likes', (req, res) => {
  const { 게시글ID, 회원ID } = req.body;
  const sql = 'INSERT IGNORE INTO `좋아요` (게시글ID, 회원ID) VALUES (?, ?)';
  db.query(sql, [게시글ID, 회원ID], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ 좋아요ID: result.insertId });
  });
});

app.delete('/api/likes', (req, res) => {
  const { 게시글ID, 회원ID } = req.body;
  const sql = 'DELETE FROM `좋아요` WHERE 게시글ID = ? AND 회원ID = ?';
  db.query(sql, [게시글ID, 회원ID], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ affectedRows: result.affectedRows });
  });
});

app.get('/api/likes/status', (req, res) => {
  const { 게시글ID, 회원ID } = req.query;
  const sql = 'SELECT 좋아요ID FROM `좋아요` WHERE 게시글ID = ? AND 회원ID = ?';
  db.query(sql, [게시글ID, 회원ID], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ liked: rows.length > 0 });
  });
});


// --- 마이페이지 (MyPage) API ---
app.get('/api/users/:userId/stats', (req, res) => {
  const userId = req.params.userId;
  const sqlPosts = 'SELECT COUNT(*) as totalPosts FROM 게시글 WHERE 회원ID = ?';
  const sqlComments = 'SELECT COUNT(*) as totalComments FROM 댓글 WHERE 회원ID = ?';
  const sqlLikes = 'SELECT COUNT(*) as totalLikes FROM 좋아요 l JOIN 게시글 p ON l.게시글ID = p.게시글ID WHERE p.회원ID = ?';

  Promise.all([
    new Promise((resolve, reject) => db.query(sqlPosts, [userId], (err, res) => err ? reject(err) : resolve(res[0].totalPosts))),
    new Promise((resolve, reject) => db.query(sqlComments, [userId], (err, res) => err ? reject(err) : resolve(res[0].totalComments))),
    new Promise((resolve, reject) => db.query(sqlLikes, [userId], (err, res) => err ? reject(err) : resolve(res[0].totalLikes)))
  ]).then(([totalPosts, totalComments, totalLikes]) => {
    res.json({ totalPosts, totalComments, totalLikes });
  }).catch(err => {
    res.status(500).json({ error: err.message });
  });
});

app.get('/api/users/:userId/posts', (req, res) => {
  const sql = `
    SELECT p.게시글ID, p.제목, p.작성일, p.별점, 
           (SELECT COUNT(*) FROM 댓글 WHERE 게시글ID = p.게시글ID) as 댓글수,
           (SELECT COUNT(*) FROM 좋아요 WHERE 게시글ID = p.게시글ID) as 좋아요수
    FROM 게시글 p WHERE p.회원ID = ? ORDER BY p.작성일 DESC;
  `;
  db.query(sql, [req.params.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/users/:userId/comments', (req, res) => {
  const sql = `
    SELECT c.댓글ID, c.내용, c.작성일, p.제목 as 게시글제목, p.별점
    FROM 댓글 c JOIN 게시글 p ON c.게시글ID = p.게시글ID
    WHERE c.회원ID = ? ORDER BY c.작성일 DESC;
  `;
  db.query(sql, [req.params.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});


// --- 서버 실행 ---
app.listen(5050, () => {
  console.log('✅ Backend server is running on http://localhost:5050');
});

