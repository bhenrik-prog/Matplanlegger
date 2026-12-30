{
const CFG=window.MP_CONFIG||{};
const app=document.getElementById('app');
const LS='mp2-state';
const CATS=[['frukt','Frukt og grønt'],['brod','Brød og bakst'],['meieri','Meieri, ost og egg'],['kjott','Kjøtt, fisk og pålegg'],['frys','Frys'],['torr','Pasta, ris og bakevarer'],['herm','Hermetikk, glass og sauser'],['krydder','Krydder og olje'],['drikke','Drikke'],['baby','Baby, hus og hjem'],['annet','Annet']];
const CATN=Object.fromEntries(CATS);
const GUESS=[[/bleie|våtserv|vaskepulver|deo|sjampo|shampoo|tannkrem|papir|truse|sminke/,'baby'],[/frys|frosne|frossen|iskrem/,'frys'],[/melk|fløte|ost|rømme|crème|creme|yoghurt|smør|egg|feta|parmesan/,'meieri'],[/kjøtt|kylling|laks|torsk|fisk|reker|bacon|skinke|salami|pølse|wiener|chorizo|postei|deig|biff|sei|hyse|kolje/,'kjott'],[/brød|rundstyk|lompe|tortilla|loff|baguett|nan|knekkebrød|pizzabunn/,'brod'],[/juice|brus|kaffe|pepsi|saft|vann/,'drikke'],[/pasta|ris$|makaroni|mel$|sukker|müsli|musli|havre|sjokolade|nøtt|frø|rosin|aprikos/,'torr'],[/krydder|salt|pepper|olje|paprikapulver|oregano|karri/,'krydder'],[/saus|tomater|boks|bønner|majo|ketchup|heinz|syltetøy|buljong|kraft|puré|soya|aioli/,'herm'],[/løk|tomat|agurk|salat|paprika|eple|banan|druer|klementin|appelsin|mango|avokado|lime|sitron|gulrot|gulrøtter|potet|brokkoli|sopp|sjampinjong|spinat|bær|hvitløk|ingefær|purre|kål|chili/,'frukt']];
const guess=n=>{const s=n.toLowerCase();for(const[r,c]of GUESS)if(r.test(s))return c;return 'annet'};
/* Kategorier for faste varer i kjøleskapsfanen. Feltet c styrer rekkefølgen i butikken og røres ikke her.
   o.kat finnes bare når noen har valgt kategori selv. Ellers regnes den ut, så varer uten kat (også fra eldre versjoner av appen) havner riktig. */
const KATS=[['palegg','Pålegg'],['gront','Grønnsaker'],['bakst','Bakevarer'],['meieri','Meieri'],['torr','Tørrvarer'],['krydder','Krydder'],['diverse','Diverse']];
const KATN=Object.fromEntries(KATS);
const KGUESS=[[/bleie|serviett|vaske|oppvask|såpe|(^| )deo|sjampo|shampoo|balsam(?!ico)|tann(krem|børste|tråd)|papir|tørkerull|folie|plastpose|søppel|truse|sminke|batteri|lyspære|juice|brus|saft|frossen|frosne|fryst/,'diverse'],
  [/krydder|(^| )salt( |$)|havsalt|(^| )pepper|(paprika|chili|karri|løks?|ingefær)pulver|(^| )(karri|kanel|oregano|timian|kardemomme|gurkemeie|spisskummen)|olje/,'krydder'],
  [/salami|skinke|postei|pålegg|syltetøy|majones|(^| )majo( |$)|kaviar|makrell i tomat|nugatti|nutella|honning|peanøttsmør|servelat|fårepølse|spekemat|italiensk salat|rekesalat|prim( |$)/,'palegg'],
  [/kokosmelk|nudler|müsli|musli|havre|gryn|pasta|spag|makaroni|(^| )ris( |$)|(^| )mel( |$)|(hvete|rug|mais|potet)mel|sukker|gjær|bakepulver|kaffe|(^| )te( |$)|nøtter|rosin|(^| )linser|eddik|balsamico|bønner|hermeti|buljong|puré|ketchup|sennep|saus|sjokolade|kjeks|boks/,'torr'],
  [/tomat/,'gront'],
  [/brød|rundstyk|lompe|lefse|tortilla|loff|baguett|(^| )nan|pizzabunn|boller|horn( |$)/,'bakst']];
const C2K={frukt:'gront',brod:'bakst',meieri:'meieri',torr:'torr',herm:'torr',krydder:'krydder'};
const katOf=o=>{if(KATN[o.kat])return o.kat;const n=norm(o.n);for(const[r,k]of KGUESS)if(r.test(n))return k;return C2K[o.c]||C2K[guess(n)]||'diverse'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N} ,.%/-]/gu,'').replace(/\s+/g,' ').trim();
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const DAYS=['Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag','Søndag'];
const MON=['jan.','feb.','mars','april','mai','juni','juli','aug.','sep.','okt.','nov.','des.'];
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const fd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const monday=d=>addD(d,-((d.getDay()+6)%7));
const TODAYWS=fd(monday(new Date()));
const wsAdd=(ws,n)=>fd(addD(pd(ws),7*n));
const isoWeek=d=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7)};
const wkLabel=ws=>{const s=pd(ws),e=addD(s,6);return `${s.getDate()}. ${s.getMonth()===e.getMonth()?'':MON[s.getMonth()]+' '}til ${e.getDate()}. ${MON[e.getMonth()]}`};
const sumQ=qs=>{const m=new Map(),rest=[];for(const q of qs){const r=/^([\d½,.]+)\s*(.*)$/.exec(q);if(!r){rest.push(q);continue}const n=r[1]==='½'?0.5:parseFloat(r[1].replace('½','.5').replace(',','.'));if(isNaN(n)){rest.push(q);continue}m.set(r[2],(m.get(r[2])||0)+n)}
  return[...[...m].map(([u,n])=>(Number.isInteger(n)?n:String(Math.round(n*10)/10).replace('.',','))+(u?' '+u:'')),...rest].join(' + ')};
const EMPTY={v:2,dishes:[],basics:[],pantry:[],freezer:[],extra:[],checked:{},bought:{},weeks:{},prices:{},pers:3,nid:100};
const fix=s=>{s={...EMPTY,...s};for(const k of['dishes','basics','pantry','freezer','extra'])s[k]=Array.isArray(s[k])?s[k]:[];for(const k of['checked','bought','weeks','prices'])s[k]=s[k]&&typeof s[k]==='object'?s[k]:{};return s};

/* ---------- tilstand og synk ---------- */
let S=null,base=0,queue=[],sb=null,user=null,syncing=false,status='',timer=null,authMsg='',authBusy=false;
/* hid: husholdningen S hører til. hh: svaret fra household_info, null til det er hentet. hs: '' | 'ok' | 'none' (ingen husholdning) | 'err'.
   ep øker hver gang bruker eller husholdning byttes, så svar som kommer for sent aldri havner hos feil husholdning. */
let hid=null,hh=null,hs='',ep=0,starting=false,ch=null,chN=0;
const IK='mp2-invite',rm=k=>{try{localStorage.removeItem(k)}catch(e){}};
let ui={tab:'uke',ws:TODAYWS,listW:null,open:null,confirm:null,copy:null};
try{Object.assign(ui,JSON.parse(localStorage.getItem('mp2-ui')||'{}'));ui.confirm=null;ui.copy=null}catch(e){}
if(ui.ws<wsAdd(TODAYWS,-8))ui.ws=TODAYWS;
const saveUi=()=>{try{localStorage.setItem('mp2-ui',JSON.stringify({tab:ui.tab,ws:ui.ws,listW:ui.listW}))}catch(e){}};
const cache=()=>{try{localStorage.setItem(LS,JSON.stringify({S,base,uid:user?.id||null,hid}))}catch(e){}};
const nid=(s,p)=>p+(s.nid=(s.nid||100)+1);
function dropMem(){ep++;clearTimeout(timer);clearTimeout(pushT);S=null;base=0;queue=[];syncing=starting=false;hid=hh=null;hs='';pick=null;pushDone=0;status='';
  Object.assign(ui,{open:null,confirm:null,copy:null,move:null,edit:null,hus:null,form:null,husMsg:'',pushMsg:'',refreshMsg:''});if(ch){sb.removeChannel(ch);ch=null}}
