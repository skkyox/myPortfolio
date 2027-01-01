import { NextResponse } from 'next/server';

// Seule l'adresse « / » choisit une langue. « /fr » s'affiche toujours, quel que soit le pays :
// Googlebot visite surtout depuis les États-Unis et doit pouvoir lire la page française.
export function middleware(request) {
  if (request.nextUrl.locale !== 'en') return NextResponse.next();

  // Le cookie est posé par le bouton de langue du jeu (voir pages/index.js).
  const chosen = request.cookies.get('NEXT_LOCALE')?.value;
  const french = chosen ? chosen === 'fr' : request.headers.get('x-vercel-ip-country') === 'FR';
  if (!french) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.locale = 'fr';
  return NextResponse.redirect(url);
}

export const config = { matcher: '/' };
