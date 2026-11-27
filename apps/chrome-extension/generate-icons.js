const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="24" fill="#3b82f6"/>
  <path d="M32 40h64v8H32zM32 56h48v8H32zM32 72h56v8H32zM32 88h40v8H32z" fill="#fff"/>
  <circle cx="96" cy="96" r="20" fill="#fff"/>
  <path d="M90 96l8-8 4 4-12 12-8-8z" fill="#3b82f6"/>
</svg>`;

const sizes = [16, 48, 128];

async function generateIcons() {
  for (const size of sizes) {
    await sharp(Buffer.from(svg))
      .resize(size, size)
      .png()
      .toFile(path.join(iconsDir, `icon${size}.png`));
    console.log(`Generated icon${size}.png`);
  }
}

generateIcons().then(() => console.log('Done!')).catch(console.error);