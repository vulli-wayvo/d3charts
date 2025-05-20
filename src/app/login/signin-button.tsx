'use client'; // Only this component is client-side

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogIn } from 'lucide-react';

export function SSOButton() {
  const router = useRouter();

  return (
    <div className="w-full">
      <Button className="w-full" onClick={() => router.push('/api/auth/sso')}>
        <LogIn className="mr-2 h-4 w-4" />
        Sign In with Metro One SSO
      </Button>
    </div>
  );
}
