export const MAX_STAGGER = 8;
export function staggerIndex(index) {
    return Math.max(0, Math.min(index, MAX_STAGGER));
}
export function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function canUseViewTransitions() {
    return typeof document.startViewTransition === 'function' && !prefersReducedMotion();
}
export async function updateWithTransition(update) {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    const transition = document.startViewTransition(update);
    await transition.finished;
}
export function setTransitionName(image, id) {
    image.style.viewTransitionName = `item-${CSS.escape(id)}`;
}
//# sourceMappingURL=motion.js.map