export async function onRequest(context) {
  const client_id = context.env.GITHUB_CLIENT_ID;
  // Use the exact homepage URL that is configured in your GitHub OAuth App
  const redirect_uri = 'https://cauveran.pages.dev'; 
  const scope = 'repo,user';
  
  const url = `https://github.com/login/oauth/authorize?client_id=${client_id}&redirect_uri=${redirect_uri}&scope=${scope}`;
  
  return Response.redirect(url, 302);
}