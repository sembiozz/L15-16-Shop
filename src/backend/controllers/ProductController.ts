import { Request, Response } from 'express';
import { ProductModel } from '../models/ProductModel';
import { extractProductQueryParams } from '../utils/helpers';
import { Product } from '../../shared/types';

export class ProductController {
  private productModel: ProductModel;

  constructor() {
    this.productModel = new ProductModel();
  }


  private getStringParam(param: string | string[] | undefined): string | undefined {
    if (Array.isArray(param)) {
      return param[0];
    }
    return param;
  }

  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const params = extractProductQueryParams(req);
      const products = await this.productModel.findWithFilters(params);
      
      res.json({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при получении товаров'
      });
    }
  };

  
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const idParam = req.params.id;
      const id = this.getStringParam(idParam);
      
      if (!id) {
        res.status(400).json({
          success: false,
          error: 'ID товара не указан или имеет неверный формат'
        });
        return;
      }

      const product = await this.productModel.findById(id);
      
      if (!product) {
        res.status(404).json({
          success: false,
          error: 'Товар не найден'
        });
        return;
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('Get product by id error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при получении товара'
      });
    }
  };


  getCategories = async (req: Request, res: Response): Promise<void> => {
    try {
      const products: Product[] = await this.productModel.findAll();
      
      const categories = [...new Set(products.map(p => p.category))];
      
      res.json({
        success: true,
        data: categories,
        count: categories.length
      });
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при получении категорий'
      });
    }
  };


  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const productData = req.body;
      
      if (!productData.name || !productData.price || !productData.category) {
        res.status(400).json({
          success: false,
          error: 'Название, цена и категория обязательны'
        });
        return;
      }

      const newProduct = await this.productModel.create({
        name: productData.name,
        description: productData.description || '',
        price: Number(productData.price),
        category: productData.category,
        inStock: productData.inStock !== undefined ? productData.inStock : true,
        imageUrl: productData.imageUrl
      });

      res.status(201).json({
        success: true,
        data: newProduct
      });
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при создании товара'
      });
    }
  };


  getByCategory = async (req: Request, res: Response): Promise<void> => {
    try {
      const categoryParam = req.params.category;
      const category = this.getStringParam(categoryParam);
      
      if (!category) {
        res.status(400).json({
          success: false,
          error: 'Категория не указана'
        });
        return;
      }

      const products: Product[] = await this.productModel.findAll();
      const filteredProducts = products.filter(p => p.category === category);
      
      res.json({
        success: true,
        data: filteredProducts,
        count: filteredProducts.length
      });
    } catch (error) {
      console.error('Get by category error:', error);
      res.status(500).json({
        success: false,
        error: 'Ошибка при получении товаров по категории'
      });
    }
  };
}