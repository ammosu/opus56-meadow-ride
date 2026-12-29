import assert from 'node:assert/strict';
import {UI} from '../src/game/ui.js';
import {Game} from '../src/island/game/game.js';

// 以同一幀的按鍵集合驗證暫停選單，只能取消、移動或確認其中一項。
for(const island of [false,true]){
  const menu=Object.create(UI.prototype);
  const game=Object.create(Game.prototype);
  const events=[];
  game.ui=menu;
  menu.g=game;
  game.toggleMenu=on=>events.push(on?'open':'close');
  menu.move=(x,y)=>events.push([x,y]);
  menu.press=()=>events.push('press');
  function check(keys,expected){
    const pressed=new Set(keys);
    game.input={pressed,take:key=>pressed.delete(key)};
    if(island)game.menuKeys();
    else menu.menuPad(game.input);
    assert.deepEqual(events.splice(0),[expected],keys.join('+'));
  }
  check(['PadA'],'press');
  check(['PadA','PadB'],'close');
  check(['PadL','PadA'],[-1,0]);
  check(['PadA','PadR'],[1,0]);
  check(['PadD','PadA'],[0,1]);
  check(['PadA','PadU','Escape'],'close');
  if(island){
    check(['NumpadEnter'],'press');
    check(['Enter','ArrowLeft'],[-1,0]);
  }
}
console.log('兩章暫停選單同幀按鍵優先順序通過');
