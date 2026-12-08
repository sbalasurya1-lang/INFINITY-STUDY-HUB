// Lets TypeScript understand Vite's "?url" imports (used for the PDF.js worker file).
declare module '*?url' {
  const url: string;
  export default url;
}
