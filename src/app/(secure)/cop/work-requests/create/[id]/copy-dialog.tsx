import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import { toNewRow } from '@/lib/core/client/store';
import type { Row } from '@/lib/core/common/ds/types/filter';
import { parseISO } from 'date-fns';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { useAddCOPWorkRequestsStore, useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import type { ShiftDay } from './edit-shift';

export function CopyDialog({
  days,
  setCopyFromShift,
  copyFromShift,
}: {
  days: ShiftDay[];
  setCopyFromShift: Dispatch<SetStateAction<Row<COPWorkRequestShifts> | null>>;
  copyFromShift: Row<COPWorkRequestShifts>;
}) {
  const shiftStore = useCOPWorkRequestShiftsStore();
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const [daysToCopyTo, setDaysToCopyTo] = useState<ShiftDay[]>([]);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          setCopyFromShift(null);
          setDaysToCopyTo([]);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Copy Shift</DialogTitle>
        </DialogHeader>
        <DialogDescription>Choose the days to copy the shift from {copyFromShift.dayOfWeek}.</DialogDescription>
        <div className="grid grid-cols-2 gap-4">
          {days
            .filter((day) => {
              if (typeof day === 'string') {
                return copyFromShift.dayOfWeek !== day;
              } else {
                return copyFromShift.dayOfWeek !== day.dayName || copyFromShift.shiftDate !== day.date;
              }
            })
            .map((day) => (
              <div
                className="flex items-center space-x-2"
                key={typeof day === 'string' ? day : `${day.dayName}:${day.date}`}
              >
                <Checkbox
                  id={typeof day === 'string' ? day : `${day.dayName}:${day.date}`}
                  checked={daysToCopyTo.includes(day)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setDaysToCopyTo([...daysToCopyTo, day]);
                    } else {
                      setDaysToCopyTo(daysToCopyTo.filter((d) => d !== day));
                    }
                  }}
                />
                <label
                  htmlFor={typeof day === 'string' ? day : `${day.dayName}:${day.date}`}
                  className="font-medium text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {typeof day === 'string' ? day : `${day.dayName} (${parseISO(day.date).toLocaleDateString()})`}
                </label>
              </div>
            ))}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setDaysToCopyTo(
                days.filter((day) => {
                  if (typeof day === 'string') {
                    return copyFromShift.dayOfWeek !== day;
                  } else {
                    return copyFromShift.dayOfWeek !== day.dayName || copyFromShift.shiftDate !== day.date;
                  }
                }),
              );
            }}
          >
            Check All
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setDaysToCopyTo([]);
            }}
          >
            Clear All
          </Button>
          <Button
            disabled={daysToCopyTo.length === 0}
            onClick={async () => {
              const { shiftId, createdBy, creationDate, lastUpdateDate, lastUpdatedBy, ...rest } =
                toNewRow(copyFromShift);
              const newShifts = daysToCopyTo.map((day) => {
                const dayOfWeek = typeof day === 'string' ? day : day.dayName;
                const shiftDate = typeof day === 'string' ? undefined : day.date;
                return { ...rest, dayOfWeek, shiftDate } as COPWorkRequestShifts;
              });
              await shiftStore.createNewBulk(newShifts);
              await editWorkRequestStore.save({ silent: true, feedback: 'NONE' });
              await shiftStore.save({ silent: true, feedback: 'NONE' });
              setCopyFromShift(null);
              setDaysToCopyTo([]);
            }}
          >
            Copy Shift
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
