// src/app/work-requests/create/schedule-step.tsx
import { useRows } from '@/components/core/hooks/useStoreHooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import type { Row } from '@/lib/core/common/ds/types/filter';
import { Calendar, Clock, Plus } from 'lucide-react';
import { Fragment, useMemo, type Dispatch, type SetStateAction } from 'react';
import { useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { cn } from '@/lib/utils';
import { ArcherContainer, ArcherElement } from 'react-archer';
import { isValid, parseISO } from 'date-fns';
import type { ShiftDate } from './edit-shift';
import { isRollOverShift } from './long-term-schedule';
import { Shift } from './shift';

function getWeeksByDayOfWeek(days: ShiftDate[]): Array<Array<ShiftDate | null>> {
  const start = parseISO(days[0].date);
  const end = parseISO(days[days.length - 1].date);
  if (!isValid(start) || !isValid(end)) {
    throw new Error('Invalid date');
  }
  if (end < start) {
    throw new Error('End date must be on or after start date');
  }

  // Find the first cell: go back to the weekStartsOn before (or equal to) start
  const first = new Date(start);
  const dayDiff = first.getDay() % 7;
  first.setDate(first.getDate() - dayDiff);

  const weeks: Array<Array<ShiftDate | null>> = [];
  const cursor = new Date(first);
  let indexCounter = 0;

  // Build weeks until we've covered end
  while (cursor <= end) {
    const week: Array<ShiftDate | null> = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(cursor); // clone
      if (day >= start && day <= end) {
        week.push(days[indexCounter]);
        indexCounter++;
      } else {
        week.push(null);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  return weeks;
}

export function ShortTermSchedule({
  days,
  editShift,
  deleteShift,
  prepareNewShift,
  isEditing,
  setCopyFromShift,
  readOnly,
}: {
  days: ShiftDate[];
  editShift: (shift: Readonly<Row<COPWorkRequestShifts>>) => void;
  deleteShift: (shift: Readonly<Row<COPWorkRequestShifts>>) => void;
  prepareNewShift: (day?: ShiftDate) => void;
  setCopyFromShift: Dispatch<SetStateAction<Row<COPWorkRequestShifts> | null>>;
  isEditing: boolean;
  readOnly?: boolean;
}) {
  const shiftStore = useCOPWorkRequestShiftsStore();
  const shifts = useRows(shiftStore);
  const weeks = useMemo(() => getWeeksByDayOfWeek(days), [days]);

  const shiftsByDay = days.map((day) =>
    shifts
      .filter((shift) => shift.dayOfWeek === day.dayName && shift.shiftDate?.substring(0, 10) === day.date)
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
          <CardDescription className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>
              {parseISO(days[0].date).toLocaleDateString()} -{' '}
              {parseISO(days[days.length - 1].date).toLocaleDateString()}
            </span>
          </CardDescription>
        </CardHeader>
      )}

      <CardContent>
        {weeks.map((week) => (
          <Fragment key={week.find((day) => day)?.date}>
            <div className="grid grid-cols-7 border-b">
              {week.map((day, dayIndex) => (
                <div
                  key={day?.date ?? dayIndex}
                  className={cn('flex flex-col items-center justify-center', !day && 'bg-muted')}
                >
                  {day?.dayName}
                  {day && (
                    <div
                      className={cn(
                        'flex items-center justify-center border-r p-2 text-center font-medium text-sm last:border-r-0',
                      )}
                    >
                      {parseISO(day.date).toLocaleDateString()}
                      {!isEditing && !readOnly && (
                        <Button onClick={() => prepareNewShift(day)} variant="ghost" size="icon" className="h-6 w-6">
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <ArcherContainer lineStyle="straight" endMarker={false} startMarker={false}>
              <div
                className={cn('grid grid-cols-7', {
                  'min-h-[410px]': !readOnly,
                })}
              >
                {week.map((day, dayIndex) => (
                  <div
                    key={day?.date ?? dayIndex}
                    className={cn(
                      'relative flex flex-col gap-2 border-r p-2 last:border-r-0',
                      !day && 'bg-muted',
                      !readOnly && 'min-h-[410px]',
                      readOnly && 'mb-8',
                    )}
                  >
                    {day && isOvernightRollOver(days.indexOf(day)) && (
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
                    {day &&
                      shiftsByDay[days.indexOf(day)].map((shift, shiftIndex) => (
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
          </Fragment>
        ))}
      </CardContent>
    </Card>
  );
}
