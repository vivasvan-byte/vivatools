import {Combine,Scissors,RotateCw,PanelsTopLeft,FileMinus,Files,ImagePlus,Images,Stamp,ListOrdered,TextSearch,FileArchive} from 'lucide-react';
export const pdfMeta:Record<string,{icon:typeof Combine;en:string;ne:string}>={
'pdf-merge':{icon:Combine,en:'Combine PDFs in your chosen file order.',ne:'छानेको फाइल क्रममा PDF जोड्नुहोस्।'},
'pdf-split':{icon:Scissors,en:'Save each selected page as a separate PDF.',ne:'हरेक छानिएको पृष्ठ छुट्टै PDF मा बचत गर्नुहोस्।'},
'pdf-rotate':{icon:RotateCw,en:'Rotate selected pages by 90, 180 or 270 degrees.',ne:'छानिएका पृष्ठ ९०, १८० वा २७० डिग्री घुमाउनुहोस्।'},
'pdf-organize':{icon:PanelsTopLeft,en:'Select and reorder pages into a new PDF.',ne:'पृष्ठ छान्नुहोस् र नयाँ PDF का लागि क्रम मिलाउनुहोस्।'},
'pdf-delete-pages':{icon:FileMinus,en:'Remove selected pages from a copy of your PDF.',ne:'PDF को प्रतिलिपिबाट छानिएका पृष्ठ हटाउनुहोस्।'},
'pdf-extract-pages':{icon:Files,en:'Save selected pages together in a new PDF.',ne:'छानिएका पृष्ठ एउटै नयाँ PDF मा बचत गर्नुहोस्।'},
'pdf-jpg-to-pdf':{icon:ImagePlus,en:'Place each JPEG on its own image-sized PDF page.',ne:'हरेक JPEG लाई आफ्नै आकारको PDF पृष्ठमा राख्नुहोस्।'},
'pdf-to-jpg':{icon:Images,en:'Export pages as high-resolution JPG (150/300/600 DPI) or lossless PNG.',ne:'पृष्ठलाई उच्च-गुणस्तरको JPG (१५०/३००/६०० DPI) वा हानिरहित PNG मा निकाल्नुहोस्।'},
'pdf-watermark':{icon:Stamp,en:'Add a translucent text watermark to selected pages.',ne:'छानिएका पृष्ठमा अर्धपारदर्शी पाठ वाटरमार्क थप्नुहोस्।'},
'pdf-page-numbers':{icon:ListOrdered,en:'Number selected pages with a chosen starting number.',ne:'छानेको सुरुवाती सङ्ख्याबाट पृष्ठ नम्बर थप्नुहोस्।'},
'pdf-text-extract':{icon:TextSearch,en:'Download selectable text from your chosen pages.',ne:'छानिएका पृष्ठको चयनयोग्य पाठ डाउनलोड गर्नुहोस्।'},
'pdf-compress-basic':{icon:FileArchive,en:'Optimize PDF object storage without rasterizing pages.',ne:'पृष्ठलाई तस्बिर नबनाई PDF वस्तु भण्डारण अनुकूलन गर्नुहोस्।'}};
