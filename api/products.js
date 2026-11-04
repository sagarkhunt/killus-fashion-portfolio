// Serverless Function for Vercel / Netlify
// Enables real-time product fetching from Lotus iMall with zero CORS issues
const https = require('https');

const PARTIAL_URL = 'https://lotusimall.com/ProductPartial?PageNumber=1&PageSize=100&brand_id=3958&Shop_ID=11201';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  try {
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      }
    };

    https.get(PARTIAL_URL, options, (response) => {
      let data = '';
      response.on('data', (chunk) => data += chunk);
      response.on('end', () => {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.status(200).send(data);
      });
    }).on('error', (err) => {
      res.status(500).json({ error: err.message });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
