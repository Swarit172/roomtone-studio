import {put} from '@vercel/blob'
import {randomUUID} from 'node:crypto'
import {validate} from '../validation.js'

export default async function submit(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).end()
 const {kind}=req.query
 if(!['requests','inquiries'].includes(kind))return res.status(404).end()
 if(!req.headers['content-type']?.startsWith('application/json')||
    (req.headers.origin && req.headers.origin!=='https://'+req.headers.host))return res.status(403).end()
 if(Number(req.headers['content-length'])>16384)return res.status(413).end()
 const details=validate(kind,req.body)
 if(!details)return res.status(400).end()
 const id=randomUUID()
 const created=new Date().toISOString()
 try{
  await put(kind+'/'+created.slice(0,10)+'/'+id+'.json',JSON.stringify({id,created,...details}),{
   access:'private',contentType:'application/json',addRandomSuffix:false
  })
  return res.status(201).send(id)
 }catch(error){
  console.error('Private form storage failed',error.name)
  return res.status(503).end()
 }
}
