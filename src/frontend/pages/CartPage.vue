<template>
  <div class="cart-page">
    <h1 class="page-title">🛒 Корзина</h1>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Загрузка корзины...</p>
    </div>
    
    <div v-else-if="cart.items.length === 0" class="empty-cart">
      <div class="empty-cart-icon">🛒</div>
      <h2>Корзина пуста</h2>
      <p>Добавьте товары, чтобы оформить заказ</p>
      <router-link to="/" class="btn-primary">Перейти к покупкам</router-link>
    </div>
    
    <div v-else class="cart-content">
      <div class="cart-items">
        <div v-for="item in cart.items" :key="item.productId" class="cart-item">
          <div class="item-image">
            <img 
              :src="item.product?.imageUrl || '/images/placeholder.jpg'" 
              :alt="item.product?.name"
              @error="handleImageError"
            >
          </div>
          
          <div class="item-info">
            <h3 class="item-title">{{ item.product?.name }}</h3>
            <p class="item-price">{{ formatPrice(item.product?.price || 0) }}</p>
          </div>
          
          <div class="item-quantity">
            <button @click="updateQuantity(item.productId, item.quantity - 1)" class="qty-btn">−</button>
            <span class="qty-value">{{ item.quantity }}</span>
            <button @click="updateQuantity(item.productId, item.quantity + 1)" class="qty-btn">+</button>
          </div>
          
          <div class="item-total">
            {{ formatPrice((item.product?.price || 0) * item.quantity) }}
          </div>
          
          <button @click="removeItem(item.productId)" class="remove-btn" title="Удалить">
            <span class="remove-icon">🗑️</span>
          </button>
        </div>
      </div>
      
      <div class="cart-summary">
        <h3>Итого</h3>
        
        <div class="summary-row">
          <span>Товары:</span>
          <span>{{ totalItems }} шт.</span>
        </div>
        
        <div class="summary-row">
          <span>Сумма:</span>
          <span class="summary-price">{{ formatPrice(totalPrice) }}</span>
        </div>
        
        <router-link to="/delivery" class="checkout-btn">
          Оформить доставку
        </router-link>
        
        <button @click="clearCart" class="clear-btn" :disabled="clearing">
          {{ clearing ? 'Очистка...' : 'Очистить корзину' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { apiService } from '../services/api';

interface CartItem {
  productId: string;
  quantity: number;
  addedAt: string;
  product?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
  };
}

interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  updatedAt: string;
}

const cart = ref<Cart>({ id: '', userId: '', items: [], updatedAt: '' });
const loading = ref(true);
const clearing = ref(false);

onMounted(async () => {
  await loadCart();
});

const loadCart = async () => {
  try {
    loading.value = true;
    cart.value = await apiService.getCart();
  } catch (error) {
    console.error('Ошибка загрузки корзины:', error);
  } finally {
    loading.value = false;
  }
};

const totalItems = computed(() => {
  return cart.value.items.reduce((sum, item) => sum + item.quantity, 0);
});

const totalPrice = computed(() => {
  return cart.value.items.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);
});

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0
  }).format(price);
};

const updateQuantity = async (productId: string, newQuantity: number) => {
  if (newQuantity < 1) return;
  
  try {
    await apiService.updateCartItem(productId, newQuantity);
    await loadCart();
    emit('update-cart', totalItems.value);
  } catch (error) {
    console.error('Ошибка обновления:', error);
  }
};

const removeItem = async (productId: string) => {
  if (!confirm('Удалить товар из корзины?')) return;
  
  try {
    await apiService.removeFromCart(productId);
    await loadCart();
    emit('update-cart', totalItems.value);
  } catch (error) {
    console.error('Ошибка удаления:', error);
  }
};

const clearCart = async () => {
  if (!confirm('Очистить корзину?')) return;
  
  try {
    clearing.value = true;
    // Удаляем все товары по одному
    for (const item of cart.value.items) {
      await apiService.removeFromCart(item.productId);
    }
    await loadCart();
    emit('update-cart', 0);
  } catch (error) {
    console.error('Ошибка очистки:', error);
  } finally {
    clearing.value = false;
  }
};

const handleImageError = (e: Event) => {
  const img = e.target as HTMLImageElement;
  img.src = '/images/placeholder.jpg';
};

const emit = defineEmits(['update-cart']);
</script>

<style scoped>
.cart-page {
  animation: fadeIn 0.5s ease;
}

.page-title {
  font-size: 2rem;
  margin-bottom: 2rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.empty-cart {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 20px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.empty-cart-icon {
  font-size: 5rem;
  margin-bottom: 1rem;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

.empty-cart h2 {
  margin-bottom: 0.5rem;
  color: #333;
}

.empty-cart p {
  color: #666;
  margin-bottom: 2rem;
}

.btn-primary {
  display: inline-block;
  padding: 1rem 2rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  text-decoration: none;
  border-radius: 10px;
  font-weight: bold;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.cart-content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
}

.cart-items {
  background: white;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.cart-item {
  display: grid;
  grid-template-columns: 100px 1fr auto auto auto;
  gap: 1rem;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #f0f0f0;
}

.cart-item:last-child {
  border-bottom: none;
}

.item-image {
  width: 100px;
  height: 100px;
  border-radius: 10px;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  min-width: 200px;
}

.item-title {
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
  color: #333;
}

.item-price {
  color: #667eea;
  font-weight: bold;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.qty-btn {
  width: 30px;
  height: 30px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.qty-btn:hover {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.qty-value {
  min-width: 30px;
  text-align: center;
  font-weight: bold;
}

.item-total {
  font-size: 1.2rem;
  font-weight: bold;
  color: #667eea;
  min-width: 100px;
  text-align: right;
}

.remove-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: #fee;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.remove-btn:hover {
  background: #ff4757;
  color: white;
  transform: scale(1.1);
}

.remove-icon {
  font-size: 1.2rem;
}

.cart-summary {
  background: white;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 100px;
}

.cart-summary h3 {
  margin-bottom: 1.5rem;
  color: #333;
  font-size: 1.3rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f0f0f0;
}

.summary-price {
  font-size: 1.3rem;
  font-weight: bold;
  color: #667eea;
}

.checkout-btn {
  display: block;
  width: 100%;
  padding: 1rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  text-align: center;
  text-decoration: none;
  border-radius: 10px;
  font-weight: bold;
  margin: 1.5rem 0 1rem;
  transition: all 0.3s ease;
}

.checkout-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.clear-btn {
  width: 100%;
  padding: 0.8rem;
  background: none;
  border: 2px solid #ff4757;
  color: #ff4757;
  border-radius: 10px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.clear-btn:hover:not(:disabled) {
  background: #ff4757;
  color: white;
}

.clear-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading {
  text-align: center;
  padding: 3rem;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 3px solid #f0f2f5;
  border-top-color: #667eea;
  border-radius: 50%;
  margin: 0 auto 1rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .cart-content {
    grid-template-columns: 1fr;
  }
  
  .cart-item {
    grid-template-columns: 80px 1fr;
    gap: 1rem;
  }
  
  .item-quantity {
    grid-column: 2;
  }
  
  .item-total {
    grid-column: 2;
    text-align: left;
  }
  
  .remove-btn {
    grid-column: 2;
    justify-self: start;
  }
}
</style>