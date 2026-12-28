import { Button, Modal } from '@heroui/react';

export function ConfirmDialog({
  open,
  title,
  description,
  cancelLabel = '取消',
  confirmLabel = '确认',
  tone = 'danger',
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[430px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>{title}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <p className="text-sm leading-7 text-ink-soft">{description}</p>
          </Modal.Body>
          <Modal.Footer>
            <Button onPress={onClose} variant="secondary">
              {cancelLabel}
            </Button>
            <Button
              onPress={() => {
                onConfirm();
                onClose();
              }}
              variant={tone === 'danger' ? 'danger' : 'primary'}
            >
              {confirmLabel}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
