# Сайт-резюме Анастасії Лупашиної

Чистий HTML, CSS і JavaScript. Без бекенду й без залежностей.

## Як викласти на Vercel

1. Створи репозиторій на GitHub і завантаж туди вміст цієї папки.
2. На vercel.com натисни Add New, Project і вибери цей репозиторій.
3. Натисни Deploy. Налаштування вже є у `vercel.json`.

Адреса сайту сама потрапляє в canonical, Open Graph і sitemap.
Після підключення власного домену зроби Redeploy, щоб адреса оновилась.

На іншому хостингу: `SITE_URL=https://твій-домен node build.mjs`, потім виклади папку `dist`.

Після запуску додай сайт у Google Search Console і надішли `sitemap.xml`.

## Де що лежить

- `site/index.html` - тексти, посилання, SEO
- `site/style.css` - кольори денної та вечірньої версій (на початку файлу) та стилі
- `site/main.js` - шапка, день і вечір, гуртожиток, скарбничка, кімната з хобі, мапа мрій
- тексти хобі й мрій: розділи `room` і `dream` у `site/index.html`
- `site/img` - фото у трьох розмірах і картинка для соцмереж

## Як змінити резюме

Тексти лежать у `cv/cv-uk.html` і `cv/cv-en.html`. Відкрий файл у Chrome, натисни Друк, Зберегти як PDF,
увімкни фон і збережи в `site/cv` під тією самою назвою.

## Як додати скріншоти проєктів

Збережи їх у WebP шириною до 1400 px у `site/img` і встав у блок `project-text`:

```html
<img src="img/webdorm.webp" width="1400" height="875" loading="lazy" decoding="async" alt="Кабінет студента у WebDorm" style="width:100%;height:auto;border-radius:12px">
```
