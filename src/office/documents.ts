import 'regenerator-runtime/runtime';
import fontkit from '@pdf-lib/fontkit';
import {PDFDocument, PDFHexString, beginText, endText, setFontAndSize, setTextMatrix, showText, setFillingRgbColor, pushGraphicsState, popGraphicsState, rgb, type PDFPage} from 'pdf-lib';
import {totals,money,decimal} from './calculations';
import type {DocumentData} from './model';
export async function makeDocument(data:DocumentData,fonts:{latin:Uint8Array;nepali:Uint8Array}){
 if(JSON.stringify({...data,logo:undefined,signature:undefined,photo:undefined}).length>24000)throw Error('length');
 const doc=await PDFDocument.create();doc.registerFontkit(fontkit);doc.setTitle(data.title||data.kind);doc.setCreator('VivaTools');
 const raw=[fontkit.create(fonts.latin),fontkit.create(fonts.nepali)];
 const embedded=await Promise.all([doc.embedFont(fonts.latin,{subset:false}),doc.embedFont(fonts.nepali,{subset:false})]);
 const resources=new WeakMap<PDFPage,ReturnType<PDFPage['node']['newFontDictionary']>[]>();
 function runs(text:string){const groups:{font:number;text:string}[]=[];for(const {segment} of new Intl.Segmenter('ne',{granularity:'grapheme'}).segment(text)){const font=/[\u0900-\u097f\ua8e0-\ua8ff]/u.test(segment)?1:0;const last=groups.at(-1);if(last?.font===font)last.text+=segment;else groups.push({font,text:segment});}return groups.map(g=>{const layout=raw[g.font].layout(g.text);if(layout.glyphs.some(g=>g.id===0))throw Error('glyph');return {...g,layout};});}
 function width(text:string,size:number){return runs(text).reduce((n,r)=>n+r.layout.positions.reduce((v,p)=>v+p.xAdvance,0)*size/raw[r.font].unitsPerEm,0);}
 function draw(page:PDFPage,text:string,x:number,y:number,size=11,color:[number,number,number]=[.12,.16,.22]){
 let keys=resources.get(page);if(!keys){keys=embedded.map(f=>page.node.newFontDictionary(f.name,f.ref));resources.set(page,keys);}
 page.pushOperators(pushGraphicsState(),setFillingRgbColor(...color),beginText());let cursor=x;
 for(const run of runs(text)){const scale=size/raw[run.font].unitsPerEm;page.pushOperators(setFontAndSize(keys[run.font],size));let cy=y;for(let i=0;i<run.layout.glyphs.length;i++){const glyph=run.layout.glyphs[i],pos=run.layout.positions[i];page.pushOperators(setTextMatrix(1,0,0,1,cursor+pos.xOffset*scale,cy+pos.yOffset*scale),showText(PDFHexString.of(glyph.id.toString(16).padStart(4,'0'))));cursor+=pos.xAdvance*scale;cy+=pos.yAdvance*scale;}}
 page.pushOperators(endText(),popGraphicsState());
 }
 const landscape=data.kind==='office-certificate'&&data.landscape;const W=landscape?841.89:595.28,H=landscape?595.28:841.89,margin=48;
 let page:PDFPage,y=H-margin;const accent:[number,number,number]=data.template==='classic'?[.22,.22,.24]:[.12,.30,.60];
 function newPage(){if(doc.getPageCount()>=15)throw Error('pages');page=doc.addPage([W,H]);y=H-margin;if(data.kind==='office-certificate'){page.drawRectangle({x:22,y:22,width:W-44,height:H-44,borderWidth:data.template==='classic'?2:1,borderColor:rgb(...accent)});if(data.template==='classic')page.drawRectangle({x:28,y:28,width:W-56,height:H-56,borderWidth:.5,borderColor:rgb(...accent)});else page.drawRectangle({x:22,y:H-34,width:W-44,height:12,color:rgb(...accent)});}}
 newPage();
 function ensure(height:number){if(y-height<margin+20)newPage();}
 function wrap(text:string,size:number,maxWidth:number){const lines:string[]=[];for(const paragraph of text.replace(/\t/g,'    ').split(/\r?\n/)){let line='';for(const token of paragraph.split(/(\s+)/)){if(width(line+token,size)<=maxWidth){line+=token;continue}if(line.trim())lines.push(line.trimEnd());line='';if(width(token,size)<=maxWidth){line=token.trimStart();continue}for(const {segment} of new Intl.Segmenter('ne',{granularity:'grapheme'}).segment(token)){if(width(line+segment,size)>maxWidth&&line){lines.push(line);line='';}line+=segment;}}lines.push(line.trimEnd());}return lines;}
 function text(value:string,size=11,gap=6,center=false){for(const line of wrap(value,size,W-margin*2)){ensure(size*1.65);const x=center?(W-width(line,size))/2:margin;draw(page,line,x,y,size);y-=size*1.65;}y-=gap;}
 function heading(value:string){ensure(60);y-=8;if(data.template==='modern'){page.drawRectangle({x:margin,y:y-7,width:W-margin*2,height:24,color:rgb(.94,.96,.99)});}draw(page,value,margin,y,13,accent);y-=29;}
 async function image(bytes:Uint8Array|undefined,maxWidth:number,maxHeight:number,align='left'){if(!bytes)return;if(bytes.length>4*1024*1024)throw Error('image');const img=await doc.embedPng(bytes);const scale=Math.min(maxWidth/img.width,maxHeight/img.height);const w=img.width*scale,h=img.height*scale;ensure(h+40);page.drawImage(img,{x:align==='center'?(W-w)/2:margin,y:y-h,width:w,height:h});y-=h+32;}
 const tr=(en:string,ne:string)=>data.ne?ne:en;
 if(data.kind==='office-cv'){
  await image(data.photo,80,90);text(data.name||tr('Your name','तपाईंको नाम'),24,8,data.template==='classic');text(data.contact,10,12,data.template==='classic');
  for(const section of data.sections){if(!section.body.trim())continue;heading(section.title);text(section.body);}
 }else if(data.kind==='office-certificate'){
  await image(data.logo,100,60,'center');y-=16;text(data.title||tr('Certificate','प्रमाणपत्र'),27,20,true);text(data.organization,16,18,true);text(data.name||tr('Recipient','प्राप्तकर्ता'),25,20,true);text(data.description,14,18,true);text(data.date,11,16,true);await image(data.signature,140,45,'center');text(data.signatory,12,5,true);
  if(doc.getPageCount()>1)throw Error('certificate-overflow');
 }else{
  await image(data.logo,110,65);text(data.business,16,10);const title=data.kind==='office-invoice'?tr('INVOICE','बीजक'):data.kind==='office-quotation'?tr('QUOTATION','मूल्य प्रस्ताव'):tr('RECEIPT','रसिद');text(title,24,8);
  text(`${tr('Number','नम्बर')}: ${data.number}    ${tr('Date','मिति')}: ${data.date}`,10);heading(tr('Customer','ग्राहक'));text(data.customer);
  if(data.kind==='office-receipt'){
   heading(tr('Payment received','प्राप्त भुक्तानी'));text(money(decimal(data.amount),data.currency),20);text(`${tr('Method','माध्यम')}: ${data.paymentMethod}`);text(`${tr('Reference','सन्दर्भ')}: ${data.reference}`);text(data.description);
  }else{
   const total=totals(data.items,data.vat,data.tax);heading(tr('Items','वस्तुहरू'));
   for(let i=0;i<data.items.length;i++){const item=data.items[i];ensure(70);text(`${i+1}. ${item.description}`,11,0);text(`${tr('Quantity','परिमाण')}: ${item.quantity}   ${tr('Unit price','एकाइ मूल्य')}: ${money(decimal(item.price),data.currency)}   ${tr('Discount','छुट')}: ${item.discount}%`,9,0);text(`${tr('Line total','पङ्क्ति जम्मा')}: ${money(total.lines[i],data.currency)}`,10,7);}
   heading(tr('Totals','जम्मा हिसाब'));const rows:[[string,string],bigint][]=[[['Subtotal','उपजम्मा'],total.subtotal],[['Discount','छुट'],total.discount],[['Net subtotal','खुद उपजम्मा'],total.net],[[`VAT (${data.vat}%)`,`भ्याट (${data.vat}%)`],total.vat],[[`Other tax (${data.tax}%)`,`अन्य कर (${data.tax}%)`],total.tax],[['Grand total','कुल जम्मा'],total.total]];
   for(const [label,value]of rows)text(`${tr(...label)}: ${money(value,data.currency)}`,label[0]==='Grand total'?16:11,4);
  }
  if(data.notes){heading(tr('Notes','टिप्पणी'));text(data.notes);}
  if(data.terms){heading(tr('Payment terms','भुक्तानी सर्त'));text(data.terms);}
  ensure(100);y-=15;await image(data.signature,140,45);text(`${tr('Authorized signature','अधिकृत हस्ताक्षर')}: ${data.signatory||'________________'}`,11);
 }
 if(data.kind!=='office-certificate')for(let i=0;i<doc.getPageCount();i++)draw(doc.getPage(i),`${i+1} / ${doc.getPageCount()}`,W-margin-40,25,9,[.4,.4,.4]);
 return doc.save({useObjectStreams:true});
}
