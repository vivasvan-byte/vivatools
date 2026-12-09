import {cleanPng, dimensions, inspectHeader, safeName, MAX_BYTES, MAX_FILES, MAX_TOTAL_PIXELS, type Format} from './formats';
export type Options = { width: number; height: number; aspect: boolean; x: number; y: number; angle: number; quality: number; format: Format; background: string; text: string; opacity: number; name: string };
export type Result = { name: string; blob: Blob; width: number; height: number; verified?: boolean };
export async function decode(file: Blob) {
  const bytes = new Uint8Array(await file.arrayBuffer()); const header = inspectHeader(bytes);
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(new Blob([bytes], {type:header.type}), {imageOrientation:'from-image',colorSpaceConversion:'default'}); }
  catch { throw Error('invalid'); }
  try { dimensions(bitmap.width,bitmap.height); return {bitmap,type:header.type}; }
  catch (e) { bitmap.close(); throw e; }
}
export async function inspect(file: File) {
  const {bitmap,type} = await decode(file);
  try {
    const scale = Math.min(1,360/bitmap.width,260/bitmap.height);
    const canvas = new OffscreenCanvas(Math.max(1,Math.round(bitmap.width*scale)),Math.max(1,Math.round(bitmap.height*scale)));
    canvas.getContext('2d')!.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const preview = await canvas.convertToBlob({type:'image/png'}); canvas.width=canvas.height=0;
    return {width:bitmap.width,height:bitmap.height,type,preview};
  } finally { bitmap.close(); }
}
export async function transform(id: string, file: File, options: Options, index = 0): Promise<Result> {
  const {bitmap,type} = await decode(file); let canvas: OffscreenCanvas | undefined;
  try {
    const originalWidth=bitmap.width, originalHeight=bitmap.height;
    if (id==='image-batch-rename') return {blob:file,name:`${safeName(options.name)}-${String(index+1).padStart(3,'0')}.${type==='image/jpeg'?'jpg':type.split('/')[1]}`,width:originalWidth,height:originalHeight};
    if (id==='image-jpg-to-png' && type!=='image/jpeg' || id==='image-png-to-jpg' && type!=='image/png') throw Error('source');
    let width=originalWidth,height=originalHeight,x=0,y=0,sw=originalWidth,sh=originalHeight;
    if (id==='image-resize'||id==='image-batch-resize') { width=options.width; height=options.aspect?Math.max(1,Math.round(originalHeight*width/originalWidth)):options.height; }
    if (id==='image-crop') { x=options.x;y=options.y;sw=width=options.width;sh=height=options.height;if (![x,y,sw,sh].every(Number.isInteger)||x<0||y<0||x+sw>originalWidth||y+sh>originalHeight)throw Error('crop'); }
    if (id==='image-rotate') { if (![90,180,270].includes(options.angle))throw Error('options');if(options.angle%180){width=originalHeight;height=originalWidth;} }
    dimensions(width,height);
    if (!Number.isFinite(options.quality)||options.quality<.1||options.quality>1||!/^#[0-9a-f]{6}$/i.test(options.background))throw Error('options');
    let format=options.format;
    if (id==='image-jpg-to-png'||id==='image-remove-metadata')format='image/png';
    if (id==='image-png-to-jpg')format='image/jpeg';
    if (id==='image-to-webp')format='image/webp';
    if (!['image/png','image/jpeg','image/webp'].includes(format))throw Error('format');
    canvas=new OffscreenCanvas(width,height);const ctx=canvas.getContext('2d',{colorSpace:'srgb'})!;
    if(format==='image/jpeg'){ctx.fillStyle=options.background;ctx.fillRect(0,0,width,height);}
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    if(id==='image-rotate'){ctx.translate(width/2,height/2);ctx.rotate(options.angle*Math.PI/180);ctx.drawImage(bitmap,-originalWidth/2,-originalHeight/2);ctx.resetTransform();}
    else ctx.drawImage(bitmap,x,y,sw,sh,0,0,width,height);
    if(id==='image-watermark'){
      const text=options.text.trim();if(!text||text.length>120||!Number.isFinite(options.opacity)||options.opacity<.1||options.opacity>1)throw Error('text');
      let fontSize=Math.max(1,Math.min(width/12,height/6,64));ctx.font=`${fontSize}px sans-serif`;
      const measured=ctx.measureText(text).width;if(measured>width*.9)fontSize*=width*.9/measured;
      ctx.font=`${fontSize}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.strokeStyle='#000000';ctx.lineWidth=Math.max(1,fontSize/20);ctx.globalAlpha=options.opacity;ctx.strokeText(text,width/2,height/2);ctx.fillText(text,width/2,height/2);
    }
    let blob=await canvas.convertToBlob({type:format,quality:options.quality});if(blob.type!==format)throw Error('encoder');
    if(id==='image-remove-metadata'){const clean=cleanPng(new Uint8Array(await blob.arrayBuffer()));blob=new Blob([clean],{type:'image/png'});}
    const actual=inspectHeader(new Uint8Array(await blob.arrayBuffer()));if(actual.type!==format||actual.width!==width||actual.height!==height)throw Error('encoder');
    return {blob,width,height,name:`${safeName(options.name)}${id==='image-batch-resize'?'-'+String(index+1).padStart(3,'0'):''}.${format==='image/jpeg'?'jpg':format.split('/')[1]}`,verified:id==='image-remove-metadata'};
  } finally {bitmap.close();if(canvas)canvas.width=canvas.height=0;}
}
export async function processImages(id:string,files:File[],options:Options,progress:(done:number,total:number)=>void) {
  if(!files.length||files.length>MAX_FILES||files.reduce((n,f)=>n+f.size,0)>MAX_BYTES)throw Error('size');
  const results:Result[]=[],errors:{name:string;code:string}[]=[];let bytes=0,pixels=0;
  for(let i=0;i<files.length;i++){
    try{const result=await transform(id,files[i],options,i);if(bytes+result.blob.size>MAX_BYTES||pixels+result.width*result.height>MAX_TOTAL_PIXELS)throw Error('size');bytes+=result.blob.size;pixels+=result.width*result.height;results.push(result);}
    catch(e){errors.push({name:files[i].name,code:e instanceof Error?e.message:'invalid'});}
    progress(i+1,files.length);
  }
  let zip:Blob|undefined;
  if(id==='image-batch-resize'||id==='image-batch-rename'){
    if(results.length){const {default:JSZip}=await import('jszip');const archive=new JSZip();for(const r of results)archive.file(r.name,await r.blob.arrayBuffer());zip=await archive.generateAsync({type:'blob',compression:'STORE',streamFiles:true});}
  }
  return {results,errors,zip};
}
