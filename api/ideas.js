module.exports = async function handler(req, res) {
  const OWNER = 'FavoriteDevX';
  const REPO = 'git-forums';
  const TOKEN = process.env.GITHUB_TOKEN;

  const headers = {
    'Authorization': `Bearer ${TOKEN}`,
    'Accept': 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'FavoriteDevX-GitForums'
  };

  try {
    if (req.method === 'GET') {
      const response = await fetch(`https://github.com{OWNER}/${REPO}/issues?state=open&per_page=100`, { headers });
      const data = await response.json();
      const ideas = Array.isArray(data) ? data.filter(item => !item.pull_request) : [];
      return res.status(response.status).json(ideas);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const { title, description, author } = body;

      if (!title || !title.trim()) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const formattedBody = `${description ? description.trim() : 'No description provided.'}\n\n---\n*Submitted via FavoriteDevX Forum by **${author && author.trim() ? author.trim() : 'Anonymous'}***`;

      const response = await fetch(`https://github.com{OWNER}/${REPO}/issues`, {
        method: 'POST',
        headers,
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
      const { issueNumber } = body;

      const response = await fetch(`https://github.com{OWNER}/${REPO}/issues/${issueNumber}/reactions`, {
        method: 'POST',
        headers,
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
