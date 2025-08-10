export async function getVapidKey(){
  const r = await fetch(import.meta.env.VITE_API_BASE + '/api/vapid');
  const { publicKey } = await r.json();
  return urlBase64ToUint8Array(publicKey);
}

export async function subscribePush(){
  if(!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('Push not supported');
  const reg = await navigator.serviceWorker.register('/sw.js');
  const key = await getVapidKey();
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await fetch(import.meta.env.VITE_API_BASE + '/api/subscribe',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(sub) });
  return true;
}

export async function fetchNews(lang:'zh'|'en'='zh'){
  const r = await fetch(import.meta.env.VITE_API_BASE + `/api/news?lang=${lang}`);
  return (await r.json()).data as Record<string, any[]>;
}

function urlBase64ToUint8Array(base64String:string){
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}
