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

export class SiteSearch {
    query = '';
    status = 'idle';
    documents = [];
    request = null;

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
        this.documents = [];
        this.status = 'idle';
        if (open) void this.load();
    }

    destroy() {
        this.request?.abort();
    }
}
