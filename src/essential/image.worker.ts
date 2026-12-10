import {processImageExtra} from './image';
import {BYTE_LIMIT} from './types';
self.onmessage=async e=>{try{const result=await processImageExtra(e.data.id,e.data.files,e.data.options,(done,total)=>self.postMessage({progress:{done,total}}));if(result.outputs.reduce((n,f)=>n+f.blob.size,0)>BYTE_LIMIT*1.4)throw Error('size');self.postMessage({result})}catch(e){const code=(e as Error).message;self.postMessage({error:['size','dimensions','base64','options','capacity','background','animated'].includes(code)?code:'invalid'})}};
