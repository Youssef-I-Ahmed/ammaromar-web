import 'react';

// Allow CSS custom properties like { '--u': '1px' } in style objects.
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
