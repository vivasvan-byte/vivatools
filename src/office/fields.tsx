import {useId,cloneElement,type ReactElement,type ReactNode} from 'react';
import {useText} from '../locale';
export function Field({en,ne,value,onChange,multiline=false,type='text',children,maxLength=4000}:{en:string;ne:string;value?:string;onChange?:(v:string)=>void;multiline?:boolean;type?:string;children?:ReactNode;maxLength?:number}){
 const t=useText(),id=useId();return <div className="office-field"><label htmlFor={id}>{t(en,ne)}</label>{children?cloneElement(children as ReactElement<{id?:string}>,{id}):multiline?<textarea id={id} maxLength={maxLength} rows={3} value={value} onChange={e=>onChange?.(e.target.value)}/>:<input id={id} type={type} maxLength={500} value={value} onChange={e=>onChange?.(e.target.value)}/>}</div>;
}
