// import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
// import { Button } from './ui/button';
// import { Badge } from './ui/badge';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
// import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
// import { Edit, MessageCircle, Star, Heart, Calendar, Trash2 } from 'lucide-react';
// import { useState, useEffect } from 'react';
// import apiClient from '../api';
// import { timeAgo } from '../utils/timeAgo';
// import { User as AppUser } from '../App';

// // --- TYPE DEFINITIONS ---
// interface UserStats {
//   totalPosts: number;
//   totalComments: number;
//   totalLikes: number;
// }
// interface UserPost {
//   게시글ID: number;
//   제목: string;
//   작성일: string;
//   별점: number | null;
//   댓글수: number;
//   좋아요수: number;
// }
// interface UserComment {
//   댓글ID: number;
//   내용: string;
//   작성일: string;
//   게시글제목: string;
//   별점: number | null;
// }

// interface MyPageProps {
//   setCurrentPage: (page: string) => void;
//   currentUser: AppUser | null;
// }

// export function MyPage({ setCurrentPage, currentUser }: MyPageProps) {
//   const [stats, setStats] = useState<UserStats | null>(null);
//   const [myPosts, setMyPosts] = useState<UserPost[]>([]);
//   const [myComments, setMyComments] = useState<UserComment[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const fetchMyPageData = async () => {
//     if (!currentUser) return;
//     try {
//       setLoading(true);
//       const [statsRes, postsRes, commentsRes] = await Promise.all([
//         apiClient.get(`/users/${currentUser.회원ID}/stats`),
//         apiClient.get(`/users/${currentUser.회원ID}/posts`),
//         apiClient.get(`/users/${currentUser.회원ID}/comments`),
//       ]);
//       setStats(statsRes.data);
//       setMyPosts(postsRes.data);
//       setMyComments(commentsRes.data);
//     } catch (err) {
//       setError("내 정보를 불러오는 데 실패했습니다.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (!currentUser) {
//       setError("로그인 정보가 없습니다.");
//       setLoading(false);
//       return;
//     }
//     fetchMyPageData();
//   }, [currentUser]);

//   const handleDeletePost = async (postId: number) => {
//     if (!currentUser || !confirm('정말로 이 글을 삭제하시겠습니까?')) return;
//     try {
//       await apiClient.delete(`/posts/${postId}`, { data: { 회원ID: currentUser.회원ID } });
//       setMyPosts(myPosts.filter(p => p.게시글ID !== postId));
//     } catch (err) {
//       alert('글 삭제에 실패했습니다.');
//     }
//   };

//   const handleDeleteComment = async (commentId: number) => {
//     if (!currentUser || !confirm('정말로 이 댓글을 삭제하시겠습니까?')) return;
//     try {
//       await apiClient.delete(`/comments/${commentId}`, { data: { 회원ID: currentUser.회원ID } });
//       setMyComments(myComments.filter(c => c.댓글ID !== commentId));
//     } catch (err) {
//       alert('댓글 삭제에 실패했습니다.');
//     }
//   };

//   if (!currentUser) return <div className="text-center py-20"><p>로그인이 필요한 페이지입니다.</p><Button onClick={() => setCurrentPage('login')} className="mt-4">로그인하기</Button></div>;
//   if (loading) return <div className="text-center py-20">로딩 중...</div>;
//   if (error) return <div className="text-center py-20 text-destructive">{error}</div>;

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="container mx-auto max-w-4xl px-4 py-8">
//         {/* 프로필 헤더 (사라지지 않았습니다!) */}
//         <Card className="mb-8">
//           <CardContent className="pt-6">
//             <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
//               <Avatar className="h-24 w-24">
//                 <AvatarImage src={currentUser.프로필이미지 || ''} alt={currentUser.닉네임} />
//                 <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
//                   {currentUser.닉네임.charAt(0)}
//                 </AvatarFallback>
//               </Avatar>
//               <div className="flex-1 text-center md:text-left">
//                 <h1 className="text-2xl font-bold mb-2">{currentUser.닉네임}</h1>
//                 <p className="text-muted-foreground mb-4">{currentUser.이메일}</p>
//                 <div className="grid grid-cols-3 gap-4 mb-4">
//                   <div className="text-center"><div className="text-2xl font-bold text-primary">{stats?.totalPosts ?? 0}</div><div className="text-sm text-muted-foreground">작성한 글</div></div>
//                   <div className="text-center"><div className="text-2xl font-bold text-primary">{stats?.totalComments ?? 0}</div><div className="text-sm text-muted-foreground">작성한 댓글</div></div>
//                   <div className="text-center"><div className="text-2xl font-bold text-primary">{stats?.totalLikes ?? 0}</div><div className="text-sm text-muted-foreground">받은 좋아요</div></div>
//                 </div>
//                 <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-muted-foreground mb-4">
//                   <Calendar className="h-4 w-4" />
//                   <span>{new Date(currentUser.생성일).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })} 가입</span>
//                 </div>
//                 <Button size="sm" className="bg-primary hover:bg-primary/90"><Edit className="mr-2 h-4 w-4" />프로필 수정</Button>
//               </div>
//             </div>
//           </CardContent>
//         </Card>

