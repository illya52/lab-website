export function formDataToItem(formData, id = null) {
    const text = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');
    const num = (v) => (v === null || v === '' ? null : Number(v));
    return {
        id: id ?? crypto.randomUUID(),
        title: text(formData.get('title')),
        category: text(formData.get('category')),
        weight: num(formData.get('weight')),
        lifespan: num(formData.get('lifespan')),
        addedAt: text(formData.get('addedAt')),
        description: text(formData.get('description')),
        inStock: formData.has('inStock'),
        hypoallergenic: formData.has('hypoallergenic'),
        image: text(formData.get('image')) || 'images/labrador-800.jpg',
        imageAlt: text(formData.get('imageAlt')) || text(formData.get('title')),
        stats: [],
    };
}
export function fillForm(form, item) {
    Object.entries(item).forEach(([name, value]) => {
        const field = form.elements[name];
        if (!field)
            return;
        if (field.type === 'checkbox') {
            field.checked = Boolean(value);
        }
        else if (field.type === 'radio') {
            if (typeof field.value !== 'undefined' && field.value === String(value)) {
                field.checked = true;
            }
        }
        else {
            field.value = value ?? '';
        }
    });
}
//# sourceMappingURL=form-data.js.map