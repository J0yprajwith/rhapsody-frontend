import { useId, type ComponentProps, type ReactNode } from "react";

type Common = { label: string; hint?: ReactNode; optional?: boolean };

const Wrapper = ({
  id,
  label,
  hint,
  optional,
  children,
}: Common & { id: string; children: ReactNode }) => (
  <div className="field">
    <label htmlFor={id}>
      {label}
      {optional && <span className="muted"> (optional)</span>}
    </label>
    {children}
    {hint && <p id={`${id}-hint`}>{hint}</p>}
  </div>
);

export const Field = ({ label, hint, optional, ...input }: Common & ComponentProps<"input">) => {
  const id = useId();
  return (
    <Wrapper {...{ id, label, hint, optional }}>
      <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
    </Wrapper>
  );
};

export const SelectField = ({
  label,
  hint,
  optional,
  ...select
}: Common & ComponentProps<"select">) => {
  const id = useId();
  return (
    <Wrapper {...{ id, label, hint, optional }}>
      <select id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...select} />
    </Wrapper>
  );
};

export const TextField = ({
  label,
  hint,
  optional,
  ...area
}: Common & ComponentProps<"textarea">) => {
  const id = useId();
  return (
    <Wrapper {...{ id, label, hint, optional }}>
      <textarea id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...area} />
    </Wrapper>
  );
};
