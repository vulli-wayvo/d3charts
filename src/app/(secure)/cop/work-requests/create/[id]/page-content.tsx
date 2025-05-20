'use client';

import { useEffect, useState } from 'react';
import { MultiStepForm } from '@/components/multi-step-form';
import { RequestDetailsStep } from './request-details-step';
import { getDaysArray, ScheduleStep } from './schedule-step';
import { AdditionalInfoStep } from './additional-info-step';
import { ReviewStep } from './review-step';
import { LocationStep, useWorkRequestGlobalState } from './location-step';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import {
  useAddCOPLocationsStore,
  useAddCOPWorkRequestsStore,
  useCOPWorkRequestShiftsStore,
} from '../../hooks/use-store';
import { useCurrentRow, useIsStoreDirty } from '@/components/core/hooks/useStoreHooks';
import { showError, showWarning } from '@/components/core/common/Notification';
import { assertExists } from '@/components/core/utils/assert';
import { differenceInDays, isAfter, isBefore, parseISO } from 'date-fns';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import type { Store } from '@/lib/core/common/types/Store';
import type { COPWorkRequests } from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { Row } from '@/lib/core/common/ds/types/filter';
import type { ShiftDay } from './edit-shift';
import { isEmpty } from '@/lib/core/common/isEmpty';

function getEmptyShiftDays(shiftStore: Store<COPWorkRequestShifts>, row: Row<COPWorkRequests>): ShiftDay[] {
  const shifts = shiftStore.list();
  const startDate = row.startDate;
  const endDate = row.endDate;
  const workDuration = row.workDuration;
  assertExists(startDate, 'Start date not found');
  assertExists(workDuration, 'Work duration not found');
  const days = getDaysArray({
    startDate,
    endDate,
    workDuration,
  });
  const emptyDays = days.filter(
    (day) =>
      !shifts.some((shift) =>
        typeof day === 'string'
          ? shift.dayOfWeek === day
          : shift.dayOfWeek === day.dayName && shift.shiftDate?.substring(0, 10) === day.date,
      ),
  );
  return emptyDays;
}

