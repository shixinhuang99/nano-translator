import fs from 'node:fs';
import path from 'node:path';

const distDir = 'dist';
const publicDir = 'public';

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

fs.copyFileSync(
  path.join(publicDir, 'manifest.json'),
  path.join(distDir, 'manifest.json'),
);

if (fs.existsSync('output.css')) {
  fs.copyFileSync('output.css', path.join(distDir, 'output.css'));
}

const popupHtmlDest = path.join(distDir, 'popup.html');
if (fs.existsSync(popupHtmlDest)) {
  let html = fs.readFileSync(popupHtmlDest, 'utf-8');
  html = html.replace(
    /<script[^>]*src="[^"]*src\/popup\/popup\.tsx"[^>]*><\/script>/,
    '<script type="module" src="popup.js"></script>',
  );
  fs.writeFileSync(popupHtmlDest, html, 'utf-8');
}

if (fs.existsSync(path.join(publicDir, 'icons'))) {
  const iconsDir = path.join(distDir, 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }

  const icons = fs.readdirSync(path.join(publicDir, 'icons'));
  icons.forEach((icon) => {
    fs.copyFileSync(
      path.join(publicDir, 'icons', icon),
      path.join(iconsDir, icon),
    );
  });
}

console.log('Build complete! Extension files copied to dist/');
