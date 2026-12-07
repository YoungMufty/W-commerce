/**
 * Root Vercel Serverless Entrypoint for /api routes
 * Hardened for Vercel Lambda cold-starts, monorepo bundling, and graceful error recovery
 */
'use strict';
process.env.VERCEL = process.env.VERCEL || '1';

const path = require('path');

// Safe dotenv loading (production env variables are injected by Vercel directly)
if (!process.env.VERCEL_ENV) {
  try {
    const dotenv = require('dotenv');
    const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';
    dotenv.config({ path: path.resolve(__dirname, `../${envFile}`) });
    dotenv.config({ path: path.resolve(__dirname, '../.env') });
  } catch (_) {
    // Non-fatal if dotenv or env files are absent
  }
}

let app = null;
let bootError = null;

try {
  app = require('../backend/src/app.cjs');
} catch (err) {
  bootError = err;
  console.error('[Vercel Serverless Cold Boot Fatal Error]:', err);
}

function sendJsonError(res, statusCode, payload) {
  if (res.headersSent) return;
  try {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(payload));
  } catch (writeErr) {
    console.error('[Vercel Serverless Response Write Error]:', writeErr);
  }
}

const handler = (req, res) => {
  if (bootError) {
    console.error('[Vercel Serverless Boot Failure Serving Request]:', bootError);
    return sendJsonError(res, 500, {
      success: false,
      code: 'SERVERLESS_BOOT_ERROR',
      message: 'Serverless initialization failed: ' + (bootError.message || String(bootError)),
      details: bootError.stack ? bootError.stack.split('\n').slice(0, 6) : []
    });
  }

  // Handle URL normalization when Vercel rewrites routes to /api/index.js
  if (req.url === '/api/index.js' || req.url.startsWith('/api/index.js?')) {
    const forwardedUrl = req.headers['x-vercel-original-url'] || req.headers['x-matched-path'] || req.headers['x-forwarded-uri'];
    if (forwardedUrl) {
      req.url = forwardedUrl;
    }
  }

  try {
    return app(req, res);
  } catch (handlerErr) {
    console.error('[Vercel Serverless Uncaught Handler Error]:', handlerErr);
    return sendJsonError(res, 500, {
      success: false,
      code: 'HANDLER_ERROR',
      message: 'Request execution error: ' + (handlerErr.message || String(handlerErr))
    });
  }
};

handler.app = app;
module.exports = handler;
