import { GhostButton, PrimaryButton } from "./Button";
import { Modal } from "./Modal";

export function ConfirmDialog({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      {message && <p className="text-sm text-ink-2 leading-relaxed">{message}</p>}
      <div className="actions mt-5">
        <GhostButton onClick={onCancel}>Cancel</GhostButton>
        <PrimaryButton
          onClick={onConfirm}
          className={danger ? "!bg-red hover:!bg-red/90" : ""}
        >
          {confirmLabel}
        </PrimaryButton>
      </div>
    </Modal>
  );
}
