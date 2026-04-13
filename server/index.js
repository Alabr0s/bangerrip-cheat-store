const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database file path
const DB_FILE = path.join(__dirname, '..', 'database.json');

// Database helper functions
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return null;
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing database:', error);
    return false;
  }
}

function addBalanceToUser(userId, amount) {
  const db = readDB();
  if (!db) return false;

  const user = db.users.find(u => u.id === userId);
  if (!user) {
    console.error('User not found:', userId);
    return false;
  }

  user.balance = (user.balance || 0) + amount;

  // Add transaction
  const transaction = {
    id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: userId,
    type: 'deposit',
    amount: amount,
    description: `PayTR ile bakiye yükleme`,
    status: 'completed',
    createdAt: new Date().toISOString()
  };

  if (!db.transactions) {
    db.transactions = [];
  }
  db.transactions.push(transaction);

  return writeDB(db);
}

// PayTR iFrame API - Token Endpoint
app.post('/api/payment/paytr/token', async (req, res) => {
  try {
    const { amount, userId, userEmail, userName, userPhone, userAddress, merchantId, merchantKey, merchantSalt } = req.body;

    if (!merchantId || !merchantKey || !merchantSalt) {
      return res.status(400).json({ success: 'failed', reason: 'PayTR credentials not configured' });
    }

    // Merchant OID - Benzersiz sipariş numarası
    const merchant_oid = `ORDER_${userId}_${Date.now()}`;
    
    // Sepet bilgisi - JSON formatında
    const user_basket = JSON.stringify([
      ['Balance Top-Up', amount.toFixed(2), 1]
    ]);
    
    // Ödeme tutarı - Kuruş cinsinden (örn: 10.00 TL = 1000)
    const payment_amount = Math.round(amount * 100).toString();
    
    // Taksit ayarları
    const max_installment = '0'; // Tek çekim
    const no_installment = '1'; // Taksit yok
    
    // Para birimi - TL için 'TL', USD için 'USD'
    const currency = 'TL';
    
    // Test modu - 1: Test, 0: Canlı
    const test_mode = '1';
    
    // Kullanıcı IP adresi
    const user_ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress || '127.0.0.1';
    
    // Callback URL - PayTR'den bildirim alacağınız URL
    const merchant_ok_url = `${req.protocol}://${req.get('host')}/api/payment/paytr/callback`;
    const merchant_fail_url = `${req.protocol}://${req.get('host')}/api/payment/paytr/callback`;
    
    // PayTR Token oluşturma (iFrame API için)
    const hashSTR = merchantId + user_ip + merchant_oid + userEmail + payment_amount + user_basket + no_installment + max_installment + currency + test_mode;
    const paytr_token = crypto
      .createHmac('sha256', merchantKey)
      .update(hashSTR + merchantSalt)
      .digest('base64');

    // PayTR'ye token isteği gönder
    const formData = new URLSearchParams({
      merchant_id: merchantId,
      user_ip: user_ip,
      merchant_oid: merchant_oid,
      email: userEmail,
      payment_amount: payment_amount,
      paytr_token: paytr_token,
      user_basket: user_basket,
      debug_on: '1',
      no_installment: no_installment,
      max_installment: max_installment,
      user_name: userName || userId,
      user_address: userAddress || 'N/A',
      user_phone: userPhone || '5555555555',
      merchant_ok_url: merchant_ok_url,
      merchant_fail_url: merchant_fail_url,
      timeout_limit: '30',
      currency: currency,
      test_mode: test_mode,
      lang: 'tr'
    });

    console.log('PayTR Token Request:', {
      merchant_id: merchantId,
      merchant_oid: merchant_oid,
      payment_amount: payment_amount,
      email: userEmail
    });

    const response = await axios.post('https://www.paytr.com/odeme/api/get-token', formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    console.log('PayTR Token Response:', response.data);

    if (response.data.status === 'success') {
      res.json({
        success: 'true',
        token: response.data.token,
        merchant_oid: merchant_oid
      });
    } else {
      res.json({
        success: 'failed',
        reason: response.data.reason || 'Token oluşturulamadı'
      });
    }
  } catch (error) {
    console.error('PayTR Token Error:', error.response?.data || error.message);
    res.status(500).json({ 
      success: 'failed', 
      reason: 'Token oluşturma hatası: ' + (error.response?.data?.reason || error.message)
    });
  }
});

// PayTR Callback Endpoint - Ödeme bildirimi
app.post('/api/payment/paytr/callback', (req, res) => {
  try {
    const { merchant_oid, status, total_amount, hash } = req.body;
    
    console.log('PayTR Callback Received:', {
      merchant_oid,
      status,
      total_amount,
      hash
    });
    
    // Hash doğrulama (GÜVENLİK İÇİN ÖNEMLİ!)
    // Production'da mutlaka merchant_key ve merchant_salt değerlerini kullanarak doğrulayın
    const db = readDB();
    if (db && db.settings) {
      const { paytrMerchantKey, paytrMerchantSalt } = db.settings;
      
      if (paytrMerchantKey && paytrMerchantSalt) {
        const hashSTR = merchant_oid + paytrMerchantSalt + status + total_amount;
        const calculatedHash = crypto
          .createHmac('sha256', paytrMerchantKey)
          .update(hashSTR)
          .digest('base64');
        
        if (hash !== calculatedHash) {
          console.error('Hash mismatch! Possible fraud attempt.');
          return res.send('OK'); // PayTR'ye her zaman OK dönülmeli
        }
      }
    }
    
    if (status === 'success') {
      // Ödeme başarılı - Veritabanına bakiye ekle
      // merchant_oid formatı: ORDER_userId_timestamp
      const parts = merchant_oid.split('_');
      if (parts.length >= 2) {
        const userId = parts[1];
        const amountInTL = parseFloat(total_amount) / 100;
        
        console.log('Payment successful:', {
          userId,
          amount: amountInTL,
          merchant_oid
        });
        
        // Veritabanına bakiye ekle
        const success = addBalanceToUser(userId, amountInTL);
        
        if (success) {
          console.log('Balance added successfully to user:', userId);
        } else {
          console.error('Failed to add balance to user:', userId);
        }
      }
      
      res.send('OK');
    } else {
      console.log('Payment failed:', merchant_oid);
      res.send('OK');
    }
  } catch (error) {
    console.error('Callback Error:', error);
    res.send('OK'); // PayTR'ye her zaman OK dönülmeli
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'PayTR Payment API' });
});

// Database API endpoints
app.get('/api/database', (req, res) => {
  const db = readDB();
  if (!db) {
    return res.status(500).json({ success: false, error: 'Database read error' });
  }
  res.json({ success: true, data: db });
});

app.post('/api/database', (req, res) => {
  const success = writeDB(req.body);
  if (!success) {
    return res.status(500).json({ success: false, error: 'Database write error' });
  }
  res.json({ success: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Payment API server running on port ${PORT}`);
});
