import fs from 'fs';
import path from 'path';
import https from 'https';

const url = 'https://www.freiewaehler.eu/bund/wahlprogramm/';
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const destDir = path.join(process.cwd(), 'data', 'programme');
const destPath = path.join(destDir, 'freie-waehler.html');

fs.mkdirSync(destDir, { recursive: true });

const file = fs.createWriteStream(destPath);
const request = https.get(url, { headers: { 'User-Agent': ua, 'Accept-Language': 'de-DE,de;q=0.9' } }, (res) => {
  if (res.statusCode !== 200) {
    console.error('Failed to fetch, status', res.statusCode);
    process.exit(1);
  }
  res.pipe(file);
  file.on('finish', () => {
    file.close();
    console.log('Saved to', destPath);
  });
});
request.on('error', (e) => {
  console.error('Error fetching', e.message);
  process.exit(1);
});
