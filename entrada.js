'use strict';
/* Só na página do GitHub: antes de pedir a chave, orienta conforme o aparelho. O APK e a página do Matheus não usam este arquivo.
   iPhone: o ícone da Tela de Início guarda os dados separado do Safari, então a ativação tem de ser feita pelo ícone. */
(()=>{
const ua=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),AND=/Android/.test(ua);
const ICONE=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
window.WEB_IOS=IOS;
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const antes=TRAVA.libera;
TRAVA.libera=async()=>{
  if(!localStorage.getItem('concurso-chave')&&!ICONE&&(IOS||AND))await orienta();
  new MutationObserver((_,o)=>{const b=document.querySelector('#tenv');if(b){b.textContent='Copiar código';o.disconnect()}}).observe(document.body,{childList:true});
  const r=await antes();
  try{navigator.storage.persist().catch(()=>{})}catch(e){}
  return r;
};
function orienta(){return new Promise(ok=>{
  const e=document.createElement('style'),d=document.createElement('section');d.id='entrada';
  e.textContent=`body{margin:0;background:radial-gradient(120% 60% at 50% 0,#1a2540 0,transparent 70%) #12161c;color:#e4e7eb;font:16px/1.5 "Segoe UI",Roboto,system-ui,sans-serif;min-height:100vh}
  #entrada{max-width:420px;margin:0 auto;padding:calc(36px + env(safe-area-inset-top)) 20px calc(28px + env(safe-area-inset-bottom));text-align:center;box-sizing:border-box}#entrada *{box-sizing:border-box}
  #entrada img{width:112px;height:134px;object-fit:contain}#entrada h1{font-size:24px;line-height:1.25;margin:16px 0 6px}#entrada p{margin:0;color:#9aa5b3}
  #entrada ol{list-style:none;counter-reset:n;margin:22px 0;padding:0;border:1px solid #2b333e;border-radius:12px;background:#1b2129;text-align:left}#entrada li{counter-increment:n;display:flex;gap:12px;padding:14px 16px}#entrada li+li{border-top:1px solid #2b333e}#entrada li::before{content:counter(n);color:#e8b65a;font-weight:700}
  #entrada .c{margin:22px 0 0;padding:16px;border:1px solid #2b333e;border-radius:12px;background:#1b2129}#entrada .c+.c{margin-top:12px}#entrada .c b{display:block;font-size:18px;color:#e4e7eb}
  #entrada .b{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:12px;border-radius:10px;border:1px solid #2b333e;background:#12161c;color:inherit;font:inherit;font-weight:600;text-decoration:none}#entrada .f{background:#e8b65a;border-color:#e8b65a;color:#1c1608}#entrada :focus-visible{outline:2px solid #e8b65a;outline-offset:2px}`;
  d.innerHTML='<img src="trava.webp" alt=""><h1>Concurso Joinville 2027</h1>'+(IOS?`<p>No iPhone, instale primeiro o ícone. É por ele que você vai estudar.</p>
  <ol><li><span>Toque em <b>Compartilhar</b>, o quadrado com a seta para cima. Se não aparecer, procure no botão de três pontos.</span></li><li><span>Escolha <b>Adicionar à Tela de Início</b> e confirme.</span></li><li><span>Feche esta página e abra pelo ícone novo. Lá aparece o código para enviar ao Matheus.</span></li></ol>
  <button class="b" id="aqui">Não consegui, usar por aqui</button><p style="margin-top:10px;font-size:14px">Por aqui, o iPhone pode apagar seu acesso e seu progresso se você passar alguns dias sem abrir.</p>`
  :`<p>Escolha como quer usar neste celular.</p>
  <div class="c"><b>Aplicativo</b><p>Tem os lembretes de estudo. Baixe, abra o arquivo e, se o celular pedir, permita a instalação.</p><a class="b f" href="Concurso-Joinville.apk" download>Baixar aplicativo</a></div>
  <div class="c"><b>Navegador</b><p>Não instala nada, mas não tem lembretes.</p><button class="b" id="aqui">Usar no navegador</button></div>`);
  document.head.append(e);document.body.append(d);d.querySelector('#aqui').onclick=()=>{d.remove();e.remove();scrollTo(0,0);ok()};
})}
})();
