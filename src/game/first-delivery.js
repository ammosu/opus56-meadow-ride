import { tr } from '../locale.js';
// 新手只在第一趟遇到相應路況時看到提示，對話、車況與交貨指令優先。
export function firstDeliveryTips(u, p, j, d) {
  if (d.n!==0 || d.st!=='ride' || d.job || p.crash || j.st!=='down' ||
      u.hT>0 || u.hq.length || u.tT>0 || u.info.msg || u.info.time || u.contextHelp) return;
  const seen = u.seen || {};
  if (d.t<4 || j.off>13) return;
  if (j.i>j.T.length-32) {
    if (!seen['table-stop'] && p.speed>3) u.tip('table-stop',tr("看見石桌就減速，停穩再放貨"),tr("看見石桌就減速，停穩再放貨"),4);
    return;
  }
  if (j.i>j.T.length*.35) return;
  if (!seen.coastDown && p.speed>4) {
    u.tip('coastDown',tr("下坡鬆開 W 滑行，入彎前按 S 減速"),
      tr("下坡放開右手滑行|入彎前右手往下拉煞車"),4.6,
      tr("下坡鬆開 RT 滑行，入彎前按 LT 減速"));
  } else if (!seen.routeGuide && d.t>25) {
    u.tip('routeGuide',tr("按 F 顯示建議路線，再按一次關閉"),tr("點「路線」顯示箭頭|再點一次關閉"),5,tr("按十字鍵上顯示建議路線，再按一次關閉"));
  } else if (!seen.bell && d.t>11) {
    u.tip('bell',tr("按 E 響鈴，騎慢一點傳得更遠"),tr("點右邊的鈴，騎慢一點傳得更遠"),3.8,tr("按 X 響鈴，騎慢一點傳得更遠"));
  } else if (!seen.keepLoad && d.t>18 && p.speed>3) {
    u.tip('keepLoad',tr("沿草徑騎，聽見貨架響就放慢"),tr("沿草徑騎，聽見貨架響就放慢"),4);
  }
}
