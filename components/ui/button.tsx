import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type ButtonVariant = "primary" | "secondary" | "quiet";

const variantClasses: Record<ButtonVariant, string> = {
  // Key action (e.g. RSVP): porcelain on wine is 8.88:1.
  primary: "bg-wine text-porcelain hover:bg-ink",
  secondary: "border border-ink text-ink hover:bg-ink hover:text-porcelain",
  quiet: "text-wine underline decoration-stone underline-offset-4 hover:decoration-wine",
};

const baseClasses =
  "inline-flex min-h-11 items-center justify-center gap-2 px-6 py-2.5 text-base font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50";

type CommonProps = {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

type ButtonProps = CommonProps &
  (
    | ({ href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">)
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
  );

/**
 * Button primitive. Renders a link when `href` is given, a real
 * <button> otherwise. Minimum height 44px for touch targets.
 */
export function Button(props: ButtonProps) {
  const { variant = "primary", className = "", children } = props;
  const classes = `${baseClasses} ${variantClasses[variant]} ${
    variant === "quiet" ? "px-1" : "rounded-field"
  } ${className}`;

  if (props.href !== undefined) {
    const { href, variant: _variant, className: _className, children: _children, ...rest } =
      props;
    void _variant;
    void _className;
    void _children;
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const {
    href: _href,
    variant: _variant,
    className: _className,
    children: _children,
    type = "button",
    ...rest
  } = props;
  void _href;
  void _variant;
  void _className;
  void _children;
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}