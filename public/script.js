// ========== NAVBAR SCROLL ==========
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);

  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-link');
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 100) current = s.getAttribute('id');
  });
  links.forEach(l => {
    l.classList.remove('active');
    if (l.getAttribute('href') === `#${current}`) l.classList.add('active');
  });
});

// ========== MOBILE MENU ==========
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => {
  document.getElementById('navLinks').classList.remove('open');
}));

// ========== SESSION: CHECK LOGGED IN USER ==========
window.addEventListener('DOMContentLoaded', () => {
  const stored = sessionStorage.getItem('qisUser');
  if (stored) {
    const user = JSON.parse(stored);
    document.getElementById('navAuth').classList.add('hidden');
    document.getElementById('navUser').classList.remove('hidden');
    document.getElementById('userName').textContent = user.name;

    // Avatar initials
    const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    document.getElementById('userAvatar').textContent = initials;
  }
});

// ========== LOGOUT ==========
function logout() {
  sessionStorage.removeItem('qisUser');
  document.getElementById('navAuth').classList.remove('hidden');
  document.getElementById('navUser').classList.add('hidden');
  // Show brief confirmation
  const note = document.createElement('div');
  note.textContent = '✓ Logged out successfully';
  Object.assign(note.style, {
    position:'fixed', bottom:'28px', left:'50%', transform:'translateX(-50%)',
    background:'#0f2044', color:'#fff', padding:'12px 28px',
    borderRadius:'40px', fontFamily:'DM Sans,sans-serif', fontSize:'0.92rem',
    zIndex:'9999', boxShadow:'0 8px 24px rgba(0,0,0,0.25)', transition:'opacity 0.4s'
  });
  document.body.appendChild(note);
  setTimeout(() => { note.style.opacity = '0'; setTimeout(() => note.remove(), 400); }, 2200);
}

// ========== REDIRECT SIGNUP TAB ==========
function gotoSignup() {
  sessionStorage.setItem('authTab', 'signup');
}

// ========== CONTACT FORM ==========
function handleContact(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  const orig = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
  btn.style.background = '#059669';
  setTimeout(() => {
    btn.innerHTML = orig;
    btn.style.background = '';
    e.target.reset();
  }, 3000);
}

// ========== SCROLL ANIMATION ==========
const animEls = document.querySelectorAll('.stat-card, .p-stat, .dept-card, .company-card, .contact-item');
const style = document.createElement('style');
style.textContent = `@keyframes fadeInUp { to { opacity:1; transform:translateY(0); } }`;
document.head.appendChild(style);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.animationDelay = `${i * 0.06}s`;
      entry.target.style.animation = 'fadeInUp 0.5s ease forwards';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

animEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  observer.observe(el);
});