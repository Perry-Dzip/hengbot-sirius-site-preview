/* Scope each animation and listener to the rendered Shopify section. */
export function homeScope() {
  const controller = new AbortController();
  const { signal } = controller;
  const cleanups = [];
  return {
    signal,
    on(target, type, listener, options) {
      target?.addEventListener(type, listener, { ...options, signal });
    },
    observe(observer, target, options) {
      if (target) observer.observe(target, options);
      cleanups.push(() => observer.disconnect());
    },
    cleanup(callback) { cleanups.push(callback); },
    destroy() {
      controller.abort();
      cleanups.forEach(callback => callback());
    },
  };
}

export function mountHomeSection(selector, setup) {
  const scopes = new Map();
  function remove(node) {
    scopes.get(node)?.destroy();
    scopes.delete(node);
  }
  function mount(root = document) {
    for (const node of scopes.keys()) if (!node.isConnected) remove(node);
    const nodes = root.matches?.(selector) ? [root] : root.querySelectorAll(selector);
    for (const node of nodes) {
      if (scopes.has(node)) continue;
      const scope = homeScope();
      scopes.set(node, scope);
      setup(node, scope);
    }
  }
  mount();
  document.addEventListener('shopify:section:load', event => mount(event.target));
  document.addEventListener('shopify:section:unload', event => {
    for (const node of scopes.keys()) if (event.target.contains(node)) remove(node);
  });
}

export function homeLanguage() {
  const language = new URL(location.href).searchParams.get('lang') || document.documentElement.lang;
  return language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}
