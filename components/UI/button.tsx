import * as React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger' | 'ghost' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant. Defaults to 'primary'. */
  variant?: ButtonVariant;
  /** Size variant. Defaults to 'md'. */
  size?: ButtonSize;
  /** If true, the button will take the full width of its container. */
  fullWidth?: boolean;
  /** Extra class names to append. */
  className?: string;
  /** Enable async authentication handling for auth buttons */
  isAuthButton?: boolean;
  /** Callback for successful authentication */
  onAuthSuccess?: (user: any) => void;
}

/**
 * BEM-style Button component with Puter.js integration for authentication.
 *
 * Uses classes like:
 * - `btn` (base)
 * - `btn--{variant}` e.g. `btn--primary`
 * - `btn--{size}` e.g. `btn--md`
 * - `btn--fullwidth` when `fullWidth` is true
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    className,
    isAuthButton = false,
    onAuthSuccess,
    onClick,
    children,
    ...rest
  },
  ref
) {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleAuthClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isAuthButton) {
      setIsLoading(true);
      try {
        // Initialize Puter.js authentication
        const puter = (window as any).puter;
        if (!puter) {
          console.error('Puter.js not initialized. Make sure the script is loaded.');
          throw new Error('Puter.js not initialized');
        }

        // Check if user is already authenticated
        const isAuthenticated = await puter.auth.isSignedIn();

        if (!isAuthenticated) {
          // Trigger Puter.js sign-in flow
          await puter.auth.signIn();
        }

        // Store user session in persistent storage
        const user = await puter.auth.getUser();
        await puter.kv.set('user_session', JSON.stringify({
          username: user.username,
          email: user.email,
          timestamp: Date.now()
        }));

        onAuthSuccess?.(user);
      } catch (error) {
        console.error('Authentication error:', error);
      } finally {
        setIsLoading(false);
      }
    }

    onClick?.(e);
  };

  const classes = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth ? 'btn--fullwidth' : null,
    isLoading ? 'btn--loading' : null,
    className ?? null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      className={classes}
      onClick={handleAuthClick}
      disabled={isLoading || rest.disabled}
      {...rest}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
});

export default Button;
