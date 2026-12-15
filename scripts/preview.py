#!/usr/bin/env python3
"""Layout preview for legacy FACE (not a Zoho checkout emulator).
Requires Jinja2; reads public product snapshots, never cookies or customer data.
Usage: PYTHONPATH=/tmp/ph-preview-libs python3 scripts/preview.py --fixtures /tmp
"""
import argparse, json, re, sys
from pathlib import Path
from types import SimpleNamespace
from jinja2 import Environment, BaseLoader, ChainableUndefined
ROOT=Path(__file__).resolve().parents[1]
class FaceLoader(BaseLoader):
    def get_source(self, env, name):
        p=ROOT/'template'/(name if name.endswith('.face') else name+'.face')
        text=p.read_text()
        text=re.sub(r'{% comment %}.*?{% endcomment %}','',text,flags=re.S)
        text=text.replace('{% assign ','{% set ').replace('{% forelse %}','{% else %}')
        def expression(m):
            s=m[0].replace('&&',' and ').replace('||',' or ')
            s=re.sub(r'(?<![=!])!(?!=)', 'not ',s)
            s=s.replace('forloop.','loop.').replace('| size','| length').replace('| json','| tojson')
            s=re.sub(r'(\w+(?:\.\w+)*)\s+contains\s+([^%]+?)(?=\s+(?:and|or)\s+|\s*%})',r'\2 in \1',s)
            return s
        text=re.sub(r'{[%{].*?[%}]}',expression,text,flags=re.S)
        return text,str(p),lambda:False
class Data(SimpleNamespace):
    def __getitem__(self,key): return getattr(self,key)
