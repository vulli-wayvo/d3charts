import {} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { useAddCOPWorkRequestsStore } from '../../hooks/use-store';
import { useCurrentRow } from '@/components/core/hooks/useStoreHooks';
import { DateInput, SelectInput } from '@/components/core/page/fields';
import { assertExists } from '@/components/core/utils/assert';
import {
  GuardTypeOptions,
  WorkDurationOptions,
  type GuardType,
  type WorkDuration,
} from '@/lib/common/ds/types/cop/COPWorkRequests';
import { useEffect } from 'react';
import { addDays, format, parseISO } from 'date-fns';

export function RequestDetailsStep() {
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const row = useCurrentRow(editWorkRequestStore);
  assertExists(row, 'No row found');
  const workDuration = row.workDuration;
  const workRequestId = row.workRequestId;
  const startDate = row.startDate;
  useEffect(() => {
    if (!workRequestId) {
      editWorkRequestStore.setValue('status', 'draft');
      editWorkRequestStore.save({ silent: true, feedback: 'NONE' });
    }
  }, [editWorkRequestStore, workRequestId]);

  const isEndDateRequired = workDuration !== 'Permanent';

  function getMinStartDate() {
    switch (workDuration) {
      case 'Emergency':
        return format(new Date(), 'yyyy-MM-dd');
      default:
        return format(addDays(new Date(), 3), 'yyyy-MM-dd');
    }
  }

  function getMaxStartDate() {
    switch (workDuration) {
      case 'Emergency':
        return format(addDays(new Date(), 3), 'yyyy-MM-dd');
      default:
        return undefined;
    }
  }

  function getMinEndDate() {
    assertExists(startDate, 'No start date found');
    const start = parseISO(startDate);
    switch (workDuration) {
      case 'Emergency':
      case 'Temporary':
        return format(start, 'yyyy-MM-dd');
      case 'Short-term':
        return format(addDays(start, 7), 'yyyy-MM-dd');
      case 'Long-term':
        return format(addDays(start, 14), 'yyyy-MM-dd');
      case 'Permanent':
        return undefined;
    }
  }

  function getMaxEndDate() {
    assertExists(startDate, 'No start date found');
    const start = parseISO(startDate);
    switch (workDuration) {
      case 'Emergency':
      case 'Temporary':
        return format(addDays(start, 6), 'yyyy-MM-dd');
      case 'Short-term':
        return format(addDays(start, 13), 'yyyy-MM-dd');
      case 'Long-term':
      case 'Permanent':
        return undefined;
    }
  }

  return (
    <form className="grid gap-4 py-4">
      <div className="grid grid-cols-2 items-start gap-4">
        <SelectInput
          label="Work Duration"
          labelOnTop
          required
          helpText="Select the duration of security service required"
          options={WorkDurationOptions}
          value={row.workDuration}
          getValue={(option) => option.value}
          getLabel={(option) => option.label}
          onSelect={(value) => {
            editWorkRequestStore.setValue('workDuration', value as WorkDuration);
            editWorkRequestStore.setValue('startDate', undefined);
            editWorkRequestStore.setValue('endDate', undefined);
          }}
          placeholder="-- Select work duration --"
        />
        <SelectInput
          label="Guard Type"
          labelOnTop
          required
          helpText="Select the type of security guard needed"
          options={GuardTypeOptions}
          value={row.guardTypeId}
          getValue={(option) => option.value}
          getLabel={(option) => option.label}
          onSelect={(value) => editWorkRequestStore.setValue('guardTypeId', value as GuardType)}
          placeholder="-- Select guard type --"
        />
      </div>
      <div className="grid grid-cols-2 items-start gap-4">
        <DateInput
          value={row.startDate ?? ''}
          onChange={(value) => editWorkRequestStore.setValue('startDate', value)}
          label="Start Date"
          labelOnTop
          required
          min={getMinStartDate()}
          max={getMaxStartDate()}
        />
        {isEndDateRequired && (
          <DateInput
            value={row.endDate ?? ''}
            onChange={(value) => editWorkRequestStore.setValue('endDate', value)}
            label="End Date"
            helpText="Last day security services are needed"
            labelOnTop
            required
            disabled={!row.startDate}
            min={row.startDate && getMinEndDate()}
            max={row.startDate && getMaxEndDate()}
          />
        )}
      </div>

      <Alert variant="info">
        <Info className="h-4 w-4" />
        <AlertDescription>
          If you need multiple guard types for this location or period, please create separate Work Requests for each
          guard type.
        </AlertDescription>
      </Alert>
    </form>
  );
}
