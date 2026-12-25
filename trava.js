'use strict';
/* Trava por chave de ativação, sem servidor.
   Código do aparelho: 7 letras ou números tirados do identificador do Android, mais 1 de conferência.
   Chave: a chave que abre o conteúdo, fechada para esse código, mais a assinatura do Matheus. Outro aparelho não abre.
   Este arquivo também é usado pela página que gera as chaves (nativo/gera_gerador.mjs). */
const TRAVA=(()=>{
const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ',B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',TAM=96,GUARDADA='concurso-chave',BLOQ='concurso-bloqueado';
const utf=s=>new TextEncoder().encode(s),S=crypto.subtle,CURVA={name:'ECDSA',namedCurve:'P-256'},ASS={name:'ECDSA',hash:'SHA-256'};
const conf=c=>AB[[...c].reduce((s,x,i)=>s+AB.indexOf(x)*(2*i+1),0)%32];
const mostra=c=>c.slice(0,4)+'-'+c.slice(4);
function leCodigo(t){const c=String(t).toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');return c.length===8&&[...c].every(x=>AB.includes(x))&&conf(c.slice(0,7))===c[7]?c:null}
async function codigoDe(id){const h=new Uint8Array(await S.digest('SHA-256',utf('concurso-joinville|aparelho|'+id)));const c=[...h.slice(0,7)].map(x=>AB[x&31]).join('');return c+conf(c)}
function para58(b){let n=0n,s='';for(const x of b)n=n*256n+BigInt(x);while(n){s=B58[Number(n%58n)]+s;n/=58n}return s}
function de58(t){let n=0n;for(const x of t){const i=B58.indexOf(x);if(i<0)return null;n=n*58n+BigInt(i)}const b=new Uint8Array(TAM);for(let i=TAM-1;i>=0;i--){b[i]=Number(n&255n);n>>=8n}return n?null:b}
const fecho=async(c,uso)=>S.importKey('raw',(await S.digest('SHA-256',utf('concurso-joinville|chave|'+c))).slice(0,16),'AES-GCM',false,uso);
const IV=new Uint8Array(12); // cada código tem o seu fecho e fecha sempre o mesmo conteúdo
const junta=(a,b)=>{const r=new Uint8Array(a.length+b.length);r.set(a);r.set(b,a.length);return r};
async function cria(c,conteudo,assina){const f=new Uint8Array(await S.encrypt({name:'AES-GCM',iv:IV},await fecho(c,['encrypt']),conteudo));return para58(junta(f,new Uint8Array(await S.sign(ASS,assina,junta(f,utf(c))))))}
async function abreChave(t,c){
  const b=de58(String(t).replace(/\s/g,''));if(!b)return null;const f=b.slice(0,32);
  try{
    const k=await S.importKey('spki',Uint8Array.from(atob(EMBUTIDO.ativa),x=>x.charCodeAt(0)),CURVA,false,['verify']);
    if(!await S.verify(ASS,k,b.slice(32),junta(f,utf(c))))return null;
    return await S.importKey('raw',await S.decrypt({name:'AES-GCM',iv:IV},await fecho(c,['decrypt']),f),'AES-GCM',false,['decrypt']);
  }catch(e){return null}
}
async function aparelho(){
  if(window.Capacitor&&Capacitor.isNativePlatform())return codigoDe((await Capacitor.registerPlugin('Aparelho').id()).id);
  let i=localStorage.getItem('concurso-aparelho');if(!i){i=crypto.randomUUID();localStorage.setItem('concurso-aparelho',i)}return codigoDe(i); // só em teste no navegador
}
async function libera(){
  const codigo=await aparelho(),g=localStorage.getItem(GUARDADA),ck=g&&!localStorage.getItem(BLOQ)&&await abreChave(g,codigo);
  return{codigo,ck:ck||await pede(codigo)};
}
/* Diz se acabou de ser bloqueado. A lista vem assinada junto com a versão. */
function bloqueio(sim){const era=!!localStorage.getItem(BLOQ);if(sim)localStorage.setItem(BLOQ,'1');else localStorage.removeItem(BLOQ);return sim&&!era}
function pede(codigo){return new Promise(ok=>{
  const e=document.createElement('style'),d=document.createElement('section');
  e.textContent=`body{margin:0;background:radial-gradient(120% 60% at 50% 0,#1a2540 0,transparent 70%) #12161c;color:#e4e7eb;font:16px/1.5 "Segoe UI",Roboto,system-ui,sans-serif;min-height:100vh}
  #trava{max-width:420px;margin:0 auto;padding:calc(36px + env(safe-area-inset-top)) 20px calc(28px + env(safe-area-inset-bottom));text-align:center;box-sizing:border-box}#trava *{box-sizing:border-box}
  #trava img{width:112px;height:134px;object-fit:contain}#trava h1{font-size:24px;line-height:1.25;margin:16px 0 6px}#trava p{margin:0;color:#9aa5b3}
  #trava .c{margin:22px 0;padding:16px;border:1px solid #2b333e;border-radius:12px;background:#1b2129}#trava .c b{display:block;font-size:30px;letter-spacing:.06em;margin:2px 0 12px;color:#e8b65a}
  #trava label{display:block;margin-bottom:8px}#trava textarea{display:block;width:100%;height:104px;padding:12px;border-radius:10px;border:1px solid #2b333e;background:#1b2129;color:inherit;font:15px/1.4 monospace;resize:none;word-break:break-all}
  #trava button{display:block;width:100%;min-height:50px;margin-top:10px;border-radius:10px;border:1px solid #2b333e;background:#12161c;color:inherit;font:inherit;font-weight:600}#trava button.f{background:#e8b65a;border-color:#e8b65a;color:#1c1608}
  #trava button:disabled{opacity:.5}#trava :focus-visible{outline:2px solid #e8b65a;outline-offset:2px}#trava #tmsg{min-height:24px;margin-top:12px;color:#eba6a2}#trava small{display:block;margin-top:20px;color:#9aa5b3;font-size:13px}`;
  d.id='trava';d.innerHTML=`<img src="trava.webp" alt=""><h1>Aplicativo bloqueado</h1><p>Envie o código abaixo para o Matheus. Ele manda a chave que libera este aparelho.</p>
  <div class="c"><span>Código deste aparelho</span><b id="tcod">${mostra(codigo)}</b><button id="tenv">Enviar código</button></div>
  <label for="tch">Chave de ativação</label><textarea id="tch" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cole aqui a chave"></textarea><button class="f" id="tok">Liberar</button><p id="tmsg" role="alert"></p>
  <small>Uso particular, com distribuição gratuita e restrita. Não é um aplicativo oficial da Prefeitura nem da Guarda Municipal de Joinville.</small>`;
  document.head.append(e);document.body.append(d);const q=i=>d.querySelector(i),diz=t=>q('#tmsg').textContent=t;
  if(localStorage.getItem(BLOQ))diz('O acesso deste aparelho foi bloqueado. Fale com o Matheus.');
  q('#tenv').onclick=async()=>{const t='Meu código do Concurso Joinville 2027: '+mostra(codigo);
    try{if(window.Capacitor&&Capacitor.isNativePlatform())await Capacitor.registerPlugin('Share').share({text:t});else{await navigator.clipboard.writeText(t);q('#tenv').textContent='Código copiado'}}catch(x){if(!/cancel/i.test(x.message||''))diz('Não foi possível enviar. Anote o código e mande para o Matheus.')}};
  q('#tok').onclick=async()=>{const t=q('#tch').value.replace(/\s/g,'');if(!t)return diz('Cole a chave que o Matheus mandou.');q('#tok').disabled=true;diz('');
    if(localStorage.getItem(BLOQ)){await desbloqueou();}
    const ck=!localStorage.getItem(BLOQ)&&await abreChave(t,codigo);q('#tok').disabled=false;
    if(!ck)return diz(localStorage.getItem(BLOQ)?'O acesso deste aparelho continua bloqueado. Fale com o Matheus.':'Esta chave não serve para este aparelho. Confira se copiou a chave inteira.');
    localStorage.setItem(GUARDADA,t);d.remove();e.remove();ok(ck)};
  async function desbloqueou(){try{const j=JSON.parse(await(await fetch(EMBUTIDO.url+'versao.json',{cache:'no-cache',credentials:'omit'})).text()),b=x=>Uint8Array.from(atob(x),y=>y.charCodeAt(0));
    const k=await S.importKey('spki',b(EMBUTIDO.chave),CURVA,false,['verify']);if(await S.verify(ASS,k,b(j.assinatura),utf(j.dados)))bloqueio((JSON.parse(j.dados).bloqueados||[]).includes(codigo))}catch(x){}}
})}
return{libera,bloqueio,cria,leCodigo,mostra};
})();
