import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getDatabase, ref, onValue, set, get, update, remove, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js';
const app = initializeApp({apiKey:'AIzaSyD7M-O8ZDtfrmxDAa9Mdk1Seh2ik6Vya7E',authDomain:'acapella-sync.firebaseapp.com',databaseURL:'https://acapella-sync-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'acapella-sync',storageBucket:'acapella-sync.firebasestorage.app',messagingSenderId:'164601536140',appId:'1:164601536140:web:f43ef57bfdeb13434fe5a9'}, 'acapella-manager');
const auth=getAuth(app), db=getDatabase(app);
let offset=0, clockReady=false, connected=false;
onValue(ref(db,'.info/serverTimeOffset'),s=>{offset=Number(s.val())||0;clockReady=true;});
onValue(ref(db,'.info/connected'),s=>{connected=s.val()===true;});
export const now=()=>Date.now()+offset;
export const online=()=>connected;
export const synced=()=>clockReady&&connected;
export const MANAGER_EMAIL='manager@acapella-sync.com';
export async function initAuth(){await setPersistence(auth,browserLocalPersistence);}
export function watchAuth(cb,fail){return onAuthStateChanged(auth,cb,fail);}
export async function managerLogin(password){return (await signInWithEmailAndPassword(auth,MANAGER_EMAIL,password)).user;}
export async function managerLogout(){await signOut(auth);}
export async function managerToken(){const user=auth.currentUser;if(!user||user.email!==MANAGER_EMAIL)throw Error('매니저 로그인이 필요합니다.');return user.getIdToken();}
export {db,ref,onValue,set,get,update,remove,onDisconnect,serverTimestamp};
