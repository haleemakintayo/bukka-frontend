export const WHATSAPP_BOT_NUMBER = '2349068778689';
export const WHATSAPP_SUPPORT_NUMBER = '2349060251750';
export const SUPPORT_EMAIL = 'hello@bukkaai.com';

export const buildBotWhatsAppUrl = (text = '') =>
  `https://wa.me/${WHATSAPP_BOT_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const buildSupportWhatsAppUrl = (text = '') =>
  `https://wa.me/${WHATSAPP_SUPPORT_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
