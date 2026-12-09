import {createContext,useContext} from 'react';
export type Language='en'|'ne';
export const Locale=createContext<Language>('en');
export function useText(){const language=useContext(Locale); return (en:string,ne:string)=>language==='ne'?ne:en;}
export function readPreference(key:string,fallback:string){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
export function savePreference(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* Preferences remain session-only if storage is blocked. */}}
