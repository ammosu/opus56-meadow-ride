import { open } from './lib.mjs'
import { load } from './extras-job-controls.mjs'
import assert from 'node:assert/strict'
// node tools/extras-finish-storage.mjs play/key
// 取 extras-tour 產生的章末簿，單獨測試結尾連續兩幀。完整實騎另見 extras-storage 的 quota。
const book=JSON.parse(load(process.argv[2] || 'play/key')['ride.book'])
assert(book.completed && book.pages[4]?.count>0, '需要一份已完成第五單的送貨簿')
const {b,p,errs}=await open('?mode=story&q=low&manual&keep&flow=1',640,360)
try {
  for(const [scenario,expected] of Object.entries({
    normal:[1,true,true,false,false],
    retry:[3,true,true,false,false],
    noRoom:[3,true,false,false,true],
    denied:[2,false,false,true,true],
    noRemove:[3,true,false,true,true]
  })) {
    const result=await p.evaluate(({book,scenario})=>{
      const g=__game.game, records=g.extras.records, s=g.story
      const old={...book,completed:false,recent:3,pages:book.pages.slice(0,4)}
      localStorage.setItem('ride.story','checkpoint')
      localStorage.setItem('ride.book',JSON.stringify(old))
      records.pages=book.pages
      records.recent=4
      records.completed=false
      const proto=Storage.prototype, put=proto.setItem, remove=proto.removeItem
      let tries=0
      try{
        proto.setItem=function(k,v){
          if(k==='ride.book'){
            tries++
            if(scenario==='denied'||(scenario!=='normal'&&JSON.parse(v).pages[4]&&(scenario==='noRoom'||this['ride.story'])))
              throw new DOMException('測試','QuotaExceededError')
          }
          return put.call(this,k,v)
        }
        proto.removeItem=function(k){
          if(k==='ride.story'&&scenario==='noRemove')throw new DOMException('測試','SecurityError')
          return remove.call(this,k)
        }
        g.look={t:30.1,cargo:true,city:true,s1:1}
        s.ending(0)
        s.ending(0)
        const written=JSON.parse(localStorage['ride.book'])
        if(JSON.stringify(written.pages.slice(0,4))!==JSON.stringify(old.pages))throw Error('原收據異動')
        return [tries,written.completed,written.pages[4]?.count===book.pages[4].count,!!localStorage['ride.story'],records.unsaved]
      }finally{proto.setItem=put;proto.removeItem=remove}
    },{book,scenario})
    console.log(scenario,result)
    assert.deepEqual(result,expected)
  }
  assert.deepEqual(errs,[])
}finally{await b.close()}
