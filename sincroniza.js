// Leva lidas, notas e comentários colados de um aparelho para outro, pelo Drive.
(()=>{const C=Cofre,q=i=>document.getElementById(i),B='ep-st-base';let base=LS.get(B,{l:{},n:{},d:{}}),id=null,indo=false,mat=null;
const diz=t=>q('c-s').textContent=t;
const dif=()=>Object.fromEntries(Object.entries(dod).filter(([k,v])=>v!==(D.dod||{})[k]));
const agora=()=>JSON.parse(JSON.stringify({l:Object.fromEntries(Object.entries(read).filter(([,v])=>v)),n:Object.fromEntries(Object.entries(notes).filter(([,v])=>v)),d:dif()}));
const ig=(a,b)=>{const o=x=>JSON.stringify(Object.keys(x).sort().map(k=>[k,x[k]]));return['l','n','d'].every(p=>o(a[p]||{})===o(b[p]||{}))};
// junta: vale o que mudou aqui desde a última sincronização; no resto, vale o que está no Drive
const junta=(b,a,r)=>Object.fromEntries(['l','n','d'].map(p=>{const o={};for(const k of new Set([...Object.keys(a[p]||{}),...Object.keys(r[p]||{})])){const A=(a[p]||{})[k],Bv=(b[p]||{})[k],R=(r[p]||{})[k],v=A!==Bv?A:R;if(v)o[k]=v}return[p,o]}));
const troca=(o,n)=>{for(const k of Object.keys(o))if(!(k in n))delete o[k];Object.assign(o,n)};
function pinta(){const ok=C.valido();q('c-m').textContent=C.G.email||'';q('c-y').textContent=ok?'Sincronizar':'Entrar com Google';q('c-y').className=ok?'':'p';if(!indo&&!ok)diz(ig(agora(),base)?'Material salvo neste aparelho.':'Há mudanças só neste aparelho.')}
async function sinc(){if(indo||!C.valido())return pinta();indo=true;diz('Sincronizando…');try{
  if(!id){const f=await C.acha(C.PRO);id=f&&f.id}
  let r={l:{},n:{},d:{}};if(id)try{r={...r,...await(await C.baixa(id)).json()}}catch(e){if(e.status!==404)throw e;id=null}
  const a=agora(),j=junta(base,a,r);if(!id||!ig(j,r))id=(await C.envia(C.PRO,JSON.stringify(j),'application/json',id)).id;
  const d2=agora(),fim=junta(a,d2,j);
  if(!ig(fim,d2)){troca(read,fim.l);troca(notes,fim.n);for(const k of Object.keys(dif()))if(!(k in fim.d)){if((D.dod||{})[k])dod[k]=D.dod[k];else delete dod[k]}Object.assign(dod,fim.d);LS.set('ep-st-lidas',read);LS.set('ep-st-notas',notes);if(Object.keys(fim.d).length)salvaD();
    if(!/TEXTAREA|INPUT/.test((document.activeElement||{}).tagName||'')&&!fila){const y=scrollY;render();scrollTo(0,y)}}
  base=j;LS.set(B,base);
  const f=await C.acha(C.MAT),lc=await C.local();if(f&&lc&&f.modifiedTime!==lc.mod&&mat!==f.modifiedTime){mat=f.modifiedTime;await C.material();diz('Há material novo.');q('c-y').textContent='Abrir o novo';indo=false;q('c-y').dataset.n=1;return}
  diz('Sincronizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.')
 }catch(e){diz(C.erro(e))}indo=false;const t=q('c-s').textContent;pinta();diz(t)}
q('c-y').onclick=async e=>{if(e.target.dataset.n)return location.reload();if(!C.valido()){try{await C.entra();await C.quem()}catch(x){return diz(C.erro(x))}}sinc()};
q('c-a').onclick=()=>C.valido()?q('c-f').click():diz('Entre com o Google antes de trocar o material.');
q('c-f').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;diz('Enviando ao seu Drive…');try{await C.publica(f);location.reload()}catch(x){diz(C.erro(x))}};
q('c-x').onclick=()=>{const p=!ig(agora(),base);if(confirm(p?'Há marcações ou notas que ainda não foram para o Drive e serão perdidas. Sair mesmo assim?':'Sair e apagar o material deste aparelho? O que está no seu Drive continua lá.'))C.sai()};
let ult=JSON.stringify(agora());setInterval(()=>{const a=JSON.stringify(agora());if(a!==ult){ult=a;C.valido()?sinc():pinta()}},4000);
addEventListener('online',sinc);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sinc()});
C.gis().catch(()=>{});pinta();sinc()})();
