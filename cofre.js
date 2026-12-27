// Acesso ao Google Drive e cópia local para uso sem internet.
// drive.file: grava só os arquivos criados por este app. drive.readonly: lê o consolidado mais novo do Drive, para o material se atualizar sozinho; só é usado em novo().
window.Cofre=(()=>{
const ID='742734115952-3ta5bni9c86njon298ceto48d3vkv5e2.apps.googleusercontent.com',SCOPE='https://www.googleapis.com/auth/drive.file',LER='https://www.googleapis.com/auth/drive.readonly',KEY='ep-st-google';
// MAT tem nome novo de propósito: o programa antigo não sabe ler os blocos e regravaria o material pela metade.
const MAT='Sumulas e Teses - material do app v2.json.gz',PRO='Sumulas e Teses - progresso do app.json',CONS='Sumulas e Teses Mais Cobradas - consolidado.html';
let G={token:'',exp:0,email:''};try{G={...G,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const grava=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch{}};
const db=()=>new Promise((o,n)=>{const q=indexedDB.open('ep-st-material',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>o(q.result);q.onerror=()=>n(q.error)});
const op=async(m,f)=>{const d=await db();try{return await new Promise((o,n)=>{const t=d.transaction('k',m),r=f(t.objectStore('k'));t.oncomplete=()=>o(r&&r.result);t.onerror=()=>n(t.error);t.onabort=()=>n(t.error)})}finally{d.close()}};
const local=()=>op('readonly',s=>s.get('material')),guarda=v=>op('readwrite',s=>s.put(v,'material'));
const valido=()=>!!G.token&&Date.now()<G.exp;
function gis(){return new Promise((o,n)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return o();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=()=>o();s.onerror=()=>n(Error('rede'));document.head.append(s)})}
// pede também a leitura do Drive; se ele não autorizar, ou se a tela falhar 2 vezes, o app segue como antes, só com drive.file
function entra(){const amplo=!G.nao&&(G.falhas||0)<2,falha=(n,m)=>{if(amplo){G.falhas=(G.falhas||0)+1;grava()}n(Error(m))};
 return gis().then(()=>new Promise((o,n)=>{google.accounts.oauth2.initTokenClient({client_id:ID,scope:amplo?SCOPE+' '+LER:SCOPE,
 callback:r=>{if(!r||!r.access_token)return falha(n,'login');if(google.accounts.oauth2.hasGrantedAllScopes&&!google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE))return n(Error('permissao'));G.le=amplo&&!!google.accounts.oauth2.hasGrantedAllScopes(r,LER);if(amplo&&!G.le)G.nao=1;G.falhas=0;G.token=r.access_token;G.exp=Date.now()+((r.expires_in||3600)-120)*1000;grava();o()},
 error_callback:e=>e&&e.type==='popup_failed_to_open'?n(Error('popup')):falha(n,'login')}).requestAccessToken({prompt:'',login_hint:G.email||undefined})}))}
async function api(u,o={}){let r;try{r=await fetch(u,{...o,headers:{...(o.headers||{}),Authorization:'Bearer '+G.token}})}catch{throw Error('rede')}
 if(r.status===401){G.token='';G.exp=0;grava();throw Error('expirou')}if(!r.ok){const e=Error('http '+r.status);e.status=r.status;throw e}return r}
const D3='https://www.googleapis.com/drive/v3/',U3='https://www.googleapis.com/upload/drive/v3/files';
async function quem(){const j=await(await api(D3+'about?fields=user(emailAddress)')).json();G.email=j.user.emailAddress;grava();return G.email}
async function acha(n,mais=''){const q=encodeURIComponent("name='"+n+"' and "+mais+"trashed=false");const j=await(await api(D3+'files?q='+q+'&orderBy=modifiedTime desc&pageSize=1&fields=files(id,modifiedTime)')).json();return j.files[0]||null}
const baixa=id=>api(D3+'files/'+id+'?alt=media');
async function envia(n,corpo,tipo,id){if(!id)id=(await(await api(D3+'files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n,mimeType:tipo})})).json()).id;
 // acima de 5 MB o Google pede o envio em sessão (resumable)
 if((corpo.size||0)>45e5){const l=(await api(U3+'/'+id+'?uploadType=resumable&fields=id,modifiedTime',{method:'PATCH',headers:{'Content-Type':'application/json','X-Upload-Content-Type':tipo},body:'{}'})).headers.get('Location');if(l)return(await api(l,{method:'PUT',headers:{'Content-Type':tipo},body:corpo})).json()}
 return(await api(U3+'/'+id+'?uploadType=media&fields=id,modifiedTime',{method:'PATCH',headers:{'Content-Type':tipo},body:corpo})).json()}
const zip=t=>new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).blob(),unzip=b=>new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text();
// material = {dados:{...DATA}, blocos:{PXG,QZ0...,RXG}}; aceita o consolidado (.html) ou o próprio material já gravado
const BLO=/<script type="text\/plain" id="(PXG|QZ\d+|RXG)">([^<]*)<\/script>/g;
function le(t){let j,b={};const m=t.match(/<script id="DATA" type="application\/json">([\s\S]*?)<\/script>/);try{j=JSON.parse(m?m[1]:t)}catch{throw Error('arquivo')}
 if(m)for(const x of t.matchAll(BLO))b[x[1]]=x[2];else if(j&&j.dados){b=j.blocos||{};j=j.dados}
 if(!j||!Array.isArray(j.itens)||!j.itens.length||!j.assuntos||!j.dod)throw Error('arquivo');
 const n=j.px&&j.px.nt?Math.floor(Math.max(...Object.keys(j.px.mt).map(Number))/j.px.bl)+1:0;if(!n||!b.PXG||!b.RXG||Object.keys(b).filter(k=>/^QZ\d+$/.test(k)).length!==n||Object.values(b).some(x=>!/^[A-Za-z0-9+\/=]+$/.test(x)))throw Error('antigo');
 for(const k of['blog','bus','nota','livro','ref','av2','qs','edurl'])j[k]??={};for(const k of['atu','semdod','qe'])j[k]??=[];return JSON.stringify({dados:j,blocos:b})}
const inteiro=v=>!!v&&typeof v.texto==='string'&&v.texto.startsWith('{"dados":');
// página: põe os dados e os blocos no programa, só na memória do aparelho
function pagina(h,v){const j=JSON.parse(v.texto),b=Object.entries(j.blocos).map(([k,x])=>'<script type="text/plain" id="'+k+'">'+x+'<\/script>').join('');return h.replace('__BLOCOS__',()=>b).replace('__DADOS__',()=>JSON.stringify(j.dados).replace(/<\//g,'<\\/'))}
// novo: o material mais recente, seja o que o app gravou, seja um consolidado posto no Drive por fora
async function novo(){const f=await acha(MAT);if(!G.le)return f;const c=await acha(CONS,"'me' in owners and ");return c&&(!f||c.modifiedTime>f.modifiedTime)?{...c,fora:1}:f}
// material: baixa o mais recente e devolve {texto,mod,id}; null se ainda não existe. O que veio de fora vira o arquivo do app, para chegar aos outros aparelhos.
async function material(){const f=await novo();if(!f)return null;const b=await(await baixa(f.id)).blob();if(f.fora)return publica(b);const v={texto:le(await unzip(b)),mod:f.modifiedTime,id:f.id};await guarda(v);return v}
async function publica(arq){const texto=le(await arq.text()),f=await acha(MAT),r=await envia(MAT,await zip(texto),'application/gzip',f&&f.id);const v={texto,mod:r.modifiedTime,id:r.id};await guarda(v);return v}
const ERR={rede:'Sem conexão com o Google. Verifique a internet e tente de novo.',login:'O login não foi concluído. Tente de novo.',popup:'O navegador bloqueou a janela do Google. Libere os pop-ups deste site e tente de novo.',permissao:'Faltou marcar a permissão do Google Drive na tela do Google. Entre de novo e marque.',expirou:'O acesso do Google expirou. Toque para entrar de novo.',arquivo:'Este arquivo não é o material. Escolha o “Sumulas e Teses Mais Cobradas - consolidado.html”.',antigo:'Este material é da versão anterior e não serve mais. Escolha o “Sumulas e Teses Mais Cobradas - consolidado.html” novo.'};
const erro=e=>ERR[e.message]||'Algo deu errado com o Google Drive ('+e.message+'). Tente de novo.';
async function sai(){if(G.token&&window.google&&google.accounts)try{google.accounts.oauth2.revoke(G.token)}catch{}await op('readwrite',s=>s.clear());for(const k of Object.keys(localStorage))if(k.startsWith('ep-st-'))localStorage.removeItem(k);location.href=location.pathname}
return{G,MAT,PRO,inteiro,pagina,novo,local,guarda,valido,gis,entra,quem,acha,baixa,envia,material,publica,erro,sai}})();
