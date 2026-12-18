import assert from 'node:assert/strict';
import test from 'node:test';
import { Web3Form } from '../src/components/web3-form/Web3Form.js';

test('varie le message visible sans choisir une formulation vide', (context) => {
    const options = [
        { textContent: 'Il manque votre message.', hidden: false },
        { textContent: 'Quelques mots suffisent pour commencer.', hidden: true },
        { textContent: '', hidden: true },
        { textContent: 'Dites-nous ce que vous avez en tête.', hidden: true },
    ];
    globalThis.Element = class {
        closest() { return { querySelectorAll: () => options }; }
    };
    context.mock.method(Math, 'random', () => 0.9);

    const event = { target: new Element() };
    Web3Form.prototype.rotateValidationHint(event);
    assert.deepEqual(options.map((option) => option.hidden), [true, true, true, false]);

    Web3Form.prototype.rotateValidationHint(event);
    assert.deepEqual(options.map((option) => option.hidden), [true, false, true, true]);
});
