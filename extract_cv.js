const fs = require('fs');
const http = require('http');

const pdfPath = 'portafolio/CV_Brandon_Steven_Guerrero_Pacheco (1).pdf';
let extractedText = '';

try {
  const buf = fs.readFileSync(pdfPath);
  const str = buf.toString('latin1');
  const regex = /\(([^)]+)\)/g;
  let match;
  let textChunks = [];
  while ((match = regex.exec(str)) !== null) {
    let t = match[1]
      .replace(/\\([()\\])/g, '$1')
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t');
    if (t.trim().length > 1 && !t.includes('c2pa') && !t.includes('OpenAI') && !t.includes('ReportLab') && !t.includes('SSL.com')) {
      textChunks.push(t);
    }
  }
  extractedText = textChunks.join('\n');
  fs.writeFileSync('cv_clean.txt', extractedText, 'utf8');
  console.log('Extracted clean text:', extractedText.substring(0, 500));
} catch (err) {
  extractedText = 'Error: ' + err.message;
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(extractedText);
});

server.listen(3000, () => {
  console.log('Server running on 3000');
});
