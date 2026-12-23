export function latinDigits(value:string){return value.replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966));}
export function decimal(value:string,places=2):bigint{
 const text=latinDigits(value).trim();if(!/^\d+(?:\.\d+)?$/.test(text))throw Error('number');const [whole,fraction='']=text.split('.');if(fraction.length>places||whole.length>9)throw Error('number');return BigInt(whole)*10n**BigInt(places)+BigInt(fraction.padEnd(places,'0'));
}
export const round=(n:bigint,d:bigint)=>(n+d/2n)/d;
export function money(cents:bigint,currency='NPR'){return `${currency} ${cents/100n}.${(cents%100n).toString().padStart(2,'0')}`;}
