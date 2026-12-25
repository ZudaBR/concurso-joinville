'use strict';
/* Abre o app com a versão mais nova que houver: a que veio no programa ou a baixada da internet.
   Este arquivo, o embutido.js e o trava.js nunca são trocados pela atualização, então um pacote com defeito não impede de voltar atrás.
   No celular o conteúdo vem embaralhado (window.PACOTE) e só abre com a chave de ativação (trava.js).
   No computador do Matheus não há PACOTE: usa direto os arquivos desta pasta, sem chave e sem procurar atualização.
   O progresso (localStorage) não é tocado aqui. */
(()=>{
const E=window.EMBUTIDO,L=localStorage,LISTA=['dados/questoes.js','app.js','lembretes.js'],LOCAL=!window.PACOTE;
const A=window.ATUALIZA={v:E.v,nome:E.nome,local:LOCAL,estado:'',pronta:null,programa:null,aoMudar:null,abriu(){aberto=true},checa,aplica(){location.reload()}};
let aberto=false,indo=null,ultima=0,CK=null,CODIGO='';
const num=k=>+L.getItem(k)||0, poe=(k,v)=>{try{L.setItem(k,v)}catch(e){}};
const banco=(modo,f)=>new Promise((ok,no)=>{const r=indexedDB.open('atualizacao',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const d=r.result,t=d.transaction('p',modo),q=f(t.objectStore('p'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
const le=()=>banco('readonly',s=>s.get('atual')), guarda=p=>banco('readwrite',s=>s.put(p,'atual')), apaga=()=>banco('readwrite',s=>s.delete('atual'));
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)), utf=s=>new TextEncoder().encode(s);
async function decifra(t){const b=bytes(t);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},CK,b.subarray(12))))}

async function abre(){
  if(LOCAL)return abreLocal();
  ({ck:CK,codigo:CODIGO}=await TRAVA.libera());
  let p=null;try{p=await Promise.race([le(),new Promise(r=>setTimeout(r,3000))])}catch(e){}
  if(p&&(p.v<=E.v||p.nativo>E.nativo||!p.dado)){apaga().catch(()=>{});p=null}
  if(p&&num('atualiza-tentou')>=2)return desiste(p);   // travou duas vezes ao abrir: volta para a que veio no programa
  let arq;
  if(p){poe('atualiza-tentou',num('atualiza-tentou')+1);try{arq=await decifra(p.dado)}catch(e){return desiste(p)}A.v=p.v;A.nome=p.nome}
  else arq=await decifra(window.PACOTE);
  const c=document.createElement('style');c.textContent=arq['estilo.css'];document.head.append(c);
  for(const a of LISTA){const s=document.createElement('script');s.textContent=arq[a];document.body.append(s)}
  if(p){if(!aberto)return desiste(p);L.removeItem('atualiza-tentou')}
  setTimeout(checa,2500);setInterval(checa,6*36e5);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-ultima>36e5)checa()});
}
async function abreLocal(){
  const c=document.createElement('link');c.rel='stylesheet';c.href='estilo.css';document.head.append(c);await new Promise(r=>{c.onload=c.onerror=r});
  for(const a of LISTA)await new Promise(r=>{const s=document.createElement('script');s.src=a;s.onload=s.onerror=r;document.body.append(s)});
}
async function desiste(p){poe('atualiza-ruim',p.v);L.removeItem('atualiza-tentou');try{await apaga()}catch(e){}location.reload()}

function checa(){return indo||(indo=busca().catch(()=>'sem-internet').then(r=>{A.estado=r;indo=null;ultima=Date.now();if(A.aoMudar)A.aoMudar();return r}))}
async function pega(nome){const c=new AbortController(),t=setTimeout(()=>c.abort(),30e3);try{const r=await fetch(E.url+nome,{cache:'no-cache',signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error(r.status);return await r.text()}finally{clearTimeout(t)}}
async function busca(){
  if(!E.url||LOCAL)return'desligada';
  const j=JSON.parse(await pega('versao.json'));
  const k=await crypto.subtle.importKey('spki',bytes(E.chave),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,bytes(j.assinatura),utf(j.dados)))return'recusada';
  const d=JSON.parse(j.dados);
  if(TRAVA.bloqueio((d.bloqueados||[]).includes(CODIGO))){location.reload();return'bloqueado'}
  if(d.nativo>E.nativo){A.programa=d.nome;return'programa'}
  if(d.v<=A.v||d.v===num('atualiza-ruim'))return A.pronta?'pronta':'em-dia';
  if(A.pronta&&A.pronta.v===d.v)return'pronta';
  const t=await pega(d.arquivo),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',utf(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(h!==d.sha256)return'recusada';
  try{await decifra(t)}catch(e){return'recusada'}
  await guarda({v:d.v,nome:d.nome,nativo:d.nativo,dado:t});
  L.removeItem('atualiza-tentou');A.pronta={v:d.v,nome:d.nome};return'pronta';
}
abre();
})();
