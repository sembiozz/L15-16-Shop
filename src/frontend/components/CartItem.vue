<template>
  <div class="cart-item" :data-cart-item-id="item.productId">
    <div class="item-image">
      <img :src="item.product?.imageUrl || '/images/placeholder.jpg'" :alt="item.product?.name">
    </div>
    
    <div class="item-info">
      <h4 class="item-title" :data-title="'basket'">{{ item.product?.name }}</h4>
      <p class="item-price" :data-price="'basket'">{{ formatPrice(item.product?.price || 0) }}</p>
    </div>
    
    <div class="item-quantity">
      <button @click="decrementQuantity" :disabled="item.quantity <= 1">-</button>
      <span>{{ item.quantity }}</span>
      <button @click="incrementQuantity" :disabled="item.quantity >= 99">+</button>
    </div>
    
    <div class="item-total">
      {{ formatPrice((item.product?.price || 0) * item.quantity) }}
    </div>
    
    <button @click="removeItem" class="btn-remove" title="Удалить из корзины">
      🗑️
    </button>
  </div>
</template>

<script setup lang="ts">
import type { CartItemWithProduct } from '../pages/CartPage.vue';

const props = defineProps<{
  item: CartItemWithProduct;
}>();

const emit = defineEmits<{
  (e: 'update-quantity', productId: string, quantity: number): void;
  (e: 'remove', productId: string): void;
}>();

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0
  }).format(price);
};

const incrementQuantity = () => {
  if (props.item.quantity < 99) {
    emit('update-quantity', props.item.productId, props.item.quantity + 1);
  }
};

const decrementQuantity = () => {
  if (props.item.quantity > 1) {
    emit('update-quantity', props.item.productId, props.item.quantity - 1);
  }
};

const removeItem = () => {
  if (confirm('Удалить товар из корзины?')) {
    emit('remove', props.item.productId);
  }
};
</script>

<style scoped>
.cart-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  margin-bottom: 1rem;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.item-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f8f9fa;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 2;
}

.item-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: #333;
}

.item-price {
  color: #42b883;
  font-weight: 500;
  font-size: 0.875rem;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.item-quantity button {
  width: 30px;
  height: 30px;
  border: 1px solid #dee2e6;
  background-color: #f8f9fa;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.item-quantity button:hover:not(:disabled) {
  background-color: #e9ecef;
  border-color: #42b883;
}

.item-quantity button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.item-quantity span {
  min-width: 30px;
  text-align: center;
  font-weight: 500;
}

.item-total {
  flex: 1;
  text-align: right;
  font-weight: 700;
  color: #42b883;
  font-size: 1.125rem;
}

.btn-remove {
  width: 36px;
  height: 36px;
  border: none;
  background-color: #f8f9fa;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.125rem;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-remove:hover {
  background-color: #dc3545;
  color: white;
  transform: scale(1.1);
}
</style>