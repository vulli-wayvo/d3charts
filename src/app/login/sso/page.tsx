'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { authenticateToken } from '../actions';
import { showError } from '@/components/core/common/Notification';
import { getErrorMessage } from '@/lib/core/common/error';
import { useRouter } from 'next/navigation';

export default function SAMLLogin() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function signInWithToken() {
      if (token) {
        try {
          const result = await authenticateToken(token);
          if (result.status === 'ERROR') {
            setError(result.message);
          } else {
            router.push('/');
          }
        } catch (error) {
          showError(getErrorMessage(error));
        }
      }
    }
    signInWithToken();
  }, [token, router]);

  if (error) {
    return <div className="flex h-screen items-center justify-center bg-background text-destructive">{error}</div>;
  }

  return <div className="flex h-screen items-center justify-center bg-background text-foreground">Signing in...</div>;
}
