// API Server for handling license verification
// This reads from localStorage simulation and can update it

interface ApiKey {
  id: string;
  key: string;
  productId: string;
  productName: string;
  hwid?: string;
  expiresAt: string;
  status: 'active' | 'expired';
  userId: string;
  userName: string;
  createdAt: string;
}

interface License {
  id: string;
  userId: string;
  userEmail: string;
  productId: string;
  productName: string;
  key: string;
  type: string;
  createdAt: string;
  expiresAt: string;
  status: 'active' | 'expired';
}

interface Settings {
  apiSecretKey?: string;
  bannedHwids?: string[];
  bannedKeys?: string[];
}

interface Database {
  licenses: License[];
  apiKeys: ApiKey[];
  settings: Settings;
}

// Get database from localStorage (simulated via global variable)
let cachedDB: Database | null = null;

export function setCachedDB(db: Database) {
  cachedDB = db;
}

export function getCachedDB(): Database | null {
  return cachedDB;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function serverTimestamp(): string {
  return new Date().toISOString();
}

export function verifyLicenseKey(
  key: string, 
  hwid: string, 
  productId: string, 
  apiSecret: string
): { success: boolean; data?: any; error?: string; needsUpdate?: boolean; updatedDB?: Database } {
  
  if (!cachedDB) {
    return { 
      success: false, 
      error: 'Database not initialized. Please visit the main site first.' 
    };
  }

  const { licenses, apiKeys, settings } = cachedDB;
  
  // Verify API secret
  if (settings.apiSecretKey !== apiSecret) {
    return { success: false, error: 'Invalid API secret' };
  }
  
  // Check if HWID is banned
  if (settings.bannedHwids && settings.bannedHwids.includes(hwid)) {
    return { success: false, error: 'HWID is banned' };
  }
  
  // Check if key is banned
  if (settings.bannedKeys && settings.bannedKeys.includes(key)) {
    return { success: false, error: 'Key is banned' };
  }
  
  // Find license by key
  const license = licenses.find(l => l.key === key);
  
  if (!license) {
    return { success: false, error: 'Invalid key' };
  }
  
  // Check if key is for the correct product
  if (license.productId !== productId) {
    return { success: false, error: 'Key not valid for this product' };
  }
  
  // Check if key is expired
  const now = new Date();
  const expiry = new Date(license.expiresAt);
  if (expiry < now) {
    return { success: false, error: 'Key expired' };
  }
  
  // Check HWID - store in apiKeys for HWID binding
  let apiKey = apiKeys.find(k => k.key === key);
  
  if (!apiKey) {
    // First time use - bind HWID
    const newApiKey: ApiKey = {
      id: generateId(),
      key: license.key,
      productId: license.productId,
      productName: license.productName,
      hwid: hwid,
      expiresAt: license.expiresAt,
      status: 'active',
      userId: license.userId,
      userName: license.userEmail,
      createdAt: serverTimestamp()
    };
    
    // Update cached DB
    const updatedDB = {
      ...cachedDB,
      apiKeys: [...apiKeys, newApiKey]
    };
    cachedDB = updatedDB;
    
    const remainingTime = expiry.getTime() - now.getTime();
    const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    return {
      success: true,
      needsUpdate: true,
      updatedDB: updatedDB,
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
    };
  } else if (apiKey.hwid !== hwid) {
    return { success: false, error: 'HWID mismatch' };
  }
  
  // Valid key with matching HWID
  const remainingTime = expiry.getTime() - now.getTime();
  const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remainingTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  return {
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
  };
}
