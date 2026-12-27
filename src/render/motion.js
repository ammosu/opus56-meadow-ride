// HMR、背景分頁和設定切換後仍讀即時偏好。只供畫面使用。
const preference = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => preference?.matches ?? false;
