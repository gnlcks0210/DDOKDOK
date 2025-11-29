import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { MessageCircle, Star, Search, PlusCircle, Clock, BookOpen, ThumbsUp } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import apiClient from '../api';
import { User as AppUser } from '../App';
import { timeAgo } from '../utils/timeAgo';

// likedByCurrentUser 속성을 포함한 최종 Post 타입
interface ReviewPost {
  게시글ID: number;
  제목: string;
  내용: string;
  별점: number | null;
  작성일: string;
  닉네임: string;
  댓글수: number;
  좋아요수: number;
  likedByCurrentUser: 0 | 1;
}

interface ReviewBoardProps {
  setCurrentPage: (page: string) => void;
  currentUser: AppUser | null;
  onViewDetail: (postId: number) => void;
}

export function ReviewBoard({ setCurrentPage, currentUser, onViewDetail }: ReviewBoardProps) {
  const [reviews, setReviews] = useState<ReviewPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [filterRating, setFilterRating] = useState('all');
  const isLoggedIn = currentUser !== null;

  const fetchReviews = async () => {
    try {
      const response = await apiClient.get<ReviewPost[]>('/posts', {
        params: { userId: currentUser?.회원ID },
      });
      setReviews(response.data.filter((post: any) => post.별점 !== null));
    } catch (err) {
      setError("리뷰를 불러오는 데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchReviews();
  }, [currentUser]);

  // [핵심 기능] '도움이 됐어요' 상태를 실시간으로 변경하는 토글 함수
  const handleToggleLike = async (e: React.MouseEvent, postId: number) => {
    e.stopPropagation(); // Card의 onClick(상세페이지 이동) 이벤트가 실행되는 것을 막습니다.
    if (!currentUser) {
      alert('로그인이 필요합니다.');
      setCurrentPage('login');
      return;
    }
    
    const reviewToUpdate = reviews.find(p => p.게시글ID === postId);
    if (!reviewToUpdate) return;

    const isCurrentlyLiked = reviewToUpdate.likedByCurrentUser === 1;
    const originalReviews = [...reviews]; // 실패 시 복구를 위한 원본 상태 저장

    // 1. UI를 즉시 변경 (낙관적 업데이트)
    setReviews(reviews.map(p => 
      p.게시글ID === postId 
        ? { ...p, 
            likedByCurrentUser: isCurrentlyLiked ? 0 : 1, 
            좋아요수: p.좋아요수 + (isCurrentlyLiked ? -1 : 1) 
          } 
        : p
    ));

    // 2. 서버에 API 요청
    try {
      if (isCurrentlyLiked) {
        await apiClient.delete('/likes', { data: { 게시글ID: postId, 회원ID: currentUser.회원ID } });
      } else {
        await apiClient.post('/likes', { 게시글ID: postId, 회원ID: currentUser.회원ID });
      }
    } catch (err) {
      alert('좋아요 처리에 실패했습니다. 다시 시도해주세요.');
      // 3. 실패 시 UI를 원래대로 복구
      setReviews(originalReviews);
    }
  };

  const sortedAndFilteredReviews = useMemo(() => {
    let filtered = reviews.filter(review => {
      const matchesSearch = review.제목.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRating = filterRating === 'all' || (review.별점 !== null && review.별점.toString() === filterRating);
      return matchesSearch && matchesRating;
    });
    switch (sortBy) {
      case 'rating-high': return [...filtered].sort((a, b) => (b.별점 || 0) - (a.별점 || 0));
      case 'rating-low': return [...filtered].sort((a, b) => (a.별점 || 0) - (b.별점 || 0));
      case 'comments': return [...filtered].sort((a, b) => b.댓글수 - a.댓글수);
      default: return [...filtered].sort((a, b) => new Date(b.작성일).getTime() - new Date(a.작성일).getTime());
    }
  }, [reviews, searchTerm, sortBy, filterRating]);

  if (loading) return <div className="text-center py-20">로딩 중...</div>;
  if (error) return <div className="text-center py-20 text-destructive">{error}</div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">요약 & 별점</h1>
          <p className="text-muted-foreground">다른 독자들의 솔직한 리뷰를 확인해보세요</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="책 제목으로 검색..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 bg-input-background" />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}><SelectTrigger><SelectValue placeholder="정렬" /></SelectTrigger><SelectContent><SelectItem value="latest">최신순</SelectItem><SelectItem value="rating-high">별점 높은 순</SelectItem><SelectItem value="rating-low">별점 낮은 순</SelectItem><SelectItem value="comments">댓글 많은 순</SelectItem></SelectContent></Select>
          <Select value={filterRating} onValueChange={setFilterRating}><SelectTrigger><SelectValue placeholder="별점 필터" /></SelectTrigger><SelectContent><SelectItem value="all">전체 별점</SelectItem>{[5, 4, 3, 2, 1].map(r => <SelectItem key={r} value={String(r)}>{'⭐'.repeat(r)}</SelectItem>)}</SelectContent></Select>
        </div>
        <div className="mb-6"><Button onClick={() => isLoggedIn ? setCurrentPage('review-write') : setCurrentPage('login')} className="bg-primary hover:bg-primary/90"><PlusCircle className="mr-2 h-4 w-4" />요약 작성하기</Button></div>
        <div className="space-y-6">
          {sortedAndFilteredReviews.map((review) => (
            <Card key={review.게시글ID} onClick={() => onViewDetail(review.게시글ID)} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2"><BookOpen className="h-4 w-4 text-primary" /><CardTitle className="text-xl hover:text-primary transition-colors">{review.제목}</CardTitle></div>
                    <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => (<Star key={i} className={`h-4 w-4 ${i < (review.별점 || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />))}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><span>{review.닉네임}</span><span>•</span><div className="flex items-center gap-1"><Clock className="h-3 w-3" /><span>{timeAgo(new Date(review.작성일))}</span></div></div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-muted-foreground mb-4 line-clamp-3">{review.내용}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1"><MessageCircle className="h-4 w-4" /><span>{review.댓글수}</span></div>
                    {/* [핵심 수정] '도움이 됐어요' 아이콘을 감싸는 div에 onClick 이벤트를 추가합니다. */}
                    <div onClick={(e) => handleToggleLike(e, review.게시글ID)} className={`flex items-center gap-1 transition-colors z-10 p-1 -m-1 rounded-md hover:bg-primary/10 ${review.likedByCurrentUser ? 'text-primary' : ''}`}>
                      <ThumbsUp className={`h-4 w-4 ${review.likedByCurrentUser ? 'fill-current' : ''}`} />
                      <span>{review.좋아요수}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {sortedAndFilteredReviews.length === 0 && (<div className="text-center py-12"><BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" /><p className="text-muted-foreground">표시할 리뷰가 없습니다.</p></div>)}
        <div className="mt-8 text-center"><Button variant="outline" onClick={() => setCurrentPage('main')}>메인으로 돌아가기</Button></div>
      </div>
    </div>
  );
}

