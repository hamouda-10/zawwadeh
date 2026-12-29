const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const ROOT_DIR = __dirname;
const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/README.md',
]);

app.use((req, res, next) => {
  const reqPath = req.path || '/';
  if (BLOCKED_FILES.has(reqPath) || reqPath.split('/').some((part) => part.startsWith('.'))) {
    return res.status(404).end();
  }
  next();
});

app.use(express.static(ROOT_DIR, { dotfiles: 'ignore' }));

app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path)) {
    return res.sendFile(path.join(ROOT_DIR, 'index.html'));
  }
  res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`Zawwadeh server running at http://${HOST}:${PORT}`);
});
