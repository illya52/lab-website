let favoriteCount = 0;
export function initActions(listEl, counterEl) {
    listEl.addEventListener('click', (event) => {
        const button = event.target.closest('[data-action]');
        if (!button || !listEl.contains(button))
            return;
        const card = button.closest('.card');
        if (!card)
            return;
        if (button.dataset.action === 'favorite') {
            const pressed = button.getAttribute('aria-pressed') === 'true';
            button.setAttribute('aria-pressed', String(!pressed));
            button.textContent = !pressed ? '★ У вибраному' : '☆ У вибране';
            favoriteCount += !pressed ? 1 : -1;
            updateCounter(counterEl);
        }
        else if (button.dataset.action === 'toggle-description') {
            const expanded = button.getAttribute('aria-expanded') === 'true';
            const descId = button.getAttribute('aria-controls');
            const descEl = document.getElementById(descId);
            button.setAttribute('aria-expanded', String(!expanded));
            button.textContent = !expanded ? 'Сховати опис' : 'Показати опис';
            if (descEl)
                descEl.hidden = expanded;
        }
    });
}
function updateCounter(el) {
    if (!el)
        return;
    const forms = { one: 'порода', few: 'породи', many: 'порід', other: 'породи' };
    const word = new Intl.PluralRules('uk-UA').select(favoriteCount) === 'one' ? 'порода'
        : ['few'].includes(new Intl.PluralRules('uk-UA').select(favoriteCount)) ? 'породи' : 'порід';
    el.textContent = `У вибраному: ${favoriteCount} ${word}`;
}
//# sourceMappingURL=actions.js.map