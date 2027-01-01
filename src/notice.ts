export const NOTICES = {
    created: 'Позицію додано',
    updated: 'Позицію оновлено',
    deleted: 'Позицію видалено',
} as const;

export type Notice = keyof typeof NOTICES;

export function isNotice(value: string | null): value is Notice {
    return value !== null && value in NOTICES;
}

export function readNotice(params: URLSearchParams): Notice | null {
    const raw = params.get('notice');
    return isNotice(raw) ? raw : null;
}
