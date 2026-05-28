const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const SERPAPI_KEY = process.env.SERPAPI_KEY;

app.get('/api/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query obrigatória' });

  try {
    const response = await axios.get('https://serpapi.com/search', {
      params: {
        engine: 'google_shopping',
        q,
        gl: 'br',
        hl: 'pt',
        api_key: SERPAPI_KEY,
      },
    });

    const items = (response.data.shopping_results || []).slice(0, 6).map(item => ({
      name: item.title,
      price: item.price,
      store: item.source,
      link: item.link,
      thumbnail: item.thumbnail,
      rating: item.rating || null,
    }));

    res.json({ results: items });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
});

app.get('/health', (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
