// Original bounded local algorithms. No segmentation model or remote dependency.
export function removeSolidBackground(data:Uint8ClampedArray,width:number,height:number,hex:string,tolerance:number){
 if(!/^#[0-9a-f]{6}$/i.test(hex)||!Number.isFinite(tolerance)||tolerance<0||tolerance>100)throw Error('options');
 const color=[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)),limit=tolerance*tolerance*3,count=width*height;
 const seen=new Uint8Array(count),queue=new Uint32Array(count);let head=0,tail=0;
 const visit=(index:number)=>{if(seen[index])return;seen[index]=1;const n=index*4;const distance=(data[n]-color[0])**2+(data[n+1]-color[1])**2+(data[n+2]-color[2])**2;if(data[n+3]===0||distance<=limit)queue[tail++]=index};
 for(let x=0;x<width;x++){visit(x);visit((height-1)*width+x)}for(let y=0;y<height;y++){visit(y*width);visit(y*width+width-1)}
 while(head<tail){const index=queue[head++],x=index%width;data[index*4+3]=0;if(x>0)visit(index-1);if(x<width-1)visit(index+1);if(index>=width)visit(index-width);if(index<count-width)visit(index+width)}
 return tail;
}
export function adjustPixels(data:Uint8ClampedArray,brightness:number,contrast:number,saturation:number){if(![brightness,contrast,saturation].every(Number.isFinite)||Math.abs(brightness)>100||Math.abs(contrast)>100||saturation<0||saturation>200)throw Error('options');const c=(100+contrast)/100,s=saturation/100;for(let i=0;i<data.length;i+=4){const gray=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];for(let k=0;k<3;k++)data[i+k]=Math.round(((gray+(data[i+k]-gray)*s)-127.5)*c+127.5+brightness*2.55)}}
function crc32(bytes:Uint8Array){let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
export function pngDpi(bytes:Uint8Array,dpi:number){if(!Number.isFinite(dpi)||dpi<36||dpi>1200)throw Error('options');const ppm=Math.round(dpi/0.0254),chunk=new Uint8Array(21),view=new DataView(chunk.buffer);view.setUint32(0,9);chunk.set([112,72,89,115],4);view.setUint32(8,ppm);view.setUint32(12,ppm);chunk[16]=1;view.setUint32(17,crc32(chunk.subarray(4,17)));const out=new Uint8Array(bytes.length+21);out.set(bytes.subarray(0,33));out.set(chunk,33);out.set(bytes.subarray(33),54);return out}
