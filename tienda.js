import {loadCatalog} from './catalogo.js';
const root=document.getElementById('bzm17'), $=s=>root.querySelector(s), make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const groups=['Todos','Creatinas','Proteínas','Pre-entrenos','Aminoácidos'];
let data=[],feat=[],photos={};
const sorts=['Ordenar','Menor precio','Mayor precio','Marca A–Z'];
const grid=$('.bzgrid'),input=$('input'),layer=$('.bzlayer'),body=$('.bzbody'),scroll=$('.bzscroll'),ph=$('.bzphone'),chips=$('.bzchips'),banner=$('.bzfeature');
const price=n=>'$'+n.toFixed(2),find=id=>data.find(p=>p.id===id)??variants.get(id),norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),icon=name=>{let s=document.createElementNS('http://www.w3.org/2000/svg','svg'),u=document.createElementNS(s.namespaceURI,'use');u.setAttribute('href','#bz-'+name);s.append(u);return s};
const btn=(s,act,id,cl)=>{let a=make('button',cl,s);a.dataset.act=act;if(id!=null)a.dataset.id=id;return a};
let mode=0,cat=0,order=0,onlyFav=false,onlyDeals=false,limit=0,likes=[],cart={},timer,prev;
const variants=new Map();
function variant(p,sabor){
  const id=p.id+'|'+sabor;
  variants.set(id,{...p,id,size:[p.size,sabor].filter(Boolean).join(' · ')});
  return id;
}
const liked=id=>likes.includes(id),nCart=()=>Object.values(cart).reduce((a,b)=>a+b,0),bagRows=()=>Object.keys(cart).map(find).filter(Boolean),total=()=>bagRows().reduce((t,p)=>t+p.price*cart[p.id],0);
function remember(){
  try { localStorage.setItem('bazan-favoritos',JSON.stringify(likes)) } catch {}
}
function hero(){
const [id,l1,l2]=feat[mode],p=find(id),img=$('#bzpromopic img');img.src=photos[id];img.alt=productName(p);
$('.bzpromo h1').replaceChildren(make('span','',l1),make('span','',l2));
$('#bzpromotext').replaceChildren(p.size+'  ·  ',make('strong','',price(p.price)));
$('.bzdots').replaceChildren(...feat.map((v,i)=>{let a=btn('','slide',i);a.setAttribute('aria-label',v[1]+' '+v[2]);a.setAttribute('aria-pressed',i===mode);return a}))
}
function count(){
$('#bzncart').textContent=nCart()||'0';$('#bznfav').hidden=!likes.length;$('#bznfav').textContent=likes.length;$('.bzico').setAttribute('aria-pressed',onlyFav)
}
function render(){
count();banner.hidden=!feat.length||!!(input.value||cat||onlyFav||onlyDeals||limit);$('.bzsection h2').textContent=onlyFav?'Favoritos':'Catálogo';$('#bzsort').textContent=sorts[order];
$('.bzfield button').classList.toggle('on',!!(limit||onlyDeals));chips.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===cat));
let list=data.filter(p=>(!onlyFav||liked(p.id))&&(!cat||cat===p.category)&&(!onlyDeals||p.was)&&(!limit||p.price<=limit)&&norm([p.brand,p.name,p.full,p.size,groups[p.category]].join(' ')).includes(norm(input.value.trim())));
if(order)list.sort((a,b)=>order===1?a.price-b.price:order===2?b.price-a.price:a.brand.localeCompare(b.brand));
const stat=$('#bzstatus');stat.replaceChildren();
if(banner.hidden){stat.append(make('span','',list.length?list.length+(list.length===1?' producto':' productos'):(onlyFav&&!likes.length?'Toca el corazón para guardar productos.':'Sin resultados para tu búsqueda.')),btn('Ver todo','home'))}
grid.replaceChildren();for(let p of list){
let a=$('#bztile').content.firstElementChild.cloneNode(true),q=s=>a.querySelector(s);a.dataset.id=p.id;q("img").loading="lazy";q("img").src=photos[p.id];q('.bzimg b').hidden=!p.was;if(p.was)q('.bzimg b').textContent='−'+Math.round((1-p.price/p.was)*100)+'%';
q('.bzbrand').textContent=p.brand;q('strong').textContent=p.name;q('small').textContent=p.size;q('.bzbuy span').textContent=price(p.price);if(p.was)q('del').textContent=price(p.was);
q('.bzlike').setAttribute('aria-pressed',liked(p.id));q('.bzlike').setAttribute('aria-label','Favorito · '+productName(p));q('.bzbuy button').setAttribute('aria-label','Agregar '+productName(p));grid.append(a)
}
}
function close(){layer.hidden=true;$('.bzhead').inert=false;scroll.inert=false;prev?.focus?.({preventScroll:true})}
function show(title){
if(layer.hidden)prev=document.activeElement;$('.bztoast').hidden=true;$('.bztop h2').textContent=title;body.replaceChildren();layer.hidden=false;$('.bzhead').inert=true;scroll.inert=true;$('.bzsheet').scrollTop=0;$('.bztop button').focus({preventScroll:true})
}
function pic(p){let e=make('img');e.src=p.image;e.alt=productName(p);return e}
function details(p){
show(groups[p.category]);let well=make('div','bzlarge');well.append(pic(p));let bar=make('div','bzsum');bar.append(make('span','bzprice',price(p.price)),make('span','',p.size));let small=p.full;const servings=p.size.match(/([0-9]+) *serv/i);
if(servings && Number(servings[1])>0)small+=' · '+price(p.price/Number(servings[1]))+' por servida';
body.append(well,make('div','bzbrand',p.brand),make('h3','',p.name),bar,make('p','',small));
if(p.flavors.length){
  const label=make('label','','Sabor');
  label.htmlFor='bzflavor';
  const select=make('select');
  select.id='bzflavor';
  for(const f of p.flavors)select.append(new Option(f.name,f.name));
  body.append(label,select);
}
body.append(btn('Agregar a la bolsa','add',p.id,'bzaction'))
}
function bag(){
show('Mi bolsa');if(!nCart()){body.append(make('p','','Tu bolsa está vacía.'),btn('Ver productos','home',0,'bzaction'));return}
for(let p of bagRows()){
let row=make('div','bzrow'),desc=make('div','',productName(p)),adj=make('span','bzquantity');desc.append(make('small','',[p.size,price(cart[p.id]*p.price)].filter(Boolean).join(' · ')));for(let k of ['minus','plus']){let a=btn('',k,p.id);a.append(icon(k));a.setAttribute('aria-label',(k==='minus'?'Quitar ':'Añadir ')+productName(p));if(k==='plus')adj.append(String(cart[p.id]));adj.append(a)}row.append(pic(p),desc,adj);body.append(row)
}
let sum=make('div','bzsum');sum.append('Subtotal',make('span','bzprice',price(total())));let go=btn('Preparar pedido por DM','dm',0,'bzaction');go.prepend(icon('insta'));body.append(sum,make('p','','Te confirmamos sabores, disponibilidad y costo del envío según tu sector.'),go)
}
function productName(p){
  return p.name.toLowerCase().startsWith(p.brand.toLowerCase()+' ') ? p.name : [p.brand,p.name].filter(Boolean).join(' ');
}
function message(){
show('Pedido por Instagram');let s=make('div','bztext');s.textContent=['¡Hola, Bazán! Me gustaría pedir',...bagRows().map(p=>cart[p.id]+' × '+productName(p)+(p.size?' ('+p.size+')':'')),'','Subtotal de productos '+price(total()),'Mi sector es ____. ¿Me confirman disponibilidad y envío?'].join(String.fromCharCode(10));body.append(s,make('p','','Copia el pedido y pégalo en el chat de @bazansuplementos. Completa tu sector para cotizar el envío.'),btn('Copiar pedido','copy',0,'bzaction'),btn('Abrir Instagram','instagram',0,'bzaction'),btn('Volver a la bolsa','bag',0,'bzaction'))
}
function opts(arr,act,sel){let box=make('div','bzoptions');arr.forEach((name,j)=>{let a=btn(name,act,j,'bzchoice');a.setAttribute('aria-pressed',j===sel);box.append(a)});return box}
function filters(){
show('Filtros');body.append(make('h3','','Precio'),opts(['Cualquiera','Hasta $25','Hasta $50'],'limit',[0,25,50].indexOf(limit)),make('h3','','Promociones'),opts(['Todo','Solo ofertas'],'deal',Number(onlyDeals)),btn('Ver resultados','close',0,'bzaction'))
}
function home(){onlyDeals=onlyFav=false;limit=cat=order=0;input.value='';chips.scrollLeft=0;scroll.scrollTop=0;close();render()}
function init(){
groups.forEach((n,i)=>chips.append(btn(n,'cat',i)));if(feat.length)hero();render()
}
let startX;
banner.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
banner.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>40){mode=(mode+(dx<0?1:feat.length-1))%feat.length;hero();remember()}},{passive:true});
input.addEventListener('input',()=>{scroll.scrollTop=0;render()});
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!layer.hidden)close()});
root.addEventListener('click',e=>{
let b=e.target.closest('button[data-act]');if(!b)return;let id=b.closest('[data-id]')?.dataset.id,act=b.dataset.act;
switch(act){
case 'home':home();break;
case 'cat':cat=Number(id);scroll.scrollTop=0;render();b.scrollIntoView({block:'nearest',inline:'nearest'});break;
case 'slide':mode=Number(id);hero();break;
case 'feature':details(find(feat[mode][0]));break;
case 'detail':details(find(id));break;
case 'like':likes=liked(id)?likes.filter(k=>k!==id):likes.concat(id);render();break;
case 'favs':onlyFav=!onlyFav;cat=limit=0;onlyDeals=false;input.value='';chips.scrollLeft=scroll.scrollTop=0;render();break;
case 'add':if(find(id).flavors.length && layer.hidden){details(find(id));return}if(find(id).flavors.length){id=variant(find(id),$("#bzflavor").value)}cart[id]=Math.min(99,(cart[id]||0)+1);count();if(!layer.hidden)close();$('.bztoast span').textContent=find(id).brand+' en tu bolsa';$('.bztoast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('.bztoast').hidden=true,2400);break;
case 'bag':bag();break;
case 'plus':cart[id]=Math.min(99,cart[id]+1);count();bag();break;
case 'minus':if(--cart[id]<=0)delete cart[id];count();bag();break;
case 'dm':message();break;
case 'copy':
  navigator.clipboard.writeText($('.bztext').textContent).then(()=>b.textContent='Pedido copiado').catch(()=>b.textContent='Selecciona el texto para copiarlo');
  break;
case 'instagram':window.open('https://ig.me/m/bazansuplementos','_blank','noopener');break;
case 'filter':filters();break;
case 'sort':show('Ordenar por');body.append(opts(['Recomendados',...sorts.slice(1)],'order',order));break;
case 'order':order=Number(id);close();render();scroll.scrollTop=0;break;
case 'limit':limit=[0,25,50][id];scroll.scrollTop=0;render();filters();break;
case 'deal':onlyDeals=id==="1";scroll.scrollTop=0;render();filters();break;
case 'close':close();break
}remember()
});
async function start(){
  try{
    data=await loadCatalog(groups);
    if(!data.length){
      $('#bzloading').textContent='No hay productos disponibles por el momento.';
      return;
    }
    photos=Object.fromEntries(data.map(p=>[p.id,p.image]));
    const featured=[
      ['nutrex-nutrex-creatine-monohydrate-200-servidas-200-servidas','Creatina','Nutrex'],
      ['dymatize-iso-100-hydrolyzed-5-lb','ISO100','Dymatize'],
      ['olympus-creatine-monohydrate-60-servidas','Creatina','Olympus']
    ];
    for(const [slug,title,brand] of featured){
      const product=data.find(p=>p.slug===slug);
      if(product)feat.push([product.id,title,brand]);
    }
    try{
      const saved=JSON.parse(localStorage.getItem('bazan-favoritos')||'[]');
      likes=data.filter(p=>saved.includes(p.id)).map(p=>p.id);
    }catch{}
    $('#bzloading').hidden=true;
    $('.bzshop').hidden=false;
    init();
  }catch{
    $('#bzloading').replaceChildren(make('p','','No pudimos cargar los productos. Comprueba tu conexión.'),btn('Reintentar','retry',0,'bzaction'));
  }
}
root.addEventListener('error',e=>{
  if(e.target.tagName==='IMG' && !e.target.src.endsWith('/assets/0.webp'))e.target.src='assets/0.webp';
},true);
root.addEventListener('click',e=>{if(e.target.dataset.act==='retry')location.reload()});
start();
