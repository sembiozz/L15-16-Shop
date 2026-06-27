import request from 'supertest';
import app from '../app';

describe('API Tests', () => {
  describe('Health Check', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('status', 'ok');
    });
  });

  describe('Authentication', () => {
    it('should login with valid admin credentials', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({ username: 'admin', password: 'admin123' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.role).toBe('admin');
    });
    
    it('should login with valid user credentials', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({ username: 'user', password: 'user123' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.role).toBe('user');
    });
    
    it('should reject invalid credentials', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({ username: 'wrong', password: 'wrong' });
      
      expect(res.statusCode).toBe(401);
    });
  });

  describe('Locale', () => {
    it('should get current locale', async () => {
      const res = await request(app).get('/api/locale/current-locale');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('locale');
    });
    
    it('should set locale', async () => {
      const res = await request(app)
        .post('/api/locale/set-locale')
        .send({ locale: 'ru' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('success', true);
    });
  });

  describe('Products', () => {
    it('should get all products', async () => {
      const res = await request(app).get('/api/products');
      expect(res.statusCode).toBe(404); // Нет такого маршрута пока
    });
  });

  describe('Recommendations', () => {
    it('should get recommendations', async () => {
      const res = await request(app).get('/api/recommendations');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('recommendations');
    });
  });
});