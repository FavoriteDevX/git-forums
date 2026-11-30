export async function GET() {
  const res = await fetch('https://github.com', {
    headers: {
      'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github+json',
      'User-Agent': 'FavoriteDevX-GitForums'
    }
  });
  const data = await res.json();
  const ideas = Array.isArray(data) ? data.filter(i => !i.pull_request) : [];
  return Response.json(ideas, { status: res.status });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { title, description, author } = body || {};

    if (!title || !title.trim()) {
      return Response.json({ error: 'Title is required' }, { status: 400 });
    }

    const formattedBody = `${description ? description.trim() : 'No description provided.'}\n\n---\n*Submitted via FavoriteDevX Forum by **${author && author.trim() ? author.trim() : 'Anonymous'}***`;

    const res = await fetch('https://github.com', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'FavoriteDevX-GitForums'
      },
      body: JSON.stringify({
        title: title.trim(),
        body: formattedBody
      })
    });

    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { issueNumber } = await request.json();
    const res = await fetch(`https://github.com/${issueNumber}/reactions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'FavoriteDevX-GitForums'
      },
      body: JSON.stringify({ content: '+1' })
    });

    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
