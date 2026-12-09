import {convertText} from './preeti.ts';
self.onmessage=(e:MessageEvent<{text:string;reverse:boolean}>)=>{try{self.postMessage({result:convertText(e.data.text,e.data.reverse)})}catch(error){self.postMessage({error:(error as Error).message})}};
