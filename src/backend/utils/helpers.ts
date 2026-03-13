import { Request } from 'express';
import { ProductQueryParams } from '../../shared/types';

export const extractProductQueryParams = (req: Request): ProductQueryParams => {
  const {
    search,
    category,
    inStock,
    sortBy,
    sortOrder,
    minPrice,
    maxPrice
  } = req.query;

  return {
    search: search as string | undefined,
    category: category as string | undefined,
    inStock: inStock === 'true' ? true : inStock === 'false' ? false : undefined,
    sortBy: (sortBy as 'price' | 'name') || undefined,
    sortOrder: (sortOrder as 'asc' | 'desc') || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined
  };
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};