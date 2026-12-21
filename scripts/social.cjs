// Optional artwork exporter. The site build serves the checked-in files as-is.
const { mkdirSync, readFileSync } = require('node:fs');
const fontkit = require('fontkit');
const sharp = require('sharp');
const woff2 = require('wawoff2');

const ink = '#f4f2ec', pink = '#ff0099', paper = '#111';
const width = 1200, height = 630;

function surface(w, h, artwork) {
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="${paper}"/>${artwork}</svg>`)).removeAlpha();
}

// Draw positioned glyphs so the rasterizer never substitutes system fonts.
function line(x, baseline, size, runs) {
  const start = x;
  const svg = runs.map(([text, font, color = ink, tracking = -0.035]) => {
    const scale = size / font.unitsPerEm;
    const { glyphs, positions } = font.layout(text);
    return glyphs.map((glyph, i) => {
      const { xOffset, yOffset, xAdvance } = positions[i];
      const transform = `translate(${x + scale * xOffset} ${baseline - scale * yOffset}) scale(${scale} ${-scale})`;
      x += scale * xAdvance + size * tracking;
      return `<path fill="${color}" transform="${transform}" d="${glyph.path.toSVG()}"/>`;
    }).join('');
  }).join('');
  if (x > width - start + 6) throw new Error('Line exceeds the right margin: ' + runs[0][0]);
  return svg;
}

async function photography() {
  const sources = [
    'in-the-studio-with-catherine-ko-chen/01',
    'max-dhrithi-wedding/07',
    'friendswithbikes-jerseys/09'
  ];
  const gap = 14;
  const photos = await Promise.all(sources.map(name =>
    sharp('assets/photos/' + name + '-small.webp').resize({ height: 546 }).png().toBuffer({ resolveWithObject: true })));
  const span = photos.reduce((sum, image) => sum + image.info.width, gap * (photos.length - 1));
  let left = Math.floor((width - span) / 2);
  const frames = photos.map(({ data, info }) => {
    const frame = { input: data, left, top: (height - info.height) / 2 };
    left += info.width + gap;
    return frame;
  });
  await sharp({ create: { width, height, channels: 3, background: paper } })
    .composite(frames).jpeg({ quality: 90, mozjpeg: true }).toFile('assets/share/photography.jpg');
}

async function main() {
  mkdirSync('assets/share', { recursive: true });
  const geist = fontkit.create(Buffer.from(await woff2.decompress(readFileSync('assets/fonts/Geist-Variable.woff2'))));
  const heading = geist.getVariation({ wght: 550 });
  const body = geist.getVariation({ wght: 475 });
  const italic = fontkit.openSync(process.env.GEORGIA_ITALIC || '/System/Library/Fonts/Supplemental/Georgia Italic.ttf');
  const mono = fontkit.openSync('assets/fonts/GeistMono-Variable.woff2');
  const card = (name, svg) => surface(width, height, svg).png().toFile('assets/share/' + name + '.png');

  await card('home',
    line(90, 282, 122, [['Hi, I’m Behzod.', heading]]) +
    line(90, 422, 122, [['I’m ', heading], ['long ', heading, pink], ['humanity', italic, pink], ['.', italic]]));
  await card('writing',
    line(90, 192, 98, [['I like introducing my', body]]) +
    line(90, 297, 98, [['friends to each other,', body]]) +
    line(90, 402, 98, [['so I thought I’d try it', body]]) +
    line(90, 507, 98, [['with ', body], ['my essays.', italic, pink]]));
  await card('now',
    `<circle cx="107" cy="172" r="12" fill="${pink}"/>` +
    line(139, 183, 32, [['NOW IN SEATTLE', mono, ink, 0.05]]) +
    line(90, 331, 102, [['What’s worth bringing', body]]) +
    line(90, 447, 102, [['people ', body], ['together', italic, pink], [' for?', body]]));
  await photography();

  for (const [name, size] of [['icon', 192], ['apple-touch-icon', 180], ['favicon', 32]]) {
    const icon = sharp('scripts/Behzod_dots.webp').resize(size, size);
    // Keep the white dots from blending into the black background at tab size.
    if (name === 'favicon') icon.gamma();
    await icon.png().toFile('assets/' + name + '.png');
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
