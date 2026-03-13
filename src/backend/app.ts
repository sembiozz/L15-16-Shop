import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';

const app = express();
const PORT = 4000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Статические файлы (фотки)
app.use('/images', express.static(path.join(__dirname, '../../public/images')));

// ========== ТЕСТОВЫЕ РОУТЫ ==========
app.get('/', (req, res) => {
  res.send('Сервер работает!');
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'API работает' });
});

// ========== ПОЛЬЗОВАТЕЛИ ==========
const users: any[] = [];

// Регистрация
app.post('/api/users/register', (req, res) => {
  const { name, email, phone, login, password } = req.body;
  
  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    phone,
    login,
    password,
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  
  res.cookie('sessionId', `${newUser.id}_${Date.now()}`, {
    httpOnly: true,
    maxAge: 10 * 60 * 1000
  });
  
  res.json({
    success: true,
    data: {
      id: newUser.id,
      name: newUser.name,
      login: newUser.login,
      email: newUser.email,
      phone: newUser.phone
    }
  });
});

// Вход
app.post('/api/users/login', (req, res) => {
  const { login, password } = req.body;
  
  const user = users.find(u => u.login === login && u.password === password);
  
  if (!user) {
    return res.status(401).json({ success: false, error: 'Неверный логин или пароль' });
  }
  
  res.cookie('sessionId', `${user.id}_${Date.now()}`, {
    httpOnly: true,
    maxAge: 10 * 60 * 1000
  });
  
  res.json({
    success: true,
    data: {
      id: user.id,
      name: user.name,
      login: user.login,
      email: user.email,
      phone: user.phone
    }
  });
});

// Выход
app.post('/api/users/logout', (req, res) => {
  res.clearCookie('sessionId');
  res.json({ success: true, data: { message: 'Выход выполнен' } });
});

// Текущий пользователь
app.get('/api/users/me', (req, res) => {
  const sessionId = req.cookies.sessionId;
  
  if (!sessionId) {
    return res.status(401).json({ success: false, error: 'Не авторизован' });
  }
  
  const userId = sessionId.split('_')[0];
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(401).json({ success: false, error: 'Пользователь не найден' });
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      name: user.name,
      login: user.login,
      email: user.email,
      phone: user.phone
    }
  });
});

// ========== ТОВАРЫ (ДОБАВЛЕНО БОЛЬШЕ ТОВАРОВ) ==========
app.get('/api/products', (req, res) => {
  const products = [
    {
      id: "1",
      name: "Ноутбук ASUS ROG Strix G15",
      description: "Игровой ноутбук с процессором AMD Ryzen 7, RTX 3060, 16GB RAM",
      price: 89990,
      category: "Ноутбуки",
      inStock: true,
      imageUrl: "/images/laptop.jpg",
      createdAt: "2024-01-15"
    },
    {
      id: "2",
      name: "iPhone 13 128GB",
      description: "Смартфон Apple, 128GB, синий, отличное состояние",
      price: 59990,
      category: "Смартфоны",
      inStock: true,
      imageUrl: "/images/iphone.jpg",
      createdAt: "2024-01-16"
    },
    {
      id: "3",
      name: "Наушники Sony WH-1000XM4",
      description: "Беспроводные наушники с шумоподавлением, 30 часов работы",
      price: 24990,
      category: "Аксессуары",
      inStock: true,
      imageUrl: "/images/headphones.jpg",
      createdAt: "2024-01-17"
    },
    {
      id: "4",
      name: "Монитор Samsung Odyssey G7",
      description: "27 дюймов, 240Hz, 1ms, изогнутый",
      price: 45990,
      category: "Мониторы",
      inStock: true,
      imageUrl: "/images/monitor.jpg",
      createdAt: "2024-01-18"
    },
    {
      id: "5",
      name: "Клавиатура Logitech MX Keys",
      description: "Беспроводная клавиатура для работы",
      price: 8990,
      category: "Аксессуары",
      inStock: true,
      imageUrl: "/images/keyboard.jpg",
      createdAt: "2024-01-19"
    },
    {
      id: "6",
      name: "Мышь Logitech MX Master 3",
      description: "Беспроводная мышь для работы",
      price: 6990,
      category: "Аксессуары",
      inStock: true,
      imageUrl: "/images/mouse.jpg",
      createdAt: "2024-01-20"
    }
  ];
  
  res.json({ success: true, data: products });
});

app.get('/api/products/categories', (req, res) => {
  const categories = ['Ноутбуки', 'Смартфоны', 'Аксессуары', 'Мониторы'];
  res.json({ success: true, data: categories });
});

// ========== КОРЗИНА (ПОЛНАЯ РАБОЧАЯ ВЕРСИЯ) ==========
const userCarts: any = {};

