import { Request, Response, NextFunction } from 'express';
import { translations, Locale } from '../locales/translations';

export const localeMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Получаем локаль из сессии
  let locale = req.session.locale as Locale;
  
  // Если нет в сессии, определяем по Accept-Language
  if (!locale) {
    const acceptLang = req.headers['accept-language'];
    if (acceptLang?.includes('ru')) {
      locale = 'ru';
    } else {
      locale = 'en';
    }
    
    // Показываем баннер при первом визите
    req.session.showLocaleBanner = true;
    req.session.locale = locale;
  }
  
  // Сохраняем в res.locals для использования в ответах
  res.locals.locale = locale;
  res.locals.t = (key: string) => {
    return translations[locale][key as keyof typeof translations[typeof locale]] || key;
  };
  
  next();
};