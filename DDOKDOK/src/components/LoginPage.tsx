import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import apiClient from '../api'; // axios 인스턴스 import

// --- TYPE DEFINITIONS ---
// App.tsx로부터 전달받을 User 객체의 타입을 명시합니다.
interface User {
  회원ID: number;
  이메일: string;
  닉네임: string;
  프로필이미지?: string;
  생성일: string;
}

// --- PROPS DEFINITION (Updated) ---
interface LoginPageProps {
  setCurrentPage: (page: string) => void;
  // setIsLoggedIn 대신 setCurrentUser를 받습니다.
  setCurrentUser: (user: User) => void;
}

// --- COMPONENT ---
export function LoginPage({ setCurrentPage, setCurrentUser }: LoginPageProps) {
  // --- STATE MANAGEMENT ---
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nickname: '',
    confirmPassword: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- FORM SUBMISSION HANDLER (API-connected) ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    if (isSignUp) {
      // -- 회원가입 로직 --
      if (formData.password !== formData.confirmPassword) {
        setError('비밀번호가 일치하지 않습니다.');
        setIsSubmitting(false);
        return;
      }
      try {
        await apiClient.post('/users/register', {
          이메일: formData.email,
          비밀번호: formData.password,
          닉네임: formData.nickname,
        });
        alert('회원가입이 완료되었습니다! 이제 로그인해주세요.');
        setIsSignUp(false); // 로그인 폼으로 전환
      } catch (err: any) {
        setError(err.response?.data?.error || '회원가입 중 오류가 발생했습니다.');
      }
    } else {
      // -- 로그인 로직 --
      try {
        const response = await apiClient.post('/users/login', {
          이메일: formData.email,
          비밀번호: formData.password,
        });
        setCurrentUser(response.data); // App.tsx의 상태를 업데이트
        setCurrentPage('main'); // 메인 페이지로 이동
      } catch (err: any) {
        setError(err.response?.data?.error || '이메일 또는 비밀번호가 올바르지 않습니다.');
      }
    }
    setIsSubmitting(false);
  };

  const handleKakaoLogin = () => {
    const KAKAO_REST_API_KEY = '5a777b11eab41656cb3974b27e9ddfbe';
    const KAKAO_REDIRECT_URI = 'http://localhost:5173';
    
    // 사용자를 카카오 인증 서버로 리디렉션합니다.
    window.location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${KAKAO_REST_API_KEY}&redirect_uri=${KAKAO_REDIRECT_URI}&response_type=code`;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="h-10 w-10 text-primary" />
            <span className="text-3xl font-bold text-primary">똑독</span>
          </div>
          <p className="text-muted-foreground">효율적인 독서의 새로운 경험</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-center">{isSignUp ? '회원가입' : '로그인'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* --- 에러 메시지 표시 --- */}
              {error && <p className="text-sm text-center text-destructive">{error}</p>}
              
              <div className="space-y-2">
                <Label htmlFor="email">이메일</Label>
                <Input id="email" type="email" placeholder="example@email.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="bg-input-background"/>
              </div>

              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="nickname">닉네임</Label>
                  <Input id="nickname" placeholder="닉네임을 입력하세요" value={formData.nickname} onChange={(e) => setFormData({ ...formData, nickname: e.target.value })} required className="bg-input-background" />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">비밀번호</Label>
                <Input id="password" type="password" placeholder="비밀번호를 입력하세요" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required className="bg-input-background" />
              </div>

              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">비밀번호 확인</Label>
                  <Input id="confirmPassword" type="password" placeholder="비밀번호를 다시 입력하세요" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} required className="bg-input-background" />
                </div>
              )}

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isSubmitting}>
                {isSubmitting ? '처리 중...' : (isSignUp ? '회원가입' : '로그인')}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><Separator className="w-full" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">또는</span></div>
            </div>

            <Button type="button" className="w-full bg-[#FEE500] hover:bg-[#FDD835] text-black border-[#FEE500] hover:border-[#FDD835]" onClick={handleKakaoLogin}>
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="#3C1E1E"><path d="M12 3C6.477 3 2 6.253 2 10.476c0 2.694 1.745 5.067 4.397 6.467l-1.101 4.059a.5.5 0 0 0 .8.59L12 17.5c4.523 0 8-3.253 8-7.024C20 6.253 17.523 3 12 3Z"/></svg>
              카카오로 로그인
            </Button>

            <div className="text-center">
              <Button type="button" variant="ghost" onClick={() => { setIsSignUp(!isSignUp); setError(null); }} className="text-primary hover:text-primary/80">
                {isSignUp ? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입'}
              </Button>
            </div>

            <div className="text-center">
              <Button type="button" variant="ghost" onClick={() => setCurrentPage('main')} className="text-muted-foreground hover:text-foreground">
                메인으로 돌아가기
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
