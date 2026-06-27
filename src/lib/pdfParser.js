// PDF text extraction using pdf.js (runs in browser, no server needed)

export async function extractTextFromPDF(file) {
  // Dynamically import to avoid SSR issues
  const pdfjsLib = await import('pdfjs-dist')

  // Point to the worker (served from CDN for simplicity)
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  let fullText = ''

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const content = await page.getTextContent()
    const pageText = content.items
      .map(item => item.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    fullText += pageText + '\n\n'
  }

  return fullText.trim()
}

// Plain text / .txt file extraction
export async function extractTextFromFile(file) {
  if (file.type === 'application/pdf') {
    return extractTextFromPDF(file)
  }

  // For .txt files
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}
