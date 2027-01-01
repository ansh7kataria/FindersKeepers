import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const digest = p => createHash('sha256').update(readFileSync(new URL(p, import.meta.url))).digest('hex');
const expected = '92d12ad3d6167b0b0f66a488adf8260e5f457b14f8ee749a85638cb620dd0369';
const shipped = digest('../demo/FindersKeepers.html');
assert.equal(shipped, expected, 'The previously tested demo has changed');
assert.equal(digest('../dist/FindersKeepers.html'), shipped, 'The current source does not reproduce the delivered demo');
console.log('Demo SHA-256 matches the tested v1.1 release:', shipped);
