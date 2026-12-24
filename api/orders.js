import {db,sendJson,readBody,notifyOwner} from './_lib.js';
function orderNo(){return 'FX-'+Date.now().toString().slice(-8);}
export default async function handler(req,res){if(req.method!=='POST')return sendJson(res,405,{error:'Method not allowed'});try{
const b=await readBody(req);const name=String(b.customer_name||'').trim(),phone=String(b.phone||'').trim(),address=String(b.address||'').trim(),city=String(b.city||'').trim(),items=Array.isArray(b.items)?b.items:[];
if(!name||!phone||!address||!city||!items.length) return sendJson(res,400,{error:'Please complete all required delivery details.'});
if(name.length>100||phone.length>30||address.length>500||city.length>80||items.length>30)return sendJson(res,400,{error:'Some order details are too long.'});
const client=db();const ids=[...new Set(items.map(x=>String(x.product_id)))];const {data:ps,error}=await client.from('products').select('id,name,price,stock,active').in('id',ids);if(error)throw error;
let total=0,clean=[];for(const it of items){const p=ps.find(x=>String(x.id)===String(it.product_id));const q=Number(it.quantity);if(!p||!p.active||!Number.isInteger(q)||q<1||q>99||q>p.stock)return sendJson(res,400,{error:`A selected product is unavailable or has insufficient stock: ${p?.name||'product'}`});const line=p.price*q;total+=line;clean.push({product_id:p.id,name:p.name,quantity:q,unit_price:p.price,line_total:line});}
const delivery=total>=5000?0:250;const record={order_number:orderNo(),customer_name:name,phone,email:b.email||null,address,city,payment_method:'cod',open_parcel_requested:Boolean(b.open_parcel_requested),subtotal:total,delivery_fee:delivery,total:total+delivery,status:'pending',items:clean};
const {data:order,error:oe}=await client.from('orders').insert(record).select('*').single();if(oe)throw oe;
for(const it of clean){const p=ps.find(x=>String(x.id)===String(it.product_id));await client.from('products').update({stock:Math.max(0,p.stock-it.quantity)}).eq('id',p.id);}
try{await notifyOwner(order);}catch(e){console.error('Order notification failed',e);}
return sendJson(res,201,{order_number:order.order_number,total:order.total});
}catch(e){console.error(e);return sendJson(res,e.status||500,{error:e.status?e.message:'Could not place order. Please try again.'});}}
