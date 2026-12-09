import {inspect,processImages} from './engine';
import {MAX_BYTES,MAX_FILES,MAX_TOTAL_PIXELS} from './formats';
self.onmessage=async({data})=>{
 try{
  if(typeof OffscreenCanvas==='undefined'||typeof createImageBitmap==='undefined')throw Error('unsupported');
  const files:File[]=data.files;if(!files.length||files.length>MAX_FILES||files.reduce((n,f)=>n+f.size,0)>MAX_BYTES)throw Error('size');
  if(data.inspect){const entries=[],errors=[];let pixels=0;for(let i=0;i<files.length;i++){try{const item=await inspect(files[i]);if(pixels+item.width*item.height>MAX_TOTAL_PIXELS)throw Error('size');pixels+=item.width*item.height;entries.push({index:i,...item});}catch(e){errors.push({name:files[i].name,code:e instanceof Error?e.message:'invalid'});}self.postMessage({progress:{done:i+1,total:files.length}});}self.postMessage({entries,errors});}
  else self.postMessage(await processImages(data.id,files,data.options,(done,total)=>self.postMessage({progress:{done,total}})));
 }catch(e){self.postMessage({error:e instanceof Error?e.message:'invalid'});}
};
