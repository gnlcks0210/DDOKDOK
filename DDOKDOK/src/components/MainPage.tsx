import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Star, MessageCircle, Heart, Users, BookOpen, ThumbsUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import apiClient from '../api';
import { timeAgo } from '../utils/timeAgo';
import { User as AppUser } from '../App';

// [수정] 백엔드 응답에 'likedByCurrentUser'가 추가되었습니다.
interface Post {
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

// [수정] App.tsx로부터 상세 보기 함수를 받습니다.
interface MainPageProps {
  setCurrentPage: (page: string) => void;
  currentUser: AppUser | null;
  onViewDetail: (postId: number) => void;
}

// --- COMPONENT ---
export function MainPage({ setCurrentPage, currentUser, onViewDetail }: MainPageProps) {
  const [bookClubPosts, setBookClubPosts] = useState<Post[]>([]);
  const [reviewPosts, setReviewPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMainPageData = async () => {
      try {
        setLoading(true);
        // [수정] API 호출 시 현재 사용자 ID를 함께 보내 '좋아요' 상태를 받아옵니다.
        const response = await apiClient.get<Post[]>('/posts', {
          params: { userId: currentUser?.회원ID },
        });
        const allPosts = response.data;
        
        setBookClubPosts(allPosts.filter(p => p.별점 === null).slice(0, 3));
        setReviewPosts(allPosts.filter(p => p.별점 !== null).slice(0, 3));
        
      } catch (err) {
        setError("데이터를 불러오는 데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };
    fetchMainPageData();
  }, [currentUser]); // 사용자가 로그인/로그아웃할 때마다 데이터를 새로고침합니다.

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <section className="bg-gradient-to-r from-primary/5 to-accent py-4 flex-shrink-0"></section>
      <div className="flex-1 container mx-auto max-w-7xl px-4 py-6 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
          
          {/* 북클럽 섹션 */}
          <section className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <div><h2 className="text-2xl font-bold">최신 북클럽</h2><p className="text-sm text-muted-foreground">이야기를 나눠보세요</p></div>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage('bookclub')}>더 보기</Button>
            </div>
            <Card className="flex-1 flex flex-col"><CardHeader className="pb-3"><div className="flex items-center gap-2"><Users className="h-5 w-5 text-primary" /><CardTitle>북클럽 게시글</CardTitle></div></CardHeader>
              <CardContent className="flex-1 overflow-y-auto pt-0">
                {loading && <div className="text-center p-4">로딩 중...</div>}
                {error && <div className="text-center p-4 text-destructive">{error}</div>}
                <div className="space-y-3">
                  {!loading && !error && bookClubPosts.map((post, index) => (
                    // [수정] 클릭 시 상세 페이지로 이동하는 함수를 연결합니다.
                    <div key={post.게시글ID} onClick={() => onViewDetail(post.게시글ID)} className={`p-3 rounded-lg hover:bg-accent/50 cursor-pointer ${index !== bookClubPosts.length - 1 ? 'border-b' : ''}`}>
                      <h3 className="font-medium mb-1 text-sm">{post.제목}</h3>
                      <div className="flex justify-between text-xs text-muted-foreground mb-2"><span>{post.닉네임}</span><span>{timeAgo(new Date(post.작성일))}</span></div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1"><MessageCircle className="h-3 w-3" /><span>{post.댓글수}</span></div>
                        {/* [수정] '좋아요' 상태에 따라 아이콘 색상이 변경됩니다. */}
                        <div className={`flex items-center gap-1 transition-colors ${post.likedByCurrentUser ? 'text-red-500' : ''}`}>
                          <Heart className={`h-3 w-3 ${post.likedByCurrentUser ? 'fill-current' : ''}`} />
                          <span>{post.좋아요수}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* 요약/별점 섹션 */}
          <section className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <div><h2 className="text-2xl font-bold">최신 요약</h2><p className="text-sm text-muted-foreground">솔직한 리뷰를 확인해보세요</p></div>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage('reviews')}>더 보기</Button>
            </div>
            <Card className="flex-1 flex flex-col"><CardHeader className="pb-3"><div className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /><CardTitle>요약 & 별점</CardTitle></div></CardHeader>
              <CardContent className="flex-1 overflow-y-auto pt-0">
                {loading && <div className="text-center p-4">로딩 중...</div>}
                {error && <div className="text-center p-4 text-destructive">{error}</div>}
                <div className="space-y-3">
                  {!loading && !error && reviewPosts.map((post, index) => (
                    // [수정] 클릭 시 상세 페이지로 이동하는 함수를 연결합니다.
                    <div key={post.게시글ID} onClick={() => onViewDetail(post.게시글ID)} className={`p-3 rounded-lg hover:bg-accent/50 cursor-pointer ${index !== reviewPosts.length - 1 ? 'border-b' : ''}`}>
                      <div className="flex justify-between mb-2"><h3 className="text-sm font-medium">{post.제목}</h3><div className="flex items-center gap-1">{[...Array(5)].map((_, i) => (<Star key={i} className={`h-3 w-3 ${i < (post.별점 || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />))}</div></div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-2"><span>{post.닉네임}</span><span>{timeAgo(new Date(post.작성일))}</span></div>
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{post.내용}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1"><MessageCircle className="h-3 w-3" /><span>{post.댓글수}</span></div>
                        {/* [수정] '도움이 됐어요' 상태에 따라 아이콘 색상이 변경됩니다. */}
                        <div className={`flex items-center gap-1 transition-colors ${post.likedByCurrentUser ? 'text-primary' : ''}`}>
                          <ThumbsUp className={`h-3 w-3 ${post.likedByCurrentUser ? 'fill-current' : ''}`} />
                          <span>{post.좋아요수}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}

