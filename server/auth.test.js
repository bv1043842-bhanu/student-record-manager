import test from 'node:test';import assert from 'node:assert/strict';import {hashPassword,verifyPassword,makeToken,digest,tokenFrom,sameOrigin} from './security.js';
test('password hash and verification',()=>{const h=hashPassword('example-long-password');assert.notEqual(h,hashPassword('example-long-password'));assert.ok(verifyPassword('example-long-password',h));assert.ok(!verifyPassword('wrong',h));});
test('session tokens',()=>{const t=makeToken();assert.equal(t.length,64);assert.equal(tokenFrom({headers:{cookie:`session=${t}`}}),t);assert.notEqual(t,digest(t));});
test('origin check',()=>{assert.ok(sameOrigin({headers:{origin:'https://example.com',host:'example.com'}}));assert.ok(!sameOrigin({headers:{origin:'https://evil.com',host:'example.com'}}));});
