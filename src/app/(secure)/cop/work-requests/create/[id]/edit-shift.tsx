import { useCurrentRow } from '@/components/core/hooks/useStoreHooks';
import { BooleanInput, MultiComboboxInput, NumberInput, TimeInput, YNInput } from '@/components/core/page/fields';
import { assertExists } from '@/components/core/utils/assert';
import { Button } from '@/components/ui/button';
import {} from '@/components/ui/card';
import {} from '@/components/ui/select';
import { parseISO } from 'date-fns';
import { useState } from 'react';
import { useAddCOPWorkRequestsStore, useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { toNewRow } from '@/lib/core/client/store';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { showError } from '@/components/core/common/Notification';

export type ShiftDate = { dayName: string; date: string };

export type ShiftDay = string | ShiftDate;

export function EditShift({ days, onClose }: { days: ShiftDay[]; onClose: () => void }) {
  const shiftStore = useCOPWorkRequestShiftsStore();
  const row = useCurrentRow(shiftStore);
  assertExists(row, 'Shift not found');
  const [selectedDays, setSelectedDays] = useState<ShiftDay[]>(() => {
    const { dayOfWeek, shiftDate } = row;
    if (!dayOfWeek) {
      return [days[0]];
    }
    return [
      days.find((d) => (typeof d === 'string' ? d === dayOfWeek : d.dayName === dayOfWeek && d.date === shiftDate)) ??
        days[0],
    ];
  });

  // Save current shift
  const saveShift = async () => {
    const editWorkRequestStore = useAddCOPWorkRequestsStore();
    const startTime = row.startTime;
    const endTime = row.endTime;
    if (row.guardsRequired === undefined) {
      showError('Number of guards is required');
      return;
    }
    if (!startTime || !endTime) {
      showError('Start and end times are required');
      return;
    }
    if (row.guardsRequired > 0) {
      const [startHour, startMinute] = startTime.split(':').map(Number);
      const [endHour, endMinute] = endTime.split(':').map(Number);
      const start = startHour * 60 + startMinute;
      const end = endHour * 60 + endMinute;
      if ((end > start && end - start < 6 * 60) || (end < start && 24 * 60 - start + end < 6 * 60)) {
        showError('Shift must be at least 6 hours long');
        return;
      }
    }

    const isFromDB = shiftStore.isRowFromDB(shiftStore.rowId(row));
    if (!isFromDB) {
      for (let i = 0; i < selectedDays.length; i++) {
        const day = selectedDays[i];
        if (i === 0) {
          if (typeof day === 'string') {
            shiftStore.setValue('dayOfWeek', day);
          } else {
            shiftStore.setValue('dayOfWeek', day.dayName);
            shiftStore.setValue('shiftDate', day.date);
          }
        } else {
          await shiftStore.createNew({
            partialRecord: {
              ...toNewRow(row),
              dayOfWeek: typeof day === 'string' ? day : day.dayName,
              shiftDate: typeof day === 'string' ? undefined : day.date,
            },
          });
        }
      }
    }
    if (editWorkRequestStore.isStoreDirty()) {
      await editWorkRequestStore.save({ silent: true, feedback: 'NONE' });
    }
    await shiftStore.save({ silent: true, feedback: 'NONE' });
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          const rowId = shiftStore.currentRowId();
          if (rowId) {
            shiftStore.resetRow(rowId);
          }
          onClose();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{row.shiftId ? 'Edit Shift' : 'Add New Shift'}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-3 items-start gap-4">
          <MultiComboboxInput
            disabled={shiftStore.isRowFromDB(shiftStore.rowId(row))}
            className="col-span-2"
            value={selectedDays.map((day) => (typeof day === 'string' ? day : `${day.dayName}:${day.date}`))}
            label="Days"
            labelOnTop
            onSelect={(value) =>
              setSelectedDays(
                value.map((v) => {
                  const kv = v.split(':');
                  const day = days.find((d) =>
                    typeof d === 'string' ? d === kv[0] : d.dayName === kv[0] && d.date === kv[1],
                  );
                  assertExists(day, `Day not found: ${v} ${JSON.stringify(days)}`);
                  return day;
                }),
              )
            }
            getLabel={(day) =>
              typeof day === 'string' ? day : `${day.dayName} (${parseISO(day.date).toLocaleDateString()})`
            }
            getValue={(day) => (typeof day === 'string' ? day : `${day.dayName}:${day.date}`)}
            options={days}
            disableSortByLabel
            helpText="Select one or more days to add the shift to."
            required
          />

          <NumberInput
            value={row.guardsRequired ?? undefined}
            onChange={(value) => shiftStore.setValue('guardsRequired', value)}
            label="Number of Guards"
            labelOnTop
            required
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <TimeInput
            value={row.startTime ?? ''}
            onChange={(value) => shiftStore.setValue('startTime', value)}
            label="Start Time"
            labelOnTop
            step={60 * 15}
            required
          />
          <TimeInput
            value={row.endTime ?? ''}
            onChange={(value) => shiftStore.setValue('endTime', value)}
            label="End Time"
            labelOnTop
            required
            step={60 * 15}
          />
          <BooleanInput
            value={row.isHolidayShift ?? false}
            onChange={(value) => shiftStore.setValue('isHolidayShift', value)}
            label="Holiday Pay"
            labelOnTop
          />
        </div>

        <DialogFooter className="flex justify-end gap-2 p-2">
          <YNInput
            value={row.guardsRequired === 0 ? 'Y' : 'N'}
            onChange={async (value) => {
              if (value === 'Y') {
                shiftStore.setValue('guardsRequired', 0);
                shiftStore.setValue('startTime', '00:00:00');
                shiftStore.setValue('endTime', '00:00:00');
                await saveShift();
              } else {
                shiftStore.setValue('guardsRequired', undefined);
                shiftStore.setValue('startTime', undefined);
                shiftStore.setValue('endTime', undefined);
              }
            }}
            boxLabel="No Shift Required"
          />
          <Button
            variant="outline"
            onClick={() => {
              const rowId = shiftStore.currentRowId();
              if (rowId) {
                shiftStore.resetRow(rowId);
              }
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button onClick={saveShift}>Save Shift</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
