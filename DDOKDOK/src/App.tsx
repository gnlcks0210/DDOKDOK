// // [핵심 수정] useState를 react로부터 import하는 구문을 추가/확인합니다.
// import { useState } from 'react';
// import { Header } from './components/Header';
// import { MainPage } from './components/MainPage';
// import { LoginPage } from './components/LoginPage';
// import { BookClubBoard } from './components/BookClubBoard';
// import { BookClubWrite } from './components/BookClubWrite';
// import { ReviewBoard } from './components/ReviewBoard';
// import { ReviewWrite } from './components/ReviewWrite';
// import { MyPage } from './components/MyPage';
// import { PostDetail } from './components/PostDetail';
// import { ProfileEditPage } from './components/ProfileEditPage';

// // User 타입 정의는 변경 없습니다.
// export interface User {
//   회원ID: number; 이메일: string; 닉네임: string;
//   프로필이미지?: string; 생성일: string;
// }

// export default function App() {
//   // 이제 이 부분은 오류 없이 정상적으로 작동합니다.
//   const [currentPage, setCurrentPage] = useState('main');
//   const [currentUser, setCurrentUser] = useState<User | null>(null);
//   const [selectedPostId, setSelectedPostId] = useState<number | null>(null);

//   const handleLogout = () => {
//     setCurrentUser(null);
//     setCurrentPage('main');
//   };

//   const handleViewPostDetail = (postId: number) => {
//     setSelectedPostId(postId);
//     setCurrentPage('post-detail');
//   };

//   const handleProfileUpdate = (updatedUser: User) => {
//     setCurrentUser(updatedUser);
//   };

//   const renderPage = () => {
//     switch (currentPage) {
//       case 'login':
//         return <LoginPage setCurrentPage={setCurrentPage} setCurrentUser={setCurrentUser} />;
      
//       case 'profile-edit':
//         return <ProfileEditPage setCurrentPage={setCurrentPage} currentUser={currentUser} onProfileUpdate={handleProfileUpdate} />;

//       case 'post-detail':
//         if (selectedPostId === null) {
//           setCurrentPage('main');
//           return null;
//         }
//         return <PostDetail setCurrentPage={setCurrentPage} currentUser={currentUser} postId={selectedPostId} />;
      
//       case 'bookclub':
//         return <BookClubBoard setCurrentPage={setCurrentPage} currentUser={currentUser} onViewDetail={handleViewPostDetail} />;

//       case 'reviews':
//         return <ReviewBoard setCurrentPage={setCurrentPage} currentUser={currentUser} onViewDetail={handleViewPostDetail} />;
      
//       case 'bookclub-write':
//         return <BookClubWrite setCurrentPage={setCurrentPage} currentUser={currentUser} />;

//       case 'review-write':
//         return <ReviewWrite setCurrentPage={setCurrentPage} currentUser={currentUser} />;
        
//       case 'mypage':
//         return <MyPage setCurrentPage={setCurrentPage} currentUser={currentUser} />;

//       case 'main':
//       default:
//         return <MainPage setCurrentPage={setCurrentPage} currentUser={currentUser} onViewDetail={handleViewPostDetail} />;
//     }
//   };

//   return (
//     <div className="min-h-screen bg-background">
//       {currentPage !== 'login' && (
//         <Header 
//           currentPage={currentPage}
//           setCurrentPage={setCurrentPage}
//           currentUser={currentUser} 
//           handleLogout={handleLogout}
//         />
//       )}
//       {renderPage()}
//     </div>
//   );
// }

import { useState, useEffect } from 'react'; // useEffect를 import합니다.
import { Header } from './components/Header';
import { MainPage } from './components/MainPage';
import { LoginPage } from './components/LoginPage';
import { BookClubBoard } from './components/BookClubBoard';
import { BookClubWrite } from './components/BookClubWrite';
import { ReviewBoard } from './components/ReviewBoard';
import { ReviewWrite } from './components/ReviewWrite';
import { MyPage } from './components/MyPage';
import { PostDetail } from './components/PostDetail';
import { ProfileEditPage } from './components/ProfileEditPage';
// [신규] 카카오 리디렉션 핸들러를 import 합니다.
import { KakaoRedirectHandler } from './components/KakaoRedirectHandler';

// User 타입 정의는 변경 없습니다.
export interface User {
  회원ID: number;
  이메일: string;
  닉네임: string;
  프로필이미지?: string;
  생성일: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('main');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);

  // [신규] 앱이 처음 실행될 때 URL에 '인가 코드'가 있는지 확인합니다.
  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    // URL에 'code' 파라미터가 있으면 카카오 로그인 처리를 위한 페이지로 설정합니다.
    if (code) {
      setCurrentPage('kakao-redirect');
    }
  }, []); // 빈 배열을 전달하여 앱이 처음 로드될 때 한 번만 실행되도록 합니다.

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('main');
  };

  const handleViewPostDetail = (postId: number) => {
    setSelectedPostId(postId);
    setCurrentPage('post-detail');
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  const renderPage = () => {
    switch (currentPage) {
      // [신규] 'kakao-redirect' 명령을 받았을 때 KakaoRedirectHandler를 보여줍니다.
      case 'kakao-redirect':
        return <KakaoRedirectHandler setCurrentPage={setCurrentPage} setCurrentUser={setCurrentUser} />;

      case 'login':
        return <LoginPage setCurrentPage={setCurrentPage} setCurrentUser={setCurrentUser} />;
      
      case 'profile-edit':
        return <ProfileEditPage setCurrentPage={setCurrentPage} currentUser={currentUser} onProfileUpdate={handleProfileUpdate} />;

      case 'post-detail':
        if (selectedPostId === null) {
          setCurrentPage('main');
          return null;
        }
        return <PostDetail setCurrentPage={setCurrentPage} currentUser={currentUser} postId={selectedPostId} />;
      
      case 'bookclub':
        return <BookClubBoard setCurrentPage={setCurrentPage} currentUser={currentUser} onViewDetail={handleViewPostDetail} />;

      case 'reviews':
        return <ReviewBoard setCurrentPage={setCurrentPage} currentUser={currentUser} onViewDetail={handleViewPostDetail} />;
      
      case 'bookclub-write':
        return <BookClubWrite setCurrentPage={setCurrentPage} currentUser={currentUser} />;

      case 'review-write':
        return <ReviewWrite setCurrentPage={setCurrentPage} currentUser={currentUser} />;
        
      case 'mypage':
        return <MyPage setCurrentPage={setCurrentPage} currentUser={currentUser} />;

      case 'main':
      default:
        return <MainPage setCurrentPage={setCurrentPage} currentUser={currentUser} onViewDetail={handleViewPostDetail} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {currentPage !== 'login' && currentPage !== 'kakao-redirect' && (
        <Header 
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          currentUser={currentUser} 
          handleLogout={handleLogout}
        />
      )}
      {renderPage()}
    </div>
  );
}

