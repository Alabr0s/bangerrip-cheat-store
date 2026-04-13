import type { Plugin } from 'vite';
import { verifyLicenseKey, setCachedDB, getCachedDB } from './api-server';

// Global database cache
let dbCache: any = null;
let lastUpdate = 0;

// Store connected clients for broadcasting updates
const connectedClients: Set<any> = new Set();

export function apiPlugin(): Plugin {
  return {
    name: 'api-plugin',
    configureServer(server) {
      // Endpoint to update database cache
      server.middlewares.use((req, res, next) => {
        if (req.url === '/api/update-cache' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => {
            body += chunk.toString();
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              dbCache = data;
              lastUpdate = Date.now();
              setCachedDB(data);
              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true }));
            } catch (error) {
              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: 'Invalid JSON' }));
            }
          });
          return;
        }
        next();
      });

      // Endpoint to get updated database (for client sync)
      server.middlewares.use((req, res, next) => {
        if (req.url === '/api/get-cache' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          
          if (!dbCache) {
            res.statusCode = 404;
            res.end(JSON.stringify({ success: false, error: 'No cache available' }));
            return;
          }
          
          res.statusCode = 200;
          res.end(JSON.stringify({ success: true, data: dbCache }));
          return;
        }
        next();
      });

      // Main API endpoint
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/v1')) {
          const url = new URL(req.url, 'http://localhost:3000');
          const key = url.searchParams.get('key');
          const hwid = url.searchParams.get('hwid');
          const procid = url.searchParams.get('procid');
          const apiscreet = url.searchParams.get('apiscreet');
          
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          
          if (!key || !hwid || !procid || !apiscreet) {
            res.statusCode = 400;
            res.end(JSON.stringify({ 
              success: false, 
              error: 'Missing parameters: key, hwid, procid, apiscreet required' 
            }));
            return;
          }
          
          // Check if database is cached
          if (!dbCache) {
            res.statusCode = 503;
            res.end(JSON.stringify({ 
              success: false, 
              error: 'Database not initialized. Please visit the main site first to initialize the API.',
              note: 'Open http://localhost:3000 in your browser first'
            }));
            return;
          }
          
          // Verify license
          const result = verifyLicenseKey(key, hwid, procid, apiscreet);
          
          // If HWID was bound, update the cache
          if (result.needsUpdate && result.updatedDB) {
            dbCache = result.updatedDB;
            setCachedDB(result.updatedDB);
          }
          
          res.statusCode = result.success ? 200 : 400;
          
          // Remove internal fields from response
          const { needsUpdate, updatedDB, ...responseData } = result;
          res.end(JSON.stringify(responseData));
          return;
        }
        next();
      });
    }
  };
}
