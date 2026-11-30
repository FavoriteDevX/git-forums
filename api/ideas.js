module.exports = async function handler(req, res) {
  const baseUrl = 'https://github.com/FavoriteDevX';
  const headers = {
    'Authorization': 'Bearer ' + process.env.GITHUB_TOKEN,
    'Accept': 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'FavoriteDevX-GitForums'
  };

  try {
    if (req.method === 'GET') {
      const response = await fetch(baseUrl + '?state=open&per_page=100', { headers });
      const data = await response.json();
      const ideas = Array.isArray(data) ? data.filter(function(item) { return !item.pull_request; }) : [];
      return res.status(response.status).json(ideas);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const title = body.title;
      const description = body.description;
      const author = body.author;

      if (!title || !title.trim()) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const authorText = author && author.trim() ? author.trim() : 'Anonymous';
      const descText = description ? description.trim() : 'No description provided.';
      const formattedBody = descText + '\n\n---\n*Submitted via FavoriteDevX Forum by **' + authorText + '***';

      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          title: title.trim(),
          body: formattedBody
        })
      });

      const created = await response.json();
      return res.status(response.status).json(created);
    }

    if (req.method === 'PATCH') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const reactionUrl = baseUrl + '/' + body.issueNumber + '/reactions';

      const response = await fetch(reactionUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ content: '+1' })
      });

      const reaction = await response.json();
      return res.status(response.status).json(reaction);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
