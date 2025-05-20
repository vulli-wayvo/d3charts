/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { memo } from 'react';

type PopupProps = {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  modal?: boolean;
  footer?: React.ReactNode;
  description?: string;
  contentClassName?: string;
  headerToolbar?: React.ReactNode;
};

function PopupComponent({
  title,
  onClose,
  children,
  modal,
  footer,
  description,
  contentClassName,
  headerToolbar,
}: PopupProps) {
  return (
    <Dialog
      modal
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent
        className={cn('flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0', contentClassName)}
        onInteractOutside={
          modal
            ? (e) => {
                e.preventDefault();
                e.stopPropagation();
              }
            : undefined
        }
      >
        <DialogHeader className="shrink-0 p-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center gap-2">
              <DialogTitle>{title}</DialogTitle>
              {description && <DialogDescription>{description}</DialogDescription>}
            </div>
            {headerToolbar && <div className="flex items-center gap-2">{headerToolbar}</div>}
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-auto px-6">{children}</div>
        <DialogFooter className="shrink-0 p-6">{footer}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const Popup = memo(PopupComponent) as (props: PopupProps) => React.ReactNode;
