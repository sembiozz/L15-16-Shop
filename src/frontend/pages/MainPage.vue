<template>
  <div class="main-page">
    <div class="hero-section">
      <h1 class="hero-title">Добро пожаловать в L_Shop</h1>
      <p class="hero-subtitle">Лучшие товары по лучшим ценам</p>
      <button class="cta-button" @click="scrollToProducts">Смотреть товары ↓</button>
    </div>

    <div class="features">
      <div class="feature-card">
        <div class="feature-icon">🚀</div>
        <h3>Быстрая доставка</h3>
        <p>Доставим за 1 день</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">💎</div>
        <h3>Гарантия качества</h3>
        <p>Только оригиналы</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🎁</div>
        <h3>Подарки</h3>
        <p>Каждому покупателю</p>
      </div>
    </div>

    <div class="products-section" ref="productsSection">
      <h2 class="section-title">Наши товары</h2>
      
      <div class="filters">
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="🔍 Поиск товаров..."
          class="search-input"
          @input="filterProducts"
        >
        
        <select v-model="selectedCategory" class="filter-select" @change="filterProducts">
          <option value="">Все категории</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
      </div>

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Загрузка товаров...</p>
      </div>

      <div v-else-if="filteredProducts.length === 0" class="no-products">
        <p>😕 Товары не найдены</p>
      </div>

      <div v-else class="products-grid">
        <div v-for="product in filteredProducts" :key="product.id" class="product-card">
            <div class="product-image">
              <img 
                :src="getImageUrl(product.imageUrl)" 
                :alt="product.name"
                class="product-img"
                @error="handleImageError"
              >
              <span v-if="!product.inStock" class="out-of-stock">Нет в наличии</span>
            </div>
          
          <div class="product-info">
            <h3 class="product-title">{{ product.name }}</h3>
            <p class="product-description">{{ product.description }}</p>
            
            <div class="product-meta">
              <span class="product-category">{{ product.category }}</span>
              <span class="product-price">{{ formatPrice(product.price) }}</span>
            </div>
            
            <button 
              v-if="product.inStock"
              @click="addToCart(product)"
              class="add-to-cart-btn"
              :disabled="addingToCart === product.id"
            >
              {{ addingToCart === product.id ? 'Добавление...' : 'В корзину' }}
            </button>
            <button v-else class="disabled-btn" disabled>Нет в наличии</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { apiService } from '../services/api';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
  imageUrl?: string;
}

const products = ref<Product[]>([]);
const categories = ref<string[]>([]);
const loading = ref(true);
const searchQuery = ref('');
const selectedCategory = ref('');
const addingToCart = ref('');
const handleImageError = (e: Event) => {
  const img = e.target as HTMLImageElement;
  img.src = '/images/placeholder.jpg';
};

const productsSection = ref<HTMLElement | null>(null);

onMounted(async () => {
  await loadProducts();
});

const getImageUrl = (url: string | undefined) => {
  if (!url) return '/images/placeholder.jpg';
  // Если url уже начинается с http, оставляем как есть
  if (url.startsWith('http')) return url;
  // Добавляем базовый URL
  return `http://localhost:4000${url}`;
};



const loadProducts = async () => {
  try {
    loading.value = true;
    products.value = await apiService.getProducts();
    
    // Получаем уникальные категории
    const cats = new Set(products.value.map(p => p.category));
    categories.value = Array.from(cats);
  } catch (error) {
    console.error('Ошибка загрузки товаров:', error);
  } finally {
    loading.value = false;
  }
};

const filteredProducts = computed(() => {
  return products.value.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchesCategory = !selectedCategory.value || product.category === selectedCategory.value;
    return matchesSearch && matchesCategory;
  });
});

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0
  }).format(price);
};

const filterProducts = () => {
  // Просто обновляем computed
};

const scrollToProducts = () => {
  productsSection.value?.scrollIntoView({ behavior: 'smooth' });
};

const addToCart = async (product: Product) => {
  try {
    addingToCart.value = product.id;
    await apiService.addToCart(product.id, 1);
    
    // Показываем уведомление
    alert(`✅ Товар "${product.name}" добавлен в корзину`);
    
    // Обновляем счетчик в шапке
    const cart = await apiService.getCart();
    const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    emit('update-cart', count);
  } catch (error) {
    alert('❌ Ошибка при добавлении в корзину');
  } finally {
    addingToCart.value = '';
  }
};

const emit = defineEmits(['update-cart']);
</script>

<style scoped>
.main-page {
  animation: fadeIn 0.5s ease;
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-img {
  transform: scale(1.05);
}

.hero-section {
  text-align: center;
  padding: 4rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  color: white;
  margin-bottom: 3rem;
}

.hero-title {
  font-size: 3rem;
  margin-bottom: 1rem;
  animation: slideUp 0.5s ease;
}

.hero-subtitle {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
  animation: slideUp 0.5s ease 0.2s both;
}

.cta-button {
  background: white;
  color: #667eea;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  border-radius: 50px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s ease;
  animation: slideUp 0.5s ease 0.4s both;
}

.cta-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 4rem;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 15px;
  text-align: center;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 30px rgba(102, 126, 234, 0.3);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  margin-bottom: 0.5rem;
  color: #333;
}

.feature-card p {
  color: #666;
}

.products-section {
  background: white;
  padding: 2rem;
  border-radius: 20px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 2rem;
  margin-bottom: 2rem;
  color: #333;
  text-align: center;
}

.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.search-input {
  flex: 1;
  padding: 0.8rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.filter-select {
  padding: 0.8rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  min-width: 150px;
  cursor: pointer;
}

.filter-select:focus {
  outline: none;
  border-color: #667eea;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
}

.product-card {
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 30px rgba(102, 126, 234, 0.2);
}

.product-image {
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-emoji {
  font-size: 4rem;
  filter: drop-shadow(0 5px 15px rgba(0, 0, 0, 0.3));
}

.out-of-stock {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 71, 87, 0.9);
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
}

.product-info {
  padding: 1.5rem;
}

.product-title {
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
  color: #333;
}

.product-description {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.product-category {
  background: #f0f2f5;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  color: #666;
}

.product-price {
  font-size: 1.3rem;
  font-weight: bold;
  color: #667eea;
}

.add-to-cart-btn {
  width: 100%;
  padding: 0.8rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-to-cart-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.add-to-cart-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.disabled-btn {
  width: 100%;
  padding: 0.8rem;
  background: #e0e0e0;
  color: #999;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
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

.no-products {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.no-products p {
  font-size: 1.2rem;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 2rem;
  }
  
  .filters {
    flex-direction: column;
  }
  
  .filter-select {
    width: 100%;
  }
}
</style>