import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

async function detect({ hostname = 'localhost', dev = true, flowClients } = {}) {
  vi.stubGlobal('location', { hostname });
  vi.stubEnv('DEV', dev);
  if (flowClients) {
    window.Vaadin = { Flow: { clients: flowClients } };
  }
  vi.resetModules();
  return import('../vaadin-development-mode-detector.js');
}

describe('vaadin-development-mode-detector', () => {
  beforeEach(() => {
    delete window.Vaadin;
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  describe('developmentMode', () => {
    it('is true for a development build on localhost', async () => {
      await detect();
      expect(window.Vaadin.developmentMode).toBe(true);
    });

    it('is true for a development build on 127.0.0.1', async () => {
      await detect({ hostname: '127.0.0.1' });
      expect(window.Vaadin.developmentMode).toBe(true);
    });

    it('is false for a production build on localhost', async () => {
      await detect({ dev: false });
      expect(window.Vaadin.developmentMode).toBe(false);
    });

    it('is false for a development build on another host', async () => {
      await detect({ hostname: 'example.com' });
      expect(window.Vaadin.developmentMode).toBe(false);
    });

    it('is true on another host when forced in localStorage', async () => {
      localStorage.setItem('vaadin.developmentmode.force', 'true');
      await detect({ hostname: 'example.com', dev: false });
      expect(window.Vaadin.developmentMode).toBe(true);
    });

    it('is false on localhost when a Flow client is in production mode', async () => {
      await detect({ flowClients: { a: { productionMode: false }, b: { productionMode: true } } });
      expect(window.Vaadin.developmentMode).toBe(false);
    });

    it('is true on localhost when no Flow client is in production mode, regardless of the build', async () => {
      await detect({ dev: false, flowClients: { a: { productionMode: false } } });
      expect(window.Vaadin.developmentMode).toBe(true);
    });

    it('keeps a value set before the module is loaded', async () => {
      window.Vaadin = { developmentMode: false };
      await detect();
      expect(window.Vaadin.developmentMode).toBe(false);
    });
  });

  describe('runIfDevelopmentMode', () => {
    it('runs the callback with the arguments and returns its result in development mode', async () => {
      const { runIfDevelopmentMode } = await detect();
      const callback = vi.fn((args) => args.value * 2);
      expect(runIfDevelopmentMode(callback, { value: 21 })).toBe(42);
      expect(callback).toHaveBeenCalledWith({ value: 21 });
    });

    it('runs the callback as is, ignoring vaadin-dev-mode comments', async () => {
      const { runIfDevelopmentMode } = await detect();
      function callback() {
        /** vaadin-dev-mode:start
        return 'commented';
        vaadin-dev-mode:end **/
        return 'plain';
      }
      expect(runIfDevelopmentMode(callback)).toBe('plain');
    });

    it('ignores a callback that is not a function', async () => {
      const { runIfDevelopmentMode } = await detect();
      expect(runIfDevelopmentMode(undefined)).toBeUndefined();
    });

    it('runs the callback only while developmentMode is true', async () => {
      const { runIfDevelopmentMode } = await detect({ dev: false });
      const callback = vi.fn(() => 'result');
      expect(runIfDevelopmentMode(callback)).toBeUndefined();
      expect(callback).not.toHaveBeenCalled();

      window.Vaadin.developmentMode = true;
      expect(runIfDevelopmentMode(callback)).toBe('result');
    });
  });
});
