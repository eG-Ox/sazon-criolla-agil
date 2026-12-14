import {test,after,before} from 'node:test';
import assert from 'node:assert/strict';
process.env.NODE_ENV='test';process.env.DB_PATH=':memory:';
const {server}=await import('./server.mjs');let base,cookie,waiter;
before(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;});
after(()=>server.close());
async function request(route,method='GET',body,auth=cookie){const r=await fetch(base+'/api/'+route,{method,headers:{'Content-Type':'application/json',...(auth?{Cookie:auth}:{})},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};}
test('flujo completo, permisos, integridad y validaciones',async()=>{
 assert.equal((await request('orders')).status,401);
 assert.equal((await request('login','POST',{username:'marco',password:'incorrecta'})).status,401);
 const login=await request('login','POST',{username:'marco',password:'Sazon2026!'});assert.equal(login.status,200);cookie=login.cookie;assert.ok(!('password_hash'in login.data));
 const w=await request('login','POST',{username:'raquel',password:'Sazon2026!'});waiter=w.cookie;
 assert.equal((await request('dishes','POST',{name:'Test',category:'Fondos',price_cents:1500},waiter)).status,403);
 assert.equal((await request('sql','GET',undefined,waiter)).status,403);
 assert.equal((await request('dishes','POST',{name:'Test',category:'Fondos',price_cents:-2})).status,400);
 const dishes=await request('dishes');assert.equal(dishes.data.length,12);
 assert.equal((await request('orders','POST',{table_number:0,items:[{dish_id:1,quantity:1}]})).status,400);
 assert.equal((await request('orders','POST',{table_number:1,items:[{dish_id:1,quantity:1.5}]})).status,400);
 const o=await request('orders','POST',{table_number:3,items:[{dish_id:1,quantity:2},{dish_id:6,quantity:1}]},waiter);assert.equal(o.status,201);
 const orders=await request('orders');assert.equal(orders.data[0].total_cents,6400);assert.equal(orders.data[0].author,'Raquel');
 assert.equal((await request('orders/'+o.data.id+'/status','PATCH',{status:'Entregado'})).status,400);
 for(const status of ['En preparación','Listo','Entregado'])assert.equal((await request('orders/'+o.data.id+'/status','PATCH',{status})).status,200);
 await request('dishes/1','PATCH',{available:0});assert.equal((await request('orders','POST',{table_number:1,items:[{dish_id:1,quantity:1}]})).status,400);
 const sql=await request('sql');assert.equal(sql.data.results.find(r=>r.title==='Seguimiento').rows.length,4);assert.equal(sql.data.results.find(r=>r.title==='Integridad').rows.length,0);
 await request('logout','POST');assert.equal((await request('orders')).status,401);
});
