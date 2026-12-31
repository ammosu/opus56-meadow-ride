import { en } from './english.js';

// Keep the Chinese script as the fallback for local tools and existing players.
export function language() {
  if (typeof window === 'undefined') return globalThis.process?.env?.RIDE_LANG === 'en' ? 'en' : 'zh';
  const requested = new URLSearchParams(location.search).get('lang');
  const explicit = requested === 'en' || requested === 'zh';
  try {
    if (explicit) localStorage.setItem('ride.lang', requested);
    return (explicit ? requested : localStorage.getItem('ride.lang')) === 'en' ? 'en' : 'zh';
  } catch { return requested === 'en' ? 'en' : 'zh'; }
}
export const english = language() === 'en';
export const tr = text => english && Object.hasOwn(en,text) ? en[text] : text;
export function switchLanguage() {
  const url = new URL(location.href);
  url.searchParams.set('lang', english ? 'zh' : 'en');
  location.replace(url);
}

if (english && typeof document !== 'undefined') {
  document.documentElement.lang='en';
  document.title=tr(document.title);
  // Only the static loading screen and scenic controls exist before game initialization.
  for(const element of document.querySelectorAll('body *:not(script,style)')){
    for(const child of element.childNodes){
      if(child.nodeType===Node.TEXT_NODE && child.data.trim())
        child.data=child.data.replace(child.data.trim(),tr(child.data.trim()));
    }
    for(const attr of ['aria-label','title'])
      if(element.hasAttribute(attr)) element.setAttribute(attr,tr(element.getAttribute(attr)));
  }
}
