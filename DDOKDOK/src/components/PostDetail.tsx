import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { MessageCircle, Heart, ArrowLeft, Star, ThumbsUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import apiClient from '../api';
import { User as AppUser } from '../App';
import { timeAgo } from '../utils/timeAgo';
import { CommentSection } from './CommentSection';

// --- TYPE DEFINITIONS ---
interface PostDetailData {
  게시글ID: number; 회원ID: number; 닉네임: string; 제목: string;
  내용: string; 작성일: string; 댓글수: number; 좋아요수: number;
  별점: number | null;
}

// --- PROPS DEFINITION ---
interface PostDetailProps {
  setCurrentPage: (page: string) => void;
  currentUser: AppUser | null;
  postId: number;
}

// --- COMPONENT ---
export function PostDetail({ setCurrentPage, currentUser, postId }: PostDetailProps) {
  const [post, setPost] = useState<PostDetailData | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0); // 초기값을 0으로 설정
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPostDetail = async () => {
      try {
        setLoading(true);
        const postRes = await apiClient.get<PostDetailData>(`/posts/${postId}`);
        setPost(postRes.data);
        // [핵심 수정] API로부터 받은 좋아요 수로 상태를 초기화합니다. (NaN 방지)
        setLikeCount(postRes.data.좋아요수 ?? 0); 

        if (currentUser) {
          const likeStatusRes = await apiClient.get('/likes/status', {
            params: { 게시글ID: postId, 회원ID: currentUser.회원ID },
          });
          setIsLiked(likeStatusRes.data.liked);
        }
      } catch (err) { setError('게시글을 불러오는 데 실패했습니다.'); } 
      finally { setLoading(false); }
    };
    if(postId) fetchPostDetail();
  }, [postId, currentUser]);

  const handleLike = async () => {
    if (!currentUser) return;
    try {
      if (isLiked) {
        await apiClient.delete('/likes', { data: { 게시글ID: postId, 회원ID: currentUser.회원ID } });
        setLikeCount(prev => prev - 1);
      } else {
        await apiClient.post('/likes', { 게시글ID: postId, 회원ID: currentUser.회원ID });
        setLikeCount(prev => prev + 1);
      }
      setIsLiked(!isLiked);
    } catch (err) { alert('좋아요 처리에 실패했습니다.'); }
  };
  
  const goBack = () => {
    setCurrentPage(post?.별점 !== null ? 'reviews' : 'bookclub');
  };

  if (loading) return <div className="text-center py-20">게시글을 불러오는 중...</div>;
  if (error || !post) return <div className="text-center py-20 text-destructive">{error || '게시글을 찾을 수 없습니다.'}</div>;

  const isReview = post.별점 !== null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Button variant="ghost" onClick={goBack} className="mb-6"><ArrowLeft className="mr-2 h-4 w-4" />목록으로</Button>
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="text-2xl flex-1">{post.제목}</CardTitle>
              {isReview && (
                <div className="flex items-center gap-1 ml-4">
                  {[...Array(5)].map((_, i) => (<Star key={i} className={`h-6 w-6 ${i < (post.별점 || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />))}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground pt-2">
              <span>{post.닉네임}</span><span>{timeAgo(new Date(post.작성일))}</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none text-foreground whitespace-pre-wrap leading-relaxed py-6 border-y">{post.내용}</div>
            <div className="flex items-center justify-center pt-6 gap-6">
               <div className="flex items-center gap-1 text-muted-foreground"><MessageCircle className="h-4 w-4" /><span>댓글 {post.댓글수}</span></div>
               <Button variant="outline" onClick={handleLike} className={`transition-colors ${isLiked ? 'text-primary border-primary' : ''}`}>
                 {isReview ? <ThumbsUp className={`mr-2 h-4 w-4 ${isLiked ? 'fill-primary' : ''}`} /> : <Heart className={`mr-2 h-4 w-4 ${isLiked ? 'fill-red-500' : ''}`} />}
                 {/* [핵심 수정] 이제 likeCount 상태가 정상적으로 숫자를 표시합니다. */}
                 <span>{isReview ? '도움이 됐어요' : '좋아요'} {likeCount}</span>
               </Button>
            </div>
          </CardContent>
        </Card>
        <CommentSection currentUser={currentUser} postId={postId} postAuthorId={post.회원ID} />
      </div>
    </div>
  );
}

