import { tr } from '../locale.js';
import './boot-error.css';

export function bootError(boot, error) {
  console.error(error);
  boot.classList.add('bad');
  offerRetry(boot, /creating WebGL context/i.test(error?.message)
    ? tr("無法啟動繪圖功能，請確認瀏覽器支援 WebGL 2。")
    : tr("遊戲資料載入失敗，請重新載入。"));
}

function offerRetry(panel, text) {
  const message = panel.querySelector('p');
  message.setAttribute('role', 'alert');
  message.textContent = text;
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = tr("重新載入");
  retry.onclick = () => location.reload();
  retry.onkeydown = event => event.stopPropagation();
  panel.append(retry);
  retry.focus();
}

// 繪圖環境恢復時遊戲會自動重載。若一直沒有恢復，也能手動重試。
export function watchGraphics(game) {
  document.getElementById('view').addEventListener('webglcontextlost', () => {
    game.input.letGo();
    // 切回分頁仍在等繪圖恢復，勿讓 visibilitychange 喚醒聲音。
    game.sound.pause(true);
    const panel = document.createElement('dialog');
    panel.className = 'graphics-lost';
    panel.oncancel = event => event.preventDefault();
    panel.append(document.createElement('p'));
    document.body.append(panel);
    panel.showModal();
    offerRetry(panel, tr("畫面中斷，恢復後會自動重新載入。"));
  }, { once: true });
}
