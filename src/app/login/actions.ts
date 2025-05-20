'use server';

import { getUser, signIn } from '@/auth';
import logger from '@/lib/core/server/logger';
import { decrypt } from '@/lib/core/server/secure';
import { AuthError } from 'next-auth';
import { z } from 'zod';

type Result =
  | {
      status: 'ERROR';
      message: string;
    }
  | {
      status: 'OK';
    };

export async function authenticate(_prevState: Result | undefined, formData: FormData): Promise<Result> {
  try {
    const userName = formData.get('userName');
    const password = formData.get('password');

    const parsedCredentials = z
      .object({
        userName: z.string(),
        password: z.string().min(5),
      })
      .safeParse({
        userName,
        password,
      });

    if (parsedCredentials.success) {
      await signIn('credentials', {
        userName,
        password,
        redirect: false,
      });

      return {
        status: 'OK',
      };
    } else {
      return {
        status: 'ERROR',
        message: 'Invalid credentials',
      };
    }
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return {
            status: 'ERROR',
            message: 'Invalid credentials 3',
          };
        default:
          logger.error(error);
          return {
            status: 'ERROR',
            message: 'Unknown error',
          };
      }
    }
    logger.error(error);
    return {
      status: 'ERROR',
      message: 'Unknown error',
    };
  }
}

export async function authenticateToken(token: string): Promise<Result> {
  if (token == null) {
    return {
      status: 'ERROR',
      message: 'Invalid token',
    };
  }
  try {
    await signIn('credentials', {
      token,
      redirect: false,
    });

    return {
      status: 'OK',
    };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin': {
          try {
            const decoded = await decrypt(token as string);
            const { userName } = JSON.parse(decoded) as {
              emailAddress: string;
              displayName: string;
              userName: string;
            };
            const user = await getUser(userName);
            if (!user) {
              return {
                status: 'ERROR',
                message: `User not found: ${userName}`,
              };
            }
          } catch (error) {
            logger.error(error);
          }

          return {
            status: 'ERROR',
            message: 'Invalid credentials 3',
          };
        }
        default:
          logger.error(error);
          return {
            status: 'ERROR',
            message: 'Unknown error',
          };
      }
    }
    logger.error(error);
    return {
      status: 'ERROR',
      message: 'Unknown error',
    };
  }
}
