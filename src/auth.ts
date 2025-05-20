'use server';

import { compare, genSaltSync, hashSync } from 'bcrypt-ts';
import NextAuth, { type User } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { headers } from 'next/headers';
import { z } from 'zod';
import { executeQuery, newClient } from './lib/core/server/db';
import logger from './lib/core/server/logger';
import { decrypt } from './lib/core/server/secure';

declare module 'next-auth' {
  /**
   * Returned by `auth`, `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface User {
    id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    userName: string;
    userId?: number;
    roles: string[];
    clientId?: string;
    affiliateId?: string;
    customerName?: string;
  }
  interface Session {
    user: User;
  }
}

const saltRounds = 10;

/**
 * Hashes a password using bcrypt with the configured salt rounds
 *
 * @param pwd - The plain text password to hash
 * @returns A promise that resolves to the hashed password string
 */
export async function hashPassword(pwd: string) {
  const salt = genSaltSync(saltRounds);
  const hash = hashSync(pwd, salt);
  return hash;
}

interface DBUser {
  user_name: string;
  password_hash: string;
  email: string;
  display_name: string;
  user_id: number;
  client_id?: string;
  affiliate_id?: string;
  customer_name?: string;
}

export async function getUser(userName: string): Promise<DBUser | null> {
  const result = await executeQuery<DBUser>(
    `SELECT
      user_name,
      password_hash,
      email,
      display_name,
      user_id,
      settings->>'clientId' as client_id,
      settings->>'affiliateId' as affiliate_id,
      settings->>'customerName' as customer_name
    FROM wv_users WHERE user_name = $1`,
    [userName],
  );
  const user = result.rows[0];

  return user;
}

async function getUserRoles(userName: string) {
  const rolesResult = await executeQuery<{
    role_code: string;
  }>(
    `SELECT
      role_code
    FROM wv_user_roles WHERE user_name = $1`,
    [userName],
  );

  return rolesResult.rows.map((row) => row.role_code);
}
/**
 * Authenticates a user based on provided credentials
 *
 * @param credentials - Object containing userName and password properties
 * @returns A User object if authentication is successful, null otherwise
 */
export async function serverAuthorize(credentials: Partial<Record<'userName' | 'password', unknown>>) {
  const parsedCredentials = z
    .object({
      userName: z.string(),
      password: z.string().min(5),
    })
    .safeParse(credentials);

  if (parsedCredentials.success) {
    let { userName, password } = parsedCredentials.data;
    userName = userName.trim().toLowerCase();
    password = password.trim();

    const user = await getUser(userName);

    if (!user) return null;

    if (await compare(password, user.password_hash)) {
      return getUserFromDBUser(user);
    }
  }

  return null;
}

async function getUserFromDBUser(user: DBUser): Promise<User> {
  return {
    name: user.display_name,
    email: user.email,
    userName: user.user_name,
    userId: user.user_id,
    roles: await getUserRoles(user.user_name),
    clientId: user.client_id,
    affiliateId: user.affiliate_id,
    customerName: user.customer_name,
  } satisfies User;
}

const {
  auth,
  signIn,
  signOut: nextAuthSignOut,
  handlers,
  unstable_update: update,
} = NextAuth({
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: '/login',
    newUser: '/signup',
  },
  // Enhanced security settings
  session: {
    strategy: 'jwt',
    maxAge: 12 * 60 * 60, // 12 hours
    updateAge: 600, // 10 minutes
  },
  // JWT configuration
  jwt: {
    // Maximum age of JWT token
    maxAge: 12 * 60 * 60, // 12 hours
  },
  callbacks: {
    async authorized({ auth, request: { nextUrl } }) {
      // console.log('authorized', auth);
      const isLoggedIn = !!auth?.user;
      const isOnLoginPage = nextUrl.pathname.startsWith('/login');
      const isOnSignupPage = nextUrl.pathname.startsWith('/signup');

      if (isLoggedIn) {
        if (isOnLoginPage || isOnSignupPage) {
          return Response.redirect(new URL('/', process.env.APP_URL ?? nextUrl));
        }
      }
      // console.log('authorized', { isLoggedIn, pathname: nextUrl.pathname });
      return isLoggedIn;
    },
    async jwt(props) {
      // logger.warn('jwt', props);
      let { token } = props;
      const { user, trigger, session } = props;

      if (trigger === 'update') {
        token = {
          ...token,
          clientId: session.user.clientId,
          affiliateId: session.user.affiliateId,
          customerName: session.user.customerName,
        };
        return token;
      }

      const now = new Date().toISOString();
      // console.log('jwt', props);
      if (user) {
        token = {
          ...token,
          id: user.id,
          userName: user.userName,
          userId: user.userId,
          roles: user.roles,
          clientId: user.clientId,
          affiliateId: user.affiliateId,
          customerName: user.customerName,
        };

        if (trigger === 'signIn') {
          const headersList = await headers();
          const ipAddress = headersList.get('x-forwarded-for');
          const userAgent = headersList.get('user-agent');

          if (!ipAddress || !userAgent) {
            logger.error(`IP address or user agent not found! ${JSON.stringify({ ipAddress, userAgent })}`);
            throw new Error('IP address or user agent not found!');
          }
          const con = await newClient();
          try {
            await con.query('BEGIN');
            con.query(
              `INSERT INTO wv_user_sessions (
                user_name,
                user_id,
                session_id,
                ip_address,
                user_agent,
                csrf_token,
                expires_at,
                signed_in_at,
                last_accessed_at
              )
              VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9
              )`,
              [user.userName, user.userId, user.id, ipAddress, userAgent, user.id, now, now, now],
            );
            await con.query('COMMIT');
          } catch (error) {
            await con.query('ROLLBACK');
            throw error;
          } finally {
            con.release();
          }
        }
      } else {
        const exp = token.exp;
        if (!exp) {
          logger.error('No expiration time found in token');
          throw new Error('No expiration time found in token');
        }
        const expiresAt = new Date(exp * 1000);
        // console.log('expiresAt', { expiresAt, exp });
        const con = await newClient();
        try {
          await con.query('BEGIN');
          await con.query('UPDATE wv_user_sessions SET last_accessed_at = $1, expires_at = $2 WHERE session_id = $3', [
            now,
            expiresAt,
            token.id,
          ]);
          await con.query('COMMIT');
        } catch (error) {
          await con.query('ROLLBACK');
          throw error;
        } finally {
          con.release();
        }
      }

      return token;
    },
    async session(props) {
      // logger.warn('session', props);
      let { session } = props;
      const { token } = props;
      // console.log('server session', { session, token, user });
      if (token) {
        const { id, userName, userId, roles, clientId, affiliateId, customerName } = token as {
          id: string;
          userName: string;
          userId: number;
          roles: string[];
          clientId?: string;
          affiliateId?: string;
          customerName?: string;
        };
        const { user } = session;

        session = { ...session, user: { ...user, id, userName, userId, roles, clientId, affiliateId, customerName } };
      }
      // session.user = null;
      return session;
    },
  },
  providers: [
    Credentials({
      credentials: {
        userName: { label: 'Username' },
        password: { label: 'Password', type: 'password' },
        token: { label: 'Token', type: 'hidden' }, // for saml
      },
      async authorize(credentials) {
        const { token } = credentials;
        if (token) {
          try {
            const decoded = await decrypt(token as string);
            const { userName } = JSON.parse(decoded) as {
              emailAddress: string;
              displayName: string;
              userName: string;
            };
            const user = await getUser(userName);
            if (!user) {
              return null;
            }
            return getUserFromDBUser(user);
          } catch (e) {
            console.error('Error decrypting token', e);
            return null;
          }
        }
        // console.log('Authorizing user', { credentials });
        const result = await serverAuthorize(credentials);
        // console.log('Result', { result });
        return result;
      },
    }),
  ],
});

