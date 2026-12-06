import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged, setPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getDatabase, ref, onValue, set, get, update, remove, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js';
const app = initializeApp({apiKey:'AIzaSyD7M-O8ZDtfrmxDAa9Mdk1Seh2ik6Vya7E',authDomain:'acapella-sync.firebaseapp.com',databaseURL:'https://acapella-sync-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'acapella-sync',storageBucket:'acapella-sync.firebasestorage.app',messagingSenderId:'164601536140',appId:'1:164601536140:web:f43ef57bfdeb13434fe5a9'});
const auth=getAuth(app), db=getDatabase(app);
let offset=0, clockReady=false, connected=false;
onValue(ref(db,'.info/serverTimeOffset'),s=>{offset=Number(s.val())||0;clockReady=true;});
onValue(ref(db,'.info/connected'),s=>{connected=s.val()===true;});
export const now=()=>Date.now()+offset;
export const online=()=>connected;
export const synced=()=>clockReady&&connected;
export async function login(){await setPersistence(auth,browserLocalPersistence);const user=await new Promise((resolve,reject)=>{const off=onAuthStateChanged(auth,u=>{off();resolve(u);},reject);});return user || (await signInAnonymously(auth)).user;}
export {db,ref,onValue,set,get,update,remove,onDisconnect,serverTimestamp};
