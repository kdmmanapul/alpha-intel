import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = path.join(root, "public", "images", "ai_favicon.png");
const background = "#111512";

async function squareIcon(size, logoScale = 0.7, round = false) {
  const logoSize = Math.round(size * logoScale);
  const logo = await sharp(source)
    .resize(logoSize, logoSize, { fit: "contain", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  let image = sharp({
    create: { width: size, height: size, channels: 4, background },
  }).composite([{ input: logo, gravity: "centre" }]);

  if (round) {
    const mask = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white"/></svg>`,
    );
    image = image.composite([{ input: mask, blend: "dest-in" }]);
  }

  return image.png().toBuffer();
}

async function transparentForeground(size, logoScale = 0.58) {
  const logoSize = Math.round(size * logoScale);
  const logo = await sharp(source)
    .resize(logoSize, logoSize, { fit: "contain", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function write(relativePath, contents) {
  const destination = path.join(root, relativePath);
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, contents);
}

const pwaSizes = [72, 96, 128, 144, 152, 192, 384, 512];
for (const size of pwaSizes) {
  await write(`public/icons/icon-v2-${size}x${size}.png`, await squareIcon(size));
}
await write("public/icons/apple-touch-icon-v2.png", await squareIcon(180));
await write("public/icons/maskable-icon-v2-512x512.png", await squareIcon(512, 0.58));

const androidDensities = {
  mdpi: { launcher: 48, foreground: 108 },
  hdpi: { launcher: 72, foreground: 162 },
  xhdpi: { launcher: 96, foreground: 216 },
  xxhdpi: { launcher: 144, foreground: 324 },
  xxxhdpi: { launcher: 192, foreground: 432 },
};

for (const [density, sizes] of Object.entries(androidDensities)) {
  const directory = `android/app/src/main/res/mipmap-${density}`;
  await write(`${directory}/ic_launcher.png`, await squareIcon(sizes.launcher));
  await write(`${directory}/ic_launcher_round.png`, await squareIcon(sizes.launcher, 0.68, true));
  await write(
    `${directory}/ic_launcher_foreground.png`,
    await transparentForeground(sizes.foreground),
  );
}

await write(
  "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png",
  await squareIcon(1024),
);

console.log("Generated Alpha Intel PWA, Android, and iOS app icons.");
