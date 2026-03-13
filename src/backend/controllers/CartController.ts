import { Response } from 'express';
import { CartModel } from '../models/CartModel';
import { ProductModel } from '../models/ProductModel';
import { AuthRequest } from '../middleware/authMiddleware';
import { Cart, Product } from '../../shared/types';

export class CartController {
  private cartModel: CartModel;
  private productModel: ProductModel;

  constructor() {
    this.cartModel = new CartModel();
    this.productModel = new ProductModel();
  }


  private getStringParam(param: string | string[] | undefined): string | undefined {
    if (Array.isArray(param)) {
      return param[0];
    }
    return param;
  }


  getCart = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const cart = await this.cartModel.getOrCreateCart(req.user.id);
      
      const products: Product[] = await this.productModel.findAll();
      
      const cartWithProducts = {
        ...cart,
        items: cart.items.map((item) => {
          const product = products.find(p => p.id === item.productId);
          return {
            ...item,
            product: product || null
          };
        }).filter(item => item.product !== null) 
      };

      res.json({
        success: true,
        data: cartWithProducts
      });
    } catch (error) {
      console.error('Get cart error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при получении корзины'
      });
    }
  };


  addToCart = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const { productId, quantity } = req.body;

      if (!productId || !quantity || quantity < 1) {
        res.status(400).json({
          success: false,
          error: 'Неверные данные: productId и quantity обязательны'
        });
        return;
      }

      const product = await this.productModel.findById(productId);
      if (!product) {
        res.status(404).json({
          success: false,
          error: 'Товар не найден'
        });
        return;
      }

      const cart = await this.cartModel.addItem(req.user.id, productId, quantity);
      
      res.json({
        success: true,
        data: cart
      });
    } catch (error) {
      console.error('Add to cart error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при добавлении в корзину'
      });
    }
  };


  updateCartItem = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const { productId, quantity } = req.body;

      if (!productId || quantity === undefined) {
        res.status(400).json({
          success: false,
          error: 'Неверные данные: productId и quantity обязательны'
        });
        return;
      }

      const cart = await this.cartModel.updateItem(req.user.id, productId, quantity);
      
      if (!cart) {
        res.status(404).json({
          success: false,
          error: 'Корзина или товар не найдены'
        });
        return;
      }

      res.json({
        success: true,
        data: cart
      });
    } catch (error) {
      console.error('Update cart error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при обновлении корзины'
      });
    }
  };


  removeFromCart = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const productIdParam = req.params.productId;
      const productId = this.getStringParam(productIdParam);

      if (!productId) {
        res.status(400).json({
          success: false,
          error: 'ID товара не указан'
        });
        return;
      }

      const cart = await this.cartModel.removeItem(req.user.id, productId);
      
      if (!cart) {
        res.status(404).json({
          success: false,
          error: 'Корзина не найдена'
        });
        return;
      }

      res.json({
        success: true,
        data: cart
      });
    } catch (error) {
      console.error('Remove from cart error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при удалении из корзины'
      });
    }
  };


  clearCart = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Не авторизован'
        });
        return;
      }

      const cart = await this.cartModel.clearCart(req.user.id);
      
      if (!cart) {
        res.status(404).json({
          success: false,
          error: 'Корзина не найдена'
        });
        return;
      }

      res.json({
        success: true,
        data: cart
      });
    } catch (error) {
      console.error('Clear cart error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при очистке корзины'
      });
    }
  };
}