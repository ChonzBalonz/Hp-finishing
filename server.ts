import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeQuoteRequest,
  generateFinishPreviewImage,
  generateShopFormula,
  searchCoatingsKnowledge,
} from './src/server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '15mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Instant Quote & Surface Condition Analysis (gemini-3.1-flash-lite / gemini-4-hydrogen)
  app.post('/api/gemini/quote-analysis', async (req, res) => {
    const { projectType, pieceCount, condition, notes, photoBase64, photoMimeType } = req.body ?? {};
    if (!projectType || typeof projectType !== 'string') {
      res.status(400).json({ error: 'Project type is required.' });
      return;
    }

    const result = await analyzeQuoteRequest({
      projectType: String(projectType).slice(0, 120),
      pieceCount: String(pieceCount ?? 'Not specified').slice(0, 80),
      condition: String(condition ?? 'Moderate wear').slice(0, 120),
      notes: String(notes ?? '').slice(0, 1200),
      photoBase64: typeof photoBase64 === 'string' ? photoBase64 : undefined,
      photoMimeType: typeof photoMimeType === 'string' ? photoMimeType : undefined,
    });

    if (!result.ok) {
      res.status(result.status).json({
        error: result.message,
        requiresPaidKey: result.requiresPaidKey ?? false,
      });
      return;
    }

    res.json({
      modelUsed: result.modelUsed,
      analysis: result.data,
    });
  });

  // 2. Search-Grounded Coatings, VOC & Technical Spec Lookup (gemini-4-hydrogen + googleSearch)
  app.post('/api/gemini/search-coatings', async (req, res) => {
    const { query } = req.body ?? {};
    if (!query || typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ error: 'Please enter a coatings or finishing question.' });
      return;
    }

    const result = await searchCoatingsKnowledge(query.trim().slice(0, 600));
    if (!result.ok) {
      res.status(result.status).json({
        error: result.message,
        requiresPaidKey: result.requiresPaidKey ?? false,
      });
      return;
    }

    res.json({
      modelUsed: result.modelUsed,
      answer: result.answer,
      sources: result.sources,
    });
  });

  // 3. Crew Portal Formula & Grit Schedule Generator (gemini-4-hydrogen)
  app.post('/api/gemini/formula-assist', async (req, res) => {
    const { woodSpecies, coatingType, targetSheen, substrateNotes } = req.body ?? {};
    if (!woodSpecies || !coatingType) {
      res.status(400).json({ error: 'Wood species and coating type are required.' });
      return;
    }

    const result = await generateShopFormula({
      woodSpecies: String(woodSpecies).slice(0, 100),
      coatingType: String(coatingType).slice(0, 100),
      targetSheen: String(targetSheen ?? 'Satin 30°').slice(0, 60),
      substrateNotes: String(substrateNotes ?? '').slice(0, 600),
    });

    if (!result.ok) {
      res.status(result.status).json({
        error: result.message,
        requiresPaidKey: result.requiresPaidKey ?? false,
      });
      return;
    }

    res.json({
      modelUsed: result.modelUsed,
      formula: result.data,
    });
  });

  // 4. High-Resolution Finish Visualization (gemini-3-pro-image-preview with 1K, 2K, 4K)
  app.post('/api/gemini/visualize-finish', async (req, res) => {
    const { surfaceType, woodOrColor, sheen, hardware, imageSize, customDetails } = req.body ?? {};
    if (!surfaceType || !woodOrColor) {
      res.status(400).json({ error: 'Surface type and finish selection are required.' });
      return;
    }

    const normalizedSize =
      imageSize === '4K' || imageSize === '2K' || imageSize === '1K' ? imageSize : '1K';

    const result = await generateFinishPreviewImage({
      surfaceType: String(surfaceType).slice(0, 120),
      woodOrColor: String(woodOrColor).slice(0, 120),
      sheen: String(sheen ?? 'Satin (35°)').slice(0, 60),
      hardware: String(hardware ?? 'Brushed Brass').slice(0, 80),
      imageSize: normalizedSize,
      customDetails: typeof customDetails === 'string' ? customDetails.slice(0, 400) : undefined,
    });

    if (!result.ok) {
      res.status(result.status).json({
        error: result.message,
        requiresPaidKey: result.requiresPaidKey ?? false,
      });
      return;
    }

    res.json({
      modelUsed: result.modelUsed,
      imageSize: result.imageSize,
      imageUrl: result.imageUrl,
      caption: result.caption,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HP Professional Finishing server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
