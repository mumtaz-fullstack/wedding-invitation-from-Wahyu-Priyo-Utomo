document.addEventListener('DOMContentLoaded', () => {
  /* --- COVER TRANSITION & MUSIC PLAY --- */
  const btnBuka = document.getElementById('btn-buka');
  const coverOverlay = document.getElementById('cover-overlay');
  const bgMusic = document.getElementById('bg-music');
  const btnMusic = document.getElementById('floating-music');
  const floatingNav = document.getElementById('floating-nav');
  
  if (btnBuka && coverOverlay && bgMusic) {
    btnBuka.addEventListener('click', () => {
      // 1. Open the cover with transition
      coverOverlay.classList.add('opened');
      document.body.classList.remove('locked');
      
      // 2. Play background music
      bgMusic.volume = 0;
      const playPromise = bgMusic.play();
      
      if (playPromise !== undefined) {
        playPromise.then(() => {
          // Fade-in audio volume
          let vol = 0;
          const interval = setInterval(() => {
            if (vol < 0.9) {
              vol += 0.1;
              bgMusic.volume = vol;
            } else {
              bgMusic.volume = 1;
              clearInterval(interval);
            }
          }, 150);
          
          if (btnMusic) btnMusic.classList.add('playing');
        }).catch(error => {
          console.log("Autoplay music was prevented or failed: ", error);
        });
      }
      
      // 3. Show floating navigation
      if (floatingNav) {
        setTimeout(() => {
          floatingNav.classList.add('visible');
        }, 1200);
      }
      
      // 4. Force reveal the hero section instantly
      const heroSec = document.getElementById('hero');
      if (heroSec) heroSec.classList.add('visible');
    });
  }

  /* --- MUSIC CONTROL --- */
  if (btnMusic && bgMusic) {
    btnMusic.addEventListener('click', () => {
      if (bgMusic.paused) {
        bgMusic.play();
        btnMusic.classList.add('playing');
      } else {
        bgMusic.pause();
        btnMusic.classList.remove('playing');
      }
    });
  }

  /* --- REVEAL ON SCROLL --- */
  const sections = document.querySelectorAll('section');
  const navItems = document.querySelectorAll('.nav-item');

  const revealSection = () => {
    const triggerBottom = (window.innerHeight / 5) * 4.2;
    
    sections.forEach(section => {
      const sectionTop = section.getBoundingClientRect().top;
      if (sectionTop < triggerBottom) {
        section.classList.add('visible');
      }
    });
  };

  const activeNavLink = () => {
    let currentSectionId = 'hero';
    
    sections.forEach(section => {
      const sectionTop = section.getBoundingClientRect().top;
      // If the section is near the middle of viewport
      if (sectionTop <= window.innerHeight / 3) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('data-target') === currentSectionId) {
        item.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', () => {
    revealSection();
    activeNavLink();
  });
  
  // Custom navigation click handler (smooth scroll)
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('data-target');
      const targetSection = document.getElementById(targetId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* --- COPY TO CLIPBOARD --- */
  const copyBtns = document.querySelectorAll('.btn-copy');
  const toast = document.getElementById('toast');
  
  copyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      navigator.clipboard.writeText(textToCopy).then(() => {
        // Show custom toast
        if (toast) {
          toast.classList.add('show');
          setTimeout(() => {
            toast.classList.remove('show');
          }, 3000);
        }
      }).catch(err => {
        console.error('Failed to copy: ', err);
      });
    });
  });

  /* --- RSVP & GUESTBOOK (LOCAL STORAGE) --- */
  const rsvpForm = document.getElementById('rsvp-form');
  const wishesList = document.getElementById('wishes-list');
  
  // Default wishes
  const defaultWishes = [
    { name: "Andi Saputra", status: "hadir", message: "Selamat menempuh hidup baru Wahyu & Iin! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah." },
    { name: "Dewi Lestari", status: "hadir", message: "Barakallahulakum wa baraka alaikum wa jama'a bainakuma fii khoir. Selamat ya iin dan mas wahyu!" },
    { name: "Rian Hidayat", status: "ragu", message: "Selamat bro Wahyu! Semoga acaranya lancar sampai hari H. Diusahakan hadir!" }
  ];

  const getWishes = () => {
    const stored = localStorage.getItem('wahyu-iin-wishes');
    if (stored) {
      return JSON.parse(stored);
    } else {
      localStorage.setItem('wahyu-iin-wishes', JSON.stringify(defaultWishes));
      return defaultWishes;
    }
  };

  const renderWishes = () => {
    if (!wishesList) return;
    wishesList.innerHTML = '';
    const wishes = getWishes();
    
    // Show newest first
    wishes.slice().reverse().forEach(wish => {
      const item = document.createElement('div');
      item.className = 'wish-item';
      
      const badgeText = wish.status === 'hadir' ? 'Hadir' : (wish.status === 'tidak' ? 'Tidak Hadir' : 'Ragu-ragu');
      const badgeClass = wish.status === 'hadir' ? 'wish-badge' : (wish.status === 'tidak' ? 'wish-badge absent' : 'wish-badge maybe');
      
      item.innerHTML = `
        <div class="wish-header">
          <span class="wish-author">${escapeHtml(wish.name)}</span>
          <span class="${badgeClass}">${badgeText}</span>
        </div>
        <div class="wish-message">${escapeHtml(wish.message)}</div>
      `;
      wishesList.appendChild(item);
    });
  };

  const escapeHtml = (text) => {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
  };

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nameInput = document.getElementById('form-name');
      const statusInput = document.getElementById('form-status');
      const messageInput = document.getElementById('form-message');
      
      if (!nameInput || !statusInput || !messageInput) return;
      
      const newWish = {
        name: nameInput.value.trim() || 'Hamba Allah',
        status: statusInput.value,
        message: messageInput.value.trim() || 'Selamat!'
      };
      
      const wishes = getWishes();
      wishes.push(newWish);
      localStorage.setItem('wahyu-iin-wishes', JSON.stringify(wishes));
      
      // Reset form
      nameInput.value = '';
      statusInput.value = 'hadir';
      messageInput.value = '';
      
      // Re-render
      renderWishes();
    });
  }

  // Initial render
  renderWishes();

  /* --- LIGHTBOX (PHOTO ZOOM) --- */
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  if (galleryItems && lightbox && lightboxImg && lightboxClose) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const imgSrc = item.querySelector('img').getAttribute('src');
        lightboxImg.setAttribute('src', imgSrc);
        lightbox.classList.add('active');
      });
    });

    lightboxClose.addEventListener('click', () => {
      lightbox.classList.remove('active');
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('active');
      }
    });
  }
});
