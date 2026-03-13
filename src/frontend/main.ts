import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';

// Страницы
import MainPage from './pages/MainPage.vue';
import LoginPage from './pages/LoginPage.vue';
import CartPage from './pages/CartPage.vue';
import DeliveryPage from './pages/DeliveryPage.vue';

// Создаем роутер
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: MainPage, name: 'home' },
    { path: '/login', component: LoginPage, name: 'login' },
    { path: '/cart', component: CartPage, name: 'cart' },
    { path: '/delivery', component: DeliveryPage, name: 'delivery' },
  ],
});

// Создаем приложение
const app = createApp(App);
app.use(router);
app.mount('#app');