(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cursor = document.createElement('span');
  const trail = document.createElement('span');
  cursor.className = 'custom-cursor';
  trail.className = 'custom-cursor-trail';
  cursor.setAttribute('aria-hidden', 'true');
  trail.setAttribute('aria-hidden', 'true');
  document.body.append(trail, cursor);
  document.body.classList.add('custom-cursor-enabled');

  let x = 0;
  let y = 0;
  let trailX = 0;
  let trailY = 0;
  let hasPointerMoved = false;
  let animationFrame = 0;

  const moveCursor = (element, left, top) => {
    element.style.transform = `translate3d(${left}px, ${top}px, 0) translate(-50%, -50%)`;
  };
  const animateTrail = () => {
    trailX += (x - trailX) * .13;
    trailY += (y - trailY) * .13;
    moveCursor(trail, trailX, trailY);
    if (Math.abs(x - trailX) + Math.abs(y - trailY) > .3) {
      animationFrame = requestAnimationFrame(animateTrail);
    } else {
      animationFrame = 0;
    }
  };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    x = event.clientX;
    y = event.clientY;
    if (!hasPointerMoved) {
      trailX = x;
      trailY = y;
      moveCursor(trail, trailX, trailY);
      hasPointerMoved = true;
    }
    moveCursor(cursor, x, y);
    cursor.classList.add('is-visible');
    trail.classList.add('is-visible');
    if (!animationFrame) animationFrame = requestAnimationFrame(animateTrail);
  });

  document.documentElement.addEventListener('pointerleave', () => {
    cursor.classList.remove('is-visible');
    trail.classList.remove('is-visible');
  });
})();
