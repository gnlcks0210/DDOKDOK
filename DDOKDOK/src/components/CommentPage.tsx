import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { useState, useEffect } from 'react';
import apiClient from '../api';
import { User as AppUser } from '../App'; // App.tsx의 User 타입을 가져옵니다.
import { timeAgo } from '../utils/timeAgo'; // 시간 유틸리티 함수

// --- TYPE DEFINITIONS ---
// 이 페이지에서 사용할 게시글과 댓글의 타입을 정의합니다.
interface Post {
  게시글ID: number;
  닉네임: string;
  제목: string;
  내용: string;
  작성일: string;
}

interface Comment {
  댓글ID: number;
  닉네임: string;
  내용: string;
  작성일: string;
}

// --- PROPS DEFINITION (FIXED) ---
interface CommentPageProps {
  setCurrentPage: (page: string) => void;
  currentUser: AppUser | null;
  postId: number; // App.tsx로부터 게시글 ID를 받도록 수정합니다.
}

// --- COMPONENT ---
export function CommentPage({ setCurrentPage, currentUser, postId }: CommentPageProps) {
  // --- STATE MANAGEMENT ---
  const [post, setPost] = useState<Post | null>(null); // 게시글 정보를 담을 상태
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const isLoggedIn = currentUser !== null;

  // --- DATA FETCHING ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // 게시글 정보와 댓글 목록을 동시에 요청하여 더 빠르게 로드합니다.
        const [postResponse, commentsResponse] = await Promise.all([
          apiClient.get<Post>(`/posts/${postId}`),
          apiClient.get<Comment[]>(`/comments/${postId}`)
        ]);
        setPost(postResponse.data);
        setComments(commentsResponse.data);
        setError(null);
      } catch (err) {
        setError('페이지 데이터를 불러오는 데 실패했습니다.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [postId]); // postId가 바뀔 때마다 데이터를 새로고침합니다.

  // --- FORM SUBMISSION HANDLER ---
  const handleSubmit = async () => {
    if (!newComment.trim() || !currentUser) return;
    try {
      await apiClient.post('/comments', {
        게시글ID: postId,
        회원ID: currentUser.회원ID,
        내용: newComment,
      });
      setNewComment('');
      // 댓글 등록 후 댓글 목록만 다시 불러옵니다.
      const response = await apiClient.get<Comment[]>(`/comments/${postId}`);
      setComments(response.data);
    } catch (err) {
      alert('댓글 등록에 실패했습니다.');
    }
  };

  // --- RENDER ---
  if (loading) {
    return <div className="flex justify-center items-center h-screen">페이지 로딩 중...</div>;
  }
  if (error || !post) {
    return <div className="flex justify-center items-center h-screen text-red-500">{error || '게시글을 찾을 수 없습니다.'}</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
          
          {/* 좌측: 게시글 영역 (이제 동적으로 렌더링됩니다) */}
          <div className="lg:col-span-2">
            <div className="bg-white border-2 border-gray-800 h-full flex flex-col">
              <div className="bg-gray-100 p-4 border-b-2 border-gray-800">
                <h2 className="text-lg font-medium text-center">게시글</h2>
              </div>
              <div className="flex-1 p-6 overflow-y-auto">
                <h1 className="text-2xl font-bold mb-4">{post.제목}</h1>
                <div className="text-sm text-gray-600 mb-6">
                  <span>{post.닉네임}</span> • <span>{timeAgo(new Date(post.작성일))}</span>
                </div>
                {/* whitespace-pre-wrap을 사용해 개행 문자를 그대로 표시합니다. */}
                <div className="prose max-w-none space-y-4 whitespace-pre-wrap">
                  {post.내용}
                </div>
              </div>
            </div>
          </div>

          {/* 우측: 댓글 영역 (기존 로직과 동일) */}
          <div className="flex flex-col h-full">
            <div className="flex-1 mb-4">
              <div className="bg-sky-200 border-2 border-gray-800 h-full flex flex-col">
                <div className="bg-sky-300 p-3 border-b-2 border-gray-800">
                  <h3 className="font-medium text-center flex-1">댓글 ({comments.length})</h3>
                </div>
                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                  {comments.map(comment => (
                    <div key={comment.댓글ID} className="bg-white p-3 border-2 border-gray-800 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{comment.닉네임}</span>
                        <span className="text-xs text-gray-600">{timeAgo(new Date(comment.작성일))}</span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{comment.내용}</p>
                    </div>
                  ))}
                  {comments.length === 0 && (
                    <p className="text-center text-sm text-gray-500">아직 댓글이 없습니다.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-sky-200 border-2 border-gray-800">
              <div className="bg-sky-300 p-3 border-b-2 border-gray-800">
                <h3 className="font-medium text-center">댓글 작성</h3>
              </div>
              <div className="p-4">
                {isLoggedIn ? (
                  <div className="space-y-3">
                    <Textarea placeholder="댓글을 작성해주세요..." value={newComment} onChange={(e) => setNewComment(e.target.value)} className="min-h-[80px] bg-white border-2 border-gray-800 resize-none"/>
                    <Button onClick={handleSubmit} disabled={!newComment.trim()} className="w-full bg-purple-400 hover:bg-purple-500 text-white border-2 border-gray-800">게시</Button>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-gray-600 mb-3">댓글을 작성하려면 로그인이 필요합니다.</p>
                    <Button onClick={() => setCurrentPage('login')} variant="outline" className="border-2 border-gray-800">로그인하기</Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={() => setCurrentPage('bookclub')} className="border-2 border-gray-800">
            목록으로 돌아가기
          </Button>
        </div>
      </div>
    </div>
  );
}

