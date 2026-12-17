import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'

// Reuse the Worker and its migration on Node.js, including atomic batches.
export function localDB(path){
  const db=new DatabaseSync(path)
  const version=db.prepare('PRAGMA user_version').get().user_version
  const files=['0000_mail','0001_access']
  for(let i=version;i<files.length;i++){
    const schema=readFileSync(new URL('./drizzle/'+files[i]+'.sql',import.meta.url),'utf8')
    db.exec('BEGIN;\n'+schema+'\nPRAGMA user_version='+(i+1)+'; COMMIT;')
  }
  return {
    prepare(sql){
      const stmt=db.prepare(sql)
      return {bind:(...args)=>({first:()=>stmt.get(...args)??null,run:()=>({meta:stmt.run(...args)})})}
    },
    batch(stmts){
      db.exec('BEGIN IMMEDIATE')
      try{
        const results=stmts.map(stmt=>stmt.run())
        db.exec('COMMIT')
        return results
      }catch(err){
        db.exec('ROLLBACK')
        throw err
      }
    },
    close:()=>db.close()
  }
}