/* Fjerner alt som er lagret om husholdningen på denne telefonen. */
function wipe(){dropMem();rm(LS);rm(PK);navigator.serviceWorker?.getRegistration().then(r=>r?.getNotifications()).then(a=>a?.forEach(n=>n.close())).catch(()=>{})}
/* Tar i bruk den lagrede kopien bare hvis den tilhører brukeren som logger inn. Kopier uten hid er fra før det fantes flere husholdninger. */
function adopt(u){dropMem();let c=null;try{c=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
  if(c?.S&&c.uid===u.id){S=fix(c.S);base=c.base||0;hid=c.hid||CFG.stateId||'hjem'}else wipe();
  user=u;return startSync()}
function act(fn){if(!S)return;const before=pushOn()?pushSnap():null;try{fn(S)}catch(e){console.error(e)}if(before)pushTrack(before);S.updated=new Date().toISOString();queue.push(fn);cache();ui.confirm=null;render();
  if(sb&&user){status='Lagrer …';clearTimeout(timer);timer=setTimeout(sync,600)}else{queue=[]}}
async function fetchRemote(){const{data,error}=await sb.from('app_state').select('data,version').eq('id',hid).maybeSingle();if(error)throw error;return data}
async function sync(){
  if(syncing||!queue.length||!hid)return;syncing=true;const e0=ep;
  try{for(let tries=0;tries<4&&queue.length;tries++){
    const sent=queue.length;
    const{data,error}=await sb.from('app_state').update({data:S,version:base+1,updated_at:new Date().toISOString()}).eq('id',hid).eq('version',base).select('version');
    if(e0!==ep)return;
    if(error)throw error;
    if(data&&data.length){base=data[0].version;queue=queue.slice(sent);status='Lagret';continue}
    const r=await fetchRemote();if(e0!==ep)return;if(!r){syncing=false;setTimeout(startSync);return}
    let s=fix(r.data);for(const f of queue){try{f(s)}catch(e){}}S=s;base=r.version;
  }
  if(queue.length)status='Kunne ikke lagre, prøver igjen snart';
  }catch(e){if(e0!==ep)return;status=navigator.onLine===false?'Frakoblet. Lagres når du er på nett igjen':'Kunne ikke lagre: '+(e.message||e)}
  syncing=false;cache();render();
  if(queue.length)setTimeout(sync,5000);
}
async function pull(){if(!sb||!user||queue.length||syncing||hs==='none')return;if(!hh)return startSync();const e0=ep;try{const r=await fetchRemote();if(e0!==ep||queue.length||syncing)return;if(!r)return startSync();if(r.version!==base){S=fix(r.data);base=r.version;cache();render()}}catch(e){}}
/* ---------- push-varsel når handlelisten endres ---------- */
const PK='mp2-push-pending',PUSHW=()=>[0,1,2,3,4].map(i=>wsAdd(TODAYWS,i));
let pushSub=null,pushT=null,pushDone=0,tok=null;
const pushOn=()=>!!(sb&&user);
const pushSnap=()=>{const m=new Map();try{for(const it of buildList(PUSHW()).out)m.set(it.key,it.n)}catch(e){}return m};
const pushPend=()=>{try{return JSON.parse(localStorage.getItem(PK)||'null')}catch(e){return null}};
function pushTrack(before){const after=pushSnap(),p=pushPend()||{a:{},r:{},d:0};
  for(const[k,n]of after)if(!before.has(k)){if(p.r[k])delete p.r[k];else p.a[k]=n}
  if(pushDone){p.d+=pushDone;pushDone=0}
  else for(const[k,n]of before)if(!after.has(k)){if(p.a[k])delete p.a[k];else p.r[k]=n}
  if(!Object.keys(p.a).length&&!Object.keys(p.r).length&&!p.d){try{localStorage.removeItem(PK)}catch(e){}return}
  try{localStorage.setItem(PK,JSON.stringify(p))}catch(e){}
  clearTimeout(pushT);pushT=setTimeout(()=>pushFlush(false),90000)}
/* Sender én samlet beskjed: 1,5 min etter siste endring, eller med en gang appen lukkes. */
async function pushFlush(closing){clearTimeout(pushT);const p=pushPend(),e0=ep;if(!p||!pushOn()||!hh||!tok)return;
  try{localStorage.removeItem(PK)}catch(e){}
  const body=JSON.stringify({action:'changed',added:Object.values(p.a),removed:Object.values(p.r),done:p.d});
  try{const r=await fetch(CFG.supabaseUrl+'/functions/v1/varsle',{method:'POST',keepalive:closing,headers:{'Content-Type':'application/json',apikey:CFG.supabaseKey,Authorization:'Bearer '+tok},body});if(!r.ok&&r.status!==403)throw new Error(r.status)}
  catch(e){if(!closing&&e0===ep){const q=pushPend()||{a:{},r:{},d:0};Object.assign(q.a,p.a);Object.assign(q.r,p.r);q.d+=p.d;try{localStorage.setItem(PK,JSON.stringify(q))}catch(_){}pushT=setTimeout(()=>pushFlush(false),60000)}}}
async function varsle(body){const{data,error}=await sb.functions.invoke('varsle',{body});
  if(error){let m=error.message;try{const j=await error.context?.json?.();if(j?.error)m=j.error}catch(e){}throw new Error(m)}if(data?.error)throw new Error(data.error);return data}
const b64u=s=>{const b=atob((s+'==='.slice((s.length+3)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const canPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&location.protocol==='https:';
async function pushInit(){if(!canPush||!pushOn())return;try{const reg=await navigator.serviceWorker.ready;pushSub=await reg.pushManager.getSubscription();
  if(pushSub&&Notification.permission==='granted')varsle({action:'subscribe',sub:pushSub.toJSON()}).catch(()=>{});render()}catch(e){}}
async function pushEnable(){ui.pushMsg='Slår på …';render();
  try{const perm=await Notification.requestPermission();
    if(perm!=='granted')throw new Error(perm==='denied'?'Varsler er avslått. Slå dem på i Innstillinger på telefonen.':'Varsler ble ikke slått på.');
    const reg=await navigator.serviceWorker.ready;const{key}=await varsle({action:'key'});
    let sub=await reg.pushManager.getSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(key)});
    await varsle({action:'subscribe',sub:sub.toJSON()});pushSub=sub;ui.pushMsg='Varsler er på. Trykk Send testvarsel for å sjekke.'}
  catch(e){ui.pushMsg='Feil: '+(e.message||e)}render()}
async function pushDisable(){try{if(pushSub){const ep=pushSub.endpoint;await pushSub.unsubscribe();await varsle({action:'unsubscribe',endpoint:ep})}ui.pushMsg='Varsler er slått av på denne telefonen.'}catch(e){ui.pushMsg='Feil: '+(e.message||e)}pushSub=null;render()}
async function pushTest(){ui.pushMsg='Sender …';render();try{const d=await varsle({action:'test'});ui.pushMsg=d.sent?'Testvarsel sendt. Det kommer om noen sekunder.':'Fant ikke denne telefonen. Slå varsler av og på igjen.'}catch(e){ui.pushMsg='Feil: '+(e.message||e)}render()}
function vPush(){if(!pushOn())return '';let t,btn='';
  if(!canPush)t=isIOS&&!standalone?'På iPhone må appen ligge på Hjem-skjermen: trykk Del i Safari og velg «Legg til på Hjem-skjerm». Åpne den derfra og slå på varsler her.':'Denne nettleseren støtter ikke varsler.';
  else if(Notification.permission==='denied')t='Varsler er avslått for appen. Slå dem på i Innstillinger på telefonen (Varslinger, Matplan).';
  else if(pushSub&&Notification.permission==='granted'){t='Varsler er på. Du får beskjed når den andre endrer handlelisten.';btn=`<button class="btn sm" data-act="pushtest">Send testvarsel</button><button class="btn sm" data-act="pushoff">Slå av</button>`}
  else{t='Få beskjed på telefonen når den andre legger til eller fjerner noe på handlelisten.';btn=`<button class="btn sm pri" data-act="pushon">Slå på varsler</button>`}
  return `<div class="card"><b>Varsel på telefonen</b><div class="muted">${esc(t)}</div>${btn?`<div class="btns">${btn}</div>`:''}${ui.pushMsg?`<div class="muted" aria-live="polite">${esc(ui.pushMsg)}</div>`:''}</div>`}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&pushPend())pushFlush(true)});
addEventListener('pagehide',()=>{if(pushPend())pushFlush(true)});

async function startSync(){
  if(starting||!user)return;starting=true;let e0=ep;status='Henter …';render();
  try{
    let{data:info,error}=await sb.rpc('household_info');if(e0!==ep)return;
    /* Databasen er ikke oppdatert med husholdninger.sql ennå: bruk den ene felles raden som før. */
    if(error?.code==='PGRST202'){info={id:CFG.stateId||'hjem',legacy:true};error=null}
    if(error)throw error;
    if(!info){wipe();hs='none';return render()}
    if(info.id!==hid){wipe();e0=ep;starting=true;hid=info.id}
    const r=await fetchRemote();if(e0!==ep)return;hh=info;hs='ok';
    if(!r){S=S||fix({});status='Fant ingen data for husholdningen.'}
    else{let s=fix(r.data);for(const f of queue){try{f(s)}catch(e){}}S=s;base=r.version;status='';usedInvite()}
  }catch(e){if(e0!==ep)return;status='Kunne ikke hente: '+(e.message||e)+(S?' (viser lagret kopi)':'');hs=S?'ok':'err'}
  starting=false;if(S)cache();render();if(!hh)return;
  if(queue.length)sync();pushInit();if(pushPend())pushFlush(false);
  if(ch)sb.removeChannel(ch);const id=hid;
  ch=sb.channel('state-'+(++chN)).on('postgres_changes',{event:'UPDATE',schema:'public',table:'app_state',filter:'id=eq.'+id},p=>{const n=p.new;if(n&&n.id===id&&id===hid&&n.version>base&&!queue.length&&!syncing){S=fix(n.data);base=n.version;cache();render()}}).subscribe();
}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pull()});
addEventListener('online',()=>{if(user&&!hh)startSync();else if(queue.length)sync();else pull()});

/* ---------- beregninger ---------- */
const dish=id=>S.dishes.find(d=>d.id===id);
const week=ws=>S.weeks[ws]||[null,null,null,null,null,null,null];
const fzFor=name=>{const n=norm(name);return S.freezer.find(f=>f.qty>0&&new RegExp('(^|[ ,])'+reEsc(norm(f.n))+'($|[ ,])').test(n))};
const fzDish=d=>d.ings.map(g=>fzFor(g.n)).filter(Boolean);
/* ---------- priser ---------- */
const U={g:['g',1],gram:['g',1],kg:['g',1000],hg:['g',100],ml:['ml',1],cl:['ml',10],dl:['ml',100],l:['ml',1000],liter:['ml',1000],ss:['ml',15],ts:['ml',5],stk:['stk',1],fedd:['stk',1],
  pk:['pk',1],pakke:['pk',1],pakker:['pk',1],boks:['pk',1],bokser:['pk',1],pose:['pk',1],poser:['pk',1],beger:['pk',1],glass:['pk',1],flaske:['pk',1],potte:['pk',1],bunt:['pk',1],brett:['pk',1],'porsj.':['g',90],porsj:['g',90],porsjon:['g',90],porsjoner:['g',90]};
const parseQ=q=>{const r=/^\s*(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|½)\s*([\p{L}.]*)/u.exec(String(q||''));if(!r)return null;let n;
  if(r[1]==='½')n=.5;else if(r[1].includes('/')){const[a,b]=r[1].split('/').map(Number);n=a/b}else n=parseFloat(r[1].replace(',','.'));
  const u=U[(r[2]||'stk').toLowerCase()]||U[(r[2]||'').toLowerCase().replace(/\.$/,'')];if(!u||!(n>0))return null;return{n:n*u[1],b:u[0]}};
const packOf=p=>{if(!p||!(p.weight>0))return null;const u=U[p.weightUnit];return u?{n:p.weight*u[1],b:u[0]}:null};
const priceOf=name=>S.prices?.[norm(name)];
/* need: {n,b} eller null. whole=true runder opp til hele pakker. */
function cost(need,p,whole){if(!p||p.price==null)return null;if(!need)return whole?p.price:null;
  if(need.b==='pk')return Math.ceil(need.n-1e-9)*p.price;const pk=packOf(p);
  if(!pk){return need.b==='stk'?(whole?Math.ceil(need.n):need.n)*p.price:null}
  if(pk.b!==need.b)return null;const f=need.n/pk.n;return(whole?Math.max(1,Math.ceil(f-1e-9)):f)*p.price}
