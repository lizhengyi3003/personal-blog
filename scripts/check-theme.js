// Run with Playwright CLI against a local preview in a fresh browser session.
// The browser pauses the site's actual CSS animation, without changing its styles.
async (page) => {
  const root = new URL(page.url()).origin;
  const button = (name) => page.getByRole('button', { name, exact: true });
  const check = (condition, reason) => {
    if (!condition) throw new Error(reason);
  };

  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto(root + '/');
  const initial = await page.evaluate(() => localStorage.getItem('feichuan-theme'));
  const viewport = page.viewportSize();
  try {
    await page.evaluate(() => localStorage.removeItem('feichuan-theme'));
    await page.reload();
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const [theme, label] of [['dark', '黑暗模式'], ['light', '白天模式']]) {
        await button(label).click();
        await page.waitForFunction(() => {
          const wave = document.getAnimations().find(a => a.animationName === 'theme-wave');
          if (!wave) return false;
          wave.pause();
          return true;
        }, null, { timeout: 3000 });

        const frames = await page.evaluate(async () => {
          const wave = document.getAnimations().find(a => a.animationName === 'theme-wave');
          const read = pseudo => getComputedStyle(document.documentElement, pseudo);
          const radii = [];
          for (const t of [0, .35, .65, 1]) {
            wave.currentTime = t * wave.effect.getTiming().duration;
            const current = read('::view-transition-new(root)');
            const previous = read('::view-transition-old(root)');
            const match = /^circle\(([\d.]+)% at 0px 0px\)$/.exec(current.clipPath);
            if (!match || previous.opacity !== '1' || current.opacity !== '1') {
              throw new Error('Expected two opaque snapshots with a top-left circular clip');
            }
            radii.push(Number(match[1]));
          }
          wave.play();
          return radii;
        });
        check(frames[0] === 0 && frames[3] >= Math.SQRT2 * 100 &&
          frames.every((r, i) => !i || r > frames[i-1]), 'Incorrect reveal radius');
        await page.waitForFunction(() => !document.getAnimations().some(a => a.animationName === 'theme-wave'));
        check(await button(label).getAttribute('aria-pressed') === 'true', 'Wrong selected button');
        await page.reload();
        check(await page.locator('html').getAttribute('data-theme') === theme, 'Theme lost on reload');
        check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow');
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await button('黑暗模式').press('Enter');
    check(await page.evaluate(() => document.documentElement.dataset.theme === 'dark' &&
      !document.getAnimations().some(a => a.animationName === 'theme-wave')), 'Reduced motion failed');
    await page.getByRole('link', { name: '随笔', exact: true }).click();
    await page.waitForURL(root + '/blog/');
    check(await button('黑暗模式').getAttribute('aria-pressed') === 'true', 'Theme lost on navigation');

    const sibling = await page.context().newPage();
    try {
      await sibling.goto(root + '/');
      await sibling.evaluate(() => localStorage.setItem('feichuan-theme', 'light'));
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
      await sibling.evaluate(() => localStorage.setItem('feichuan-theme', 'dark'));
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
      await sibling.evaluate(() => localStorage.removeItem('feichuan-theme'));
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    } finally {
      await sibling.close();
    }

    for (const mode of ['read-write', 'write']) {
      const context = await page.context().browser().newContext({
        colorScheme: 'light', reducedMotion: 'reduce',
      });
      try {
        await context.addInitScript((mode) => {
          const getItem = Storage.prototype.getItem;
          const setItem = Storage.prototype.setItem;
          Storage.prototype.getItem = function (key) {
            if (key === 'feichuan-theme' && mode === 'read-write') {
              throw new DOMException('Storage unavailable', 'SecurityError');
            }
            return getItem.call(this, key);
          };
          Storage.prototype.setItem = function (key, value) {
            if (key === 'feichuan-theme') {
              throw new DOMException('Storage unavailable', 'QuotaExceededError');
            }
            return setItem.call(this, key, value);
          };
        }, mode);
        const restricted = await context.newPage();
        const errors = [];
        restricted.on('pageerror', error => errors.push(error.message));
        await restricted.goto(root + '/');
        check(await restricted.locator('html').getAttribute('data-theme') === 'light',
          `${mode}: incorrect initial theme`);
        await restricted.emulateMedia({ colorScheme: 'dark' });
        await restricted.waitForFunction(() => document.documentElement.dataset.theme === 'dark');

        // Clicking the active theme also establishes a manual preference.
        await restricted.getByRole('button', { name: '黑暗模式', exact: true }).click();
        await restricted.emulateMedia({ colorScheme: 'light' });
        await restricted.evaluate(() => new Promise(resolve => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        }));
        check(await restricted.locator('html').getAttribute('data-theme') === 'dark',
          `${mode}: system theme replaced the manual preference`);
        await restricted.getByRole('button', { name: '白天模式', exact: true }).click();
        await restricted.emulateMedia({ colorScheme: 'dark' });
        await restricted.evaluate(() => new Promise(resolve => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        }));
        check(await restricted.locator('html').getAttribute('data-theme') === 'light',
          `${mode}: system theme replaced the updated manual preference`);
        check(errors.length === 0, `${mode}: ${errors.join(', ')}`);
      } finally {
        await context.close();
      }
    }
    return 'Passed: both wave directions, desktop and mobile, persistence, keyboard, reduced motion, cross-tab sync and restricted storage';
  } finally {
    await page.evaluate(value => value === null
      ? localStorage.removeItem('feichuan-theme')
      : localStorage.setItem('feichuan-theme', value), initial);
    await page.emulateMedia({ colorScheme: null, reducedMotion: null });
    if (viewport) await page.setViewportSize(viewport);
    await page.goto(root + '/');
  }
}
