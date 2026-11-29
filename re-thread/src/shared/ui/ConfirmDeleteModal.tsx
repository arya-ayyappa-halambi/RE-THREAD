import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Trash2 } from 'lucide-react';

export interface ConfirmDeleteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  itemTitle?: string;
  description?: string;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  'data-testid'?: string;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  open,
  onOpenChange,
  title = 'Delete Garment Listing',
  itemTitle,
  description,
  loading = false,
  onConfirm,
  'data-testid': testId = 'confirm-delete-modal',
}) => {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      data-testid={testId}
      className="max-w-md"
    >
      <div className="space-y-4 pt-1">
        <div className="p-3 bg-red-50 border border-red-200 text-danger text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold block uppercase tracking-wide text-[11px] text-danger">
              Permanent Deletion Warning
            </span>
            <p className="text-muted leading-relaxed">
              {description || (
                <>
                  Are you sure you want to permanently remove{' '}
                  {itemTitle ? <strong className="text-ink">"{itemTitle}"</strong> : 'this listing'}{' '}
                  from RE-Thread? This item will be removed immediately from the active catalog and Cloud Firestore. This action cannot be undone.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-line">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            data-testid="confirm-delete-cancel-btn"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={loading}
            onClick={onConfirm}
            data-testid="confirm-delete-submit-btn"
            className="bg-danger hover:bg-danger/90 text-paper border-danger"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
            Delete Listing
          </Button>
        </div>
      </div>
    </Modal>
  );
};
