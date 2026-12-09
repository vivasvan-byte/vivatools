import {Minimize2,Scaling,Crop,RotateCw,FileImage,ImageDown,ImagePlus,ShieldCheck,Stamp,Images,CaseSensitive,Columns2} from 'lucide-react';
export const imageMeta:Record<string,{icon:typeof Crop;en:string;ne:string}>={
'image-compress':{icon:Minimize2,en:'Re-encode with adjustable quality and compare actual sizes.',ne:'गुणस्तर छानेर पुनःएन्कोड र वास्तविक आकार तुलना गर्नुहोस्।'},
'image-resize':{icon:Scaling,en:'Set pixel dimensions with optional aspect-ratio preservation.',ne:'अनुपात कायम राख्ने विकल्पसहित पिक्सेल आकार बदल्नुहोस्।'},
'image-crop':{icon:Crop,en:'Crop an exact pixel rectangle from the oriented image.',ne:'दिशा मिलाइएको तस्बिरबाट निश्चित पिक्सेल क्षेत्र काट्नुहोस्।'},
'image-rotate':{icon:RotateCw,en:'Rotate 90, 180 or 270 degrees without clipping.',ne:'नकाटीकन ९०, १८० वा २७० डिग्री घुमाउनुहोस्।'},
'image-jpg-to-png':{icon:FileImage,en:'Convert JPEG pixels into a PNG image.',ne:'JPEG पिक्सेललाई PNG तस्बिरमा बदल्नुहोस्।'},
'image-png-to-jpg':{icon:ImageDown,en:'Convert PNG to JPEG with a chosen background.',ne:'छानेको पृष्ठभूमिसहित PNG लाई JPEG मा बदल्नुहोस्।'},
'image-to-webp':{icon:ImagePlus,en:'Create a static WebP with adjustable quality.',ne:'गुणस्तर छानेर स्थिर WebP बनाउनुहोस्।'},
'image-remove-metadata':{icon:ShieldCheck,en:'Export a PNG with verified image-only chunks.',ne:'तस्बिरका आवश्यक खण्ड मात्र भएको प्रमाणित PNG निकाल्नुहोस्।'},
'image-watermark':{icon:Stamp,en:'Add a centered text watermark with adjustable opacity.',ne:'पारदर्शिता छानेर बीचमा पाठ वाटरमार्क थप्नुहोस्।'},
'image-batch-resize':{icon:Images,en:'Resize a batch sequentially and download a ZIP.',ne:'तस्बिरहरू पालैपालो आकार बदलेर ZIP डाउनलोड गर्नुहोस्।'},
'image-batch-rename':{icon:CaseSensitive,en:'Rename copies in a ZIP without changing their bytes.',ne:'बाइट नबदली प्रतिलिपिको नाम परिवर्तन गरी ZIP बनाउनुहोस्।'},
'image-compare':{icon:Columns2,en:'Compare two images side by side or with a slider.',ne:'दुई तस्बिर छेउछाउ वा स्लाइडरबाट तुलना गर्नुहोस्।'}};
