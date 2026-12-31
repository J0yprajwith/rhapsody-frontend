import { useState, type ReactNode } from "react";
import Sheet from "./Sheet";

type Props = {
  children: ReactNode;
  className?: string;
  label?: string;
  title: string;
  body: string;
  confirm: string;
  busy?: boolean;
  onConfirm: () => Promise<unknown>;
};

/** For anything that cannot be undone: asks first, in plain words. */
const ConfirmButton = ({
  children,
  className = "button button-danger",
  label,
  title,
  body,
  confirm,
  busy = false,
  onConfirm,
}: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={label}
        disabled={busy}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      <Sheet
        kind="box"
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        footer={
          <>
            <button type="button" className="button" onClick={() => setOpen(false)}>
              Keep it
            </button>
            <button
              type="button"
              className="button button-danger"
              disabled={busy}
              onClick={async () => {
                await onConfirm();
                setOpen(false);
              }}
            >
              {confirm}
            </button>
          </>
        }
      >
        <p>{body}</p>
      </Sheet>
    </>
  );
};

export default ConfirmButton;
