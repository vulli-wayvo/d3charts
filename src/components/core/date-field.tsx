'use client';

import * as React from 'react';
import { format, parseISO } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { isValid, parse } from 'date-fns';
import { useEffect, useState, type RefObject } from 'react';

export function DatePicker({
  value,
  onChange,
  placeholder = 'Pick a date',
  className,
}: {
  value?: Date;
  onChange: (date?: Date) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={'outline'}
          className={cn('w-[240px] justify-start text-left font-normal', !value && 'text-muted-foreground', className)}
        >
          <CalendarIcon />
          {value ? format(value, 'PPP') : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={value} onSelect={onChange} initialFocus required />
      </PopoverContent>
    </Popover>
  );
}

export function DateInput({
  className,
  value,
  onChange,
  ref,
  style,
  dataTestId,
  disabled,
  placeholder,
  id,
  onFocus,
  onBlur,
  min,
  max,
  autoFocus,
}: {
  className?: string;
  value: string;
  onChange?: (value: string) => void;
  ref?: RefObject<HTMLInputElement | null>;
  style?: React.CSSProperties;
  dataTestId?: string;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  min?: string;
  max?: string;
  autoFocus?: boolean;
}) {
  const [localValue, setLocalValue] = useState(() => (value ? format(parseISO(value), 'yyyy-MM-dd') : ''));

  useEffect(() => {
    setLocalValue(value ? format(parseISO(value), 'yyyy-MM-dd') : '');
  }, [value]);

  return (
    <Input
      autoFocus={autoFocus}
      onFocus={onFocus}
      onBlur={onBlur}
      id={id}
      placeholder={placeholder}
      data-testid={dataTestId}
      ref={ref}
      className={cn(className)}
      type="date"
      style={style}
      onChange={
        onChange
          ? (e) => {
              const val = e.currentTarget.value;
              if (val) {
                const date = parse(val, 'yyyy-MM-dd', new Date());
                if (isValid(date)) {
                  date.setHours(12, 0, 0, 0);
                  onChange(date.toISOString());
                }
              }
              setLocalValue(val);
            }
          : undefined
      }
      value={localValue}
      disabled={disabled}
      min={min}
      max={max}
    />
  );
}

export function TimeInput({
  className,
  value,
  onChange,
  ref,
  style,
  dataTestId,
  disabled,
  placeholder,
  id,
  onFocus,
  onBlur,
  step,
}: {
  className?: string;
  value: string;
  onChange?: (value: string) => void;
  ref?: RefObject<HTMLInputElement | null>;
  style?: React.CSSProperties;
  dataTestId?: string;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  step?: number;
}) {
  const [localValue, setLocalValue] = useState(() => value ?? '');

  useEffect(() => {
    setLocalValue(value ?? '');
  }, [value]);

  return (
    <Input
      onFocus={onFocus}
      onBlur={onBlur}
      id={id}
      placeholder={placeholder}
      data-testid={dataTestId}
      ref={ref}
      className={cn(className)}
      type="time"
      style={style}
      onChange={
        onChange
          ? (e) => {
              let val = e.currentTarget.value;
              if (val.length === 5) {
                val = `${val}:00`;
              }
              onChange(val);
              setLocalValue(val);
            }
          : undefined
      }
      defaultValue={localValue}
      disabled={disabled}
      step={step}
    />
  );
}