def data(v):
    if isinstance(v,dict):return Data(**{k:data(x) for k,x in v.items()})
    if isinstance(v,list):return [data(x) for x in v]
    return v

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--fixtures',type=Path,default=ROOT/'.preview-data');ap.add_argument('--download',action='store_true');args=ap.parse_args()
    if args.download:
        import urllib.request
        args.fixtures.mkdir(parents=True,exist_ok=True)
        host='https://testpheladelfia.zohoecommerce.com'
        category_html=urllib.request.urlopen(host+'/categories/palm_trees/1149036000001419436',timeout=30).read().decode()
        category_json=re.search(r'window.zs_category\s*=\s*(\{.*?\});',category_html)[1]
        (args.fixtures/'ph-category.json').write_text(category_json)
        route=json.loads(category_json)['products'][0]['url']
        (args.fixtures/'ph-product.html').write_bytes(urllib.request.urlopen(host+route,timeout=30).read())
        endpoint='/api/product-list?type=categories&id=1149036000001419436&send_ticket=true&is_filters=true&send_facet=true'
        (args.fixtures/'ph-filters.json').write_bytes(urllib.request.urlopen(host+endpoint,timeout=30).read())
    category=json.loads((args.fixtures/'ph-category.json').read_text())
    raw=(args.fixtures/'ph-product.html').read_text()
    m=re.search(r'window.zs_product\s*=\s*(\{.*?\});',raw)
    product=json.loads(m[1]) if m else category['products'][0]
    def absolute_images(value):
        if isinstance(value,dict):
            for k,v in value.items():
                if k=='url' and isinstance(v,str) and v.startswith(('/product-images/','/category-images/')):value[k]='https://testpheladelfia.zohoecommerce.com'+v
                else:absolute_images(v)
        elif isinstance(value,list):
            for v in value:absolute_images(v)
    absolute_images(product);absolute_images(category)
    source=ROOT/'template';out=ROOT/'.preview';out.mkdir(exist_ok=True)
    env=Environment(loader=FaceLoader(),undefined=ChainableUndefined,autoescape=False)
    env.filters['currency']=lambda v,c:f'AED {float(v):,.2f}'
    base={k:v for k,v in re.findall(r'{% assign (\w+) = "(.*?)" %}',(source/'_site-data.face').read_text())}
    base['ph_img']='https://testpheladelfia.zohoecommerce.com/images'
    base.update(category=category,product=product,currency={'symbol':'AED','code':'AED'},pagination={'has_more_page':False,'current_page':1},filters={'filter_set':[]},i18n=Data(get=lambda key,*a:key),cart={'items':[]},page={})
    facet_file=args.fixtures/'ph-filters.json'
    if facet_file.exists():
        html=json.loads(facet_file.read_text()).get('payload',{}).get('filters_content','')
        rows=re.findall(r'data-ph-filter="category" data-ph-id="([^"]+)"><span>(.*?)</span><em>(\d+)</em>',html)
        base['filters']={'filter_set':[{'name':'Category','type':1,'has_filter_options':True,'show_product_count':True,'children_category_filter':[{'id':i,'name':n,'count':int(c)} for i,n,c in rows]}]}
    currency=Data(symbol='AED',code='AED')
    css=''.join(f'<link rel="stylesheet" href="/template/{f}">' for f in json.loads((source/'template.conf').read_text())['stylesheets'])
    scripts='<script>window.zs_product='+json.dumps(product)+';window.zs_category='+json.dumps(category)+';window.zs_currency={symbol:"AED",code:"AED"};</script>'
    scripts+=''.join(f'<script src="/template/{f}"></script>' for f in json.loads((source/'template.conf').read_text())['javascripts'])
    # Explicit preview-only restrictions: no cart replica or order submission.
    gate='''<script>window.fetch=function(){return Promise.reject(new Error('Zoho runtime is unavailable in the local layout preview'));};</script>'''
    bootstrap='''<script>var qaLang=new URLSearchParams(location.search).get('lang');if(qaLang)localStorage.setItem('ph_lang_v2',qaLang);</script>'''
    banner='''<div style="background:#153d2f;color:white;padding:10px 20px;font:14px system-ui;position:relative;z-index:2000">Local layout preview · معاينة التصميم فقط · Zoho cart/checkout requires store preview<br><a style="color:white" href="/">Home</a> · <a style="color:white" href="/category">Catalog</a> · <a style="color:white" href="/product">Product</a> · <a style="color:white" href="/checkout">Checkout layout</a> · <a style="color:white" href="?lang=ar">العربية</a> · <a style="color:white" href="?lang=en">English</a></div>'''
    for route,template in [('index','page'),('category','store-category'),('product','store-product'),('collection','store-collection'),('search','store-product-search'),('checkout','store-checkout'),('checkout-long','store-checkout')]:
        ctx=dict(base)
        page={'is_home_page':route=='index','url':'/' if route=='index' else '/'+route,'title':'Pheladelfia','is_portal_enabled':False,'is_sorting_enabled':True,'stylesheets':css,'scripts':scripts,'logo':{'url':'https://testpheladelfia.zohoecommerce.com/images/logo-mark.png'}}
        fixture=(ROOT/'scripts/fixtures/checkout-layout.html').read_text()
        if route=='checkout-long':
            line=re.search(r'<li class="theme-cart-details-summary-list-item".*?</li>',fixture)[0]
            fixture=fixture.replace(line,line*18,1)
        ctx['checkout']={'form':fixture}
        if route.startswith('checkout'):page['stylesheets']+='<link rel="stylesheet" href="/template/stylesheets/ph-workspace.css">'
        ctx.update(page=page,collection=category,search={'query':'Washingtonia','products':category['products'],'sort_by_options':category['sort_by_options']})
        result=env.get_template(template).render(**{k:data(v) for k,v in ctx.items()})
        if '<html' not in result: result=env.get_template('_theme').render(**{k:data(v) for k,v in ctx.items()}).replace('<main id="ph-main" class="ph-main"></main>', '<main id="ph-main" class="ph-main">'+result+'</main>')
        result=result.replace('<head>','<head>'+bootstrap+gate).replace('<body class="ph-body','<body class="ph-body')
        result=re.sub(r'(<body[^>]*>)',r'\1'+banner,result,count=1)
        # Positioning context remains faithful despite the explicit preview banner.
        result=result.replace('</head>','<style>@media(min-width:981px){.is-home>.ph-header{top:64px}}</style></head>')
        (out/(route+'.html')).write_text(result)
    (out/'devices.html').write_text((ROOT/'scripts/fixtures/devices.html').read_text())
    print(f'Rendered layout previews in {out}')
if __name__=='__main__':main()
