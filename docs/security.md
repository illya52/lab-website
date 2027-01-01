# Безпека клієнтської частини

## Джерела даних ззовні

| Джерело                                      | Модуль                                       | Перевірка                                        | Місця виводу                         |
| -------------------------------------------- | -------------------------------------------- | ------------------------------------------------ | ------------------------------------ |
| API (json-server або імітація)               | http-service.ts, mock-service.ts             | isBreed, parseList                               | card.ts, details.ts, seo.ts          |
| Параметри адреси                             | catalog-query.ts, details-page.ts, notice.ts | readCatalogQuery, toSortKey, parsePage, isNotice | форма фільтрів, список, повідомлення |
| id з адреси (вбудований скрипт details.html) | details.html                                 | encodeURIComponent, CSS.escape                   | src зображення, view-transition-name |
| Форми                                        | form-data.ts                                 | form-validation.ts, validators.ts                | попередній перегляд, запити до API   |
| Сховище браузера                             | не використовується                          | —                                                | —                                    |

## Місця виводу

| Місце                              | Спосіб                               |
| ---------------------------------- | ------------------------------------ |
| Назви й описи порід                | textContent, createElement, template |
| Адреси зображень і джерела з даних | toSafeUrl                            |
| Посилання на сторінку деталей      | buildDetailsUrl + toSafeUrl          |
| JSON-LD                            | JSON.stringify у textContent         |

## CSP

Політику додає модуль csp-plugin.ts лише під час збирання: default-src, script-src (із хешами вбудованих скриптів), style-src, img-src, font-src, connect-src, object-src, base-uri, form-action. 'unsafe-inline' та 'unsafe-eval' не використовуються.

## Відомі обмеження

- CSP передається метаданими: GitHub Pages не дозволяє задати заголовок, тому frame-ancestors не діє.
- json-server зберігає дані без перевірки на сервері.

## Lighthouse: Ensure CSP is effective against XSS attacks

(вставити результат аудиту опублікованої версії та рішення щодо кожного зауваження)
