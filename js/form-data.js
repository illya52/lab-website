import { isCategory } from './guards.js';
import { readText, parseOptionalNumber, normalizeSpaces } from './form-values.js';
export function formDataToItem(data, id = null) {
    const category = readText(data, 'category');
    if (!isCategory(category)) {
        return { ok: false, field: 'category' };
    }
    const weight = parseOptionalNumber(readText(data, 'weight'));
    if (weight === null)
        return { ok: false, field: 'weight' };
    const lifespan = parseOptionalNumber(readText(data, 'lifespan'));
    if (lifespan === null)
        return { ok: false, field: 'lifespan' };
    const item = {
        title: normalizeSpaces(readText(data, 'title')),
        category: category,
        weight,
        lifespan,
        addedAt: readText(data, 'addedAt'),
        description: normalizeSpaces(readText(data, 'description')),
        inStock: data.has('inStock'),
        hypoallergenic: data.has('hypoallergenic'),
        image: readText(data, 'image') || 'images/labrador-800.jpg',
        imageAlt: normalizeSpaces(readText(data, 'imageAlt')) || normalizeSpaces(readText(data, 'title')),
        stats: [],
    };
    return { ok: true, item };
}
export function fillForm(form, item) {
    const entries = Object.entries(item);
    for (const [name, value] of entries) {
        const field = form.elements.namedItem(name);
        if (!field)
            continue;
        if (field instanceof HTMLInputElement) {
            if (field.type === 'checkbox')
                field.checked = Boolean(value);
            else if (field.type === 'radio')
                field.checked = field.value === String(value);
            else
                field.value = value == null ? '' : String(value);
        }
        else if (field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
            field.value = value == null ? '' : String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map