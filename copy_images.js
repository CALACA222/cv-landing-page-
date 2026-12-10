const fs = require('fs');
const path = require('path');

// Create assets directory
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
}

// Copy images
const srcBanner = "C:\\Users\\brand\\AppData\\Local\\Temp\\claude\\bed656fe34c54e61\\f6934510-dcb4-47e2-9bcf-0a0da6aebcc4\\images\\1.jpg";
const srcPhoto = "C:\\Users\\brand\\AppData\\Local\\Temp\\claude\\bed656fe34c54e61\\f6934510-dcb4-47e2-9bcf-0a0da6aebcc4\\images\\2.jpg";

const destBanner = path.join(assetsDir, 'banner.jpg');
const destPhoto = path.join(assetsDir, 'photo.jpg');

try {
    fs.copyFileSync(srcBanner, destBanner);
    console.log('Banner copied successfully');
} catch(e) {
    console.error('Error copying banner:', e.message);
}

try {
    fs.copyFileSync(srcPhoto, destPhoto);
    console.log('Photo copied successfully');
} catch(e) {
    console.error('Error copying photo:', e.message);
}