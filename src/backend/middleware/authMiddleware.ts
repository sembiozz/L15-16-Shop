import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/UserModel';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    login: string;
  };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sessionId = req.cookies.sessionId;
    
    if (!sessionId) {
      res.status(401).json({ 
        success: false, 
        error: 'Не авторизован' 
      });
      return;
    }

    const userId = sessionId.split('_')[0];
    
    const userModel = new UserModel();
    const user = await userModel.findById(userId);
    
    if (!user) {
      res.clearCookie('sessionId');
      res.status(401).json({ 
        success: false, 
        error: 'Сессия недействительна' 
      });
      return;
    }

    req.user = {
      id: user.id,
      login: user.login
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка аутентификации' 
    });
  }
};