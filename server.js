import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {readFile,stat} from 'node:fs/promises'
import {DatabaseSync} from 'node:sqlite'
import {rooms,plans,uses,today} from './rates.js'
import {randomUUID} from 'node:crypto'
const db=new DatabaseSync(process.env.DB_PATH||'requests.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, details TEXT)')
const insertSQL=('INSERT INTO requests(id,details) VALUES (?,?)')
createServer(async(req,res)=>{
 const end=(code,body='')=>{res.writeHead(code);res.end(body)}
 try{
 if(['/requests','/inquiries'].includes(req.url)&&req.method==='POST'){
 if(req.headers['content-type']!=='application/json'||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host))return end(403)
 let data=''
 req.setEncoding('utf8')
 for await(const part of req){data+=part;if(data.length>4096)return end(413)}
 const {room,plan,use,date,time,name,email,message}=JSON.parse(data)
 if(typeof name!=='string'||!name.trim()||name.length>100||typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||email.length>254)return end(400)
 if(req.url==='/inquiries'){
 if(typeof message!=='string'||!message.trim()||message.length>1500)return end(400)
 const ref=randomUUID()
 db.prepare(insertSQL).run(ref,JSON.stringify({type:'enquiry',name,email,message}))
 return end(201,ref)
 }
 const rate=plans.find(p=>p[0]===plan)?.[1]
 const start=Date.parse(date+'T'+time+':00+05:30')
 if(!rate||!rooms.includes(room)||!uses.includes(use)||
 !/^\d{4}-\d\d-\d\d$/.test(date)||date<today()||!Number.isFinite(start)||start<=Date.now()||new Date(date).toISOString().slice(0,10)!==date||
 !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return end(400)
 const id=randomUUID()
 db.prepare(insertSQL).run(id,JSON.stringify({room,plan,use,date,time,name,email,total:rate}))
 return end(201,id)
 }
 const path=req.url==='/'?'index.html':req.url.slice(1)
 if(/^clips\/[a-z-]+\.mp4$/.test(path)){
  const {size}=await stat(path)
  const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start=range?Number(range[1]):0
  const last=range?.[2]?Math.min(Number(range[2]),size-1):size-1
  res.setHeader('Accept-Ranges','bytes')
  if(start>last){res.setHeader('Content-Range','bytes */'+size);return end(416)}
  res.setHeader('Content-Type','video/mp4')
  res.setHeader('Content-Length',last-start+1)
  if(range)res.setHeader('Content-Range','bytes '+start+'-'+last+'/'+size)
  res.writeHead(range?206:200)
  if(req.method==='HEAD')return res.end()
  const stream=createReadStream(path,{start,end:last})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy())
  return stream.pipe(res)
 }
 if(!/^(index\.html|style\.css|(app|tour|rates)\.js|vendor\/[a-z.]+\.js|photos\/[a-z-]+\.jpg)$/.test(path))return end(404)
 const file=await readFile(path)
 res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg'})[path.split('.').pop()])
 end(200,file)
 }catch{end(400)}
}).listen(process.env.PORT||4173,'127.0.0.1')
