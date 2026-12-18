import { dogs } from './data.js';
import { requireElement } from './dom.js';
import { renderDetails } from './details.js';
const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const item = dogs.find((d) => d.id === id) || null;
const container = requireElement('#details-container');
const breadcrumbLast = requireElement('#breadcrumb-current');
renderDetails(item, container, breadcrumbLast);
//# sourceMappingURL=details-page.js.map