// 兩章沿用舊鍵名與每 0.1 秒八個數字的回放。成績可讀時，單獨略過壞掉的回放。
export function trialRecord(key){
  let stored;
  try{stored=JSON.parse(localStorage.getItem(key))}catch{return null}
  if(!Number.isFinite(stored?.time)||stored.time<=0)return null;
  const {time,rec}=stored;
  const valid=Array.isArray(rec)&&rec.length>=2&&rec.every(row=>
    Array.isArray(row)&&row.length>=8&&row.every(value=>Number.isFinite(value)&&Math.abs(value)<1e9));
  return {time,rec:valid?rec:null};
}
