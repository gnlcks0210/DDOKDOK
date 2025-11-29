import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { useState } from 'react';
import apiClient from '../api'; // 백엔드 연동을 위한 axios 인스턴스

// --- TYPE DEFINITIONS ---
// 부모 컴포넌트로부터 받아올 로그인된 사용자 정보의 타입
interface User {
  회원ID: number;
  닉네임: string;
  // 필요한 경우 다른 사용자 정보 추가
}

// --- PROPS DEFINITION ---
interface BookClubWriteProps {
  setCurrentPage: (page: string) => void;
  currentUser: User | null; // 로그인한 사용자 정보를 prop으로 받음
}

// --- COMPONENT ---
export function BookClubWrite({ setCurrentPage, currentUser }: BookClubWriteProps) {
  // --- STATE MANAGEMENT ---
  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false); // 제출 중 상태
  const [error, setError] = useState<string | null>(null);   // 에러 메시지 상태

  // --- FORM SUBMISSION HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 로그인하지 않은 경우 제출 방지 (보안 강화)
    if (!currentUser) {
      setError("글을 작성하려면 로그인이 필요합니다.");
      return;
    }

    // 제목이나 내용이 비어있는 경우 제출 방지
    if (!formData.title.trim() || !formData.content.trim()) {
      setError("제목과 내용을 모두 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // 백엔드 API에 POST 요청 (/api/posts)
      await apiClient.post('/posts', {
        회원ID: currentUser.회원ID,
        제목: formData.title,
        내용: formData.content,
        // 별점 기능이 있다면 여기에 추가: 별점: rating
      });

      // 성공 시 게시판 페이지로 이동
      setCurrentPage('bookclub');

    } catch (err) {
      setError('게시글 등록에 실패했습니다. 다시 시도해주세요.');
      console.error(err);
    } finally {
      setIsSubmitting(false); // 제출 상태 종료
    }
  };

  // --- RENDER LOGIC ---
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">북클럽 글쓰기</h1>
          <p className="text-muted-foreground">다른 독서가들과 나누고 싶은 이야기를 적어보세요</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>새 게시글 작성</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 제목 입력 */}
              <div className="space-y-2">
                <Label htmlFor="title">제목 *</Label>
                <Input
                  id="title"
                  placeholder="게시글 제목을 입력하세요"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="bg-input-background"
                />
              </div>

              {/* 본문 입력 */}
              <div className="space-y-2">
                <Label htmlFor="content">본문 *</Label>
                <Textarea
                  id="content"
                  placeholder="독서에 관한 생각이나 토론하고 싶은 주제를 자유롭게 작성해주세요..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                  className="min-h-[300px] bg-input-background resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  다른 독서가들과 건전한 토론을 위해 예의를 지켜주세요.
                </p>
              </div>

              {/* 에러 메시지 표시 */}
              {error && <p className="text-sm text-red-500">{error}</p>}

              {/* 버튼 */}
              <div className="flex gap-4 pt-4">
                <Button
                  type="submit"
                  className="bg-primary hover:bg-primary/90 flex-1"
                  disabled={isSubmitting || !formData.title.trim() || !formData.content.trim()}
                >
                  {isSubmitting ? '등록 중...' : '게시글 등록'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentPage('bookclub')}
                  className="flex-1"
                >
                  취소
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* 작성 팁 */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">✏️ 작성 팁</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>• 구체적이고 명확한 제목을 작성해주세요</p>
            <p>• 토론을 유도할 수 있는 질문이나 의견을 포함해보세요</p>
            <p>• 스포일러가 있는 내용은 미리 안내해주세요</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
