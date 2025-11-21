
// This script assumes pdfjsLib is available globally, loaded from a CDN.
declare const pdfjsLib: any;

export async function extractTextFromPDF(file: File): Promise<string> {
  const fileReader = new FileReader();

  return new Promise((resolve, reject) => {
    fileReader.onload = async (event) => {
      if (!event.target?.result) {
        return reject(new Error('Failed to read file.'));
      }
      
      const typedarray = new Uint8Array(event.target.result as ArrayBuffer);

      try {
        const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
        const numPages = pdf.numPages;
        let fullText = '';
        
        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        
        resolve(fullText);
      } catch (error) {
        console.error('Error parsing PDF:', error);
        reject(new Error('Could not parse the PDF file. It might be corrupted or protected.'));
      }
    };
    
    fileReader.onerror = (error) => {
      reject(new Error(`File reading error: ${error}`));
    };
    
    fileReader.readAsArrayBuffer(file);
  });
}
