const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Region map
const regionMap = {
  IND: 'ind', BR: 'br', US: 'us', SG: 'sg',
  ID: 'id', TW: 'tw', TH: 'th', VN: 'vn',
  ME: 'me', PK: 'pk', BD: 'bd', CIS: 'cis'
};

// Player info route
app.get('/player', async (req, res) => {
  const { uid, region } = req.query;

  if (!uid || !region) {
    return res.status(400).json({ error: 'uid aur region dono chahiye' });
  }

  const reg = regionMap[region.toUpperCase()] || region.toLowerCase();

  try {
    // FF Info API call (server side se CORS nahi hota)
    const response = await axios.get(
      `https://playerinfo.freefire.id/api/player?uid=${uid}&region=${reg}`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json',
          'Referer': 'https://playerinfo.freefire.id/'
        },
        timeout: 10000
      }
    );

    const data = response.data;

    if (!data || !data.basicInfo) {
      return res.status(404).json({ error: 'Player nahi mila' });
    }

    const info = data.basicInfo;
    const guild = data.clanBasicInfo || null;

    return res.json({
      nickname: info.nickname || 'Unknown',
      accountId: info.accountId || uid,
      level: info.level || '—',
      region: region.toUpperCase(),
      liked: info.liked || '0',
      rankingPoints: info.rankingPoints || '—',
      signature: info.signature || '',
      clanName: guild ? (guild.clanName || 'No Guild') : 'No Guild',
      clanLevel: guild ? (guild.clanLevel || '—') : '—',
    });

  } catch (err) {
    console.error('API Error:', err.message);
    return res.status(500).json({ error: 'Player load nahi hua. ID ya region check karo.' });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'FF Backend chal raha hai ✅' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
