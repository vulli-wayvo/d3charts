// src/app/work-requests/create/schedule-step.tsx
import { useRows } from '@/components/core/hooks/useStoreHooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import type { Row } from '@/lib/core/common/ds/types/filter';
import { Clock, Plus } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { cn } from '@/lib/utils';
import { ArcherContainer, ArcherElement } from 'react-archer';
import { Shift } from './shift';

export function formatTime12(timeStr: string | undefined) {
  if (!timeStr) return '';
  const [hour24, minute] = timeStr.split(':').map(Number);
  const period = hour24 >= 12 ? 'PM' : 'AM';
  let hour12 = hour24 % 12;
  if (hour12 === 0) hour12 = 12;
  // drop seconds if you don't want them; include as `${second}` if you do
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function isRollOverShift(shift: Readonly<Row<COPWorkRequestShifts>>) {
  const startHour = Number(shift.startTime?.split(':')[0] ?? 0);
  const endHour = Number(shift.endTime?.split(':')[0] ?? 0);
  return startHour > endHour;
}

export function LongTermSchedule({
  days,
  editShift,
  deleteShift,
  prepareNewShift,
  isEditing,
  setCopyFromShift,
  readOnly,
}: {
  days: string[];
  editShift: (shift: Readonly<Row<COPWorkRequestShifts>>) => void;
  deleteShift: (shift: Readonly<Row<COPWorkRequestShifts>>) => void;
  prepareNewShift: (day?: string) => void;
  setCopyFromShift: Dispatch<SetStateAction<Row<COPWorkRequestShifts> | null>>;
  isEditing: boolean;
  readOnly?: boolean;
}) {
  const shiftStore = useCOPWorkRequestShiftsStore();
  const shifts = useRows(shiftStore);

  const shiftsByDay = days.map((day) =>
    shifts
      .filter((shift) => shift.dayOfWeek === day)
      .sort((a, b) => {
        if (a.startTime && b.startTime) {
          return a.startTime.localeCompare(b.startTime);
        }
        return 0;
      }),
  );

  const isOvernightRollOver = (dayIndex: number) => {
    const previousDayIndex = dayIndex === 0 ? days.length - 1 : dayIndex - 1;
    const previousDayShifts = shiftsByDay[previousDayIndex] ?? [];
    const lastShiftOfPreviousDay = previousDayShifts.at(-1);
    if (!lastShiftOfPreviousDay) return false;
    return isRollOverShift(lastShiftOfPreviousDay);
  };

  return (
    <Card>
      {!readOnly && (
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" /> Schedule
          </CardTitle>
        </CardHeader>
      )}

      <CardContent>
        <div className="grid grid-cols-7 border-b">
          {(days as string[]).map((day) => (
            <div
              key={day}
              className="flex items-center justify-center border-r p-2 text-center font-medium text-sm last:border-r-0"
            >
              {day}
              {!isEditing && !readOnly && (
                <Button onClick={() => prepareNewShift(day)} variant="ghost" size="icon" className="h-6 w-6">
                  <Plus className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>

        {/* Shifts display */}
        <ArcherContainer lineStyle="straight" endMarker={false} startMarker={false}>
          <div
            className={cn('grid grid-cols-7', {
              'min-h-[410px]': !readOnly,
              'mb-8': readOnly,
            })}
          >
            {days.map((day, dayIndex) => (
              <div
                key={day}
                className={cn('relative flex flex-col gap-2 border-r p-2 last:border-r-0', {
                  'min-h-[200px]': !readOnly,
                  'mb-8': readOnly,
                })}
              >
                {isOvernightRollOver(dayIndex) && (
                  <ArcherElement id={`rollover-${dayIndex}`}>
                    <span
                      className={cn('rounded border bg-accent p-2 text-xs', {
                        'bg-purple-200 dark:bg-purple-900': dayIndex % 2 !== 0,
                        'bg-blue-200 dark:bg-blue-900': dayIndex % 2 === 0,
                      })}
                    >
                      Overnight Roll Over
                    </span>
                  </ArcherElement>
                )}
                {shiftsByDay[dayIndex].map((shift, shiftIndex) => (
                  <Shift
                    key={shiftStore.rowId(shift)}
                    shift={shift}
                    dayIndex={dayIndex}
                    lastDay={dayIndex === days.length - 1}
                    lastShiftOfDay={shiftsByDay[dayIndex] && shiftIndex === shiftsByDay[dayIndex].length - 1}
                    editShift={editShift}
                    deleteShift={deleteShift}
                    setCopyFromShift={setCopyFromShift}
                    isEditing={isEditing}
                    readOnly={readOnly}
                  />
                ))}
              </div>
            ))}
          </div>
        </ArcherContainer>
      </CardContent>
    </Card>
  );
}
