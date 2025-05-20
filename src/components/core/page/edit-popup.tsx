/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getErrorMessage } from '@/lib/core/common/error';
import type { Store } from '@/lib/core/common/types/Store';
import { memo, useState } from 'react';
import { showError } from '../common/Notification';

type EditPopupProps<T extends object> = {
  title: string;
  store: Store<T>;
  onClose: () => void;
  children: React.ReactNode;
  keepOpen?: boolean;
  modal?: boolean;
  handleSave?: () => Promise<void>;
};

function EditPopupComponent<T extends object>({
  title,
  store,
  onClose,
  children,
  keepOpen,
  modal,
  handleSave,
}: EditPopupProps<T>) {
  const [isSaving, setIsSaving] = useState(false);
  return (
    <Dialog
      modal
      open
      onOpenChange={(open) => {
        if (!open) {
          const id = store.currentRowId();
          if (id) {
            store.resetRow(id);
          }
          onClose();
        }
      }}
    >
      <DialogContent
        className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0"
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
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{`Fill in the form and click save when you're done.`}</DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-auto px-6">{children}</div>
        <DialogFooter className="shrink-0 p-6">
          <Button
            type="submit"
            disabled={isSaving}
            onClick={
              handleSave
                ? handleSave
                : async () => {
                    setIsSaving(true);
                    try {
                      const result = await store?.save();
                      if (result && !keepOpen) {
                        onClose();
                      }
                    } catch (error) {
                      showError(`Unexpected error while saving data: ${getErrorMessage(error)}`);
                      console.error(error);
                    } finally {
                      setIsSaving(false);
                    }
                  }
            }
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const EditPopup = memo(EditPopupComponent) as <T extends object>(props: EditPopupProps<T>) => React.ReactNode;
