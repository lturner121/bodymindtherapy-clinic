/* Keep motion local to the coastal panorama and studio photograph. The page and its links work without it. */
(() => {
  const hero = document.querySelector('.welcome');
  const book = document.querySelector('.ways');
  const poster = hero.querySelector('picture img');
  const still = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const phone = matchMedia('(max-width: 760px)');
  if (!window.ScrollCraft || !CSS.supports('width', '1cqw')) return;

  // Keep the same amount of travel when the mobile address bar collapses
  // or the header grows to accommodate an expanded menu.
  let flow;
  function calibrate() {
    if (!flow) return;
    const box = hero.getBoundingClientRect();
    const top = box.top + scrollY;
    const total = box.height + innerHeight;
    const length = box.height * (phone.matches ? .92 : .83);
    // Match the precision of the engine's --sc-p so rest really is zero.
    hero.style.setProperty('--start', ((innerHeight - top) / total).toFixed(4));
    hero.style.setProperty('--speed', (total / length).toFixed(5));
    flow.layout();
  }

  const resize = new ResizeObserver(calibrate);

  // Reuse the already decoded responsive WebP for all of its masks.
  // The complete unlayered picture is also the fallback during a source swap.
  async function prepare() {
    hero.removeAttribute('data-depth');
    if (!flow) return;
    try {
      await poster.decode();
      if (flow && poster.complete && poster.naturalWidth) hero.setAttribute('data-depth', '');
    } catch {
      // A later successful source load will retry. Leave the HTML painting intact.
    }
  }
  function syncMotion() {
    if (still.matches) {
      resize.disconnect();
      flow?.destroy();
      flow = null;
      hero.removeAttribute('data-depth');
      book.removeAttribute('data-depth');
      // Static mode is ready immediately, without a running animation loop.
      document.documentElement.classList.add('sc-ready');
    } else if (!flow) {
      flow = ScrollCraft.mount(document.body);
      resize.observe(document.querySelector('.masthead'));
      resize.observe(document.querySelector('.voices'));
      resize.observe(hero);
      calibrate();
      book.setAttribute('data-depth', '');
      prepare();
    }
  }

  poster.addEventListener('load', prepare);
  window.addEventListener('resize', calibrate, {passive:true});
  window.addEventListener('pageshow', calibrate);
  still.addEventListener('change', syncMotion);
  phone.addEventListener('change', prepare);
  syncMotion();
})();
