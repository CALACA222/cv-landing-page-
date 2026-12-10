const fs = require('fs');

// Try using pdf-parse if available, otherwise use built-in approach
let pdfParse;
try {
    pdfParse = require('pdf-parse');
} catch(e) {
    console.log('pdf-parse not available, trying alternative...');
}

const pdfPath = 'portafolio/CV_Brandon_Steven_Guerrero_Pacheco (1).pdf';
const dataBuffer = fs.readFileSync(pdfPath);

if (pdfParse) {
    pdfParse(dataBuffer).then(function(data) {
        console.log('=== PDF TEXT EXTRACTION ===');
        console.log(data.text);
    }).catch(function(err) {
        console.error('Error:', err);
    });
} else {
    // Fallback: try to extract text from PDF objects
    const str = dataBuffer.toString('latin1');

    // Look for text objects in PDF
    const textRegex = /\(([^)]+)\)/g;
    let match;
    let textChunks = [];
    while ((match = textRegex.exec(str)) !== null) {
        let t = match[1]
            .replace(/\\([()\\])/g, '$1')
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t');
        if (t.trim().length > 2 &&
            !t.includes('c2pa') &&
            !t.includes('OpenAI') &&
            !t.includes('ReportLab') &&
            !t.includes('SSL.com') &&
            !t.includes('Content Credentials') &&
            !t.includes('opensource') &&
            !/^[\x00-\x1F\x7F-\xFF]+$/.test(t)) {
            textChunks.push(t);
        }
    }
    console.log('=== EXTRACTED TEXT CHUNKS ===');
    console.log(textChunks.join('\n\n'));
}