//         {/* 활동 내역 (사라지지 않았습니다!) */}
//         <Card>
//           <CardHeader><CardTitle>내 활동</CardTitle></CardHeader>
//           <CardContent>
//             <Tabs defaultValue="posts" className="w-full">
//               <TabsList className="grid w-full grid-cols-2">
//                 <TabsTrigger value="posts">작성한 글</TabsTrigger>
//                 <TabsTrigger value="comments">작성한 댓글</TabsTrigger>
//               </TabsList>
              
//               <TabsContent value="posts" className="space-y-4 mt-6">
//                 {myPosts.length > 0 ? myPosts.map((post) => (
//                   <Card key={post.게시글ID} className="hover:shadow-md transition-shadow">
//                     <CardContent className="pt-4 relative">
//                       <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleDeletePost(post.게시글ID)}>
//                         <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
//                       </Button>
//                       <div className="flex-1 pr-10">
//                         <div className="flex items-center gap-2 mb-2">
//                           <Badge variant={post.별점 === null ? 'outline' : 'secondary'} className="text-xs">{post.별점 === null ? '북클럽' : '요약'}</Badge>
//                           <span className="text-sm text-muted-foreground">{timeAgo(new Date(post.작성일))}</span>
//                         </div>
//                         <h3 className="font-semibold mb-2 hover:text-primary transition-colors">{post.제목}</h3>
//                         <div className="flex items-center gap-4 text-sm text-muted-foreground">
//                           <div className="flex items-center gap-1"><MessageCircle className="h-4 w-4" /><span>{post.댓글수}</span></div>
//                           {post.별점 === null ? (
//                             <div className="flex items-center gap-1"><Heart className="h-4 w-4" /><span>{post.좋아요수}</span></div>
//                           ) : (
//                             <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => (<Star key={i} className={`h-3 w-3 ${i < (post.별점 || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />))}</div>
//                           )}
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 )) : <p className="text-center text-sm text-muted-foreground py-4">작성한 글이 없습니다.</p>}
//               </TabsContent>
              
//               <TabsContent value="comments" className="space-y-4 mt-6">
//                 {myComments.length > 0 ? myComments.map((comment) => (
//                   <Card key={comment.댓글ID} className="hover:shadow-md transition-shadow">
//                     <CardContent className="pt-4 relative">
//                       <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleDeleteComment(comment.댓글ID)}>
//                         <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
//                       </Button>
//                       <div className="pr-10">
//                         <div className="flex items-center gap-2 mb-2">
//                           <Badge variant={comment.별점 === null ? 'outline' : 'secondary'} className="text-xs">{comment.별점 === null ? '북클럽' : '요약'}</Badge>
//                           <span className="text-sm text-muted-foreground">{timeAgo(new Date(comment.작성일))}</span>
//                         </div>
//                         <h4 className="font-medium text-sm text-muted-foreground mb-2">"{comment.게시글제목}"에 댓글을 작성했습니다</h4>
//                         <p className="text-sm text-foreground bg-muted/50 p-3 rounded-md">{comment.내용}</p>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 )) : <p className="text-center text-sm text-muted-foreground py-4">작성한 댓글이 없습니다.</p>}
//               </TabsContent>
//             </Tabs>
//           </CardContent>
//         </Card>

//         <div className="mt-8 text-center">
//           <Button variant="outline" onClick={() => setCurrentPage('main')}>메인으로 돌아가기</Button>
//         </div>
//       </div>
//     </div>
//   );
// }

import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Edit, MessageCircle, Star, Heart, Calendar, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import apiClient from '../api';
import { timeAgo } from '../utils/timeAgo';
import { User as AppUser } from '../App';

interface UserStats {
  totalPosts: number;
  totalComments: number;
  totalLikes: number;
}
interface UserPost {
  게시글ID: number;
  제목: string;
  작성일: string;
  별점: number | null;
  댓글수: number;
  좋아요수: number;
}
interface UserComment {
  댓글ID: number;
  내용: string;
  작성일: string;
  게시글제목: string;
  별점: number | null;
}

interface MyPageProps {
  setCurrentPage: (page: string) => void;
  currentUser: AppUser | null;
}

