import { Request, Response } from 'express';
import { UserModel } from '../models/UserModel';
import { RegisterRequest, LoginRequest } from '../../shared/types';
import { AuthRequest } from '../middleware/authMiddleware';

export class UserController {
  private userModel: UserModel;

  constructor() {
    this.userModel = new UserModel();
  }

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const userData: RegisterRequest = req.body;

      if (!userData.name || !userData.email || !userData.login || 
          !userData.phone || !userData.password) {
        res.status(400).json({
          success: false,
          error: 'Все поля обязательны для заполнения'
        });
        return;
      }

      const existingLogin = await this.userModel.findByLogin(userData.login);
      if (existingLogin) {
        res.status(400).json({
          success: false,
          error: 'Пользователь с таким логином уже существует'
        });
        return;
      }

      const existingEmail = await this.userModel.findByEmail(userData.email);
      if (existingEmail) {
        res.status(400).json({
          success: false,
          error: 'Пользователь с таким email уже существует'
        });
        return;
      }

      const newUser = await this.userModel.create(userData);

      const sessionId = `${newUser.id}_${Date.now()}`;
      
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: false, // для разработки
        maxAge: 10 * 60 * 1000, // 10 минут
        sameSite: 'lax'
      });

      res.status(201).json({
        success: true,
        data: {
          id: newUser.id,
          name: newUser.name,
          login: newUser.login,
          email: newUser.email,
          phone: newUser.phone
        }
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при регистрации'
      });
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { login, password }: LoginRequest = req.body;

      const user = await this.userModel.findByLogin(login);
      
      if (!user || user.password !== password) {
        res.status(401).json({
          success: false,
          error: 'Неверный логин или пароль'
        });
        return;
      }

      const sessionId = `${user.id}_${Date.now()}`;
      
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: false,
        maxAge: 10 * 60 * 1000,
        sameSite: 'lax'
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
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при авторизации'
      });
    }
  };

  logout = async (req: AuthRequest, res: Response): Promise<void> => {
    res.clearCookie('sessionId');
    res.json({
      success: true,
      data: { message: 'Успешный выход из системы' }
    });
  };

  getCurrentUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const user = await this.userModel.findById(req.user.id);
    
      if (!user) {
        res.status(404).json({
          success: false,
          error: 'Пользователь не найден'
        });
        return;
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
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при получении данных пользователя'
      });
    }
  };
}