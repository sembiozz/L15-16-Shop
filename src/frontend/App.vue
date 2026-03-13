<template>
  <div class="app">
    <header class="header">
      <div class="container">
        <nav class="nav">
          <router-link to="/" class="logo">
            <span class="logo-icon">⚡</span>
            L_Shop
          </router-link>
          
          <div class="nav-links">
            <router-link to="/" class="nav-link" active-class="active">
              <span class="link-icon">🏠</span>
              Главная
            </router-link>
            
            <router-link to="/cart" class="nav-link" active-class="active">
              <span class="link-icon">🛒</span>
              Корзина
              <span v-if="cartCount > 0" class="cart-badge">{{ cartCount }}</span>
            </router-link>
            
            <router-link to="/delivery" class="nav-link" active-class="active">
              <span class="link-icon">📦</span>
              Доставка
            </router-link>
            
            <router-link v-if="!isAuthenticated" to="/login" class="nav-link login-btn">
              <span class="link-icon">🔑</span>
              Вход
            </router-link>
            
            <template v-else>
              <span class="user-name">
                <span class="user-icon">👤</span>
                {{ userName }}
              </span>
              <button @click="logout" class="logout-btn">
                <span class="link-icon">🚪</span>
                Выйти
              </button>
            </template>
          </div>
        </nav>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <router-view 
          :key="$route.fullPath"
          @update-cart="updateCartCount"
          @update-user="updateUser"
        />
      </div>
    </main>

    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section">
            <h4>⚡ L_Shop</h4>
            <p>Ваш надежный магазин электроники</p>
          </div>
          <div class="footer-section">
            <h4>Контакты</h4>
            <p>📞 +375 (29) 734-43-60</p>
            <p>✉️ helper@lshop.com</p>
          </div>
          <div class="footer-section">
            <h4>Мы в соцсетях</h4>
            <div class="social-links">
              <a href="#" class="social-link">📘</a>
              <a href="#" class="social-link">📷</a>
              <a href="#" class="social-link">🐦</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© 2026 L_Shop.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiService } from './services/api';

const router = useRouter();
const isAuthenticated = ref(false);
const userName = ref('');
const cartCount = ref(0);

onMounted(async () => {
  await checkAuth();
});

const checkAuth = async () => {
  try {
    const user = await apiService.getCurrentUser();
    if (user) {
      isAuthenticated.value = true;
      userName.value = user.name;
      await loadCartCount();
    }
  } catch (error) {
    console.error('Не авторизован');
  }
};

const loadCartCount = async () => {
  try {
    const cart = await apiService.getCart();
    cartCount.value = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  } catch (error) {
    console.error('Ошибка загрузки корзины');
  }
};

const updateCartCount = (count: number) => {
  cartCount.value = count;
};

const updateUser = (user: any) => {
  isAuthenticated.value = true;
  userName.value = user.name;
  loadCartCount();
  router.push('/');
};

const logout = async () => {
  try {
    await apiService.logout();
    isAuthenticated.value = false;
    userName.value = '';
    cartCount.value = 0;
    router.push('/login');
  } catch (error) {
    console.error('Ошибка при выходе');
  }
};
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  color: #333;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  padding: 1rem 0;
}

.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.8rem;
  font-weight: bold;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 5px;
}

.logo-icon {
  font-size: 2rem;
  animation: spin 10s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.logo {
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-links {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.nav-link {
  color: #555;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 500;
}

.nav-link:hover {
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.nav-link.active {
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
}

.link-icon {
  font-size: 1.2rem;
}

.cart-badge {
  background: #ff4757;
  color: white;
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 5px;
}

.login-btn {
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white !important;
}

.user-name {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0.5rem 1rem;
  background: #f0f2f5;
  border-radius: 8px;
  color: #333;
  font-weight: 500;
}

.user-icon {
  font-size: 1.2rem;
}

.logout-btn {
  background: none;
  border: 2px solid #ff4757;
  color: #ff4757;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: #ff4757;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 71, 87, 0.4);
}

.main {
  min-height: calc(100vh - 300px);
  padding: 2rem 0;
}

.footer {
  background: #2c3e50;
  color: white;
  padding: 3rem 0 1rem;
  margin-top: 3rem;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-section h4 {
  margin-bottom: 1rem;
  font-size: 1.2rem;
  color: #667eea;
}

.footer-section p {
  color: #bdc3c7;
  line-height: 1.6;
  margin-bottom: 0.5rem;
}

.social-links {
  display: flex;
  gap: 1rem;
}

.social-link {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: white;
  font-size: 1.2rem;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: #667eea;
  transform: translateY(-3px);
}

.footer-bottom {
  text-align: center;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: #bdc3c7;
}

@media (max-width: 768px) {
  .nav {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-links {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .footer-content {
    grid-template-columns: 1fr;
    text-align: center;
  }
  
  .social-links {
    justify-content: center;
  }
}


@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-enter-active {
  animation: fadeIn 0.5s ease;
}
</style>