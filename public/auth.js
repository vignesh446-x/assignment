// ========== IN-MEMORY USER STORE ==========
// Shared with server via API calls
// Default test user
const localUsers = [
  { email: 'admin@qiscet.edu.in', password: 'admin123', name: 'Admin User', role: 'Admin' }
];

// ========== TAB SWITCHING ==========
function switchTab(tab) {
  document.getElementById('signinTab').classList.toggle('active', tab === 'signin');
  document.getElementById('signupTab').classList.toggle('active', tab === 'signup');
  document.getElementById('signinForm').classList.toggle('hidden', tab !== 'signin');
  document.getElementById('signupForm').classList.toggle('hidden', tab !== 'signup');
  clearMessages();
}

// ========== PASSWORD TOGGLE ==========
function togglePass(id, btn) {
  const input = document.getElementById(id);
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  btn.innerHTML = isPassword ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}

// ========== PASSWORD STRENGTH ==========
document.getElementById('suPass').addEventListener('input', function () {
  const val = this.value;
  const fill = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');

  let strength = 0;
  if (val.length >= 6) strength++;
  if (val.length >= 10) strength++;
  if (/[A-Z]/.test(val)) strength++;
  if (/[0-9]/.test(val)) strength++;
  if (/[^A-Za-z0-9]/.test(val)) strength++;

  const levels = [
    { w: '20%', color: '#ef4444', text: 'Very Weak' },
    { w: '40%', color: '#f97316', text: 'Weak' },
    { w: '60%', color: '#eab308', text: 'Fair' },
    { w: '80%', color: '#22c55e', text: 'Strong' },
    { w: '100%', color: '#10b981', text: 'Very Strong' },
  ];

  if (val.length === 0) {
    fill.style.width = '0';
    label.textContent = '';
    return;
  }

  const idx = Math.min(strength - 1, 4);
  fill.style.width = levels[idx].w;
  fill.style.background = levels[idx].color;
  label.textContent = levels[idx].text;
  label.style.color = levels[idx].color;
});

// ========== SIGN IN ==========
async function handleSignin(e) {
  e.preventDefault();
  const email = document.getElementById('siEmail').value.trim();
  const pass = document.getElementById('siPass').value;
  const msgEl = document.getElementById('siMsg');
  const btn = e.target.querySelector('.btn-auth');

  setLoading(btn, true);

  try {
    // Try server API first
    const res = await fetch('/api/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    });
    const data = await res.json();

    if (data.success) {
      showMsg(msgEl, 'success', `✓ ${data.message} Redirecting to home...`);
      // Store session info
      sessionStorage.setItem('qisUser', JSON.stringify(data.user));
      setTimeout(() => window.location.href = 'index.html', 1800);
    } else {
      showMsg(msgEl, 'error', `✗ ${data.message}`);
    }
  } catch (err) {
    // Fallback to local if server not running
    const user = localUsers.find(u => u.email === email && u.password === pass);
    if (user) {
      showMsg(msgEl, 'success', `✓ Welcome back, ${user.name}! Redirecting...`);
      sessionStorage.setItem('qisUser', JSON.stringify(user));
      setTimeout(() => window.location.href = 'index.html', 1800);
    } else {
      showMsg(msgEl, 'error', '✗ Invalid email or password. Please try again.');
    }
  }

  setLoading(btn, false);
}

// ========== SIGN UP ==========
async function handleSignup(e) {
  e.preventDefault();
  const firstName = document.getElementById('suFirst').value.trim();
  const lastName = document.getElementById('suLast').value.trim();
  const email = document.getElementById('suEmail').value.trim();
  const phone = document.getElementById('suPhone').value.trim();
  const role = document.getElementById('suRole').value;
  const pass = document.getElementById('suPass').value;
  const confirm = document.getElementById('suConfirm').value;
  const msgEl = document.getElementById('suMsg');
  const btn = e.target.querySelector('.btn-auth');

  // Client-side validation
  if (pass !== confirm) { showMsg(msgEl, 'error', '✗ Passwords do not match.'); return; }
  if (pass.length < 6)  { showMsg(msgEl, 'error', '✗ Password must be at least 6 characters.'); return; }

  setLoading(btn, true);

  try {
    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email, phone, password: pass, role })
    });
    const data = await res.json();

    if (data.success) {
      showMsg(msgEl, 'success', `✓ ${data.message} Switching to Sign In...`);
      setTimeout(() => switchTab('signin'), 2000);
    } else {
      showMsg(msgEl, 'error', `✗ ${data.message}`);
    }
  } catch (err) {
    // Fallback local signup
    if (localUsers.find(u => u.email === email)) {
      showMsg(msgEl, 'error', '✗ Email already registered.');
    } else {
      localUsers.push({ email, password: pass, name: `${firstName} ${lastName}`, role });
      showMsg(msgEl, 'success', `✓ Account created for ${firstName}! Please sign in.`);
      setTimeout(() => switchTab('signin'), 2000);
    }
  }

  setLoading(btn, false);
}

// ========== SOCIAL NOTICE ==========
function socialNotice() {
  const msg = document.querySelector('#signinForm .auth-msg') || document.getElementById('siMsg');
  showMsg(msg, 'info', 'ℹ️ Social login coming soon. Please use email & password.');
}

// ========== HELPERS ==========
function showMsg(el, type, text) {
  el.className = `auth-msg ${type}`;
  el.textContent = text;
}

function clearMessages() {
  document.querySelectorAll('.auth-msg').forEach(el => {
    el.className = 'auth-msg';
    el.textContent = '';
  });
}

function setLoading(btn, state) {
  btn.classList.toggle('loading', state);
  btn.disabled = state;
}

// ========== IF ALREADY LOGGED IN ==========
const existing = sessionStorage.getItem('qisUser');
if (existing) {
  const user = JSON.parse(existing);
  // If already logged in, show a note
  console.log(`Already logged in as: ${user.name}`);
}