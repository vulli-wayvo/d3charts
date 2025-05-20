import {
  getAllStatuses,
  getStatusConfig,
  type UserRole,
  type WorkRequestStatus,
} from '@/app/(secure)/cop/work-requests/features/types/status';
import { isValidTransition } from '@/app/(secure)/cop/work-requests/features/types/transitions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface DemoControlsProps {
  role: UserRole | undefined;
  currentStatus: WorkRequestStatus;
  onRoleChange: (role: UserRole) => void;
  onStatusChange: (status: WorkRequestStatus) => void;
}

export function DemoControls({ role, currentStatus, onRoleChange, onStatusChange }: DemoControlsProps) {
  const allStatuses = getAllStatuses();
  const currentStatusConfig = getStatusConfig(currentStatus);

  return (
    <Card className="fixed right-4 bottom-4 w-80">
      <CardHeader>
        <CardTitle>Demo Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>User Role</Label>
          <RadioGroup
            value={role}
            onValueChange={(value) => onRoleChange(value as UserRole)}
            className="grid grid-cols-2 gap-2"
          >
            <div>
              <RadioGroupItem value="CLIENT" id="CLIENT" className="peer sr-only" />
              <Label
                htmlFor="CLIENT"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Client
              </Label>
            </div>
            <div>
              <RadioGroupItem value="AFFILIATE_COORDINATOR" id="AFFILIATE_COORDINATOR" className="peer sr-only" />
              <Label
                htmlFor="AFFILIATE_COORDINATOR"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 text-center hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Affiliate Coordinator
              </Label>
            </div>
            <div>
              <RadioGroupItem value="WORK_COORDINATOR" id="WORK_COORDINATOR" className="peer sr-only" />
              <Label
                htmlFor="WORK_COORDINATOR"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 text-center hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Work Coordinator
              </Label>
            </div>
            <div>
              <RadioGroupItem value="SENIOR_WORK_COORDINATOR" id="SENIOR_WORK_COORDINATOR" className="peer sr-only" />
              <Label
                htmlFor="SENIOR_WORK_COORDINATOR"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-transparent p-4 text-center hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Senior Work Coordinator
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label>Work Request Status</Label>
          <Select value={currentStatus} onValueChange={(value) => onStatusChange(value as WorkRequestStatus)}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {allStatuses.map((status) => {
                const statusConfig = getStatusConfig(status);
                const isValid = role ? isValidTransition(currentStatus, status, role) : false;
                return (
                  <SelectItem key={status} value={status} disabled={!isValid} className={!isValid ? 'opacity-50' : ''}>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: statusConfig.color }} />
                      {statusConfig.label}
                    </div>
                    {!isValid && (
                      <p className="mt-1 text-muted-foreground text-xs">Invalid transition for current role</p>
                    )}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <p className="text-muted-foreground text-sm">Current status: {currentStatusConfig.label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
