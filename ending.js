(() => {
  const journey = document.querySelector('[data-journey]');
  const steps = [...journey.querySelectorAll('[data-stop]')];
  const nodes = [...journey.querySelectorAll('.journey-node')];
  const barriers = [...journey.querySelectorAll('[data-ease]')];
  const line = journey.querySelector('.journey-line');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const distances = [0, .27, .51, .77, 1, 1, 1];
  let frame = 0;

  function render() {
    frame = 0;
    if (motion.matches) return;
    const marker = innerHeight * .72;
    const positions = steps.map(step => step.getBoundingClientRect().top);
    const index = Math.max(0, positions.findLastIndex(top => top <= marker));
    const next = Math.min(index + 1, steps.length - 1);
    const distance = positions[next] - positions[index];
    const fraction = distance > 0 ? Math.min(1, Math.max(0, (marker - positions[index]) / distance)) : 0;
    const travelled = distances[index] + (distances[next] - distances[index]) * fraction;
    line.style.strokeDashoffset = String(1 - travelled);
    journey.dataset.phase = index === 6 ? 'opening' : index === 5 ? 'overview' : 'route';
    nodes.forEach((node, i) => {
      node.classList.toggle('is-reached', i <= index);
      node.classList.toggle('is-current', i === (index === 6 ? 1 : index));
    });
    barriers.forEach(tag => tag.classList.toggle('is-eased', Number(tag.dataset.ease) <= index));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function applyMotion() {
    journey.classList.toggle('journey-enhanced', !motion.matches);
    schedule();
  }

  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  motion.addEventListener('change', applyMotion);
  applyMotion();
})();
