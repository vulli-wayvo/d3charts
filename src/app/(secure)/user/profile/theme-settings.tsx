'use client';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useTheme } from 'next-themes';
import { updateProfile } from './actions';

export function ThemeSettings() {
  const { setTheme, theme } = useTheme();
  return (
    <div>
      <h3 className="mb-3 font-medium text-lg">Theme Preference</h3>
      <RadioGroup
        value={theme ?? 'system'}
        className="flex flex-col space-y-3 sm:flex-row sm:space-x-4 sm:space-y-0"
        onValueChange={async (theme) => {
          await updateProfile('theme', theme as 'light' | 'dark' | 'system');
          setTheme(theme);
        }}
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="light" id="theme-light" />
          <Label htmlFor="theme-light">Light</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="dark" id="theme-dark" />
          <Label htmlFor="theme-dark">Dark</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="system" id="theme-system" />
          <Label htmlFor="theme-system">System</Label>
        </div>
      </RadioGroup>
    </div>
  );
}
