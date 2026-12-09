import {processPdfExtra} from './pdf';
import {BYTE_LIMIT} from './types';
self.onmessage=async e=>{try{const result=await processPdfExtra(e.data.id,e.data.files,e.data.options,(done,total)=>self.postMessage({progress:{done,total}}));if(result.outputs.reduce((n,f)=>n+f.blob.size,0)>BYTE_LIMIT)throw Error('size');self.postMessage({result})}catch(e){const code=(e as Error).message;self.postMessage({error:['size','pages','password','owner','new-password','not-encrypted','png','options','encrypted','metadata'].includes(code)?code:'invalid'})}};
