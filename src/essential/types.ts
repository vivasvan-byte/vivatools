export type Options={password:string;mode:string;width:number;height:number;margin:number;dpi:number;columns:number;gap:number;background:string;tolerance:number;brightness:number;contrast:number;saturation:number;x:number;y:number;zoom:number;copies:number;axis:string;text:string};
export const defaults:Options={password:'',mode:'default',width:210,height:297,margin:10,dpi:100,columns:3,gap:5,background:'#ffffff',tolerance:30,brightness:0,contrast:0,saturation:100,x:50,y:50,zoom:1,copies:8,axis:'horizontal',text:''};
export type Output={name:string;blob:Blob;preview?:Blob};
export type Result={outputs:Output[];report?:string};
export const BYTE_LIMIT=20*1024*1024,PAGE_LIMIT=50;
export function validNumber(n:number,min:number,max:number){if(!Number.isFinite(n)||n<min||n>max)throw Error('options');return n}
export function bounded(files:File[],max=1){if(!files.length||files.length>max||files.reduce((n,f)=>n+f.size,0)>BYTE_LIMIT)throw Error('size')}
