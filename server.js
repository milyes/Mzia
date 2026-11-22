import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  IDEES_STARTUPS,
  CATEGORIES,
  LEADS_MAX_BODY,
  PRODUCT,
  VERSION,
  ZCoreStore,
  generatePaymentForm,
} from './src/mcldz.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const app = express();
const store = new ZCoreStore();

app.use(express.json({ limit: `${LEADS_MAX_BODY}b` }));
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// Existing static HTML pages
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index.html', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get(['/dashboard', '/dashboard.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get(['/pitch', '/pitch.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'pitch.html'));
});

app.get(['/lancer', '/Lancer_bin.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'Lancer_bin.html'));
});

// Ported from src/mcldz/server.py
app.post('/save-lead', (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
      return res.status(400).json({ status: 'error' });
    }
    store.saveLead(req.body);
    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    store.errorHandler.handle('ERROR', 'server', err.message);
    return res.status(400).json({ status: 'error' });
  }
});

app.get('/leads', (_req, res) => {
  return res.status(200).json(store.leads);
});

// Ported from src/mcldz/cib.py
app.get('/payment-form', (req, res) => {
  const order = String(req.query.order || 'ORD_DEMO');
  const amount = String(req.query.amount || '5000');
  const project = String(req.query.project || PRODUCT);
  res.type('text/html').send(generatePaymentForm(project, order, amount));
});

// Ported from src/mcldz/forge.py & ideas.py
app.get('/api/ideas', (_req, res) => {
  res.json({
    ideas: IDEES_STARTUPS.map(([idea, category], index) => ({ id: index + 1, idea, category })),
    categories: CATEGORIES,
  });
});

app.get('/api/projects', (_req, res) => {
  const projects = Array.from(store.projects.values()).map((p) => p.rapport);
  res.json({ projects });
});

app.post('/api/forge', (req, res) => {
  try {
    const rawIdea = req.body?.idea;
    const project = store.createStartup(rawIdea);
    res.status(201).json({
      status: 'ok',
      rapport: project.rapport,
      urls: {
        site: `/projects/${project.id}/index.html`,
        logo: `/projects/${project.id}/logo.svg`,
        rapport: `/projects/${project.id}/rapport.json`,
      },
    });
  } catch (err) {
    store.errorHandler.handle('WARNING', 'forge', err.message);
    res.status(400).json({ status: 'error', error: err.message });
  }
});

// Ported generated project artifacts for dashboard.html & forged startups
app.get('/projects/:id/index.html', (req, res) => {
  const project = store.projects.get(req.params.id);
  if (!project) return res.status(404).send('Projet non trouve');
  res.type('text/html').send(project.html);
});

app.get('/projects/:id/logo.svg', (req, res) => {
  const project = store.projects.get(req.params.id);
  if (!project) return res.status(404).send('Logo non trouve');
  res.type('image/svg+xml').send(project.svg);
});

app.get('/projects/:id/rapport.json', (req, res) => {
  const project = store.projects.get(req.params.id);
  if (!project) return res.status(404).json({ status: 'not_found' });
  res.json(project.rapport);
});

app.get('/projects/:id/leads.json', (req, res) => {
  const project = store.projects.get(req.params.id);
  if (!project) return res.status(404).json([]);
  res.json(project.leads);
});

// Ported from plateforme.py & logger.py / error_handler.py
app.get('/api/status', (_req, res) => {
  res.json({
    product: PRODUCT,
    version: VERSION,
    session_id: store.sessionId,
    uptime_seconds: Math.floor((Date.now() - store.startTime) / 1000),
    projects_count: store.projects.size,
    leads_count: store.leads.length,
    error_stats: store.errorHandler.getStats(),
  });
});

app.get('/api/logs', (_req, res) => {
  res.json({ logs: store.logs });
});

app.get('/api/errors', (_req, res) => {
  res.json({
    stats: store.errorHandler.getStats(),
    recent: store.errorHandler.getRecent(10),
  });
});

// Unmigrated /api/* stub
app.all('/api/*', (_req, res) => {
  res.status(501).json({ error: 'Not yet migrated' });
});

// Serve docs if requested
app.use('/docs', express.static(path.join(__dirname, 'docs')));

app.use((_req, res) => {
  res.status(404).json({ status: 'not_found' });
});

app.listen(PORT, HOST, () => {
  console.log(`${PRODUCT} v${VERSION} running on http://${HOST}:${PORT}`);
});
