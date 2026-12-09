(() => {
  const chapter = document.getElementById('services');
  const sceneButtons = [...chapter.querySelectorAll('[data-select="guide-scene"]')];
  function selectScene(selected) {
    for (const button of sceneButtons) {
      const active = button === selected;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.dataset.target).hidden = !active;
    }
  }
  for (const button of sceneButtons) button.addEventListener('click', () => selectScene(button));
  selectScene(sceneButtons[0]);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pins = [...chapter.querySelectorAll('.guide-pin')];
  const profiles = [...chapter.querySelectorAll('[data-profile]')];
  const path = chapter.querySelector('.guide-route-line');
  let furthest = -1;
  function highlight(profile) {
    for (const pin of pins) {
      if (pin.hash === '#' + profile.id) pin.setAttribute('aria-current', 'location');
      else pin.removeAttribute('aria-current');
    }
    furthest = Math.max(furthest, profiles.indexOf(profile));
    if (!reduced.matches) path.style.strokeDashoffset = [1,.52,0][furthest];
  }
  function animateMetrics(profile) {
    if (reduced.matches || profile.dataset.counted) return;
    profile.dataset.counted = 'true';
    const values = [...profile.querySelectorAll('[data-count]')];
    const start = performance.now();
    function frame(now) {
      const elapsed = Math.min(1,(now-start)/420);
      const eased = 1-(1-elapsed)**3;
      for (const node of values) {
        const final = node.dataset.count;
        const places = final.split('.')[1]?.length ?? 0;
        node.textContent = elapsed === 1 ? final : (Number(final)*eased).toFixed(places);
      }
      if (elapsed < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  for(const pin of pins) pin.addEventListener('click', () => highlight(document.querySelector(pin.hash)));
  if ('IntersectionObserver' in window) {
    if (!reduced.matches) {
      path.style.strokeDasharray = '1';
      path.style.strokeDashoffset = '1';
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        highlight(entry.target);
        animateMetrics(entry.target);
      }
    }, {threshold:.35});
    profiles.forEach(profile => observer.observe(profile));
  }

})();
