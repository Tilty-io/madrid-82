import assert from 'node:assert/strict';
import test from 'node:test';
import { Magnetic } from '../src/animations/magnetic/Magnetic.js';

test('oriente la flèche vers la souris sans tour complet et relâche sur écran tactile', () => {
    globalThis.HTMLElement = class {
        getBoundingClientRect() { return { left: 100, top: 100, right: 228, bottom: 142, width: 128, height: 42 }; }
    };
    const magnetic = new Magnetic({ strength: 0.28, maxDistance: 11 });
    const currentTarget = new HTMLElement();
    magnetic.$refs = { arrow: { getBoundingClientRect: () => ({ left: 171, top: 112, width: 18, height: 18 }) } };

    magnetic.attract({ currentTarget, pointerType: 'mouse', clientX: 180, clientY: 70 });
    assert.equal(magnetic.angle, -90);
    assert.equal(magnetic.y, -11);

    magnetic.attract({ currentTarget, pointerType: 'mouse', clientX: 110, clientY: 120 });
    const initialAngle = magnetic.angle;
    magnetic.attract({ currentTarget, pointerType: 'mouse', clientX: 110, clientY: 122 });
    assert.ok(Math.abs(magnetic.angle - initialAngle) < 3);

    magnetic.attract({ currentTarget, pointerType: 'touch', clientX: 180, clientY: 70 });
    assert.equal(magnetic.isActive, false);
    assert.equal(magnetic.x, 0);
    assert.equal(magnetic.y, 0);
    assert.equal(Math.abs(magnetic.angle % 360), 0);

    const nearby = new Magnetic({ strength: 0.28, maxDistance: 11, proximity: 44 });
    nearby.attract({ currentTarget, pointerType: 'mouse', clientX: 164, clientY: 56 });
    assert.equal(nearby.isActive, false);

    nearby.attract({ currentTarget, pointerType: 'mouse', clientX: 164, clientY: 64 });
    assert.ok(nearby.y < 0 && nearby.y > -2);

    nearby.attract({ currentTarget, pointerType: 'mouse', clientX: 164, clientY: 80 });
    assert.ok(nearby.y < -2 && nearby.y > -11);

    nearby.$refs = magnetic.$refs;
    nearby.attract({ pointerType: 'mouse', clientX: 464, clientY: -163 }, currentTarget, 600);
    assert.ok(nearby.isActive && nearby.x > 0);
    assert.equal(nearby.angle, -45);

    nearby.attract({ pointerType: 'mouse', clientX: 829, clientY: 121 }, currentTarget, 600);
    assert.equal(nearby.isActive, false);
});
