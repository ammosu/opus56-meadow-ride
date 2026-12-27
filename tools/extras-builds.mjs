// 瀏覽器檢查被中斷時，只沿用同一份成品和相同操作程式已經完整跑完的資料。
import { createHash } from 'node:crypto';
import { readFileSync,readdirSync } from 'node:fs';
import { join } from 'node:path';

export function fingerprint(folder,drivers) {
  const id=createHash('sha256');
  function add(file) {
    const data=readFileSync(file);
    id.update(JSON.stringify([file,data.length])).update(data);
  }
  function visit(root) {
    for(const entry of readdirSync(root,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
      const path=join(root,entry.name);
      if(entry.isDirectory())visit(path);
      else if(entry.isFile())add(path);
    }
  }
  visit(folder);
  for(const name of ['lib','extras-builds',...drivers])add('tools/'+name+'.mjs');
  return id.digest('hex');
}
