import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LogViewerSkeleton() {
  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <CardTitle>Log Monitor</CardTitle>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-[120px]" />
            <Skeleton className="h-9 w-[180px]" />
            <Skeleton className="h-9 w-9" />
            <Skeleton className="h-9 w-9" />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-4 md:flex-row">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-[180px]" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="mb-4 flex gap-2">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
          </div>
          <div className="rounded-md border">
            <div className="grid grid-cols-12 border-b bg-muted p-2 text-xs">
              <Skeleton className="col-span-2 h-4" />
              <Skeleton className="col-span-1 h-4" />
              <Skeleton className="col-span-2 h-4" />
              <Skeleton className="col-span-7 h-4" />
            </div>
            <div className="h-[60vh] space-y-2 p-2">
              {Array.from({ length: 15 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: i is ok here
                <div key={i} className="grid grid-cols-12 gap-2">
                  <Skeleton className="col-span-2 h-4" />
                  <Skeleton className="col-span-1 h-4" />
                  <Skeleton className="col-span-2 h-4" />
                  <Skeleton className="col-span-7 h-4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
