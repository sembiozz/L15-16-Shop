import { Router } from 'express';

const router = Router();

router.post('/set-locale', (req, res) => {
  const { locale } = req.body;
  
  if (locale === 'ru' || locale === 'en') {
    req.session.locale = locale;
    req.session.showLocaleBanner = false;
    res.json({ success: true, locale });
  } else {
    res.status(400).json({ error: 'Invalid locale' });
  }
});

router.get('/should-show-banner', (req, res) => {
  const shouldShow = req.session.showLocaleBanner === true;
  res.json({ shouldShow });
});

router.get('/current-locale', (req, res) => {
  const locale = req.session.locale || 'en';
  res.json({ locale });
});

export default router;