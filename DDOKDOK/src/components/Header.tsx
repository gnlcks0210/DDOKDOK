import { Search, User, BookOpen } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

// --- TYPE DEFINITION ---
// App.tsx와 일관성을 맞추기 위한 User 타입
interface User {
  회원ID: number;
  닉네임: string;
  // Header에서는 닉네임 정보만 필요합니다.
}

// --- PROPS DEFINITION (Updated) ---
// isLoggedIn, setIsLoggedIn 대신 currentUser와 handleLogout을 받도록 수정
interface HeaderProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  currentUser: User | null;
  handleLogout: () => void;
}

// --- COMPONENT ---
export function Header({ currentPage, setCurrentPage, currentUser, handleLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center justify-between px-6 mx-auto max-w-7xl">
        {/* 로고 (디자인 변경 없음) */}
        <div 
          className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => setCurrentPage('main')}
        >
          <BookOpen className="h-12 w-12 text-primary" />
          <span className="text-3xl font-bold text-primary">똑독</span>
        </div>

        {/* 검색창 (디자인 변경 없음) */}
        {!['bookclub', 'reviews'].includes(currentPage) && (
          <div className="hidden md:flex flex-1 max-w-lg mx-10">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="책 제목, 작가명으로 검색..."
                className="pl-10 bg-input-background border-border"
              />
            </div>
          </div>
        )}

        {/* 프로필/로그인 버튼 (Updated with currentUser) */}
        <div className="flex items-center gap-2">
          {currentUser ? ( // isLoggedIn 대신 currentUser의 존재 여부로 확인
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="lg"
                onClick={() => setCurrentPage('mypage')}
                className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-accent transition-colors"
              >
                <div className="p-2 rounded-full bg-[#e8f5e8]">
                  <User className="h-8 w-8 text-primary" />
                </div>
                {/* '마이페이지' 대신 사용자 닉네임 표시 */}
                <span className="hidden sm:inline">{currentUser.닉네임} 님</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout} // setIsLoggedIn(false) 대신 handleLogout 함수 호출
              >
                로그아웃
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => setCurrentPage('login')}
              variant="ghost"
              size="lg"
              className="p-1 rounded-full hover:bg-accent transition-colors"
            >
              <div className="p-2 rounded-full bg-[#e8f5e8]">
                <User className="h-8 w-8 text-primary" />
              </div>
            </Button>
          )}
        </div>
      </div>

      {/* 모바일 검색창 (디자인 변경 없음) */}
      {!['bookclub', 'reviews'].includes(currentPage) && (
        <div className="md:hidden px-6 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="책 제목, 작가명으로 검색..."
              className="pl-10 bg-input-background border-border"
            />
          </div>
        </div>
      )}
    </header>
  );
}
