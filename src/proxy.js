import { NextResponse } from 'next/server';

export function proxy(request) {
  // If request cookie `diriyah-lang` is already present, bypass.
  if (request.cookies.has('diriyah-lang')) {
    return NextResponse.next();
  }

  // Parse the request header `Accept-Language` using quality sorting factors
  const acceptLanguage = request.headers.get('accept-language');
  let detectedLang = 'ar'; // fallback

  if (acceptLanguage) {
    // e.g. "en-US,en;q=0.9,ur;q=0.8"
    const parsedLangs = acceptLanguage
      .split(',')
      .map((pref) => {
        const parts = pref.trim().split(';');
        const code = parts[0].trim().toLowerCase().split('-')[0]; // get base language (e.g. en-US -> en)
        let q = 1.0;
        if (parts[1]) {
          const qParts = parts[1].trim().split('=');
          if (qParts[0] === 'q' && qParts[1]) {
            q = parseFloat(qParts[1]);
          }
        }
        return { code, q };
      })
      .filter((item) => !isNaN(item.q))
      .sort((a, b) => b.q - a.q);

    // Supported languages: 'ar', 'en', 'ur', 'hi', 'tl', 'sw', 'zh-CN', 'es', 'fr'
    const supportedLangs = ['ar', 'en', 'ur', 'hi', 'tl', 'sw', 'zh-CN', 'es', 'fr'];
    const matched = parsedLangs.find((item) => supportedLangs.includes(item.code));
    if (matched) {
      detectedLang = matched.code;
    }
  }

  const response = NextResponse.next();
  response.cookies.set({
    name: 'diriyah-lang',
    value: detectedLang,
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: 'lax',
  });

  return response;
}

export const config = {
  matcher: [
    // Exclude API routes, static files, image optimizations, favicon, and other assets
    '/((?!api|_next/static|_next/image|favicon.ico|logo.png|.*\\..*).*)',
  ],
};
