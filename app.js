'use strict';
const goods=[
  {id:'gato-vaniy',cat:'gato',name:'Gato vaniy',about:'Yon egzanp gato vaniy ak krèm. Chwazi kantite pòsyon ou ta renmen an.',opts:[['6 pòsyon',2200],['10 pòsyon',3200],['14 pòsyon',4400]]},
  {id:'gato-chokola',cat:'gato',name:'Gato chokola',about:'Yon egzanp gato ak krèm chokola. Chwazi kantite pòsyon ou ta renmen an.',opts:[['6 pòsyon',2500],['10 pòsyon',3500],['14 pòsyon',4700]]},
  {id:'pen',cat:'pen',name:'Ti pen dore',about:'Yon egzanp ti pen mou pou dejene.',opts:[['1 pen',100],['4 pen',350]]},
  {id:'biskwit',cat:'patisri',name:'Biskwit chokola',about:'Yon egzanp biskwit ak moso chokola.',opts:[['1 biskwit',150],['4 biskwit',520]]},
  {id:'kwasan',cat:'patisri',name:'Kwasan',about:'Yon egzanp kwasan ak bè.',opts:[['1 kwasan',200],['4 kwasan',700]]}
];
const $=s=>document.querySelector(s);
const mk=(tag,txt='',cls='')=>{const el=document.createElement(tag);el.textContent=txt;if(cls)el.className=cls;return el};
const usd=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
const money=v=>usd.format(v)+' HTG';
const storage='chrisli-demo-sauge-v1';
const cap=12;
const galleryLabels={gato:'Gato',pen:'Pen',patisri:'Patisri'};
let galleryItems=[], galleryTrigger=null;
function galleryGood(id){
 if(typeof id!=='string'||!id.startsWith('gal-'))return null;
 const it=galleryItems[Number(id.slice(4))];if(!it)return null;
 return {id,cat:it.category,name:it.alt,about:'Foto ilistrasyon · Demo. Pri a konfime nan boutik la.',gallery:true,opts:[['Foto ilistrasyon · Demo',null]]};
}
const byId=id=>goods.find(item=>item.id===id)||galleryGood(id);
function readCart(){
 try{
 const raw=JSON.parse(localStorage.getItem(storage)||'[]');
 return (Array.isArray(raw)?raw:[]).filter(row=>row && typeof row.id==='string' && byId(row.id) && Number.isInteger(row.size) && byId(row.id).opts[row.size] && Number.isInteger(row.qty) && row.qty>0 && row.qty<=cap).slice(0,40);
 }catch{return [];}
}
let cart=readCart(), category='gato', selected=null, qty=1, origin=null, cartOrigin=null, toMessage=false, toCart=false;
const live=$('#live');
function announce(s){live.textContent='';requestAnimationFrame(()=>live.textContent=s);}
function updateBag(){
 const count=cart.reduce((n,r)=>n+r.qty,0),el=$('#bag-n');
 el.hidden=count===0;el.textContent=count;$('#bag').setAttribute('aria-label','Louvri panye a, '+count+' atik');
}
function save(){try{localStorage.setItem(storage,JSON.stringify(cart));}catch{}updateBag();}
function galleryOrderMessage(it){
 return ['Sa se yon tès ki soti nan yon demo. Pri ak pwodwi yo se egzanp.','','Bonjou, mwen ta renmen komande atik sa a:','• '+it.alt,'Kategori: '+(galleryLabels[it.category]||it.category),'Kantite: 1','Pri a konfime nan boutik la.','(Demo: pa gen kòmann reyèl.)'].join('\n');
}
function galleryWaUrl(it){return 'https://wa.me/50937619400?text='+encodeURIComponent(galleryOrderMessage(it));}
function addGalleryToCart(index){
 const it=galleryItems[index];if(!it)return;
 const id='gal-'+index, row=cart.find(r=>r.id===id&&r.size===0);
 if(row){if(row.qty>=cap){announce('Atik la nan panye a. Limit la se 12.');return;}row.qty+=1;}
 else cart.push({id,size:0,qty:1});
 save();announce(it.alt+' ajoute nan panye a.');
}
function card(g){
 const elem=mk('article','','product'), b=mk('button');
 b.type='button'; b.setAttribute('aria-label','Gade detay: '+g.name); b.setAttribute('aria-haspopup','dialog');
 const img=mk('img');img.src='assets/'+g.id+'.webp';img.alt='';img.width=426;img.height=328;img.loading=g.cat==='gato'?'eager':'lazy';img.decoding='async';
 const txt=mk('div','','product-meta');txt.append(mk('h3',g.name),mk('span','Egzanp','badge'));b.append(img,txt);elem.append(b);
 b.addEventListener('click',()=>openProduct(g,b));return elem;
}
function filter(c,say=false){
 category=c;
 document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===category)));
 const items=goods.filter(g=>g.cat===category), extras=goods.filter(g=>g.cat!==category);
 $('#products').replaceChildren(...items.map(card));$('#more').replaceChildren(...extras.map(card));
 if(say)announce(items.length+' atik nan kategori sa a.');
}
document.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.cat,true)));
$('#hero-cta').addEventListener('click',()=>{if(category!=='gato')filter('gato');$('#katalog').focus({preventScroll:true});});
const dlg=id=>$('#'+id);
const focus=(el)=>{if(el&&el.isConnected)el.focus({preventScroll:true});};
function show(id,title){const d=dlg(id);if(!d.open)d.showModal();focus($('#'+title));}
function openProduct(g,button){
 origin=button;selected=g;qty=1;
 $('#detail-title').textContent=g.name;$('#detail-photo').src='assets/'+g.id+'.webp';$('#detail-photo').alt=g.name+' (foto ilistrasyon)';$('#detail-info').textContent=g.about+' Pri ak pòsyon yo se egzanp.';
 $('#variant-label').firstChild.textContent=(g.cat==='gato'?'Pòsyon ':'Opsyon ');
 $('#variant').replaceChildren(...g.opts.map(([name,price],i)=>{const opt=mk('option',name+' · '+money(price));opt.value=i;return opt;}));
 updateDetail();show('detail','detail-title');
}
function updateDetail(){
 $('#qty').textContent=qty;$('#minus').disabled=qty<=1;$('#plus').disabled=qty>=cap;
 $('#detail-total').textContent=money(selected.opts[$('#variant').selectedIndex][1]*qty);
}
$('#variant').addEventListener('change',updateDetail);
$('#minus').addEventListener('click',()=>{qty=Math.max(1,qty-1);updateDetail();});
$('#plus').addEventListener('click',()=>{qty=Math.min(cap,qty+1);updateDetail();});
$('#add').addEventListener('click',()=>{
 const size=$('#variant').selectedIndex, row=cart.find(r=>r.id===selected.id&&r.size===size);
 if(row)row.qty=Math.min(cap,row.qty+qty);else cart.push({id:selected.id,size,qty});
 const limited=row&&row.qty===cap;
 save();dlg('detail').close();announce(limited?'Atik la nan panye a. Limit la se 12.':selected.name+' nan panye a.');
});
function totals(){
 let amount=0,pending=0;
 cart.forEach(r=>{const price=byId(r.id).opts[r.size][1];if(price==null)pending+=r.qty;else amount+=price*r.qty;});
 return {amount,pending};
}
function total(){return totals().amount;}
function cartButton(label,text,token,fn,classes=''){
 const el=mk('button',text,classes);el.type='button';el.setAttribute('aria-label',label);el.dataset.token=token;el.addEventListener('click',fn);return el;
}
function renderCart(focusToken){
 const box=$('#cart-items');box.replaceChildren();
 if(!cart.length)box.append(mk('p','Panye a vid. Chwazi yon atik nan katalòg la.','quiet'));
 cart.forEach((r,index)=>{
 const g=byId(r.id),[name,price]=g.opts[r.size], key=r.id+'-'+r.size;
 const row=mk('div','','line');
 const top=mk('div','','line-main'),desc=mk('div');
 desc.append(mk('strong',g.name),mk('small',price==null?name+' · Pri a konfime':name));top.append(desc,mk('strong',price==null?'Pri a konfime':money(price*r.qty)));
 const actions=mk('div','','line-controls'), step=mk('div','','stepper');
 const one=(delta)=>{
   r.qty=Math.max(1,Math.min(cap,r.qty+delta));save();
   const token=delta<0?(r.qty===1?'p':'m'):(r.qty===cap?'m':'p');
   renderCart(token+key);announce(g.name+' : '+r.qty+'. Total '+money(total()));
 };
 const m=cartButton('Diminye '+g.name,'−','m'+key,()=>one(-1)),p=cartButton('Ogmante '+g.name,'+','p'+key,()=>one(1));
 m.disabled=r.qty===1;p.disabled=r.qty===cap;step.append(m,mk('output',String(r.qty)),p);
 const remove=cartButton('Retire '+g.name,'Retire','r'+key,()=>{
   cart.splice(index,1);save();
   const next=cart[Math.min(index,cart.length-1)];renderCart(next?'r'+next.id+'-'+next.size:'title');
   announce(g.name+' retire. Total '+money(total()));
 },'remove');
 actions.append(step,remove);row.append(top,actions);box.append(row);
 });
 const pending=totals().pending;
 $('#cart-pending').hidden=!pending||!cart.length;$('#cart-pending').textContent=pending?'Atik galri yo : pri a konfime (pa gen pri nan demo a).':'';
 $('#cart-total-row').hidden=!cart.length;$('#prepare').hidden=!cart.length;$('#cart-total').textContent=money(total());
 if(focusToken){
   const button=[...box.querySelectorAll('[data-token]')].find(b=>b.dataset.token===focusToken);
   focus(button||$('#cart-title'));
 }
}
$('#bag').addEventListener('click',()=>{cartOrigin=$('#bag');renderCart();show('cart','cart-title');});
$('#prepare').addEventListener('click',()=>{
 if(!cart.length)return;
 toMessage=true;dlg('cart').close();
});
['detail','cart','message'].forEach(id=>{
 const d=dlg(id);
 d.addEventListener('click',ev=>{
 if(ev.target!==d)return;
 const r=d.getBoundingClientRect();
 if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close();
 });
});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>dlg(b.dataset.close).close()));
dlg('detail').addEventListener('close',()=>focus(origin));
dlg('cart').addEventListener('close',()=>{
 if(!toMessage){focus(cartOrigin);return;}
 toMessage=false;toCart=true;
 const lines=cart.map(r=>{const g=byId(r.id),[name,price]=g.opts[r.size];const amount=price==null?'Pri a konfime':money(r.qty*price);return '• '+r.qty+' × '+g.name+' ('+name+') — '+amount;});
 const pending=totals().pending;
 $('#message-text').value=['Sa se yon tès ki soti nan yon demo. Pri ak pwodwi yo se egzanp.','','DEMO · Chrisli d’Or','Bonjou, men sa mwen ta renmen chwazi:',...lines,'','Total egzanp: '+money(total()),...(pending?['Atik galri yo: pri a konfime.']:[]),'Èske nou ka konfime pri ak disponiblite?'].join('\n');
 $('#whatsapp-open').href='https://wa.me/50937619400?text='+encodeURIComponent($('#message-text').value);
 $('#copy-status').textContent='';show('message','message-title');
});
dlg('message').addEventListener('close',()=>{
 if(!toCart)return;toCart=false;renderCart();show('cart','cart-title');focus($('#prepare'));
});
$('#copy').addEventListener('click',async()=>{
 const field=$('#message-text'),label=$('#copy-status');
 try{
  await navigator.clipboard.writeText(field.value);
  label.textContent='Mesaj la kopye. Li poko voye.';
 }catch{
  field.focus();field.select();field.setSelectionRange(0,field.value.length);
  label.textContent='Mesaj la seleksyone. Sèvi ak Kopye sou aparèy ou.';
 }
});
filter('gato');updateBag();

