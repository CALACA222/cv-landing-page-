const fs = require('fs');

try {
  const buf = fs.readFileSync('portafolio/CV_Brandon_Steven_Guerrero_Pacheco (1).pdf');
  const str = buf.toString('latin1');

  // Extract all text inside parentheses in PDF content streams
  const regex = /\(([^)]+)\)/g;
  let match;
  let textChunks = [];
  while ((match = regex.exec(str)) !== null) {
    let t = match[1]
      .replace(/\\([()\\])/g, '$1')
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t');
    if (t.trim().length > 1 && !t.includes('c2pa') && !t.includes('OpenAI') && !t.includes('ReportLab')) {
      textChunks.push(t);
    }
  }

  const cleanText = textChunks.join(' ');
  fs.writeFileSync('cv_clean.txt', cleanText, 'utf8');
  console.log('Clean CV text extracted successfully.');
} catch (e) {
  console.error('Error:', e.message);
}
