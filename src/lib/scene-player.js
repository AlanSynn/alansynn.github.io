// One clock per illustration. The CSS keyframes also play in a standalone SVG.
/** @param {Element} article */
export function mountScenes(article) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = new Map();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const scene = scenes.get(entry.target);
        if (entry.intersectionRatio >= 0.65) scene.enter();
        if (!entry.isIntersecting) scene.stop();
      }
    },
    { threshold: [0, 0.65] },
  );

  for (const figure of article.querySelectorAll('figure[data-scene]')) {
    const svg = figure.querySelector('svg');
    if (!svg || figure.querySelector('.scene-controls')) continue;
    // The site's motion reset shortens CSS animations to 0.01 ms. Restore the
    // authored duration only for these manually driven, paused tracks. With
    // reduced motion the player stays on the last frame until the reader acts.
    for (const part of svg.querySelectorAll('.action')) {
      part.style.setProperty('animation-duration', part.style.animationDuration, 'important');
    }
    const tracks = svg.getAnimations({ subtree: true });
    if (!tracks.length) continue;
    for (const track of tracks) track.pause();
    const duration = Math.max(...tracks.map((t) => Number(t.effect?.getComputedTiming().endTime)));
    const controls = document.createElement('div');
    controls.className = 'scene-controls';
    const button = document.createElement('button');
    button.type = 'button';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = String(duration);
    slider.step = '10';
    slider.setAttribute('aria-label', 'Seek in animation');
    const time = document.createElement('span');
    time.setAttribute('aria-hidden', 'true');
    controls.append(button, slider, time);
    svg.after(controls);

    let frame = 0,
      start = 0,
      current = 0,
      visited = false;
    function seek(ms) {
      current = Math.min(duration, ms);
      for (const track of tracks) track.currentTime = current;
      slider.value = String(current);
      const seconds = (current / 1000).toFixed(1);
      slider.setAttribute('aria-valuetext', seconds + ' seconds of ' + duration / 1000);
      time.textContent = seconds + ' / ' + duration / 1000 + ' s';
      button.textContent = frame ? 'Pause' : current === duration ? 'Replay' : 'Play';
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      seek(current);
    }
    function play() {
      visited = true;
      start = performance.now() - (current === duration ? 0 : current);
      function tick() {
        const ms = performance.now() - start;
        frame = ms < duration ? requestAnimationFrame(tick) : 0;
        seek(ms);
      }
      tick();
    }
    button.onclick = () => (frame ? stop() : play());
    slider.oninput = () => {
      visited = true;
      const value = Number(slider.value);
      stop();
      seek(value);
    };
    seek(reduced.matches ? duration : 0);
    scenes.set(svg, {
      stop,
      enter() {
        if (!visited && !reduced.matches) play();
      },
    });
    observer.observe(svg);
  }
  function motionChange() {
    if (reduced.matches) for (const scene of scenes.values()) scene.stop();
  }
  reduced.addEventListener('change', motionChange);
  return () => {
    observer.disconnect();
    reduced.removeEventListener('change', motionChange);
    for (const scene of scenes.values()) scene.stop();
  };
}
