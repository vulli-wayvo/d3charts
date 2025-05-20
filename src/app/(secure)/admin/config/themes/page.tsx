'use client';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { proxy, useSnapshot } from 'valtio';

const showThemeCustomizationState = proxy({
  show: false,
});

export function useShowThemeCustomization() {
  const snapshot = useSnapshot(showThemeCustomizationState);
  return snapshot.show;
}

export default function Page() {
  const show = useShowThemeCustomization();
  return (
    <div className="use flex h-full items-center justify-center gap-4">
      <Switch
        id="ts"
        className="cursor-pointer"
        checked={show}
        onCheckedChange={() => {
          showThemeCustomizationState.show = !show;
        }}
      />
      <Label htmlFor="ts" className="cursor-pointer">
        Show Theme Customization
      </Label>
    </div>
  );
}
