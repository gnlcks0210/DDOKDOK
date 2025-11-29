import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { MessageCircle, Heart, Search, PlusCircle, Clock } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import apiClient from '../api';
import { User as AppUser } from '../App';
import { timeAgo } from '../utils/timeAgo';

// likedByCurrentUser 속성을 포함한 최종 Post 타입
interface Post {
  게시글ID: number;
  회원ID: number;
  닉네임: string;
  제목: string;
  내용: string;
  작성일: string;
  댓글수: number;
  좋아요수: number;
  별점?: number | null; 
  likedByCurrentUser: 0 | 1;
}

interface BookClubBoardProps {
  setCurrentPage: (page: string) => void;
  currentUser: AppUser | null;
  onViewDetail: (postId: number) => void; 
}

export function BookClubBoard({ setCurrentPage, currentUser, onViewDetail }: BookClubBoardProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const isLoggedIn = currentUser !== null;

  const fetchPosts = async () => {
    try {
      // setLoading(true)는 초기 로딩 시에만 필요할 수 있으므로, 재호출 시에는 빼는 것을 고려할 수 있습니다.
      const response = await apiClient.get<Post[]>('/posts', {
        params: { userId: currentUser?.회원ID },
      });
      setPosts(response.data);
    } catch (err) { 
      setError('게시글을 불러오는 데 실패했습니다.');
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentUser]);

  // [핵심 기능] 좋아요 상태를 실시간으로 변경하는 토글 함수
  const handleToggleLike = async (e: React.MouseEvent, postId: number) => {
    e.stopPropagation(); // Card의 onClick(상세페이지 이동) 이벤트가 실행되는 것을 막습니다.
    if (!currentUser) {
      alert('로그인이 필요합니다.');
      setCurrentPage('login');
      return;
    }
    
    const postToUpdate = posts.find(p => p.게시글ID === postId);
    if (!postToUpdate) return;

    const isCurrentlyLiked = postToUpdate.likedByCurrentUser === 1;
    const originalPosts = [...posts]; // 실패 시 복구를 위한 원본 상태 저장

    // 1. UI를 즉시 변경 (낙관적 업데이트)
    setPosts(posts.map(p => 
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
      setPosts(originalPosts);
    }
  };
  
  const filteredPosts = useMemo(() => {
    const bookClubPostsData = posts.filter(post => post.별점 === null);
    if (!searchTerm) return bookClubPostsData;
    return bookClubPostsData.filter(post =>
      post.제목.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.닉네임.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [posts, searchTerm]);

  if (loading) return <div className="text-center py-20">로딩 중...</div>;
  if (error) return <div className="text-center py-20 text-destructive">{error}</div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">북클럽 게시판</h1>
          <p className="text-muted-foreground">다른 독서가들과 함께 이야기를 나눠보세요</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="제목, 작성자로 검색..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 bg-input-background" />
          </div>
          <Button onClick={() => isLoggedIn ? setCurrentPage('bookclub-write') : setCurrentPage('login')} className="bg-primary hover:bg-primary/90 whitespace-nowrap"><PlusCircle className="mr-2 h-4 w-4" />글쓰기</Button>
        </div>
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <Card key={post.게시글ID} onClick={() => onViewDetail(post.게시글ID)} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg hover:text-primary transition-colors">{post.제목}</CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{post.닉네임}</span><span>•</span>
                  <div className="flex items-center gap-1"><Clock className="h-3 w-3" /><span>{timeAgo(new Date(post.작성일))}</span></div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-muted-foreground mb-4 line-clamp-2">{post.내용}</p>
                <div className="flex items-center justify-end">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1"><MessageCircle className="h-4 w-4" /><span>{post.댓글수}</span></div>
                    {/* [핵심 수정] 좋아요 아이콘을 감싸는 div에 onClick 이벤트를 추가합니다. */}
                    <div onClick={(e) => handleToggleLike(e, post.게시글ID)} className={`flex items-center gap-1 transition-colors z-10 p-1 -m-1 rounded-md hover:bg-red-100 ${post.likedByCurrentUser ? 'text-red-500' : ''}`}>
                      <Heart className={`h-4 w-4 ${post.likedByCurrentUser ? 'fill-current' : ''}`} />
                      <span>{post.좋아요수}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {filteredPosts.length === 0 && (<div className="text-center py-12"><p className="text-muted-foreground">표시할 게시글이 없습니다.</p></div>)}
        <div className="mt-8 text-center"><Button variant="outline" onClick={() => setCurrentPage('main')}>메인으로 돌아가기</Button></div>
      </div>
    </div>
  );
}

