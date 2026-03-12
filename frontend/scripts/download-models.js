import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const modelsDir = path.join(rootDir, 'public', 'models');

const baseUrl =
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights';

const files = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_expression_model-weights_manifest.json',
  'face_expression_model-shard1'
];

const download = (url, dest) =>
  new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close();
          return resolve(download(res.headers.location, dest));
        }

        if (res.statusCode !== 200) {
          file.close();
          return reject(new Error(`Failed to download ${url}. Status: ${res.statusCode}`));
        }

        res.pipe(file);
        file.on('finish', () => file.close(resolve));
      })
      .on('error', (err) => {
        file.close();
        reject(err);
      });
  });

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const run = async () => {
  ensureDir(modelsDir);

  for (const file of files) {
    const dest = path.join(modelsDir, file);
    if (fs.existsSync(dest)) {
      console.log(`Skipping ${file} (already exists)`);
      continue;
    }

    const url = `${baseUrl}/${file}`;
    console.log(`Downloading ${file}...`);
    await download(url, dest);
  }

  console.log('Model download complete.');
};

run().catch((err) => {
  console.error('Model download failed:', err.message);
  process.exit(1);
});
