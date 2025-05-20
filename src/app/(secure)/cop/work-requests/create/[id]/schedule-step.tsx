import { useCurrentRow, useRows } from '@/components/core/hooks/useStoreHooks';
import { assertExists } from '@/components/core/utils/assert';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import type { Row } from '@/lib/core/common/ds/types/filter';
import { Info, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAddCOPWorkRequestsStore, useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { CopyDialog } from './copy-dialog';
import { EditShift, type ShiftDate, type ShiftDay } from './edit-shift';
import { LongTermSchedule } from './long-term-schedule';
import { ShortTermSchedule } from './short-term-schedule';

export const getDaysArray = ({
  startDate,
  endDate,
  workDuration,
}: {
  startDate: string;
  endDate?: string | null;
  workDuration: string;
}): ShiftDay[] => {
  // For permanent and long-term: show days of week
  if (workDuration === 'Permanent' || workDuration === 'Long-term') {
    return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  }

  // For other durations: show actual dates between start and end
  const days = [];
  const start = new Date(startDate);
  assertExists(endDate, 'End date not found');
  const end = new Date(endDate);

  for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
    days.push({
      dayName: new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(dt),
      date: new Date(dt).toISOString().split('T')[0],
    });
  }
  return days;
};

export function ScheduleStep() {
  const shiftStore = useCOPWorkRequestShiftsStore();
  const shifts = useRows(shiftStore);
  const row = useCurrentRow(shiftStore);
  const [isEditing, setIsEditing] = useState(false);
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const workRequest = useCurrentRow(editWorkRequestStore);
  const [copyFromShift, setCopyFromShift] = useState<Row<COPWorkRequestShifts> | null>(null);

  assertExists(workRequest, 'Work request not found');
  const workDuration = workRequest.workDuration;
  const startDate = workRequest.startDate;
  const endDate = workRequest.endDate;
  assertExists(workDuration, 'Work duration not found');
  assertExists(startDate, 'Start date not found');
  const days = useMemo(() => getDaysArray({ startDate, endDate, workDuration }), [startDate, endDate, workDuration]);

  function getDayToAdd() {
    return days.find((day) => {
      if (typeof day === 'string') {
        return !shifts.find((shift) => shift.dayOfWeek === day);
      } else {
        return !shifts.find((shift) => shift.dayOfWeek === day.dayName && shift.shiftDate === day.date);
      }
    });
  }

  const nextDayToAdd = getDayToAdd();

  // Reset form for new shift
  const prepareNewShift = (day?: ShiftDay) => {
    const dayToAdd = day ?? nextDayToAdd ?? days[0];
    assertExists(dayToAdd, 'Day to add not found');
    const dayOfWeek = typeof dayToAdd === 'string' ? dayToAdd : dayToAdd.dayName;
    const shiftDate = typeof dayToAdd === 'string' ? undefined : dayToAdd.date;

    shiftStore.createNew({
      partialRecord: {
        dayOfWeek,
        shiftDate,
        startTime: '00:00:00',
        endTime: '00:00:00',
        guardsRequired: 1,
        isHolidayShift: false,
        workRequestId: workRequest.workRequestId,
      },
    });
    setIsEditing(true);
  };

  // Edit existing shift
  const editShift = (shift: Readonly<Row<COPWorkRequestShifts>>) => {
    shiftStore.setCurrentRow(shift);
    setIsEditing(true);
  };

  // Delete shift
  const deleteShift = async (shift: Readonly<Row<COPWorkRequestShifts>>) => {
    const currentRowId = shiftStore.currentRowId();
    const shiftRowId = shiftStore.rowId(shift);
    if (shiftRowId === currentRowId) {
      setIsEditing(false);
    }
    await shiftStore.deleteRow(shiftRowId);
    await shiftStore.save({
      feedback: 'NONE',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-medium text-lg">Define Work Schedule</h2>
        {!isEditing && (
          <Button onClick={() => prepareNewShift()} variant="default">
            <Plus className="mr-2 h-4 w-4" />
            Add Shift
          </Button>
        )}
      </div>

      {/* Shift editing form */}
      {isEditing && row && <EditShift days={days} onClose={() => setIsEditing(false)} />}

      {workDuration === 'Permanent' || workDuration === 'Long-term' ? (
        <LongTermSchedule
          days={days as string[]}
          editShift={editShift}
          deleteShift={deleteShift}
          prepareNewShift={prepareNewShift}
          setCopyFromShift={setCopyFromShift}
          isEditing={isEditing}
        />
      ) : (
        <ShortTermSchedule
          days={days as ShiftDate[]}
          editShift={editShift}
          deleteShift={deleteShift}
          prepareNewShift={prepareNewShift}
          setCopyFromShift={setCopyFromShift}
          isEditing={isEditing}
        />
      )}

      {shifts.length > 0 && (
        <Alert variant="info">
          <Info className="h-4 w-4" />
          <AlertDescription>
            You have defined {shifts.length} shift
            {shifts.length !== 1 ? 's' : ''} in your schedule.
          </AlertDescription>
        </Alert>
      )}

      {copyFromShift && <CopyDialog days={days} copyFromShift={copyFromShift} setCopyFromShift={setCopyFromShift} />}
    </div>
  );
}
