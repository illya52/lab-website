import { dogs } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { renderDetails } from './details.js';
const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const container = requireElement('#details-container', HTMLElement);
const breadcrumbLast = requireElement('#breadcrumb-current', HTMLElement);
const result = lookupItem(dogs, id);
renderDetails(result, container, breadcrumbLast);
//# sourceMappingURL=details-page.js.map