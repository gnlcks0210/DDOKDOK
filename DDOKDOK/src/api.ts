import axios from 'axios';

// 백엔드 서버 주소를 기본 URL로 설정
const apiClient = axios.create({
  baseURL: 'http://localhost:5050/api'
});

export default apiClient;