export function CreateWorkRequestContent() {
  const shiftStore = useCOPWorkRequestShiftsStore();
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const isDirty = useIsStoreDirty(editWorkRequestStore);
  const row = useCurrentRow(editWorkRequestStore);
  assertExists(row, 'Missing row!');
  const [currentStep, setCurrentStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const state = useWorkRequestGlobalState();

  // biome-ignore lint/correctness/useExhaustiveDependencies: only run on mount
  useEffect(() => {
    if (!row.status || row.startDate == null) {
      // If the work request is not saved, don't show the schedule step
      return;
    }
    const emptyDays = getEmptyShiftDays(shiftStore, row);
    if (emptyDays.length === 0) {
      setCurrentStep(3);
    } else if (
      row.startDate &&
      row.workDuration &&
      row.guardTypeId &&
      (row.workDuration === 'Permanent' || row.workDuration === 'Long-term' || row.endDate)
    ) {
      setCurrentStep(2);
    } else if (row.locationId) {
      setCurrentStep(1);
    }
  }, []);

  const router = useRouter();
  const handleComplete = async () => {
    try {
      const row = editWorkRequestStore.currentDBRowErrorIfNull();
      const startDate = row.startDate ? parseISO(row.startDate) : undefined;
      const endDate = row.endDate ? parseISO(row.endDate) : undefined;
      const workDuration = row.workDuration;
      if (startDate && (endDate || workDuration === 'Permanent') && workDuration) {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        if (startDate < now) {
          showError('Start date must be in the future');
          return;
        }
        if (workDuration !== 'Emergency') {
          const dateDiff = differenceInDays(startDate, new Date());
          if (dateDiff < 3) {
            showError('Non emergency work requests must be scheduled at least 3 days in advance!');
            return;
          }
        }
      } else {
        showError('Work duration, start and end dates are required!');
        return;
      }
      setIsSaving(true);
      editWorkRequestStore.setValue('status', 'bidding');
      await editWorkRequestStore.save({ feedback: 'Work request submitted successfully' });
    } finally {
      setIsSaving(false);
    }
    router.push('/cop/work-requests/list');
  };

  const handleStepChange = (step: number) => {
    setCurrentStep(step);
  };

  const handleSaveDraft = async () => {
    try {
      setIsSaving(true);
      editWorkRequestStore.setValue('status', 'draft');
      await editWorkRequestStore.save({ feedback: 'Draft saved successfully' });
    } finally {
      setIsSaving(false);
    }
  };

  const locationStore = useAddCOPLocationsStore();
  const locationRow = useCurrentRow(locationStore);

  const isStepComplete = async (step: string) => {
    switch (step) {
      case 'location':
        if (state.locationType === 'existing' && row.locationId !== undefined) {
          return true;
        }
        if (!locationRow) {
          showError('Location not found');
          return false;
        }
        if (
          state.locationType === 'new' &&
          locationRow.addressLine1 &&
          locationRow.city &&
          locationRow.stateProvince &&
          locationRow.zipPostalCode
        ) {
          const saved = await locationStore.save();
          if (saved) {
            const _locationRow = locationStore.currentDBRowErrorIfNull();
            editWorkRequestStore.setValue('locationId', _locationRow.locationId);
            state.locationType = 'existing';
            return true;
          }
        }
        showError('Location is not complete');
        return false;
      case 'details': {
        const workDuration = row.workDuration;
        if (workDuration == null || row.guardTypeId == null) {
          showError('Work duration and guard type are required');
          return false;
        }
        const startDate = row.startDate;
        const endDate = row.endDate;
        if (startDate == null) {
          showError('Start date is required');
          return false;
        }
        if (workDuration === 'Permanent') {
          editWorkRequestStore.setValue('endDate', undefined);
        } else if (endDate == null) {
          showError('End date is required');
          return false;
        } else {
          const dateDiff = differenceInDays(endDate, startDate);
          switch (workDuration) {
            case 'Emergency':
            case 'Temporary':
              {
                if (dateDiff > 7) {
                  showError('End date must be within 7 days of start date');
                  return false;
                }
              }
              break;
            case 'Short-term':
              {
                if (dateDiff < 8 || dateDiff > 14) {
                  showError('End date must be within 8 to 14 days of start date');
                  return false;
                }
              }
              break;
            default:
              break;
          }
        }
        if (endDate) {
          let count = 0;
          if (!['Permanent', 'Long-term'].includes(workDuration)) {
            shiftStore.dbList().forEach((shift) => {
              const shiftDate = shift.shiftDate ? parseISO(shift.shiftDate) : undefined;
              if (!shiftDate || isBefore(shiftDate, startDate) || isAfter(shiftDate, endDate)) {
                shiftStore.deleteRow(shiftStore.rowId(shift));
                count++;
              }
            });
            if (count > 0) {
              await shiftStore.save({ feedback: 'NONE' });
              showWarning(`Deleted ${count} shifts that are outside the new work request date range`);
            }
          }
        }
        return true;
      }
      case 'schedule': {
        const emptyDays = getEmptyShiftDays(shiftStore, row);
        if (emptyDays.length > 0) {
          showError(
            `Missing shifts for ${emptyDays.map((day) => (typeof day === 'string' ? day : `${parseISO(day.date).toLocaleDateString()} (${day.dayName})`)).join(', ')}!`,
          );
          return false;
        }
        return true;
      }
      case 'additional-info':
        if (isEmpty(row.instructions)) {
          showError('Instructions are required');
          return false;
        }
        return true;
      case 'review':
        return true;
      default:
        return false;
    }
  };

  const steps = [
    {
      id: 'location',
      title: 'Location',
      component: <LocationStep />,
    },
    {
      id: 'details',
      title: 'Request Details',
      component: <RequestDetailsStep />,
    },
    {
      id: 'schedule',
      title: 'Schedule',
      component: <ScheduleStep />,
    },
    {
      id: 'additional-info',
      title: 'Additional Info',
      component: <AdditionalInfoStep />,
    },
    {
      id: 'review',
      title: 'Review',
      component: <ReviewStep />,
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between p-6">
        <div>
          <h1 className="font-bold text-2xl">Create New Work Request</h1>
          <p className="mt-1 text-[var(--muted-foreground)]">Fill out the details for your new work request</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveDraft} disabled={isSaving || !isDirty}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save as Draft
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="flex-1 p-6">
        <div className={'mx-auto w-full max-w-4xl'}>
          <div className="flex gap-6">
            <div className="flex-1">
              <MultiStepForm
                steps={steps}
                currentStepIndex={currentStep}
                onComplete={handleComplete}
                onStepChange={handleStepChange}
                isStepComplete={isStepComplete}
                showStepIndicator={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
