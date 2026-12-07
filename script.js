function animateDemo() {
  const demo = document.querySelector('.interactive-demo');
  demo.style.animation = 'pulse 2s ease-in-out';
  
  setTimeout(() => {
    demo.style.animation = '';
  }, 2000);
}

// 添加一些額外的動態效果
document.addEventListener('DOMContentLoaded', function() {
  // 滑鼠跟隨效果 - 只在桌機運行
  if (window.innerWidth > 768) {
    const cursorGlow = document.querySelector('.cursor-glow');
    let mouseX = 0;
    let mouseY = 0;
    let glowX = 0;
    let glowY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function updateGlowPosition() {
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      cursorGlow.style.transform = `translate(${glowX - 200}px, ${glowY - 200}px)`;
      requestAnimationFrame(updateGlowPosition);
    }

    updateGlowPosition();
  }

  // 平滑滾動到錨點
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // 導覽列點擊高亮
  const navLinks = document.querySelectorAll('.nav-links a');
  const currentUrl = window.location.href;
  navLinks.forEach(link => {
    const href = link.getAttribute('href');

    if (href && (currentUrl.includes(href) || (href === 'index.html' && currentUrl.endsWith('/')))) {
      link.classList.add('active');
    }

    link.addEventListener('click', function () {
      navLinks.forEach(item => item.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // 添加一些視覺效果
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  // 為面板添加淡入動畫
  document.querySelectorAll('.panel').forEach(panel => {
    panel.style.opacity = '0';
    panel.style.transform = 'translateY(20px)';
    panel.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(panel);
  });
});

// 添加脈衝動畫
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
  }
`;
document.head.appendChild(style);

// 倒計時功能
function updateCountdown() {

  // 如果目前頁面沒有倒數計時器，就跳過此功能
  if (!document.getElementById('countdown')) return;

  const targetDate = new Date('2027-05-01T00:00:00').getTime();
  const now = new Date().getTime();
  const timeLeft = targetDate - now;

  if (timeLeft > 0) {
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = days.toString().padStart(2, '0');
    document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
    document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
    document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
  } else {
    // 展覽已開始
    document.getElementById('days').textContent = '00';
    document.getElementById('hours').textContent = '00';
    document.getElementById('minutes').textContent = '00';
    document.getElementById('seconds').textContent = '00';
    document.querySelector('.countdown-date').textContent = '展覽已開始！';
  }
}

// 每秒更新倒計時
setInterval(updateCountdown, 1000);
updateCountdown(); // 立即執行一次

document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.navbar .nav-links');

  if (!menuToggle || !navLinks) return;

  function setMenuState(isOpen) {
    navLinks.classList.toggle('is-open', isOpen);
    menuToggle.classList.toggle('is-active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  }

  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !navLinks.classList.contains('is-open');
    setMenuState(isOpen);
  });

  // 點擊選單內連結時自動關閉
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  // 點擊選單外部時自動關閉
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
      setMenuState(false);
    }
  });
});


// =========================================
// FORMLESS Apple Style 沉浸式團隊介紹
// 包含後製組 BGM 小彩蛋
// =========================================

document.addEventListener('DOMContentLoaded', () => {

  const cards = document.querySelectorAll('.formless-team-card');
  const featured = document.querySelector('.team-featured');

  if (!cards.length && !featured) return;

  let activeCard = null;
  let activeTrigger = null;
  let overlay = null;
  let modal = null;
  let animation = null;
  let closing = false;
  let fadeTimer = null;
  let readyTimer = null;
  let previousOverflow = '';

  const bgm = document.getElementById('postproduction-bgm');

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';

  // ==============================
  // BGM 音樂控制
  // ==============================

  function fadeMusic(target, duration, stop = false) {

    if (!bgm) return;

    clearInterval(fadeTimer);

    const start = bgm.volume;
    const startTime = performance.now();

    fadeTimer = setInterval(() => {

      const progress = Math.min(
        (performance.now() - startTime) / duration,
        1
      );

      bgm.volume = start + (target - start) * progress;

      if (progress >= 1) {

        clearInterval(fadeTimer);

        if (stop) {
          bgm.pause();
          bgm.currentTime = 0;
        }

      }

    }, 20);
  }

  function playMusic() {

    if (!bgm) return;

    clearInterval(fadeTimer);

    bgm.volume = 0;
    bgm.currentTime = 0;

    bgm.play().then(() => {

      if (activeCard && !closing) {
        fadeMusic(0.25, 800);
      } else {
        bgm.pause();
      }

    }).catch(error => {
      console.log('BGM 無法播放', error);
    });
  }

  function stopMusic() {
    if (bgm) fadeMusic(0, 500, true);
  }

  // ==============================
  // 取得各組資料
  // ==============================

  function getTeamData(card) {

    const isFeatured = card === featured;

    return {
      image: card.querySelector('img'),

      number: card.querySelector(
        isFeatured ? '.team-number' : '.team-photo-info span'
      )?.textContent.trim() || '',

      title: card.querySelector(
        isFeatured ? 'h2' : '.team-photo-info h3'
      )?.textContent.trim() || '',

      names: card.querySelector(
        isFeatured ? '.team-leaders' : '.team-photo-info p'
      )?.innerText.trim() || '',

      
description: card.querySelector('.team-full-description')
  ?.innerHTML
  || card.querySelector(
    isFeatured ? '.team-description' : '.team-details p'
  )?.textContent.trim()
  || ''

    };
  }

 

// =========================================
// FORMLESS Crossfade 淡入淡出 3.0
// =========================================

function openModal(card, trigger) {

  if (activeCard || closing) return;

  activeCard = card;
  activeTrigger = trigger;

  const data = getTeamData(card);

  // 建立背景遮罩
  overlay = document.createElement('div');
  overlay.className = 'team-modal-overlay';

  // 建立中央視窗
  modal = document.createElement('div');
  modal.className = 'team-modal-window';

  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', data.title);

  modal.innerHTML = `
    <button class="team-modal-close"
            type="button"
            aria-label="關閉">×</button>

    <div class="team-modal-content">

      <div class="team-modal-photo"></div>

      <div class="team-modal-info">
        <span class="team-modal-number"></span>
        <h2 class="team-modal-title"></h2>
        <p class="team-modal-names"></p>
        <div class="team-modal-line"></div>
        <div class="team-modal-description"></div>
      </div>

    </div>
  `;

  // 讀取原本卡片的照片
  if (data.image) {

    const photo = data.image.cloneNode(true);

    photo.removeAttribute('id');
    photo.loading = 'eager';
    photo.style.visibility = 'visible';

    modal.querySelector('.team-modal-photo')
      .appendChild(photo);

  }

  // 讀取組別資料
  modal.querySelector('.team-modal-number')
    .textContent = data.number;

  modal.querySelector('.team-modal-title')
    .textContent = data.title;

  modal.querySelector('.team-modal-names')
    .textContent = data.names;

  modal.querySelector('.team-modal-description')
  .innerHTML = data.description;

  // 鎖定背景滾動
  previousOverflow = document.body.style.overflow;

  document.body.style.overflow = 'hidden';
  document.body.classList.add('team-modal-open');

  document.body.appendChild(overlay);
  document.body.appendChild(modal);

  modal.classList.add('is-ready');

  // 原始卡片快速淡出
  card.getBoundingClientRect();
  card.classList.add('team-card-hidden');

  // 背景柔和模糊
  overlay.getBoundingClientRect();
  overlay.classList.add('is-visible');

  // 中央視窗快速淡入
  animation = modal.animate([

    { opacity: 0 },

    { opacity: 1 }

  ], {
    duration: reducedMotion ? 1 : 260,
    easing: 'cubic-bezier(0.2, 0, 0.2, 1)',
    fill: 'both'
  });

  // 關閉功能
  modal.querySelector('.team-modal-close')
    .addEventListener('click', closeModal);

  overlay.addEventListener('click', closeModal);

  modal.querySelector('.team-modal-close')
    .focus({ preventScroll: true });

  // 保留後製組 BGM 彩蛋
  if (card.querySelector('#postproduction-details')) {

    playMusic();

  }

}


// =========================================
// 關閉視窗：快速淡出
// =========================================

function closeModal() {

  if (!modal || !activeCard || closing) return;

  closing = true;

  clearTimeout(readyTimer);

  // 音樂淡出
  stopMusic();

  // 取得當前透明度，避免突然跳動
  const currentOpacity = Number(
    getComputedStyle(modal).opacity
  );

  animation?.cancel();

  // 原本卡片重新淡入
  activeCard.classList.remove('team-card-hidden');

  // 背景恢復清晰
  overlay.classList.remove('is-visible');

  // 中央視窗直接淡出
  animation = modal.animate([

    { opacity: currentOpacity },

    { opacity: 0 }

  ], {
    duration: reducedMotion ? 1 : 280,
    easing: 'ease-in-out',
    fill: 'forwards'
  });

  animation.onfinish = () => {

    modal.remove();
    overlay.remove();

    document.body.classList.remove('team-modal-open');
    document.body.style.overflow = previousOverflow;

    activeTrigger?.focus({ preventScroll: true });

    modal = null;
    overlay = null;
    activeCard = null;
    activeTrigger = null;

    closing = false;

  };

}

  // ==============================
  // 綁定八組了解更多
  // ==============================

  cards.forEach(card => {

    const summary = card.querySelector('summary');

    if (!summary) return;

    summary.setAttribute('aria-haspopup', 'dialog');

    summary.addEventListener('click', event => {

      // 阻止原本向下展開
      event.preventDefault();

      openModal(card, summary);

    });
  });

  // ==============================
  // 總召組加入了解更多
  // ==============================

  if (featured) {

    const info = featured.querySelector('.team-featured-info');

    if (info && !info.querySelector('.team-featured-more')) {

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'team-featured-more';
      button.setAttribute('aria-haspopup', 'dialog');

      button.innerHTML = '了解更多 <span>+</span>';

      info.appendChild(button);

      button.addEventListener('click', () => {
        openModal(featured, button);
      });

    }
  }

  // ESC 關閉視窗及鍵盤焦點限制
  document.addEventListener('keydown', event => {

    if (!modal) return;

    if (event.key === 'Escape') {
      closeModal();
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      modal.querySelector('.team-modal-close')?.focus();
    }

  });

  // 離開網頁時停止音樂
  window.addEventListener('pagehide', () => {

    clearInterval(fadeTimer);

    if (bgm) {
      bgm.pause();
      bgm.currentTime = 0;
    }

  });

});

