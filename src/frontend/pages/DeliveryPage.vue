<template>
  <div class="delivery-page">
    <h1 class="page-title">📦 Оформление доставки</h1>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Загрузка...</p>
    </div>
    
    <div v-else-if="cart.items.length === 0" class="empty-cart">
      <div class="empty-cart-icon">🛒</div>
      <h2>Корзина пуста</h2>
      <p>Добавьте товары для оформления доставки</p>
      <router-link to="/" class="btn-primary">Перейти к покупкам</router-link>
    </div>
    
    <div v-else class="delivery-content">
      <div class="delivery-form-container">
        <form @submit.prevent="submitDelivery" class="delivery-form">
          <h2 class="form-section-title">📍 Адрес доставки</h2>
          
          <div class="form-group">
            <label>Город</label>
            <input 
              v-model="form.city" 
              type="text" 
              class="form-input" 
              placeholder="Введите город"
              required
            >
          </div>
          
          <div class="form-group">
            <label>Улица</label>
            <input 
              v-model="form.street" 
              type="text" 
              class="form-input" 
              placeholder="Введите улицу"
              required
            >
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Дом</label>
              <input 
                v-model="form.house" 
                type="text" 
                class="form-input" 
                placeholder="№"
                required
              >
            </div>
            
            <div class="form-group">
              <label>Квартира</label>
              <input 
                v-model="form.apartment" 
                type="text" 
                class="form-input" 
                placeholder="№"
              >
            </div>
          </div>
          
          <h2 class="form-section-title">📞 Контактные данные</h2>
          
          <div class="form-group">
            <label>Телефон</label>
            <input 
              v-model="form.phone" 
              type="tel" 
              class="form-input" 
              placeholder="+375 (29) 999-99-99"
              required
            >
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <input 
              v-model="form.email" 
              type="email" 
              class="form-input" 
              placeholder="example@mail.com"
              required
            >
          </div>
          
          <h2 class="form-section-title">💳 Способ оплаты</h2>
          
          <div class="payment-methods">
            <label class="payment-method">
              <input type="radio" v-model="form.paymentMethod" value="card" checked>
              <span class="payment-label">
                <span class="payment-icon">💳</span>
                Картой онлайн
              </span>
            </label>
            
            <label class="payment-method">
              <input type="radio" v-model="form.paymentMethod" value="cash">
              <span class="payment-label">
                <span class="payment-icon">💰</span>
                Наличными при получении
              </span>
            </label>
          </div>
          
          <h2 class="form-section-title">🔒 Подтверждение</h2>
          
          <div class="form-group">
            <label>Введите код: <strong>1234</strong></label>
            <input 
              v-model="form.captcha" 
              type="text" 
              class="form-input" 
              placeholder="Введите код"
              required
            >
          </div>
          
          <div v-if="error" class="error-message">
            {{ error }}
          </div>
          
          <div v-if="success" class="success-message">
            ✅ Заказ успешно оформлен! Номер: {{ orderNumber }}
          </div>
          
          <button type="submit" class="submit-btn" :disabled="submitting">
            <span v-if="submitting" class="spinner-small"></span>
            {{ submitting ? 'Оформление...' : 'Подтвердить заказ' }}
          </button>
        </form>
      </div>
      
      <div class="order-summary">
        <h3>Ваш заказ</h3>
        
        <div class="summary-items">
          <div v-for="item in cart.items" :key="item.productId" class="summary-item">
            <div class="summary-item-info">
              <span class="summary-item-name">{{ item.product?.name }}</span>
              <span class="summary-item-quantity">x{{ item.quantity }}</span>
            </div>
            <span class="summary-item-price">
              {{ formatPrice((item.product?.price || 0) * item.quantity) }}
            </span>
          </div>
        </div>
        
        <div class="summary-total">
          <span>Итого:</span>
          <span class="total-price">{{ formatPrice(totalPrice) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { apiService } from '../services/api';

interface CartItem {
  productId: string;
  quantity: number;
  product?: {
    name: string;
    price: number;
  };
}

interface Cart {
  items: CartItem[];
}

const router = useRouter();
const cart = ref<Cart>({ items: [] });
const loading = ref(true);
const submitting = ref(false);
const error = ref('');
const success = ref(false);
const orderNumber = ref('');

const form = ref({
  city: '',
  street: '',
  house: '',
  apartment: '',
  phone: '',
  email: '',
  paymentMethod: 'card',
  captcha: ''
});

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

const submitDelivery = async () => {
  if (form.value.captcha !== '1234') {
    error.value = 'Неверный код подтверждения';
    return;
  }
  
  try {
    submitting.value = true;
    error.value = '';
    
    const address = {
      city: form.value.city,
      street: `${form.value.street}, д. ${form.value.house}${form.value.apartment ? `, кв. ${form.value.apartment}` : ''}`,
      postalCode: '',
      country: 'Россия'
    };
    
    const delivery = await apiService.createDelivery({
      address,
      phone: form.value.phone,
      email: form.value.email,
      paymentMethod: form.value.paymentMethod,
      captcha: form.value.captcha
    });
    
    success.value = true;
    orderNumber.value = delivery.id;
    
    // Очищаем форму
    form.value = {
      city: '', street: '', house: '', apartment: '',
      phone: '', email: '', paymentMethod: 'card', captcha: ''
    };
    
    // Обновляем счетчик корзины
    emit('update-cart', 0);
    
    // Через 3 секунды переходим на главную
    setTimeout(() => {
      router.push('/');
    }, 3000);
  } catch (err: any) {
    error.value = err.message || 'Ошибка при оформлении заказа';
  } finally {
    submitting.value = false;
  }
};

const emit = defineEmits(['update-cart']);
</script>

<style scoped>
.delivery-page {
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

.delivery-content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
}

.delivery-form-container {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.form-section-title {
  font-size: 1.3rem;
  margin: 1.5rem 0 1rem;
  color: #333;
}

.form-section-title:first-of-type {
  margin-top: 0;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #555;
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: 0.8rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.payment-methods {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.payment-method:hover {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.payment-method input[type="radio"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.payment-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  cursor: pointer;
}

.payment-icon {
  font-size: 1.3rem;
}

.error-message {
  background: #fee;
  color: #ff4757;
  padding: 1rem;
  border-radius: 10px;
  margin-bottom: 1rem;
}

.success-message {
  background: #d4edda;
  color: #155724;
  padding: 1rem;
  border-radius: 10px;
  margin-bottom: 1rem;
}

.submit-btn {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.order-summary {
  background: white;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 100px;
}

.order-summary h3 {
  margin-bottom: 1.5rem;
  color: #333;
  font-size: 1.3rem;
}

.summary-items {
  margin-bottom: 1.5rem;
  max-height: 400px;
  overflow-y: auto;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-item-info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.summary-item-name {
  font-weight: 500;
  color: #333;
}

.summary-item-quantity {
  font-size: 0.9rem;
  color: #666;
}

.summary-item-price {
  font-weight: bold;
  color: #667eea;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 2px solid #e0e0e0;
  font-size: 1.2rem;
  font-weight: bold;
}

.total-price {
  color: #667eea;
  font-size: 1.3rem;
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

.spinner-small {
  width: 20px;
  height: 20px;
  border: 2px solid white;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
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

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .delivery-content {
    grid-template-columns: 1fr;
  }
  
  .order-summary {
    position: static;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>