function dishCost(d){let sum=0,ok=0,miss=0;for(const g of d.ings){const p=priceOf(g.n),need=parseQ(g.q);
  if(!g.q&&S.pantry.some(x=>norm(x.n)===norm(g.n)))continue;
  const c=cost(need,p,false);if(c==null)miss++;else{sum+=c;ok++}}return{sum,ok,miss}}
const kr=n=>n==null?'':(n>=100?Math.round(n):Math.round(n*10)/10).toLocaleString('no-NO')+' kr';
const listCost=it=>{const p=priceOf(it.n);if(!p)return null;if(it.qs){const by={};let any=false;for(const q of it.qs){const r=parseQ(q);if(r){by[r.b]=(by[r.b]||0)+r.n;any=true}}
  if(!any)return p.price;let t=0;for(const[b,n]of Object.entries(by)){const c=cost({n,b},p,true);if(c==null)return p.price;t+=c}return t}
  return it.key[0]==='z'?(parseInt(it.q)||1)*p.price:p.price};
let pick=null;/* {k,name,q,res,busy,err} */
async function kassal(body){if(!sb||!user)throw new Error('Logg inn for å hente priser');const{data,error}=await sb.functions.invoke('kassal',{body});
  if(error){let m=error.message;try{const j=await error.context?.json?.();if(j?.error)m=j.error}catch(e){}throw new Error(m)}if(data?.error)throw new Error(data.error);return data}
async function doSearch(q){if(!pick)return;pick.q=q;pick.busy=true;pick.err='';render();
  try{const d=await kassal({action:'search',q});if(pick&&pick.q===q){const all=(d.items||[]).map(p=>({...p,rel:relevance(q,p.name)}));pick.all=all;pick.res=all.filter(p=>p.rel>0).sort((a,b)=>b.rel-a.rel||(a.unitPrice??1e9)-(b.unitPrice??1e9))}}catch(e){if(pick)pick.err=e.message}
  if(pick){pick.busy=false;render()}}
const NOISE=['burger','pizza','baguett','baguette','salat','suppe','gryte','wrap','sandwich','pai','paté','postei','snacks','chips','kake','kjeks','saus','dressing','marinert','ferdigrett','middag','lasagne','taco','spread','smørepålegg','pålegg','godteri','sjokolade','is','yoghurt','juice','drikk','smoothie','krydder','buljong','fond','pulver','mix','miks','topping','barnemat','grøt','fylt','fylling','kaker','boller','røre'];
const words=s=>norm(s).replace(/[^\p{L}\p{N} ]/gu,' ').split(' ').filter(Boolean);
function relevance(q,name){const qw=words(q).filter(w=>w.length>1&&!['eller','og','med','i','fersk','frisk'].includes(w));const nw=words(name);if(!qw.length||!nw.length)return 0;
  const hit=w=>nw.findIndex(x=>x===w||(x.startsWith(w)&&x.length-w.length<=3)||(w.startsWith(x)&&w.length-x.length<=2&&x.length>2));
  const loose=w=>nw.findIndex(x=>x.length>w.length+2&&(x.startsWith(w)||x.endsWith(w)));
  let sc=0;for(const w of qw){const i=hit(w);if(i>=0){sc+=i===0?4:i<=2?2:1;continue}const j=loose(w);if(j<0)return 0;sc+=j===0?2:1}
  for(const n of NOISE)if(!qw.includes(n)&&(n.includes(' ')?norm(name).includes(n):nw.some(x=>x===n||x.endsWith(n)&&x.length>n.length+2)))sc-=4;
  return sc}
const age=d=>{const t=Date.parse(d);return isNaN(t)?null:Math.floor((Date.now()-t)/864e5)};
const fmtDate=d=>{const t=new Date(d);return isNaN(t)?'':`${t.getDate()}. ${MON[t.getMonth()]} ${t.getFullYear()}`};
function vPick(k,name){
  if(!pick||pick.k!==k)return '';const cur=S.prices[k];
  let h=`<div class="pick"><form class="form" data-form="pick"><input type="text" id="pickq" value="${esc(pick.q)}" aria-label="Søk etter vare" autocomplete="off"><button class="btn pri">Søk</button></form>`;
  if(cur)h+=`<div class="muted">Koblet til: ${esc(cur.name)}${cur.store?' · '+esc(cur.store):''} · ${kr(cur.price)} <button type="button" class="link" data-act="unprice" data-k="${esc(k)}">fjern</button></div>`;
  if(pick.busy)h+=`<p class="muted">Henter priser …</p>`;
  if(pick.err)h+=`<p class="err">${esc(pick.err)}</p>`;
  if(pick.res){const fresh=pick.res.filter(p=>{const a=age(p.date);return a!=null&&a<=60}),old=pick.res.length-fresh.length;
    const show=pick.showOld?pick.res:fresh;
    if(!pick.res.length&&!pick.busy)h+=`<p class="muted">Fant ingen varer som passer til «${esc(pick.q)}». Prøv et annet eller mer presist søkeord, f.eks. «reker i skall» eller «kokte reker».</p>`;
    else if(!fresh.length&&!pick.showOld)h+=`<p class="muted">Ingen ferske priser for dette søket. Prøv et annet søkeord.</p>`;
    if(old)h+=`<p class="muted">${pick.showOld?'Viser også':'Skjuler'} ${old} priser eldre enn 2 måneder. <button type="button" class="link" data-act="toggleold">${pick.showOld?'Skjul dem':'Vis dem'}</button></p>`;
    h+=show.slice(0,15).map(p=>{const i=pick.res.indexOf(p);const a=age(p.date);return `<button type="button" class="res" data-act="setprice" data-i="${i}"><span class="grow"><b>${esc(p.name)}</b><small>${esc([p.brand,p.weight?p.weight+' '+(p.weightUnit||''):'' ,p.store].filter(Boolean).join(' · '))}</small>${a!=null&&a>45?`<small class="old">Pris fra ${esc(fmtDate(p.date))}</small>`:''}</span><span class="pr"><b>${kr(p.price)}</b>${p.unitPrice?`<small>${kr(p.unitPrice)}/${p.weightUnit==='stk'?'stk':(p.weightUnit==='ml'||p.weightUnit==='l'||p.weightUnit==='cl'||p.weightUnit==='dl')?'l':'kg'}</small>`:''}</span></button>`}).join('')}
  return h+`<button type="button" class="btn sm" data-act="closepick">Lukk</button></div>`;
}
const chip=(name)=>{if(!sb)return '';const k=norm(name),p=S.prices[k];return `<button type="button" class="pchip${p?' on':''}" data-act="openpick" data-k="${esc(k)}" data-n="${esc(name)}" aria-label="${p?'Endre pris for ':'Finn pris for '}${esc(name)}">${p?kr(p.price):'Finn pris'}</button>`};
/* Status på faste varer: bare Trenger setter varen på handlelisten. Tomt er kun en merking, men holder ikke varen unna når en rett trenger den.
   Trenger lagres som lite og Tomt som tom. Verdien tomt er fra eldre versjoner, der den betydde «på listen», så den vises og virker som Trenger. */
const STATUS=[['har','Har'],['tom','Tomt'],['lite','Trenger']];
const stOf=o=>o.s==='har'||o.s==='tom'?o.s:'lite',isNeed=o=>stOf(o)==='lite',WHY='Fast vare, trengs';
/* Ny status gjør et gammelt kryss ugyldig, ellers ville varen dukket opp på listen som allerede lagt i kurven. */
const setStatus=(s,kind,id,v)=>{const o=s[kind].find(x=>x.id===id);if(!o)return;if(o.s!==v){delete s.checked[kind[0]+':'+id];delete s.checked['g:'+norm(o.n)]}o.s=v};
/* Et kryss setter faste varer med samme navn til Har med en gang. Statusen de hadde huskes i krysset (was), så varen blir stående
   avkrysset på listen til «Ferdig handlet», og så et kryss kan angres. Eldre versjoner lagrer bare true. */
const kid=(kind,o)=>kind[0]+':'+o.id;
function setCheck(s,key,on){const cur=s.checked[key];
  if(!on){for(const[id,st]of Object.entries(cur?.was||{})){const o=s[id[0]==='b'?'basics':'pantry'].find(x=>x.id===id.slice(2));if(o&&o.s==='har')o.s=st}delete s.checked[key];return}
  if(cur?.was)return;const was={},t=key[0],id=key.slice(2);
  const src={b:s.basics,p:s.pantry,x:s.extra}[t]?.find(x=>x.id===id),n=t==='g'?id:src?norm(src.n):null;
  if(n!=null)for(const kind of['basics','pantry'])for(const o of s[kind])if(norm(o.n)===n&&o.s!=='har'){was[kid(kind,o)]=o.s||'lite';o.s='har'}
  s.checked[key]={was}}
