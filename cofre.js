// Acesso ao Google Drive (escopo drive.file: só os arquivos criados por este app) e cópia local para uso sem internet.
window.Cofre=(()=>{
const ID='742734115952-3ta5bni9c86njon298ceto48d3vkv5e2.apps.googleusercontent.com',SCOPE='https://www.googleapis.com/auth/drive.file',KEY='ep-st-google';
const MAT='Sumulas e Teses - material do app.json.gz',PRO='Sumulas e Teses - progresso do app.json';
let G={token:'',exp:0,email:''};try{G={...G,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const grava=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch{}};
const db=()=>new Promise((o,n)=>{const q=indexedDB.open('ep-st-material',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>o(q.result);q.onerror=()=>n(q.error)});
const op=async(m,f)=>{const d=await db();try{return await new Promise((o,n)=>{const t=d.transaction('k',m),r=f(t.objectStore('k'));t.oncomplete=()=>o(r&&r.result);t.onerror=()=>n(t.error);t.onabort=()=>n(t.error)})}finally{d.close()}};
const local=()=>op('readonly',s=>s.get('material')),guarda=v=>op('readwrite',s=>s.put(v,'material'));
const valido=()=>!!G.token&&Date.now()<G.exp;
function gis(){return new Promise((o,n)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return o();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=()=>o();s.onerror=()=>n(Error('rede'));document.head.append(s)})}
function entra(){return gis().then(()=>new Promise((o,n)=>{google.accounts.oauth2.initTokenClient({client_id:ID,scope:SCOPE,
 callback:r=>{if(!r||!r.access_token)return n(Error('login'));if(google.accounts.oauth2.hasGrantedAllScopes&&!google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE))return n(Error('permissao'));G.token=r.access_token;G.exp=Date.now()+((r.expires_in||3600)-120)*1000;grava();o()},
 error_callback:e=>n(Error(e&&e.type==='popup_failed_to_open'?'popup':'login'))}).requestAccessToken({prompt:'',login_hint:G.email||undefined})}))}
async function api(u,o={}){let r;try{r=await fetch(u,{...o,headers:{...(o.headers||{}),Authorization:'Bearer '+G.token}})}catch{throw Error('rede')}
 if(r.status===401){G.token='';G.exp=0;grava();throw Error('expirou')}if(!r.ok){const e=Error('http '+r.status);e.status=r.status;throw e}return r}
const D3='https://www.googleapis.com/drive/v3/',U3='https://www.googleapis.com/upload/drive/v3/files';
async function quem(){const j=await(await api(D3+'about?fields=user(emailAddress)')).json();G.email=j.user.emailAddress;grava();return G.email}
async function acha(n){const q=encodeURIComponent("name='"+n+"' and trashed=false");const j=await(await api(D3+'files?q='+q+'&orderBy=modifiedTime desc&pageSize=1&fields=files(id,modifiedTime)')).json();return j.files[0]||null}
const baixa=id=>api(D3+'files/'+id+'?alt=media');
async function envia(n,corpo,tipo,id){if(!id)id=(await(await api(D3+'files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n,mimeType:tipo})})).json()).id;
 return(await api(U3+'/'+id+'?uploadType=media&fields=id,modifiedTime',{method:'PATCH',headers:{'Content-Type':tipo},body:corpo})).json()}
const zip=t=>new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).blob(),unzip=b=>new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text();
function le(t){let j;const m=t.match(/<script id="DATA" type="application\/json">([\s\S]*?)<\/script>/);try{j=JSON.parse(m?m[1]:t)}catch{throw Error('arquivo')}
 if(!j||!Array.isArray(j.itens)||!j.itens.length||!j.assuntos||!j.dod)throw Error('arquivo');for(const k of['blog','bus','nota','livro','ref','av2','qs','edurl'])j[k]??={};for(const k of['atu','semdod','qe'])j[k]??=[];return JSON.stringify(j)}
// material: procura no Drive e devolve {texto,mod,id}; null se ainda não existe
async function material(){const f=await acha(MAT);if(!f)return null;const t=await unzip(await(await baixa(f.id)).blob());const v={texto:le(t),mod:f.modifiedTime,id:f.id};await guarda(v);return v}
async function publica(arq){const texto=le(await arq.text()),f=await acha(MAT),r=await envia(MAT,await zip(texto),'application/gzip',f&&f.id);const v={texto,mod:r.modifiedTime,id:r.id};await guarda(v);return v}
const ERR={rede:'Sem conexão com o Google. Verifique a internet e tente de novo.',login:'O login não foi concluído. Tente de novo.',popup:'O navegador bloqueou a janela do Google. Libere os pop-ups deste site e tente de novo.',permissao:'Faltou marcar a permissão do Google Drive na tela do Google. Entre de novo e marque.',expirou:'O acesso do Google expirou. Toque para entrar de novo.',arquivo:'Este arquivo não é o material. Escolha o “Sumulas e Teses Mais Cobradas - consolidado.html”.'};
const erro=e=>ERR[e.message]||'Algo deu errado com o Google Drive ('+e.message+'). Tente de novo.';
async function sai(){if(G.token&&window.google&&google.accounts)try{google.accounts.oauth2.revoke(G.token)}catch{}await op('readwrite',s=>s.clear());for(const k of Object.keys(localStorage))if(k.startsWith('ep-st-'))localStorage.removeItem(k);location.href=location.pathname}
return{G,MAT,PRO,local,guarda,valido,gis,entra,quem,acha,baixa,envia,material,publica,erro,sai}})();
