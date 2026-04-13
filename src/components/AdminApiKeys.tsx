import React, { useState, useEffect } from 'react';
import { Shield, Copy, Eye, EyeOff, Key, Ban, Unlock, Trash2, AlertTriangle } from 'lucide-react';
import * as db from '../lib/localdb';

export const AdminApiKeys = ({ settings }: { settings: db.Settings }) => {
  const [apiKeys, setApiKeys] = useState<db.ApiKey[]>([]);
  const [products, setProducts] = useState<db.Product[]>([]);
  const [showApiSecret, setShowApiSecret] = useState(false);
  const [apiSecretKey, setApiSecretKey] = useState(settings.apiSecretKey || '123456');
  const [apiMethod, setApiMethod] = useState<'GET' | 'POST'>(settings.apiMethod || 'GET');
  const [showBanModal, setShowBanModal] = useState<{ type: 'key' | 'hwid'; value: string; id?: string } | null>(null);
  const [bannedHwids, setBannedHwids] = useState<string[]>(settings.bannedHwids || []);
  const [bannedKeys, setBannedKeys] = useState<string[]>(settings.bannedKeys || []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    setApiKeys(db.getApiKeys());
    setProducts(db.getProducts());
    const currentSettings = db.getSettings();
    setBannedHwids(currentSettings.bannedHwids || []);
    setBannedKeys(currentSettings.bannedKeys || []);
  };

  const saveApiSettings = () => {
    db.updateSettings({
      apiSecretKey: apiSecretKey,
      apiMethod: apiMethod
    });
    alert('API settings saved!');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const handleBanKey = (keyId: string, key: string) => {
    setShowBanModal({ type: 'key', value: key, id: keyId });
  };

  const handleBanHwid = (hwid: string) => {
    setShowBanModal({ type: 'hwid', value: hwid });
  };

  const confirmBan = (reason: string) => {
    if (!showBanModal) return;

    if (showBanModal.type === 'key') {
      if (showBanModal.id) {
        db.banApiKey(showBanModal.id, reason);
      }
      db.banKey(showBanModal.value);
    } else {
      db.banHwid(showBanModal.value);
    }

    setShowBanModal(null);
    loadData();
    alert(`${showBanModal.type === 'key' ? 'Key' : 'HWID'} banned successfully!`);
  };

  const handleUnbanKey = (key: string) => {
    if (confirm('Are you sure you want to unban this key?')) {
      db.unbanKey(key);
      loadData();
      alert('Key unbanned successfully!');
    }
  };

  const handleUnbanHwid = (hwid: string) => {
    if (confirm('Are you sure you want to unban this HWID?')) {
      db.unbanHwid(hwid);
      loadData();
      alert('HWID unbanned successfully!');
    }
  };

  const handleDeleteApiKey = (id: string) => {
    if (confirm('Are you sure you want to delete this API key binding?')) {
      db.deleteApiKey(id);
      loadData();
    }
  };

  const getRemainingTime = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();
    if (diff <= 0) return 'Expired';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 3650) return 'Lifetime';
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${days}d ${hours}h`;
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-bold text-white mb-2">API Management</h2>
          <p className="text-gray-400">Configure API settings and view HWID-bound licenses</p>
        </div>
      </div>

      {/* API Settings */}
      <div className="soft-card p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-accent" />
          API Settings
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">API Secret Key</label>
            <div className="relative">
              <input
                type={showApiSecret ? 'text' : 'password'}
                value={apiSecretKey}
                onChange={(e) => setApiSecretKey(e.target.value)}
                className="soft-input pr-20"
                placeholder="Enter API secret key"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <button
                  onClick={() => setShowApiSecret(!showApiSecret)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  {showApiSecret ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
                </button>
                <button
                  onClick={() => copyToClipboard(apiSecretKey)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <Copy className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">API Method</label>
            <select
              value={apiMethod}
              onChange={(e) => setApiMethod(e.target.value as 'GET' | 'POST')}
              className="soft-input"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
          </div>
        </div>

        <button onClick={saveApiSettings} className="soft-button">
          Save API Settings
        </button>

        {/* API Documentation */}
        <div className="mt-6 p-4 bg-black/20 rounded-xl border border-white/5">
          <h4 className="text-sm font-bold text-white mb-3">API Endpoint</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs text-accent bg-black/30 p-2 rounded">
                http://localhost:3000/api/v1?key=LICENSE_KEY&hwid=HWID_ADDRESS&procid=PRODUCT_ID&apiscreet={apiSecretKey}
              </code>
              <button
                onClick={() => copyToClipboard(`http://localhost:3000/api/v1?key=LICENSE_KEY&hwid=HWID_ADDRESS&procid=PRODUCT_ID&apiscreet=${apiSecretKey}`)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                <Copy className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Method: {apiMethod} | Parameters: key (license key), hwid, procid, apiscreet
            </p>
            <p className="text-xs text-yellow-400 mt-2">
              ℹ️ Users will use their purchased license keys from "My Licenses" page
            </p>
          </div>
        </div>

        {/* Product IDs */}
        <div className="mt-6 p-4 bg-black/20 rounded-xl border border-white/5">
          <h4 className="text-sm font-bold text-white mb-3">Product IDs</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {products.map(product => (
              <div key={product.id} className="flex items-center justify-between p-2 bg-black/20 rounded-lg">
                <span className="text-sm text-gray-300">{product.name}</span>
                <div className="flex items-center gap-2">
                  <code className="text-xs text-accent">{product.id}</code>
                  <button
                    onClick={() => copyToClipboard(product.id)}
                    className="p-1 hover:bg-white/5 rounded transition-colors"
                  >
                    <Copy className="w-3 h-3 text-gray-400" />
                  </button>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <p className="text-sm text-gray-500 col-span-2">No products available</p>
            )}
          </div>
        </div>
      </div>

      {/* HWID-Bound Licenses */}
      <div className="soft-card p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-accent" />
          HWID-Bound Licenses ({apiKeys.length})
        </h3>
        <p className="text-sm text-gray-400 mb-4">
          These licenses have been used via API and are bound to specific hardware IDs
        </p>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left py-3 px-4 text-sm font-bold text-gray-400">License Key</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-gray-400">Product</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-gray-400">User</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-gray-400">HWID</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-gray-400">Expires</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-gray-400">Status</th>
                <th className="text-right py-3 px-4 text-sm font-bold text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {apiKeys.map(apiKey => (
                <tr key={apiKey.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-white">{apiKey.key}</code>
                      <button
                        onClick={() => copyToClipboard(apiKey.key)}
                        className="p-1 hover:bg-white/5 rounded transition-colors"
                      >
                        <Copy className="w-3 h-3 text-gray-400" />
                      </button>
                      {apiKey.isBanned && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-400/10 text-red-400">
                          BANNED
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-300">{apiKey.productName}</td>
                  <td className="py-3 px-4 text-sm text-gray-300">{apiKey.userName}</td>
                  <td className="py-3 px-4">
                    {apiKey.hwid ? (
                      <div className="flex items-center gap-2">
                        <code className="text-xs text-gray-400">{apiKey.hwid.substring(0, 16)}...</code>
                        <button
                          onClick={() => copyToClipboard(apiKey.hwid!)}
                          className="p-1 hover:bg-white/5 rounded transition-colors"
                        >
                          <Copy className="w-3 h-3 text-gray-400" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500">Not bound</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-300">{getRemainingTime(apiKey.expiresAt)}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      apiKey.isBanned 
                        ? 'bg-red-400/10 text-red-400'
                        : apiKey.status === 'active' 
                          ? 'bg-green-400/10 text-green-400' 
                          : 'bg-red-400/10 text-red-400'
                    }`}>
                      {apiKey.isBanned ? 'BANNED' : apiKey.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      {apiKey.isBanned ? (
                        <button
                          onClick={() => {
                            db.unbanApiKey(apiKey.id);
                            loadData();
                          }}
                          className="p-2 hover:bg-green-400/10 rounded-lg transition-colors"
                          title="Unban"
                        >
                          <Unlock className="w-4 h-4 text-green-400" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBanKey(apiKey.id, apiKey.key)}
                          className="p-2 hover:bg-yellow-400/10 rounded-lg transition-colors"
                          title="Ban Key"
                        >
                          <Ban className="w-4 h-4 text-yellow-400" />
                        </button>
                      )}
                      {apiKey.hwid && !bannedHwids.includes(apiKey.hwid) && (
                        <button
                          onClick={() => handleBanHwid(apiKey.hwid!)}
                          className="p-2 hover:bg-orange-400/10 rounded-lg transition-colors"
                          title="Ban HWID"
                        >
                          <AlertTriangle className="w-4 h-4 text-orange-400" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteApiKey(apiKey.id)}
                        className="p-2 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {apiKeys.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No licenses have been used via API yet
            </div>
          )}
        </div>
      </div>

      {/* Banned HWIDs */}
      {bannedHwids.length > 0 && (
        <div className="soft-card p-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Ban className="w-5 h-5 text-red-400" />
            Banned HWIDs ({bannedHwids.length})
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bannedHwids.map((hwid, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-red-400/5 border border-red-400/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Ban className="w-4 h-4 text-red-400" />
                  <code className="text-sm text-gray-300">{hwid}</code>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyToClipboard(hwid)}
                    className="p-1 hover:bg-white/5 rounded transition-colors"
                  >
                    <Copy className="w-3 h-3 text-gray-400" />
                  </button>
                  <button
                    onClick={() => handleUnbanHwid(hwid)}
                    className="p-1 hover:bg-green-400/10 rounded transition-colors"
                  >
                    <Unlock className="w-4 h-4 text-green-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banned Keys */}
      {bannedKeys.length > 0 && (
        <div className="soft-card p-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Ban className="w-5 h-5 text-red-400" />
            Banned Keys ({bannedKeys.length})
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bannedKeys.map((key, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-red-400/5 border border-red-400/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Ban className="w-4 h-4 text-red-400" />
                  <code className="text-sm text-gray-300">{key}</code>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyToClipboard(key)}
                    className="p-1 hover:bg-white/5 rounded transition-colors"
                  >
                    <Copy className="w-3 h-3 text-gray-400" />
                  </button>
                  <button
                    onClick={() => handleUnbanKey(key)}
                    className="p-1 hover:bg-green-400/10 rounded transition-colors"
                  >
                    <Unlock className="w-4 h-4 text-green-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ban Modal */}
      {showBanModal && (
        <BanModal
          type={showBanModal.type}
          value={showBanModal.value}
          onConfirm={confirmBan}
          onClose={() => setShowBanModal(null)}
        />
      )}
    </div>
  );
};


const BanModal = ({ 
  type, 
  value, 
  onConfirm, 
  onClose 
}: { 
  type: 'key' | 'hwid'; 
  value: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) => {
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      alert('Please enter a ban reason');
      return;
    }
    onConfirm(reason);
  };

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
      onClick={onClose}
    >
      <div 
        className="soft-card p-8 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-red-400/20 flex items-center justify-center">
            <Ban className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h3 className="text-2xl font-display font-bold text-white">Ban {type === 'key' ? 'Key' : 'HWID'}</h3>
            <p className="text-sm text-gray-400">This action will prevent future API access</p>
          </div>
        </div>
        
        <div className="mb-6 p-4 bg-red-400/5 border border-red-400/20 rounded-xl">
          <p className="text-sm text-gray-400 mb-2">You are about to ban:</p>
          <code className="text-sm text-white break-all">{value}</code>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Ban Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="soft-input min-h-[100px]"
              placeholder="Enter the reason for banning..."
              required
            />
          </div>

          <div className="flex gap-3 mt-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="flex-1 py-3 rounded-full bg-red-400 hover:bg-red-500 text-white font-bold transition-colors"
            >
              Ban {type === 'key' ? 'Key' : 'HWID'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
