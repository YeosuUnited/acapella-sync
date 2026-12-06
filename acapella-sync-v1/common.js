export const $=id=>document.getElementById(id);
export const format=s=>{s=Math.max(0,Math.floor(Number(s)||0));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;};
export const sorted=tracks=>Object.entries(tracks||{}).filter(([,t])=>t&&typeof t.name==='string'&&typeof t.url==='string').sort((a,b)=>(a[1].createdAt||0)-(b[1].createdAt||0)||a[0].localeCompare(b[0]));
export const uuid=()=>crypto.randomUUID();
export function pos(p,now){if(!p)return 0;return Math.max(0,Math.min(Number(p.duration)||0,(Number(p.position)||0)+(p.status==='playing'?Math.max(0,(now-Number(p.at))/1000):0)));}
export function active(p,now){return !!p&&p.status==='playing'&&(now<p.at||pos(p,now)<p.duration);}
export function transitioning(p,now){return !!p&&Number(p.at)>now;}
export function message(e){return e?.message||String(e);}
export function error(e){$('error').textContent=message(e);$('error').hidden=false;}
export function clearError(){$('error').hidden=true;}
export function connection(yes){$('connection').textContent=yes?'연결됨':'연결 끊김';$('connection').classList.toggle('online',yes);}
export function text(tag,value,cls){const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;return el;}
export function button(label,fn,cls){const el=text('button',label,cls);el.type='button';el.addEventListener('click',fn);return el;}
export async function copy(value){if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(value);else window.prompt('복사해 주세요.',value);}
let wake=null,wanted=false;
export async function keepAwake(){wanted=true;if(!wake&&navigator.wakeLock&&document.visibilityState==='visible'){try{wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null;});}catch{}}}
document.addEventListener('visibilitychange',()=>{if(wanted&&document.visibilityState==='visible')keepAwake();});
export function localGet(k,fallback){try{return localStorage.getItem(k)??fallback;}catch{return fallback;}}
export function localPut(k,v){try{localStorage.setItem(k,String(v));}catch{}}
