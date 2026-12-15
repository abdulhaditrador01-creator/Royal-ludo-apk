const express = require('express');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const publicDir = path.join(__dirname, 'www');

app.use(express.static(publicDir));

app.get('/firebase-applet-config.json', (_req, res) => {
  res.sendFile(path.join(__dirname, 'firebase-applet-config.json'));
});

app.get('/api/dice', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ roll: crypto.randomInt(1, 7) });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Ludo Royale server running at http://${HOST}:${PORT}`);
});
