import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const distDir = path.join(__dirname, 'dist');

app.use(express.static(distDir, { maxAge: '1h' }));

app.get('/healthz', (_req, res) => {
  res.status(200).json({ status: 'ok', app: 'tangtang-town' });
});

app.use((_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Tangtang's Town server listening on port ${PORT}`);
});
