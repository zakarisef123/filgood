const https = require('https');

const MOLLIE_API_KEY = process.env.MOLLIE_API_KEY;

exports.handler = async (event, context) => {
  try {
    const { id } = event.queryStringParameters || {};

    if (!id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Payment ID required' })
      };
    }

    const payment = await getPaymentStatus(id);

    return {
      statusCode: 200,
      body: JSON.stringify({
        id: payment.id,
        status: payment.status,
        amount: payment.amount,
        method: payment.method,
        createdAt: payment.createdAt
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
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
