'use client';

import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function NotificationsForm() {
  return (
    <>
      <CardHeader>
        <CardTitle>Notification Preferences</CardTitle>
        <CardDescription>Manage how and when you receive notifications.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-6 overflow-auto">
        <div className="space-y-4">
          <h3 className="font-medium text-lg">Email Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="email-updates">Product Updates</Label>
                <p className="text-muted-foreground text-sm">Receive emails about new features and improvements</p>
              </div>
              <Switch id="email-updates" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="email-security">Security Alerts</Label>
                <p className="text-muted-foreground text-sm">
                  Get notified about security incidents and unusual activity
                </p>
              </div>
              <Switch id="email-security" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="email-marketing">Marketing</Label>
                <p className="text-muted-foreground text-sm">Receive promotional emails and special offers</p>
              </div>
              <Switch id="email-marketing" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg">In-App Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="app-mentions">Mentions</Label>
                <p className="text-muted-foreground text-sm">When someone mentions you in comments or tasks</p>
              </div>
              <Switch id="app-mentions" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="app-comments">Comments</Label>
                <p className="text-muted-foreground text-sm">When someone comments on your work</p>
              </div>
              <Switch id="app-comments" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="app-assignments">Assignments</Label>
                <p className="text-muted-foreground text-sm">{`When you're assigned to a task or project`}</p>
              </div>
              <Switch id="app-assignments" defaultChecked />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg">Notification Delivery</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="notification-frequency">Email Frequency</Label>
              <Select defaultValue="immediate">
                <SelectTrigger id="notification-frequency">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate</SelectItem>
                  <SelectItem value="hourly">Hourly Digest</SelectItem>
                  <SelectItem value="daily">Daily Digest</SelectItem>
                  <SelectItem value="weekly">Weekly Digest</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quiet-hours">Quiet Hours</Label>
              <Select defaultValue="none">
                <SelectTrigger id="quiet-hours">
                  <SelectValue placeholder="Select quiet hours" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="evening">Evening (10PM - 7AM)</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardContent>
    </>
  );
}
