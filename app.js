(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      menu.textContent = open ? 'Close menu' : 'Menu';
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) {
        nav.classList.remove('is-open');
        menu.setAttribute('aria-expanded', 'false');
        menu.textContent = 'Menu';
      }
    });
  }

  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.work-card')];
  function filterWork(category) {
    if (!['all', 'professional', 'analytics'].includes(category)) category = 'all';
    filters.forEach(button => {
      const active = button.dataset.filter === category;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    let count = 0;
    cards.forEach(card => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) count += 1;
    });
    const counter = document.querySelector('.result-count');
    if (counter) counter.textContent = `${count} ${count === 1 ? 'case' : 'cases'}`;
  }
  filters.forEach(button => button.addEventListener('click', () => filterWork(button.dataset.filter)));
  if (cards.length) filterWork(new URLSearchParams(location.search).get('type') || 'all');

  const dialog = document.querySelector('#figure-dialog');
  if (dialog) {
    document.querySelectorAll('.figure-open').forEach(button => {
      button.addEventListener('click', () => {
        const image = dialog.querySelector('#dialog-image');
        image.src = button.dataset.image;
        image.alt = button.dataset.caption;
        dialog.querySelector('#figure-title').textContent = button.dataset.caption;
        dialog.querySelector('#dialog-caption').textContent = button.dataset.caption;
        dialog.showModal();
      });
    });
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  }

  const tierSwitch = document.querySelector('.tier-options');
  if (tierSwitch) {
    const buttons = [...tierSwitch.querySelectorAll('[data-tier]')];
    const panels = buttons.map(btn => document.getElementById(btn.getAttribute('aria-controls')));
    function showTier(index) {
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
        panels[i].hidden = i !== index;
      });
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => showTier(i)));
    tierSwitch.hidden = false;
  }

  function scenario(farePercent, absoluteElasticity) {
    const ratio = 1 + farePercent / 100;
    return {traffic: 100 * Math.pow(ratio, -absoluteElasticity), revenue: 100 * Math.pow(ratio, 1 - absoluteElasticity)};
  }
  const fare = document.querySelector('#fare-change');
  const elasticity = document.querySelector('#elasticity');
  if (fare && elasticity) {
    function updateScenario() {
      const price = Number(fare.value);
      const e = Number(elasticity.value);
      const values = scenario(price, e);
      document.querySelector('#fare-output').textContent = `${price > 0 ? '+' : ''}${price}%`;
      document.querySelector('#elasticity-output').textContent = e.toFixed(2);
      document.querySelector('#traffic-index').textContent = values.traffic.toFixed(2);
      document.querySelector('#revenue-index').textContent = values.revenue.toFixed(2);
      document.querySelector('#demand-type').textContent = Math.abs(e-1) < 0.0001 ? 'Unit elastic' : e < 1 ? 'Inelastic' : 'Elastic';
      document.querySelector('#revenue-direction').textContent = Math.abs(values.revenue-100) < 0.005 ? 'Revenue unchanged' : values.revenue > 100 ? 'Revenue increases' : 'Revenue decreases';
    }
    fare.addEventListener('input', updateScenario);
    elasticity.addEventListener('input', updateScenario);
    updateScenario();
  }
})();
