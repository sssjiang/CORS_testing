const express = require('express');
const morgan = require('morgan');

const app = express();
app.use(morgan('dev'));
app.use(express.json());

const ORIGIN_A = 'http://localhost:3050';

function setAllowOrigin(res, origin = ORIGIN_A) {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
}

// 1) Simple GET: success (no preflight)
app.get('/simple-ok', (req, res) => {
  setAllowOrigin(res);
  res.json({ route: '/simple-ok', ok: true, note: 'Simple GET allowed' });
});

// 2) Simple GET: blocked (no CORS headers)
app.get('/simple-block', (req, res) => {
  res.json({ route: '/simple-block', ok: true, note: 'No CORS headers -> browser should block' });
});

// 3) Preflight success: POST JSON with custom header
app.options('/preflight-ok', (req, res) => {
  console.log('--204')
  setAllowOrigin(res);
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Token');
  res.setHeader('Access-Control-Max-Age', '600');
  res.sendStatus(204);
});

app.post('/preflight-ok', (req, res) => {
  console.log('--200')
  setAllowOrigin(res);
  res.json({ route: '/preflight-ok', ok: true, received: req.body, token: req.get('X-Token') || null });
});

// 4) Preflight fail: allow wrong headers (will fail browser preflight)
app.options('/preflight-bad-headers', (req, res) => {
  console.log('---204')
  setAllowOrigin(res);
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); // Missing X-Token on purpose
  res.sendStatus(204);
});

app.post('/preflight-bad-headers', (req, res) => {
  console.log('---200')
  setAllowOrigin(res);
  res.json({ route: '/preflight-bad-headers', ok: true, note: 'You should not see this in browser due to failed preflight' });
});

// 5) Credentials success: requires specific origin (not *) and ACA-C true
app.get('/cred-ok', (req, res) => {
  setAllowOrigin(res);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.json({ route: '/cred-ok', ok: true, note: 'Credentials allowed (cookie may or may not be set depending on browser policy)' });
});

// 6) Credentials fail: origin * with credentials -> browser blocks
app.get('/cred-bad-origin', (req, res) => {
  setAllowOrigin(res, '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.json({ route: '/cred-bad-origin', ok: true, note: 'Should be blocked: credentials+* origin' });
});

// 7) Expose headers demo
app.get('/expose-headers', (req, res) => {
  setAllowOrigin(res);
  res.setHeader('Access-Control-Expose-Headers', 'X-Demo');
  res.setHeader('X-Demo', '42');
  res.json({ route: '/expose-headers', ok: true });
});

app.get('/expose-headers-missing', (req, res) => {
  setAllowOrigin(res);
  res.setHeader('X-Demo', '42'); // Not exposed -> JS cannot read it
  res.json({ route: '/expose-headers-missing', ok: true });
});

const PORT = 3060;
app.listen(PORT, () => {
  console.log(`Origin B API server running at http://localhost:${PORT}`);
}); 