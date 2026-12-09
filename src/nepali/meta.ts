import {CalendarArrowDown,CalendarArrowUp,CalendarDays,Languages,Type,Cake,WholeWord,Ruler,Calculator} from 'lucide-react';
export const nepaliMeta:Record<string,{icon:typeof Calculator;en:string;ne:string}>={
 'nepali-bs-to-ad':{icon:CalendarArrowDown,en:'Convert validated BS dates to Gregorian dates within the published data range.',ne:'प्रकाशित सीमाभित्र मान्य वि.सं. मितिलाई ई.सं.मा बदल्नुहोस्।'},
 'nepali-ad-to-bs':{icon:CalendarArrowUp,en:'Convert Gregorian dates to BS using a fixed month-length dataset.',ne:'निश्चित मासिक दिनको तालिकाबाट ई.सं. मितिलाई वि.सं.मा बदल्नुहोस्।'},
 'nepali-calendar':{icon:CalendarDays,en:'Browse and print BS months with corresponding Gregorian dates.',ne:'ई.सं. मितिसहित वि.सं. मासिक पात्रो हेर्नुहोस् र छाप्नुहोस्।'},
 'nepali-preeti-to-unicode':{icon:Languages,en:'Convert legacy Preeti text to Unicode with documented mapping limits.',ne:'स्पष्ट सीमासहित पुरानो प्रीति पाठलाई युनिकोडमा बदल्नुहोस्।'},
 'nepali-unicode-to-preeti':{icon:Type,en:'Encode supported Nepali Unicode text for use with a Preeti font.',ne:'प्रीति फन्टका लागि समर्थित नेपाली युनिकोड पाठ एन्कोड गर्नुहोस्।'},
 'nepali-age':{icon:Cake,en:'Calculate Gregorian age and birthdays from AD or BS birth dates.',ne:'ई.सं. वा वि.सं. जन्म मितिबाट ई.सं. उमेर र जन्मदिन गणना गर्नुहोस्।'},
 'nepali-number-words':{icon:WholeWord,en:'Write numbers and NPR amounts in English and Nepali words.',ne:'संख्या र रुपैयाँ रकमलाई अङ्ग्रेजी र नेपाली अक्षरमा लेख्नुहोस्।'},
 'nepali-land-area':{icon:Ruler,en:'Convert individual and compound Nepal land units with explicit precision.',ne:'स्पष्ट शुद्धतासहित नेपालका एकल र मिश्रित जग्गाका एकाइ बदल्नुहोस्।'},
 'nepali-vat':{icon:Calculator,en:'Calculate inclusive or exclusive VAT with exact paisa rounding.',ne:'पैसासम्म यथार्थ गोलाइसहित समावेशी वा बाहेक भ्याट गणना गर्नुहोस्।'}
};
