import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { SearchInput } from './SearchInput';
import { Loader2 } from 'lucide-react';
import type { SavedSearch } from '@/lib/common/ds/types/core/SavedSearch';

type Props<T extends object> = {
  onClose: () => void;
  onCreate: (view: SavedSearch<T>) => Promise<void>;
  onUpdate: (view: SavedSearch<T>) => Promise<void>;
  view: SavedSearch<T>;
  forSmartSearch?: boolean;
};

export default function SavedSearchPopup<T extends object>(props: Props<T>) {
  const { onClose, onCreate, onUpdate, view, forSmartSearch } = props;
  const [draftView, setDraftView] = useState<SavedSearch<T>>(view);
  const [isLoading, setIsLoading] = useState(false);
  const [includeSearchFilters, setIncludeSearchFilters] = useState(!!draftView.payload?.filters?.length);
  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="max-w-screen-lg">
        <DialogHeader>
          <DialogTitle>{view.id ? 'Update View' : 'Create New View'}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              data-testid="saved-search-name-input"
              value={draftView.name ?? ''}
              className="col-span-3"
              onChange={(e) => setDraftView({ ...draftView, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Input
              id="description"
              data-testid="saved-search-description"
              value={draftView.description ?? ''}
              className="col-span-3"
              onChange={(e) => setDraftView({ ...draftView, description: e.target.value })}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={draftView.isDefault}
              id="default"
              data-testid="saved-search-default"
              onCheckedChange={(checked) => setDraftView({ ...draftView, isDefault: checked })}
            />
            <Label htmlFor="default">Make Default</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={draftView.isPublic}
              id="public"
              data-testid="saved-search-public"
              onCheckedChange={(checked) => setDraftView({ ...draftView, isPublic: checked })}
            />
            <Label htmlFor="public">Make Public</Label>
          </div>
          {forSmartSearch && (
            <>
              <div className="flex items-center space-x-2">
                <Switch
                  disabled={!draftView.payload?.filters?.length}
                  checked={includeSearchFilters}
                  id="search-filters"
                  data-testid="saved-search-include-search-filters"
                  onCheckedChange={setIncludeSearchFilters}
                />
                <Label htmlFor="search-filters">Include Search Filters</Label>
              </div>
              <div className="font-semibold text-lg">Search</div>
              {includeSearchFilters ? (
                <SearchInput readOnly />
              ) : draftView.payload?.filters?.length ? (
                <span className="text-muted-foreground text-sm">Search filters are not included in this view.</span>
              ) : (
                <span className="text-muted-foreground text-sm">No search filters are available for this view.</span>
              )}
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onClose()}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            data-testid="saved-search-save-button"
            onClick={async () => {
              setIsLoading(true);
              let _draftView = draftView;
              if (!includeSearchFilters) {
                _draftView = { ...draftView, payload: { ...draftView.payload, filters: undefined } };
              }
              try {
                if (view.id) {
                  await onUpdate(_draftView);
                } else {
                  await onCreate(_draftView);
                }
                onClose();
              } finally {
                setIsLoading(false);
              }
            }}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : view.id ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
