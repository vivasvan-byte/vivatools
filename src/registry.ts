import tools from './tools.json';

export type ToolRecord = {
  id: string;
  name: string;
  status: string;
  category: string;
  group: string;
  description: string;
};

export { tools };

export const categories = [
  ['pdf', 'Document Tools', 'कागजात उपकरण'],
  ['nepali', 'Nepali Tools', 'नेपाली उपकरण'],
] as const;

export const nepaliNamesById: Record<string, string> = {
  'pdf-merge': 'PDF जोड्नुहोस्',
  'pdf-split': 'PDF विभाजन',
  'pdf-compress-basic': 'PDF सङ्कुचन',
  'pdf-to-word': 'PDF बाट Word',
  'word-to-pdf': 'Word बाट PDF',
  'pdf-to-excel': 'PDF बाट Excel',
  'excel-to-pdf': 'Excel बाट PDF',
  'pdf-edit': 'PDF सम्पादन',
  'pdf-to-jpg': 'PDF बाट JPG',
  'pdf-jpg-to-pdf': 'JPG बाट PDF',
  'pdf-protect': 'PDF सुरक्षा',
  'pdf-text-extract': 'PDF पाठ निकाल्नुहोस्',
  'pdf-rotate': 'PDF घुमाउनुहोस्',
  'pdf-delete-pages': 'पृष्ठ हटाउनुहोस्',
  'pdf-organize': 'पृष्ठ क्रम मिलाउनुहोस्',
  'pdf-page-numbers': 'पृष्ठ सङ्ख्या थप्नुहोस्',
  'pdf-watermark': 'वाटरमार्क थप्नुहोस्',
  'pdf-unlock': 'PDF खोल्नुहोस्',
  'nepali-bs-to-ad': 'वि.सं. बाट ई.सं.',
  'nepali-ad-to-bs': 'ई.सं. बाट वि.सं.',
  'nepali-calendar': 'नेपाली पात्रो',
  'nepali-preeti-to-unicode': 'प्रीति बाट युनिकोड',
  'nepali-unicode-to-preeti': 'युनिकोड बाट प्रीति',
  'nepali-age': 'उमेर गणना',
  'nepali-number-words': 'अङ्कबाट शब्द',
  'nepali-land-area': 'नेपाली जग्गा क्षेत्रफल',
  'nepali-vat': 'नेपाल भ्याट क्याल्कुलेटर',
};

export const essentialTools = (tools as ToolRecord[]).filter(t => t.group === 'essential');
export const additionalTools = (tools as ToolRecord[]).filter(t => t.group === 'additional');
export const nepaliTools = (tools as ToolRecord[]).filter(t => t.group === 'nepali');

export function toolName(id: string, ne: boolean): string {
  const tool = (tools as ToolRecord[]).find(t => t.id === id);
  if (!tool) return id;
  return ne ? (nepaliNamesById[id] ?? tool.name) : tool.name;
}
