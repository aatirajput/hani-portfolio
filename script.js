function initProjectsScroll() {
  const section = document.getElementById('projects');
  if (!section) return;

  const list    = section.querySelector('.projects-list');
  const cards   = [...section.querySelectorAll('.project-item')];
  const n       = cards.length;

  // Higher-indexed cards sit on top (card 3 always above card 2, etc.)
  cards.forEach((card, i) => { card.style.zIndex = i + 1; });

  function update() {
    const sectionTop     = section.getBoundingClientRect().top;
    const listHeight     = list.offsetHeight;
    const totalScrollable = section.offsetHeight - window.innerHeight;

    // progress: 0 → n-1  (how many cards have fully arrived)
    const scrolled = Math.max(0, -sectionTop);
    const progress = Math.min(1, scrolled / totalScrollable) * (n - 1);

    cards.forEach((card, i) => {
      const cardHeight = card.offsetHeight;
      // Pixel offset that vertically centres the card inside the sticky pane
      const centerY = (listHeight - cardHeight) / 2;

      let ty, scale, opacity;

      if (i === 0) {
        // Card 0 starts centred; gets scaled + pushed up as others stack on it
        const depth = Math.max(0, progress);
        scale = Math.max(0.82, 1 - depth * 0.05);
        ty    = centerY - depth * 18;
        opacity = Math.max(0.4, 1 - depth * 0.15); // Fade out as buried

      } else if (progress < i - 1) {
        // Card hasn't started entering yet — hide it below the pane
        ty    = listHeight;
        scale = 1;
        opacity = 1;

      } else if (progress < i) {
        // Card is currently sliding up into position
        const t = progress - (i - 1);          // 0 → 1
        ty    = centerY + (1 - t) * (listHeight - centerY); // lerp bottom → center
        scale = 1;
        opacity = 1;

      } else {
        // Card is fully in and being buried by newer cards
        const depth = progress - i;
        scale = Math.max(0.82, 1 - depth * 0.05);
        ty    = centerY - depth * 18;
        opacity = Math.max(0.4, 1 - depth * 0.15); // Fade out as buried
      }

      card.style.transform = `translateY(${ty}px) scale(${scale})`;
      card.style.opacity = opacity;
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize',  update);
  update(); // set initial positions on page load
}

document.addEventListener('DOMContentLoaded', initProjectsScroll);

/* ════════════════════════════════════════════
   FINISHING TOUCHES
   ════════════════════════════════════════════ */

/* ── Nav: shadow on scroll + active section highlight ── */
function initNav() {
  const nav      = document.querySelector('nav');
  const sections = [...document.querySelectorAll('section[id]')];
  const links    = [...document.querySelectorAll('.nav-links a')];

  function onScroll() {
    /* shadow */
    nav.classList.toggle('scrolled', window.scrollY > 10);

    /* active link — find whichever section's top is closest above mid-screen */
    const mid = window.innerHeight * 0.4;
    let current = sections[0];
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      if (top <= mid) current = sec;
    });

    links.forEach(a => {
      const matches = a.getAttribute('href') === `#${current.id}`;
      a.classList.toggle('active', matches);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ── Scroll reveal with Intersection Observer ── */
function initScrollReveal() {
  /* Groups of elements to reveal; each group can have a stagger delay */
  const config = [
    { selector: '#about .title',        delay: 0     },
    { selector: '#about .about-h3',     delay: 0.1  },
    { selector: '#about .about-p',      delay: 0.2  },
    { selector: '#about .about-card',   delay: 0.1, stagger: true },
    { selector: '#contact .contact-content', delay: 0     },
    { selector: '#contact .card-container',  delay: 0.15  },
    { selector: '#animated-pages .title',    delay: 0     },
    { selector: '#animated-pages .flip-card', delay: 0.08, stagger: true },
  ];

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  config.forEach(({ selector, delay, stagger }) => {
    const els = document.querySelectorAll(selector);
    els.forEach((el, i) => {
      el.classList.add('reveal-pending');
      el.style.transitionDelay = `${delay + (stagger ? i * 0.1 : 0)}s`;
      io.observe(el);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollReveal();
});

/* ── Hero typewriter on "UI/UX Designer" ── */
function initHeroTypewriter() {
  const h2 = document.querySelector('.hero-h2');
  if (!h2) return;

  const fullText = h2.textContent.trim();
  h2.textContent = '';
  h2.classList.add('typing-active');

  /* cursor element */
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  cursor.innerHTML = '&nbsp;';
  h2.appendChild(cursor);

  let i = 0;
  /* start after h1 has faded in (~800ms) */
  setTimeout(() => {
    const interval = setInterval(() => {
      if (i < fullText.length) {
        h2.insertBefore(document.createTextNode(fullText[i]), cursor);
        i++;
      } else {
        clearInterval(interval);
        /* remove cursor after a short pause */
        setTimeout(() => cursor.remove(), 2000);
      }
    }, 70); /* typing speed per character — slightly slower for premium feel */
  }, 800);
}

document.addEventListener('DOMContentLoaded', initHeroTypewriter);