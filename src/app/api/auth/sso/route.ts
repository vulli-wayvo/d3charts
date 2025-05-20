import { type NextRequest, NextResponse } from 'next/server';
import { getProviders } from '@/lib/saml';
import { isEmpty } from '@/lib/core/common/isEmpty';

export async function GET(req: NextRequest) {
  if (isEmpty(process.env.SAML_METADATA)) {
    return new Response(
      '<html><body><div style="display: flex; justify-content: center; align-items: center; height: 100vh;"><h1>SAML metadata is not set</h1></div></body></html>',
      {
        status: 500,
        headers: {
          'Content-Type': 'text/html',
        },
      },
    );
  }
  const { sp, idp } = await getProviders(req.url);
  const { context } = sp.createLoginRequest(idp, 'redirect');
  return NextResponse.redirect(context);
}
