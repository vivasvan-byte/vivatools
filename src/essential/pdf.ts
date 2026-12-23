import {PDFDocument,degrees} from 'pdf-lib';
import {load} from '../pdf/engine';
import {PAGE_LIMIT,bounded,validNumber,type Options,type Result} from './types';
const pdf=(bytes:Uint8Array,name:string)=>({name,blob:new Blob([bytes as Uint8Array<ArrayBuffer>],{type:'application/pdf'})});
async function qpdf(){const q=await import('@arshad-shah/qpdf-wasm');const {default:url}=await import('@arshad-shah/qpdf-wasm/qpdf.wasm?url');q.configure({wasmUrl:url});return q}
export async function processPdfExtra(id:string,files:File[],o:Options,progress:(n:number,total:number)=>void):Promise<Result>{
 bounded(files,1);const bytes=new Uint8Array(await files[0].arrayBuffer());
 if(id==='pdf-unlock'){
  if(!o.password||o.password.length>127)throw Error('password');const q=await qpdf();
  const r=await q.run([`--password=${o.password}`,'--json','--json-key=encrypt','input.pdf'],{'input.pdf':bytes});
  if(r.exitCode!==0)throw Error('password');let enc;try{enc=JSON.parse(r.stdout).encrypt}catch{throw Error('invalid')}
  if(!enc.encrypted)throw Error('not-encrypted');if(!enc.ownerpasswordmatched)throw Error('owner');
  const output=(await q.decrypt(bytes,o.password)).bytes;const d=await load(output);if(d.getPageCount()>PAGE_LIMIT)throw Error('pages');return {outputs:[pdf(output,'unlocked.pdf')],report:`Pages: ${d.getPageCount()}`};
 }
 const doc=await load(bytes);if(doc.getPageCount()>PAGE_LIMIT)throw Error('pages');const report=`Pages: ${doc.getPageCount()}`;
 if(id==='pdf-protect'){
  if(!/^[\x21-\x7e]{8,64}$/.test(o.password))throw Error('new-password');const q=await qpdf();const output=await q.encrypt(bytes,{userPassword:o.password,ownerPassword:o.password});if(output.warnings.length)throw Error('invalid');return {outputs:[{...pdf(output.bytes,'protected.pdf'),preview:files[0]}],report};
 }
 if(id==='pdf-page-size'){
  const width=validNumber(o.width,20,1000)*72/25.4,height=validNumber(o.height,20,1000)*72/25.4,margin=validNumber(o.margin,0,400)*72/25.4;if(margin*2>=Math.min(width,height))throw Error('options');const out=await PDFDocument.create();
  for(let i=0;i<doc.getPageCount();i++){const p=doc.getPage(i),crop=p.getCropBox();const rotation=((p.getRotation().angle%360)+360)%360;if(![0,90,180,270].includes(rotation))throw Error('options');const embedded=await out.embedPage(p,{left:crop.x,bottom:crop.y,right:crop.x+crop.width,top:crop.y+crop.height});const w=rotation%180?embedded.height:embedded.width,h=rotation%180?embedded.width:embedded.height;const scale=Math.min((width-2*margin)/w,(height-2*margin)/h);let x=(width-w*scale)/2,y=(height-h*scale)/2;if(rotation===90)y+=h*scale;if(rotation===180){x+=w*scale;y+=h*scale}if(rotation===270)x+=w*scale;out.addPage([width,height]).drawPage(embedded,{x,y,width:embedded.width*scale,height:embedded.height*scale,rotate:degrees(-rotation)});progress(i+1,doc.getPageCount())}
  return {outputs:[pdf(await out.save(),'page-size.pdf')],report};
 }
 throw Error('unsupported');
}
