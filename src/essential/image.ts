import {PDFDocument} from 'pdf-lib';
import {decode} from '../image/engine';
import {dimensions,cleanPng} from '../image/formats';
import {bounded,validNumber,BYTE_LIMIT,type Options,type Result} from './types';
import {adjustPixels,pngDpi,removeSolidBackground} from './pixels';
const png=async(c:OffscreenCanvas,dpi?:number)=>{let bytes=cleanPng(new Uint8Array(await(await c.convertToBlob({type:'image/png'})).arrayBuffer()));if(dpi)bytes=pngDpi(bytes,dpi);return new Blob([bytes as Uint8Array<ArrayBuffer>],{type:'image/png'})};
function color(hex:string){if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('options');return hex}
export async function processImageExtra(id:string,files:File[],o:Options,progress:(n:number,total:number)=>void):Promise<Result>{
 if(id==='image-base64'&&o.mode==='decode'){
  if(o.text.length>28000000)throw Error('size');const m=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]*={0,2})$/.exec(o.text.trim());if(!m||m[2].length%4!==0)throw Error('base64');let raw;try{raw=atob(m[2])}catch{throw Error('base64')}if(raw.length>BYTE_LIMIT)throw Error('size');const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),blob=new Blob([bytes],{type:m[1]});const {bitmap,type}=await decode(blob);try{if(type!==m[1])throw Error('base64');return {outputs:[{name:'decoded.'+(type==='image/jpeg'?'jpg':type.split('/')[1]),blob}],report:`${bitmap.width} × ${bitmap.height} px; ${blob.size} bytes`}}finally{bitmap.close()}
 }
 bounded(files,id==='image-collage'?12:1);
 if(id==='image-collage'){
  dimensions(o.width,o.height);if(!Number.isInteger(o.columns)||o.columns<1||o.columns>6)throw Error('options');validNumber(o.gap,0,100);const rows=Math.ceil(files.length/o.columns),cw=(o.width-o.gap*(o.columns+1))/o.columns,ch=(o.height-o.gap*(rows+1))/rows;if(cw<1||ch<1)throw Error('options');const c=new OffscreenCanvas(o.width,o.height);try{const ctx=c.getContext('2d')!;ctx.fillStyle=color(o.background);ctx.fillRect(0,0,c.width,c.height);let total=0;for(let i=0;i<files.length;i++){const {bitmap}=await decode(files[i]);try{total+=bitmap.width*bitmap.height;if(total>24000000)throw Error('size');const scale=Math.min(cw/bitmap.width,ch/bitmap.height);ctx.drawImage(bitmap,o.gap+(i%o.columns)*(cw+o.gap)+(cw-bitmap.width*scale)/2,o.gap+Math.floor(i/o.columns)*(ch+o.gap)+(ch-bitmap.height*scale)/2,bitmap.width*scale,bitmap.height*scale)}finally{bitmap.close()}progress(i+1,files.length)}return {outputs:[{name:'collage.png',blob:await png(c)}],report:`${c.width} × ${c.height} px; ${files.length} images`}}finally{c.width=c.height=0}
 }
 const {bitmap,type}=await decode(files[0]);const originalWidth=bitmap.width,originalHeight=bitmap.height;let c:OffscreenCanvas|undefined;
 try{
  const report=`${originalWidth} × ${originalHeight} px; ${files[0].size} bytes`;
  if(id==='image-base64'){
   const bytes=new Uint8Array(await files[0].arrayBuffer());let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));const text=`data:${type};base64,${btoa(raw)}`;return {outputs:[{name:'image-base64.txt',blob:new Blob([text],{type:'text/plain'}),preview:files[0]}],report};
  }
  c=new OffscreenCanvas(originalWidth,originalHeight);const ctx=c.getContext('2d',{willReadFrequently:true})!;ctx.drawImage(bitmap,0,0);
  if(id==='image-color-picker'){
   if(!Number.isInteger(o.x)||!Number.isInteger(o.y)||o.x<0||o.y<0||o.x>=c.width||o.y>=c.height)throw Error('options');const [r,g,b,a]=ctx.getImageData(o.x,o.y,1,1).data;const hex='#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');const result=JSON.stringify({x:o.x,y:o.y,hex,rgba:[r,g,b,a/255],colorSpace:'browser sRGB'},null,2);return {outputs:[{name:'sampled-color.json',blob:new Blob([result],{type:'application/json'}),preview:files[0]}],report:report+'\n'+result};
  }
  if(id==='image-passport'){
   validNumber(o.width,10,100);validNumber(o.height,10,100);validNumber(o.dpi,72,600);validNumber(o.zoom,1,4);validNumber(o.x,0,100);validNumber(o.y,0,100);validNumber(o.copies,1,40);if(!Number.isInteger(o.copies))throw Error('options');const w=Math.round(o.width*o.dpi/25.4),h=Math.round(o.height*o.dpi/25.4);dimensions(w,h);
   const photo=new OffscreenCanvas(w,h);try{const p=photo.getContext('2d')!;p.fillStyle=color(o.background);p.fillRect(0,0,w,h);const scale=Math.max(w/originalWidth,h/originalHeight)*o.zoom,sw=w/scale,sh=h/scale;p.drawImage(bitmap,(originalWidth-sw)*o.x/100,(originalHeight-sh)*o.y/100,sw,sh,0,0,w,h);const blob=await png(photo,o.dpi),doc=await PDFDocument.create(),image=await doc.embedPng(await blob.arrayBuffer());const page=doc.addPage([595.27559,841.88976]),pw=o.width*72/25.4,ph=o.height*72/25.4,gap=validNumber(o.gap,0,20)*72/25.4,margin=10*72/25.4,cols=Math.floor((page.getWidth()-2*margin+gap)/(pw+gap)),rows=Math.floor((page.getHeight()-2*margin+gap)/(ph+gap));if(o.copies>cols*rows)throw Error('capacity');for(let i=0;i<o.copies;i++)page.drawImage(image,{x:margin+(i%cols)*(pw+gap),y:page.getHeight()-margin-ph-Math.floor(i/cols)*(ph+gap),width:pw,height:ph});return {outputs:[{name:'passport-photo.png',blob},{name:'photo-sheet-a4.pdf',blob:new Blob([await doc.save() as Uint8Array<ArrayBuffer>],{type:'application/pdf'})}],report:report+`\nOutput: ${w} × ${h} px; ${o.width} × ${o.height} mm at ${o.dpi} DPI`}}finally{photo.width=photo.height=0}
  }
  if(id==='image-background-remove'){const pixels=ctx.getImageData(0,0,c.width,c.height);const removed=removeSolidBackground(pixels.data,c.width,c.height,color(o.background),o.tolerance);if(removed===0||removed===c.width*c.height)throw Error('background');ctx.putImageData(pixels,0,0)}
  else if(id==='image-adjust'){const pixels=ctx.getImageData(0,0,c.width,c.height);adjustPixels(pixels.data,o.brightness,o.contrast,o.saturation);ctx.putImageData(pixels,0,0)}
  else if(id==='image-flip'){if(!['horizontal','vertical','both'].includes(o.axis))throw Error('options');ctx.clearRect(0,0,c.width,c.height);const x=o.axis!=='vertical',y=o.axis!=='horizontal';ctx.translate(x?c.width:0,y?c.height:0);ctx.scale(x?-1:1,y?-1:1);ctx.drawImage(bitmap,0,0)}
  else if(id!=='image-dpi')throw Error('unsupported');
  const blob=await png(c,id==='image-dpi'?validNumber(o.dpi,36,1200):undefined);progress(1,1);return {outputs:[{name:id.slice(6)+'.png',blob}],report:report+(id==='image-dpi'?`\nDPI: ${o.dpi}; print: ${(originalWidth/o.dpi*25.4).toFixed(2)} × ${(originalHeight/o.dpi*25.4).toFixed(2)} mm`:'')};
 }finally{bitmap.close();if(c)c.width=c.height=0}
}
