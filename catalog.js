// Two songs and seven stable slots. Legacy files retain their original IDs and URLs.
export const PARTS=Object.freeze([
 ['all','전체'],['soprano','소프라노'],['alto1','알토 1'],['alto2','알토 2'],
 ['tenor1','테너 1'],['tenor2','테너 2'],['bass','베이스']
]);
export const DEFAULT_TITLES={1:'천사들의 노래가 + 천사 찬송하기를',2:'고요한 밤 거룩한 밤'};
export const songOf=p=>Number(p?.song)===2?2:1;
export const partName=part=>PARTS.find(([key])=>key===part)?.[1]||'';
export const slotId=(song,part)=>`song${song}-${part}`;
export const titleOf=(raw,song)=>typeof raw?._titles?.[song]==='string'&&raw._titles[song].trim()?raw._titles[song]:DEFAULT_TITLES[song];
const isTrack=t=>t&&typeof t.name==='string'&&typeof t.url==='string';
function guess(t){
 const n=t.name.toLowerCase().normalize('NFKC').replace(/[\s_-]+/g,'');
 // Only match unambiguous category names; no guessing which numbered voice an unnumbered voice belongs to.
 if(/^(전체|합주|전체합주|[456]성부(합주)?|all|full|mix|tutti)(\(.*\))?$/.test(n))return 'all';
 if(/^(소프라노|soprano)(\(.*\))?$/.test(n))return 'soprano';
 if(/^(알토|alto)1(\(.*\))?$/.test(n))return 'alto1';
 if(/^(알토|alto)2(\(.*\))?$/.test(n))return 'alto2';
 if(/^(테너|tenor)1(\(.*\))?$/.test(n))return 'tenor1';
 if(/^(테너|tenor)2(\(.*\))?$/.test(n))return 'tenor2';
 if(/^(베이스|bass)(\(.*\))?$/.test(n))return 'bass';
 return null;
}
export function catalog(raw={}){
 const slots={1:{},2:{}},unassigned=[],migration={};
 const rows=Object.entries(raw).filter(([,t])=>isTrack(t)).sort((a,b)=>(a[1].createdAt||0)-(b[1].createdAt||0)||a[0].localeCompare(b[0]));
 const put=(song,part,id,t)=>{slots[song][part]={id,track:t};};
 for(const [id,t] of rows){
  const song=Number(t.song),part=t.part;
  if((song===1||song===2)&&partName(part)&&!slots[song][part])put(song,part,id,t);
  else if(t.song!==undefined||t.part!==undefined)unassigned.push({id,track:t});
 }
 for(const [id,t] of rows){
  if(t.song!==undefined||t.part!==undefined)continue;
  const part=guess(t);
  if(part&&!slots[1][part]){put(1,part,id,t);migration[`${id}/song`]=1;migration[`${id}/part`]=part;}
  else{unassigned.push({id,track:t});migration[`${id}/song`]=0;migration[`${id}/part`]='unassigned';}
 }
 return {slots,unassigned,migration};
}
export function songTracks(raw,song){return Object.fromEntries(Object.entries(catalog(raw).slots[song]).map(([part,{id,track}])=>[id,{...track,name:partName(part),part,song}]));}
