import { type NextRequest, NextResponse } from 'next/server';
import { getProviders } from '@/lib/saml';
import { encrypt } from '@/lib/core/server/secure';

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const params = new URLSearchParams(raw);

  const SAMLResponse = params.get('SAMLResponse');
  const RelayState = params.get('RelayState');

  if (!SAMLResponse) {
    return new Response('Missing SAMLResponse', { status: 400 });
  }

  const body = {
    SAMLResponse,
    RelayState: RelayState ?? undefined,
  };
  const { sp, idp } = await getProviders(req.url);
  const { extract } = await sp.parseLoginResponse(idp, 'post', { body });
  const profile = extract.attributes;
  const token = await encrypt(JSON.stringify(profile));
  const redirectUrl = new URL('/login/sso', process.env.APP_URL ?? req.url);
  redirectUrl.searchParams.set('token', token);
  return NextResponse.redirect(redirectUrl.toString(), 303);
}