export function MyPage({ setCurrentPage, currentUser }: MyPageProps) {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [myPosts, setMyPosts] = useState<UserPost[]>([]);
  const [myComments, setMyComments] = useState<UserComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMyPageData = async () => {
    if (!currentUser) return;
    try {
      setLoading(true);
      const [statsRes, postsRes, commentsRes] = await Promise.all([
        apiClient.get(`/users/${currentUser.회원ID}/stats`),
        apiClient.get(`/users/${currentUser.회원ID}/posts`),
        apiClient.get(`/users/${currentUser.회원ID}/comments`),
      ]);
      setStats(statsRes.data);
      setMyPosts(postsRes.data);
      setMyComments(commentsRes.data);
    } catch (err) {
      setError("내 정보를 불러오는 데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser) {
      setError("로그인 정보가 없습니다.");
      setLoading(false);
      return;
    }
    fetchMyPageData();
  }, [currentUser]);

  const handleDeletePost = async (postId: number) => {
    if (!currentUser || !confirm('정말로 이 글을 삭제하시겠습니까?')) return;
    try {
      await apiClient.delete(`/posts/${postId}`, { data: { 회원ID: currentUser.회원ID } });
      setMyPosts(prevPosts => prevPosts.filter(p => p.게시글ID !== postId));
    } catch (err) {
      alert('글 삭제에 실패했습니다.');
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!currentUser || !confirm('정말로 이 댓글을 삭제하시겠습니까?')) return;
    try {
      await apiClient.delete(`/comments/${commentId}`, { data: { 회원ID: currentUser.회원ID } });
      setMyComments(prevComments => prevComments.filter(c => c.댓글ID !== commentId));
    } catch (err) {
      alert('댓글 삭제에 실패했습니다.');
    }
  };

  if (!currentUser) return <div className="text-center py-20"><p>로그인이 필요한 페이지입니다.</p><Button onClick={() => setCurrentPage('login')} className="mt-4">로그인하기</Button></div>;
  if (loading) return <div className="text-center py-20">로딩 중...</div>;
  if (error) return <div className="text-center py-20 text-destructive">{error}</div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={currentUser.프로필이미지 || ''} alt={currentUser.닉네임} />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {currentUser.닉네임.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-2xl font-bold mb-2">{currentUser.닉네임}</h1>
                <p className="text-muted-foreground mb-4">{currentUser.이메일}</p>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center"><div className="text-2xl font-bold text-primary">{stats?.totalPosts ?? 0}</div><div className="text-sm text-muted-foreground">작성한 글</div></div>
                  <div className="text-center"><div className="text-2xl font-bold text-primary">{stats?.totalComments ?? 0}</div><div className="text-sm text-muted-foreground">작성한 댓글</div></div>
                  <div className="text-center"><div className="text-2xl font-bold text-primary">{stats?.totalLikes ?? 0}</div><div className="text-sm text-muted-foreground">받은 좋아요</div></div>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-muted-foreground mb-4">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(currentUser.생성일).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })} 가입</span>
                </div>
                {/* [핵심 수정] 버튼에 onClick 이벤트를 추가하여 페이지를 전환합니다. */}
                <Button 
                  size="sm" 
                  className="bg-primary hover:bg-primary/90"
                  onClick={() => setCurrentPage('profile-edit')}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  프로필 수정
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 활동 내역 탭 */}
        <Card>
          <CardHeader><CardTitle>내 활동</CardTitle></CardHeader>
          <CardContent>
            <Tabs defaultValue="posts" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="posts">작성한 글</TabsTrigger>
                <TabsTrigger value="comments">작성한 댓글</TabsTrigger>
              </TabsList>
              
              <TabsContent value="posts" className="space-y-4 mt-6">
                {myPosts.length > 0 ? myPosts.map((post) => (
                  <Card key={post.게시글ID} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4 relative">
                      <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleDeletePost(post.게시글ID)}>
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                      <div className="flex-1 pr-10">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={post.별점 === null ? 'outline' : 'secondary'} className="text-xs">{post.별점 === null ? '북클럽' : '요약'}</Badge>
                          <span className="text-sm text-muted-foreground">{timeAgo(new Date(post.작성일))}</span>
                        </div>
                        <h3 className="font-semibold mb-2 hover:text-primary transition-colors">{post.제목}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1"><MessageCircle className="h-4 w-4" /><span>{post.댓글수}</span></div>
                          {post.별점 === null ? (
                            <div className="flex items-center gap-1"><Heart className="h-4 w-4" /><span>{post.좋아요수}</span></div>
                          ) : (
                            <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => (<Star key={i} className={`h-3 w-3 ${i < (post.별점 || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />))}</div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )) : <p className="text-center text-sm text-muted-foreground py-4">작성한 글이 없습니다.</p>}
              </TabsContent>
              
              <TabsContent value="comments" className="space-y-4 mt-6">
                {myComments.length > 0 ? myComments.map((comment) => (
                  <Card key={comment.댓글ID} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4 relative">
                      <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={() => handleDeleteComment(comment.댓글ID)}>
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                      <div className="pr-10">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={comment.별점 === null ? 'outline' : 'secondary'} className="text-xs">{comment.별점 === null ? '북클럽' : '요약'}</Badge>
                          <span className="text-sm text-muted-foreground">{timeAgo(new Date(comment.작성일))}</span>
                        </div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">"{comment.게시글제목}"에 댓글을 작성했습니다</h4>
                        <p className="text-sm text-foreground bg-muted/50 p-3 rounded-md">{comment.내용}</p>
                      </div>
                    </CardContent>
                  </Card>
                )) : <p className="text-center text-sm text-muted-foreground py-4">작성한 댓글이 없습니다.</p>}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <Button variant="outline" onClick={() => setCurrentPage('main')}>메인으로 돌아가기</Button>
        </div>
      </div>
    </div>
  );
}

