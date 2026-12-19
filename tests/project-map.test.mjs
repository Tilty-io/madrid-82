import assert from 'node:assert/strict';
import test from 'node:test';
import { readProjectMapPin } from '../src/components/map/ProjectMap.js';

test('les repères acceptent les coordonnées décimales et zéro', () => {
    assert.deepEqual(readProjectMapPin({ latitude: '40,4168', longitude: '-3.7038', name: ' Madrid ' }), {
        lngLat: [-3.7038, 40.4168],
        name: 'Madrid',
    });
    assert.deepEqual(readProjectMapPin({ latitude: '0', longitude: '0' })?.lngLat, [0, 0]);
});

test('les repères écartent les coordonnées absentes et hors limites', () => {
    assert.equal(readProjectMapPin({ latitude: '', longitude: '0' }), null);
    assert.equal(readProjectMapPin({ latitude: 'NaN', longitude: '0' }), null);
    assert.equal(readProjectMapPin({ latitude: '90', longitude: '0' }), null);
    assert.equal(readProjectMapPin({ latitude: '0', longitude: '-181' }), null);
});
