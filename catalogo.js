const origin = 'https://fodwjfiyfmscklqsqrip.supabase.co';
const headers = {apikey:'sb_publishable_PPVylWuHuvEf9GmZONSSfw_X-dEFJGQ'};
const fields = 'id,slug,name,brand,category,category_id,price,old_price,presentation,image_url,is_available,available,product_flavors(name,price,presentation,is_available,available)';
const preferred = [
  'olympus-creatine-monohydrate-60-servidas',
  'mutant-mutant-whey-5lb',
  'nutrex-nutrex-creatine-monohydrate-200-servidas-200-servidas',
  'dymatize-iso-100-hydrolyzed-5-lb'
];
const photos = {
  'olympus-creatine-60-serv.webp':2,
  'dymatize-iso-100.webp':3,
  'nutrex-creatine-200-serv.webp':4,
  '1788735554136-mutant-whey-5lb.webp':5
};

async function read(table, select, order, signal) {
  const url = new URL('/rest/v1/'+table, origin);
  url.search = new URLSearchParams({select, is_active:'eq.true', order});
  const result = await fetch(url,{headers,signal,cache:'no-store'});
  if(!result.ok) throw Error('Catálogo no disponible');
  return result.json();
}

function available(item) {
  return (item.is_available ?? item.available) !== false;
}

function photo(path) {
  const url = new URL(path || '', 'https://javysuplementos.com/');
  const local = photos[url.pathname.split('/').pop()];
  if(local) return 'assets/'+local+'.webp';
  if([origin,'https://javysuplementos.com'].includes(url.origin) && path) return url.href;
  return 'assets/0.webp';
}

export async function loadCatalog(groups) {
  const signal = AbortSignal.timeout(15000);
  const [rows,categories] = await Promise.all([
    read('products',fields,'name.asc,id.asc',signal),
    read('categories','id,name,parent_id','name.asc',signal)
  ]);
  const byId = new Map(categories.map(c=>[c.id,c]));
  const products = [];
  for(const row of rows) {
    if(!available(row) || !row.name || !(Number(row.price)>0)) continue;
    const flavors = row.product_flavors.filter(available);
    if(row.product_flavors.length && !flavors.length) continue;
    let category = byId.get(row.category_id);
    const seen = new Set();
    while(category?.parent_id && !seen.has(category.id) && byId.has(category.parent_id)){
      seen.add(category.id);
      category = byId.get(category.parent_id);
    }
    const group = category?.name || row.category || 'Otros';
    const family = group==='Creatina'?'Creatinas':group;
    if(!groups.includes(family)) groups.push(family);
    const brand = row.brand || '';
    const name = row.name.replace(/^Nutrex Creatine Monohydrate 200 servidas$/i,'Creatina Mono')
      .replace(/^Creatine Monohydrate$/i,'Creatina Mono').replace(/^Iso 100 /i,'ISO100 ');
    const price = Number(row.price);
    const size = (row.presentation || '').replace(/(\d)lb/ig,'$1 lb');
    const full = [name==='Creatina Mono'?'Creatina monohidratada':family, row.category===group?'':row.category].filter(Boolean).join(' · ');
    products.push({id:row.id,slug:row.slug,brand,name,size,price,category:groups.indexOf(family),
      was:Number(row.old_price)>price?Number(row.old_price):0,full,flavors,image:photo(row.image_url)});
  }
  const rank = p=>preferred.includes(p.slug)?preferred.indexOf(p.slug):preferred.length;
  return products.sort((a,b)=>rank(a)-rank(b));
}