/* Statusen listen på linjen key skal bygges av. */
const lineSt=(kind,o,key)=>stOf({s:S.checked[key]?.was?.[kid(kind,o)]||o.s});
function buildList(weeks){
  const pan=new Map(S.pantry.map(p=>[norm(p.n),p]));
  const needs=k=>['basics','pantry'].some(kind=>S[kind].some(o=>norm(o.n)===k&&lineSt(kind,o,'g:'+k)==='lite'));
  const out=[],home=[],fz=[],agg=new Map();let bought=0;
  for(const ws of weeks)week(ws).forEach(id=>{const d=dish(id);if(!d)return;d.ings.forEach(g=>{const k=norm(g.n);if(S.bought[ws]?.[k]){bought++;return}
    if(!agg.has(k))agg.set(k,{n:g.n,c:g.c||guess(g.n),q:[],why:[],ws:new Set()});const a=agg.get(k);if(g.q)a.q.push(g.q);if(!a.why.includes(d.name))a.why.push(d.name);a.ws.add(ws)})});
  for(const[k,a]of agg){const it={key:'g:'+k,k,n:a.n,c:a.c,q:sumQ(a.q),qs:a.q,why:'Til '+a.why.join(', '),ws:[...a.ws]};const p=pan.get(k),f=fzFor(a.n),m=needs(k);
    if(f){fz.push({...it,fid:f.id,fn:f.n,fq:f.qty,fs:f.size});if(m)out.push({...it,why:it.why+'. '+WHY});else if(a.why.length>f.qty)out.push({...it,why:it.why+`. Fryseren har bare ${f.qty} × ${f.size||'pk'}, kjøp resten`})}else if(p&&lineSt('pantry',p,'g:'+k)==='har'&&!m)home.push({...it,pid:p.id});else out.push(m?{...it,why:it.why+'. '+WHY}:it)}
  S.basics.filter(b=>lineSt('basics',b,'b:'+b.id)==='lite').forEach(b=>{if(!agg.has(norm(b.n)))out.push({key:'b:'+b.id,n:b.n,c:b.c,q:'',why:WHY})});
  S.pantry.filter(p=>lineSt('pantry',p,'p:'+p.id)==='lite'&&!agg.has(norm(p.n))).forEach(p=>out.push({key:'p:'+p.id,n:p.n,c:p.c,q:'',why:WHY}));
  S.freezer.filter(f=>(f.min||0)>f.qty).forEach(f=>out.push({key:'z:'+f.id,n:f.n,c:f.c||'frys',q:`${f.min-f.qty} × ${f.size||'pk'}`,why:`Til fryseren, ${f.qty} igjen. Se etter tilbud`}));
  S.extra.forEach(x=>out.push({key:'x:'+x.id,n:x.n,c:x.c,q:'',why:'',extra:x.id}));
  const order=Object.fromEntries(CATS.map(([k],i)=>[k,i]));
  out.sort((a,b)=>(order[a.c]??99)-(order[b.c]??99)||a.n.localeCompare(b.n,'no'));
  return{out,home,fz,bought};
}
/* ---------- navnebytte ---------- */
const isFish=n=>/fisk|laks|ørret|torsk|sei|hyse|reker|kolje/i.test(n);
/* Handlinger spilles av på nytt etter en konflikt, så både id og navn må stemme for å være sikker på at det er samme rett. */
const findDish=(s,id,name)=>s.dishes.find(d=>d.id===id&&d.name===name)||s.dishes.find(d=>d.name===name);
/* Ukemenyen peker på id-en, så bare navnet endres. Har den andre alt gitt retten nytt navn, gjelder det. */
function renameDish(s,id,from,to){const d=findDish(s,id,from);if(!d)return;if(!!d.fisk===isFish(from))d.fisk=isFish(to);d.name=to}
const fold=n=>n.normalize('NFD').replace(/\p{M}/gu,'');
/* Navnet er også nøkkelen til pris, kryss på handlelisten og det som er handlet, så de må følge med til det nye navnet.
   Kryss og handlet følger ikke med når en annen planlagt rett alt trenger varen med det nye navnet. Da ville den blitt borte fra listen. */
function renameIng(s,id,dname,i,from,to){
  const d=findDish(s,id,dname)||s.dishes.find(x=>x.id===id),g=d&&(d.ings[i]?.n===from?d.ings[i]:d.ings.find(x=>x.n===from));if(!g)return;
  const a=norm(from),b=norm(to),c=guess(to);
  if(c!=='annet'&&(!g.c||g.c===guess(from)))g.c=c;
  g.n=to;if(a===b)return;
  const p=s.prices[a];if(p&&!s.prices[b]&&relevance(fold(to),fold(p.name||''))>0)s.prices[b]={...p};
  const wss=Object.keys(s.weeks).filter(w=>s.weeks[w].includes(d.id)),others=w=>s.weeks[w].some(x=>s.dishes.find(y=>y.id===x)?.ings.some(z=>z!==g&&norm(z.n)===b));
  for(const w of wss)if(s.bought[w]?.[a]&&!others(w))s.bought[w][b]=true;
  const now=w=>w>=wsAdd(TODAYWS,-1),ck=s.checked['g:'+a];
  if(ck&&!s.checked['g:'+b]&&wss.some(now)&&!Object.keys(s.weeks).some(w=>now(w)&&others(w)))s.checked['g:'+b]=ck;
  if(ck&&!s.dishes.some(x=>x.ings.some(z=>norm(z.n)===a)))delete s.checked['g:'+a];
}
/* ui.edit: {id,i,from,val}. i er null når det er navnet på retten som endres. */
const editIx=d=>{const e=ui.edit;return !e||e.id!==d.id||e.i==null?-1:d.ings[e.i]?.n===e.from?e.i:d.ings.findIndex(g=>g.n===e.from)};
const editForm=(cls,label)=>`<form class="form edit ${cls}" data-form="edit"><input type="text" id="editname" value="${esc(ui.edit.val)}" aria-label="${esc(label)}" autocomplete="off" enterkeyhint="done"><button class="btn pri">Lagre</button><button type="button" class="btn" data-act="canceledit">Avbryt</button></form>`;
const listWeeks=()=>{let w=(ui.listW||[]).filter(x=>x>=wsAdd(TODAYWS,-1));if(!w.length)w=[TODAYWS];return w.sort()};

/* ---------- visninger ---------- */
const P=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icon={uke:P('<rect x="4" y="5" width="16" height="15" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="2"/>'),liste:P('<path d="M3 5h2l2.5 11h11L21 8H7" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="9" cy="20" r="1.6" fill="currentColor"/><circle cx="17" cy="20" r="1.6" fill="currentColor"/>'),lager:P('<rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M5 10h14M9 6v2M9 13v3" stroke="currentColor" stroke-width="2"/>'),fryser:P('<path d="M12 2v20M4 7l16 10M20 7L4 17M9 4l3 2 3-2M9 20l3-2 3 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'),retter:P('<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 6 0 8v10" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>')};
const TABS=[['uke','Ukemeny'],['liste','Handle'],['lager','Kjøleskap'],['fryser','Fryser'],['retter','Retter']];

