import {mkdir,cp} from 'node:fs/promises'
await mkdir('dist',{recursive:true})
for(const item of ['index.html','app.js','tour.js','rates.js','style.css','vendor','photos','clips']){
 await cp(item,'dist/'+item,{recursive:true})
}
