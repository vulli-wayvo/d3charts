'use client';

import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { AlertCircle, Check, Copy, Key, Shield } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function SecurityForm() {
  return (
    <>
      <CardHeader className="shrink-0">
        <CardTitle>Security Settings</CardTitle>
        <CardDescription>Manage your password and account security preferences.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-6 overflow-auto">
        <div className="space-y-4">
          <h3 className="font-medium text-lg">Change Password</h3>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input id="confirm-password" type="password" />
            </div>
            <Button className="w-full sm:w-auto">Update Password</Button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg">Two-Factor Authentication</h3>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Recommended</AlertTitle>
            <AlertDescription>Protect your account with an extra layer of security.</AlertDescription>
          </Alert>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="2fa">Enable Two-Factor Authentication</Label>
              <p className="text-muted-foreground text-sm">Require a verification code when signing in</p>
            </div>
            <Switch id="2fa" />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg">API Keys</h3>
          <div className="rounded-md border p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="font-medium">Personal Access Token</p>
                <p className="text-muted-foreground text-sm">Created on March 3, 2025</p>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm">
                  <Copy className="mr-2 h-4 w-4" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" className="text-destructive">
                  Revoke
                </Button>
              </div>
            </div>
            <div className="mt-2 flex items-center">
              <Input value="sk_live_•••••••••••••••••••••••••••••" readOnly className="font-mono" />
            </div>
          </div>
          <Button variant="outline">
            <Key className="mr-2 h-4 w-4" />
            Generate New API Key
          </Button>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg">Security Log</h3>
          <div className="space-y-2 rounded-md border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Successful login</p>
                <p className="text-muted-foreground text-sm">IP: 192.168.1.1 • Chrome on Windows</p>
              </div>
              <p className="text-muted-foreground text-sm">Today, 8:00 AM</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Password changed</p>
                <p className="text-muted-foreground text-sm">IP: 192.168.1.1 • Chrome on Windows</p>
              </div>
              <p className="text-muted-foreground text-sm">Feb 28, 2025</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Successful login</p>
                <p className="text-muted-foreground text-sm">IP: 192.168.1.1 • Firefox on macOS</p>
              </div>
              <p className="text-muted-foreground text-sm">Feb 26, 2025</p>
            </div>
          </div>
          <Button variant="outline">View Full Security Log</Button>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg">Sessions</h3>
          <div className="space-y-2 rounded-md border p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="rounded-full bg-primary/10 p-2">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Current session</p>
                  <p className="text-muted-foreground text-sm">Chrome on Windows • IP: 192.168.1.1</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-green-500" />
                <span className="text-muted-foreground text-sm">Active now</span>
              </div>
            </div>
          </div>
          <Button variant="outline">Sign Out All Other Sessions</Button>
        </div>
      </CardContent>
    </>
  );
}
