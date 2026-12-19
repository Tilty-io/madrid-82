import assert from 'node:assert/strict';
import test from 'node:test';
import { SiteSearch } from '../src/components/site-search/SiteSearch.js';

test('classe les titres en premier et efface les documents quand la session change', async ({ mock }) => {
    globalThis.document = { querySelector: () => ({ content: '/api/search-preview' }) };
    globalThis.location = { href: 'https://example.test/preview' };

    const preview = documents => Response.json({ body: { searchPreview: { documents } } });
    const documents = [
        { url: '/studio', title: 'Le studio', content: 'Réhabilitation à Madrid' },
        { url: '/madrid', title: 'Réhabilitation — Madrid' },
        { url: 'javascript:void(0)', title: 'Réhabilitation — Madrid' },
    ];
    const fetchPreview = mock.method(globalThis, 'fetch', async () => preview(documents));

    const search = new SiteSearch();
    await search.load();
    assert.equal(fetchPreview.mock.calls[0].arguments[0], '/api/search-preview');
    search.query = 'MADRID rehabilitation';
    assert.deepEqual(search.results.map(result => result.url), [
        'https://example.test/madrid', 'https://example.test/studio',
    ]);
    search.query = 'Madrid musée';
    assert.deepEqual(search.results, []);

    let respond;
    fetchPreview.mock.mockImplementation(() => new Promise(resolve => { respond = resolve; }));
    search.refresh(true);
    const pending = search.request;
    assert.deepEqual(search.documents, []);
    search.refresh(false);
    assert.equal(pending.signal.aborted, true);
    respond(preview(documents));
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(search.documents, []);
    assert.equal(search.status, 'idle');
});
