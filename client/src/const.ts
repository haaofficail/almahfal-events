export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// توجيه المستخدم إلى صفحة تسجيل الدخول حسب البوابة
export const getLoginUrl = (portal?: 'mahfal' | 'vendor' | 'nasaq' | 'souq') => {
  if (portal === 'vendor' || portal === 'nasaq') return '/vendor/auth/login';
  if (portal === 'souq') return '/souq/auth/login';
  if (portal === 'mahfal') return '/mahfal/auth/login';
  
  // الافتراضي: محفل
  return '/mahfal/auth/login';
};

// توجيه المستخدم إلى صفحة التسجيل المخصصة
export const getRegisterUrl = () => {
  return '/register';
};