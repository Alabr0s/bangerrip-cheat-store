import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'dist')));

// In-memory database cache
let dbCache = null;

// API Routes
app.post('/api/update-cache', (req, res) => {
  try {
    dbCache = req.body;
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, error: 'Invalid JSON' });
  }
});

app.get('/api/get-cache', (req, res) => {
  if (!dbCache) {
    res.status(404).json({ success: false, error: 'No cache available' });
    return;
  }
  res.json({ success: true, data: dbCache });
});

app.get('/api/v1', (req, res) => {
  const { key, hwid, procid, apiscreet } = req.query;
  
  if (!key || !hwid || !procid || !apiscreet) {
    res.status(400).json({ 
      success: false, 
      error: 'Missing parameters: key, hwid, procid, apiscreet required' 
    });
    return;
  }
  
  if (!dbCache) {
    res.status(503).json({ 
      success: false, 
      error: 'Database not initialized. Please visit the main site first.',
      note: 'Open the website in your browser first'
    });
    return;
  }
  
  // Verify license
  const { licenses, apiKeys, settings } = dbCache;
  
  // Check API secret
  if (settings.apiSecretKey !== apiscreet) {
    res.status(400).json({ success: false, error: 'Invalid API secret' });
    return;
  }
  
  // Check banned HWID
  if (settings.bannedHwids && settings.bannedHwids.includes(hwid)) {
    res.status(400).json({ success: false, error: 'HWID is banned' });
    return;
  }
  
  // Check banned key
  if (settings.bannedKeys && settings.bannedKeys.includes(key)) {
    res.status(400).json({ success: false, error: 'Key is banned' });
    return;
  }
  
  // Find license
  const license = licenses.find(l => l.key === key);
  
  if (!license) {
    res.status(400).json({ success: false, error: 'Invalid key' });
    return;
  }
  
  // Check product
  if (license.productId !== procid) {
    res.status(400).json({ success: false, error: 'Key not valid for this product' });
    return;
  }
  
  // Check expiry
  const now = new Date();
  const expiry = new Date(license.expiresAt);
  if (expiry < now) {
    res.status(400).json({ success: false, error: 'Key expired' });
    return;
  }
  
  // Check HWID binding
  let apiKey = apiKeys.find(k => k.key === key);
  
  if (!apiKey) {
    // First time - bind HWID
    const newApiKey = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      key: license.key,
      productId: license.productId,
      productName: license.productName,
      hwid: hwid,
      expiresAt: license.expiresAt,
      status: 'active',
      userId: license.userId,
      userName: license.userEmail,
      createdAt: new Date().toISOString()
    };
    
    dbCache.apiKeys.push(newApiKey);
    
    const remainingTime = expiry.getTime() - now.getTime();
    const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    res.json({
      success: true,
      data: {
        key: license.key,
        productId: license.productId,
        productName: license.productName,
        userId: license.userId,
        userEmail: license.userEmail,
        hwid: hwid,
        expiresAt: license.expiresAt,
        remainingDays: days,
        remainingHours: hours,
        status: 'active',
        message: 'HWID bound successfully',
        currentDateTime: now.toISOString()
      }
    });
    return;
  }
  
  // Check banned API key
  if (apiKey.isBanned) {
    res.status(400).json({ 
      success: false, 
      error: `Key is banned: ${apiKey.banReason || 'No reason provided'}` 
    });
    return;
  }
  
  // Check HWID match
  if (apiKey.hwid !== hwid) {
    res.status(400).json({ success: false, error: 'HWID mismatch' });
    return;
  }
  
  // Valid
  const remainingTime = expiry.getTime() - now.getTime();
  const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  res.json({
    success: true,
    data: {
      key: license.key,
      productId: license.productId,
      productName: license.productName,
      userId: license.userId,
      userEmail: license.userEmail,
      hwid: apiKey.hwid,
      expiresAt: license.expiresAt,
      remainingDays: days,
      remainingHours: hours,
      status: 'active',
      currentDateTime: now.toISOString()
    }
  });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Visit: http://localhost:${PORT}`);
});
