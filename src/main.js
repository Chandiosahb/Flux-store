import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = (id) => document.getElementById(id);
let products = [], category = 'All', search = '', cart = [];
const money = n => 'Rs. ' + Number(n || 0).toLocaleString('en-PK');
const toast = msg => { $('toast').textContent = msg; $('toast').classList.add('show'); setTimeout(()=>$('toast').classList.remove('show'),2500); };

async function loadProducts() {
  try {
    const r = await fetch('/api/products');
    if (!r.ok) throw new Error('API unavailable');
    products = await r.json();
    renderProducts();
  } catch (e) {
    $('productGrid').innerHTML = '<div class="empty-products">Products could not load. Please check the store setup and try again.</div>';
    $('resultCount').textContent = 'Collection unavailable';
  }
}
function renderProducts() {
  let list = products.filter(p => (category==='All'||p.category===category) && (`${p.name} ${p.description||''} ${p.category}`).toLowerCase().includes(search.toLowerCase()));
  const sort = $('sortSelect').value;
  if (sort==='low') list.sort((a,b)=>a.price-b.price);
  if (sort==='high') list.sort((a,b)=>b.price-a.price);
  $('resultCount').textContent = `${list.length} products`;
  $('productGrid').innerHTML = list.length ? list.map(p=>`
    <article class="product-card">
      <div class="product-image">${p.image_url ? `<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy">` : `<span class="product-placeholder">${escapeHtml((p.name||'F').slice(0,1).toUpperCase())}</span>`}</div>
      <div class="product-info"><span class="product-category">${escapeHtml(p.category)}</span><h3>${escapeHtml(p.name)}</h3>
      <div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}" ${p.stock<=0?'disabled':''}>${p.stock<=0?'Sold out':'Add +'}</button></div>
      <div class="stock-note">${p.stock>0?`${p.stock} available`:'Currently unavailable'}</div></div>
    </article>`).join('') : '<div class="empty-products">No products found in this collection.</div>';
  document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(b.dataset.add)));
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function addToCart(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;const row=cart.find(x=>String(x.id)===String(id));if(row){if(row.quantity>=p.stock)return toast('No more stock available');row.quantity++;}else cart.push({...p,quantity:1});renderCart();toast('Added to your bag');}
function renderCart(){
  const count=cart.reduce((n,p)=>n+p.quantity,0), subtotal=cart.reduce((n,p)=>n+p.price*p.quantity,0);
  $('cartCount').textContent=count;$('drawerCount').textContent=`(${count})`;$('cartSubtotal').textContent=money(subtotal);
  $('deliveryHint').textContent=subtotal>=5000?'Free delivery applied':'Delivery Rs. 250 · Free over Rs. 5,000';
  $('checkoutTotal').textContent=money(subtotal+(subtotal>=5000||subtotal===0?0:250));
  $('cartItems').innerHTML=cart.length?cart.map(p=>`<div class="cart-row"><div><b>${escapeHtml(p.name)}</b><small>${money(p.price)} each</small></div><div class="qty"><button data-dec="${p.id}">−</button><span>${p.quantity}</span><button data-inc="${p.id}">+</button></div></div>`).join(''):'<p class="empty">Your bag is waiting for something good.</p>';
  document.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>changeQty(b.dataset.dec,-1));document.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>changeQty(b.dataset.inc,1));
}
function changeQty(id,d){const row=cart.find(x=>String(x.id)===String(id));if(!row)return;const p=products.find(x=>String(x.id)===String(id));row.quantity+=d;if(row.quantity<=0)cart=cart.filter(x=>String(x.id)!==String(id));else if(row.quantity>p.stock){row.quantity=p.stock;toast('Stock limit reached');}renderCart();}
function openCart(){ $('cartOverlay').classList.remove('hidden');$('cartDrawer').classList.add('open');}
function closeCart(){ $('cartOverlay').classList.add('hidden');$('cartDrawer').classList.remove('open');}
$('cartOpen').onclick=openCart;$('cartClose').onclick=closeCart;$('cartOverlay').onclick=closeCart;
$('categories').onclick=e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;document.querySelectorAll('.category-chip').forEach(x=>x.classList.toggle('active',x===b));renderProducts();};
$('sortSelect').onchange=renderProducts;
$('searchToggle').onclick=()=>{$('searchWrap').classList.remove('hidden');$('searchInput').focus();};
$('searchClose').onclick=()=>{$('searchWrap').classList.add('hidden');$('searchInput').value='';search='';renderProducts();};
$('searchInput').oninput=e=>{search=e.target.value;renderProducts();};
$('menuToggle').onclick=()=>document.querySelector('.nav').classList.toggle('show');
$('checkoutOpen').onclick=()=>{if(!cart.length)return toast('Your bag is empty');closeCart();$('checkoutModal').classList.remove('hidden');};
$('checkoutClose').onclick=()=>$('checkoutModal').classList.add('hidden');
$('checkoutModal').onclick=e=>{if(e.target===$('checkoutModal'))$('checkoutModal').classList.add('hidden');};
$('checkoutForm').onsubmit=async e=>{
  e.preventDefault();if(!cart.length)return;
  const btn=$('placeOrder'),msg=$('checkoutMessage');btn.disabled=true;btn.textContent='Submitting…';msg.textContent='';
  const form=new FormData(e.currentTarget);const subtotal=cart.reduce((n,p)=>n+p.price*p.quantity,0);
  const payload={customer_name:form.get('customer_name'),phone:form.get('phone'),email:form.get('email')||null,address:form.get('address'),city:form.get('city'),payment_method:'cod',open_parcel_requested:form.get('open_parcel_requested')==='on',items:cart.map(p=>({product_id:p.id,quantity:p.quantity}))};
  try{
    const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await r.json();if(!r.ok)throw new Error(data.error||'Could not place order');
    msg.textContent=`Order placed successfully. Your order number is ${data.order_number}.`;
    cart=[];renderCart();e.currentTarget.reset();await loadProducts();toast('Order placed successfully');
    setTimeout(()=>{$('checkoutModal').classList.add('hidden');msg.textContent='';},3500);
  }catch(err){msg.textContent=err.message;}
  finally{btn.disabled=false;btn.textContent='Place order ↗';}
};
renderCart();loadProducts();
