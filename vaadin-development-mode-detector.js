const FlowClients = window.Vaadin && window.Vaadin.Flow && window.Vaadin.Flow.clients;

function isDevelopmentMode() {
  try {
    if (isForcedDevelopmentMode()) {
      return true;
    }

    if (!isLocalhost()) {
      return false;
    }

    if (FlowClients) {
      return !isFlowProductionMode();
    }

    return isDevelopmentBuild();
  } catch (e) {
    // Some error in this code, assume production so no further actions will be taken
    return false;
  }
}

function isForcedDevelopmentMode() {
  return localStorage.getItem('vaadin.developmentmode.force');
}

function isLocalhost() {
  return ['localhost', '127.0.0.1'].indexOf(window.location.hostname) >= 0;
}

function isFlowProductionMode() {
  return Object.keys(FlowClients).some((key) => FlowClients[key].productionMode);
}

function isDevelopmentBuild() {
  // Vite and compatible bundlers replace import.meta.env at build time. Without
  // such a bundler, import.meta.env is undefined and production is assumed.
  return Boolean(import.meta.env && import.meta.env.DEV);
}

window.Vaadin = window.Vaadin || {};

/**
 * Runs the given `callback` with the optional `args` and returns its result
 * when the application is running in development mode. Otherwise does nothing
 * and returns `undefined`.
 *
 * To also remove development-only code from production bundles, guard it with
 * `import.meta.env.DEV` in the calling code.
 */
export const runIfDevelopmentMode = function (callback, args) {
  if (window.Vaadin.developmentMode && typeof callback === 'function') {
    return callback(args);
  }
};

if (window.Vaadin.developmentMode === undefined) {
  window.Vaadin.developmentMode = isDevelopmentMode();
}
