export const OWNER='YeosuUnited',REPO='acapella-sync',BRANCH='main';
import {managerToken} from './manager-firebase.js?v=2';
const base='https://acapella-sync-api.yeosuunited.workers.dev/';
const pathURL=path=>path.split('/').map(encodeURIComponent).join('/');
const allowedExt=/^(mp3|wav|flac|m4a|aac|ogg|opus|aif|aiff|webm)$/i;
async function request(path,method='GET',body,sha){
  const url=new URL(pathURL(path),base);if(sha)url.searchParams.set('sha',sha);
  const r=await fetch(url,{method,headers:{Authorization:`Bearer ${await managerToken()}`,...(method==='PUT'?{'Content-Type':'text/plain'}:{})},...(method==='PUT'?{body}:{}),cache:'no-store'});
  let data;try{data=await r.json();}catch{data={};}
  if(!r.ok){const e=Error(`음원 서버 오류 ${r.status}: ${data.error||data.message||r.statusText||'요청 실패'}`);e.status=r.status;throw e;}return data;
}
function base64(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('파일 읽기 실패'));reader.readAsDataURL(file);});}
export async function upload(file,id,version){const ext=(file.name.match(/\.([a-zA-Z0-9]{1,10})$/)?.[1]||'audio').toLowerCase();if(!allowedExt.test(ext))throw Error('지원하지 않는 음원 확장자입니다.');const path=`audio/${id}/${version}.${ext}`;const result=await request(path,'PUT',await base64(file));if(!result.commit?.sha||!result.content?.sha)throw Error('GitHub 저장 결과를 확인할 수 없습니다.');const url=`https://raw.githubusercontent.com/${OWNER}/${REPO}/${result.commit.sha}/${pathURL(path)}`;return {path,url,sha:result.content.sha};}
export async function deleteFile(path,sha){if(!path||!/^audio\/(?:[a-zA-Z0-9-]+\/)?[a-zA-Z0-9_. -]+\.[a-zA-Z0-9]+$/.test(path)||path.includes('..'))throw Error('잘못된 음원 경로입니다.');if(!sha){try{sha=(await request(path)).sha;}catch(e){if(e.status===404)return;throw e;}}try{await request(path,'DELETE',undefined,sha);}catch(e){if(e.status!==404)throw e;}}
export async function verify(url){for(let i=0;i<5;i++){try{const r=await fetch(url,{method:'HEAD',cache:'no-store'});if(r.ok)return;}catch{}await new Promise(r=>setTimeout(r,700*(i+1)));}throw Error('업로드했지만 공개 음원 URL을 확인할 수 없습니다. 저장소 공개 여부를 확인해 주세요.');}
