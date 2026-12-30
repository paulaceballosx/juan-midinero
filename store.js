/* Mi dinero: same API contract as the hosted application, backed by local IndexedDB.
   No network access, account identifiers, credentials, or preloaded personal records. */
(function(root){
"use strict";
const labels=[["car","Cuota del vehículo"],["carinsurance","Seguro vehicular"],["fuel","Combustible"],["maintenance","Mantenimiento y matrícula"],["healthinsurance","Seguro médico Saludsa"],["gym","Gimnasio"],["phone","Celular"],["subscriptions","Suscripciones personales"],["groceries","Supermercado"],["pharmacy","Farmacia"],["outings","Salidas, restaurantes y delivery"],["personal","Ropa, deporte extra y compras"],["misc","Imprevistos"]];
const BLANK={income:0,goal:0,cap:0,categories:labels.map(([id,label])=>({id,label,limit:0}))};
const KINDS=["expense","income","reimbursable","reimbursement","refund","project","transfer","thirdparty","investment","pending"];
const copy=x=>JSON.parse(JSON.stringify(x));
const txt=(v,max)=>String(v??"").trim().slice(0,max);
const int=v=>Number.isSafeInteger(v)&&v>=0&&v<=10000000000;
const monthOK=m=>typeof m==="string"&&/^20\d{2}-(0[1-9]|1[0-2])$/.test(m);
const dateOK=d=>typeof d==="string"&&/^20\d{2}-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(d)&&!Number.isNaN(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9 ]/g," ").replace(/\b(SA|SAS|S|G|D|A|ECUADOR)\b/g," ").replace(/\s+/g," ").trim();
function initial(){return {defaults:copy(BLANK),budgets:{},profile:{},entries:[]}}
function clean(r){
  if(!r||!dateOK(r.date)||!KINDS.includes(r.kind)||!int(r.amount)||r.amount===0||!int(r.fee??0)||!txt(r.label,150)||!labels.some(([id])=>id===r.category))throw Error("Revisa fecha, concepto, categoría y monto en centavos.");
  return {date:r.date,label:txt(r.label,150),kind:r.kind,category:r.category,amount:r.amount,fee:r.fee??0,bank:txt(r.bank,50)||"Otro",memo:txt(r.memo,500),source_ref:txt(r.source_ref,160)||null}
}
function budgetClean(b,allowZero=false){
  if(!b||!int(b.income)||!int(b.goal)||!int(b.cap)||(!allowZero&&b.cap===0)||!Array.isArray(b.categories)||b.categories.length!==labels.length)throw Error("Presupuesto inválido.");
  const map=new Map(b.categories.map(c=>[c.id,c.limit]));
  return {income:b.income,goal:b.goal,cap:b.cap,categories:labels.map(([id,label])=>{if(!int(map.get(id)))throw Error("Límite inválido.");return {id,label,limit:map.get(id)}})}
}
function uid(){if(root.crypto?.randomUUID)return root.crypto.randomUUID();const a=new Uint8Array(16);root.crypto.getRandomValues(a);a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;const h=Array.from(a,b=>b.toString(16).padStart(2,"0")).join("");return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join("-")}
function insert(s,r,source,duplicate=false){const id=uid();s.entries.unshift({id,...r,source,duplicate,archived:false});return id}
function importRows(s,records){
  if(!Array.isArray(records)||records.length<1||records.length>250)throw Error("Importa grupos de hasta 250 registros.");
  const result={inserted:0,skipped:0,flagged:0,errors:[]};
  for(let i=0;i<records.length;i++)try{
    const r=clean(records[i]);
    if(r.source_ref?s.entries.some(x=>x.source_ref===r.source_ref):s.entries.some(x=>!x.archived&&["date","amount","label","kind","category","bank","fee"].every(k=>x[k]===r[k]))){result.skipped++;continue}
    const b=norm(r.label);
    const duplicate=!!r.source_ref&&s.entries.some(x=>{const a=norm(x.label);return !x.archived&&x.source==="manual"&&x.date===r.date&&x.amount===r.amount&&a.length>=3&&b.length>=3&&(a===b||a.includes(b)||b.includes(a))});
    if(duplicate)result.flagged++;
    insert(s,r,r.source_ref?"bank":"manual",duplicate);result.inserted++;
  }catch(e){result.errors.push({index:i,message:txt(e.message,120)})}
  return result
}
function budgetFor(s,m){const prev=Object.keys(s.budgets).filter(x=>x<=m).sort().pop();return prev?s.budgets[prev]:s.defaults}
function run(s,path,opts={}){
  const u=new URL(path,"https://local.invalid"),p=u.pathname,m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/state"&&m==="GET"){
    const month=u.searchParams.get("month");if(!monthOK(month))throw Error("Mes no válido.");
    return {month,budget:budgetFor(s,month),defaults:s.defaults,profile:s.profile,configured:s.defaults.cap>0||Object.keys(s.budgets).length>0,entries:s.entries.filter(x=>x.date.slice(0,7)===month).sort((a,b)=>b.date.localeCompare(a.date))}
  }
  if(p==="/api/budget"&&m==="PUT"){if(!monthOK(b.month))throw Error("Mes inválido.");return s.budgets[b.month]=budgetClean(b)}
  if(p==="/api/entries"&&m==="POST"){const r=clean(b);r.source_ref=null;return {id:insert(s,r,"manual")}}
  if(p==="/api/import"&&m==="POST")return importRows(s,b.records);
  const a=p.match(/^\/api\/entries\/([a-zA-Z0-9-]{1,100})$/);
  if(a){const r=s.entries.find(x=>x.id===a[1]&&!x.archived);if(!r)throw Error("No se encontró el registro");
    if(m==="PATCH"){const next=clean(b);delete next.source_ref;Object.assign(r,next,{duplicate:false});return {updated:true}}
    if(m==="DELETE"){r.archived=true;return {archived:true}}
  }
  throw Error("Ruta no disponible.");
}
function validateBackup(b){
  if(!b||b.schema!=="mi-dinero-backup-v1"||!Array.isArray(b.entries)||!b.budgets||typeof b.budgets!=="object")throw Error("Copia privada no válida.");
  const defaults=budgetClean(b.defaults,true),budgets={};
  for(const [m,v]of Object.entries(b.budgets)){if(!monthOK(m))throw Error("Mes inválido en copia.");budgets[m]=budgetClean(v,true)}
  const ids=new Set(),refs=new Set();
  const entries=b.entries.map((e,i)=>{const r=clean(e),id=txt(e.id,100);if(!/^[a-zA-Z0-9-]{1,100}$/.test(id)||ids.has(id)||r.source_ref&&refs.has(r.source_ref))throw Error("Identificador duplicado o inválido en copia: "+(i+1));ids.add(id);if(r.source_ref)refs.add(r.source_ref);return {id,...r,source:e.source==="bank"?"bank":"manual",duplicate:!!e.duplicate,archived:!!e.archived}});
  const profile={note:txt(b.profile?.note,1000),transitionMonth:monthOK(b.profile?.transitionMonth)?b.profile.transitionMonth:""};
  return {defaults,budgets,profile,entries}
}
function restore(s,b){
  const v=validateBackup(b),ids=new Set(s.entries.map(e=>e.id)),refs=new Set(s.entries.map(e=>e.source_ref).filter(Boolean));let inserted=0,skipped=0;
  // Existing edits always win on merge; restoration into an empty store is exact.
  if(!s.defaults.cap)s.defaults=v.defaults;
  for(const [m,b]of Object.entries(v.budgets))if(!s.budgets[m])s.budgets[m]=b;
  if(!s.profile.note)s.profile=v.profile;
  const existingManual=s.entries.filter(r=>r.source==="manual"&&!r.archived);
  for(const e of v.entries){if(ids.has(e.id)||e.source_ref&&refs.has(e.source_ref)){skipped++;continue}
    if(e.source_ref&&!e.archived&&existingManual.some(x=>{const a=norm(x.label),b=norm(e.label);return x.date===e.date&&x.amount===e.amount&&a.length>=3&&b.length>=3&&(a===b||a.includes(b)||b.includes(a))}))e.duplicate=true;
    ids.add(e.id);if(e.source_ref)refs.add(e.source_ref);s.entries.push(e);inserted++}
  return {inserted,skipped}
}
function backup(s){return {schema:"mi-dinero-backup-v1",exported_at:new Date().toISOString(),...copy(s)}}
let dbPromise;
function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
    if(!root.indexedDB){reject(Error("Este navegador no permite guardar datos locales."));return}
    // Namespace includes Pages repository path (separate installed apps on one origin).
    const namespace=location.pathname.endsWith("/")?location.pathname:location.pathname.slice(0,location.pathname.lastIndexOf("/")+1);
    const q=indexedDB.open("mi-dinero-v1:"+namespace,1);q.onupgradeneeded=()=>q.result.createObjectStore("state");
    q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();resolve(q.result)};q.onerror=()=>reject(Error("No se pudo abrir el almacenamiento del dispositivo."));q.onblocked=()=>reject(Error("Cierra otras pestañas de Mi dinero y vuelve a abrir."));
  });return dbPromise
}
async function transact(write,fn){
  const d=await db();return new Promise((resolve,reject)=>{let result,failure;const tx=d.transaction("state",write?"readwrite":"readonly"),store=tx.objectStore("state"),q=store.get("ledger");q.onsuccess=()=>{try{const s=q.result||initial();result=fn(s);if(write)store.put(s,"ledger")}catch(e){failure=e;tx.abort()}};tx.oncomplete=()=>resolve(result);tx.onabort=tx.onerror=()=>reject(failure||Error("No se pudo guardar. Revisa el espacio disponible del dispositivo."))})
}
root.MiDinero={api:(p,o={})=>transact((o.method||"GET")!=="GET",s=>run(s,p,o)),backup:()=>transact(false,backup),restore:b=>transact(true,s=>restore(s,b))};
if(typeof module!=="undefined")module.exports={initial,run,restore,backup,validateBackup};
})(typeof window!=="undefined"?window:globalThis);
