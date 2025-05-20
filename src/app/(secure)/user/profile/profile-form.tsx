'use client';

import type React from 'react';

import { useState } from 'react';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Camera, Upload } from 'lucide-react';

export function ProfileForm() {
  const [avatar, setAvatar] = useState('/placeholder.svg?height=128&width=128');

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setAvatar(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>Update your profile information and how others see you on the platform.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-6 overflow-auto">
        <div className="flex flex-col items-center space-y-4 sm:flex-row sm:space-x-6 sm:space-y-0">
          <div className="relative">
            <Avatar className="h-32 w-32">
              <AvatarImage src={avatar} alt="Profile picture" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="-right-2 -bottom-2 absolute rounded-full bg-primary p-2 text-primary-foreground shadow-sm">
              <label htmlFor="avatar-upload" className="cursor-pointer">
                <Camera className="h-4 w-4" />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleAvatarChange}
                />
              </label>
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="font-medium text-lg">Profile Picture</h3>
            <p className="text-muted-foreground text-sm">Upload a new profile picture. Recommended size: 256x256px.</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="mt-2">
                <Upload className="mr-2 h-4 w-4" />
                Upload New
                <input type="file" accept="image/*" className="sr-only" onChange={handleAvatarChange} />
              </Button>
              <Button variant="outline" size="sm" className="mt-2">
                Remove
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="display-name">Display Name</Label>
            <Input id="display-name" placeholder="John Doe" defaultValue="John Doe" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-title">Job Title</Label>
            <Input id="job-title" placeholder="Senior Developer" defaultValue="Senior Developer" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="john.doe@company.com"
              defaultValue="john.doe@company.com"
              disabled
            />
            <p className="text-muted-foreground text-xs">Contact IT support to change your email address.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" type="tel" placeholder="+1 (555) 123-4567" defaultValue="+1 (555) 123-4567" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="department">Department</Label>
            <Input id="department" placeholder="Engineering" defaultValue="Engineering" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Write a short bio about yourself"
              defaultValue="Full-stack developer with 5+ years of experience in building enterprise applications."
              className="min-h-[100px]"
            />
          </div>
        </div>
      </CardContent>
    </>
  );
}
