import {CHARACTER_MAP} from './preeti-map.ts';
import {preetiToUnicode} from './preeti-forward.ts';
export {preetiToUnicode};
const inverse:Record<string,string>={};
for(const [key,value] of Object.entries(CHARACTER_MAP))if(!(value in inverse))inverse[value]=key;
Object.assign(inverse,{'आ':'cf','ई':'O{','ऊ':'pm','ऐ':'P]','ओ':'cf]','औ':'cf}','फ':'km','झ':'em','ण':'0f','ष':'if','क्ष':'If','क्र':'s|','क्त':'Qm','ो':'f]','ौ':'f}','ि':'l','र्':'/\\'});
const keys=Object.keys(inverse).sort((a,b)=>b.length-a.length);
export function unicodeToPreeti(text:string){
 const normalized=text.normalize('NFC');
 // Move pre-base i before the entire consonant cluster and reph after its cluster.
 const reordered=normalized.replace(/((?:[क-ह]्)*[क-ह])ि/g,'ि$1').replace(/र्((?:[क-ह]्)*[क-ह][ािीुूृेैोौंँः]*)/g,'$1{');
 let out='';for(let i=0;i<reordered.length;){const ch=reordered[i];if(/\s/.test(ch)||ch==='{'){out+=ch;i++;continue}const key=keys.find(k=>reordered.startsWith(k,i));if(!key)throw Error('mapping');out+=inverse[key];i+=key.length;}
 // Never silently return a corrupt reverse mapping; legacy encodings are ambiguous.
 if(preetiToUnicode(out).normalize('NFC')!==normalized)throw Error('mapping');return out;
}
export function convertText(text:string,reverse:boolean){if(text.length>10000||text.split(/\s+/).some(s=>s.length>200))throw Error('text-limit');return reverse?unicodeToPreeti(text):preetiToUnicode(text)}
