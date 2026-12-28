import type { Locator, Screen } from 'mobilewright';

export interface ScrollIntoContainerOptions {
  /** Maximum drag attempts before throwing. Default: 16. */
  maxSwipes?: number;
  /** Drag distance in points; kept below half viewport to avoid skipping rows. Default: 260. */
  distance?: number;
  /** Drag duration in ms; slower drags avoid iOS UIScrollView inertial fling. Default: 600. */
  duration?: number;
}

/**
 * Scroll a target locator into a container's visible bounds using slow, short
 * momentum-free drags. Works around iOS ScrollViews omitting offscreen children
 * from the accessibility tree while preventing inertial overshoot.
 */
export async function scrollIntoContainer(
  screen: Screen,
  container: Locator,
  target: Locator,
  opts: ScrollIntoContainerOptions = {},
): Promise<void> {
  const maxSwipes = opts.maxSwipes ?? 16;
  const distance = opts.distance ?? 260;
  const duration = opts.duration ?? 600;

  const containerBox = await container.boundingBox();
  const minY = containerBox.y + 8;
  const maxY = containerBox.y + containerBox.height - 8;

  for (let i = 0; i <= maxSwipes; i += 1) {
    if (await target.isVisible()) {
      const box = await target.boundingBox();
      if (box.y >= minY && box.y + box.height <= maxY) {
        return;
      }
      const direction = box.y < minY ? 'down' : 'up';
      await screen.swipe(direction, { distance: Math.min(distance, 180), duration });
      continue;
    }

    if (i === maxSwipes) {
      break;
    }
    await screen.swipe('up', { distance, duration });
  }

  throw new Error(`Target element not scrolled into container view after ${maxSwipes} swipes`);
}
