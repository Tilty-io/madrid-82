import assert from 'node:assert/strict';
import test from 'node:test';
import { ColorTheme } from '../src/components/color-theme/ColorTheme.js';

test('les boutons partagent le thème et le mémorisent', (t) => {
    const storage = new Map();
    const root = { dataset: { theme: 'light' } };
    Object.assign(globalThis, {
        document: { documentElement: root },
        window: { localStorage: { getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) } },
    });
    t.after(() => {
        delete globalThis.document;
        delete globalThis.window;
    });

    const footer = new ColorTheme();
    const menu = new ColorTheme();
    footer.init();
    menu.init();

    footer.toggle();
    assert.equal(menu.isDark, true);
    assert.equal(root.dataset.theme, 'dark');
    assert.equal(new ColorTheme().isDark, true);

    menu.toggle();
    assert.equal(footer.isDark, false);
    assert.equal(root.dataset.theme, 'light');
    assert.equal(storage.get('starter-zero-color-theme'), 'light');
});
