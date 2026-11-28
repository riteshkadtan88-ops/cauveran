export async function onRequest(context) {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID) {
    return new Response('GITHUB_CLIENT_ID is not set', { status: 500 });
  }

  try {
    // Using the request origin works on production, preview and custom domains.
    const origin = new URL(request.url).origin;

    const redirectUrl = new URL('https://github.com/login/oauth/authorize');
    redirectUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
    redirectUrl.searchParams.set('redirect_uri', origin + '/api/callback');
    redirectUrl.searchParams.set('scope', 'repo,user');
    redirectUrl.searchParams.set('state', crypto.randomUUID());

    return new Response(null, {
      status: 302,
      headers: { Location: redirectUrl.href, 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return new Response(error.message, { status: 500 });
  }
}
