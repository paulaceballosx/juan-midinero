(function(){
  if("serviceWorker" in navigator&&window.isSecureContext){
    window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js",{scope:"./"}).catch(()=>{const p=document.getElementById("pwaStatus");if(p)p.textContent+=" La instalación sin conexión no se pudo activar; vuelve a cargar mediante HTTPS."}));
  }
  // The actual service worker never caches financial data. All records stay in IndexedDB.
})();
