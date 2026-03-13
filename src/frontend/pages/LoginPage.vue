<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-icon">{{ isLogin ? '🔑' : '📝' }}</div>
        <h2>{{ isLogin ? 'Добро пожаловать!' : 'Создать аккаунт' }}</h2>
        <p>{{ isLogin ? 'Войдите в свой аккаунт' : 'Заполните форму для регистрации' }}</p>
      </div>
      
      <form @submit.prevent="handleSubmit" class="auth-form">
        <!-- Поля для регистрации -->
        <template v-if="!isLogin">
          <div class="form-group">
            <label>Имя</label>
            <div class="input-wrapper">
              <span class="input-icon">👤</span>
              <input 
                v-model="form.name" 
                type="text" 
                class="form-input" 
                placeholder="Введите ваше имя"
                required
              >
            </div>
          </div>
          
          <div class="form-group">
            <label>Email</label>
            <div class="input-wrapper">
              <span class="input-icon">✉️</span>
              <input 
                v-model="form.email" 
                type="email" 
                class="form-input" 
                placeholder="example@mail.com"
                required
              >
            </div>
          </div>
          
          <div class="form-group">
            <label>Телефон</label>
            <div class="input-wrapper">
              <span class="input-icon">📞</span>
              <input 
                v-model="form.phone" 
                type="tel" 
                class="form-input" 
                placeholder="+375 (29) 999-99-99"
                required
              >
            </div>
          </div>
        </template>
        
        <!-- Общие поля -->
        <div class="form-group">
          <label>Логин</label>
          <div class="input-wrapper">
            <span class="input-icon">👤</span>
            <input 
              v-model="form.login" 
              type="text" 
              class="form-input" 
              placeholder="Введите логин"
              required
            >
          </div>
        </div>
        
        <div class="form-group">
          <label>Пароль</label>
          <div class="input-wrapper">
            <span class="input-icon">🔒</span>
            <input 
              v-model="form.password" 
              :type="showPassword ? 'text' : 'password'" 
              class="form-input" 
              placeholder="Введите пароль"
              required
            >
            <button type="button" @click="showPassword = !showPassword" class="password-toggle">
              {{ showPassword ? '👁️' : '👁️‍🗨️' }}
            </button>
          </div>
        </div>
        
        <button type="submit" class="submit-btn" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          {{ loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться') }}
        </button>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </form>
      
      <div class="auth-footer">
        <p>
          {{ isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?' }}
          <button @click="toggleMode" class="link-btn">
            {{ isLogin ? 'Создать аккаунт' : 'Войти' }}
          </button>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { apiService } from '../services/api';

const router = useRouter();
const isLogin = ref(true);
const loading = ref(false);
const error = ref('');
const showPassword = ref(false);

const form = reactive({
  name: '',
  email: '',
  phone: '',
  login: '',
  password: ''
});

const toggleMode = () => {
  isLogin.value = !isLogin.value;
  error.value = '';
  // Очищаем форму
  form.name = '';
  form.email = '';
  form.phone = '';
  form.login = '';
  form.password = '';
};

const handleSubmit = async () => {
  try {
    loading.value = true;
    error.value = '';
    
    let user;
    if (isLogin.value) {
      user = await apiService.login({
        login: form.login,
        password: form.password
      });
    } else {
      user = await apiService.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        login: form.login,
        password: form.password
      });
    }
    
    emit('update-user', user);
    router.push('/');
  } catch (err: any) {
    error.value = err.message || 'Ошибка при выполнении операции';
  } finally {
    loading.value = false;
  }
};

const emit = defineEmits(['update-user']);
</script>

<style scoped>
.auth-page {
  min-height: calc(100vh - 200px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  animation: fadeIn 0.5s ease;
}

.auth-card {
  background: white;
  border-radius: 20px;
  padding: 2.5rem;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.5s ease;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.auth-header h2 {
  font-size: 1.8rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.auth-header p {
  color: #666;
}

.auth-form {
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.2rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #555;
  font-weight: 500;
  font-size: 0.95rem;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  color: #667eea;
  font-size: 1.2rem;
}

.form-input {
  width: 100%;
  padding: 0.8rem 1rem 0.8rem 3rem;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: #f8f9fa;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.password-toggle {
  position: absolute;
  right: 1rem;
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0;
  color: #666;
  transition: color 0.3s ease;
}

.password-toggle:hover {
  color: #667eea;
}

.submit-btn {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;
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

.spinner {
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

.error-message {
  background: #fee;
  color: #ff4757;
  padding: 1rem;
  border-radius: 12px;
  margin-top: 1rem;
  text-align: center;
  font-size: 0.95rem;
}

.auth-footer {
  text-align: center;
  color: #666;
}

.link-btn {
  background: none;
  border: none;
  color: #667eea;
  font-weight: bold;
  cursor: pointer;
  font-size: 1rem;
  margin-left: 0.5rem;
  transition: color 0.3s ease;
}

.link-btn:hover {
  color: #764ba2;
  text-decoration: underline;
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
</style>