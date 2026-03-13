import { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';

const router = Router();

// Путь к файлу с корзинами
const CARTS_FILE = path.join(__dirname, '../../../data/carts.json');

// Вспомогательная функция для чтения корзин
async function readCarts() {
  try {
    const data = await fs.readFile(CARTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Вспомогательная функция для записи корзин
async function writeCarts(carts: any) {
  await fs.writeFile(CARTS_FILE, JSON.stringify(carts, null, 2));
}

// Получить корзину пользователя
router.get('/', async (req: any, res: any) => {
  try {
    const userId = req.cookies.sessionId?.split('_')[0];
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }

    const carts = await readCarts();
    let cart = carts.find((c: any) => c.userId === userId);

    if (!cart) {
      cart = {
        id: Date.now().toString(),
        userId,
        items: [],
        updatedAt: new Date().toISOString()
      };
      carts.push(cart);
      await writeCarts(carts);
    }

    // Загружаем информацию о товарах
    const productsData = await fs.readFile(path.join(__dirname, '../../../data/products.json'), 'utf-8');
    const products = JSON.parse(productsData);

    // Обогащаем товары данными
    const itemsWithProducts = cart.items.map((item: any) => ({
      ...item,
      product: products.find((p: any) => p.id === item.productId) || null
    }));

    res.json({
      success: true,
      data: {
        ...cart,
        items: itemsWithProducts
      }
    });
  } catch (error) {
    console.error('Ошибка получения корзины:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Добавить товар в корзину
router.post('/add', async (req: any, res: any) => {
  try {
    const userId = req.cookies.sessionId?.split('_')[0];
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }

    const { productId, quantity } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ success: false, error: 'Неверные данные' });
    }

    const carts = await readCarts();
    let cart = carts.find((c: any) => c.userId === userId);

    if (!cart) {
      cart = {
        id: Date.now().toString(),
        userId,
        items: [],
        updatedAt: new Date().toISOString()
      };
      carts.push(cart);
    }

    // Проверяем, есть ли уже такой товар
    const existingItem = cart.items.find((i: any) => i.productId === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId,
        quantity,
        addedAt: new Date().toISOString()
      });
    }

    cart.updatedAt = new Date().toISOString();
    await writeCarts(carts);

    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error('Ошибка добавления в корзину:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Обновить количество товара
router.put('/update', async (req: any, res: any) => {
  try {
    const userId = req.cookies.sessionId?.split('_')[0];
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }

    const { productId, quantity } = req.body;
    if (!productId || quantity === undefined) {
      return res.status(400).json({ success: false, error: 'Неверные данные' });
    }

    const carts = await readCarts();
    const cart = carts.find((c: any) => c.userId === userId);

    if (!cart) {
      return res.status(404).json({ success: false, error: 'Корзина не найдена' });
    }

    const item = cart.items.find((i: any) => i.productId === productId);
    
    if (item) {
      if (quantity <= 0) {
        // Удаляем товар если количество 0 или меньше
        cart.items = cart.items.filter((i: any) => i.productId !== productId);
      } else {
        item.quantity = quantity;
      }
      cart.updatedAt = new Date().toISOString();
      await writeCarts(carts);
    }

    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error('Ошибка обновления корзины:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

// Удалить товар из корзины
router.delete('/remove/:productId', async (req: any, res: any) => {
  try {
    const userId = req.cookies.sessionId?.split('_')[0];
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Не авторизован' });
    }

    const { productId } = req.params;

    const carts = await readCarts();
    const cart = carts.find((c: any) => c.userId === userId);

    if (cart) {
      cart.items = cart.items.filter((i: any) => i.productId !== productId);
      cart.updatedAt = new Date().toISOString();
      await writeCarts(carts);
    }

    res.json({
      success: true,
      data: cart || { items: [] }
    });
  } catch (error) {
    console.error('Ошибка удаления из корзины:', error);
    res.status(500).json({ success: false, error: 'Ошибка сервера' });
  }
});

export default router;