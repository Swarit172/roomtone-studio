import {DatabaseSync} from 'node:sqlite'
const db=new DatabaseSync(process.env.DB_PATH||'requests.sqlite',{readOnly:true})
for(const row of db.prepare('SELECT * FROM requests ORDER BY created DESC').all()){
 console.log(row.id.slice(0,8),row.created+' UTC',JSON.parse(row.details))
}
db.close()
