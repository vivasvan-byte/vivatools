import {GlobalWorkerOptions,getDocument} from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
GlobalWorkerOptions.workerSrc=workerUrl;
export function openPdf(data:Uint8Array){return getDocument({data:data.slice(),useSystemFonts:true,disableFontFace:false,cMapUrl:'/pdf-assets/cmaps/',cMapPacked:true,standardFontDataUrl:'/pdf-assets/standard_fonts/',wasmUrl:'/pdf-assets/wasm/'});}
export async function renderPage(doc:Awaited<ReturnType<typeof openPdf>['promise']>,number:number,canvas:HTMLCanvasElement,scale:number){const page=await doc.getPage(number);const viewport=page.getViewport({scale});if(viewport.width*viewport.height>16000000||viewport.width>8192||viewport.height>8192){page.cleanup();throw Error('size')}canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);const task=page.render({canvas,viewport,background:'rgb(255,255,255)'});return {task,page};}
