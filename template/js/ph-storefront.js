/* Presentation behavior only. Product, cart and checkout state stays with Zoho. */
(function () {
  function start() {
    var siteHeader = document.querySelector(".ph-header");
    function syncHeader() {
      if (!siteHeader) return;
      var home = document.body.classList.contains("is-home");
      var stuck = window.scrollY > 12;
      var menuOpen = document.body.classList.contains("ph-nav-open");
      siteHeader.classList.toggle("is-stuck", stuck);
      siteHeader.classList.toggle("is-solid", !home || stuck || menuOpen);
      document.documentElement.style.setProperty(
        "--ph-header-offset",
        siteHeader.offsetHeight + "px",
      );
    }
    if (siteHeader) {
      syncHeader();
      window.addEventListener("scroll", syncHeader, { passive: true });
      window.addEventListener("resize", syncHeader);
      siteHeader.addEventListener("mouseover", syncHeader);
      siteHeader.addEventListener("mouseout", syncHeader);
      siteHeader.addEventListener("focusin", syncHeader);
      siteHeader.addEventListener("focusout", function () {
        window.setTimeout(syncHeader, 0);
      });
      if (window.MutationObserver)
        new MutationObserver(syncHeader).observe(document.body, {
          attributes: true,
          attributeFilter: ["class"],
        });
    }
    var searchToggle = document.querySelector("[data-ph-search-toggle]");
    var header = document.querySelector(".ph-header-top");
    function closeSearch() {
      header?.classList.remove("is-search-open");
      searchToggle?.setAttribute("aria-expanded", "false");
    }
    searchToggle?.addEventListener("click", function () {
      var open = header.classList.toggle("is-search-open");
      searchToggle.setAttribute("aria-expanded", String(open));
      if (open) header.querySelector("input[type=search]")?.focus();
    });
    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        header?.classList.contains("is-search-open")
      ) {
        closeSearch();
        searchToggle.focus();
      }
    });
    document.addEventListener("click", function (event) {
      if (header && !header.contains(event.target)) closeSearch();
    });
    var catalog = document.querySelector(".ph-catalog");
    var panel = document.querySelector("#ph-catalog-filters");
    var toggle = document.querySelector("[data-ph-filter-toggle]");
    var mobile = window.matchMedia("(max-width:980px)");
    function closeFilters(restore) {
      catalog?.classList.remove("is-filter-open");
      document.body.classList.remove("ph-filter-open");
      panel?.removeAttribute("role");
      panel?.removeAttribute("aria-modal");
      toggle?.setAttribute(
        "aria-expanded",
        String(
          !mobile.matches &&
            !catalog?.classList.contains("is-filter-collapsed"),
        ),
      );
      if (restore) toggle?.focus();
    }
    toggle?.addEventListener("click", function () {
      if (!mobile.matches) {
        collapsed = catalog.classList.toggle("is-filter-collapsed");
        toggle.setAttribute("aria-expanded", String(!collapsed));
        return;
      }
      if (catalog.classList.contains("is-filter-open")) {
        closeFilters(true);
        return;
      }
      catalog.classList.add("is-filter-open");
      document.body.classList.add("ph-filter-open");
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.setAttribute(
        "aria-label",
        document.documentElement.lang === "ar" ? "الفلاتر" : "Filters",
      );
      toggle.setAttribute("aria-expanded", "true");
      panel.querySelector("[data-ph-filter-close]")?.focus();
    });
    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-ph-filter-close]")) closeFilters(true);
      if (
        catalog?.classList.contains("is-filter-open") &&
        !panel.contains(event.target) &&
        !toggle.contains(event.target)
      )
        closeFilters(true);
    });
    document.addEventListener("keydown", function (event) {
      if (!catalog?.classList.contains("is-filter-open")) return;
      if (event.key === "Escape") {
        closeFilters(true);
        return;
      }
      if (event.key !== "Tab") return;
      var nodes = Array.from(
        panel.querySelectorAll("a[href],button,input,select,summary"),
      ).filter(function (el) {
        return !el.disabled && el.getClientRects().length;
      });
      var first = nodes[0],
        last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    });
    mobile.addEventListener("change", function () {
      closeFilters(false);
    });
    closeFilters(false);
    // Keep keyboard focus in a mobile facet dialog after Zoho refreshes it.
    document.addEventListener("ph-catalog-updated", function () {
      if (catalog?.classList.contains("has-no-filters")) {
        closeFilters(false);
        return;
      }
      if (
        catalog?.classList.contains("is-filter-open") &&
        document.activeElement === document.body
      )
        panel.querySelector("[data-ph-filter-close]")?.focus();
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* V9.0.8: smooth white copy of the header logo on the transparent home header (anti-aliased, no shadow).
   Runs from this file because inline scripts inside the rendered body do not execute in Zoho. */
(function(){var url=null;function run(){try{var b=document.body;if(!b||!b.classList.contains("is-home"))return;var a=document.querySelector(".ph-header .ph-logo"),o=a&&a.querySelector("img.ph-store-logo:not(.ph-logo-white)");if(!o||a.querySelector("img.ph-logo-white"))return;var put=function(u){var w=o.cloneNode(false);w.className="ph-store-logo ph-logo-white";w.removeAttribute("onerror");w.removeAttribute("data-ph-fallback-src");w.alt="";w.setAttribute("aria-hidden","true");w.src=u;o.insertAdjacentElement("afterend",w);a.classList.add("has-white");};if(url){put(url);return;}var im=new Image();im.onload=function(){try{var W=im.naturalWidth,H=im.naturalHeight,c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");x.drawImage(im,0,0);var id=x.getImageData(0,0,W,H),d=id.data,sm=function(e0,e1,v){var t=Math.min(1,Math.max(0,(v-e0)/(e1-e0)));return t*t*(3-2*t);};for(var i=0;i<d.length;i+=4){var l=(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2])/255,al=d[i+3]/255;d[i]=d[i+1]=d[i+2]=255;d[i+3]=Math.round(255*(1-sm(0.36,0.48,l))*sm(0.62,0.85,al));}x.putImageData(id,0,0);url=c.toDataURL("image/png");run();}catch(e){}};im.src=o.currentSrc||o.src;}catch(e){}}if(document.readyState==="complete")run();else window.addEventListener("load",run);document.addEventListener("DOMContentLoaded",run);setTimeout(run,1500);setTimeout(run,4000);})();

/* V9.2.0: the language button names the other language ("العربية" on English pages, "English" on Arabic pages)
   and switches in one click through the existing language item. */
(function(){var NAMES={en:"English",ar:"\u0627\u0644\u0639\u0631\u0628\u064a\u0629"};function other(){var l=(document.documentElement.getAttribute("lang")||"en").toLowerCase();return l.indexOf("ar")===0?"en":"ar";}function apply(){var o=other(),btns=document.querySelectorAll("[data-ph-lang-toggle]");for(var i=0;i<btns.length;i++){(function(btn){var cur=btn.querySelector("[data-ph-lang-current]");if(cur&&cur.textContent!==NAMES[o]){cur.textContent=NAMES[o];cur.setAttribute("lang",o);}btn.setAttribute("aria-label",o==="ar"?"Switch to Arabic":"التبديل إلى الإنجليزية");btn.removeAttribute("aria-haspopup");if(!btn.__phDirect){btn.__phDirect=true;btn.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();var t=other(),m=btn.parentNode,it=m&&m.querySelector('[data-ph-lang-set="'+t+'"]');if(it){it.click();return;}try{localStorage.setItem("ph_lang_v2",t);}catch(x){}document.cookie="ph_lang_v2="+t+"; path=/; max-age=31536000; SameSite=Lax";location.reload();},true);}if(cur&&!cur.__phObs&&window.MutationObserver){cur.__phObs=true;new MutationObserver(function(){if(cur.textContent!==NAMES[other()])apply();}).observe(cur,{childList:true,characterData:true,subtree:true});}})(btns[i]);}}if(document.readyState!=="loading")apply();document.addEventListener("DOMContentLoaded",apply);window.addEventListener("load",apply);setTimeout(apply,800);setTimeout(apply,2500);})();

/* V9.7.0: certificate preview window — opens the full certificate inside the page. */
(function(){function init(){var links=document.querySelectorAll(".ph-certs .ph-cert-thumb");if(!links.length||document.querySelector(".ph-cert-dialog"))return;var dlg=document.createElement("dialog");if(typeof dlg.showModal!=="function")return;var ar=(document.documentElement.lang||"").indexOf("ar")===0||document.documentElement.dir==="rtl";dlg.className="ph-cert-dialog";dlg.setAttribute("aria-label",ar?"معاينة الشهادة":"Certificate preview");dlg.innerHTML='<button type="button" class="ph-cert-close" aria-label="'+(ar?"إغلاق":"Close")+'">&times;</button><figure><img alt=""><figcaption><span class="ph-cert-cap"></span><a class="ph-cert-open" target="_blank" rel="noopener">'+(ar?"عرض بالحجم الكامل":"Open full size")+'</a></figcaption></figure>';document.body.appendChild(dlg);var img=dlg.querySelector("img"),cap=dlg.querySelector(".ph-cert-cap"),open=dlg.querySelector(".ph-cert-open");dlg.querySelector(".ph-cert-close").addEventListener("click",function(){dlg.close();});dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close();});dlg.addEventListener("close",function(){img.removeAttribute("src");});Array.prototype.forEach.call(links,function(a){a.addEventListener("click",function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();var card=a.closest(".ph-cert-card");var t=card&&card.querySelector("h3"),n=card&&card.querySelector(".ph-cert-name");var label=(t?t.textContent.trim():"")+(n?" — "+n.textContent.trim():"");img.src=a.getAttribute("href");img.alt=label;cap.textContent=label;open.href=a.getAttribute("href");dlg.showModal();});});}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();})();
/* V9.7.5: Featured plants - card body built from the product page (bilingual name, clear-trunk range, sizes, "From" price) and a spotlight layout while only one product is published. */
(function(){"use strict";
function isAr(){return (document.documentElement.lang||"").indexOf("ar")===0||document.documentElement.dir==="rtl";}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function num(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:2});}
function aed(n,ar){return ar?"⁦"+num(n)+" د.إ⁩":"AED "+num(n);}
function m(t,ar){return ar?"⁦"+t+"⁩ م":t+" m";}
function sizesLabel(n,ar){if(!ar)return n+(n===1?" size":" sizes");if(n===1)return "مقاس واحد";if(n===2)return "مقاسان";if(n<=10)return n+" مقاسات";return n+" مقاسًا";}
var L={en:{from:"From",trunk:"Clear trunk",sizes:"Sizes",feat:"Featured specimen",cta:"Choose your size",note:"Priced per specimen · Delivered across the UAE",more:"more",price:"Price"},
ar:{from:"ابتداءً من",trunk:"ارتفاع الجذع",sizes:"المقاسات",feat:"نبتة مختارة",cta:"اختر المقاس",note:"السعر لكل نبتة · التوصيل إلى جميع أنحاء الإمارات",more:"المزيد",price:"السعر"}};
function parseSize(t){var r=t.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*MTR/i);return r?[+r[1],+r[2]]:null;}
async function enhance(card,solo){
  if(card.hasAttribute("data-ph-fx"))return;card.setAttribute("data-ph-fx","");
  var ar=isAr(),t=ar?L.ar:L.en;
  var link=card.querySelector("a.ph-product-link"),body=card.querySelector(".ph-card-body");if(!link||!body)return;
  var h3=body.querySelector(".ph-h3"),pr=body.querySelector("[data-zs-selling-price]");
  var min=pr?parseFloat(pr.getAttribute("data-ph-price-min")||pr.getAttribute("data-zs-selling-price")):NaN;
  var name=h3?h3.textContent.trim():"",sizes=[];
  try{var html=await fetch(link.href,{credentials:"same-origin"}).then(function(r){return r.ok?r.text():"";});
    var d=new DOMParser().parseFromString(html,"text/html");
    var k=d.querySelector(".ph-product-buy .ph-kicker");if(k&&/\|/.test(k.textContent))name=k.textContent.trim();
    var seen={};Array.prototype.forEach.call(d.querySelectorAll(".ph-size-chip"),function(c){var s=c.textContent.trim();if(s&&!seen[s]){seen[s]=1;sizes.push(s);}});
    if(isNaN(min)){var p=d.querySelector("[data-ph-price]");if(p)min=parseFloat(p.getAttribute("data-ph-price-min")||p.getAttribute("data-zs-selling-price"));}
  }catch(e){}
  var parts=name.split("|"),latin=parts[0].trim(),arab=parts.length>1?parts[1].trim():"";
  if(latin&&latin===latin.toUpperCase())latin=latin.charAt(0)+latin.slice(1).toLowerCase();
  var main=ar&&arab?arab:latin,alt=ar?latin:arab;
  var ranges=sizes.map(parseSize).filter(Boolean),lo=null,hi=null;
  ranges.forEach(function(r){lo=lo===null?r[0]:Math.min(lo,r[0]);hi=hi===null?r[1]:Math.max(hi,r[1]);});
  var trunk=lo!==null?m(num(lo)+"–"+num(hi),ar):"";
  var price=isNaN(min)?"":aed(min,ar);
  var h='';
  if(solo)h+='<span class="ph-fx-eyebrow">'+esc(t.feat)+'</span>';
  else if(trunk)h+='<span class="ph-fx-kicker">'+esc(t.trunk)+' · '+esc(trunk)+'</span>';
  h+='<h3 class="ph-h3 ph-fx-name'+(ar?'':' is-latin')+'">'+esc(main)+'</h3>';
  if(alt)h+='<p data-ph-no-translate class="ph-fx-alt'+(ar?' is-latin':'')+'" lang="'+(ar?'en':'ar')+'">'+esc(alt)+'</p>';
  if(solo){
    h+='<dl class="ph-fx-facts">';
    if(trunk)h+='<div><dt>'+esc(t.trunk)+'</dt><dd>'+esc(trunk)+'</dd></div>';
    if(sizes.length)h+='<div><dt>'+esc(t.sizes)+'</dt><dd>'+sizes.length+'</dd></div>';
    if(price)h+='<div><dt>'+esc(t.price)+'</dt><dd><small>'+esc(t.from)+'</small> '+esc(price)+'</dd></div>';
    h+='</dl>';
    if(ranges.length){h+='<div class="ph-fx-chips">';ranges.slice(0,6).forEach(function(r){h+='<span>'+esc(m(num(r[0])+"–"+num(r[1]),ar))+'</span>';});if(ranges.length>6)h+='<span class="is-more">+'+(ranges.length-6)+' '+esc(t.more)+'</span>';h+='</div>';}
    h+='<span class="ph-fx-cta">'+esc(t.cta)+'<i aria-hidden="true">→</i></span><p class="ph-fx-note">'+esc(t.note)+'</p>';
  }else{
    h+='<div class="ph-fx-foot">';
    if(price)h+='<span class="ph-fx-price"><small>'+esc(t.from)+'</small> '+esc(price)+'</span>';
    if(sizes.length)h+='<span class="ph-fx-sizes">'+esc(sizesLabel(sizes.length,ar))+'</span>';
    h+='</div>';
  }
  body.innerHTML=h;body.classList.add("ph-fx");
}
function run(grid){
  if(grid.getAttribute("aria-busy")!=="false"||grid.__phFx)return;grid.__phFx=true;
  var cards=grid.querySelectorAll("[data-ph-product-card]");
  var solo=cards.length===1;grid.classList.toggle("ph-fx-solo",solo);grid.classList.toggle("ph-fx-few",cards.length>1&&cards.length<4);
  Array.prototype.forEach.call(cards,function(c){enhance(c,solo);});
}
function init(){var grid=document.querySelector(".ph-feat [data-ph-best-sellers]");if(!grid)return;run(grid);if(!grid.__phFx)new MutationObserver(function(){run(grid);}).observe(grid,{attributes:true,attributeFilter:["aria-busy"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* V9.7.8 — tidy Zoho checkout money text in English: "AED140.00" -> "AED 140.00", "(1 Items)" -> "(1 item)" */
(function(){
"use strict";
function isAr(){var h=document.documentElement;return h.getAttribute("dir")==="rtl"||/^ar/i.test(h.getAttribute("lang")||"");}
function fix(t){
  var v=t.nodeValue,n=v;
  if(n.indexOf("AED")>-1)n=n.replace(/AED(?=\d)/g,"AED ");
  if(/\(\d+ Items\)/.test(n))n=n.replace(/\((\d+) Items\)/g,function(m,c){return "("+c+(c==="1"?" item)":" items)");});
  if(n!==v)t.nodeValue=n;
}
function walk(root){
  if(isAr()||!root)return;
  if(root.nodeType===3){fix(root);return;}
  if(root.nodeType!==1)return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),t;
  while((t=w.nextNode())){if(t.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(t.parentNode.nodeName))continue;fix(t);}
}
function init(){
  var shell=document.querySelector(".phx-shell");if(!shell)return;
  walk(shell);
  new MutationObserver(function(ms){if(isAr())return;ms.forEach(function(m){if(m.type==="characterData")fix(m.target);else Array.prototype.forEach.call(m.addedNodes,walk);});}).observe(shell,{childList:true,subtree:true,characterData:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
