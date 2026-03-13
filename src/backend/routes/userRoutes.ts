import { Router } from 'express';

const router = Router();

// ВРЕМЕННЫЙ ПРОСТОЙ РОУТ ДЛЯ ТЕСТА
router.post('/register', (req, res) => {
  console.log('📝 Получены данные:', req.body);
  
  // Просто возвращаем то что получили
  res.json({
    success: true,
    data: {
      id: '123456',
      name: req.body.name || 'Тест',
      login: req.body.login,
      email: req.body.email,
      phone: req.body.phone
    }
  });
});

// Тестовый роут
router.get('/test', (req, res) => {
  res.json({ message: 'userRoutes работает' });
});

export default router;