import {useEffect,useState} from 'react';
import {useText} from './locale';
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export function OfflineStatus(){
 const t=useText(),[online,setOnline]=useState(navigator.onLine),[state,setState]=useState<'preparing'|'ready'|'error'|'unsupported'>('preparing'),[waiting,setWaiting]=useState(false),[updating,setUpdating]=useState(false),[install,setInstall]=useState<InstallEvent|null>(null),[registration,setRegistration]=useState<ServiceWorkerRegistration>(),[size,setSize]=useState(''),[attempt,setAttempt]=useState(0);
 useEffect(()=>{
  let alive=true,reg:ServiceWorkerRegistration|undefined,reloading=false;const listeners:(()=>void)[]=[];
  const check=async()=>{if(!alive)return;setOnline(navigator.onLine);const worker=reg?.active;if(!worker)return;const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();if(alive)setState('error')},5000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();if(alive){setState(e.data.ready?'ready':'error');setSize((e.data.bytes/1048576).toFixed(1))}};worker.postMessage({type:'STATUS'},[channel.port2])};
  const status=()=>{if(!alive||!reg)return;setWaiting(!!reg.waiting);void check()};
  const triggerUpdateCheck=()=>{if(!alive||!reg||!navigator.onLine)return;void reg.update().catch(()=>{})};
  const watch=()=>{const worker=reg?.installing;if(!worker)return;const change=()=>{if(worker.state==='redundant'&&alive)setState('error');status()};worker.addEventListener('statechange',change);listeners.push(()=>worker.removeEventListener('statechange',change))};
  const onControllerChange=()=>{if(reloading||!alive)return;reloading=true;window.location.reload()};
  const prompt=(e:Event)=>{e.preventDefault();setInstall(e as InstallEvent)};
  const installed=()=>setInstall(null);
  const connection=()=>{setOnline(navigator.onLine);void check();if(navigator.onLine)triggerUpdateCheck()};
  const onVisible=()=>{if(document.visibilityState==='visible'){status();triggerUpdateCheck()}};
  window.addEventListener('beforeinstallprompt',prompt);window.addEventListener('appinstalled',installed);window.addEventListener('online',connection);window.addEventListener('offline',connection);window.addEventListener('focus',onVisible);document.addEventListener('visibilitychange',onVisible);
  if(!import.meta.env.PROD||!('serviceWorker'in navigator)||!window.isSecureContext)setState('unsupported');
  else{
   const hadController=!!navigator.serviceWorker.controller;
   const handleControllerChange=()=>{if(hadController)onControllerChange();else status()};
   navigator.serviceWorker.addEventListener('controllerchange',handleControllerChange);
   listeners.push(()=>navigator.serviceWorker.removeEventListener('controllerchange',handleControllerChange));
   navigator.serviceWorker.addEventListener('message',status);
   navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>{
    if(!alive)return;reg=r;setRegistration(r);
    r.addEventListener('updatefound',watch);listeners.push(()=>r.removeEventListener('updatefound',watch));
    watch();status();
    if(navigator.onLine)void r.update().catch(()=>{});
    return navigator.serviceWorker.ready.then(status);
   }).catch(()=>{if(alive)setState('error')});
  }
  return()=>{alive=false;listeners.forEach(remove=>remove());window.removeEventListener('beforeinstallprompt',prompt);window.removeEventListener('appinstalled',installed);window.removeEventListener('online',connection);window.removeEventListener('offline',connection);window.removeEventListener('focus',onVisible);document.removeEventListener('visibilitychange',onVisible);navigator.serviceWorker?.removeEventListener('message',status)};
 },[attempt]);
 const applyUpdate=()=>{
  if(!registration?.waiting)return;
  setUpdating(true);
  registration.waiting.postMessage({type:'SKIP_WAITING'});
 };
 return <aside className="wrap offline-status" aria-label={t('Offline availability','अफलाइन उपलब्धता')}>
  <p role="status">{online?t('Online','अनलाइन'):t('Offline','अफलाइन')} · {state==='ready'?t('Ready offline','अफलाइन तयार'):state==='preparing'?t('Preparing offline assets…','अफलाइन सामग्री तयार हुँदैछ…'):state==='unsupported'?t('Offline installation needs a supported browser and HTTPS (or localhost).','अफलाइन स्थापनाका लागि समर्थित ब्राउजर र HTTPS (वा localhost) चाहिन्छ।'):t('Offline assets incomplete. Connect and retry.','अफलाइन सामग्री अपूर्ण छ। इन्टरनेट जोडेर फेरि प्रयास गर्नुहोस्।')}{size&&` (${size} MiB)`}</p>
  <details className="offline-help"><summary>{t('Install & offline help','स्थापना र अफलाइन मद्दत')}</summary><p className="muted">{t('Only app assets are cached, never your files. First download needs internet; browser storage may be cleared. Install using your browser’s install menu (iOS: Share → Add to Home Screen).','एप सामग्री मात्र क्यास हुन्छ, तपाईंका फाइल हुँदैनन्। पहिलो डाउनलोडमा इन्टरनेट चाहिन्छ; ब्राउजर भण्डारण हट्न सक्छ। ब्राउजरको स्थापना मेनु प्रयोग गर्नुहोस् (iOS: Share → Add to Home Screen)।')}</p></details>
  {waiting&&<div className="notice" role="alert" style={{display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:10}}>
   <span>{t('A new version of VivaTools is ready. Update now to load the latest features (your favorites, history, theme, and language are preserved).','VivaTools को नयाँ संस्करण तयार छ। नवीनतम सुविधाका लागि अहिले अपडेट गर्नुहोस् (मनपर्ने, इतिहास, थिम र भाषा सुरक्षित रहन्छन्)।')}</span>
   <button type="button" className="primary" disabled={updating} onClick={applyUpdate}>{updating?t('Updating…','अपडेट हुँदैछ…'):t('Update Now','अहिले अपडेट गर्नुहोस्')}</button>
  </div>}
  <div className="offline-actions">
   {state==='error'&&!registration&&<button onClick={()=>{setState('preparing');setAttempt(n=>n+1)}}>{t('Retry offline setup','अफलाइन पुनः प्रयास')}</button>}
   {install&&<button onClick={async()=>{try{await install.prompt();await install.userChoice;setInstall(null)}catch{setInstall(null)}}}>{t('Install VivaTools','VivaTools स्थापना गर्नुहोस्')}</button>}
   {registration&&<button onClick={async()=>{try{if(state==='error'){setState('preparing');if(registration.active)registration.active.postMessage({type:'REPAIR'});else{setRegistration(undefined);setAttempt(n=>n+1)}}else await registration.update()}catch{setState('error')}}}>{t('Check updates / retry offline setup','अपडेट जाँच / अफलाइन पुनः प्रयास')}</button>}
  </div>
 </aside>;
}
