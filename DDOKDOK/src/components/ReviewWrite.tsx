import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Star, BookOpen, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import apiClient from '../api';

// --- TYPE DEFINITIONS ---
interface User {
  회원ID: number;
  닉네임: string;
}

// --- PROPS DEFINITION (Updated) ---
interface ReviewWriteProps {
  setCurrentPage: (page: string) => void;
  currentUser: User | null; // currentUser를 필수로 받음
}

// --- COMPONENT ---
export function ReviewWrite({ setCurrentPage, currentUser }: ReviewWriteProps) {
  // --- STATE MANAGEMENT ---
  const [formData, setFormData] = useState({
    bookTitle: '',
    bookAuthor: '', // Note: This field is not saved in the current DB schema
    content: ''
  });
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- FORM SUBMISSION HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      setError("글을 작성하려면 로그인이 필요합니다.");
      return;
    }

    // 모든 필드가 채워졌는지 확인
    if (!formData.bookTitle.trim() || !formData.bookAuthor.trim() || !formData.content.trim() || rating === 0) {
      setError("모든 필수 항목을 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // API 요청 본문 생성
      const payload = {
        회원ID: currentUser.회원ID,
        제목: formData.bookTitle,
        내용: formData.content,
        별점: rating,
      };

      await apiClient.post('/posts', payload);
      
      // 성공 시 리뷰 게시판으로 이동
      setCurrentPage('reviews');

    } catch (err: any) {
      console.error("Failed to submit review:", err);
      setError(err.response?.data?.error || "요약 등록에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">요약 작성하기</h1>
          <p className="text-muted-foreground">읽은 책에 대한 솔직한 후기와 별점을 남겨보세요</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              새 요약 작성
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bookTitle">책 제목 *</Label>
                  <Input id="bookTitle" placeholder="책 제목을 입력하세요" value={formData.bookTitle} onChange={(e) => setFormData({ ...formData, bookTitle: e.target.value })} required className="bg-input-background" />
                </div>
                <div className="space-y-2">
                  {/* TODO: DB에 '책 저자' 컬럼 추가 후 기능 구현 필요 */}
                  <Label htmlFor="bookAuthor">저자 *</Label>
                  <Input id="bookAuthor" placeholder="저자명을 입력하세요" value={formData.bookAuthor} onChange={(e) => setFormData({ ...formData, bookAuthor: e.target.value })} required className="bg-input-background" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>별점 *</Label>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">{[1, 2, 3, 4, 5].map((star) => (<Star key={star} className={`h-8 w-8 cursor-pointer transition-colors ${star <= (hoverRating || rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-200'}`} onClick={() => setRating(star)} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} />))}</div>
                  <span className="text-sm text-muted-foreground ml-2">{rating > 0 ? `${rating}/5` : '별점을 선택해주세요'}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">요약 및 후기 *</Label>
                <Textarea id="content" placeholder={"책의 내용을 요약하고 개인적인 감상을 자유롭게 작성해주세요.\n\n• 책의 핵심 내용이나 메시지\n• 인상 깊었던 부분\n• 추천 이유나 아쉬운 점\n• 어떤 사람에게 추천하고 싶은지"} value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} required className="min-h-[350px] bg-input-background resize-none" />
                <p className="text-xs text-muted-foreground">스포일러가 포함된 내용은 미리 안내해주세요.</p>
              </div>

              {/* 에러 메시지 표시 */}
              {error && (
                  <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                      <AlertCircle className="h-4 w-4" />
                      <p>{error}</p>
                  </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="bg-primary hover:bg-primary/90 flex-1" disabled={isSubmitting}>
                  {isSubmitting ? '등록 중...' : '요약 등록'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setCurrentPage('reviews')} className="flex-1" disabled={isSubmitting}>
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
