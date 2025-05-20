/* Copyright (c) 2023-present Wayvo Corp */

'use client';

import { useSnapshot } from 'valtio';
import { useEffect, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import CopyToClipboard from '@/components/core/common/CopyToClipboard';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { userConfirmationState as state } from '@/components/core/common/UserConfirmationState';

export default function UserConfirmation() {
  const { props } = useSnapshot(state);
  const [confirmationText, setConfirmationText] = useState('');

  const onOpenChange = (open: boolean) => {
    state.props.open = open;
  };

  const handleOk = (event: React.MouseEvent<HTMLButtonElement>) => {
    state.props.open = false;
    state.props.onOk(event);
  };

  useEffect(() => {
    if (!props.open) {
      setConfirmationText('');
    }
  }, [props.open]);

  if (!props.open) {
    return null;
  }

  return (
    <AlertDialog open onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{props.title}</AlertDialogTitle>
          <AlertDialogDescription>{props.content}</AlertDialogDescription>
          {props.confirmationText && (
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="email">
                {`Type "${props.confirmationText}" to confirm`}
                {confirmationText && <CopyToClipboard text={confirmationText} />}
              </Label>
              <Input
                placeholder={`Type "${props.confirmationText}" to confirm`}
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                data-testid="confirmation-text"
                autoFocus
              />
            </div>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="confirm-cancel">{props.cancelButtonLabel || 'Cancel'}</AlertDialogCancel>
          <AlertDialogAction
            data-testid="confirm-ok"
            disabled={props.confirmationText ? props.confirmationText !== confirmationText : false}
            onClick={handleOk}
          >
            {props.confirmButtonLabel || 'Ok'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
