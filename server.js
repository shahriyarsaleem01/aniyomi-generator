const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
app.use(cors());
app.use(express.json());

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

app.get('/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

app.post('/analyze', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ success: false, error: 'URL is required' });
  }

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 10000
    });

    const html = response.data;
    const $ = cheerio.load(html);

    const title = $('title').text();
    const links = [];
    $('a').each((i, el) => {
      if (i < 20) links.push($(el).attr('href'));
    });
    const headings = [];
    $('h1, h2, h3').each((i, el) => {
      if (i < 10) headings.push($(el).text().trim());
    });

    const siteSummary = `
      Title: ${title}
      Sample Links: ${links.join(', ')}
      Headings: ${headings.join(', ')}
      HTML Snippet: ${html.substring(0, 2000)}
    `;

    const groqResponse = await axios.post(GROQ_API_URL, {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are an expert Android/Kotlin developer specializing in Aniyomi extensions.
          
Aniyomi extensions follow these strict rules:
1. Anime extensions extend AnimeHttpSource
2. Manga extensions extend HttpSource
3. Must implement: popularAnimeRequest, popularAnimeParse, searchAnimeRequest, searchAnimeParse, animeDetailsParse, episodeListParse, videoListParse
4. Use OkHttp for requests
5. Parse HTML using jsoup selectors
6. Always include proper package name: package eu.kanade.tachiyomi.animeextension.[language].[sitename]
7. Include proper imports for all used classes
8. Video sources must return list of Video objects
9. Episodes must return list of SEpisode objects
10. Always handle pagination properly

Generate ONLY valid, complete, compilable Kotlin code. No explanations, no markdown, no comments outside code.`
        },
        {
          role: 'user',
          content: `Analyze this website and generate a complete working Aniyomi anime extension:

URL: ${url}
${siteSummary}

Requirements:
- Detect if it's anime or manga site and use appropriate base class
- Extract correct CSS selectors from the HTML for: anime list, episode list, video sources
- Generate complete Kotlin file ready to compile
- Use the exact URL structure found in the sample links
- Handle the pagination pattern visible in the HTML
- Package name should reflect the site name
- Include all mandatory override functions`
        }
      ],
      max_tokens: 4000,
      temperature: 0.3
    }, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const generatedCode = groqResponse.data.choices[0].message.content;
    res.json({ success: true, code: generatedCode });

  } catch (error) {
    console.error('Full error:', error.response?.data || error.message);
    res.status(500).json({ success: false, error: error.response?.data?.error?.message || error.message });
  }
});

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});