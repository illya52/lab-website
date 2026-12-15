import { dogs } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { initActions } from './actions.js';

const listEl = requireElement('#catalog-list');
const templateEl = requireElement('#card-template');
const counterEl = requireElement('#favorites-counter');

renderCatalog(listEl, dogs, templateEl);
initActions(listEl, counterEl);