function vUke(){
  const ws=ui.ws,st=pd(ws),days=week(ws);
  const low=[...S.basics,...S.pantry].filter(isNeed);const L=buildList(listWeeks());const left=L.out.filter(i=>!S.checked[i.key]).length;
  let h=`<div class="weeknav"><button class="btn icon" data-act="wk" data-v="-1" aria-label="Forrige uke">‹</button><div class="grow center"><h2>Uke ${isoWeek(st)}</h2><div class="muted">${wkLabel(ws)}${ws===TODAYWS?' · denne uka':ws===wsAdd(TODAYWS,1)?' · neste uke':''}</div></div><button class="btn icon" data-act="wk" data-v="1" aria-label="Neste uke">›</button></div>`;
  h+=`<div class="strip scroll" role="tablist">`;
  for(let i=-1;i<=8;i++){const w=wsAdd(TODAYWS,i);const n=week(w).filter(Boolean).length;h+=`<button class="chip${w===ws?' on':''}" data-act="goto" data-v="${w}"${w===ws?' aria-current="true"':''}><b>Uke ${isoWeek(pd(w))}</b><span>${n}/7</span></button>`}
  h+=`</div>`;
  const opts=id=>`<option value="">Ingen plan</option><option value="rest"${id==='rest'?' selected':''}>Rester eller ute</option>`+S.dishes.slice().sort((a,b)=>a.name.localeCompare(b.name,'no')).map(d=>`<option value="${esc(d.id)}"${d.id===id?' selected':''}>${esc(d.name)}</option>`).join('');
  h+=days.map((id,i)=>{const d=addD(st,i),today=fd(d)===fd(new Date());const di=dish(id);const f=di?fzDish(di):[];
    return `<div class="row${today?' today':''}"><div class="day"><b>${DAYS[i]}</b><small>${d.getDate()}. ${MON[d.getMonth()]}${today?' · i dag':''}</small></div><div class="grow"><select id="day-${ws}-${i}" data-act="day" data-i="${i}" aria-label="Middag ${DAYS[i]}">${opts(id)}</select>${f.length?`<small class="fz">Fra fryseren: ${f.map(x=>esc(x.n)).join(', ')}</small>`:''}${sb&&di&&dishCost(di).ok?`<small class="muted">ca. ${kr(dishCost(di).sum)}</small>`:''}</div></div>`}).join('');
  if(sb){let t=0,n=0;days.forEach(id=>{const d=dish(id);if(d){const c=dishCost(d);if(c.ok){t+=c.sum;n++}}});if(n)h+=`<div class="total"><b>Ukas middager: ca. ${kr(t)}</b><span class="muted"> · ${n} retter med pris</span></div>`}
  h+=`<div class="btns"><button class="btn pri" data-act="suggest">Foreslå de tomme dagene</button><button class="btn" data-act="copyprev">Kopier forrige uke</button><button class="btn" data-act="clearweek">${ui.confirm==='clearweek'?'Trykk igjen for å tømme':'Tøm uka'}</button></div>`;
  h+=`<div class="card${low.length?' alert':''}"><b>${left} varer på handlelisten</b>`+(low.length?`<div class="muted">Trengs: ${low.map(b=>esc(b.n)).join(', ')}</div>`:'')+`<div class="btns"><button class="btn sm pri" data-act="tab" data-v="liste">Åpne handlelisten</button></div></div>`;
  h+=`<p class="muted">Sveip til siden eller bruk pilene for å bla mellom ukene. Foreslå bruker det som ligger i fryseren først.</p>`;
  return h;
}
function vListe(){
  const W=listWeeks(),L=buildList(W);
  const tot=L.out.length,done=L.out.filter(i=>S.checked[i.key]).length;
  let h=`<h2>Handleliste</h2><div class="muted">Handler for:</div><div class="strip scroll">`;
  for(let i=0;i<=4;i++){const w=wsAdd(TODAYWS,i),on=W.includes(w);h+=`<button class="chip${on?' on':''}" data-act="lw" data-v="${w}" aria-pressed="${on}"><b>Uke ${isoWeek(pd(w))}</b><span>${week(w).filter(x=>x&&x!=='rest').length} middager</span></button>`}
  let tc=0,miss=0;if(sb)for(const it of L.out){if(S.checked[it.key])continue;const c=listCost(it);if(c==null)miss++;else tc+=c}
  h+=`</div>${sb?(tc>0?`<div class="total"><b>Ca. ${kr(tc)}</b> igjen å handle${miss?`<span class="muted"> · ${miss} varer uten pris</span>`:''}</div>`:`<p class="muted">Trykk «Finn pris» på en vare for å se hva handelen koster.</p>`):''}<div class="muted">${done} av ${tot} i kurven</div><div class="bar"><i style="width:${tot?Math.round(done/tot*100):0}%"></i></div>`;
  h+=`<form class="form" data-form="extra"><input type="text" id="newextra" placeholder="Legg til noe, f.eks. bleier" aria-label="Ny vare" autocomplete="off"><button class="btn pri">Legg til</button></form>`;
  let cur='';
  for(const it of L.out){if(it.c!==cur){cur=it.c;h+=`<div class="cat">${esc(CATN[cur]||'Annet')}</div>`}
    const on=!!S.checked[it.key];
    const pc=sb?listCost(it):null;
    h+=`<div class="item${on?' done':''}"><label class="grow"><input type="checkbox" data-act="check" data-k="${esc(it.key)}"${on?' checked':''}><span class="grow"><span class="nm">${esc(it.n)}</span>${it.q?` <span class="q">${esc(it.q)}</span>`:''}${it.why?`<span class="why">${esc(it.why)}</span>`:''}</span></label>${sb?(pc!=null?`<button type="button" class="pchip on" data-act="openpick" data-k="${esc(norm(it.n))}" data-n="${esc(it.n)}">${kr(pc)}</button>`:chip(it.n)):''}${it.extra?`<button type="button" class="x" data-act="delextra" data-id="${esc(it.extra)}" aria-label="Fjern ${esc(it.n)}">×</button>`:''}</div>${vPick(norm(it.n),it.n)}`}
  if(L.bought)h+=`<p class="muted">${L.bought} ingredienser til disse ukene er allerede handlet. <button class="btn sm" data-act="unbuy">Vis dem igjen</button></p>`;
  if(!tot)h+=`<p class="muted">Listen er tom. Velg middager på Ukemeny eller merk varer som Trenger.</p>`;
  if(L.fz.length){h+=`<h2>Ta fra fryseren</h2><p class="muted">Dette har dere i fryseren. Trykk Tatt ut når dere tar det fram, så telles det ned.</p>`;
    h+=L.fz.map(i=>`<div class="row"><span class="grow">${esc(i.n)} <span class="q muted">${esc(i.q)}</span><small class="why">${esc(i.fn)}: ${i.fq} × ${esc(i.fs||'pk')} i fryseren</small></span><button class="btn sm" data-act="takeout" data-id="${esc(i.fid)}" data-k="${esc(i.k)}" data-ws="${esc(i.ws.join(','))}">Tatt ut</button></div>`).join('')}
  if(L.home.length){h+=`<h2>Har dere dette hjemme?</h2><p class="muted">Står som Har under Kjøleskap. Trykk Mangler hvis det må kjøpes.</p>`;
    h+=L.home.map(i=>`<div class="row"><span class="grow">${esc(i.n)} <span class="q muted">${esc(i.q)}</span></span><button class="btn sm" data-act="missing" data-id="${esc(i.pid)}">Mangler</button></div>`).join('')}
  h+=`<div class="btns"><button class="btn pri" data-act="done">${ui.confirm==='done'?'Trykk igjen for å bekrefte':'Ferdig handlet'}</button><button class="btn" data-act="copy">Kopier listen</button></div>`;
  h+=`<p class="muted">Faste varer blir Har når du krysser dem av. Ferdig handlet fjerner det som er krysset av og fyller opp fryseren.</p>`;
  if(ui.copy)h+=`<p class="muted">${esc(ui.copyMsg||'')}</p><textarea readonly aria-label="Listen som tekst">${esc(ui.copy)}</textarea>`;
  return h+vPush();
}
const seg=(kind,o)=>`<div class="seg" role="group" aria-label="Status ${esc(o.n)}">${STATUS.map(([v,t])=>`<button class="${v}" aria-pressed="${stOf(o)===v}" data-act="status" data-kind="${kind}" data-id="${esc(o.id)}" data-v="${v}">${t}</button>`).join('')}</div>`;
function vLager(){
  const opts=sel=>KATS.map(([k,t])=>`<option value="${k}"${k===sel?' selected':''}>${t}</option>`).join('');
  const fast=([kind,o])=>{const open=ui.move===o.id;return `<div class="row"><button type="button" class="grow name" data-act="move" data-id="${esc(o.id)}" aria-expanded="${open}" aria-label="${esc(o.n)}, bytt kategori">${esc(o.n)}</button>${seg(kind,o)}<button class="x" data-act="dellager" data-kind="${kind}" data-id="${esc(o.id)}" aria-label="Fjern ${esc(o.n)}">×</button></div>${open?`<label class="move"><span>Flytt til</span><select id="movekat" data-act="movekat" data-kind="${kind}" data-id="${esc(o.id)}">${opts(katOf(o))}</select><small>${kind==='pantry'?'Når den står som Har, kommer den ikke på handlelisten selv om en rett trenger den.':'Kommer på handlelisten når en rett trenger den, også når den står som Har.'}</small></label>`:''}`};
  const by=Object.fromEntries(KATS.map(([k])=>[k,[]]));for(const kind of['basics','pantry'])for(const o of S[kind])by[katOf(o)].push([kind,o]);
  return `<h2>Faste varer</h2><p class="muted">Ting dere alltid vil ha hjemme. Trenger setter varen rett på handlelisten. Tomt er bare en merking. Trykk på navnet for å flytte en vare til en annen kategori.</p>${KATS.map(([k,t])=>`<h3 class="cat">${t}</h3>${by[k].map(fast).join('')||'<p class="muted none">Ingen varer her ennå.</p>'}`).join('')}
  <form class="form kat" data-form="basics"><input type="text" id="newbasic" placeholder="Ny fast vare" aria-label="Ny fast vare" autocomplete="off"><select id="newkat" aria-label="Kategori"><option value="">Velg kategori for meg</option>${opts()}</select><button class="btn">Legg til</button></form>`;
}
function vFryser(){
  const arr=S.freezer.slice().sort((a,b)=>(b.qty>0)-(a.qty>0)||a.n.localeCompare(b.n,'no'));
  let h=`<h2>Fryseren</h2><p class="muted">Kjøp på tilbud og legg det inn her. Rettene som trenger det henter det fra fryseren i stedet for handlelisten.</p>`;
  h+=`<form class="form fz3" data-form="freezer"><input type="text" id="fzn" placeholder="Hva, f.eks. kjøttdeig" aria-label="Vare" autocomplete="off"><input type="text" id="fzs" placeholder="Str., 400 g" aria-label="Størrelse" autocomplete="off"><input type="text" inputmode="numeric" id="fzq" placeholder="Antall" aria-label="Antall" autocomplete="off"><button class="btn pri">Legg inn</button></form>`;
  h+=arr.map(f=>`<div class="row${f.qty?'':' empty'}"><span class="grow"><b class="nm">${esc(f.n)}</b> <span class="q muted">${esc(f.size||'')}</span><small class="why">${f.min?`Holde minst ${f.min}`:'Ingen fast beholdning'} · <button class="link" data-act="fzmin" data-id="${esc(f.id)}">endre</button></small></span><div class="stepper"><button class="btn icon sm" data-act="fzq" data-id="${esc(f.id)}" data-v="-1" aria-label="Ta ut én ${esc(f.n)}">−</button><b aria-live="polite">${f.qty}</b><button class="btn icon sm" data-act="fzq" data-id="${esc(f.id)}" data-v="1" aria-label="Legg til én ${esc(f.n)}">+</button></div><button class="x" data-act="delfz" data-id="${esc(f.id)}" aria-label="Fjern ${esc(f.n)}">×</button></div>`).join('');
  if(!arr.length)h+=`<p class="muted">Fryseren er tom her ennå.</p>`;
  const can=S.dishes.filter(d=>fzDish(d).length);
  if(can.length)h+=`<h2>Kan lages med det dere har</h2><div class="tags">${can.map(d=>`<button class="chip" data-act="openretter" data-id="${esc(d.id)}"><b>${esc(d.name)}</b><span>${fzDish(d).map(f=>esc(f.n)).join(', ')}</span></button>`).join('')}</div>`;
  h+=`<p class="muted">«Holde minst» betyr at varen kommer på handlelisten når det er færre igjen, så dere husker å kjøpe når det er tilbud.</p>`;
  return h;
}
function vRetter(){
  let h=`<h2>Våre retter</h2><p class="muted">${S.dishes.length} retter. Trykk på en rett for å se og endre ingredienser, mengder og priser. Trykk på navnet til en ingrediens for å rette det.</p>`;
  if(sb){const n=Object.keys(S.prices).length;h+=`<div class="card"><b>Priser fra Kassalapp</b><div class="muted">${n} varer har pris. Mengder i g, kg, dl, l eller stk gir mest nøyaktig pris per rett. Coop- og Rema-priser kan være gamle, datoen vises ved hver vare.</div>${n?`<div class="btns"><button class="btn sm" data-act="refreshprices">${esc(ui.refreshMsg||'Oppdater priser')}</button></div>`:''}</div>`}
  h+=S.dishes.map(d=>{const o=ui.open===d.id;
    let s=`<div class="dish" id="dish-${esc(d.id)}"><button data-act="open" data-id="${esc(d.id)}" aria-expanded="${o}">${esc(d.name)}<span>${(()=>{if(!sb)return d.ings.length+' ingredienser';const c=dishCost(d);return c.ok?`ca. ${kr(c.sum)}${c.miss?' *':''}`:d.ings.length+' ingredienser'})()}</span></button>`;
    if(o&&sb){const c=dishCost(d);s+=`<div class="muted">${c.ok?`Ca. ${kr(c.sum)} for retten, ${kr(c.sum/S.pers)} per porsjon.`:'Ingen priser ennå.'}${c.miss?` ${c.miss} ingredienser mangler pris eller mengde i g, dl eller stk.`:''}</div>`}
    if(o){const ex=editIx(d);s+=d.ings.map((g,i)=>{if(i===ex)return editForm('ing','Nytt navn på '+g.n);const p=priceOf(g.n),c=cost(parseQ(g.q),p,false);return `<div class="ing"><input class="qin" type="text" id="q-${esc(d.id)}-${i}" value="${esc(g.q||'')}" data-act="setq" data-id="${esc(d.id)}" data-i="${i}" aria-label="Mengde ${esc(g.n)}" placeholder="mengde"><button type="button" class="grow name" id="n-${esc(d.id)}-${i}" data-act="editing" data-id="${esc(d.id)}" data-i="${i}" aria-label="${esc(g.n)}, endre navn">${esc(g.n)}${fzFor(g.n)?' <span class="tag">i fryseren</span>':''}${p&&c==null&&g.q?'<small class="why">Pris ukjent for denne mengden</small>':''}</button>${sb?(p&&c!=null?`<button type="button" class="pchip on" data-act="openpick" data-k="${esc(norm(g.n))}" data-n="${esc(g.n)}">${kr(c)}</button>`:chip(g.n)):''}<button class="x" data-act="deling" data-id="${esc(d.id)}" data-i="${i}" aria-label="Fjern ${esc(g.n)}">×</button></div>${vPick(norm(g.n),g.n)}`}).join('');
      s+=`<form class="form three" data-form="ing" data-id="${esc(d.id)}"><input type="text" id="ingn-${esc(d.id)}" placeholder="Ingrediens" aria-label="Ingrediens" autocomplete="off"><input type="text" id="ingq-${esc(d.id)}" placeholder="Mengde" aria-label="Mengde" autocomplete="off"><button class="btn">Legg til</button></form>`;
      if(ui.edit?.id===d.id&&ui.edit.i==null)s+=editForm('','Nytt navn på retten');
      s+=`<div class="btns"><button class="btn sm pri" data-act="addweek" data-id="${esc(d.id)}">Sett på uke ${isoWeek(pd(ui.ws))}</button><button class="btn sm" id="ren-${esc(d.id)}" data-act="editdish" data-id="${esc(d.id)}">Endre navn</button><button class="btn sm" data-act="deldish" data-id="${esc(d.id)}">${ui.confirm==='del'+d.id?'Trykk igjen for å slette':'Slett retten'}</button></div>`}
    return s+'</div>'}).join('');
  h+=`<h2>Ny rett</h2><form class="form" data-form="dish"><input type="text" id="newdish" placeholder="Navn på retten" aria-label="Navn på ny rett" autocomplete="off"><button class="btn pri">Lag</button></form>`;
  return h;
}
/* ---------- husholdning og invitasjoner ---------- */
const invite=()=>{try{return JSON.parse(localStorage.getItem(IK)||'null')}catch(e){return null}};
/* Invitasjonslenker slutter på #bli=KODE eller #ny=KODE. Koden huskes til brukeren er laget og logget inn. */
function readInvite(){const m=/^#(bli|ny)=([0-9A-Za-z-]+)$/.exec(location.hash);if(!m)return false;try{localStorage.setItem(IK,JSON.stringify({k:m[1],code:m[2]}))}catch(e){}history.replaceState(null,'',location.pathname+location.search);return true}
function usedInvite(){if(hs==='ok'&&hh&&!hh.legacy&&invite()){rm(IK);status=`Du er allerede med i «${hh.name}», så invitasjonen ble ikke brukt.`}}
async function rpc(fn,args){const{data,error}=await sb.rpc(fn,args);if(error)throw new Error(error.message);return data}
async function hus(fn){if(ui.busy)return;ui.busy=true;ui.husMsg='';try{await fn()}catch(e){ui.husMsg='Feil: '+(e.message||e)}ui.busy=false;ui.confirm=null;render()}
const codeFmt=c=>c.replace(/(.{4})(?=.)/g,'$1-');
const inviteText=()=>{const{k,code}=ui.hus,l=location.origin+location.pathname+'#'+k+'='+code;return k==='bli'?`Bli med i husholdningen vår i Matplanlegger: ${l}\nKode: ${codeFmt(code)}`:`Lag din egen ukemeny og handleliste i Matplanlegger: ${l}\nKode: ${codeFmt(code)}`};
const msg=()=>`<p class="muted" aria-live="polite">${esc(ui.husMsg||'')}</p>`;
/* Hvem som er med kan ha endret seg siden appen ble åpnet, og avgjør om «Forlat» sletter alt. */
async function loadHus(){const e0=ep,i=await rpc('household_info');if(e0===ep&&i&&i.id===hid)hh=i}
function vStart(){const iv=invite(),f=ui.form||{},c=k=>esc(f[k]??(iv?.k===k?codeFmt(iv.code):''));
  const join=`<div class="card"><h2>Bli med i en husholdning</h2><p class="muted">Dere deler ukemeny og handleliste. Den andre finner koden ved å trykke på husholdningen øverst i appen.</p><form class="login" data-form="join"><label>Kode<input type="text" id="joincode" value="${c('bli')}" autocomplete="off" autocapitalize="characters"></label><div class="btns"><button class="btn pri">Bli med</button></div></form></div>`;
  const make=`<div class="card"><h2>Start en ny husholdning</h2><p class="muted">Du får egne lister som andre husholdninger ikke ser.</p><form class="login" data-form="create"><label>Kode fra den som inviterte deg<input type="text" id="newcode" value="${c('ny')}" autocomplete="off" autocapitalize="characters"></label><label>Navn på husholdningen<input type="text" id="hname" maxlength="40" value="${esc(f.name??'Hjemme')}" autocomplete="off"></label><label>Antall porsjoner per middag<input type="text" inputmode="numeric" id="hpers" value="${esc(f.pers??2)}" autocomplete="off"></label><label class="check"><input type="checkbox" id="hex"${f.ex===false?'':' checked'}> Start med noen vanlige retter og varer</label><div class="btns"><button class="btn pri">Start</button></div></form></div>`;
  return `<h2>Velkommen</h2>${msg()}${iv?.k==='bli'?join:iv?.k==='ny'?make:join+make}${iv?`<p class="muted"><button class="link" data-act="noinvite">Jeg har en annen kode</button></p>`:''}`;
}
function vHus(){if(!hh||hh.legacy)return vUke();const m=hh.members||[],alone=m.length<2;
  const inv=k=>ui.hus?.k===k?`<textarea class="inv" readonly aria-label="Invitasjon">${esc(inviteText())}</textarea><div class="btns">${navigator.share?'<button class="btn sm pri" data-act="share">Del</button>':''}<button class="btn sm" data-act="copyinv">Kopier</button></div><p class="muted">${k==='bli'?'Gjelder for én person i 7 dager.':'Gjelder for opptil 10 husholdninger i 30 dager.'} Lager du en ny, slutter denne å virke.</p>`:'';
  return `<h2>${esc(hh.name)}</h2>${msg()}
  <div class="card"><b>Med i husholdningen</b>${m.map(e=>`<div>${esc(e)}${e===user.email?' <span class="tag">deg</span>':''}</div>`).join('')}<p class="muted">Alle her ser og endrer de samme listene.</p><div class="btns"><button class="btn sm${alone?' pri':''}" data-act="invite" data-v="bli">Inviter til husholdningen</button></div>${inv('bli')}</div>
  ${hh.can_invite?`<div class="card"><b>Inviter venner</b><p class="muted">Vennene får sin egen husholdning med egne lister. De ser ikke listene her, og du ser ikke listene deres i appen.</p><div class="btns"><button class="btn sm" data-act="invite" data-v="ny">Lag invitasjon til venner</button></div>${inv('ny')}</div>`:''}
  <div class="card"><form class="form" data-form="rename"><input type="text" id="hren" maxlength="40" value="${esc(hh.name)}" aria-label="Navn på husholdningen" autocomplete="off"><button class="btn">Lagre navn</button></form><label class="move"><span>Porsjoner per middag</span><input type="text" inputmode="numeric" id="pers" data-act="pers" value="${esc(S.pers)}" autocomplete="off"><small>Brukes til å regne ut pris per porsjon.</small></label></div>
  ${alone&&hh.can_invite?'':`<div class="card"><b>Forlat husholdningen</b><p class="muted">${alone?'Du er den eneste her, så alle listene og rettene blir slettet for godt.':'Du mister tilgangen til listene. De andre beholder dem.'}</p><div class="btns"><button class="btn sm" data-act="leave">${ui.confirm==='leave'?(alone?'Trykk igjen for å slette alt':'Trykk igjen for å forlate'):'Forlat'}</button></div></div>`}`;
}
/* Generelle eksempler for nye husholdninger. Mengdene er for omtrent to porsjoner. */
function starter(){let n=100;const id=p=>p+(++n);
  const D=[['Taco',0,'Kjøttdeig:400 g','Tacokrydder:1 pose','Tortillalefser:1 pk','Tomat:2 stk','Agurk:1 stk','Revet ost:1 pose','Rømme:1 beger','Tacosaus:1 glass'],
    ['Spagetti bolognese',0,'Kjøttdeig:400 g','Spagetti:200 g','Løk:1 stk','Hvitløk:2 fedd','Hermetiske tomater:1 boks','Tomatpuré:2 ss','Parmesan:'],
    ['Ovnsbakt laks',1,'Laksefilet:300 g','Poteter:500 g','Brokkoli:1 stk','Rømme:1 beger','Sitron:1 stk'],
    ['Fiskekaker med poteter',1,'Fiskekaker:1 pk','Poteter:500 g','Gulrøtter:3 stk','Løk:1 stk'],
    ['Kyllingwok med ris',0,'Kyllingfilet:300 g','Ris:2 dl','Wokgrønnsaker:1 pose','Soyasaus:3 ss','Ingefær:'],
    ['Pannekaker',0,'Melk:6 dl','Hvetemel:3 dl','Egg:4 stk','Smør:','Syltetøy:'],
    ['Tomatsuppe med egg',0,'Tomatsuppe:1 pose','Makaroni:1 dl','Egg:4 stk','Brød:']];
  const item=(p,s)=>s.split(',').map(x=>({id:id(p),n:x,c:guess(x),s:'har'}));
  const o={...EMPTY,dishes:D.map(([name,f,...g])=>({id:id('r'),name,fisk:!!f,ings:g.map(x=>{const[a,q]=x.split(':');return{n:a,q,c:guess(a)}})})),
    basics:item('b','Melk,Egg,Smør,Brød,Gulost,Poteter,Løk,Frukt,Toalettpapir,Oppvasktabletter'),
    pantry:item('p','Hvetemel,Sukker,Ris,Spagetti,Makaroni,Soyasaus,Tomatpuré,Syltetøy,Salt,Pepper,Olje')};
  o.nid=n;return o}
function vLogin(){
  return `<h2>Logg inn</h2><p class="muted">${invite()?'Du er invitert! Skriv e-posten din, velg et passord og trykk «Lag ny bruker». Har du bruker fra før, trykker du «Logg inn».':'Logg inn for å se planen til husholdningen din. For å starte trenger du en invitasjon fra noen som bruker appen.'}</p>
  <form class="login" data-form="login"><label>E-post<input type="text" id="em" inputmode="email" autocomplete="username" autocapitalize="off"></label><label>Passord<input type="password" id="pw" autocomplete="current-password"></label>
  <div class="btns"><button class="btn pri" name="in"${authBusy?' disabled':''}>Logg inn</button><button class="btn" type="button" data-act="signup"${authBusy?' disabled':''}>Lag ny bruker</button></div></form><p class="muted" aria-live="polite">${esc(authMsg)}</p>`;
}
function render(){
  const y=scrollY,ed=document.activeElement?.id==='editname'?[document.activeElement.selectionStart,document.activeElement.selectionEnd]:null;
  let main,nav='';
  if(sb&&!user)main=vLogin();
  else if(sb&&hs==='none')main=vStart();
  else if(sb&&hs==='err')main=`<p class="muted">Fikk ikke kontakt med databasen.</p><div class="btns"><button class="btn pri" data-act="retry">Prøv igjen</button></div>`;
  else if(!S)main=`<p class="muted">Henter …</p>`;
  else{const L=buildList(listWeeks()),left=L.out.filter(i=>!S.checked[i.key]).length;
    main=({uke:vUke,liste:vListe,lager:vLager,fryser:vFryser,retter:vRetter,hus:vHus}[ui.tab]||vUke)();
    nav=`<nav>${TABS.map(([k,t])=>`<button data-act="tab" data-v="${k}"${ui.tab===k?' aria-current="page"':''}>${icon[k]}<span>${t}${k==='liste'&&left?`<span class="badge">${left}</span>`:''}</span></button>`).join('')}</nav>`}
  const who=user?`${hs==='ok'&&hh&&!hh.legacy?`<button class="link light" data-act="tab" data-v="hus">${esc(hh.name)} · husholdning</button><br>`:''}<button class="link light" data-act="logout">${esc(user.email)} · logg ut</button>`:(!sb?'Lagres bare på denne telefonen':'');
  app.innerHTML=`<header><div class="hrow"><h1>Matplanlegger</h1></div><div class="status" aria-live="polite">${esc(status)}</div><div class="who">${who}</div></header><main>${main}</main>${nav}`;
  /* Siden tegnes på nytt når den andre endrer noe. Behold markøren hvis noen er midt i et navn. */
  if(ed){const el=document.getElementById('editname');if(el){el.focus({preventScroll:true});el.setSelectionRange(...ed)}}
  scrollTo(0,y);
}

/* ---------- handlinger ---------- */
function endEdit(fn){const e=ui.edit;ui.edit=null;if(fn)act(fn);else render();if(e)document.getElementById(e.i==null?'ren-'+e.id:`n-${e.id}-${e.i}`)?.focus({preventScroll:true})}
function setTab(t){ui.tab=t;ui.move=null;ui.edit=null;ui.confirm=null;ui.copy=null;saveUi();render();scrollTo(0,0)}
function setWs(ws){ui.ws=ws;ui.confirm=null;saveUi();render()}
function suggest(s,ws){
  const days=(s.weeks[ws]||=[null,null,null,null,null,null,null]);
  const recent=new Set([...days,...(s.weeks[wsAdd(ws,-1)]||[])]);
  let hasFish=days.some(id=>s.dishes.find(d=>d.id===id)?.fisk);
  const left=s.freezer.filter(f=>f.qty>0).map(f=>({r:new RegExp('(^|[ ,])'+reEsc(norm(f.n))+'($|[ ,])'),q:f.qty}));
  const fzOf=d=>left.filter(x=>d.ings.some(g=>x.r.test(norm(g.n))));
  days.forEach(id=>{const d=s.dishes.find(x=>x.id===id);if(d)fzOf(d).forEach(x=>x.q--)});
  const rest=s.dishes.filter(d=>!recent.has(d.id)&&d.ings.length).map(d=>({d,r:Math.random()})).sort((a,b)=>a.r-b.r).map(x=>x.d);
  const pool=[];
  for(const d of rest.slice()){const f=fzOf(d);if(f.length&&f.every(x=>x.q>0)){f.forEach(x=>x.q--);pool.push(d);rest.splice(rest.indexOf(d),1)}}
  pool.push(...rest);
  if(!hasFish){const f=pool.findIndex(d=>d.fisk);if(f>0)pool.unshift(pool.splice(f,1)[0])}
  for(let i=0;i<7;i++)if(!days[i])days[i]=pool.shift()?.id??null;
}
app.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.tagName==='SELECT'||b.tagName==='INPUT')return;
  const a=b.dataset.act,id=b.dataset.id,ws=ui.ws;
  const twice=k=>{if(ui.confirm===k){ui.confirm=null;return true}ui.confirm=k;render();return false};
  if(a==='tab'){setTab(b.dataset.v);if(b.dataset.v==='hus')loadHus().then(render).catch(()=>{});return}
  if(a==='pushon')return pushEnable();
  if(a==='pushoff')return pushDisable();
  if(a==='pushtest')return pushTest();
  if(a==='openpick'){e.preventDefault();const k=b.dataset.k;if(pick&&pick.k===k){pick=null;return render()}const q0=b.dataset.n.split(/,| eller /)[0].trim()||b.dataset.n;pick={k,name:b.dataset.n,q:q0,res:null,busy:false,err:''};doSearch(q0);return}
  if(a==='closepick'){pick=null;return render()}
  if(a==='toggleold'){if(pick){pick.showOld=!pick.showOld;render()}return}
  if(a==='setprice'){const p=pick?.res?.[+b.dataset.i];if(!p)return;const k=pick.k;pick=null;return act(s=>{s.prices[k]={...p}})}
  if(a==='unprice'){const k=b.dataset.k;pick=null;return act(s=>{delete s.prices[k]})}
  if(a==='refreshprices'){const eans=[...new Set(Object.values(S.prices).map(p=>p.ean).filter(Boolean))];ui.refreshMsg='Oppdaterer …';render();
    try{const by={};for(let i=0;i<eans.length;i+=40){const d=await kassal({action:'ean',eans:eans.slice(i,i+40)});Object.assign(by,d.byEan||{})}
      let n=0;act(s=>{for(const[k,p]of Object.entries(s.prices)){const list=by[p.ean];if(!list||!list.length)continue;const same=list.find(x=>x.storeCode&&x.storeCode===p.storeCode)||list.slice().sort((a,b)=>a.price-b.price)[0];
        s.prices[k]={...p,price:same.price,unitPrice:same.unitPrice??p.unitPrice,store:same.store,storeCode:same.storeCode,date:same.date};n++}});ui.refreshMsg=`Oppdatert ${n} priser`}
    catch(err){ui.refreshMsg='Feil: '+err.message}return render()}
  if(a==='wk')return setWs(wsAdd(ws,+b.dataset.v));
  if(a==='goto')return setWs(b.dataset.v);
  if(a==='lw'){const W=listWeeks(),v=b.dataset.v;ui.listW=W.includes(v)?W.filter(x=>x!==v):[...W,v];if(!ui.listW.length)ui.listW=[v];saveUi();return render()}
  if(a==='suggest')return act(s=>suggest(s,ws));
  if(a==='copyprev'){const p=week(wsAdd(ws,-1));if(!p.some(Boolean)){b.textContent='Forrige uke er tom';return}return act(s=>{const d=(s.weeks[ws]||=[null,null,null,null,null,null,null]);p.forEach((x,i)=>{if(!d[i])d[i]=x})})}
  if(a==='clearweek'){if(twice('clearweek'))act(s=>{delete s.weeks[ws];delete s.bought[ws]});return}
  if(a==='unbuy')return act(s=>{for(const w of listWeeks())delete s.bought[w]});
  if(a==='delextra'){e.preventDefault();return act(s=>{s.extra=s.extra.filter(x=>x.id!==id);delete s.checked['x:'+id]})}
  if(a==='missing')return act(s=>setStatus(s,'pantry',id,'lite'));
  if(a==='takeout'){const k=b.dataset.k,wss=b.dataset.ws.split(',');return act(s=>{const f=s.freezer.find(x=>x.id===id);if(f&&f.qty>0)f.qty--;for(const w of wss)(s.bought[w]||={})[k]=true})}
  if(a==='done'){if(!twice('done'))return;const W=listWeeks(),L=buildList(W),map=Object.fromEntries(L.out.map(i=>[i.key,i]));
    pushDone=pushOn()?(L.out.filter(i=>S.checked[i.key]).length||1):0;
    return act(s=>{for(const key of Object.keys(s.checked)){const t=key[0],v=key.slice(2);
      if(t==='b'){const o=s.basics.find(x=>x.id===v);if(o)o.s='har'}
      if(t==='p'){const o=s.pantry.find(x=>x.id===v);if(o)o.s='har'}
      if(t==='z'){const o=s.freezer.find(x=>x.id===v);if(o)o.qty=Math.max(o.qty,o.min||0)}
      if(t==='g'){for(const o of[...s.pantry,...s.basics])if(norm(o.n)===v)o.s='har';for(const w of(map[key]?.ws||W))(s.bought[w]||={})[v]=true}
      if(t==='x')s.extra=s.extra.filter(x=>x.id!==v)}
      s.checked={};const old=wsAdd(TODAYWS,-6);for(const w of Object.keys(s.bought))if(w<old)delete s.bought[w]})}
  if(a==='copy'){const L=buildList(listWeeks());let cur='',t='';for(const i of L.out){if(S.checked[i.key])continue;if(i.c!==cur){cur=i.c;t+=(t?'\n':'')+(CATN[cur]||'Annet')+'\n'}t+=i.n+(i.q?' ('+i.q+')':'')+'\n'}
    ui.copy=t.trim()||'Ingenting igjen på listen.';ui.copyMsg='Teksten under kan limes inn i Notater eller Coop-appen.';
    try{await navigator.clipboard.writeText(ui.copy);ui.copyMsg='Kopiert. Lim inn i Notater eller handlelisten i Coop-appen.'}catch(err){ui.copyMsg='Merk og kopier teksten under.'}
    return render()}
  if(a==='status')return act(s=>setStatus(s,b.dataset.kind,id,b.dataset.v));
  if(a==='move'){ui.move=ui.move===id?null:id;return render()}
  if(a==='dellager')return act(s=>{s[b.dataset.kind]=s[b.dataset.kind].filter(x=>x.id!==id)});
  if(a==='fzq'){const d=+b.dataset.v;return act(s=>{const f=s.freezer.find(x=>x.id===id);if(f)f.qty=Math.max(0,f.qty+d)})}
  if(a==='fzmin'){const f=S.freezer.find(x=>x.id===id);const v=((f?.min||0)+1)%5;return act(s=>{const g=s.freezer.find(x=>x.id===id);if(g)g.min=v})}
  if(a==='delfz'){if(twice('fz'+id))act(s=>{s.freezer=s.freezer.filter(x=>x.id!==id)});else b.textContent='Slett?';return}
  if(a==='open'){ui.open=ui.open===id?null:id;ui.confirm=null;ui.edit=null;return render()}
  if(a==='openretter'){ui.open=id;setTab('retter');document.getElementById('dish-'+id)?.scrollIntoView();return}
  if(a==='editing'||a==='editdish'){const d=dish(id),i=a==='editing'?+b.dataset.i:null,from=i==null?d?.name:d?.ings[i]?.n;if(from==null)return;
    ui.edit={id,i,from,val:from,dname:d.name};ui.confirm=null;pick=null;render();const el=document.getElementById('editname');el?.focus();el?.setSelectionRange(from.length,from.length);return}
  if(a==='canceledit')return endEdit();
  if(a==='deling'){const i=+b.dataset.i;return act(s=>{s.dishes.find(d=>d.id===id)?.ings.splice(i,1)})}
  if(a==='addweek'){const i=week(ws).findIndex(x=>!x);if(i<0){b.textContent='Uka er full';return}act(s=>{(s.weeks[ws]||=[null,null,null,null,null,null,null])[i]=id});return}
  if(a==='deldish'){if(twice('del'+id))act(s=>{s.dishes=s.dishes.filter(d=>d.id!==id);for(const w of Object.values(s.weeks))w.forEach((x,i)=>{if(x===id)w[i]=null})});return}
  if(a==='logout'){if(pushSub)await pushDisable();try{localStorage.removeItem(PK)}catch(e){}user=null;wipe();rm(IK);await sb.auth.signOut();return render()}
  if(a==='signup'){const em=document.getElementById('em').value.trim(),pw=document.getElementById('pw').value;if(!em||pw.length<8){authMsg='Skriv e-post og et passord på minst 8 tegn.';return render()}
    authBusy=true;render();const{data,error}=await sb.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.origin+location.pathname}});authBusy=false;
    authMsg=error?(/not authorized|rate limit|sending/i.test(error.message)?'Appen fikk ikke sendt bekreftelse på e-post. Si fra til den som inviterte deg.':/already registered/i.test(error.message)?'E-posten har allerede en bruker. Trykk Logg inn.':'Feil: '+error.message):(data.session?'':'Sjekk e-posten og trykk på bekreftelseslenken, kom så tilbake hit og logg inn.');if(data?.session)return adopt(data.session.user);render()}
  if(a==='noinvite'){rm(IK);return render()}
  if(a==='retry')return startSync();
  if(a==='invite')return hus(async()=>{const k=b.dataset.v,code=await rpc('create_invite',{p_kind:k});ui.hus={k,code}});
  if(a==='share'){try{await navigator.share({text:inviteText()})}catch(err){}return}
  if(a==='copyinv'){try{await navigator.clipboard.writeText(inviteText());ui.husMsg='Kopiert. Lim inn i en melding.'}catch(err){ui.husMsg='Merk og kopier teksten over.'}return render()}
  if(a==='leave'){if(!twice('leave'))return;const alone=(hh.members||[]).length<2;return hus(async()=>{if(queue.length)await sync();if(queue.length)throw new Error('Noe er ikke lagret ennå. Prøv igjen når du er på nett.');if(!alone){await loadHus();if(hh.members.length<2)throw new Error('Du er nå den eneste her. Forlater du husholdningen, slettes alle listene.')}
    await rpc('leave_household',{p_delete:alone});wipe();ui.tab='uke';saveUi();await startSync()})}
});
app.addEventListener('change',e=>{const t=e.target,ws=ui.ws;
  if(t.dataset.act==='day'){const i=+t.dataset.i,v=t.value||null;act(s=>{(s.weeks[ws]||=[null,null,null,null,null,null,null])[i]=v})}
  /* Id-en kan peke på en annen vare når handlingen spilles av på nytt etter en konflikt, så navnet må også stemme. */
  if(t.dataset.act==='movekat'){const id=t.dataset.id,kind=t.dataset.kind,n=S[kind].find(x=>x.id===id)?.n,v=t.value;ui.move=null;act(s=>{const o=s[kind].find(x=>x.id===id&&x.n===n)||s[kind].find(x=>x.n===n);if(o)o.kat=v})}
  if(t.dataset.act==='setq'){const did=t.dataset.id,i=+t.dataset.i,v=t.value.trim();act(s=>{const g=s.dishes.find(d=>d.id===did)?.ings[i];if(g)g.q=v})}
  if(t.dataset.act==='pers'){const v=Math.min(20,Math.max(1,parseInt(t.value)||1));act(s=>{s.pers=v})}
  if(t.dataset.act==='check'){const k=t.dataset.k,on=t.checked;act(s=>setCheck(s,k,on))}
});
app.addEventListener('input',e=>{if(e.target.id==='editname'&&ui.edit){ui.edit.val=e.target.value;return}if(e.target.id!=='newbasic')return;const n=e.target.value.trim(),o=document.getElementById('newkat')?.options[0];if(o)o.textContent=n?'Foreslått: '+KATN[katOf({n})]:'Velg kategori for meg'});
app.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,k=f.dataset.form,val=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
  if(k==='login'){const em=val('em'),pw=document.getElementById('pw').value;if(!em||!pw)return;authBusy=true;authMsg='';render();
    const{data,error}=await sb.auth.signInWithPassword({email:em,password:pw});authBusy=false;
    if(error){authMsg=/confirm/i.test(error.message)?'E-posten er ikke bekreftet ennå. Sjekk innboksen.':'Feil e-post eller passord.';return render()}
    return adopt(data.user)}
  /* Skjemaet tegnes på nytt når noe feiler, så det som er skrevet må huskes. */
  if(k==='join'){ui.form={bli:val('joincode')};return hus(async()=>{await rpc('join_household',{p_code:ui.form.bli});ui.form=null;rm(IK);ui.tab='uke';await startSync()})}
  if(k==='create'){const p=Math.min(20,Math.max(1,parseInt(val('hpers'))||2)),ex=document.getElementById('hex').checked;ui.form={ny:val('newcode'),name:val('hname'),pers:p,ex};
    return hus(async()=>{await rpc('create_household',{p_name:ui.form.name,p_code:ui.form.ny,p_data:{...(ex?starter():EMPTY),pers:p}});ui.form=null;rm(IK);ui.tab='uke';await startSync()})}
  if(k==='rename'){const n=val('hren');return hus(async()=>{await rpc('rename_household',{p_name:n});hh={...hh,name:n};ui.husMsg='Navnet er lagret.'})}
  const refocus=()=>{const inp=f.querySelector('input');if(inp){const id=inp.id;setTimeout(()=>document.getElementById(id)?.focus(),0)}};
  if(k==='edit'){const e=ui.edit,n=val('editname');if(!e||!n)return;if(n===e.from)return endEdit();
    return endEdit(s=>e.i==null?renameDish(s,e.id,e.from,n):renameIng(s,e.id,e.dname,e.i,e.from,n))}
  if(k==='pick'){const q=val('pickq');if(q)doSearch(q);return}
  if(k==='extra'){const n=val('newextra');if(n)act(s=>s.extra.push({id:nid(s,'x'),n,c:guess(n)}))}
  /* Tørrvarer og krydder legges i pantry: der holder Har varen unna handlelisten når en rett trenger den. */
  if(k==='basics'){const n=val('newbasic'),kat=val('newkat'),kd=['torr','krydder'].includes(kat||katOf({n}))?'pantry':'basics';if(n)act(s=>s[kd].push({id:nid(s,kd[0]),n,c:guess(n),s:'har',...(kat?{kat}:{})}))}
  if(k==='freezer'){const n=val('fzn'),size=val('fzs'),q=parseInt(val('fzq'))||1;if(n)act(s=>{const ex=s.freezer.find(x=>norm(x.n)===norm(n)&&norm(x.size||'')===norm(size));if(ex)ex.qty+=q;else s.freezer.push({id:nid(s,'f'),n,size,qty:q,min:0,c:guess(n)==='annet'?'frys':guess(n)})})}
  if(k==='dish'){const n=val('newdish');if(n){let nidv;act(s=>{nidv=nid(s,'r');s.dishes.push({id:nidv,name:n,fisk:isFish(n),ings:[]})});ui.open=S.dishes[S.dishes.length-1]?.id;render()}}
  if(k==='ing'){const did=f.dataset.id,n=val('ingn-'+did),q=val('ingq-'+did);if(n)act(s=>s.dishes.find(d=>d.id===did)?.ings.push({n,q,c:guess(n)}))}
  refocus();
});
/* sveip mellom uker */
let tx=null,ty=null;
app.addEventListener('touchstart',e=>{if(ui.tab!=='uke'||e.target.closest('.strip,select'))return;tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
app.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(dx)>70&&Math.abs(dy)<50)setWs(wsAdd(ui.ws,dx<0?1:-1))},{passive:true});

/* ---------- oppstart ---------- */
readInvite();addEventListener('hashchange',()=>{if(readInvite()){usedInvite();render()}});
if(CFG.supabaseUrl&&CFG.supabaseKey&&window.supabase){
  sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true}});
  sb.auth.getSession().then(({data})=>{tok=data.session?.access_token||null;if(data.session)adopt(data.session.user);else render()});
  sb.auth.onAuthStateChange((ev,session)=>{tok=session?.access_token||null;if(ev==='SIGNED_OUT'){if(user){user=null;dropMem()}render()}
    else if(session&&user&&session.user.id!==user.id){user=session.user;setTimeout(()=>adopt(session.user))}});
}else{try{S=fix(JSON.parse(localStorage.getItem(LS)||'null').S)}catch(e){S=fix(window.MP_SEED||{})}}
if(location.hash==='#handle'){ui.tab='liste';history.replaceState(null,'',location.pathname+location.search)}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.tab)setTab(e.data.tab)});
render();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
