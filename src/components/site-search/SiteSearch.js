function normalize(text) {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * Résume le texte indexé lorsqu'une page ne fournit pas de description.
 * @param {string | null | undefined} content Texte indexé de la page.
 * @returns {string} Extrait en texte brut.
 */
function searchExcerpt(content) {
    const text = (content ?? '').replace(/\s+/gu, ' ').trim();
    if (text.length <= 160) return text;
    return `${text.slice(0, 160).replace(/\s+\S*$/u, '')}…`;
}

async function fetchJson(url, signal) {
    const response = await fetch(url, { signal, credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) throw new Error(`Search index HTTP ${response.status}`);
    return response.json();
}

async function loadDocuments(signal) {
    const previewUrl = document.querySelector('meta[name="tilty-search-preview"]')?.content;
    if (previewUrl) {
        const preview = await fetchJson(previewUrl, signal);
        if (preview.success === false) throw new Error('Search preview unavailable');
        return preview.body.searchPreview.documents;
    }

    // Vite place le script compilé dans assets/, un niveau sous la racine du site.
    const manifestPath = import.meta.env.DEV ? '/tilty-search/manifest.json' : '../tilty-search/manifest.json';
    const manifestUrl = new URL(manifestPath, import.meta.url);
    const manifest = await fetchJson(manifestUrl, signal);
    const language = manifest.languages.find(item => item.locale === document.documentElement.lang);
    return language ? fetchJson(new URL(language.file, manifestUrl), signal) : [];
}

async function loadThumbnail(url, signal) {
    if (new URL(url).origin !== location.origin) return '';

    const response = await fetch(url, { signal, mode: 'same-origin', cache: 'no-store' });
    if (!response.ok) return '';

    // Le contenu du template reste inerte, y compris les ressources de la page.
    const page = document.createElement('template');
    page.innerHTML = await response.text();
    const meta = page.content.querySelector('meta[property="og:image"]')?.content;
    const original = meta && URL.canParse(meta, response.url) ? new URL(meta, response.url) : null;
    const photos = Array.from(page.content.querySelectorAll('main img[src]:not([src=""]):not([src^="data:"])'),
        photo => photo.getAttribute('src'));
    // L'original Open Graph peut être privé dans l'aperçu Tilty.
    const rendition = original?.pathname.length > 1 && photos.find(src => src.includes(original.pathname));
    const source = rendition || meta || photos[0];
    if (!source || !URL.canParse(source, response.url)) return '';

    const image = new URL(source, response.url);
    return ['https:', 'http:'].includes(image.protocol) ? image.href : '';
}

export class SiteSearch {
    query = '';
    status = 'idle';
    documents = [];
    request = null;
    activeUrl = null;
    pointerPosition = null;

    get terms() {
        return normalize(this.query).match(/[\p{L}\p{N}]+/gu) ?? [];
    }

    get results() {
        const terms = this.terms;
        if (!terms.length) return [];

        const titleMatches = [];
        const otherMatches = [];
        for (const document of this.documents) {
            if (terms.every(term => document.heading.includes(term))) titleMatches.push(document);
            else if (terms.every(term => document.text.includes(term))) otherMatches.push(document);
        }
        return titleMatches.concat(otherMatches);
    }

    /** Déplace le focus entre le champ et les liens, qui gardent leur activation native. */
    moveFocus(event, direction, input, list) {
        if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        const links = Array.from(list.querySelectorAll('li > a'));
        if (!links.length) return;

        const index = links.indexOf(event.target);
        const fromInput = event.target === input;
        if (!fromInput && index === -1) return;

        const next = fromInput ? links.at(direction > 0 ? 0 : -1) : links[index + direction] ?? input;
        event.preventDefault();
        this.activeUrl = null;
        next.focus();
    }

    selectResult(result) {
        this.activeUrl = result.url;
        void this.showThumbnail(result);
    }

    clearResult(result) {
        if (this.activeUrl === result.url) this.activeUrl = null;
    }

    /** Un défilement au clavier peut changer la ligne sous une souris immobile. */
    movePointer(event, result) {
        const { pointerType, clientX, clientY, currentTarget: link } = event;
        if (pointerType !== 'mouse' || (this.pointerPosition?.x === clientX && this.pointerPosition?.y === clientY)) return false;

        if (this.activeUrl !== result.url) {
            const focused = link.ownerDocument.activeElement;
            if (focused !== link && focused?.matches('.site-search-result')) link.focus({ preventScroll: true });
            this.selectResult(result);
        }
        return true;
    }

    /** Charge l'aperçu à la première interaction avec le résultat. */
    async showThumbnail(result) {
        if (result.thumbnail !== null) return;
        result.thumbnail = undefined;

        const signal = this.request?.signal;
        try {
            const thumbnail = await loadThumbnail(result.url, signal);
            if (!signal?.aborted) result.thumbnail = thumbnail;
        } catch {
            if (!signal?.aborted) result.thumbnail = '';
        }
    }

    async load() {
        if (this.status === 'ready' || this.status === 'loading') return;

        this.status = 'loading';
        const request = new AbortController();
        this.request = request;

        try {
            const documents = await loadDocuments(request.signal);
            if (request.signal.aborted) return;

            this.documents = documents.flatMap(({ url, name, title, description, content }) => {
                if (!url || !URL.canParse(url, location.href)) return [];
                const destination = new URL(url, location.href);
                if (destination.protocol !== 'https:' && destination.protocol !== 'http:') return [];

                return [{
                    url: destination.href,
                    thumbnail: null,
                    title: (title || name || '').replace(/ — Madrid 82$/u, ''),
                    description: description || searchExcerpt(content),
                    heading: normalize([title, name].join(' ')),
                    text: normalize([title, name, description, content].join(' ')),
                }];
            });
            this.status = 'ready';
        } catch {
            if (!request.signal.aborted) this.status = 'error';
        }
    }

    refresh(open) {
        this.destroy();
        this.activeUrl = null;
        this.documents = [];
        this.status = 'idle';
        if (open) void this.load();
    }

    destroy() {
        this.request?.abort();
    }
}
