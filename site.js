(() => {
  'use strict';
  const filters = document.querySelector('.paper-filters');
  const buttons = [...filters.querySelectorAll('button')];
  const papers = [...document.querySelectorAll('.paper')];
  const descriptions = {
    all: 'All research, from spatial memory to robot learning.',
    'theme-spatial': 'Spatial memory & scene representation and perception.',
    'theme-robot': 'Robot learning with foundation models.',
    'theme-replearn': 'Earlier work: collaborative perception & representation learning.',
    collaborations: 'Research with wonderful collaborators.'
  };

  function stopPreview(media) {
    const video = media.querySelector('video');
    if (!video) return;
    video.pause();
    media.classList.remove('is-playing');
    const button = media.querySelector('button');
    button.setAttribute('aria-pressed', 'false');
    button.textContent = 'Play preview';
    button.setAttribute('aria-label', button.getAttribute('aria-label').replace(/^Pause/, 'Play'));
  }

  function selectFilter(category) {
    if (!Object.hasOwn(descriptions, category)) category = 'all';
    let count = 0;
    for (const paper of papers) {
      paper.hidden = category !== 'all' && paper.dataset.category !== category;
      if (!paper.hidden) count++;
      else stopPreview(paper.querySelector('.paper-media'));
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    document.querySelector('#filter-description').textContent = descriptions[category];
    document.querySelector('#paper-count').textContent = `${count} ${count === 1 ? 'paper' : 'papers'}`;
  }

  for (const button of buttons) {
    const category = button.dataset.filter;
    button.querySelector('span').textContent = category === 'all' ? papers.length : papers.filter(paper => paper.dataset.category === category).length;
    button.addEventListener('click', () => {
      selectFilter(category);
      // A fragment works on GitHub Pages and when opening index.html directly.
      history.replaceState(null, '', category === 'all' ? '#research' : `#${category}`);
    });
  }

  function fromHash() {
    const category = location.hash.slice(1);
    if (Object.hasOwn(descriptions, category)) {
      selectFilter(category);
      document.querySelector('#research').scrollIntoView();
    } else if (!category || category === 'research') selectFilter('all');
  }
  window.addEventListener('hashchange', fromHash);
  filters.hidden = false;
  selectFilter('all');
  fromHash();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const media of document.querySelectorAll('.paper-media')) {
    const video = media.querySelector('video');
    if (!video) continue;
    const button = media.querySelector('button');
    async function playPreview() {
      media.classList.add('is-playing');
      button.setAttribute('aria-pressed', 'true');
      button.textContent = 'Pause preview';
      button.setAttribute('aria-label', button.getAttribute('aria-label').replace(/^Play/, 'Pause'));
      try { await video.play(); } catch { stopPreview(media); }
    }
    button.addEventListener('click', () => {
      if (media.classList.contains('is-playing')) stopPreview(media);
      else playPreview();
    });
    media.closest('.paper').addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !reducedMotion.matches) playPreview();
    });
    media.closest('.paper').addEventListener('pointerleave', () => stopPreview(media));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) document.querySelectorAll('.paper-media').forEach(stopPreview);
  });
})();
