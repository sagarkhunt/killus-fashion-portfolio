// Serverless Visitor Tracking Endpoint for Vercel / Netlify
// Proxies cloud visits or provides analytics summary

const https = require('https');

const CLOUD_BASE = 'https://countapi.mileshilliard.com/api/v1';
const KEY_TOTAL = 'killus_brand_live_total_visits_v1';
const KEY_UNIQUE = 'killus_brand_live_unique_visitors_v1';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const action = req.query.action || 'get';

  const fetchJson = (url) => {
    return new Promise((resolve) => {
      https.get(url, (response) => {
        let data = '';
        response.on('data', (chunk) => (data += chunk));
        response.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch {
            resolve({ value: 0 });
          }
        });
      }).on('error', () => resolve({ value: 0 }));
    });
  };

  try {
    if (action === 'hit') {
      const result = await fetchJson(`${CLOUD_BASE}/hit/${KEY_TOTAL}`);
      return res.status(200).json(result);
    }

    if (action === 'reset') {
      const result = await fetchJson(`${CLOUD_BASE}/set/${KEY_TOTAL}?value=0`);
      return res.status(200).json(result);
    }

    // Default: get
    const [total, unique] = await Promise.all([
      fetchJson(`${CLOUD_BASE}/get/${KEY_TOTAL}`),
      fetchJson(`${CLOUD_BASE}/get/${KEY_UNIQUE}`),
    ]);

    return res.status(200).json({
      totalVisits: total?.value || 0,
      uniqueVisitors: unique?.value || 0,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
