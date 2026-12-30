import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function localD1(filename=':memory:'){
 const db=new DatabaseSync(filename);
 db.exec('PRAGMA foreign_keys=ON');
 const schema=readFileSync(new URL('../drizzle/0000_renteia.sql',import.meta.url),'utf8');
 if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='workspaces'").get())db.exec(schema.replaceAll('--> statement-breakpoint',''));
 db.exec(readFileSync(new URL('../drizzle/0001_public_tenants.sql',import.meta.url),'utf8'));
 class Statement{
  constructor(sql,args=[]){this.sql=sql;this.args=args}
  bind(...args){return new Statement(this.sql,args)}
  execute(){
   const s=db.prepare(this.sql);
   if(s.columns().length){const results=s.all(...this.args);return {results,meta:{changes:0},success:true}}
   const m=s.run(...this.args);return {results:[],meta:{changes:Number(m.changes)},success:true};
  }
  async all(){return this.execute()}
  async run(){return this.execute()}
  async first(){return this.execute().results[0]||null}
 }
 return {prepare:sql=>new Statement(sql),async batch(stmts){
  db.exec('BEGIN IMMEDIATE');try{let r=stmts.map(s=>s.execute());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}
 },close:()=>db.close()};
}
