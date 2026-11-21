(() => {
  const data = window.auGrainMenu;
  const list = document.getElementById('catalog-list');
  const search = document.getElementById('product-search');
  const clear = document.getElementById('clear-search');
  const count = document.getElementById('result-count');
  const typeTabs = document.getElementById('type-tabs');
  const originTabs = document.getElementById('origin-tabs');
  const collectionTabs = document.getElementById('collection-tabs');
  if (!data || !list || !search || !count) return;

  const regionLabels = {'ECOSSE':'Écosse','IRLANDE':'Irlande','JAPON':'Japon','USA/CANADA':'États-Unis & Canada','AUTRE':'Autres pays','GIN_NEUCHATELOIS':'Les Neuchâtelois','GIN_AUTRES':'Les Autres','SPIRITUEUX_DIVERS':'Spiritueux divers','CREMES_LIQUEURS':'Crèmes & liqueurs'};
  const typeLabels = {'WHISKY':'Whisky','GIN':'Gin','SPIRITUEUX_DIVERS':'Spiritueux divers','CREMES_LIQUEURS':'Crèmes & liqueurs'};
  const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  const regions = Object.entries(data);
  const entries = [];
  const allItems = regions.flatMap(([region, items]) => items.map((item) => ({...item, region})));
  const total = allItems.length;
  const perlesCount = allItems.filter((item) => item.collection === 'PERLES D’ORGES').length;
  let activeRegion = 'ALL';
  let activeType = 'ALL';
  let activeCollection = 'ALL';

  const makeTab = (text, attributes, selected = false) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `filter-tab${selected ? ' is-selected' : ''}`;
    button.textContent = text;
    for (const [key, value] of Object.entries(attributes)) button.dataset[key] = value;
    button.setAttribute('aria-pressed', String(selected));
    return button;
  };
  if (typeTabs) {
    typeTabs.append(makeTab(`Tout (${total})`, {type:'ALL'}, true));
    const types = new Map();
    for (const item of allItems) types.set(item.type || 'WHISKY', (types.get(item.type || 'WHISKY') || 0) + 1);
    for (const [type, amount] of types) typeTabs.append(makeTab(`${typeLabels[type] || type} (${amount})`, {type}));
  }
  if (collectionTabs) {
    const perlesButton = collectionTabs.querySelector('[data-collection="PERLES D’ORGES"]');
    if (perlesButton) perlesButton.textContent = `Perles d’Orges (${perlesCount})`;
  }

  for (const [region, items] of regions) {
    const section = document.createElement('section');
    section.className = 'catalog-region';
    section.dataset.region = region;
    section.id = `region-${region.toLowerCase().replace(/[^a-z]+/g, '-')}`;
    const heading = document.createElement('div');
    heading.className = 'region-heading';
    const h2 = document.createElement('h2');
    h2.textContent = regionLabels[region] || region;
    if (region.startsWith('GIN_')) {
      const typeBadge = document.createElement('span');
      typeBadge.className = 'region-type';
      typeBadge.textContent = 'GIN';
      heading.append(h2, typeBadge);
    } else heading.append(h2);
    const badge = document.createElement('span');
    badge.textContent = `${items.length} ${items.length === 1 ? 'RÉFÉRENCE' : 'RÉFÉRENCES'}`;
    heading.append(badge);
    const rows = document.createElement('div');
    rows.className = 'product-rows';

    for (const item of items) {
      const row = document.createElement('article');
      row.className = 'product-row';
      row.dataset.region = item.filterRegion || region;
      row.dataset.type = item.type || 'WHISKY';
      row.dataset.collection = item.collection || '';
      row.dataset.name = normalize(`${item.name} ${item.content || ''} ${item.subtype || ''} ${item.availability || ''} ${item.qualifier || ''} ${regionLabels[region] || region} ${typeLabels[item.type] || ''}`);
      const info = document.createElement('div');
      info.className = 'product-info';
      const name = document.createElement('h3');
      name.textContent = item.name;
      info.append(name);
      if (item.content) {
        const content = document.createElement('span');
        content.className = 'product-spec';
        content.textContent = item.content;
        info.append(content);
      }
      if (item.subtype) {
        const subtype = document.createElement('span');
        subtype.className = 'product-subtype';
        subtype.textContent = item.subtype;
        info.append(subtype);
      }
      if (item.qualifier) {
        const qualifier = document.createElement('span');
        qualifier.className = 'product-origin';
        qualifier.textContent = item.qualifier;
        info.append(qualifier);
      }
      if (item.collection) {
        const collection = document.createElement('span');
        collection.className = 'product-collection';
        collection.textContent = 'Perles d’Orges';
        info.append(collection);
      }
      if (item.availability && Number.isFinite(item.price)) {
        const status = document.createElement('span');
        status.className = 'product-status';
        status.textContent = item.availability;
        info.append(status);
      }
      const price = document.createElement('strong');
      price.className = 'product-price';
      price.textContent = Number.isFinite(item.price) ? `CHF ${item.price.toFixed(2).replace('.', ',')}` : (item.availability || 'Prix sur demande');
      if (!Number.isFinite(item.price)) price.classList.add('is-status');
      row.append(info, price);
      rows.append(row);
      entries.push(row);
    }
    section.append(heading, rows);
    list.append(section);
  }

  function applyFilters() {
    const query = normalize(search.value.trim());
    let visible = 0;
    for (const row of entries) {
      const match = (activeRegion === 'ALL' || row.dataset.region === activeRegion)
        && (activeType === 'ALL' || row.dataset.type === activeType)
        && (activeCollection === 'ALL' || row.dataset.collection === activeCollection)
        && (!query || row.dataset.name.includes(query));
      row.hidden = !match;
      if (match) visible += 1;
    }
    for (const section of list.querySelectorAll('.catalog-region')) section.hidden = !section.querySelector('.product-row:not([hidden])');
    count.textContent = `${visible} ${visible === 1 ? 'référence affichée' : 'références affichées'}`;
    let empty = list.querySelector('.catalog-empty');
    if (!visible && !empty) {
      empty = document.createElement('p');
      empty.className = 'catalog-empty';
      empty.textContent = 'Aucune référence ne correspond à ces filtres. Essayez une autre recherche ou contactez la boutique pour les autres catégories.';
      list.append(empty);
    } else if (empty) empty.hidden = visible > 0;
  }

  const connectTabs = (container, dataKey, setter) => {
    container?.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      setter(button.dataset[dataKey] || 'ALL');
      for (const tab of container.querySelectorAll('.filter-tab')) {
        const selected = tab === button;
        tab.classList.toggle('is-selected', selected);
        tab.setAttribute('aria-pressed', String(selected));
      }
      applyFilters();
    });
  };
  connectTabs(typeTabs, 'type', (value) => { activeType = value; });
  connectTabs(originTabs, 'filter', (value) => { activeRegion = value; });
  connectTabs(collectionTabs, 'collection', (value) => { activeCollection = value; });
  search.addEventListener('input', applyFilters);
  clear?.addEventListener('click', () => { search.value = ''; search.focus(); applyFilters(); });
  applyFilters();
})();
