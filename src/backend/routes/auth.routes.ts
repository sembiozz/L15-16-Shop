import { Router } from 'express';
import { users, UserRole } from '../app';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  req.session.userId = user.id;
  req.session.userRole = user.role;
  req.session.userName = user.username;
  req.session.loginTime = Date.now();
  
  res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Could not logout' });
    }
    res.json({ success: true });
  });
});

router.get('/me', (req, res) => {
  if (!req.session.userId) {
    return res.json({ user: null });
  }
  
  const user = users.find(u => u.id === req.session.userId);
  if (!user) {
    return res.json({ user: null });
  }
  
  res.json({
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
});

export default router;