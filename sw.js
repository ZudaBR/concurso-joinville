// Faz a página abrir sem internet. A versão (V) é trocada pelo gera_web.mjs.
const V='32',C='concurso-'+V,ARQ=['./',...['embutido.js','trava.js','entrada.js','pacote.js','carrega.js'].map(a=>a+'?v='+V),'trava.webp','brasao.webp','manifest.webmanifest','icone-192.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(ARQ.map(a=>new Request(a,{cache:'no-cache'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('concurso-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){if(/\.apk$/.test(new URL(r.url).pathname))return;
    const rede=fetch(r),guardada=()=>caches.match('./');
    e.respondWith(Promise.race([rede,new Promise((_,n)=>setTimeout(n,4000))]).then(x=>x.ok?x:Promise.reject()).catch(async()=>await guardada()||rede));return}
  if(/versao\.json|pacote-\d+\.json|\.apk/.test(r.url))return;
  e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
