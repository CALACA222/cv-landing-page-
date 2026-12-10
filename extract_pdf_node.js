const fs = require('fs');
const pdf = require('pdf-parse');

const pdfPath = 'portafolio/CV_Brandon_Steven_Guerrero_Pacheco (1).pdf';
const dataBuffer = fs.readFileSync(pdfPath);

pdf(dataBuffer).then(function(data) {
    console.log('=== PDF TEXT EXTRACTION ===');
    console.log(data.text);
}).catch(function(err) {
    console.error('Error:', err);
});