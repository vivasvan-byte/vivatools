import {decimal,latinDigits,round} from '../office/calculations.ts';
import {neSmall} from './number-data.ts';
export function vat(amount:string,rate:string,inclusive:boolean){const a=decimal(amount),r=decimal(rate);if(r>10000n)throw Error('rate');const net=inclusive?round(a*10000n,10000n+r):a;const tax=inclusive?a-net:round(net*r,10000n);return {net,tax,gross:net+tax}}
const small='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function below100(n:number,ne:boolean):string{return ne?neSmall[n]:n<20?small[n]:tens[Math.floor(n/10)]+(n%10?' '+small[n%10]:'')}
const groups:[bigint,string,string][]=[[100000000000n,'kharab','खरब'],[1000000000n,'arab','अरब'],[10000000n,'crore','करोड'],[100000n,'lakh','लाख'],[1000n,'thousand','हजार'],[100n,'hundred','सय']];
function integer(n:bigint,ne:boolean):string{for(const [unit,en,np] of groups)if(n>=unit)return integer(n/unit,ne)+' '+(ne?np:en)+(n%unit?' '+integer(n%unit,ne):'');return below100(Number(n),ne)}
export function numberWords(input:string,npr=false){const s=latinDigits(input).trim();if(!/^-?\d{1,12}(?:\.\d{1,6})?$/.test(s))throw Error('number-range');const negative=s.startsWith('-'),[whole,fraction='']=s.replace(/^-/,'').split('.');if(npr&&fraction.length>2)throw Error('paisa');const n=BigInt(whole),nonzero=n>0n||/[1-9]/.test(fraction);return [false,true].map(ne=>{const sign=negative&&nonzero?(ne?'ऋणात्मक ':'minus '):'';if(npr){const paisa=BigInt(fraction.padEnd(2,'0'));return sign+integer(n,ne)+(ne?' रुपैयाँ र ':' rupees and ')+integer(paisa,ne)+(ne?' पैसा':' paisa')}return sign+integer(n,ne)+(fraction?(ne?' दशमलव ':' point ')+[...fraction].map(c=>below100(+c,ne)).join(' '):'')})}
export type Fraction={n:bigint;d:bigint};
export const landUnits:Record<string,{en:string;ne:string;factor:Fraction}>={
 ropani:{en:'Ropani',ne:'रोपनी',factor:{n:5476n,d:1n}},aana:{en:'Aana',ne:'आना',factor:{n:1369n,d:4n}},paisa:{en:'Paisa',ne:'पैसा',factor:{n:1369n,d:16n}},daam:{en:'Daam',ne:'दाम',factor:{n:1369n,d:64n}},
 bigha:{en:'Bigha',ne:'बिघा',factor:{n:72900n,d:1n}},kattha:{en:'Kattha',ne:'कट्ठा',factor:{n:3645n,d:1n}},dhur:{en:'Dhur',ne:'धुर',factor:{n:729n,d:4n}},
 sqft:{en:'Square feet',ne:'वर्ग फुट',factor:{n:1n,d:1n}},sqm:{en:'Square meters',ne:'वर्ग मिटर',factor:{n:100000000n,d:9290304n}},sqyd:{en:'Square yards',ne:'वर्ग गज',factor:{n:9n,d:1n}},acre:{en:'Acre',ne:'एकड',factor:{n:43560n,d:1n}},hectare:{en:'Hectare',ne:'हेक्टर',factor:{n:1000000000000n,d:9290304n}}
};
export function landValue(value:string,unit:string):Fraction{const f=landUnits[unit]?.factor;if(!f)throw Error('unit');return {n:decimal(value,6)*f.n,d:1000000n*f.d}}
export function sumLand(parts:Fraction[]):Fraction{return parts.reduce((a,b)=>({n:a.n*b.d+b.n*a.d,d:a.d*b.d}),{n:0n,d:1n})}
export function inUnit(area:Fraction,unit:string):Fraction{const f=landUnits[unit]?.factor;if(!f)throw Error('unit');return {n:area.n*f.d,d:area.d*f.n}}
export function fixed(x:Fraction,places=6){const scale=10n**BigInt(places),n=round(x.n*scale,x.d);return `${n/scale}.${String(n%scale).padStart(places,'0')}`}
export function compound(area:Fraction,hill:boolean){const units=hill?['ropani','aana','paisa','daam']:['bigha','kattha','dhur'],ratios=hill?[256n,16n,4n,1n]:[400n,20n,1n];const smallest=inUnit(area,units.at(-1)!);let ticks=round(smallest.n*1000000n,smallest.d);return units.map((unit,i)=>{const size=ratios[i]*1000000n;if(i===units.length-1)return {unit,value:fixed({n:ticks,d:1000000n})};const value=ticks/size;ticks%=size;return {unit,value:String(value)}})}
