// Run with Playwright CLI against a local preview in a fresh browser session.
// Seek the real CSS timelines to check orbit seams and the circular reveal.
async (page) => {
  const root = new URL(page.url()).origin;
  const button = (name) => page.getByRole('button', { name, exact: true });
  const check = (condition, reason) => {
    if (!condition) throw new Error(reason);
  };
  const sliderAligned = () => page.locator('.theme-switch').evaluate(group => {
    const selected = group.querySelectorAll('[aria-pressed="true"]');
    if (selected.length !== 1 || selected[0].dataset.themeToggle !== document.documentElement.dataset.theme) return false;
    const indicator = group.querySelector('.theme-slider').getBoundingClientRect();
    const bounds = selected[0].getBoundingClientRect();
    return ['left', 'top', 'width', 'height'].every(k => Math.abs(indicator[k] - bounds[k]) < 1);
  });

  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto(root + '/');
  const initial = await page.evaluate(() => localStorage.getItem('feichuan-theme'));
  const viewport = page.viewportSize();
  try {
    await page.evaluate(() => localStorage.removeItem('feichuan-theme'));
    await page.reload();
    await page.evaluate(() => {
      const track = document.querySelector('.orbit-track');
      const dots = [...document.querySelectorAll('.airship .orbit-light')];
      const orbits = dots.map(dot => dot.getAnimations()[0]);
      if (dots.length !== 4 || orbits.some(a => !a)) throw new Error('Missing orbit animation');
      const period = orbits[0].effect.getTiming().duration;
      const length = track.getTotalLength();
      const toTrack = track.getScreenCTM().inverse();
      orbits.forEach(a => a.pause());
      // Check two laps, including the frames immediately before and after each wrap.
      for (let t = 0; t <= 2 * period + 20; t += 20) {
        orbits.forEach(a => a.currentTime = t);
        dots.forEach((dot, i) => {
          const expected = track.getPointAtLength(length * ((t / period + (i % 2) / 2) % 1));
          const actual = new DOMPoint().matrixTransform(dot.getScreenCTM()).matrixTransform(toTrack);
          if (Math.hypot(actual.x - expected.x, actual.y - expected.y) > .5) {
            throw new Error('Orbit ' + i + ' left its expected position at ' + t + ' ms');
          }
        });
      }
    });
    await page.reload();
    for (const width of [1280, 873, 390, 320]) {
      await page.setViewportSize({ width, height: width === 873 ? 889 : 844 });
      for (const selector of ['.primary', '.inline-link', '.theme-switch button']) {
        const control = page.locator(selector).first();
        const original = await control.boundingBox();
        await control.hover();
        await page.waitForFunction(selector =>
          Number(getComputedStyle(document.querySelector(selector + ' .control-content')).scale) > 1,
          selector, { timeout: 1500 });
        await page.mouse.down();
        try {
          check(await control.locator('.control-content').evaluate(el => Number(getComputedStyle(el).scale) < 1),
            'Missing press feedback on ' + selector);
          const pressed = await control.boundingBox();
          check(pressed.width === original.width && pressed.height === original.height,
            'Press changed the hit area of ' + selector);
          await page.mouse.move(1, 1);
        } finally {
          await page.mouse.up();
        }
      }
      for (const [theme, label] of [['dark', '黑暗模式'], ['light', '白天模式']]) {
        check(await sliderAligned(), 'Initial slider position is incorrect');
        const bounds = await button(label).boundingBox();
        check(bounds.width >= 44 && bounds.height >= 44, 'Theme button too small at ' + width + 'px');
        // Press at opposite outer corners and release at the same position.
        const position = { x: theme === 'dark' ? bounds.width - 2 : 2, y: 2 };
        const origin = { x: bounds.x + position.x, y: bounds.y + position.y };
        await button(label).click({ position, delay: 80, timeout: 3000 });
        await page.waitForFunction(() => {
          const waves = document.getAnimations().filter(a => a.animationName === 'theme-wave');
          if (waves.length !== 2) return false;
          const slide = document.querySelector('.theme-slider').getAnimations()
            .find(a => a.transitionProperty === 'transform');
          if (!slide) return false;
          slide.pause();
          waves.forEach(a => a.pause());
          return true;
        }, null, { timeout: 3000 });

        const frames = await page.evaluate(async (origin) => {
          const waves = document.getAnimations().filter(a => a.animationName === 'theme-wave');
          const read = pseudo => getComputedStyle(document.documentElement, pseudo);
          const slider = document.querySelector('.theme-slider');
          const slide = slider.getAnimations().find(a => a.transitionProperty === 'transform');
          const [first, middle, last] = [0, .4, 1].map(t => {
            slide.currentTime = t * slide.effect.getTiming().duration;
            return slider.getBoundingClientRect().left;
          });
          const direction = document.documentElement.dataset.theme === 'dark' ? 1 : -1;
          if ((middle - first) * direction <= 0 || (last - middle) * direction <= 0 ||
              read('::view-transition-old(theme-switch)').display !== 'none') {
            throw new Error('Theme slider jumped or retained a frozen selection');
          }
          slide.play();
          const art = document.querySelector('.airship');
          const box = art.getBoundingClientRect();
          const motion = art.getAnimations({ subtree: true }).filter(a => a instanceof CSSAnimation);
          const start = motion.map(a => a.currentTime);
          // Hold both layers at the same intermediate sun/moon shape, leaving the flight running.
          const sky = art.getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition);
          for (const a of sky) {
            a.pause();
            const { delay, duration } = a.effect.getTiming();
            a.currentTime = delay + duration / 2;
          }
          const skyState = [...art.children].map(svg => {
            const readPart = selector => getComputedStyle(svg.querySelector(selector));
            const x = new DOMMatrix(readPart('.moon-cutout').transform).e;
            const alpha = Number(readPart('.sun-halo').opacity);
            if (!(x > 25 && x < 60 && alpha > 0 && alpha < 1)) throw new Error('Sun or moon snapped');
            return [x, alpha, readPart('.sky-disc').fill].join();
          });
          if (skyState[0] !== skyState[1]) throw new Error('Sun and moon layers are out of sync');
          sky.forEach(a => a.play());
          const circle = /^circle\(([\d.]+)px at (-?[\d.]+)px (-?[\d.]+)px\)$/;
          const radii = [];
          for (const t of [0, .35, .65, 1]) {
            waves.forEach(a => a.currentTime = t * a.effect.getTiming().duration);
            const current = read('::view-transition-new(root)');
            const previous = read('::view-transition-old(root)');
            const match = circle.exec(current.clipPath);
            if (!match || previous.opacity !== '1' || current.opacity !== '1' ||
                Math.abs(Number(match[2]) - origin.x) > 1 || Math.abs(Number(match[3]) - origin.y) > 1) {
              throw new Error('Expected two opaque snapshots with a circular clip at the click position');
            }
            const local = circle.exec(read('::view-transition-new(airship)').clipPath);
            if (!local || local[1] !== match[1] || Math.abs(+local[2] + box.x - origin.x) > 1 ||
                Math.abs(+local[3] + box.y - origin.y) > 1) {
              throw new Error('Airship and page waves are misaligned');
            }
            if (t === .35) {
              await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
              if (!motion.length || motion.some((a, i) => a.playState !== 'running' || a.currentTime <= start[i])) {
                throw new Error('Airship stopped during theme change');
              }
              for (const selector of ['.ship-float', '.propeller', '.orbit-light', '.orbit-light-small']) {
                const [day, night] = [...art.children].map(svg => svg.querySelector(selector).getScreenCTM());
                if (day.toString() !== night.toString()) throw new Error('Out of sync: ' + selector);
              }
            }
            radii.push(Number(match[1]));
          }
          waves.forEach(a => a.play());
          const required = Math.hypot(Math.max(origin.x, innerWidth - origin.x),
            Math.max(origin.y, innerHeight - origin.y));
          return { radii, required };
        }, origin);
        check(frames.radii[0] === 0 && frames.radii[3] >= frames.required &&
          frames.radii.every((r, i) => !i || r > frames.radii[i-1]), 'Incorrect reveal radius');
        await page.waitForFunction(() => !document.getAnimations().some(a => a.animationName === 'theme-wave'));
        check(await page.evaluate(() => !document.documentElement.hasAttribute('data-theme-transition')),
          'Transition marker was not cleared');
        check(await button(label).getAttribute('aria-pressed') === 'true', 'Wrong selected button');
        check(await sliderAligned(), 'Slider missed the selected button');
        await page.reload();
        check(await page.locator('html').getAttribute('data-theme') === theme, 'Theme lost on reload');
        check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow');
      }
    }
    await button('黑暗模式').press('Enter');
    await page.waitForFunction(() => document.getAnimations().some(a => a.animationName === 'theme-wave'));
    const keyboardOrigin = await button('黑暗模式').evaluate(element => {
      if (!element.matches(':focus-visible') || getComputedStyle(element, '::after').opacity !== '1') {
        throw new Error('Missing keyboard focus ring');
      }
      const bounds = element.getBoundingClientRect();
      const style = document.documentElement.style;
      return Math.abs(parseFloat(style.getPropertyValue('--theme-origin-x')) - bounds.left - bounds.width / 2) < 1 &&
        Math.abs(parseFloat(style.getPropertyValue('--theme-origin-y')) - bounds.top - bounds.height / 2) < 1;
    });
    check(keyboardOrigin, 'Keyboard wave did not start at the button center');
    await page.waitForFunction(() => !document.getAnimations().some(a => a.animationName === 'theme-wave'));
    await button('白天模式').press('Space');
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'light' &&
      !document.getAnimations().some(a => a.animationName === 'theme-wave'));

    // Reverse a moving slider and ensure the last click wins, including storage.
    await button('黑暗模式').click();
    await page.waitForFunction(() => document.querySelector('.theme-slider').getAnimations()
      .some(a => a.transitionProperty === 'transform' && a.currentTime > 0), null, { timeout: 3000 });
    await button('白天模式').click();
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-theme-transition') &&
      !document.querySelector('.theme-slider').getAnimations().length, null, { timeout: 3000 });
    check(await sliderAligned() && await page.evaluate(() => document.documentElement.dataset.theme === 'light' &&
      localStorage.getItem('feichuan-theme') === 'light'), 'Interrupted switch lost the last selection');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await button('黑暗模式').press('Enter');
    check(await page.evaluate(() => document.documentElement.dataset.theme === 'dark' &&
      !document.getAnimations().some(a => a.animationName === 'theme-wave') &&
      !document.querySelector('.theme-switch').getAnimations({ subtree: true }).length &&
      !document.querySelector('.airship').getAnimations({ subtree: true }).length), 'Reduced motion failed');
    check(await sliderAligned(), 'Reduced motion left the slider behind');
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
    return 'Passed: control scaling, slider in both directions, rapid reversal, two orbits, live airship and sun/moon morph, desktop and mobile, click and keyboard origins, persistence, reduced motion, cross-tab sync and restricted storage';
  } finally {
    await page.evaluate(value => value === null
      ? localStorage.removeItem('feichuan-theme')
      : localStorage.setItem('feichuan-theme', value), initial);
    await page.emulateMedia({ colorScheme: null, reducedMotion: null });
    if (viewport) await page.setViewportSize(viewport);
    await page.goto(root + '/');
  }
}
