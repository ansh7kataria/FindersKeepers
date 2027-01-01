import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const digest = p => createHash('sha256').update(readFileSync(new URL(p, import.meta.url))).digest('hex');
const expected = 'a54147f10f13b58bade2d7403966d4eaf4cecadb0f8efadc44a737dfe5f2aefa';
const shipped = digest('../demo/FindersKeepers.html');
assert.equal(shipped, expected, 'The previously tested demo has changed');
assert.equal(digest('../dist/FindersKeepers.html'), shipped, 'The current source does not reproduce the delivered demo');
console.log('Demo SHA-256 matches the tested v1.1 release:', shipped);
