import assert from 'node:assert/strict';
import test from 'node:test';
import { PageCurtain } from '../src/components/page-transition/PageCurtain.js';

const origin = 'https://madrid82.test';

class TestLink {
    constructor(href) {
        this.href = new URL(href, origin).href;
        this.attribute = href;
    }

    closest = () => this;
    getAttribute = () => this.attribute;
    hasAttribute = () => false;
}

test('fait défiler toute la phrase dans l’ordre et respecte les liens natifs', () => {
    let next;
    const storage = new Map();
    let destination;
    let reducedMotion = false;
    globalThis.Element = TestLink;
    globalThis.location = new URL(origin);
    globalThis.location.assign = (href) => { destination = href; };
    globalThis.document = { querySelector: () => null };
    globalThis.matchMedia = () => ({ matches: reducedMotion });
    globalThis.sessionStorage = { setItem: (key, value) => storage.set(key, value) };
    globalThis.window = {
        dispatchEvent: () => {},
        setTimeout: (callback) => { next = callback; },
    };

    const curtain = new PageCurtain();
    curtain.$refs = { phrase: { textContent: 'Un  projet de projet' } };
    function click(href, options = {}) {
        let prevented = false;
        curtain.handleClick({ button: 0, target: new TestLink(href), ...options,
            preventDefault: () => { prevented = true; } });
        return prevented;
    }

    assert.equal(click('#contenu'), false);
    assert.equal(click('/fiche.pdf'), false);
    assert.equal(click('/contact', { ctrlKey: true }), false);
    reducedMotion = true;
    assert.equal(click('/contact'), false);
    reducedMotion = false;

    assert.equal(click('/contact#message'), true);
    for (const word of ['Un', 'projet', 'de', 'projet']) {
        next();
        assert.equal(curtain.word, word);
    }
    assert.equal(destination, undefined);
    next();
    assert.equal(destination, `${origin}/contact#message`);
    assert.equal(storage.get('madrid82-page-curtain'), `${origin}/contact`);
});
