/* Copyright (c) 2023-present Wayvo Corp. */

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Plus, X } from 'lucide-react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { DropdownMenu } from '../dropdown-menu';
import useHandleClickOutside from '../hooks/useHandleClickOutside';
import useWhyDidYouUpdate from '../hooks/useWhyDidYouUpdate';
import { isSamePath, type Path } from '../mutX/ImmutableTypes';
import { getIn } from '../mutX/ImmutableUtils';
import Entry from './Entry';
import EntryEditor from './EntryEditor';
import { COMBINER_OPTIONS } from './SmartSearchTypes';
import { isComplete, useSmartSearchDispatcher, useSmartSearchState } from './context';
import type { Combiner, FilterEntry } from '@/lib/core/common/ds/types/filter';

export type Props<T extends object> = {
  path: Path;
  readOnly?: boolean;
  stickyFilters?: (keyof T)[];
};

const LABEL = { anyof: 'Any of', allof: 'All of', noneof: 'None of' };

function NestedEntry<T extends object>(props: Props<T>) {
  const dispatch = useSmartSearchDispatcher<T>();
  const state = useSmartSearchState<T>();
  const [open, setOpen] = useState(false);
  useWhyDidYouUpdate('NestedEntry', props);

  const outerRef = useRef<HTMLDivElement>(null);

  function isEditingIncomplete() {
    if (!state.editPath.length) return false;
    return !isComplete(getIn(state.filters, state.editPath, undefined));
  }

  const showButtons = useCallback(() => {
    if (props.readOnly) return false;
    if (isSamePath(state.editPath, props.path)) return true;
    const parent = [...state.editPath];
    parent.pop();
    return isSamePath(parent, props.path);
  }, [props.readOnly, state.editPath, props.path]);

  useHandleClickOutside({
    ref: outerRef,
    onInteractOutside: () => {
      if (isEditingIncomplete()) {
        return;
      }
      dispatch({ type: 'editPath', path: [] });
    },
    shouldExcludeElement: (e) => {
      return e.dataset.smartSearch != null;
    },
    open: isSamePath(state.editPath, props.path),
  });

  useEffect(() => {
    if (showButtons() && state.editSection === 'combiner') {
      setOpen(true);
    }
  }, [showButtons, state.editSection]);

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        'nested flex items-center gap-2 rounded-md border px-1 py-0.5',
        isSamePath(state.editPath, props.path) ? 'ring-2 ring-ring' : '',
      )}
      onClick={(e) => {
        e.stopPropagation();
      }}
      ref={outerRef}
    >
      {showButtons() ? (
        <DropdownMenu
          open={open}
          onOpenChange={setOpen}
          dataTestId="nested-entry-dropdown-menu"
          options={COMBINER_OPTIONS}
          value={props.path[props.path.length - 1] as Combiner}
          getLabel={(o) => o.label}
          getValue={(o) => o.value}
          onChange={(value) => {
            dispatch({ type: 'setCombiner', path: props.path, combiner: value as Combiner });
          }}
        />
      ) : (
        <span
          role="button"
          tabIndex={0}
          data-testid={`nested-entry-${props.path.join('-')}`}
          className={cn({
            'cursor-not-allowed': isEditingIncomplete(),
            'cursor-pointer': !isEditingIncomplete() && !props.readOnly,
          })}
          onClick={(e) => {
            e.stopPropagation();
            if (props.readOnly || isEditingIncomplete()) return;
            dispatch({ type: 'editPath', path: props.path, editSection: 'combiner' });
          }}
        >
          {LABEL[props.path[props.path.length - 1] as Combiner]}
        </span>
      )}
      {(getIn(state.filters, props.path, []) as FilterEntry<T>[]).map((filter, index) => {
        return isSamePath([...props.path, index], state.editPath) && !props.readOnly ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: index is ok here
          <EntryEditor key={index} path={props.path} index={index} filter={filter} editSection={state.editSection} />
        ) : (
          <Entry
            // biome-ignore lint/suspicious/noArrayIndexKey: index is ok here
            key={index}
            readOnly={props.readOnly}
            path={props.path}
            index={index}
            filter={filter}
            stickyFilters={props.stickyFilters}
          />
        );
      })}
      {showButtons() && (
        <>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              if (isEditingIncomplete()) {
                return;
              }
              dispatch({ type: 'addNestedFilter', path: props.path });
            }}
            className="shrink-0"
            disabled={isEditingIncomplete()}
            variant="ghost"
            size="icon"
            data-tip="Add nested filter"
            data-testid={`add-nested-filter-${props.path.join('-')}`}
          >
            <Plus />
          </Button>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              dispatch({ type: 'removeNestedFilter', path: props.path });
            }}
            variant="ghost"
            size="icon"
            data-tip="Remove nested filter"
            data-testid={`remove-nested-filter-${props.path.join('-')}`}
          >
            <X />
          </Button>
        </>
      )}
    </div>
  );
}

export default memo(NestedEntry) as <T extends object>(props: Props<T>) => React.ReactNode;
