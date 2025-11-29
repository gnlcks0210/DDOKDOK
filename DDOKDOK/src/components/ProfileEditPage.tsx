import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useState, useEffect } from 'react';
import apiClient from '../api';
import { User as AppUser } from '../App';

// --- PROPS DEFINITION ---
// App.tsx로부터 필요한 함수와 데이터를 받습니다.
interface ProfileEditPageProps {
  setCurrentPage: (page: string) => void;
  currentUser: AppUser | null;
  onProfileUpdate: (user: AppUser) => void; // 프로필 업데이트 성공 시 App.tsx에 알리는 함수
}

// --- COMPONENT ---
export function ProfileEditPage({ setCurrentPage, currentUser, onProfileUpdate }: ProfileEditPageProps) {
  // --- STATE MANAGEMENT ---
  // 폼 입력 값을 관리하는 상태
  const [formData, setFormData] = useState({
    nickname: currentUser?.닉네임 || '',
    email: currentUser?.이메일 || '',
    password: '',
    confirmPassword: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- SECURITY GUARD ---
  // 비로그인 사용자가 이 페이지에 접근하는 것을 막습니다.
  useEffect(() => {
    if (!currentUser) {
      alert('로그인이 필요한 페이지입니다.');
      setCurrentPage('login');
    }
  }, [currentUser, setCurrentPage]);

  // --- FORM SUBMISSION HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    // 새 비밀번호를 입력한 경우, 일치하는지 확인합니다.
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('새 비밀번호가 일치하지 않습니다.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    // [핵심] 실제로 변경된 내용만 골라서 payload 객체를 만듭니다.
    const payload: { 닉네임?: string; 이메일?: string; 비밀번호?: string } = {};
    if (formData.nickname !== currentUser.닉네임) payload.닉네임 = formData.nickname;
    if (formData.email !== currentUser.이메일) payload.이메일 = formData.email;
    if (formData.password) payload.비밀번호 = formData.password;

    // 변경된 내용이 없으면 API를 호출하지 않습니다.
    if (Object.keys(payload).length === 0) {
      alert('변경된 내용이 없습니다.');
      setIsSubmitting(false);
      return;
    }

    try {
      // 백엔드에 수정 요청(PUT)을 보냅니다.
      const response = await apiClient.put(`/users/${currentUser.회원ID}`, payload);
      // 성공 시, App.tsx의 currentUser 상태를 최신 정보로 업데이트합니다.
      onProfileUpdate(response.data);
      alert('프로필이 성공적으로 수정되었습니다.');
      setCurrentPage('mypage'); // 마이페이지로 복귀
    } catch (err: any) {
      setError(err.response?.data?.error || '프로필 수정에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // currentUser가 로드되기 전에는 아무것도 보여주지 않습니다.
  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-lg px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">프로필 수정</h1>
          <p className="text-muted-foreground">회원 정보를 수정할 수 있습니다.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>정보 수정</CardTitle>
          </CardHeader>
          <CardContent>
            {error && <p className="mb-4 text-center text-sm text-destructive">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="nickname">닉네임</Label>
                <Input id="nickname" value={formData.nickname} onChange={e => setFormData({...formData, nickname: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">이메일</Label>
                <Input id="email" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">새 비밀번호 (선택 사항)</Label>
                <Input id="password" type="password" placeholder="변경할 경우에만 입력하세요" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">새 비밀번호 확인</Label>
                <Input id="confirmPassword" type="password" placeholder="비밀번호를 다시 한번 입력하세요" value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} />
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? '수정 중...' : '수정 완료'}
                </Button>
                <Button type="button" variant="outline" className="flex-1" onClick={() => setCurrentPage('mypage')}>
                  취소
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

