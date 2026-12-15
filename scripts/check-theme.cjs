/* Run with NODE_PATH pointing to a temporary jsdom installation. No network. */
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const tick=()=>new Promise(r=>setTimeout(r,10));
async function catalog(){
 const dom=new JSDOM(`<div class="ph-catalog"><div data-ph-catalog-count></div><div data-ph-catalog-feedback hidden></div><button data-ph-catalog-retry hidden></button><select data-sort-by-products><option value="popularity">Popular</option><option value="LtoH">Price</option></select><div data-zs-selected-filters-conatainer></div><aside data-zs-filter-container><div data-ph-filters></div></aside><div data-sort-by-products-target></div></div>`,{url:'https://example.test/search-products?q=palm%20%26%20tree',runScripts:'outside-only'});
 const w=dom.window,d=w.document,calls=[];w.sort_by_products={getProducts:(p,type)=>calls.push({p:{...p},type})};
 w.eval(read('template/js/products-pagination.js'));d.dispatchEvent(new w.Event('DOMContentLoaded'));
 const facet=`<div data-ph-filters><details data-zs-filter-option-container><label><input type="checkbox" data-zs-filter-option-value data-zs-filter-option-value-type="5" data-zs-filter-option-value-id="size_small" data-zs-filter-option-group-id="size" data-zs-filter-option-value-data="small" data-zs-filter-option-value-formatted="Small">Small</label><label><input type="checkbox" data-zs-filter-option-value data-zs-filter-option-value-type="5" data-zs-filter-option-value-id="size_large" data-zs-filter-option-group-id="size" data-zs-filter-option-value-data="large" data-zs-filter-option-value-formatted="Large">Large</label></details><details data-zs-filter-option-container><input data-zs-filter-option-price-custom-min-box><input data-zs-filter-option-price-custom-max-box><button data-zs-filter-option-price-custom-btn></button><p data-zs-filter-option-price-custom-error-container hidden></p></details></div>`;
 const card=`<article data-ph-product-card data-ph-product-id="1"></article>`;
 function respond(content=card,insert_type='innerHTML'){d.dispatchEvent(new w.CustomEvent('zs-event-get-products-list-success',{detail:{content,insert_type,filters_content:facet}}));}
 assert.equal(calls.length,1);respond();
 let input=d.querySelector('[data-zs-filter-option-value]');input.checked=true;input.dispatchEvent(new w.Event('change',{bubbles:true}));
 assert.equal(calls.at(-1).p.attribute_ids,'size');assert.equal(calls.at(-1).p.attribute_size_option_ids,'small');assert.equal(new URL(w.location.href).searchParams.get('q'),'palm & tree');respond();
 input=d.querySelectorAll('[data-zs-filter-option-value]')[1];input.checked=true;input.dispatchEvent(new w.Event('change',{bubbles:true}));
 assert.equal(calls.at(-1).p.attribute_size_option_ids,'small,large');
 const sort=d.querySelector('select');sort.value='LtoH';sort.dispatchEvent(new w.Event('change'));
 const before=calls.length;respond('<article data-ph-product-card>stale</article>');assert.equal(calls.length,before+1);assert.equal(calls.at(-1).p.sort_by,'LtoH');respond();
 d.querySelector('[data-zs-selected-filters-conatainer] > button').click();assert.equal(calls.at(-1).p.attribute_ids,undefined);assert.equal(new URL(w.location.href).searchParams.get('sort_by'),'LtoH');respond('');assert.match(d.querySelector('[data-ph-catalog-feedback]').textContent,/No products/);
 let low=d.querySelector('[data-zs-filter-option-price-custom-min-box]'),high=d.querySelector('[data-zs-filter-option-price-custom-max-box]');low.value='200';high.value='100';d.querySelector('[data-zs-filter-option-price-custom-btn]').click();assert.match(d.querySelector('[data-zs-filter-option-price-custom-error-container]').textContent,/Maximum/);
 high.value='400';d.querySelector('[data-zs-filter-option-price-custom-btn]').click();assert.equal(calls.at(-1).p.price_start,'200');assert.equal(calls.at(-1).p.price_end,'400');respond(card+'<div data-has-more-products data-current-page-number="1"><button>More</button></div>');
 d.querySelector('[data-has-more-products] button').click();assert.equal(calls.at(-1).p.page_number,2);assert.equal(calls.at(-1).type,'append');assert.equal(calls.at(-1).p.price_start,'200');respond(card,'append');assert.equal(d.querySelectorAll('[data-ph-product-card]').length,2);
 sort.value='popularity';sort.dispatchEvent(new w.Event('change'));d.dispatchEvent(new w.CustomEvent('zs-event-get-products-list-failure'));assert.equal(d.querySelector('[data-ph-catalog-retry]').hidden,false);assert.equal(d.querySelector('[data-sort-by-products-target]').getAttribute('aria-busy'),'false');
 w.close();console.log('PASS catalog: server facet parameters, multi-select, sort queue, URL, empty, range validation, pagination and failure');
}
async function drawer(){
 const dom=new JSDOM(`<html><body><a data-ph-cart-link href="/cart"></a><div data-ph-drawer inert aria-hidden="true"><aside class="ph-drawer-panel" tabindex="-1"><p data-ph-drawer-feedback hidden></p><div data-ph-drawer-items></div><footer data-ph-drawer-foot hidden><strong data-ph-drawer-subtotal></strong><a data-ph-drawer-checkout></a></footer></aside></div></body></html>`,{url:'https://example.test/products/palm',runScripts:'outside-only'});
 const w=dom.window,d=w.document;w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.requestAnimationFrame=f=>setTimeout(f,0);w.zs_currency={symbol:'AED'};w.zsUtils={getCSRFHeader:()=>({'X-ZCSRF-TOKEN':'csrfp=fixture'})};
 let quantity=1,reject=false,calls=[];
 const item=()=>({variant_id:'v1',line_item_id:'l1',name:'Palm',sku:'PALM',quantity,selling_price:680,total_price:680*quantity,stock_available:150,is_stock_managed:true,images:[],url:'/products/palm?variant=v1'});
 w.fetch=async(url,options={})=>{calls.push({url,options});if(options.method==='PUT') {if(reject)return{ok:true,json:async()=>({status_code:'1',error:{message:'Insufficient stock'}})};quantity=Number(JSON.parse(options.body).quantity);} if(options.method==='DELETE')quantity=0;return{ok:true,json:async()=>({status_code:'0',payload:{items:quantity?[item()]:[],sub_total:680*quantity,checkout_url:'/checkout',count:quantity}})};};
 w.eval(read('template/js/pheladelfia.js'));d.dispatchEvent(new w.Event('DOMContentLoaded'));await tick();d.querySelector('[data-ph-cart-link]').click();await tick();
 assert.equal(d.querySelector('[data-ph-drawer-row] [data-zs-quantity]').value,'1');assert.equal(d.querySelector('[data-ph-drawer-checkout]').getAttribute('href'),'/checkout');
 d.querySelector('[data-ph-drawer-plus]').click();await tick();assert.equal(quantity,2);assert.match(d.querySelector('[data-ph-drawer-subtotal]').textContent,/1,360/);
 const put=calls.find(c=>c.options.method==='PUT');assert.equal(put.options.credentials,'same-origin');assert.equal(put.options.headers['X-ZCSRF-TOKEN'],'csrfp=fixture');assert.equal(JSON.parse(put.options.body).line_item_id,'l1');
 reject=true;d.querySelector('[data-ph-drawer-plus]').click();await tick();assert.equal(quantity,2);assert.match(d.querySelector('[data-ph-drawer-feedback]').textContent,/Insufficient/);assert.equal(d.querySelector('[data-ph-drawer-plus]').disabled,false);
 reject=false;d.querySelector('[data-ph-drawer-remove]').click();await tick();assert.equal(quantity,0);assert.equal(d.querySelector('[data-ph-drawer-foot]').hidden,true);assert(calls.some(c=>c.options.method==='DELETE'&&c.url.includes('line_item_id=l1')));assert(!calls.some(c=>c.url.includes('signin')));
 w.close();console.log('PASS guest cart: native endpoint and cookies, CSRF, quantities/totals, rejection recovery and delete; no login redirect');
}
async function languages(){
 for(const lang of ['ar','en']){
  const dom=new JSDOM('<html><body><p id="case">Profile details</p><p id="pair">Palm Trees | النخيل</p><p id="required">First name *</p><div id="dynamic"></div></body></html>',{url:'https://example.test/',runScripts:'outside-only'});
  const w=dom.window,d=w.document;w.localStorage.setItem('ph_lang_v2',lang);w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.requestAnimationFrame=f=>setTimeout(f,0);w.fetch=async()=>({ok:true,json:async()=>({payload:{items:[]}})});
  w.eval(read('lang/ar.js'));w.eval(read('template/js/pheladelfia.js'));d.dispatchEvent(new w.Event('DOMContentLoaded'));await tick();
  assert.equal(d.documentElement.dir,lang==='ar'?'rtl':'ltr');assert.equal(d.querySelector('#pair').textContent,lang==='ar'?'النخيل':'Palm Trees');
  if(lang==='ar'){assert.equal(d.querySelector('#case').textContent,'البيانات الشخصية');assert.equal(d.querySelector('#required').textContent,'الاسم الأول *');const p=d.createElement('p');p.textContent='3 products shown';d.querySelector('#dynamic').appendChild(p);await tick();assert.equal(p.textContent,'عدد المنتجات المعروضة: 3');}
  w.close();
 }
 const manifest=JSON.parse(read('template/template.conf'));assert.equal(new Set(manifest.javascripts).size,manifest.javascripts.length);manifest.javascripts.forEach(f=>assert(fs.existsSync(path.join(root,'template',f))));
 console.log('PASS EN/AR: RTL, case-insensitive checkout labels, required labels, dynamic product counts, bilingual names and unique script manifest');
}
(async()=>{await catalog();await drawer();await languages();})();
