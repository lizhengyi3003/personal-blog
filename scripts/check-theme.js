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
    return 'Passed: both wave directions, desktop and mobile, persistence, keyboard and reduced motion';
  } finally {
    await page.evaluate(value => value === null
      ? localStorage.removeItem('feichuan-theme')
      : localStorage.setItem('feichuan-theme', value), initial);
    await page.emulateMedia({ colorScheme: null, reducedMotion: null });
    if (viewport) await page.setViewportSize(viewport);
    await page.goto(root + '/');
  }
}
