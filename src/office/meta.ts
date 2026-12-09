import {ReceiptText,FileCheck,Wallet,Contact,Medal,QrCode,WholeWord,Percent} from 'lucide-react';
export const officeMeta:Record<string,{icon:typeof Percent;en:string;ne:string}>={
'office-invoice':{icon:ReceiptText,en:'Create itemized invoices with decimal-safe totals and A4 PDFs.',ne:'शुद्ध दशमलव हिसाब र A4 PDF सहित बीजक बनाउनुहोस्।'},
'office-quotation':{icon:FileCheck,en:'Prepare quotations with discounts, taxes and payment terms.',ne:'छुट, कर र भुक्तानी सर्तसहित मूल्य प्रस्ताव बनाउनुहोस्।'},
'office-receipt':{icon:Wallet,en:'Record received payments in a printable receipt.',ne:'प्राप्त भुक्तानीको मुद्रणयोग्य रसिद बनाउनुहोस्।'},
'office-cv':{icon:Contact,en:'Build a professional CV with ordered sections and two templates.',ne:'क्रम मिलाइएका खण्ड र दुई ढाँचामा व्यावसायिक बायोडाटा बनाउनुहोस्।'},
'office-certificate':{icon:Medal,en:'Create portrait or landscape certificates in two styles.',ne:'दुई शैलीमा ठाडो वा तेर्सो प्रमाणपत्र बनाउनुहोस्।'},
'office-qr':{icon:QrCode,en:'Generate local QR codes for text, links, contacts and Wi-Fi.',ne:'पाठ, लिङ्क, सम्पर्क र Wi-Fi का QR कोड स्थानीय रूपमा बनाउनुहोस्।'},
'office-word-count':{icon:WholeWord,en:'Count Unicode text and estimate reading and speaking time.',ne:'युनिकोड पाठ गन्नुहोस् र पढ्ने/बोल्ने समय अनुमान गर्नुहोस्।'},
'office-percentage':{icon:Percent,en:'Calculate percentages, changes, differences and reverse values.',ne:'प्रतिशत, परिवर्तन, अन्तर र उल्टो मान गणना गर्नुहोस्।'}};