// Получить корзину
app.get('/api/cart', (req, res) => {
  try {
    const sessionId = req.cookies.sessionId;
    if (!sessionId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }
    
    const userId = sessionId.split('_')[0];
    
    if (!userCarts[userId]) {
      userCarts[userId] = [];
    }
    
    // Товары для отображения
    const products = [
      { id: "1", name: "Ноутбук ASUS", price: 89990, imageUrl: "/images/laptop.jpg" },
      { id: "2", name: "iPhone 13", price: 59990, imageUrl: "/images/iphone.jpg" },
      { id: "3", name: "Наушники Sony", price: 24990, imageUrl: "/images/headphones.jpg" },
      { id: "4", name: "Монитор Samsung", price: 45990, imageUrl: "/images/monitor.jpg" },
      { id: "5", name: "Клавиатура Logitech", price: 8990, imageUrl: "/images/keyboard.jpg" },
      { id: "6", name: "Мышь Logitech", price: 6990, imageUrl: "/images/mouse.jpg" }
    ];
    
    const itemsWithProducts = userCarts[userId].map((item: any) => ({
      ...item,
      product: products.find((p: any) => p.id === item.productId) || null
    }));
    
    res.json({
      success: true,
      data: {
        id: 'cart_' + userId,
        userId,
        items: itemsWithProducts,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Добавить в корзину
app.post('/api/cart/add', (req, res) => {
  try {
    const sessionId = req.cookies.sessionId;
    if (!sessionId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }
    
    const userId = sessionId.split('_')[0];
    const { productId, quantity } = req.body;
    
    console.log('📦 Добавление:', { userId, productId, quantity });
    
    if (!userCarts[userId]) {
      userCarts[userId] = [];
    }
    
    const existingItem = userCarts[userId].find((i: any) => i.productId === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      userCarts[userId].push({
        productId,
        quantity,
        addedAt: new Date().toISOString()
      });
    }
    
    console.log('✅ Корзина:', userCarts[userId]);
    
    res.json({
      success: true,
      data: {
        id: 'cart_' + userId,
        userId,
        items: userCarts[userId],
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('❌ Ошибка:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Обновить количество (PUT)
app.put('/api/cart/update', (req, res) => {
  try {
    const sessionId = req.cookies.sessionId;
    if (!sessionId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }
    
    const userId = sessionId.split('_')[0];
    const { productId, quantity } = req.body;
    
    console.log('🔄 Обновление:', { userId, productId, quantity });
    
    if (userCarts[userId]) {
      const item = userCarts[userId].find((i: any) => i.productId === productId);
      if (item) {
        if (quantity <= 0) {
          userCarts[userId] = userCarts[userId].filter((i: any) => i.productId !== productId);
        } else {
          item.quantity = quantity;
        }
      }
    }
    
    res.json({
      success: true,
      data: {
        id: 'cart_' + userId,
        userId,
        items: userCarts[userId] || [],
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('❌ Ошибка обновления:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Удалить товар (DELETE)
app.delete('/api/cart/remove/:productId', (req, res) => {
  try {
    const sessionId = req.cookies.sessionId;
    if (!sessionId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }
    
    const userId = sessionId.split('_')[0];
    const { productId } = req.params;
    
    console.log('🗑️ Удаление:', { userId, productId });
    
    if (userCarts[userId]) {
      userCarts[userId] = userCarts[userId].filter((i: any) => i.productId !== productId);
    }
    
    res.json({
      success: true,
      data: {
        id: 'cart_' + userId,
        userId,
        items: userCarts[userId] || [],
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('❌ Ошибка удаления:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// ========== ДОСТАВКА ==========
const deliveries: any[] = [];

app.post('/api/delivery', (req, res) => {
  try {
    const sessionId = req.cookies.sessionId;
    if (!sessionId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }
    
    const userId = sessionId.split('_')[0];
    const { address, phone, email, paymentMethod, captcha } = req.body;
    
    console.log('📦 Доставка:', { userId, address, phone, email, paymentMethod, captcha });
    
    // Проверка капчи
    if (captcha !== '1234') {
      return res.status(400).json({ success: false, error: 'Неверная капча' });
    }
    
    // Проверяем корзину
    if (!userCarts[userId] || userCarts[userId].length === 0) {
      return res.status(400).json({ success: false, error: 'Корзина пуста' });
    }
    
    // Создаем доставку
    const newDelivery = {
      id: Date.now().toString(),
      userId,
      address,
      phone,
      email,
      paymentMethod,
      items: [...userCarts[userId]],
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    deliveries.push(newDelivery);
    
    // Очищаем корзину
    userCarts[userId] = [];
    
    console.log('✅ Доставка оформлена:', newDelivery.id);
    
    res.json({
      success: true,
      data: {
        id: newDelivery.id,
        status: newDelivery.status,
        createdAt: newDelivery.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Ошибка доставки:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Получить доставки пользователя
app.get('/api/delivery', (req, res) => {
  try {
    const sessionId = req.cookies.sessionId;
    if (!sessionId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }
    
    const userId = sessionId.split('_')[0];
    const userDeliveries = deliveries.filter(d => d.userId === userId);
    
    res.json({
      success: true,
      data: userDeliveries
    });
  } catch (error) {
    console.error('❌ Ошибка получения доставок:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`\n🚀 Сервер запущен на http://localhost:${PORT}`);
  console.log(`📁 Фото: http://localhost:${PORT}/images/`);
  console.log(`📦 Товаров: 6`);
  console.log(`🛒 Корзина: работает (GET, POST, PUT, DELETE)`);
  console.log(`📦 Доставка: работает (POST, GET)\n`);
});

export default app;