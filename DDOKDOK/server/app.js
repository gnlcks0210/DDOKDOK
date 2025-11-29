require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-this-session-secret',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const indexRouter = require('../src/routes/index');
const authRouter = require('../src/routes/auth');
const bookclubRouter = require('../src/routes/bookclub');
const reviewRouter = require('../src/routes/review');
const userRouter = require('../src/routes/user');

app.use('/', indexRouter);
app.use('/auth', authRouter);
app.use('/bookclub', bookclubRouter);
app.use('/review', reviewRouter);
app.use('/user', userRouter);

// Error handling
app.use((req, res, next) => {
  res.status(404).render('error', { 
    title: '페이지를 찾을 수 없습니다',
    message: '요청하신 페이지가 존재하지 않습니다.',
    error: {}
  });
});

app.use((err, req, res, next) => {
  res.status(err.status || 500).render('error', {
    title: '서버 오류',
    message: err.message,
    error: req.app.get('env') === 'development' ? err : {}
  });
});

app.listen(PORT, () => {
  console.log(`똑독 서버가 포트 ${PORT}에서 실행중입니다.`);
});

module.exports = app;