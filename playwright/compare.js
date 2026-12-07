// Une cada captura de la app con su referencia del prototipo: node playwright/compare.js
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const W = 402;
const H = 874;
const read = (f) => PNG.sync.read(fs.readFileSync(path.join(__dirname, f)));
const names = fs
  .readdirSync(path.join(__dirname, 'app'))
  .filter((f) => fs.existsSync(path.join(__dirname, 'reference', f)));

for (let i = 0; i < names.length; i += 2) {
  const out = new PNG({ width: W * 4 + 18, height: H });
  names.slice(i, i + 2).forEach((name, j) => {
    const x = j * (W * 2 + 12);
    PNG.bitblt(read(`reference/${name}`), out, 49, 43, W, H, x, 0);
    PNG.bitblt(read(`app/${name}`), out, 0, 0, W, H, x + W + 6, 0);
  });
  fs.writeFileSync(path.join(__dirname, 'app', `compare-${i / 2 + 1}.png`), PNG.sync.write(out));
}
