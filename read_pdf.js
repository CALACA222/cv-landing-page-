const fs = require('fs');
const pdf = require('pdf-parse');

const pdfPath = 'C:/Users/brand/Downloads/CV_Brandon_Steven_Guerrero_Pacheco (1).pdf';
const dataBuffer = fs.readFileSync(pdfPath);

pdf(dataBuffer).then(function(data) {
    const text = data.text;
    fs.writeFileSync('cv_text.txt', text, 'utf8');
    console.log('EXTRACTED_START');
    console.log(text);
    console.log('EXTRACTED_END');
}).catch(function(err) {
    console.error('Error:', err);
});