import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {readFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
const dbPath=process.env.DB_PATH||path.join(root,'data','restaurant.sqlite');
if(dbPath!==':memory:')mkdirSync(path.dirname(dbPath),{recursive:true});
export const db=new DatabaseSync(dbPath);
db.exec(readFileSync(path.join(root,'schema.sql'),'utf8'));
if(!db.prepare('SELECT COUNT(*) n FROM users').get().n){
 for(const [name,username,role] of [['Marco Antonio Miñano Huaranga','marco','admin'],['Raquel','raquel','mesero']]){const salt=randomBytes(16).toString('hex');db.prepare('INSERT INTO users(name,username,password_hash,salt,role) VALUES(?,?,?,?,?)').run(name,username,scryptSync('Sazon2026!',salt,64).toString('hex'),salt,role);}
 for(const d of [['Lomo saltado','Fondos',2800],['Ají de gallina','Fondos',2200],['Arroz con pollo','Fondos',2000],['Ceviche de pescado','Entradas',2600],['Papa a la huancaína','Entradas',1200],['Chicha morada de la casa','Bebidas',800],['Limonada de hierbabuena','Bebidas',700],['Suspiro a la limeña','Postres',1000]])db.prepare('INSERT INTO dishes(name,category,price_cents) VALUES(?,?,?)').run(...d);
}
// Semilla adicional idempotente: respeta los platos ya registrados.
for(const d of [['Anticuchos de corazón','Fondos',2400],['Papa rellena criolla','Entradas',1000],['Inca Kola personal','Bebidas',600],['Arroz zambito','Postres',900]])db.prepare('INSERT OR IGNORE INTO dishes(name,category,price_cents) VALUES(?,?,?)').run(...d);
const sessions=new Map(),attempts=new Map();
const safeUser=u=>({id:u.id,name:u.name,username:u.username,role:u.role});
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
function getOrders(){return db.prepare('SELECT o.*,u.name AS author,COALESCE(SUM(i.quantity*i.unit_price_cents),0) total_cents FROM orders o JOIN users u ON u.id=o.created_by LEFT JOIN order_items i ON i.order_id=o.id GROUP BY o.id ORDER BY o.id DESC').all().map(o=>({...o,items:db.prepare('SELECT i.*,d.name FROM order_items i JOIN dishes d ON d.id=i.dish_id WHERE order_id=?').all(o.id)}));}
export const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const headers={'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'};
 const send=(code,data,extra={})=>{res.writeHead(code,{...headers,...extra});res.end(JSON.stringify(data));};
 try{
 if(!url.pathname.startsWith('/api/')){
 const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css'};const f=files[url.pathname];if(!f)return send(404,{error:'No encontrado'});
 res.writeHead(200,{'Content-Type':f.endsWith('html')?'text/html; charset=utf-8':f.endsWith('css')?'text/css':'text/javascript', 'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; frame-ancestors 'none'",'X-Content-Type-Options':'nosniff'});res.end(readFileSync(path.join(root,'public',f)));return;
 }
 if(req.method!=='GET'&&req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`)fail(403,'Origen no permitido');
 let body={};if(['POST','PUT','PATCH'].includes(req.method)){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>20000)fail(413,'Solicitud demasiado grande');}try{body=JSON.parse(raw||'{}');}catch{fail(400,'JSON inválido');}}
 if(url.pathname==='/api/login'&&req.method==='POST'){
 const key=req.socket.remoteAddress;const a=attempts.get(key)||{count:0,since:Date.now()};if(Date.now()-a.since>60000){a.count=0;a.since=Date.now();}if(a.count>=10)fail(429,'Espera un minuto antes de volver a intentar');a.count++;attempts.set(key,a);
 const u=db.prepare('SELECT * FROM users WHERE username=?').get(String(body.username||''));
 if(!u||typeof body.password!=='string'||body.password.length>200||!timingSafeEqual(scryptSync(body.password,u.salt,64),Buffer.from(u.password_hash,'hex')))fail(401,'Usuario o contraseña incorrectos');
 attempts.delete(key);const token=randomBytes(32).toString('hex');sessions.set(token,{user:safeUser(u),expires:Date.now()+8*3600000});return send(200,safeUser(u),{'Set-Cookie':`session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`});
 }
 const token=/(?:^|; )session=([a-f0-9]+)/.exec(req.headers.cookie||'')?.[1];const session=sessions.get(token);if(!session||session.expires<Date.now())fail(401,'Inicia sesión para continuar');const user=session.user;
 if(url.pathname==='/api/logout'&&req.method==='POST'){sessions.delete(token);return send(200,{ok:true},{'Set-Cookie':'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
 if(url.pathname==='/api/me')return send(200,user);
 if(url.pathname==='/api/dishes'&&req.method==='GET')return send(200,db.prepare('SELECT * FROM dishes ORDER BY category,name').all());
 if(url.pathname==='/api/dishes'&&req.method==='POST'){
 if(user.role!=='admin')fail(403,'Solo administración puede modificar la carta');
 if(typeof body.name!=='string'||!body.name.trim()||body.name.length>80||!['Fondos','Entradas','Bebidas','Postres'].includes(body.category)||!integer(body.price_cents,1,100000))fail(400,'Revisa el nombre, categoría y precio');
 const r=db.prepare('INSERT INTO dishes(name,category,price_cents) VALUES(?,?,?)').run(body.name.trim(),body.category,body.price_cents);return send(201,{id:Number(r.lastInsertRowid)});
 }
 const dishMatch=url.pathname.match(/^\/api\/dishes\/(\d+)$/);if(dishMatch&&req.method==='PATCH'){
 if(user.role!=='admin')fail(403,'Solo administración puede modificar la carta');if(![0,1].includes(body.available))fail(400,'Disponibilidad inválida');const r=db.prepare('UPDATE dishes SET available=? WHERE id=?').run(body.available,Number(dishMatch[1]));if(!r.changes)fail(404,'Plato no encontrado');return send(200,{ok:true});
 }
 if(url.pathname==='/api/orders'&&req.method==='GET')return send(200,getOrders());
 if(url.pathname==='/api/orders'&&req.method==='POST'){
 if(!integer(body.table_number,1,20)||!Array.isArray(body.items)||!body.items.length||body.items.length>30)fail(400,'Selecciona mesa y platos');
 const items=body.items.map(i=>{if(!integer(i.dish_id,1,1000000)||!integer(i.quantity,1,20))fail(400,'Cantidad inválida');const d=db.prepare('SELECT * FROM dishes WHERE id=? AND available=1').get(i.dish_id);if(!d)fail(400,'Plato no disponible');return {...i,price:d.price_cents};});
 db.exec('BEGIN');try{const r=db.prepare('INSERT INTO orders(table_number,created_by) VALUES(?,?)').run(body.table_number,user.id);const id=Number(r.lastInsertRowid);for(const i of items)db.prepare('INSERT INTO order_items(order_id,dish_id,quantity,unit_price_cents) VALUES(?,?,?,?)').run(id,i.dish_id,i.quantity,i.price);db.prepare('INSERT INTO order_events(order_id,status,actor_id) VALUES(?,?,?)').run(id,'Pendiente',user.id);db.exec('COMMIT');return send(201,{id});}catch(e){db.exec('ROLLBACK');throw e;}
 }
 const match=url.pathname.match(/^\/api\/orders\/(\d+)\/status$/);if(match&&req.method==='PATCH'){
 const o=db.prepare('SELECT * FROM orders WHERE id=?').get(Number(match[1]));if(!o)fail(404,'Pedido no encontrado');const next={'Pendiente':'En preparación','En preparación':'Listo','Listo':'Entregado'}[o.status];if(body.status!==next)fail(400,'El estado debe avanzar una etapa');
 db.exec('BEGIN');try{db.prepare('UPDATE orders SET status=? WHERE id=?').run(next,o.id);db.prepare('INSERT INTO order_events(order_id,status,actor_id) VALUES(?,?,?)').run(o.id,next,user.id);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}return send(200,{ok:true});
 }
 if(url.pathname==='/api/sql'&&req.method==='GET'){
 if(user.role!=='admin')fail(403,'Solo administración puede consultar las evidencias SQL');
 const queries=[['Carta','SELECT id, name, category, price_cents, available FROM dishes ORDER BY id'],['Pedidos y total','SELECT o.id, o.table_number, o.status, SUM(i.quantity * i.unit_price_cents) AS total_cents FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.id'],['Seguimiento','SELECT e.id, e.order_id, e.status, u.name AS actor, e.created_at FROM order_events e JOIN users u ON u.id = e.actor_id ORDER BY e.id'],['Integridad','PRAGMA foreign_key_check']];return send(200,{engine:'SQLite '+db.prepare('SELECT sqlite_version() version').get().version,executed_at:new Date().toISOString(),schema:readFileSync(path.join(root,'schema.sql'),'utf8'),results:queries.map(([title,sql])=>({title,sql,rows:db.prepare(sql).all()}))});
 }
 send(404,{error:'Ruta no encontrada'});
 }catch(e){send(e.status|| (String(e.message).includes('UNIQUE')?409:500),{error:e.status?e.message:String(e.message).includes('UNIQUE')?'Ya existe un plato con ese nombre':'Error interno del servidor'});}
});
if(process.env.NODE_ENV!=='test')server.listen(Number(process.env.PORT||4317),'127.0.0.1',()=>console.log('Sazón Criolla: http://localhost:'+(process.env.PORT||4317)));

