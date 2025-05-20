'use client';

import PageShell from '@/components/core/page/page-shell';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { generateTestData } from './action';
import { Loader2 } from 'lucide-react';
import { showSuccess, showError } from '@/components/core/common/Notification';

export default function TBDPage() {
  const [isLoading, setIsLoading] = useState(false);
  return (
    <PageShell title="Generate Test Data">
      <div className="flex h-full flex-col items-center justify-center gap-4 p-4">
        <Button
          disabled={isLoading}
          onClick={async () => {
            setIsLoading(true);
            const result = await generateTestData();
            setIsLoading(false);
            if (result.status === 'OK') {
              showSuccess(result.message);
            } else {
              showError(result.message);
            }
          }}
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />} Generate Test Data
        </Button>
      </div>
    </PageShell>
  );
}
