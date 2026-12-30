const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../store.js');
const entry={date:'2027-01-01',label:'Gasolinera de prueba',kind:'expense',category:'fuel',bank:'Otro',memo:'',amount:1000,fee:0};
function request(s,path,method,body){return S.run(s,path,{method,body:JSON.stringify(body)})}
test('CRUD y herencia del presupuesto',()=>{
 const s=S.initial(),b={...s.defaults,cap:100000,income:200000,goal:50000};
 request(s,'/api/budget','PUT',{month:'2027-01',...b});assert.equal(S.run(s,'/api/state?month=2027-02').budget.cap,100000);
 const {id}=request(s,'/api/entries','POST',entry);request(s,'/api/entries/'+id,'PATCH',{...entry,amount:2500});
 assert.equal(S.run(s,'/api/state?month=2027-01').entries[0].amount,2500);request(s,'/api/entries/'+id,'DELETE',{});assert.equal(s.entries[0].archived,true);
 assert.throws(()=>request(s,'/api/entries','POST',{...entry,date:'2027-02-30'}));
});
test('Importación, posible duplicado y backup',()=>{
 const s=S.initial();request(s,'/api/entries','POST',entry);
 const records=[{...entry,source_ref:'example:123'}];assert.equal(request(s,'/api/import','POST',{records}).flagged,1);assert.equal(request(s,'/api/import','POST',{records}).skipped,1);
 const b=S.backup(s),t=S.initial();assert.equal(S.restore(t,b).inserted,2);assert.equal(S.restore(t,b).skipped,2);assert.deepEqual(t.entries,s.entries);
});
