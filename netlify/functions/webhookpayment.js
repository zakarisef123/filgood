const https = require('https');

const MOLLIE_API_KEY = process.env.MOLLIE_API_KEY;

exports.handler = async (event, context) => {
  // Mollie envoie un POST avec l'ID du paiement
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { id } = event.queryStringParameters || {};

    if (!id) {
      return { statusCode: 400, body: 'Payment ID required' };
    }

    // Récupère le statut du paiement depuis Mollie
    const payment = await getPaymentStatus(id);

    console.log(`Payment ${id} status: ${payment.status}`);

    // Traite selon le statut
    if (payment.status === 'paid') {
      // Paiement confirmé - envoyer email, créer commande, etc.
      await handleSuccessfulPayment(payment);
    } else if (payment.status === 'expired' || payment.status === 'failed' || payment.status === 'canceled') {
      // Paiement échoué
      await handleFailedPayment(payment);
    }

    // Mollie attend un code 200
    return {
      statusCode: 200,
      body: 'OK'
    };
  } catch (error) {
    console.error('Webhook error:', error);
    return {
      statusCode: 500,
      body: 'Error processing webhook'
    };
  }
};

function getPaymentStatus(paymentId) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.mollie.com',
      path: `/v2/payments/${paymentId}`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${MOLLIE_API_KEY}`
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data));
        } else {
          reject(new Error(`API error: ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function handleSuccessfulPayment(payment) {
  // TODO: Ajouter logique :
  // - Envoyer email de confirmation
  // - Créer commande en base de données
  // - Envoyer notification admin
  console.log('Payment successful:', payment.id, payment.amount);
}

async function handleFailedPayment(payment) {
  // TODO: Ajouter logique :
  // - Notifier client que le paiement a échoué
  // - Logger l'erreur
  console.log('Payment failed:', payment.id, payment.status);
}
