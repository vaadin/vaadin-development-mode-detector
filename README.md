Utility for detecting that an application using Vaadin components is running in development mode.

## Usage

Importing the module sets `window.Vaadin.developmentMode`, unless it was already set:

- `true` when forced with the `vaadin.developmentmode.force` key in `localStorage`
- otherwise `false` when the page is not served from `localhost` or `127.0.0.1`
- otherwise, in a Flow application, `false` when any Flow client is in production mode, and `true` if not
- otherwise `true` when `import.meta.env.DEV` is `true`, which Vite and compatible bundlers set for development builds

Without such a bundler `import.meta.env` is not defined, so production mode is assumed unless development mode is forced.

`runIfDevelopmentMode(callback, args)` runs `callback(args)` and returns its result only in development mode:

```js
import { runIfDevelopmentMode } from '@vaadin/vaadin-development-mode-detector';

runIfDevelopmentMode(() => {
  // development-only code
});
```

In a Vite application, guard development-only code with `import.meta.env.DEV` to also remove it from production bundles:

```js
if (import.meta.env.DEV) {
  runIfDevelopmentMode(() => {
    // development-only code, removed from production builds
  });
}
```

## Running Tests

```
npm install
npm test
```
