'use client';

import { useState, useEffect, useMemo } from 'react';
import {} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { getSiteLOVData, type Filters, type Option } from '../performance-overview/data';
import { isBefore } from 'date-fns';
import { ComboboxInput, DateInput } from '@/components/core/page/fields';
import { showError } from '@/components/core/common/Notification';
import { isErrorResponse } from '@/lib/core/server/withDB';

interface FilterPopupProps {
  filters: Filters;
  onApply: (filters: Filters) => void;
  onCancel: () => void;
}

export function FilterPopup({ filters, onApply, onCancel }: FilterPopupProps) {
  // Create a temporary state for editing
  const [tempFilters, setTempFilters] = useState<Filters>({
    ...filters,
  });

  useEffect(() => {
    setTempFilters({
      ...filters,
    });
  }, [filters]);

  const clearFilters = () => {
    setTempFilters({
      fromDate: new Date(new Date().setDate(new Date().getDate() - 28)).toISOString(),
      toDate: new Date().toISOString(),
      region: undefined,
      state: undefined,
      site: undefined,
    });
  };

  const handleApply = () => {
    if (tempFilters.fromDate && tempFilters.toDate) {
      if (isBefore(tempFilters.fromDate, tempFilters.toDate)) {
        onApply(tempFilters);
      } else {
        showError('The start date must be before the end date');
      }
    } else {
      showError('You must select a date range');
    }
  };

  const [{ states, regions, sites }, setLOVData] = useState<{
    states: { stateCode: string; region: string }[];
    regions: Option[];
    sites: { state: string; site: string }[];
  }>({
    states: [],
    regions: [],
    sites: [],
  });

  useEffect(() => {
    getSiteLOVData().then((data) => {
      if (isErrorResponse(data)) {
        showError(data.error);
      } else {
        setLOVData(data);
      }
    });
  }, []);
  const { state, region } = tempFilters;
  const stateCodes = useMemo(() => {
    return state
      ? [state]
      : region
        ? states.filter((state) => state.region === region).map((state) => state.stateCode)
        : states.map((state) => state.stateCode);
  }, [states, region, state]);
  const siteOptions = useMemo(() => {
    return sites.filter((site) => stateCodes.includes(site.state));
  }, [sites, stateCodes]);

  return (
    <div className="space-y-4 py-2">
      <div>
        <h3 className="mb-3 font-medium">Date Range</h3>
        <div className="grid grid-cols-2 gap-2">
          <DateInput
            value={tempFilters.fromDate}
            onChange={(value) => {
              if (value) {
                setTempFilters({ ...tempFilters, fromDate: value });
              }
            }}
            label="From"
          />
          <DateInput
            value={tempFilters.toDate}
            onChange={(value) => {
              if (value) {
                setTempFilters({ ...tempFilters, toDate: value });
              }
            }}
            label="To"
          />
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="mb-2 font-medium">Location</h3>

        <ComboboxInput
          value={tempFilters.region ?? ''}
          onSelect={(value) => {
            setTempFilters({
              ...tempFilters,
              region: value,
              state: undefined,
              site: undefined,
            });
          }}
          label="Region"
          labelOnTop
          options={regions}
          getLabel={(option) => option.label}
          getValue={(option) => option.value}
        />

        <ComboboxInput
          value={tempFilters.state ?? ''}
          onSelect={(value, option) => {
            setTempFilters({
              ...tempFilters,
              state: value,
              region: option ? option.region : tempFilters.region,
              site: undefined,
            });
          }}
          label="State"
          labelOnTop
          options={tempFilters.region ? states.filter((state) => state.region === tempFilters.region) : states}
          getLabel={(option) => (tempFilters.region ? option.stateCode : `${option.stateCode} (${option.region})`)}
          getValue={(option) => option.stateCode}
        />

        <ComboboxInput
          value={tempFilters.site ?? ''}
          onSelect={(_value, option) => {
            const region = option
              ? states.find((state) => state.stateCode === option.state)?.region
              : tempFilters.region;
            setTempFilters({
              ...tempFilters,
              site: option?.site,
              state: option ? option.state : tempFilters.state,
              region: region,
            });
          }}
          label="Site"
          labelOnTop
          options={siteOptions}
          getLabel={(option) => (tempFilters.state ? option.site : `${option.site} (${option.state})`)}
          getValue={(option) => `${option.site}-${option.state}`}
        />
      </div>

      <div className="mt-4 flex justify-between border-t pt-4">
        <Button variant="outline" size="sm" onClick={clearFilters}>
          Clear
        </Button>
        <div className="space-x-2">
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleApply}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
