import QRCode from 'qrcode';
import {qrPayload,type QrFields} from './calculations';
export async function makeQr(fields:QrFields,size:number,dark:string,light:string,level:'L'|'M'|'Q'|'H'){
 if(!Number.isInteger(size)||size<128||size>2048||!/^#[0-9a-f]{6}$/i.test(dark)||!/^#[0-9a-f]{6}$/i.test(light))throw Error('qr-options');
 const luminance=(hex:string)=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};if((luminance(light)+.05)/(luminance(dark)+.05)<4.5)throw Error('contrast');
 const payload=qrPayload(fields);const code=QRCode.create(payload,{errorCorrectionLevel:level});const n=code.modules.size,total=n+8;if(size/total<4)throw Error('qr-size');
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d')!;ctx.fillStyle=light;ctx.fillRect(0,0,size,size);ctx.fillStyle=dark;let path='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.modules.get(y,x)){const l=Math.round((x+4)*size/total),t=Math.round((y+4)*size/total),r=Math.round((x+5)*size/total),b=Math.round((y+5)*size/total);ctx.fillRect(l,t,r-l,b-t);path+=`M${x+4} ${y+4}h1v1h-1z`;}
 const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('encoder')),'image/png'));canvas.width=canvas.height=0;
 const svg=new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${light}"/><path d="${path}" fill="${dark}"/></svg>`],{type:'image/svg+xml'});return {png,svg,payload};
}
