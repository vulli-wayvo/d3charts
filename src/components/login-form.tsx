'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authenticate } from '@/app/login/actions';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';

export function LoginForm({ className, ...props }: React.ComponentProps<'div'>) {
  const router = useRouter();
  const [result, dispatch] = useActionState(authenticate, undefined);
  // console.log('result', result);
  useEffect(() => {
    if (result) {
      if (result.status === 'ERROR') {
        toast.error(result.message);
      } else {
        toast.success('Login successful!');
        router.refresh();
      }
    }
  }, [result, router]);

  if (result && result.status !== 'ERROR') {
    return null;
  }

  return (
    <form action={dispatch}>
      <Card>
        <CardHeader>
          <CardTitle>Client & Affiliate Login</CardTitle>
          <CardDescription>Enter your email and password to sign in.</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[200px] space-y-4">
          <div className={cn('flex flex-col gap-6 rounded', className)} {...props}>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="userName">Username</Label>
                  <Input
                    name="userName"
                    id="userName"
                    placeholder="Enter your username"
                    required
                    minLength={3}
                    autoComplete="username"
                    data-testid="email-input"
                  />
                </div>
                <div className="grid gap-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link href="/forgot-password" className="text-primary text-sm hover:underline">
                      Request Password Reset
                    </Link>
                  </div>
                  <Input
                    name="password"
                    id="password"
                    type="password"
                    required
                    minLength={5}
                    autoComplete="current-password"
                    data-testid="password-input"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" data-testid="sign-in-button">
            <LogIn className="mr-2 h-4 w-4" />
            Sign In
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
