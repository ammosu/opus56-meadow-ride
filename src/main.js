import { Game } from './game/game.js';
import { bootError, watchGraphics } from './ui/boot-error.js';
// 載入時先看到標題字，畫面好了從字後面淡入；開不起來就直說
const boot = document.getElementById('boot'), g = new Game();
try {
  await g.init();
  watchGraphics(g);
  if (g.manual) boot.remove();
  else { boot.classList.add('off'); setTimeout(() => boot.remove(), 1600); }
} catch (e) { bootError(boot, e); }
