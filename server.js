import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

const DEFAULT_GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzuSVeyp1Jd0AyJ7FWJubFOcvpIiLNAUGUFlTtbtMmpdITjqe-WH6D4f0X62WP072I_-g/exec';

function getAllowedScriptUrl() {
  const candidate = process.env.GOOGLE_SCRIPT_URL || DEFAULT_GOOGLE_SCRIPT_URL;
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/')
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));

// API proxy endpoint for forwarding inquiries to Google Sheets
app.post('/api/lead', async (req, res) => {
  try {
    const scriptUrl = getAllowedScriptUrl();
    if (!scriptUrl) {
      return res.status(500).json({ success: false, error: 'Webhook endpoint is not configured securely.' });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 30) : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 1000) : '';
    const botCheck = typeof req.body?.bot_check === 'string' ? req.body.bot_check.trim() : '';

    if (botCheck !== '') {
      return res.status(200).json({ success: true });
    }

    const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
    if (name.length < 2 || cleanPhone.length < 9 || !/^[0-9]{9,15}$/.test(cleanPhone)) {
      return res.status(400).json({ success: false, error: 'Invalid inquiry details.' });
    }

    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, message, bot_check: '' })
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    return res.json({ success: true, result: data });
  } catch (error) {
    console.error('Error forwarding inquiry:', error);
    return res.status(500).json({ success: false, error: 'Failed to submit inquiry.' });
  }
});

// Serve strictly public site assets and pages (avoid exposing server/config files)
app.use('/assets', express.static(path.join(__dirname, 'assets'), { dotfiles: 'ignore', index: false }));

// Permanent 301 redirects from legacy English URLs to canonical root URLs
app.get('/en.html', (req, res) => res.redirect(301, '/'));
app.get('/blog-en.html', (req, res) => res.redirect(301, '/blog.html'));

const publicFiles = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/he.html', 'he.html'],
  ['/blog.html', 'blog.html'],
  ['/blog-he.html', 'blog-he.html'],
  ['/blog/5-workflows-to-automate.html', 'blog/5-workflows-to-automate.html'],
  ['/blog/recommended-stack-notion-make-sheets.html', 'blog/recommended-stack-notion-make-sheets.html'],
  ['/blog/second-brain-personal-projects-guide.html', 'blog/second-brain-personal-projects-guide.html'],
  ['/blog/he/5-workflows-to-automate.html', 'blog/he/5-workflows-to-automate.html'],
  ['/blog/he/recommended-stack-notion-make-sheets.html', 'blog/he/recommended-stack-notion-make-sheets.html'],
  ['/blog/he/second-brain-personal-projects-guide.html', 'blog/he/second-brain-personal-projects-guide.html'],
  ['/sitemap.xml', 'sitemap.xml'],
  ['/robots.txt', 'robots.txt'],
  ['/llms.txt', 'llms.txt'],
  ['/CNAME', 'CNAME']
]);

for (const [route, filename] of publicFiles.entries()) {
  app.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, filename));
  });
}

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GlobalCalcPro server running on http://0.0.0.0:${PORT}`);
});
