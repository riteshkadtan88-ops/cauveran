export async function onRequest(context) {
  const { request, env } = context;
  const client_id = env.GITHUB_CLIENT_ID;

  try {
    const url = new URL(request.url);
    const redirectUrl = new URL('https://github.com/login/oauth/authorize');

    redirectUrl.searchParams.set('client_id', client_id);
    // This is the crucial fix: point to the specific /api/callback path
    redirectUrl.searchParams.set('redirect_uri', url.origin + '/api/callback');
    redirectUrl.searchParams.set('scope', 'repo,user');
    redirectUrl.searchParams.set('state', crypto.randomUUID());

    return Response.redirect(redirectUrl.href, 301);
  } catch (error) {
    console.error(error);
    return new Response(error.message, { status: 500 });
  }
}
