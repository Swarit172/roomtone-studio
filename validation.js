import {rooms,plans,uses,today} from './rates.js'

export function validate(kind,data){
 if(!data||typeof data!=='object')return null
 const {room,plan,use,date,time,name,email,message}=data
 if(typeof name!=='string'||!name.trim()||name.length>100||
    typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||email.length>254)return null
 if(kind==='inquiries'){
  if(typeof message!=='string'||!message.trim()||message.length>1500)return null
  return {type:'enquiry',name,email,message}
 }
 const rate=plans.find(p=>p[0]===plan)?.[1]
 if(kind!=='requests'||!rate||!rooms.includes(room)||!uses.includes(use)||
    typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||date<today()||
    typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return null
 const start=Date.parse(date+'T'+time+':00+05:30')
 if(!Number.isFinite(start)||start<=Date.now()||new Date(date).toISOString().slice(0,10)!==date)return null
 return {room,plan,use,date,time,name,email,total:rate}
}
