'use server';

import * as saml from 'samlify';

saml.setSchemaValidator({
  validate: (_response: string) => {
    return Promise.resolve('skipped');
  },
});

export async function getProviders(url: string) {
  const entityID = new URL('/api/auth/sso/metadata', process.env.APP_URL ?? url);
  const callbackUrl = new URL('/api/auth/sso/callback', process.env.APP_URL ?? url);

  const sp = saml.ServiceProvider({
    entityID: entityID.toString(),
    assertionConsumerService: [
      {
        Binding: saml.Constants.namespace.binding.post,
        Location: callbackUrl.toString(),
      },
    ],
  });

  const idp = saml.IdentityProvider({
    metadata: process.env.SAML_METADATA,
  });

  return { sp, idp };
}