/* Galerie filtrable 18 photos illustratives (manifeste local gallery.json) */
function renderGallery(cat='all'){
 const list=galleryItems.filter(it=>cat==='all'||it.category===cat);
 const grid=$('#gallery-grid');grid.replaceChildren();
 list.forEach(it=>{
  const index=galleryItems.indexOf(it);
  const fig=document.createElement('figure');fig.className='gallery-item';
  const btn=document.createElement('button');btn.type='button';btn.className='gallery-open';btn.dataset.gallery=String(index);btn.setAttribute('aria-label','Agrandi foto: '+it.alt);
  const img=document.createElement('img');img.src=it.src;img.alt=it.alt;img.width=it.width;img.height=it.height;img.loading='lazy';img.decoding='async';
  btn.append(img);fig.append(btn);
  const cap=document.createElement('figcaption');cap.textContent=it.alt;fig.append(cap);
  const actions=document.createElement('div');actions.className='gallery-actions';
  const add=document.createElement('button');add.type='button';add.className='gallery-add';add.dataset.gadd=String(index);add.textContent='Ajoute panye';add.setAttribute('aria-label','Ajoute '+it.alt+' nan panye a');
  const order=document.createElement('a');order.className='gallery-order';order.href=galleryWaUrl(it);order.target='_blank';order.rel='noopener noreferrer';order.textContent='Komande dirèk';order.setAttribute('aria-label','Komande dirèk sou WhatsApp pou '+it.alt);
  actions.append(add,order);fig.append(actions);
  grid.append(fig);
 });
 $('#gallery-count').textContent=list.length+' foto ilistrasyon';
}
function openGallery(index,trigger){
 const it=galleryItems[index];if(!it)return;galleryTrigger=trigger;
 const large=$('#gallery-large');large.src=it.src;large.alt=it.alt;large.width=it.width;large.height=it.height;
 $('#gallery-caption').textContent=it.alt;
 $('#gallery-dialog').showModal();$('#gallery-close').focus();
}
document.querySelectorAll('[data-gcat]').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('[data-gcat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 renderGallery(b.dataset.gcat);
}));
$('#gallery-grid').onclick=e=>{const add=e.target.closest('.gallery-add');if(add){e.preventDefault();addGalleryToCart(Number(add.dataset.gadd));return;}const b=e.target.closest('.gallery-open');if(b)openGallery(Number(b.dataset.gallery),b);};
$('#gallery-close').onclick=()=>$('#gallery-dialog').close();
$('#gallery-dialog').addEventListener('click',e=>{if(e.target!==$('#gallery-dialog'))return;const r=$('#gallery-dialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('#gallery-dialog').close();});
$('#gallery-dialog').addEventListener('close',()=>{if(galleryTrigger)galleryTrigger.focus();});
fetch('gallery.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(items=>{
 if(!Array.isArray(items))throw new Error('manifeste invalide');
 galleryItems=items;renderGallery('all');cart=readCart();save();
}).catch(()=>{$('#gallery-error').hidden=false;});
