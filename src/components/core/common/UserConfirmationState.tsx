/* Copyright (c) 2023-present Wayvo Corp */

import { emptyFunction } from '@/lib/core/common/isEmpty';
import { proxy } from 'valtio';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  content: string;
  cancelButtonLabel?: string;
  confirmButtonLabel?: string;
  confirmationText?: string;
  onOk: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onClose: () => void;
}

const defaultValue: ConfirmDialogProps = {
  open: false,
  title: '',
  content: '',
  onOk: emptyFunction,
  onClose: emptyFunction,
};

export const userConfirmationState = proxy<{
  props: ConfirmDialogProps;
}>({ props: defaultValue });

export async function confirmWithUser(args: Omit<ConfirmDialogProps, 'open' | 'onOk' | 'onClose'>) {
  return new Promise<boolean>((resolve) => {
    userConfirmationState.props = {
      ...args,
      open: true,
      onOk: () => resolve(true),
      onClose: () => resolve(false),
    };
  });
}
