// 똑독 메인 JavaScript 파일

document.addEventListener('DOMContentLoaded', function() {
  // 검색 기능
  const searchInputs = document.querySelectorAll('.search-input');
  searchInputs.forEach(input => {
    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        const query = this.value.trim();
        if (query) {
          // 여기에 검색 로직 구현
          console.log('검색어:', query);
          // 실제 구현에서는 서버로 검색 요청을 보내거나 페이지를 이동
        }
      }
    });
  });

  // 카드 호버 효과
  const cards = document.querySelectorAll('.card');
  cards.forEach(card => {
    if (card.style.cursor === 'pointer' || card.onclick) {
      card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
        this.style.transition = 'transform 0.2s ease';
      });
      
      card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
      });
    }
  });

  // 버튼 클릭 효과
  const buttons = document.querySelectorAll('.btn');
  buttons.forEach(button => {
    button.addEventListener('click', function(e) {
      // 리플 효과
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      
      ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
      `;
      
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // 폼 유효성 검사
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const requiredFields = this.querySelectorAll('[required]');
      let isValid = true;
      
      requiredFields.forEach(field => {
        if (!field.value.trim()) {
          isValid = false;
          field.style.borderColor = 'var(--destructive)';
          
          // 에러 메시지 표시
          let errorMsg = field.parentNode.querySelector('.error-message');
          if (!errorMsg) {
            errorMsg = document.createElement('div');
            errorMsg.className = 'error-message';
            errorMsg.style.cssText = `
              color: var(--destructive);
              font-size: 0.875rem;
              margin-top: 0.25rem;
            `;
            field.parentNode.appendChild(errorMsg);
          }
          errorMsg.textContent = '이 필드는 필수입니다.';
        } else {
          field.style.borderColor = 'var(--border)';
          const errorMsg = field.parentNode.querySelector('.error-message');
          if (errorMsg) {
            errorMsg.remove();
          }
        }
      });
      
      if (!isValid) {
        e.preventDefault();
      }
    });
  });

  // 인풋 포커스 효과
  const inputs = document.querySelectorAll('.form-input');
  inputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.style.borderColor = 'var(--primary)';
      this.style.boxShadow = '0 0 0 2px rgba(47, 82, 51, 0.1)';
    });
    
    input.addEventListener('blur', function() {
      this.style.borderColor = 'var(--border)';
      this.style.boxShadow = 'none';
    });
  });

  // 반응형 처리
  function handleResize() {
    const mainContent = document.querySelector('.main-content');
    if (mainContent && window.innerWidth < 768) {
      mainContent.style.flexDirection = 'column';
      mainContent.style.height = 'auto';
    } else if (mainContent) {
      mainContent.style.flexDirection = 'row';
      mainContent.style.height = 'calc(100vh - 4rem)';
    }
  }

  window.addEventListener('resize', handleResize);
  handleResize(); // 초기 실행
});

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
  
  .fade-in {
    animation: fadeIn 0.5s ease-in;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);