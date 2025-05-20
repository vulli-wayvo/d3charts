/* Copyright (c) 2023-present Wayvo Corp. */

import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { WaveDots } from '../common/WaveDots/WaveDots';
import { useSmartSearchDispatcher } from './context';

export function SearchButton(props: { isBusy?: boolean }) {
  const dispatch = useSmartSearchDispatcher();

  return (
    <Button
      className="flex-grow-0"
      onClick={(e) => {
        e.stopPropagation();
        dispatch({ type: 'doSearch', reason: 'search-click' });
      }}
      data-tip="Search"
      variant="ghost"
      size="icon"
      aria-label="Search"
      data-testid="search-button"
    >
      {props.isBusy ? <WaveDots active /> : <Search />}
    </Button>
  );
}
