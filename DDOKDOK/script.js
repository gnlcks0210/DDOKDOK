fetch('/api/members')
  .then(res => res.json())
  .then(data => {
    console.log('회원 목록:', data);
  })
  .catch(err => console.error('오류 발생:', err));
