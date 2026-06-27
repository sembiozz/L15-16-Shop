import { Router } from 'express';
import { products, Product, users, UserRole } from '../app';

const router = Router();

// Middleware проверки админа
const requireAdmin = (req: any, res: any, next: any) => {
  if (!req.session.userId || req.session.userRole !== UserRole.ADMIN) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  const THIRTY_MINUTES = 30 * 60 * 1000;
  if (req.session.loginTime && Date.now() - req.session.loginTime > THIRTY_MINUTES) {
    req.session.destroy(() => {});
    return res.status(401).json({ error: 'Session expired, please login again' });
  }
  
  next();
};

// Все маршруты требуют прав админа
router.use(requireAdmin);

// Получить все товары (для админ-панели)
router.get('/products', (req, res) => {
  res.json({ products });
});

// Создать товар
router.post('/products', (req, res) => {
  const { name, price, description, tags, imageUrl } = req.body;
  
  const newProduct: Product = {
    id: Date.now().toString(),
    name,
    price: Number(price),
    description,
    tags: tags || [],
    imageUrl,
    likes: 0,
    comments: []
  };
  
  products.push(newProduct);
  res.json({ success: true, product: newProduct });
});

// Обновить товар
router.put('/products/:id', (req, res) => {
  const productId = req.params.id;
  const index = products.findIndex(p => p.id === productId);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  products[index] = { ...products[index], ...req.body, id: productId };
  res.json({ success: true, product: products[index] });
});

// Удалить товар
router.delete('/products/:id', (req, res) => {
  const productId = req.params.id;
  const index = products.findIndex(p => p.id === productId);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  products.splice(index, 1);
  res.json({ success: true });
});

// ⭐ Назначить роль менеджера (только админ)
router.post('/users/:userId/make-manager', (req, res) => {
  const { userId } = req.params;
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  if (user.role === UserRole.ADMIN) {
    return res.status(400).json({ error: 'Cannot change admin role' });
  }
  
  user.role = UserRole.MANAGER;
  res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
});

// Получить всех пользователей
router.get('/users', (req, res) => {
  const safeUsers = users.map(u => ({
    id: u.id,
    username: u.username,
    role: u.role,
    createdAt: u.createdAt
  }));
  res.json({ users: safeUsers });
});

export default router;