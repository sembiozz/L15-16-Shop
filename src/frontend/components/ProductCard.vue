<template>
  <div class="product-card" :data-product-id="product.id">
    <div class="product-image">
      <img :src="product.imageUrl || '/images/placeholder.jpg'" :alt="product.name">
      <span v-if="!product.inStock" class="out-of-stock">Нет в наличии</span>
    </div>
    
    <div class="product-info">
      <h3 class="product-title" :data-title="product.name">{{ product.name }}</h3>
      <p class="product-description">{{ product.description }}</p>
      
      <div class="product-meta">
        <span class="product-category">{{ product.category }}</span>
        <span class="product-price" :data-price="product.price">{{ formatPrice(product.price) }}</span>
      </div>
      
      <div class="product-actions">
        <div v-if="product.inStock" class="quantity-selector">
          <button @click="decrementQuantity" :disabled="quantity <= 1">-</button>
          <input 
            type="number" 
            v-model.number="quantity" 
            min="1" 
            max="99"
            @change="updateQuantity"
          >
          <button @click="incrementQuantity" :disabled="quantity >= 99">+</button>
        </div>
        
        <button 
          v-if="product.inStock"
          @click="addToCart" 
          class="btn-add-to-cart"
          :disabled="isAdding"
        >
          {{ isAdding ? 'Добавление...' : 'В корзину' }}
        </button>
        <button v-else class="btn-disabled" disabled>Нет в наличии</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Product } from '../../../shared/types';
import { apiService } from '../services/api';

const props = defineProps<{
  product: Product;
}>();

const emit = defineEmits<{
  (e: 'added-to-cart'): void;
}>();

const quantity = ref(1);
const isAdding = ref(false);

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0
  }).format(price);
};

const incrementQuantity = () => {
  if (quantity.value < 99) {
    quantity.value++;
  }
};

const decrementQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

const updateQuantity = () => {
  if (quantity.value < 1) quantity.value = 1;
  if (quantity.value > 99) quantity.value = 99;
};

const addToCart = async () => {
  try {
    isAdding.value = true;
    await apiService.addToCart(props.product.id, quantity.value);
    emit('added-to-cart');
    
    // Показываем уведомление
    alert(`Товар "${props.product.name}" добавлен в корзину`);
  } catch (error) {
    console.error('Error adding to cart:', error);
    alert('Ошибка при добавлении товара в корзину');
  } finally {
    isAdding.value = false;
  }
};
</script>

<style scoped>
.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
  background-color: #f8f9fa;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.out-of-stock {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(220, 53, 69, 0.9);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 500;
}

.product-info {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #333;
  cursor: pointer;
}

.product-title:hover {
  color: #42b883;
}

.product-description {
  color: #6c757d;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  line-height: 1.5;
  flex: 1;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.product-category {
  background-color: #e9ecef;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  color: #495057;
}

.product-price {
  font-size: 1.5rem;
  font-weight: 700;
  color: #42b883;
}

.product-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.quantity-selector {
  display: flex;
  align-items: center;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  overflow: hidden;
}

.quantity-selector button {
  width: 36px;
  height: 36px;
  border: none;
  background-color: #f8f9fa;
  cursor: pointer;
  font-size: 1.25rem;
  transition: background-color 0.3s;
}

.quantity-selector button:hover:not(:disabled) {
  background-color: #e9ecef;
}

.quantity-selector button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-selector input {
  width: 50px;
  height: 36px;
  border: none;
  border-left: 1px solid #dee2e6;
  border-right: 1px solid #dee2e6;
  text-align: center;
  font-size: 1rem;
  -moz-appearance: textfield;
}

.quantity-selector input::-webkit-outer-spin-button,
.quantity-selector input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.quantity-selector input:focus {
  outline: none;
}

.btn-add-to-cart {
  flex: 1;
  height: 36px;
  background-color: #42b883;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-add-to-cart:hover:not(:disabled) {
  background-color: #3aa876;
}

.btn-add-to-cart:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-disabled {
  flex: 1;
  height: 36px;
  background-color: #e9ecef;
  color: #6c757d;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: not-allowed;
}
</style>