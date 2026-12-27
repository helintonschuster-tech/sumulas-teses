// Leitura em voz alta. A voz é pedida na hora: nenhum áudio é gravado no aparelho, só fica na memória o trecho que toca e o seguinte.
// Voz Brian: no navegador Edge, pela fala do próprio navegador; nos outros, pela API oficial da Microsoft (Azure Speech), com a chave do usuário.
// A chave fica só neste aparelho (ep-st-voz) e é apagada no botão Sair. Nunca a escreva neste arquivo: o repositório é público.
(()=>{
/* ---------- texto para fala: não altera o que aparece na tela ---------- */
const L='\\p{L}\\p{N}_',RX=new Map();
// \b e \w do JavaScript não conhecem letra acentuada; aqui passam a conhecer
const X=(s,g='gu')=>{let r=RX.get(s+g);if(!r)RX.set(s+g,r=new RegExp(s.replace(/\\b/g,`(?:(?<![${L}])(?=[${L}])|(?<=[${L}])(?![${L}]))`).replace(/\\w/g,`[${L}]`).replace(/\\W/g,`[^${L}]`),g));r.lastIndex=0;return r};
const UF='AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').join('|');
const ROM='(?:(?:LX{0,3}|XC|XL|X{1,3})?(?:IX|IV|VI{0,3}|I{1,3})|LX{0,3}|XC|XL|X{1,3})';
const UFN={DF:'Distrito Federal',SC:'Santa Catarina',SP:'São Paulo',RJ:'Rio de Janeiro',MG:'Minas Gerais',GO:'Goiás',PR:'Paraná',PE:'Pernambuco',BA:'Bahia',CE:'Ceará',ES:'Espírito Santo'};
// as siglas que se falam letra a letra (STF, STJ, IPTU...) ficam como estão
const SIG={"AREsp":"agravo em recurso especial","EREsp":"embargos de divergência em recurso especial","EAREsp":"embargos de divergência em agravo em recurso especial","REspe":"recurso especial eleitoral","REsp":"recurso especial","RE":"recurso extraordinário","ARE":"recurso extraordinário com agravo","RHC":"recurso em habeas corpus","HC":"habeas corpus","RMS":"recurso em mandado de segurança","MS":"mandado de segurança","ADIs":"ações diretas de inconstitucionalidade","ADI":"ação direta de inconstitucionalidade","ADC":"ação declaratória de constitucionalidade","ADO":"ação direta de inconstitucionalidade por omissão","ADPF":"arguição de descumprimento de preceito fundamental","MI":"mandado de injunção","AR":"ação rescisória","ACO":"ação cível originária","AO":"ação originária","APn":"ação penal","AP":"ação penal","Inq":"inquérito","Rcl":"reclamação","Pet":"petição","SE":"sentença estrangeira","AIME":"ação de impugnação de mandato eletivo","AgRg":"agravo regimental","AgR":"agravo regimental","AgInt":"agravo interno","EDcl":"embargos de declaração","ED":"embargos de declaração","QO":"questão de ordem","MC":"medida cautelar","CC":"conflito de competência","IAC":"incidente de assunção de competência","IRDR":"incidente de resolução de demandas repetitivas","ACP":"ação civil pública","NCPC":"Código de Processo Civil de 2015","CPC":"Código de Processo Civil","CPP":"Código de Processo Penal","CP":"Código Penal","CDC":"Código de Defesa do Consumidor","CTN":"Código Tributário Nacional","CTB":"Código de Trânsito Brasileiro","CF":"Constituição Federal","ECA":"Estatuto da Criança e do Adolescente","LEP":"Lei de Execução Penal","LIA":"Lei de Improbidade Administrativa","LCP":"Lei das Contravenções Penais","LRF":"Lei de Responsabilidade Fiscal","LBI":"Lei Brasileira de Inclusão","CLT":"Consolidação das Leis do Trabalho","ADCT":"Ato das Disposições Constitucionais Transitórias","EC":"Emenda Constitucional","LC":"Lei Complementar","DL":"Decreto-Lei","PEC":"proposta de emenda à Constituição","SV":"Súmula Vinculante","MPF":"Ministério Público Federal","PGR":"Procurador-Geral da República","PGJ":"Procurador-Geral de Justiça","PAD":"processo administrativo disciplinar","ANPP":"acordo de não persecução penal","ANPC":"acordo de não persecução cível","CDA":"certidão de dívida ativa","VRG":"valor residual garantido","TAC":"termo de ajustamento de conduta","CJF":"Conselho da Justiça Federal","CIDH":"Comissão Interamericana de Direitos Humanos","JT":"Jurisprudência em Teses","PF":"Polícia Federal","PM":"Polícia Militar","TJ":"Tribunal de Justiça","TRF":"Tribunal Regional Federal","TRE":"Tribunal Regional Eleitoral","TARE":"termo de acordo de regime especial"};
const SK=Object.keys(SIG).sort((a,b)=>b.length-a.length);
const UN='zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis dezessete dezoito dezenove'.split(' '),DZ=',,vinte,trinta,quarenta,cinquenta,sessenta,setenta,oitenta,noventa'.split(','),CT=',cento,duzentos,trezentos,quatrocentos,quinhentos,seiscentos,setecentos,oitocentos,novecentos'.split(',');
const OU=',primeiro,segundo,terceiro,quarto,quinto,sexto,sétimo,oitavo,nono'.split(','),OD=',décimo,vigésimo,trigésimo,quadragésimo,quinquagésimo,sexagésimo,septuagésimo,octogésimo,nonagésimo'.split(',');
const c3=n=>{if(n===100)return'cem';const o=[];if(n>99)o.push(CT[n/100|0]);n%=100;if(n>19){o.push(DZ[n/10|0]);n%=10}if(n)o.push(UN[n]);return o.join(' e ')};
function car(n,f){let s;if(n>=1e9)return[...String(n)].map(d=>UN[d]).join(' ');if(!n)s='zero';else{const g=[[n/1e6|0,x=>c3(x)+(x>1?' milhões':' milhão')],[(n/1e3|0)%1e3,x=>x===1?'mil':c3(x)+' mil'],[n%1e3,c3]].filter(x=>x[0]);s=g.map(([x,d],i)=>(i?(x<100||x%100===0)&&(i===g.length-1||x<100)?' e ':' ':'')+d(x)).join('')}
 return f?s.replace(X('\\bum\\b(?! mil)'),'uma').replace(X('\\bdois\\b(?! mil| bil)'),'duas').replace(X('entos\\b'),'entas'):s}
const ordi=(n,f)=>{if(n>99)return car(n);const s=[OD[n/10|0],OU[n%10]].filter(Boolean).join(' ');return f?s.replace(X('o\\b'),'a'):s};
const roma=x=>{const v={I:1,V:5,X:10,L:50,C:100},n=[...x].map(c=>v[c]);return n.reduce((t,a,i)=>t+(a<n[i+1]?-a:a),0)};
const n0=t=>+t.replace(/\D/g,''),ano=a=>a.length===4?+a:(+a>30?1900:2000)+ +a;
const MES='janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '),FR={2:'meio',3:'terço',4:'quarto',5:'quinto',6:'sexto',7:'sétimo',8:'oitavo',9:'nono',10:'décimo'};
function fala(t){const S=(a,b)=>{t=t.replace(X(a),b)};
 S('\\s+',' ');S('(\\d+)(?:\\s?[º°]|o)(?=\\W|$)','$1º');S('\\bTEMA\\b','Tema');S('(?<=\\d)\\. (?=\\d{3}(?!\\d))','.');S('(?<=[a-z]\\.)(?=\\d)',' ');
 S('\\bCorte IDH\\b','Corte Interamericana de Direitos Humanos');S('\\be/ou\\b','ou');S('\\bc/c\\b','combinado com');S('\\bvs?\\.(?=\\s)','contra');S('\\bCód\\.','Código');S('\\bMin\\.','Ministro');S('\\bRel\\.','Relator');
 S('\\bMP(?= (?:n\\. |nº )?\\d)','Medida Provisória');S('\\bMP(?=\\b(?!/))','Ministério Público');
 S('\\b(\\d{1,2})/(\\d{1,2})/(\\d{4}|\\d{2})\\b',(m,d,s,a)=>+s>0&&+s<13?`${+d===1?'primeiro':car(+d)} de ${MES[s-1]} de ${car(ano(a))}`:m);
 S('\\bRR (?=\\()','recurso repetitivo ');S('(\\d)[/\\-–](ST[FJ]|TSE|TST|CNJ)\\b','$1 do $2');S(`((?:\\d|AgR|AgRg|ED|MC|QO|AgInt))[/\\-](?:${UF})\\b`,'$1');
 S('\\s*\\((ST[FJ]|TSE)\\)',', do $1');S('\\s*\\((CJF|Corte Interamericana de Direitos Humanos)\\)',(m,a)=>', '+(a==='CJF'?'do ':'da ')+a);
 // artigos, parágrafos, incisos, alíneas
 S('\\b[Aa]rts\\.','artigos');S('\\b[Aa]rt\\.','artigo');S('§§','parágrafos');S('§\\s*','parágrafo ');S('\\binc\\.','inciso');S('\\bincs\\.','incisos');S('\\bal\\.','alínea');S('\\b(?:[Nn]\\.|[Nn]º|[Nn]o\\.)\\s*(?=\\d)','número ');S('\\bp\\. ex\\.','por exemplo');
 S(`\\b(${ROM})(?= (?:Jornada|Conferência|Convenção))`,(m,a)=>ordi(roma(a),1));
 S(`\\b(incisos?|Anexos?|Tabelas?|[Tt]ipos?|[Gg]raus?|[Pp]lanos?|[Ff]aixas?|[Cc]lasses?|[Pp]actos?) (${ROM})\\b`,(m,a,b)=>a+' '+car(roma(b)));
 S(`(?<=[\\dº.A-Z])[,.] (${ROM})\\b(?=[,;.:\\) ]|$)`,(m,a)=>', inciso '+car(roma(a)));
 for(let i=0;i<4;i++)S(`(incisos? [a-zà-ú ]+?),? (e|ou|a|,) (${ROM})\\b(?=[,;.:\\) ]|$)`,(m,a,b,c)=>a+(b!==','?' ':'')+b+' '+car(roma(c)));
 S('\\binciso (\\w+(?: e \\w+)? (?:a|e) \\w+)(?=,| d| [a-z]+m\\b)',(m,a)=>(/ a /.test(a)?'incisos ':'inciso ')+a);
 S('(inciso [a-zà-ú ]+), ("?[b-df-h]"?(?=[,;.\\) ])|"?[ae]"?(?=[,;]))','$1, alínea $2');
 S('\\binciso ((?!vinte|trinta|quarenta|cinquenta|sessenta|setenta)\\w+ e \\w+)(?=, d|, combinado)','incisos $1');
 S('(?<=\\d|º), caput',', cápute');S('\\bcaput\\b','cápute');S(', "([a-z])"',', alínea $1');
 // leis e códigos com ano; frações
 S('\\b(\\d{1,3}(?:\\.\\d{3})+|\\d+)/(\\d{4}|\\d{2})\\b(?!/)',(m,a,b)=>b.length===4||n0(a)>12?`${a}, de ${car(ano(b))}`:m);
 S('\\b(CPC|CPP|CP|CF|CC|CDC|Constituição|Código \\w+)/(\\d{4}|\\d{2})\\b',(m,a,b)=>`${a} de ${car(ano(b))}`);
 S('\\bCC\\b(?! \\d)','Código Civil');
 S('\\b(1?\\d)/(\\d{1,2})\\b',(m,a,b)=>FR[+b]?(car(+a)+' '+FR[+b]+(+a>1?'s':'')).replace('um meio','metade'):m);
 S(`\\b(${SK.join('|')})\\b`,m=>SIG[m]);S(`\\b(${Object.keys(UFN).join('|')})\\b`,m=>UFN[m]);
 // números
 S('R\\$\\s*([\\d.]+)(?:,(\\d\\d))?( mil(?:hões|hão)?)?',(m,a,b,c='')=>car(n0(a))+c+(c.includes('lh')?' de':'')+' reais'+(+b?` e ${car(+b)} centavos`:''));
 S('(\\d+),(\\d+)\\s*%',(m,a,b)=>`${car(+a)} vírgula ${car(+b)} por cento`);S('(\\d)\\s*%','$1 por cento');S('(?<![\\d.,])(\\d+),(\\d+)(?![\\d.,]*\\d)',(m,a,b)=>`${car(+a)} vírgula ${car(+b)}`);
 S('\\b(\\d+)[ºª]-([A-Z])\\b','$1º $2');S('\\b([\\d.]*\\d)-([A-Z])\\b','$1 $2');S('\\b(\\d+)ª',(m,a)=>ordi(+a,1));S('\\b(\\d+)[ºo°]',(m,a)=>ordi(+a));
 S('\\b(\\d{1,3}(?:\\.\\d{3})+|\\d+)\\b( [a-zà-ú]+)?',(m,a,b='')=>car(n0(a),/(?:as|ões|ades|vezes)$/.test(b)&&!/^ (?:mas|apenas|das|nas|as|pelas)$/.test(b))+b);
 S('(?<=[a-zà-ú])/(?=[a-zà-ú])',' ou ');S('/',' ');S('[“”"«»]','');S('[–—]',',');S('\\s*\\(',', ');S('\\)(?=\\s*[.,;:])','');S('\\)',',');
 S('\\s+([,.;:])','$1');S(',\\s*([,.;:])','$1');S('([.;:]),','$1');S('\\s+',' ');
 return t.replace(/^[ ,]+|[ ,]+$/g,'')}
