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
(function(){var NAMES={en:"English",ar:"\u0627\u0644\u0639\u0631\u0628\u064a\u0629"};function other(){var l=(document.documentElement.getAttribute("lang")||"en").toLowerCase();return l.indexOf("ar")===0?"en":"ar";}function apply(){var o=other(),btns=document.querySelectorAll("[data-ph-lang-toggle]");for(var i=0;i<btns.length;i++){(function(btn){var cur=btn.querySelector("[data-ph-lang-current]");if(cur&&cur.textContent!==NAMES[o]){cur.textContent=NAMES[o];cur.setAttribute("lang",o);}btn.setAttribute("aria-label",o==="ar"?"Switch to Arabic":"Switch to English");btn.removeAttribute("aria-haspopup");if(!btn.__phDirect){btn.__phDirect=true;btn.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();var t=other(),m=btn.parentNode,it=m&&m.querySelector('[data-ph-lang-set="'+t+'"]');if(it){it.click();return;}try{localStorage.setItem("ph_lang_v2",t);}catch(x){}document.cookie="ph_lang_v2="+t+"; path=/; max-age=31536000; SameSite=Lax";location.reload();},true);}if(cur&&!cur.__phObs&&window.MutationObserver){cur.__phObs=true;new MutationObserver(function(){if(cur.textContent!==NAMES[other()])apply();}).observe(cur,{childList:true,characterData:true,subtree:true});}})(btns[i]);}}if(document.readyState!=="loading")apply();document.addEventListener("DOMContentLoaded",apply);window.addEventListener("load",apply);setTimeout(apply,800);setTimeout(apply,2500);})();

/* V9.7.0: certificate preview window — opens the full certificate inside the page. */
(function(){function init(){var links=document.querySelectorAll(".ph-certs .ph-cert-thumb");if(!links.length||document.querySelector(".ph-cert-dialog"))return;var dlg=document.createElement("dialog");if(typeof dlg.showModal!=="function")return;var ar=(document.documentElement.lang||"").indexOf("ar")===0||document.documentElement.dir==="rtl";dlg.className="ph-cert-dialog";dlg.setAttribute("aria-label",ar?"معاينة الشهادة":"Certificate preview");dlg.innerHTML='<button type="button" class="ph-cert-close" aria-label="'+(ar?"إغلاق":"Close")+'">&times;</button><figure><img alt=""><figcaption><span class="ph-cert-cap"></span><a class="ph-cert-open" target="_blank" rel="noopener">'+(ar?"عرض بالحجم الكامل":"Open full size")+'</a></figcaption></figure>';document.body.appendChild(dlg);var img=dlg.querySelector("img"),cap=dlg.querySelector(".ph-cert-cap"),open=dlg.querySelector(".ph-cert-open");dlg.querySelector(".ph-cert-close").addEventListener("click",function(){dlg.close();});dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close();});dlg.addEventListener("close",function(){img.removeAttribute("src");});Array.prototype.forEach.call(links,function(a){a.addEventListener("click",function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();var card=a.closest(".ph-cert-card");var t=card&&card.querySelector("h3"),n=card&&card.querySelector(".ph-cert-name");var label=(t?t.textContent.trim():"")+(n?" — "+n.textContent.trim():"");img.src=a.getAttribute("href");img.alt=label;cap.textContent=label;open.href=a.getAttribute("href");dlg.showModal();});});}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();})();
