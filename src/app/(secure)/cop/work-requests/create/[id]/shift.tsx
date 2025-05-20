import { Button } from '@/components/ui/button';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import type { Row } from '@/lib/core/common/ds/types/filter';
import { Copy, Edit, Trash } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ArcherElement } from 'react-archer';
import { formatTime12, isRollOverShift } from './long-term-schedule';

export function Shift({
  editShift,
  deleteShift,
  isEditing,
  setCopyFromShift,
  readOnly,
  shift,
  dayIndex,
  lastShiftOfDay,
  lastDay,
}: {
  editShift: (shift: Readonly<Row<COPWorkRequestShifts>>) => void;
  deleteShift: (shift: Readonly<Row<COPWorkRequestShifts>>) => void;
  setCopyFromShift: Dispatch<SetStateAction<Row<COPWorkRequestShifts> | null>>;
  isEditing: boolean;
  readOnly?: boolean;
  shift: Readonly<Row<COPWorkRequestShifts>>;
  dayIndex: number;
  lastShiftOfDay: boolean;
  lastDay: boolean;
}) {
  const shiftStore = useCOPWorkRequestShiftsStore();

  const Comp = (
    <div
      className={cn('group rounded border bg-accent p-2 text-xs', {
        'bg-purple-200 dark:bg-purple-900': dayIndex % 2 === 0,
        'bg-blue-200 dark:bg-blue-900': dayIndex % 2 !== 0,
      })}
    >
      <div className="flex flex-col gap-2">
        {(shift.guardsRequired ?? 0) > 0 ? (
          <span className="font-semibold">
            {formatTime12(shift.startTime)} - {formatTime12(shift.endTime)}
          </span>
        ) : (
          <span className="font-semibold">No Service</span>
        )}
        {(shift.guardsRequired ?? 0) > 0 && (
          <>
            <Badge variant="outline">
              {shift.guardsRequired} {shift.guardsRequired === 1 ? 'guard' : 'guards'}
            </Badge>
            {shift.isHolidayShift && <Badge variant="outline">Holiday</Badge>}
          </>
        )}
        {!readOnly && !isEditing && (
          <div className="hidden gap-1 group-hover:flex">
            <Button
              onClick={() => editShift(shift)}
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              data-tip="Edit Shift"
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              onClick={() => setCopyFromShift(shift)}
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              data-tip="Copy from"
            >
              <Copy className="h-3 w-3" />
            </Button>
            <Button
              onClick={() => deleteShift(shift)}
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-red-500"
              data-tip="Delete Shift"
            >
              <Trash className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
  if (lastShiftOfDay && !lastDay && isRollOverShift(shift)) {
    return (
      <ArcherElement
        id={`shift-${shiftStore.rowId(shift)}`}
        relations={[
          {
            targetId: `rollover-${dayIndex + 1}`,
            sourceAnchor: 'right',
            targetAnchor: 'left',
            style: {
              strokeWidth: 8,
              strokeColor: dayIndex % 2 === 0 ? 'var(--color-purple-200)' : 'var(--color-blue-200)',
            },
          },
        ]}
      >
        {Comp}
      </ArcherElement>
    );
  }
  return Comp;
}
