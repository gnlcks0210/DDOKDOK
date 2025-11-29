import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { MessageCircle, MoreVertical, Trash2, Edit } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { useState, useEffect } from 'react';
import apiClient from '../api';
import { User as AppUser } from '../App';
import { timeAgo } from '../utils/timeAgo';

// --- DATA TYPE DEFINITION ---
interface Comment {
  댓글ID: number;
  게시글ID: number;
  회원ID: number;
  닉네임: string;
  내용: string;
  작성일: string;
}

// --- PROPS DEFINITION (FIXED) ---
// PostDetail로부터 받는 모든 props를 정확하게 정의합니다.
interface CommentSectionProps {
  currentUser: AppUser | null;
  postId: number;
  postAuthorId: number; // 게시글 작성자의 ID를 숫자로 받습니다.
}

// --- COMPONENT ---
export function CommentSection({ currentUser, postId, postAuthorId }: CommentSectionProps) {
  // --- STATE MANAGEMENT ---
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState<Comment | null>(null);
  const [editContent, setEditContent] = useState('');

  // --- DATA FETCHING ---
  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Comment[]>(`/comments/${postId}`);
      setComments(response.data);
      setError(null);
    } catch (err) {
      setError('댓글을 불러오는 데 실패했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (postId) {
      fetchComments();
    }
  }, [postId]);

  // --- EVENT HANDLERS ---
  const handleSubmitComment = async () => {
    if (!newComment.trim() || !currentUser) return;
    try {
      await apiClient.post('/comments', {
        게시글ID: postId,
        회원ID: currentUser.회원ID,
        내용: newComment,
      });
      setNewComment('');
      fetchComments();
    } catch (err) {
      alert('댓글 작성에 실패했습니다.');
    }
  };

  const handleDelete = async (commentId: number) => {
    if (!currentUser) return;
    try {
      // confirm() 대신 더 나은 UI/UX를 위한 모달창 구현을 권장합니다.
      await apiClient.delete(`/comments/${commentId}`, {
        data: { 회원ID: currentUser.회원ID },
      });
      fetchComments();
    } catch (err) {
      alert('댓글 삭제에 실패했습니다. 본인의 댓글이 맞는지 확인해주세요.');
    }
  };
  
  const handleStartEdit = (comment: Comment) => {
    setEditingComment(comment);
    setEditContent(comment.내용);
  };
  
  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditContent('');
  };

  const handleConfirmEdit = async () => {
    if (!editContent.trim() || !editingComment || !currentUser) return;
    try {
      await apiClient.put(`/comments/${editingComment.댓글ID}`, {
        내용: editContent,
        회원ID: currentUser.회원ID,
      });
      handleCancelEdit();
      fetchComments();
    } catch (err) {
      alert('댓글 수정에 실패했습니다.');
    }
  };

  // --- RENDER SUB-COMPONENT ---
  const CommentItem = ({ comment }: { comment: Comment }) => (
    <div className="flex gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src="" alt={comment.닉네임} />
        <AvatarFallback className="text-xs bg-primary/10 text-primary">{comment.닉네임.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium">{comment.닉네임}</span>
          {/* [핵심 수정] 닉네임 비교 대신 회원ID를 비교합니다. */}
          {comment.회원ID === postAuthorId && (
            <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded">글쓴이</span>
          )}
          <span className="text-xs text-muted-foreground">{timeAgo(new Date(comment.작성일))}</span>
          
          {currentUser?.회원ID === comment.회원ID && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="ml-auto h-6 w-6 p-0"><MoreVertical className="h-3 w-3" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleStartEdit(comment)}><Edit className="mr-2 h-4 w-4" />수정</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDelete(comment.댓글ID)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />삭제</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        
        {editingComment?.댓글ID === comment.댓글ID ? (
          <div className="space-y-2">
            <Textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="bg-input-background min-h-[80px] resize-none" />
            <div className="flex gap-2"><Button size="sm" onClick={handleConfirmEdit}>수정 완료</Button><Button size="sm" variant="outline" onClick={handleCancelEdit}>취소</Button></div>
          </div>
        ) : (
          <p className="text-sm mb-2 whitespace-pre-wrap">{comment.내용}</p>
        )}
      </div>
    </div>
  );

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 mb-4"><MessageCircle className="h-5 w-5 text-primary" /><h3 className="font-semibold">댓글 {comments.length}개</h3></div>
        {currentUser ? (
          <div className="space-y-3">
            <Textarea placeholder="댓글을 작성해주세요..." value={newComment} onChange={(e) => setNewComment(e.target.value)} className="bg-input-background min-h-[100px] resize-none" />
            <div className="flex justify-end"><Button onClick={handleSubmitComment} disabled={!newComment.trim()} className="bg-primary hover:bg-primary/90">댓글 작성</Button></div>
          </div>
        ) : (<div className="text-center py-8 text-muted-foreground"><p>댓글을 작성하려면 로그인이 필요합니다.</p></div>)}
        
        <div className="mt-6 space-y-6">
          {loading && <p className="text-center py-4">댓글 로딩 중...</p>}
          {error && <p className="text-center py-4 text-destructive">{error}</p>}
          {!loading && !error && comments.map((comment) => (<CommentItem key={comment.댓글ID} comment={comment} />))}
          {!loading && !error && comments.length === 0 && <p className="text-center text-muted-foreground py-4">첫 댓글을 작성해보세요.</p>}
        </div>
      </CardContent>
    </Card>
  );
}

