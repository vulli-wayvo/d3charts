// src/app/work-requests/create/review-step.tsx
import { Clock, MapPin, Calendar, Shield, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import { useCurrentRow, useDBRows } from '@/components/core/hooks/useStoreHooks';
import { useAddCOPWorkRequestsStore } from '../../hooks/use-store';
import { useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { assertExists } from '@/components/core/utils/assert';
import { parseISO } from 'date-fns';
import { ShortTermSchedule } from './short-term-schedule';
import { useMemo } from 'react';
import { getDaysArray } from './schedule-step';
import type { ShiftDate } from './edit-shift';
import { emptyFunction } from '@/lib/core/common/isEmpty';
import { LongTermSchedule } from './long-term-schedule';

export function ReviewStep() {
  const shiftStore = useCOPWorkRequestShiftsStore();
  const shifts = useDBRows(shiftStore);
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const workRequest = useCurrentRow(editWorkRequestStore);
  assertExists(workRequest, 'Work request not found');
  const workDuration = workRequest.workDuration;
  const startDate = workRequest.startDate;
  const endDate = workRequest.endDate;
  assertExists(workDuration, 'Work duration not found');
  assertExists(startDate, 'Start date not found');
  const days = useMemo(() => getDaysArray({ startDate, endDate, workDuration }), [startDate, endDate, workDuration]);

  return (
    <div className="space-y-8">
      <Alert variant="default">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Please Review:</strong> Verify all details below before submitting your work request.
        </AlertDescription>
      </Alert>
      {/* Location Section */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 font-medium">
          <MapPin className="h-5 w-5 text-[var(--primary)]" />
          Location
        </h3>
        <Card>
          <CardContent>
            <p className="font-medium">{workRequest.locationId}</p>
            <p className="text-[var(--muted-foreground)] text-sm">Store #123</p>
          </CardContent>
        </Card>
      </div>
      {/* Request Details Section */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 font-medium">
          <Calendar className="h-5 w-5 text-[var(--primary)]" />
          Request Details
        </h3>
        <Card>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[var(--muted-foreground)] text-sm">Work Duration</p>
                <p>{workRequest.workDuration}</p>
              </div>
              <div>
                <p className="text-[var(--muted-foreground)] text-sm">Guard Type</p>
                <p>{workRequest.guardTypeId}</p>
              </div>
              <div>
                <p className="text-[var(--muted-foreground)] text-sm">Start Date</p>
                <p>{workRequest.startDate && parseISO(workRequest.startDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-[var(--muted-foreground)] text-sm">End Date</p>
                <p>{workRequest.endDate && parseISO(workRequest.endDate).toLocaleDateString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Schedule Section */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 font-medium">
          <Clock className="h-5 w-5 text-primary" />
          Schedule
        </h3>
        {shifts.length === 0 ? (
          <Card>
            <CardContent>
              <p className="text-[var(--muted-foreground)]">No shifts defined.</p>
            </CardContent>
          </Card>
        ) : workDuration === 'Permanent' || workDuration === 'Long-term' ? (
          <LongTermSchedule
            days={days as string[]}
            editShift={emptyFunction}
            deleteShift={emptyFunction}
            prepareNewShift={emptyFunction}
            setCopyFromShift={emptyFunction}
            isEditing={false}
            readOnly={true}
          />
        ) : (
          <ShortTermSchedule
            days={days as ShiftDate[]}
            editShift={emptyFunction}
            deleteShift={emptyFunction}
            prepareNewShift={emptyFunction}
            setCopyFromShift={emptyFunction}
            isEditing={false}
            readOnly={true}
          />
        )}
      </div>

      {/* Additional Info Section */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 font-medium">
          <Shield className="h-5 w-5 text-[var(--primary)]" />
          Post Orders & Additional Details
        </h3>
        <Card>
          <CardContent>
            <p className="whitespace-pre-line">{workRequest.instructions}</p>

            {/* {requestData.additionalInfo.hasAttachment && (
              <div className="flex items-center gap-2 rounded-md bg-[var(--muted)]/30 p-2">
                <FileText className="h-5 w-5 text-[var(--primary)]" />
                <span className="text-sm">{requestData.additionalInfo.attachmentName}</span>
              </div>
            )} */}
          </CardContent>
        </Card>
      </div>
      <Alert variant="default">
        <AlertDescription>
          By clicking "Complete" you will submit this work request to Metro One for processing. You'll be notified when
          a bid is ready for your review.
        </AlertDescription>
      </Alert>
    </div>
  );
}
