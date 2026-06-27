import { Router } from 'express';
import { products, Comment } from '../app';

const router = Router();

// Получить комментарии товара
router.get('/products/:productId/comments', (req, res) => {
  const product = products.find(p => p.id === req.params.productId);
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  const avgRating = product.comments.length
    ? product.comments.reduce((sum, c) => sum + c.rating, 0) / product.comments.length
    : 0;
  
  res.json({
    comments: product.comments,
    averageRating: avgRating,
    totalReviews: product.comments.length
  });
});

// Добавить комментарий (только авторизованные)
router.post('/products/:productId/comments', (req, res) => {
  // Проверка авторизации
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const product = products.find(p => p.id === req.params.productId);
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  const { rating, text } = req.body;
  
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }
  
  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: 'Comment text is required' });
  }
  
  const newComment: Comment = {
    id: Date.now().toString(),
    userId: req.session.userId,
    userName: req.session.userName || 'Anonymous',
    rating: Number(rating),
    text: text.trim(),
    date: new Date().toISOString()
  };
  
  product.comments.push(newComment);
  
  const avgRating = product.comments.reduce((sum, c) => sum + c.rating, 0) / product.comments.length;
  
  res.json({
    success: true,
    comment: newComment,
    averageRating: avgRating
  });
});

export default router;