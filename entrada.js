'use strict';
/* Só na página do GitHub: tela inicial para escolher entre o aplicativo de Android e o navegador. O APK e a página do Matheus não usam este arquivo.
   Aparece toda vez que se entra pelo link, mesmo com a chave já liberada. Não aparece pelo ícone instalado, ao recarregar a mesma aba nem no iPhone já liberado.
   iPhone: o ícone da Tela de Início guarda os dados separado do Safari, então a ativação tem de ser feita pelo ícone. */
(()=>{
const ua=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),AND=/Android/.test(ua);
const ICONE=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
window.WEB_IOS=IOS;
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const antes=TRAVA.libera;
TRAVA.libera=async()=>{
  const tem=!!localStorage.getItem('concurso-chave');let ja=false;try{ja=!!sessionStorage.getItem('concurso-entrou')}catch(e){}
  if(!ICONE&&!ja&&!(IOS&&tem))await orienta(tem);
  new MutationObserver((_,o)=>{const b=document.querySelector('#tenv');if(b){b.textContent='Copiar código';o.disconnect();
    if(!ICONE&&!(IOS&&tem)){const v=voltar('‹ Voltar');v.style.cssText='width:auto;min-height:44px;margin:-20px 0 4px -12px;padding:0 12px;border:0;background:none;color:#9aa5b3;cursor:pointer';document.querySelector('#trava').prepend(v)}}}).observe(document.body,{childList:true});
  const r=await antes();
  try{navigator.storage.persist().catch(()=>{})}catch(e){}
  return r;
};
function voltar(t){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{try{sessionStorage.removeItem('concurso-entrou')}catch(x){}history.replaceState(null,'',location.pathname);location.reload()};return b}
function orienta(tem){return new Promise(ok=>{
  const e=document.createElement('style'),d=document.createElement('section');d.id='entrada';
  e.textContent=`body{margin:0;background:radial-gradient(120% 60% at 50% 0,#1a2540 0,transparent 70%) #12161c;color:#e4e7eb;font:16px/1.5 "Segoe UI",Roboto,system-ui,sans-serif;min-height:100vh}
  #entrada{max-width:420px;margin:0 auto;padding:calc(36px + env(safe-area-inset-top)) 20px calc(28px + env(safe-area-inset-bottom));text-align:center;box-sizing:border-box}#entrada *{box-sizing:border-box}
  #entrada .l{display:flex;justify-content:center;align-items:center;gap:22px}#entrada .l img{height:128px;width:auto}#entrada h1{font-size:24px;line-height:1.25;margin:16px 0 6px}#entrada p{margin:0;color:#9aa5b3}
  #entrada ol{list-style:none;counter-reset:n;margin:22px 0;padding:0;border:1px solid #2b333e;border-radius:12px;background:#1b2129;text-align:left}#entrada li{counter-increment:n;display:flex;gap:12px;padding:14px 16px}#entrada li+li{border-top:1px solid #2b333e}#entrada li::before{content:counter(n);color:#e8b65a;font-weight:700}
  #entrada .c{margin:22px 0 0;padding:16px;border:1px solid #2b333e;border-radius:12px;background:#1b2129}#entrada .c+.c{margin-top:12px}#entrada .c b{display:block;font-size:18px;color:#e4e7eb}
  #entrada .s{max-width:420px;margin:28px auto 0;color:#9aa5b3;font-size:13px}#entrada .s b{color:#e4e7eb}#entrada .s p{margin-top:8px}
  #entrada .b{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:12px;border-radius:10px;border:1px solid #2b333e;background:#12161c;color:inherit;font:inherit;font-weight:600;text-decoration:none}#entrada .f{background:#e8b65a;border-color:#e8b65a;color:#1c1608}#entrada button.b{cursor:pointer}#entrada :focus-visible{outline:2px solid #e8b65a;outline-offset:2px}
  @media(min-width:720px){#entrada.pc{max-width:760px;padding-top:max(36px,12vh)}#entrada.pc .o{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:28px}#entrada.pc .c{display:flex;flex-direction:column;margin:0;padding:22px}#entrada.pc .b{margin-top:auto}#entrada.pc .c p{margin-bottom:18px}}`;
  d.innerHTML='<div class="l"><img src="trava.webp" alt="Guarda Municipal de Joinville"><img src="brasao.webp" alt="Brasão de Joinville"></div><h1>Concurso Joinville 2027</h1>'+(IOS?`<p>No iPhone, instale primeiro o ícone. É por ele que você vai estudar.</p>
  <ol><li><span>Toque em <b>Compartilhar</b>, o quadrado com a seta para cima. Se não aparecer, procure no botão de três pontos.</span></li><li><span>Escolha <b>Adicionar à Tela de Início</b> e confirme.</span></li><li><span>Feche esta página e abra pelo ícone novo. Lá aparece o código para enviar ao Matheus.</span></li></ol>
  <button class="b" id="aqui">Não consegui, usar por aqui</button><p style="margin-top:10px;font-size:14px">Por aqui, o iPhone pode apagar seu acesso e seu progresso se você passar alguns dias sem abrir.</p>`
  :`<p>Escolha como quer estudar.</p><div class="o">
  <div class="c"><b>Aplicativo para Android</b><p>${AND?'Tem os lembretes de estudo. Baixe, abra o arquivo e, se o celular pedir, permita a instalação.':'Tem os lembretes de estudo. O arquivo só abre em celular Android: o mais fácil é abrir este link no celular e baixar por lá.'}</p><a class="b${AND?' f':''}" href="Concurso-Joinville.apk" download>Baixar aplicativo</a></div>
  <div class="c"><b>Navegador</b><p>Não instala nada e funciona no celular e no computador, mas não tem lembretes.</p><button class="b${AND?'':' f'}" id="aqui">${tem?'Continuar no navegador':'Usar no navegador'}</button></div></div>`)+`<div class="s"><b>Versão ${window.EMBUTIDO.nome}</b><br>Desenvolvido por<br>Matheus Neutzling<p>Uso particular, com distribuição restrita. Não é um aplicativo oficial da Prefeitura nem da Guarda Municipal de Joinville.</p></div>`;
  if(!IOS)d.className='pc';
  document.head.append(e);document.body.append(d);d.querySelector('#aqui').onclick=()=>{try{sessionStorage.setItem('concurso-entrou','1')}catch(x){}d.remove();e.remove();scrollTo(0,0);ok()};
})}
})();
