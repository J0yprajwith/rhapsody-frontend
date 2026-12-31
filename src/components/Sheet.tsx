import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "drawer" slides in from the left; "box" sits in the middle. */
  kind?: "drawer" | "box";
  children: ReactNode;
  footer?: ReactNode;
};

/** A native dialog, so focus stays inside and Escape closes it for free. */
const Sheet = ({ open, onClose, title, kind = "drawer", children, footer }: Props) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`sheet sheet-${kind}`}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className="sheet-body">
          <header>
            <h2>{title}</h2>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
              <X />
            </button>
          </header>
          <div className="sheet-content">{children}</div>
          {footer && <footer>{footer}</footer>}
        </div>
      )}
    </dialog>
  );
};

export default Sheet;
