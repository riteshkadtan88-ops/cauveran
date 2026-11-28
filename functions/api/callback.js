function renderBody(status, content) {
  return `<!DOCTYPE html>
<html>
  <body>
    <script>
      (function () {
        function receiveMessage(e) {
          window.opener.postMessage(
            'authorization:github:${status}:${JSON.stringify(content)}',
            e.origin
          );
          window.removeEventListener('message', receiveMessage, false);
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>
  </body>
</html>`;
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const code = url.searchParams.get('code');

  if (!code) {
    return new Response('No code provided', { status: 400 });
  }

  try {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'cauveran-cms',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code: code,
        redirect_uri: url.origin + '/api/callback',
      }),
    });

    const data = await response.json();

    if (data.error || !data.access_token) {
      return new Response(
        renderBody('error', { message: data.error_description || data.error || 'No access token returned' }),
        { headers: { 'Content-Type': 'text/html' }, status: 401 }
      );
    }

    // Decap CMS expects { token, provider } -- NOT GitHub's raw access_token field.
    return new Response(
      renderBody('success', { token: data.access_token, provider: 'github' }),
      { headers: { 'Content-Type': 'text/html' } }
    );
  } catch (error) {
    return new Response(error.message, { status: 500 });
  }
}