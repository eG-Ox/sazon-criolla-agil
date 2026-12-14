// Ejecutar con el servidor encendido. Solo crea los ejemplos si no hay pedidos.
const base=`http://127.0.0.1:${process.env.PORT||4317}/api/`;
const login=await fetch(base+'login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'marco',password:'Sazon2026!'})});
if(!login.ok)throw Error('No se pudo iniciar sesión. Comprueba que npm start está ejecutándose.');
const cookie=login.headers.get('set-cookie').split(';')[0];
async function api(route,method='GET',body){const r=await fetch(base+route,{method,headers:{Cookie:cookie,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});if(!r.ok)throw Error(await r.text());return r.json();}
if((await api('orders')).length){console.log('Ya existen pedidos. No se modificó la base.');}else{
 for(const [table,items,steps] of [[3,[{dish_id:1,quantity:2},{dish_id:6,quantity:1}],3],[5,[{dish_id:2,quantity:1},{dish_id:7,quantity:1}],2],[2,[{dish_id:3,quantity:2}],1],[7,[{dish_id:4,quantity:1},{dish_id:8,quantity:2}],0]]){
 const o=await api('orders','POST',{table_number:table,items});for(const status of ['En preparación','Listo','Entregado'].slice(0,steps))await api('orders/'+o.id+'/status','PATCH',{status});
 }console.log('Creados cuatro pedidos de demostración. Total: S/ 179.00. Actualiza Mesas o Cocina.');
}
await api('logout','POST');
