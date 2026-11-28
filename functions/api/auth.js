export async function onRequest(context) {
  const client_id = context.env.GITHUB_CLIENT_ID;
  const redirect_uri = `https://${context.env.CF_PAGES_URL}/api/callback`;
  const scope = 'repo,user';

  const url = `https://github.com/login/oauth/authorize?client_id=${client_id}&redirect_uri=${redirect_uri}&scope=${scope}`;

  return Response.redirect(url, 302);
}
