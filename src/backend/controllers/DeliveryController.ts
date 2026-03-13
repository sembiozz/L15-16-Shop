import { Response } from 'express';
import { DeliveryModel } from '../models/DeliveryModel';
import { CartModel } from '../models/CartModel';
import { AuthRequest } from '../middleware/authMiddleware';

export class DeliveryController {
  private deliveryModel: DeliveryModel;
  private cartModel: CartModel;

  constructor() {
    this.deliveryModel = new DeliveryModel();
    this.cartModel = new CartModel();
  }

  getUserDeliveries = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const deliveries = await this.deliveryModel.findByUserId(req.user.id);
      
      res.json({
        success: true,
        data: deliveries
      });
    } catch (error) {
      console.error('Get deliveries error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при получении доставок'
      });
    }
  };

  createDelivery = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const { address, phone, email, paymentMethod, captcha } = req.body;

      if (!address || !phone || !email || !paymentMethod) {
        res.status(400).json({
          success: false,
          error: 'Все поля обязательны для заполнения'
        });
        return;
      }

      if (captcha && captcha !== '1234') {
        res.status(400).json({
          success: false,
          error: 'Неверная капча'
        });
        return;
      }

      const cart = await this.cartModel.findByUserId(req.user.id);
      
      if (!cart || cart.items.length === 0) {
        res.status(400).json({
          success: false,
          error: 'Корзина пуста'
        });
        return;
      }

      const delivery = await this.deliveryModel.create({
        userId: req.user.id,
        cartId: cart.id,
        address,
        phone,
        email,
        paymentMethod
      });

      await this.cartModel.clearCart(req.user.id);

      res.status(201).json({
        success: true,
        data: delivery
      });
    } catch (error) {
      console.error('Create delivery error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при создании доставки'
      });
    }
  };
}