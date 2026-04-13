import * as db from './localdb';

// API Handler for client-side API requests
export function handleApiRequest(params: URLSearchParams): any {
  const key = params.get('key');
  const hwid = params.get('hwid');
  const procid = params.get('procid');
  const apiscreet = params.get('apiscreet');
  
  if (!key || !hwid || !procid || !apiscreet) {
    return { 
      success: false, 
      error: 'Missing parameters: key, hwid, procid, apiscreet required' 
    };
  }
  
  return db.verifyLicenseKey(key, hwid, procid, apiscreet);
}

// Setup API endpoint listener
export function setupApiEndpoint() {
  // Listen for API requests via custom event
  window.addEventListener('message', (event) => {
    if (event.data.type === 'API_REQUEST') {
      const params = new URLSearchParams(event.data.params);
      const result = handleApiRequest(params);
      
      // Send response back
      window.postMessage({
        type: 'API_RESPONSE',
        requestId: event.data.requestId,
        result: result
      }, '*');
    }
  });
}

// Expose API for external access
declare global {
  interface Window {
    BANGER_API: {
      verify: (key: string, hwid: string, procid: string, apiscreet: string) => any;
    };
  }
}

export function exposeApi() {
  window.BANGER_API = {
    verify: (key: string, hwid: string, procid: string, apiscreet: string) => {
      return db.verifyLicenseKey(key, hwid, procid, apiscreet);
    }
  };
}
