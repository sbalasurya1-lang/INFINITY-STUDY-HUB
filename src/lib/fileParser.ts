import * as pdfjsLib from 'pdfjs-dist';

// Initialize PDF.js worker safely for web browser environment
if (typeof window !== 'undefined') {
  try {
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      // Use standard cloudflare CDN worker matching pdfjs-dist or unpkg
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs`;
    }
  } catch (err) {
    console.warn('PDF.js worker initialization notice:', err);
  }
}

export interface ParsedFileResult {
  name: string;
  mimeType: string;
  size: number;
  base64Data: string;
  dataUrl: string;
  isImage: boolean;
  isPdf: boolean;
  extractedText?: string;
  pageCount?: number;
}

export interface FileValidationResult {
  valid: boolean;
  errorMessage?: string;
}

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const SUPPORTED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
];

export function validateUploadedFile(file: File): FileValidationResult {
  if (!file) {
    return { valid: false, errorMessage: 'No file selected.' };
  }

  // Check file size limit (10MB)
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      errorMessage: `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please upload a smaller file.`,
    };
  }

  // Check mime type / extension
  const mime = (file.type || '').toLowerCase();
  const name = file.name.toLowerCase();

  const isSupportedType =
    SUPPORTED_MIME_TYPES.some((type) => mime.startsWith(type) || mime === type) ||
    name.endsWith('.pdf') ||
    name.endsWith('.jpg') ||
    name.endsWith('.jpeg') ||
    name.endsWith('.png') ||
    name.endsWith('.webp') ||
    name.endsWith('.gif') ||
    name.endsWith('.txt') ||
    name.endsWith('.md') ||
    name.endsWith('.csv') ||
    name.endsWith('.json');

  if (!isSupportedType) {
    return {
      valid: false,
      errorMessage: `Unsupported file type "${file.type || file.name}". Please upload a PDF, PNG, JPG, or Text document.`,
    };
  }

  return { valid: true };
}

export function readFileAsBase64(file: File): Promise<{ base64: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      resolve({ base64, dataUrl });
    };
    reader.onerror = (error) => {
      reject(new Error(`Failed to read file: ${error}`));
    };
    reader.readAsDataURL(file);
  });
}

export async function extractPdfTextContent(file: File): Promise<{ text: string; numPages: number }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useWorkerFetch: false,
      useSystemFonts: true,
    });

    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= Math.min(numPages, 20); pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageItems = textContent.items
        .map((item: any) => (typeof item?.str === 'string' ? item.str : ''))
        .filter(Boolean)
        .join(' ');

      if (pageItems.trim()) {
        pageTexts.push(`[Page ${pageNum}]\n${pageItems.trim()}`);
      }
    }

    const fullExtractedText = pageTexts.join('\n\n');
    return {
      text: fullExtractedText || 'No readable text layer found in this PDF (might be a scanned document).',
      numPages,
    };
  } catch (error) {
    console.warn('Direct PDF text extraction fallback:', error);
    // Fallback: Return informative extraction note so AI analyzes it with vision/OCR
    return {
      text: `[PDF Document: ${file.name} (${(file.size / 1024).toFixed(1)} KB)] - Attached for AI study analysis and doubt solving.`,
      numPages: 1,
    };
  }
}

/**
 * Universal Processor for Images and PDFs
 */
export async function processUploadedFile(file: File): Promise<ParsedFileResult> {
  const validation = validateUploadedFile(file);
  if (!validation.valid) {
    throw new Error(validation.errorMessage || 'Invalid file.');
  }

  const { base64, dataUrl } = await readFileAsBase64(file);
  const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  let extractedText: string | undefined = undefined;
  let pageCount: number | undefined = undefined;

  if (isPdf) {
    const pdfData = await extractPdfTextContent(file);
    extractedText = pdfData.text;
    pageCount = pdfData.numPages;
  } else if (!isImage) {
    // Text based files (.txt, .md, .csv, .json)
    try {
      extractedText = await file.text();
    } catch {
      // ignore
    }
  }

  return {
    name: file.name,
    mimeType: file.type || (isPdf ? 'application/pdf' : isImage ? 'image/jpeg' : 'application/octet-stream'),
    size: file.size,
    base64Data: base64,
    dataUrl,
    isImage,
    isPdf,
    extractedText,
    pageCount,
  };
}
