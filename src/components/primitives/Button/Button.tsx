import type { ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--action-primary)] text-[var(--text-on-primary)] hover:bg-[var(--action-primary-hover)]',
        secondary:
          'bg-[var(--action-secondary)] text-[var(--text-primary)] hover:bg-[var(--action-secondary-hover)]',
        outline:
          'border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)]',
        ghost:
          'bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
        danger:
          'bg-[var(--action-danger)] text-[var(--text-on-primary)] hover:bg-[var(--action-danger-hover)]',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-4 text-sm',
        lg: 'h-10 px-5 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Ref forwarded to the underlying button element. */
  ref?: React.Ref<HTMLButtonElement>;
}

/**
 * Primary interactive trigger for actions and form submissions in Vitraga.
 */
export function Button({
  className,
  variant,
  size,
  type = 'button',
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
