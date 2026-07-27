const https = require('https');

// Récupère votre clé API depuis les variables d'environnement Netlify
const MOLLIE_API_KEY = process.env.MOLLIE_API_KEY;
const SITE_URL = process.env.URL || 'http://localhost:8000';

exports.handler = async (event, context) => {
  // Autorise uniquement POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const data = JSON.parse(event.body);
    const { amount, description, method, redirectUrl } = data;

    // Crée le paiement via Mollie API
    const paymentData = {
      amount: {
        currency: 'EUR',
        value: amount
      },
      description: description || 'Commande Fil Good',
      redirectUrl: redirectUrl || `${SITE_URL}/`,
      webhookUrl: `${SITE_URL}/.netlify/functions/webhook-payment`,
      method: method // 'creditcard', 'paypal', 'applepay', 'googlepay', 'banktransfer'
    };

    const response = await makeRequest('POST', '/payments', paymentData);

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        paymentId: response.id,
        checkoutUrl: response.links.checkout.href
      })
    };
  } catch (error) {
    console.error('Erreur Mollie:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        error: error.message
      })
    };
  }
};

// Fonction utilitaire pour appeler l'API Mollie
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.mollie.com',
      path: `/v2${path}`,
      method: method,
      headers: {
        'Authorization': `Bearer ${MOLLIE_API_KEY}`,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(responseData));
        } else {
          reject(new Error(`Mollie API error: ${responseData}`));
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}