const fim=s=>/[.!?]$/.test(s)?s:s+'.';
const AV={parcial:'superada em parte',superada:'superada',cancelada:'cancelada',aconf:'situação a conferir'};
/* trechos de um item: nome, situação (só se não for válida) e enunciado; depois o resumo curto */
function trechos(i){if(i._t)return i._t;let n=i.t==='tese'?'Jurisprudência em Teses, '+fala(i.r[0].toLowerCase()+i.r.slice(1)):fala(i.r);n=n[0].toUpperCase()+n.slice(1);
 let s=AV[i.s];if(s&&i.t==='julgado')s=s.replace('ada','ado');
 const o=[{p:'enunciado',t:fim(n)+(s?` Atenção: ${s}.`:'')+' '+fim(fala(i.e))}];
 if(i.c&&cfg.resumo)o.push({p:'resumo',t:(i.b==='conhecimento'?'Resumo, sem fonte conferida: ':'Resumo: ')+fim(fala(i.c))});return o}

/* textos longos (comentários, ementas, notas): tira o que não se lê e abre as abreviações próprias deles */
const CURTA=new Set('SIM NÃO OU NEM SEM COM POR PARA QUE DE DA DO DOS DAS NO NA NOS NAS AOS À ÀS EM UM UMA SÓ É O A AS OS E SER TER HÁ LEI PENA ATO ATOS BEM BENS MAIS SUA SEU FOI SÃO AÇÃO VIA DANO DIA PELO PELA ANTE JUIZ RÉU MAS CASO TESE NOVA NOVO'.split(' '));
const EST={AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',PA:'Pará',PB:'Paraíba',PI:'Piauí',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SE:'Sergipe',TO:'Tocantins',...UFN};
const minus=w=>w.includes('-')?w.split('-').map(minus).join('-'):CURTA.has(w)||/^(AO|SE)$/.test(w)||(w.length>4&&w!=='LGBTI'&&(w.match(/[AEIOUÀ-Ý]/g)||[]).length*3>=w.length&&!/[^AEIOUÀ-Ý-]{4}/.test(w))?w.toLowerCase():w;
function limpa(t){const S=(a,b)=>{t=t.replace(X(a),b)};
 t=t.normalize('NFC').replace(/[\u00ad\u200b-\u200d\u007f-\u009f\ue000-\uf8ff*`☑]/g,'').replace(/[АСРЕО]/g,c=>'ACPEO'['АСРЕО'.indexOf(c)]).replace(/[•●▪·]/g,'\n').replace(/\|/g,', ').replace(/…/g,'...').replace(/⁄/g,'/').replace(/&/g,' e ').replace(/≠/g,' diferente de ').replace(/=/g,' igual a ').replace(/>/g,' maior que ').replace(/</g,' menor que ').replace(/\+/g,' mais ').replace(/[\[\]]/g,'').replace(/↗/g,'');
 t=t.replace(/([^\s.!?;:])[ \t]*\n+(?=[a-zà-ú](?!\)))/g,'$1 '); // frase quebrada em duas linhas
 S('https?://\\S+','');S('\\b(CPC|CPP|CP|CF|CC|CDC)-(?=\\d{4}\\b)','$1/');S(`(?<=\\p{L}) ?[/\\-–] ?(${UF})\\b(?! \\d)`,(m,a)=>', '+EST[a]);S('(?<=fronteira com o |[Ee]stado d[eo] )MS\\b',EST.MS);S('\\b(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})\\b','$1/$2/$3');S('\\b(0?[1-9]|[12]\\d|3[01])/(0[1-9]|1[0-2])(?![\\d/])',(m,d,s)=>m.length<5?m:`${+d===1?'primeiro':car(+d)} de ${MES[s-1]}`);
 S('\\bART(S?)\\.',(m,a)=>'art'+a.toLowerCase()+'.');S("(?<![\\d.])\\b[A-ZÀ-Ý]+(?:-[A-ZÀ-Ý]+)*\\b(?! \\d)",minus);
 S('\\bRel(?:\\.|ator[a]?)? (?:p/|para) ?(?:o )?[Aa]c(?:órdão|\\.)','relatoria para o acórdão');S('\\b[Rr]ed(?:\\.|ator[a]?)? (?:do |p/ ?(?:o )?|para (?:o )?)[Aa]c(?:órdão|\\.)','redação do acórdão');
 S('\\b[Rr]el\\. (?:orig\\. )?(?:Min\\.|Ministr[oa]) ','relatoria de ');S('\\b[Rr]el\\. (?=[A-ZÀ-Ý])','relatoria de ');S('\\bMin\\. ','');S('\\bDes\\. (?=[A-ZÀ-Ý])','');S('\\bp/ ?','para ');
 S('\\bj\\. (?:em )?(?=\\d)','julgado em ');S('\\b(?:Info|Inf\\.|Info\\.) ?(?=\\d)','Informativo ');S('\\bDJe?(?:-\\d+)?,? (?:de |em )?(?=\\d)','publicado em ');S('\\bDJe\\b','Diário da Justiça');
 S('\\bfls?\\. (?=\\d)','folha ');S('\\bp\\. (?=\\d)','página ');S('\\b[Vv]ol\\. (?=\\d)','volume ');S('\\b(\\d+)[ªa]? ?[Ee]d\\.',(m,a)=>ordi(+a,1)+' edição');S('\\bRG\\b','repercussão geral');S('\\bEx\\.(?=:)','Exemplo');S('\\bObs\\.(?=:)','Observação');S(`(^|[\\n;:.]\\s*)(${ROM}) ?[\\-–—] ?(?=[\\p{L}“"(])`,(m,a,b)=>a+'item '+car(roma(b))+', ');t=t.replace(/[°$](?!\d)/g,m=>m==='$'?'':'º');S('\\bDOD\\b','Dizer o Direito');S('\\bCESPE/CEBRASPE\\b','Cebraspe');
 S('(\\bart[^.]{0,3}\\. [^.\\n]{1,40} do )CE\\b','$1Código Eleitoral');return t}
/* corta em pedaços de até ~700 caracteres, no fim da frase: começa logo e dá para voltar e avançar */
function pedacos(t){const F=limpa(t).split(/\n+/).map(x=>fala(x).replace(X('\\b(?=[IVXL]{2})'+ROM+'\\b'),m=>car(roma(m)))).filter(x=>X('\\w').test(x)).map(x=>/[.!?;:,]$/.test(x)?x:x+'.').flatMap(x=>x.match(/[\s\S]+?(?:[.!?;:]+(?=\s|$)|$)\s*/g)||[x]).flatMap(x=>x.length<=900?[x]:x.match(/[\s\S]{1,700}(?:,\s|\s|$)/g)||[x]);
 const o=[];for(const f of F){const u=o.length-1;if(u>=0&&o[u].length+f.length<700)o[u]+=' '+f.trim();else o.push(f.trim())}return o}
/* texto de um bloco da tela, sem título, botões, códigos e blocos fechados dentro dele */
function corpo(b){const nt=b.closest('.nt');if(nt)return $('textarea',nt).value;
 const c=(b.closest('details')&&b.closest('summary')?b.closest('details'):b.closest('.cm,.rm,.cs,.suc')).cloneNode(true),semf=!!c.querySelector(':scope>.rf .nc,:scope>.dt>.rf .nc');
 c.querySelectorAll('.src,summary,button,details,.rf,.nc').forEach(x=>x.remove());
 const l=c.querySelector('.lk2');if(l){const so=c.cloneNode(true);so.querySelector('.lk2').remove();if(so.textContent.trim())l.remove()}
 c.querySelectorAll('br,p,li,div').forEach(x=>x.nodeName==='BR'?x.replaceWith('\n'):(x.prepend('\n'),x.append('\n')));return(semf?'Sem fonte conferida.\n':'')+c.textContent}

/* ---------- ajustes ---------- */
const K='ep-st-voz',KU='ep-st-voz-uso',BRIAN='en-US-BrianMultilingualNeural',COTA=5e5,VEL=[1,1.25,1.5,1.75,2,.85];
const REG='eastus brazilsouth eastus2 westus westus2 westus3 centralus southcentralus northcentralus westeurope northeurope canadacentral uksouth francecentral swedencentral'.split(' ');
let cfg={voz:'ms',resumo:true,vel:1.25,chave:'',regiao:'',...LS.get(K,{})};const salva=()=>LS.set(K,cfg);
const mes=()=>new Date().toISOString().slice(0,7),uso=()=>{const u=LS.get(KU,{});return u.m===mes()?u.n:0},gasta=n=>LS.set(KU,{m:mes(),n:uso()+n});
const syn=window.speechSynthesis;let vozes=[];
const leVozes=()=>{vozes=syn?syn.getVoices():[];if(!P.hidden)painel()};
const doEdge=()=>vozes.find(v=>/brian/i.test(v.name)&&/online|natural/i.test(v.name));
const doPt=()=>vozes.filter(v=>/^pt/i.test(v.lang)).sort((a,b)=>/BR/i.test(b.lang)-/BR/i.test(a.lang));
// que motor usar agora: {t:'ms'}, {t:'local',v} ou null, se falta configurar
function motor(){if(cfg.voz!=='ms'){const v=vozes.find(v=>v.voiceURI===cfg.voz);return v?{t:'local',v}:null}const e=doEdge();return e?{t:'local',v:e}:cfg.chave&&cfg.regiao?{t:'ms'}:null}

/* ---------- voz da Microsoft, na hora ---------- */
const espera=ms=>new Promise(o=>setTimeout(o,ms));
async function pede(txt,chave=cfg.chave,reg=cfg.regiao){const c=new AbortController(),tm=setTimeout(()=>c.abort(),25e3);
 try{return await fetch(`https://${reg}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:'POST',signal:c.signal,headers:{'Ocp-Apim-Subscription-Key':chave,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3'},
  body:`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR"><voice name="${BRIAN}"><lang xml:lang="pt-BR">${txt.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</lang></voice></speak>`})}
 catch{throw Error(navigator.onLine?'rede':'fora')}finally{clearTimeout(tm)}}
async function sintetiza(txt){for(let n=0;;n++){const r=await pede(txt);if(r.ok){const b=await r.blob();if(!b.size)throw Error('vazio');gasta(txt.length);return URL.createObjectURL(b)}
 if(r.status===429&&n<2){await espera(4e3*(n+1));continue}throw Error(r.status===401?'chave':r.status===429||r.status===403?'cota':'http '+r.status)}}
const mem=new Map(); // no máximo 3 trechos, só na memória
function pega(txt){let p=mem.get(txt);if(!p){p=sintetiza(txt);mem.set(txt,p);p.catch(()=>mem.delete(txt));while(mem.size>3){const [k,v]=mem.entries().next().value;mem.delete(k);v.then(u=>setTimeout(()=>URL.revokeObjectURL(u),2e3)).catch(()=>{})}}return p}
const ERR={fora:'Sem internet. A voz da Microsoft precisa de conexão.',rede:'A Microsoft não respondeu. Toque em tocar para tentar de novo.',chave:'A Microsoft recusou a chave. Confira-a nos ajustes.',cota:'A Microsoft recusou por limite de uso: por minuto ou a cota grátis do mês. Espere um pouco ou use a voz do aparelho.',vazio:'A Microsoft devolveu um áudio vazio. Toque em tocar para tentar de novo.',toque:'O navegador segurou o som. Toque em tocar.',local:'A voz do aparelho falhou. Tente outra voz nos ajustes.',semvoz:'A voz escolhida não está neste aparelho. Escolha outra nos ajustes.'};

/* ---------- tela ---------- */
const ic=d=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const PLAY=ic('M8 5v14l11-7z'),PAUSA=ic('M7 5h4v14H7zM13 5h4v14h-4z');
document.body.insertAdjacentHTML('beforeend',`<section class="tts" id="tts" aria-label="Leitura em voz alta" hidden><div class="tts-p" id="tts-p" hidden></div><div class="tts-b"><div class="tts-i"><b id="tts-t"></b><span id="tts-s" role="status"></span></div><div class="tts-c"><button type="button" data-tts="ant" aria-label="Item anterior">${ic('M6 5h2v14H6zM20 5v14L9 12z')}</button><button type="button" class="pri" data-tts="play" aria-label="Tocar">${PLAY}</button><button type="button" data-tts="prox" aria-label="Próximo item">${ic('M16 5h2v14h-2zM4 5v14l11-7z')}</button><button type="button" data-tts="vel" aria-label="Velocidade"></button><button type="button" data-tts="cfg" aria-label="Ajustes da voz" aria-expanded="false">Voz</button><button type="button" data-tts="fecha" aria-label="Fechar a leitura">${ic('M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z')}</button></div></div></section>`);
const B=$('#tts'),P=$('#tts-p'),bt=k=>$(`[data-tts="${k}"]`,B);
const au=new Audio();au.preload='auto';
let fila=[],pos=0,parte=0,seq=false,est='parado',vez=0,aviso='',falta='',pendente=false,frase=0,ut=null,mudo='',volta=null; // volta: a sequência de "Ouvir todos", retomada depois do comentário
const atual=()=>fila[pos],bloco=()=>!!(atual()||{})._t,tem=d=>{const i=atual();if(!i)return false;return i._t?(d<0?parte>0:parte<i._t.length-1||!!volta):d<0?pos>0:pos<fila.length-1},num=v=>String(v).replace('.',',')+'x';
function mostra(){const i=atual();B.hidden=!i&&P.hidden;document.body.classList.toggle('com-tts',!B.hidden);
 $('#tts-t').textContent=i?i.r:'Leitura em voz alta';const c=i&&trechos(i)[parte];
 $('#tts-s').textContent=aviso||(!i?'Escolha a voz':[seq&&fila.length>1?`${pos+1} de ${fila.length}`:'',est==='carregando'?'pedindo a voz…':est==='fim'?'terminou':c?c.p:'',i._t&&i._t.length>1&&est!=='fim'?`trecho ${parte+1} de ${i._t.length}`:''].filter(Boolean).join(' · '));$('#tts-s').className=aviso?'er':'';
 const t=est==='tocando'||est==='carregando';bt('play').innerHTML=t?PAUSA:PLAY;bt('play').setAttribute('aria-label',t?'Pausar':'Tocar');bt('play').disabled=!i;bt('ant').disabled=!tem(-1);bt('prox').disabled=!tem(1);bt('ant').setAttribute('aria-label',bloco()?'Trecho anterior':'Item anterior');bt('prox').setAttribute('aria-label',bloco()?'Próximo trecho':'Próximo item');bt('vel').textContent=num(cfg.vel);
 const id=i&&est!=='fim'?i.id:'';window.tocando=id;window.lendo=id&&i._k||'';document.body.classList.toggle('tts-bloco',!!window.lendo);document.querySelectorAll('.ler').forEach(x=>{const e=!!window.lendo&&x.dataset.ler===window.lendo;x.classList.toggle('on',e);x.setAttribute('aria-pressed',e)});document.querySelectorAll('.it.tocando').forEach(x=>x.dataset.id!==id&&x.classList.remove('tocando'));if(id)document.querySelectorAll('.it').forEach(x=>x.dataset.id===id&&x.classList.add('tocando'));
 if('mediaSession'in navigator&&i)try{navigator.mediaSession.metadata=new MediaMetadata({title:i.r,artist:i.m,album:'Súmulas e Teses'});navigator.mediaSession.playbackState=est==='tocando'?'playing':'paused'}catch{}
 document.documentElement.style.setProperty('--tts',B.hidden?'0px':$('.tts-b',B).offsetHeight+'px')}
function painel(){const e=doEdge(),pt=doPt(),ms=cfg.voz==='ms',sumiu=!ms&&!vozes.some(v=>v.voiceURI===cfg.voz),n=uso();
 P.innerHTML=`<label class="tts-l">Voz<select class="in" id="tts-v"><option value="ms">Brian, da Microsoft</option>${sumiu?'<option value="" selected>Escolha uma voz</option>':''}${pt.map(v=>`<option value="${esc(v.voiceURI)}" ${v.voiceURI===cfg.voz?'selected':''}>Do aparelho: ${esc(v.name)}</option>`).join('')}</select></label>
 <label class="tts-k"><input type="checkbox" id="tts-r" ${cfg.resumo?'checked':''}> Ler também o resumo curto</label>
 ${ms&&!e?(cfg.chave&&cfg.regiao?`<p>Chave salva só neste aparelho. Usados aqui neste mês: ${n.toLocaleString('pt-BR')} de ${COTA.toLocaleString('pt-BR')} caracteres grátis. <button type="button" class="lk" data-tts="apaga">Apagar a chave</button></p>`
  :`<p>${falta?'<b>Falta a chave para usar a voz Brian aqui.</b> ':''}A Microsoft só libera essa voz com uma chave gratuita do Azure ou dentro do navegador Edge.</p><details><summary>Como conseguir a chave</summary><ol><li>Entre em <a href="https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices" target="_blank" rel="noopener">portal.azure.com</a> com sua conta Microsoft. No primeiro acesso, ele pede um cartão para confirmar a identidade.</li><li>Crie o recurso de Fala (Speech) na região <b>East US</b>, com o preço <b>Free F0</b>.</li><li>No recurso criado, abra “Chaves e ponto de extremidade”, copie a <b>Chave 1</b> e cole abaixo.</li></ol></details>
  <form id="tts-f"><input class="in" id="tts-c" type="password" autocomplete="off" spellcheck="false" placeholder="Cole a chave aqui" aria-label="Chave do Azure"><button class="btn sm pri">Salvar</button></form>${pt.length?'<button type="button" class="btn sm" data-tts="aparelho">Usar a voz do aparelho</button>':''}`):''}
 <p id="tts-m" role="status">${esc(mudo)}</p><p class="mi">${ms?'O texto lido é enviado à Microsoft.':'Algumas vozes do aparelho enviam o texto ao fabricante do navegador.'} Nenhum áudio fica gravado.</p>`}
function abre(v){P.hidden=!v;bt('cfg').setAttribute('aria-expanded',!!v);if(v)painel();else falta='';mostra()}
const fala2=t=>{mudo=t;const m=$('#tts-m');if(m)m.textContent=t};

/* ---------- tocar ---------- */
// no iPhone o som só é liberado se começar dentro do toque: toca um instante de silêncio no mesmo elemento
const SIL=(()=>{const b=new Uint8Array(44+160),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,196,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,160,true);b.fill(128,44);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))})();
let solto=false;const solta=()=>{if(solto)return;solto=true;au.src=SIL;au.play().catch(()=>{solto=false})};
function para(){vez++;au.pause();if(syn)syn.cancel();ut=null}
const falha=e=>{est='pausado';aviso=ERR[e.message]||'A Microsoft devolveu um erro ('+e.message+'). Toque em tocar para tentar de novo.';mostra()};
function seguinte(){const t=trechos(atual());if(parte<t.length-1)return t[parte+1].t;const n=seq&&fila[pos+1];return n&&trechos(n)[0].t}
async function toca(){const i=atual();if(!i)return;const m=motor();aviso='';
 if(!m){para();est='pausado';if(cfg.voz!=='ms'&&!vozes.length){aviso=ERR.semvoz}pendente=true;falta=1;return abre(true)}
 para();const v=vez,t=trechos(i);if(parte>=t.length)parte=0;const c=t[parte];
 if(m.t==='local'){est='tocando';mostra();return diz(c.t,m.v,v)}
 est='carregando';mostra();
 try{const u=await pega(c.t);if(v!==vez)return;au.src=u;au.defaultPlaybackRate=au.playbackRate=cfg.vel;au.preservesPitch=true;
  try{await au.play()}catch(e){if(v!==vez)return;throw Error(e.name==='NotAllowedError'?'toque':'vazio')}
  if(v!==vez)return;est='tocando';mostra();const n=seguinte();if(n)pega(n).catch(()=>{})}
 catch(e){if(v===vez)falha(e)}}
// voz do navegador: uma frase por vez, porque falas longas são cortadas e a pausa não funciona no Android
function diz(txt,voz,v){const F=txt.match(/[^.!?;]+[.!?;]*\s*/g)||[txt];if(frase>=F.length)frase=0;
 const uma=()=>{if(v!==vez)return;if(frase>=F.length){frase=0;return avanca()}
  const u=ut=new SpeechSynthesisUtterance(F[frase]);u.voice=voz;u.lang=/^pt/i.test(voz.lang)?voz.lang:'pt-BR';u.rate=cfg.vel;u.onend=()=>{if(v!==vez)return;frase++;uma()};u.onerror=e=>{if(v===vez&&!/interrupted|canceled/.test(e.error))falha(Error('local'))};syn.speak(u)};uma()}
function avanca(){const t=trechos(atual());if(parte<t.length-1){parte++;return toca()}
 if(bloco()&&volta)return retorna();if(seq&&pos<fila.length-1)return vai(pos+1);para();parte=0;est='fim';mostra()}
function vai(p){const a=document.querySelector('.it.tocando'),r=a&&a.getBoundingClientRect(),perto=r&&r.bottom>0&&r.top<innerHeight;pos=p;parte=0;frase=0;toca();
 if(perto){const n=document.querySelector('.it.tocando');if(n&&n.offsetParent)n.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
// fim do comentário: volta à sequência, no item seguinte se o comentário era do item que tocava
function retorna(){const v=volta,id=atual().id;volta=null;fila=v.fila;seq=true;const p=fila[v.pos].id===id?v.pos+1:v.pos;if(p<fila.length)return vai(p);pos=v.pos;para();parte=0;est='fim';mostra()}
function passo(d){if(!tem(d))return;if(!bloco())return vai(pos+d);if(d>0&&parte>=atual()._t.length-1)return retorna();parte+=d;frase=0;toca()}
function leBloco(b){const a=b.closest('.it'),i=acha(a.dataset.id),k=b.dataset.ler;
 if(window.lendo===k){if(est==='tocando'||est==='carregando')return pausa();if(est==='pausado'&&!aviso)return retoma()}
 const t=pedacos(corpo(b)),n=b.dataset.n2;if(!t.length){para();fila=[{...i,_k:k,_t:[{p:n,t:''}]}];pos=parte=0;est='fim';mostra();$('#tts-s').textContent='Não há texto para ler aqui.';return}
 if(seq&&fila.length>1&&est!=='fim')volta={fila,pos};fila=[{...i,_k:k,_t:t.map(x=>({p:n,t:x}))}];seq=false;solta();frase=0;pos=parte=0;toca()}
function pausa(){if(est==='tocando'&&au.src&&!ut){est='pausado';au.pause()}else{para();est='pausado'}mostra()}
function retoma(){if(est==='pausado'&&!aviso&&!ut&&au.src&&au.src!==SIL&&au.currentTime>0&&!au.ended&&(motor()||{}).t==='ms'){est='tocando';au.play().catch(()=>falha(Error('toque')));mostra()}else toca()}
const meu=()=>est==='tocando'&&!ut&&au.src!==SIL;au.onended=()=>{if(meu())avanca()};au.onpause=()=>{if(meu()&&au.paused&&!au.ended){est='pausado';mostra()}};au.onerror=()=>{if(meu())falha(Error('vazio'))};
function comeca(ids,p,s){volta=null;fila=ids.map(id=>acha(id)).filter(Boolean);seq=s;solta();vai(p)}
/* cartões das abas novas: nome, depois o texto em pedaços */
const NV8={};function acha(id){const i=I.find(x=>x.id===id);if(i)return i;if(NV8[id])return NV8[id];const e=EX[id];if(!e)return null;
 const x=e.rv?'Dispositivo revogado. '+(e.an||e.x)+(e.su||[]).map(s=>'\nRegra atual: '+s.r+'.\n'+s.x).join(''):e.b==='doutrina'?e.co+'\n'+e.x.replace(/[#*]+/g,''):e.b==='informativo'?e.nt.map(n=>n[1]).join('\n'):e.x,t=pedacos(x);
 return NV8[id]={id,r:e.r,t:e.b,s:'valida',e:x,c:'',_t:[{p:'texto',t:fim(fala(e.r))+' '+(t[0]||'')},...t.slice(1).map(t=>({p:'texto',t}))]}}
function naTela(){if(novaAba())return ids8.slice();const d=[...document.querySelectorAll('#ls .it')].map(x=>x.dataset.id);
 // na visão geral a tela só mostra as 10 mais cobradas: "Ouvir todos" lê tudo, na ordem do livro
 if(document.querySelector('#ls .ov'))return M.flatMap(m=>A[m].flatMap(a=>I.filter(i=>i.m===m&&i.a===a&&pass(i)).sort(cmp[st.o]).map(i=>i.id)));return d}
async function guardaChave(k){k=k.trim();if(!/^[\w-]{20,}$/.test(k))return fala2('Isso não parece uma chave do Azure. Copie a “Chave 1” inteira.');solta();fala2('Conferindo com a Microsoft…');
 // a chave só vale na região em que foi criada: acha a região sozinho
 let ok='',rec=0,fora=0;await Promise.all(REG.map(async r=>{try{const x=await pede('Oi',k,r);if(x.ok&&!ok)ok=r;else if(x.status===400||x.status===404)rec=1}catch{fora++}}));
 if(!ok)return fala2(fora===REG.length?ERR.fora:rec?'A chave vale, mas a região dela não tem a voz Brian. Crie o recurso na região East US.':'A Microsoft não aceitou a chave. Confira se copiou a “Chave 1” e se o recurso é de Fala, na região East US.');
 cfg.chave=k;cfg.regiao=ok;salva();mudo='';pronto()}
function pronto(){mudo='';aviso='';if(pendente&&atual()){pendente=false;abre(false);toca()}else abre(true)}

/* ---------- toques ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if('ouvir'in b.dataset){const id=b.closest('.it').dataset.id;if(bloco()&&volta){fila=volta.fila;pos=volta.pos;seq=true;volta=null;window.tocando=''}else if(bloco())window.tocando='';if(window.tocando===id&&(est==='tocando'||est==='carregando'))return pausa();if(window.tocando===id&&est==='pausado'&&!aviso)return retoma();
  const k=seq?fila.findIndex(x=>x.id===id):-1;if(k>=0&&est!=='fim'){solta();return vai(k)}const l=naTela();const p=l.indexOf(id);return p>=0?comeca(l,p,false):comeca([id],0,false)}
 if('ler'in b.dataset){e.preventDefault();return leBloco(b)}
 if('ouvirtodos'in b.dataset){const l=naTela();if(l.length)comeca(l,0,true);return}
 const k=b.dataset.tts;if(!k)return;
 if(k==='play'){solta();est==='tocando'||est==='carregando'?pausa():retoma()}
 if(k==='ant')passo(-1);if(k==='prox')passo(1);
 if(k==='vel'){cfg.vel=VEL[(VEL.indexOf(cfg.vel)+1)%VEL.length];salva();au.defaultPlaybackRate=au.playbackRate=cfg.vel;if(ut&&est==='tocando')toca();else mostra()}
 if(k==='cfg')abre(P.hidden);
 if(k==='fecha'){para();fila=[];volta=null;pos=parte=frase=0;est='parado';aviso='';pendente=false;mem.forEach(p=>p.then(u=>URL.revokeObjectURL(u)).catch(()=>{}));mem.clear();abre(false)}
 if(k==='apaga'){para();if(est!=='parado')est='pausado';cfg.chave=cfg.regiao='';salva();abre(true)}
 if(k==='aparelho'){const v=doPt()[0];if(v){solta();cfg.voz=v.voiceURI;salva();pronto()}}});
document.addEventListener('submit',e=>{if(e.target.id==='tts-f'){e.preventDefault();guardaChave($('#tts-c').value)}});
document.addEventListener('change',e=>{if(e.target.id==='tts-v'&&e.target.value){const tocava=est==='tocando'||est==='carregando';para();if(est!=='parado')est='pausado';frase=0;cfg.voz=e.target.value;salva();aviso='';falta='';painel();mostra();if(motor()&&(tocava||pendente)){pendente=false;toca()}}
 if(e.target.id==='tts-r'){cfg.resumo=e.target.checked;salva();if(!cfg.resumo&&parte&&!bloco()){parte=0;if(est==='tocando'||est==='carregando')avanca()}mostra()}});
if('mediaSession'in navigator)for(const [a,f] of [['play',()=>retoma()],['pause',()=>pausa()],['previoustrack',()=>passo(-1)],['nexttrack',()=>passo(1)]])try{navigator.mediaSession.setActionHandler(a,f)}catch{}
if(syn){leVozes();syn.addEventListener&&syn.addEventListener('voiceschanged',leVozes)}addEventListener('pagehide',()=>syn&&syn.cancel());addEventListener('resize',()=>B.hidden||mostra());
window.Voz={trechos,pedacos,fala,car,ordi,get estado(){return{est,pos,parte,seq,fila:fila.length,aviso,lendo:window.lendo||'',trecho:(trechos(atual()||{_t:[]})[parte]||{}).t}}};
})();