/**
 * Signs out the current user and redirects to the login page
 *
 * @returns A promise that resolves when the sign-out process is complete
 */
async function signOut() {
  const session = await auth();
  if (!session) {
    return;
  }

  const now = new Date().toISOString();
  const con = await newClient();
  try {
    await con.query('BEGIN');
    await con.query('UPDATE wv_user_sessions SET signed_out_at = $1 WHERE session_id = $2', [now, session.user.id]);
    await con.query(
      `INSERT INTO wv_user_sessions_arch (
                user_name,
                user_id,
                session_id,
                ip_address,
                user_agent,
                csrf_token,
                expires_at,
                signed_in_at,
                last_accessed_at,
                signed_out_at
              ) SELECT
                user_name,
                user_id,
                session_id,
                ip_address,
                user_agent,
                csrf_token,
                expires_at,
                signed_in_at,
                last_accessed_at,
                signed_out_at
              FROM wv_user_sessions WHERE session_id = $1`,
      [session.user.id],
    );
    await con.query('DELETE FROM wv_user_sessions WHERE session_id = $1', [session.user.id]);
    await con.query('COMMIT');
  } catch (error) {
    await con.query('ROLLBACK');
    throw error;
  } finally {
    con.release();
  }

  await nextAuthSignOut({ redirectTo: '/login' });
}

export const { GET, POST } = handlers;

export { auth, nextAuthSignOut, signIn, signOut, update };
