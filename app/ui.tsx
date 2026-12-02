import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
const button = cva("button", {
  variants: { kind: { primary: "primary", quiet: "quiet" } },
  defaultVariants: { kind: "primary" },
});
export function Button({
  asChild = false,
  kind,
  ...props
}: ComponentProps<"button"> & {
  asChild?: boolean;
  kind?: "quiet" | "primary";
}) {
  const Tag = asChild ? Slot : "button";
  return <Tag {...props} className={button({ kind })} />;
}
export function Input(props: ComponentProps<"input">) {
  return <input {...props} />;
}
export function Card({ children, ...props }: ComponentProps<"article">) {
  return <article {...props}>{children}</article>;
}
export function Chip({ children }: { children: ReactNode }) {
  return <span className="chip">{children}</span>;
}
export function Bubble({ children }: { children: ReactNode }) {
  return <p className="bubble">{children}</p>;
}
export function Toast({ text }: { text: string }) {
  return (
    <div role="status" className={text ? "toast" : ""}>
      {text}
    </div>
  );
}
export function Sheet({
  open,
  close,
  children,
}: {
  open: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    else if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onCancel={close} aria-labelledby="sheet-title">
      <header>
        <h2 id="sheet-title">Table note</h2>
        <button aria-label="Close note" onClick={close}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}
