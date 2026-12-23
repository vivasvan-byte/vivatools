import {bsMonths} from './bs-data.ts';
import {latinDigits} from '../shared/calculations.ts';
export type Civil={year:number;month:number;day:number};
export const months=['Baisakh','Jestha','Asar','Shrawan','Bhadra','Ashwin','Kartik','Mangsir','Poush','Magh','Falgun','Chaitra'];
export const monthsNe=['वैशाख','जेठ','असार','साउन','भदौ','असोज','कात्तिक','मंसिर','पुस','माघ','फागुन','चैत'];
const DAY=86400000,epoch=Date.UTC(1943,3,14)/DAY;
const total=bsMonths.flat().reduce((a,b)=>a+b,0);
export const minDay=epoch,maxDay=epoch+total-1;
export function digits(text:string|number,ne:boolean){return ne?String(text).replace(/\d/g,c=>'०१२३४५६७८९'[+c]):String(text)}
export function iso(d:Civil){return `${d.year}-${String(d.month).padStart(2,'0')}-${String(d.day).padStart(2,'0')}`}
export function monthLength(year:number,month:number,bs=false){if(!Number.isInteger(year)||!Number.isInteger(month)||month<1||month>12)throw Error('date');if(bs){if(year<2000||year>2090)throw Error('range');return bsMonths[year-2000][month-1]}if(year<1600||year>9999)throw Error('range');return new Date(Date.UTC(year,month,0)).getUTCDate()}
export function validate(d:Civil,bs=false){if(!Number.isInteger(d.day)||d.day<1||d.day>monthLength(d.year,d.month,bs))throw Error('date');return d}
export function parseDate(text:string,bs=false){const m=/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(latinDigits(text).trim());if(!m)throw Error('date');return validate({year:+m[1],month:+m[2],day:+m[3]},bs)}
export function dayNumber(d:Civil){validate(d);return Date.UTC(d.year,d.month-1,d.day)/DAY}
export function fromDay(day:number):Civil{const d=new Date(day*DAY);return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()}}
export function bsToDay(d:Civil){validate(d,true);let n=epoch+d.day-1;for(let y=2000;y<d.year;y++)n+=bsMonths[y-2000].reduce((a,b)=>a+b,0);for(let m=1;m<d.month;m++)n+=monthLength(d.year,m,true);return n}
export function dayToBS(day:number):Civil{if(!Number.isInteger(day)||day<minDay||day>maxDay)throw Error('range');let n=day-epoch;for(let y=2000;y<=2090;y++)for(let m=1;m<=12;m++){const len=monthLength(y,m,true);if(n<len)return {year:y,month:m,day:n+1};n-=len}throw Error('range')}
export function today(now=new Date()):Civil{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const get=(key:string)=>Number(parts.find(p=>p.type===key)!.value);return {year:get('year'),month:get('month'),day:get('day')}}
function addMonths(d:Civil,n:number){const index=d.year*12+d.month-1+n,year=Math.floor(index/12),month=index%12+1;return {year,month,day:Math.min(d.day,monthLength(year,month))}}
// Gregorian civil anniversaries; Feb 29 becomes Feb 28 in non-leap years.
export function age(birth:Civil,asOf:Civil){const b=dayNumber(birth),a=dayNumber(asOf);if(b>a)throw Error('future');let count=(asOf.year-birth.year)*12+asOf.month-birth.month;if(dayNumber(addMonths(birth,count))>a)count--;const anchor=addMonths(birth,count);let next={year:asOf.year,month:birth.month,day:Math.min(birth.day,monthLength(asOf.year,birth.month))};if(dayNumber(next)<a){const year=asOf.year+1;if(year>9999)throw Error('range');next={year,month:birth.month,day:Math.min(birth.day,monthLength(year,birth.month))}}return {years:Math.floor(count/12),months:count%12,days:a-dayNumber(anchor),elapsed:a-b,next,remaining:dayNumber(next)-a}}
