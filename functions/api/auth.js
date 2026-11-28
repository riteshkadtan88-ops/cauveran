export async function onRequest(context) {
  const { request, env } = context;
  const client_id = env.GITHUB_CLIENT_ID;

  if (!client_id) {
    return new Response('GITHUB_CLIENT_ID is not set', { status: 500 });
  }

  try {
    const url = new URL(request.url);
    const redirectUrl = new URL('https://github.com/login/oauth/authorize');

    redirectUrl.searchParams.set('client_id', client_id);
    redirectUrl.searchParams.set('redirect_uri', url.origin + '/api/callback');
    redirectUrl.searchParams.set('scope', 'repo,user');
    redirectUrl.searchParams.set('state', crypto.randomUUID());

    // 302 = temporary. Never use 301 here, browsers cache it forever.
    return new Response(null, {
      status: 302,
      headers: {
        Location: redirectUrl.href,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return new Response(error.message, { status: 500 });
  }
}
