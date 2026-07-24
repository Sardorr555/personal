/* ===================================================
   main.js — Albakiev Sardorbek Personal Website
   =================================================== */

// ── Footer year ──────────────────────────────────────
document.getElementById('footerYear').textContent = new Date().getFullYear();

// ── Navbar scroll effect ─────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ── Mobile burger menu ────────────────────────────────
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ── Particle canvas ───────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], mouse = { x: -999, y: -999 };
  const COUNT = 80;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 1.5 + 0.4;
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = (Math.random() - 0.5) * 0.35;
      this.alpha = Math.random() * 0.5 + 0.1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(129,140,248,${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    particles = Array.from({ length: COUNT }, () => new Particle());
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${0.08 * (1 - dist / 140)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      // mouse interaction
      const mdx = particles[i].x - mouse.x;
      const mdy = particles[i].y - mouse.y;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < 100) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(129,140,248,${0.25 * (1 - mdist / 100)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animate);
  }

  window.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();
  init();
  animate();
})();

// ── Scroll reveal (IntersectionObserver) ─────────────
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
      setTimeout(() => el.classList.add('visible'), delay);
      io.unobserve(el);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.tl-item, .skill-card, .fade-up').forEach(el => io.observe(el));

// ── Gallery ───────────────────────────────────────────
(function initGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!GALLERY_IMAGES || GALLERY_IMAGES.length === 0) return;

  // Clear placeholder
  grid.innerHTML = '';

  GALLERY_IMAGES.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'gallery-item';
    div.innerHTML = `
      <img src="${item.src}" alt="${item.caption || ''}" loading="lazy" />
      <div class="gallery-item-overlay">
        <span class="gallery-caption">${item.caption || ''}</span>
      </div>`;
    div.addEventListener('click', () => openLightbox(idx));
    grid.appendChild(div);
  });
})();

// ── Lightbox ──────────────────────────────────────────
let lbIndex = 0;
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');

function openLightbox(idx) {
  if (!GALLERY_IMAGES || GALLERY_IMAGES.length === 0) return;
  lbIndex = idx;
  lbImg.src = GALLERY_IMAGES[idx].src;
  lbCaption.textContent = GALLERY_IMAGES[idx].caption || '';
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('lbClose').addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => {
  if (!GALLERY_IMAGES || GALLERY_IMAGES.length === 0) return;
  lbIndex = (lbIndex - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length;
  lbImg.src = GALLERY_IMAGES[lbIndex].src;
  lbCaption.textContent = GALLERY_IMAGES[lbIndex].caption || '';
});
document.getElementById('lbNext').addEventListener('click', () => {
  if (!GALLERY_IMAGES || GALLERY_IMAGES.length === 0) return;
  lbIndex = (lbIndex + 1) % GALLERY_IMAGES.length;
  lbImg.src = GALLERY_IMAGES[lbIndex].src;
  lbCaption.textContent = GALLERY_IMAGES[lbIndex].caption || '';
});
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') document.getElementById('lbPrev').click();
  if (e.key === 'ArrowRight') document.getElementById('lbNext').click();
});

// ── Content tabs ──────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ── Render YouTube videos ─────────────────────────────
(function renderVideos() {
  const grid = document.getElementById('videoGrid');
  if (!YOUTUBE_VIDEOS || YOUTUBE_VIDEOS.length === 0) return;
  grid.innerHTML = '';
  YOUTUBE_VIDEOS.forEach(v => {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.innerHTML = `
      <div class="video-thumb">
        <iframe src="https://www.youtube.com/embed/${v.id}?rel=0&modestbranding=1"
          title="${v.title}" loading="lazy" allowfullscreen></iframe>
      </div>
      <div class="video-card-info">
        <h4>${v.title}</h4>
        <p>${v.desc || ''}</p>
      </div>`;
    grid.appendChild(card);
  });
})();

// ── Render Building in Public posts ──────────────────
(function renderPosts() {
  const container = document.getElementById('buildPosts');
  if (!BUILD_POSTS || BUILD_POSTS.length === 0) return;
  container.innerHTML = '';
  BUILD_POSTS.forEach(post => {
    const el = document.createElement('div');
    el.className = 'build-post';
    el.innerHTML = `
      <div class="build-post-date">${post.date}</div>
      <h4>${post.title}</h4>
      <p>${post.text}</p>`;
    container.appendChild(el);
  });
})();

// ── Active nav link on scroll ─────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => {
        a.style.color = '';
        if (a.getAttribute('href') === '#' + entry.target.id) {
          a.style.color = 'var(--accent3)';
        }
      });
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => sectionObserver.observe(s));

// ── Smooth scroll for all anchor links ───────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
