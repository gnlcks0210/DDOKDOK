// [수정] useRef를 react로부터 가져옵니다.
import { useEffect, useRef } from 'react';
import apiClient from '../api';
import { User } from '../App';

interface KakaoRedirectHandlerProps {
  setCurrentPage: (page: string) => void;
  setCurrentUser: (user: User) => void;
}

export function KakaoRedirectHandler({ setCurrentPage, setCurrentUser }: KakaoRedirectHandlerProps) {
  // [핵심 기능 1] 이 컴포넌트가 이미 한 번 실행되었는지 기억하는 '메모장'을 만듭니다.
  const didRun = useRef(false);

  useEffect(() => {
    // [핵심 기능 2] 만약 메모장에 '이미 실행됨'이라고 적혀있으면, 아무것도 하지 않고 즉시 종료합니다.
    if (didRun.current) {
      return;
    }
    // 처음 실행되는 것이라면, 메모장에 '이제 실행됨'이라고 기록합니다.
    didRun.current = true;

    const code = new URL(window.location.href).searchParams.get('code');

    const handleKakaoLogin = async (authCode: string) => {
      try {
        const response = await apiClient.post<User>('/users/kakao/login', { code: authCode });
        
        window.history.replaceState({}, '', '/');
        setCurrentUser(response.data);
        setCurrentPage('main');

      } catch (error) {
        console.error('카카오 로그인 실패:', error);
        window.history.replaceState({}, '', '/');
        alert('카카오 로그인에 실패했습니다. 일반 로그인을 이용해주세요.');
        setCurrentPage('login');
      }
    };

    if (code) {
      handleKakaoLogin(code);
    } else {
      alert('카카오 로그인에 필요한 정보가 없습니다.');
      setCurrentPage('login');
    }
  }, [setCurrentPage, setCurrentUser]);

  return (
    <div className="flex justify-center items-center h-screen">
      <p>카카오 로그인 처리 중입니다. 잠시만 기다려주세요...</p>
    </div>
  );
}

