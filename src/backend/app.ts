import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import path from 'path';

// Импорт роутов
import localeRoutes from './routes/locale.routes';
import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import commentRoutes from './routes/comments.routes';
import recommendationRoutes from './routes/recommendation.routes';
import { localeMiddleware } from './middleware/locale.middleware';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Настройка сессий
app.use(session({
  secret: 'your-secret-key-change-this-in-production',
  resave: false,
  saveUninitialized: true,
  cookie: {
    secure: false,  // для development (http)
    httpOnly: true,
    // НЕ указываем maxAge - кука умрет при закрытии браузера
  }
}));

// Middleware локализации
app.use(localeMiddleware);

// Статические файлы фронтенда
app.use(express.static(path.join(__dirname, '../../dist/frontend')));

// Подключение роутов
app.use('/api/locale', localeRoutes);
app.use('/api', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api', recommendationRoutes);

// Временное хранилище товаров
export interface Comment {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  text: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  tags: string[];
  imageUrl?: string;
  likes: number;
  comments: Comment[];
}

export const products: Product[] = [
  {
    id: '1',
    name: 'Кока-Кола',
    price: 100,
    description: 'Классический газированный напиток',
    tags: ['холодный', 'сладкий', 'газированный'],
    likes: 0,
    comments: []
  },
  {
    id: '2',
    name: 'Спрайт',
    price: 90,
    description: 'Лимонад с цитрусовым вкусом',
    tags: ['холодный', 'цитрусовый', 'газированный'],
    likes: 0,
    comments: []
  },
  {
    id: '3',
    name: 'Фанта',
    price: 95,
    description: 'Апельсиновый газированный напиток',
    tags: ['холодный', 'фруктовый', 'газированный'],
    likes: 0,
    comments: []
  }
];

// Временное хранилище пользователей
export enum UserRole {
  GUEST = 'guest',
  USER = 'user',
  MANAGER = 'manager',
  ADMIN = 'admin'
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  createdAt: Date;
}

export const users: User[] = [
  {
    id: '1',
    username: 'admin',
    password: 'admin123',
    role: UserRole.ADMIN,
    createdAt: new Date()
  },
  {
    id: '2',
    username: 'user',
    password: 'user123',
    role: UserRole.USER,
    createdAt: new Date()
  }
];

// Расширение типа Session
declare module 'express-session' {
  interface SessionData {
    userId?: string;
    userRole?: UserRole;
    userName?: string;
    loginTime?: number;
    locale?: string;
    showLocaleBanner?: boolean;
    likedTags?: Record<string, number>;
  }
}

// Базовый маршрут
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Заглушка для корневого маршрута (отдача HTML)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../dist/frontend/index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Admin credentials: admin / admin123`);
  console.log(`User credentials: user / user123`);
});

export default app;