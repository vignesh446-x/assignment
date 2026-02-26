const express = require('express');
const path = require('path');

const app = express();
let PORT = Number(process.env.PORT) || 3000;

// =========== MIDDLEWARE ===========
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// =========== IN-MEMORY USER STORE ===========
const users = [
  { id: 1, email: 'admin@qiscet.edu.in', password: 'admin123', name: 'Admin User', role: 'Admin' }
];

// =========== ROUTES ===========

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// SIGN UP
app.post('/api/signup', (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  if (users.find(u => u.email === email)) {
    return res.status(409).json({ success: false, message: 'Email already registered.' });
  }

  const newUser = {
    id: users.length + 1,
    email,
    password, // ⚠ Hash in production
    name: `${firstName} ${lastName}`,
    role: role || 'Student'
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    message: `Account created successfully for ${newUser.name}.`,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
  });
});

// SIGN IN
app.post('/api/signin', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

// USERS LIST
app.get('/api/users', (req, res) => {
  const safeUsers = users.map(({ password, ...rest }) => rest);
  res.json({ success: true, users: safeUsers });
});

// CONTACT
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: 'All fields required.' });
  }

  console.log('📧 Contact Message:', { name, email, subject, message });

  res.json({ success: true, message: 'Message received! We will get back to you soon.' });
});

// 404 HANDLER
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// =========== START SERVER WITH SAFE FALLBACK ===========
function startServer() {
  const server = app.listen(PORT, () => {
    console.log('\n🎓 ================================= 🎓');
    console.log(`   QIS College Website is running!`);
    console.log(`   👉  http://localhost:${PORT}`);
    console.log('🎓 ================================= 🎓\n');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠ Port ${PORT} is already in use.`);
      PORT++;
      console.log(`🔄 Trying port ${PORT}...`);
      startServer();
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

startServer();