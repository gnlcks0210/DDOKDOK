// import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
// import { Button } from './ui/button';
// import { ArrowLeft, Clock, Heart, MessageCircle, User } from 'lucide-react';
// import { CommentSection } from './CommentSection';
// import { User as AppUser } from '../App'; // App.tsx로부터 User 타입을 가져옵니다.

// // --- PROPS DEFINITION (FIXED) ---
// // App.tsx로부터 currentUser를 받도록 수정합니다.
// interface CommentDemoProps {
//   setCurrentPage: (page: string) => void;
//   currentUser: AppUser | null;
// }

// // 데모 페이지에서 사용할 고정된 값들
// const DEMO_POST_ID = 999; // 실제 존재하지 않는 ID로 설정하여 API 호출 방지
// const DEMO_POST_AUTHOR_ID = 1; // 가상의 글쓴이 ID
// const DEMO_POST_AUTHOR_NICKNAME = "독서매니아";

// // --- COMPONENT ---
// export function CommentDemo({ setCurrentPage, currentUser }: CommentDemoProps) {
//   const isLoggedIn = currentUser !== null;

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="container mx-auto max-w-4xl px-4 py-8">
//         {/* 헤더 */}
//         <div className="mb-8">
//           <Button variant="ghost" onClick={() => setCurrentPage('main')} className="mb-4 p-0 h-auto">
//             <ArrowLeft className="mr-2 h-4 w-4" />
//             메인으로 돌아가기
//           </Button>
//           <h1 className="text-3xl font-bold text-foreground mb-2">댓글 시스템 데모</h1>
//           <p className="text-muted-foreground">댓글 작성과 관리 기능을 확인해보세요</p>
//         </div>

//         {/* 가상의 게시글 */}
//         <Card className="shadow-lg mb-8">
//           <CardHeader>
//             <CardTitle className="text-2xl">📚 올해 읽은 책 중 가장 인상 깊었던 책은?</CardTitle>
//             <div className="flex items-center gap-4 text-sm text-muted-foreground">
//               <div className="flex items-center gap-1"><User className="h-4 w-4" /><span>{DEMO_POST_AUTHOR_NICKNAME}</span></div>
//               <div className="flex items-center gap-1"><Clock className="h-4 w-4" /><span>3시간 전</span></div>
//               <div className="flex items-center gap-1"><Heart className="h-4 w-4" /><span>47</span></div>
//               <div className="flex items-center gap-1"><MessageCircle className="h-4 w-4" /><span>12</span></div>
//             </div>
//           </CardHeader>
//           <CardContent>
//             <div className="prose max-w-none">
//               <p>이 페이지는 댓글 기능의 UI와 동작을 보여주기 위한 데모입니다. 실제 데이터와 연동되지는 않습니다.</p>
//             </div>
//           </CardContent>
//         </Card>

//         {/* 로그인 상태 표시 */}
//         <Card className="mb-6">
//           <CardContent className="pt-6">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <div className={`w-3 h-3 rounded-full ${isLoggedIn ? 'bg-green-500' : 'bg-red-500'}`}></div>
//                 <span className="text-sm font-medium">
//                   {isLoggedIn ? `'${currentUser.닉네임}' (으)로 로그인됨` : '현재 로그아웃 상태'}
//                 </span>
//               </div>
//               <Button variant="outline" size="sm" onClick={() => setCurrentPage('login')} disabled={isLoggedIn}>
//                 {isLoggedIn ? '로그인 중' : '로그인하기'}
//               </Button>
//             </div>
//           </CardContent>
//         </Card>

//         {/* CommentSection에 모든 props를 정확하게 전달합니다. */}
//         <CommentSection 
//           currentUser={currentUser} 
//           postId={DEMO_POST_ID}
//           postAuthorId={DEMO_POST_AUTHOR_ID}
//         />
//       </div>
//     </div>
//   );
// }

