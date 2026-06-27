import { Router } from 'express';
import { products } from '../app';

const router = Router();

// Очистка старых рекомендаций (>3 дней)
const cleanupOldRecommendations = (likedTags: Record<string, number>) => {
  const now = Date.now();
  const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;
  
  for (const tag in likedTags) {
    if (now - likedTags[tag] > THREE_DAYS) {
      delete likedTags[tag];
    }
  }
};

router.post('/products/:id/like', (req, res) => {
  const productId = req.params.id;
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  // Инициализируем likedTags если нет
  if (!req.session.likedTags) {
    req.session.likedTags = {};
  }
  
  // Добавляем теги товара с текущим timestamp
  product.tags.forEach(tag => {
    if (req.session.likedTags) {
      req.session.likedTags[tag] = Date.now();
    }
  });
  
  // Увеличиваем счетчик лайков товара
  product.likes = (product.likes || 0) + 1;
  
  res.json({
    success: true,
    likes: product.likes,
    recommendations: Object.keys(req.session.likedTags || {})
  });
});

router.get('/recommendations', (req, res) => {
  const likedTags = req.session.likedTags;
  
  if (!likedTags || Object.keys(likedTags).length === 0) {
    // Нет рекомендаций - возвращаем популярные товары
    const popular = [...products]
      .sort((a, b) => (b.likes || 0) - (a.likes || 0))
      .slice(0, 5);
    return res.json({ recommendations: popular, type: 'popular' });
  }
  
  // Очищаем старые теги
  cleanupOldRecommendations(likedTags);
  
  // Получаем теги пользователя
  const userTags = Object.keys(likedTags);
  
  // Находим товары, которые содержат эти теги
  const recommended = products
    .filter(product => product.tags.some(tag => userTags.includes(tag)))
    .sort((a, b) => {
      // Сортируем по свежести лайка
      const aScore = Math.max(...a.tags.map(tag => likedTags[tag] || 0));
      const bScore = Math.max(...b.tags.map(tag => likedTags[tag] || 0));
      return bScore - aScore;
    });
  
  res.json({
    recommendations: recommended.slice(0, 10),
    type: 'personalized',
    basedOnTags: userTags
  });
});

export default router;