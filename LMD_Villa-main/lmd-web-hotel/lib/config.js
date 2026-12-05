export const CONFIG = {
  DEMO: process.env.NEXT_PUBLIC_DEMO === 'true',
  API_BASE: '/api', // proxied to BACKEND_URL/lmd/api/v1/app by next.config.js
  // Real address only. A placeholder left in env (like https://your-project.vercel.app) must never reach the sitemap or Google tags.
  SITE_URL: (/^https:\/\/www\.lastminutessdeal\.com/.test(process.env.NEXT_PUBLIC_SITE_URL || '') ? process.env.NEXT_PUBLIC_SITE_URL : 'https://www.lastminutessdeal.com').replace(/\/$/, ''),
  BRAND: 'Last Minutes Deal',
  COMPANY: 'TWWIOS Technologies Pvt. Ltd.',
  SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'info@twwios.com',
  // LMD Android app (package com.twwios.lmd). A different package in env is ignored so the button never opens another app.
  PLAY_STORE_URL: (process.env.NEXT_PUBLIC_PLAY_STORE_URL || '').includes('id=com.twwios.lmd') ? process.env.NEXT_PUBLIC_PLAY_STORE_URL : 'https://play.google.com/store/apps/details?id=com.twwios.lmd',
  // OTP / SMS login is off until SMS is connected (Google + password stay on). Set NEXT_PUBLIC_OTP_LOGIN=true to show it again.
  OTP_LOGIN: process.env.NEXT_PUBLIC_OTP_LOGIN === 'true',
  // Social pages in the footer. Empty ones are hidden.
  SOCIAL: [
    ['instagram', 'Instagram', process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/nearby.hoteldeals'],
    ['facebook', 'Facebook', process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/profile.php?id=61569357812156'],
    ['linkedin', 'LinkedIn', process.env.NEXT_PUBLIC_LINKEDIN_URL || ''],
    ['youtube', 'YouTube', process.env.NEXT_PUBLIC_YOUTUBE_URL || ''],
    ['x', 'X', process.env.NEXT_PUBLIC_X_URL || 'https://x.com/LastMinutesDeal'],
    ['whatsapp', 'WhatsApp', process.env.NEXT_PUBLIC_WHATSAPP_URL || ''],
  ].filter(([, , url]) => url),
  PAYMENT_ENV: process.env.NEXT_PUBLIC_NUITEE_PAYMENT_ENV || 'sandbox',
  CASHFREE_MODE: process.env.NEXT_PUBLIC_CASHFREE_MODE || 'sandbox', // 'production' when live
  PARTNER_URL: process.env.NEXT_PUBLIC_PARTNER_URL || 'https://admin.lastminutessdeal.com/login',
  GTM_ID: process.env.NEXT_PUBLIC_GTM_ID || 'GTM-KTVK4865',
  FB_PIXEL_ID: process.env.NEXT_PUBLIC_FB_PIXEL_ID || '553732067593393',
  PAGE_SIZE: 20,
  NEARBY_RADIUS_KM: 20
};
