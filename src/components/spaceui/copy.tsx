import * as React from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  content: string;
  copied?: boolean;
  onCopiedChange?: (copied: boolean, content?: string) => void;
  delay?: number;
  /** Accepted for caller compatibility; styling uses hairline `.flat` chrome. */
  variant?: string;
  /** Accepted for caller compatibility. */
  size?: string;
}

export function CopyButton({
  className,
  content,
  copied: controlledCopied,
  onCopiedChange,
  onClick,
  delay = 2500,
  variant: _variant,
  size: _size,
  type = "button",
  ...props
}: CopyButtonProps) {
  const [internalCopied, setInternalCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);
  const isCopied = controlledCopied ?? internalCopied;

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = React.useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (controlledCopied || !content) return;
      try {
        await navigator.clipboard.writeText(content);
        setInternalCopied(true);
        onCopiedChange?.(true, content);
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
          setInternalCopied(false);
          onCopiedChange?.(false, content);
        }, delay);
      } catch {
        /* clipboard permission denied — leave state unchanged */
      }
    },
    [onClick, controlledCopied, content, delay, onCopiedChange],
  );

  return (
    <button
      type={type}
      data-slot="copy-button"
      onClick={handleCopy}
      className={cn(
        "flat inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-foreground transition-colors hover:border-chroma/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chroma",
        className,
      )}
      {...props}
    >
      {isCopied ? (
        <CheckIcon className="size-3.5 text-chroma" aria-hidden="true" />
      ) : (
        <CopyIcon className="size-3.5 o-2" aria-hidden="true" />
      )}
    </button>
  );
}
