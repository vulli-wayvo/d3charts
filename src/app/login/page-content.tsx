import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle } from 'lucide-react';
import { SSOButton } from './signin-button';
import { LoginForm } from '@/components/login-form';
import { Logo } from './logo';

export function LoginPageContent() {
  return (
    <div className={`flex h-screen flex-col overflow-hidden bg-[url('/images/bg.jpg')] bg-center bg-cover`}>
      <header className="shrink-0 bg-transparent px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-end gap-4">
            <Logo />
            <span className="font-bold text-2xl text-white">OneTouch Platform</span>
          </div>
        </div>
      </header>
      <main className="item-center flex flex-1 overflow-auto p-6">
        <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-2">
          <div className="flex flex-col self-center">
            <Tabs defaultValue="client" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="client">Client & Affiliate</TabsTrigger>
                <TabsTrigger value="metro">Metro One Employees</TabsTrigger>
              </TabsList>
              <TabsContent value="client" className="space-y-4 pt-4">
                <LoginForm />
              </TabsContent>
              <TabsContent value="metro" className="space-y-4 pt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Metro One SSO Login</CardTitle>
                    <CardDescription>Only accessible via Metro One email addresses.</CardDescription>
                  </CardHeader>
                  <CardContent className="min-h-[200px] space-y-4">{''}</CardContent>
                  <CardFooter>
                    <SSOButton />
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
            <div className="mt-8 flex w-full items-center gap-3 rounded-lg border bg-background p-5">
              <AlertCircle className="h-8 w-8 text-muted-foreground" />
              <div className="text-muted-foreground text-sm">
                <h4 className="font-semibold text-sm">Access Issue?</h4>
                You do not have access to this system. Please contact <span className="font-medium">Support</span> at{' '}
                <Link href="mailto:admin@example.com" className="text-primary hover:underline">
                  support@metroonelpsg.com
                </Link>{' '}
                to request access.
              </div>
            </div>
          </div>
          <div className="hidden self-center rounded-lg bg-muted p-5 lg:block">
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-2xl">About Customer Ordering Portal</h3>
                <p className="mt-2 text-muted-foreground">
                  The Customer Ordering Portal is a centralized system designed to manage additional work requests
                  beyond active contracts. It streamlines communication while ensuring efficient tracking and processing
                  of work requests.
                </p>
              </div>
              <div className="space-y-4">
                <h4 className="font-medium text-lg">Key Features</h4>
                <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
                  <li>Seamless Work Request Management – Submit, track, and manage additional work requests.</li>
                  <li>Affiliate Bidding System – Affiliates can review and bid on work requests</li>
                  <li>Automated Assignment Logic – Requests are automatically assigned based on the best fit.</li>
                  <li>Real-Time Notifications – Stay updated on request statuses and approvals.</li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="font-medium text-lg">Need Help?</h4>
                <div className="space-y-2 text-muted-foreground">
                  <p>
                    For technical support, contact:{' '}
                    <Link href="mailto:support@example.com" className="text-primary hover:underline">
                      support@metroonelpsg.com
                    </Link>
                  </p>
                  <p>
                    View the{' '}
                    <Link href="#" className="text-primary hover:underline">
                      documentation
                    </Link>{' '}
                    for detailed guides and tutorials.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <footer className="shrink-0 bg-transparent px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <p className="text-sm text-white/50">© {new Date().getFullYear()} Metro One. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="#" className="text-muted-foreground text-sm hover:text-white">
              Privacy Policy
            </Link>
            <Link href="#" className="text-muted-foreground text-sm hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
