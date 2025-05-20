import type { Row } from '@/lib/core/common/ds/types/filter';
import type { Store } from '@/lib/core/common/types/Store';

export type DefaultFunction = (props: {
  records: Record<string, unknown>[];
  fileName: string;
  fileType: string;
  fileSize: number;
}) => Promise<{ status: 'SUCCESS' | 'ERROR'; result: Record<string, unknown>[] }>;

export type CallbackFunction = <T extends object>(props: {
  records: Row<T>[];
  fileName: string;
  fileType: string;
  fileSize: number;
}) => Promise<{ status: 'SUCCESS' | 'ERROR'; result: Row<T>[] }>;

export interface ExcelUploadProps<T extends object> {
  className?: string;
  store: Store<T>;
  maxRows: number;
  callbackFunction?: CallbackFunction;
  defaultFunction?: DefaultFunction;
  onComplete?: () => void;
  dateFormat: string;
  dateTimeFormat: string;
  ref?: React.RefObject<HTMLDivElement>;
}
