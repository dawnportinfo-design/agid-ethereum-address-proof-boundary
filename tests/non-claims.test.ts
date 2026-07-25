import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ethereumBoundaryNonClaims,
  evaluatePublicClaim,
  validateNonClaims,
} from '../src/non-claims.ts';

test('non-claims registry is structurally valid', () => {
  assert.deepEqual(validateNonClaims(), []);
  assert.ok(ethereumBoundaryNonClaims.length >= 7);
});

test('Ethereum-required and chain-database claims are rejected', () => {
  const required = evaluatePublicClaim('AGID requires Ethereum for every deployment.');
  const database = evaluatePublicClaim('This creates an address database on chain.');

  assert.equal(required.allowed, false);
  assert.ok(required.violatedNonClaims.includes('ethereum-required'));
  assert.equal(database.allowed, false);
  assert.ok(database.violatedNonClaims.includes('chain-is-not-address-database'));
});

test('root, registry, and ZK overclaims are rejected', () => {
  const sourceCorrectness = evaluatePublicClaim('A root anchor proves source data is correct.');
  const auditClaim = evaluatePublicClaim('The registry id means audited.');
  const zkResolution = evaluatePublicClaim('A valid proof means resolved address.');

  assert.deepEqual(sourceCorrectness.violatedNonClaims, ['root-does-not-prove-source-correctness']);
  assert.deepEqual(auditClaim.violatedNonClaims, ['proof-profile-id-is-not-audit']);
  assert.deepEqual(zkResolution.violatedNonClaims, ['zk-does-not-fix-resolution']);
});

test('metadata and nullifier overclaims are rejected with safe replacements', () => {
  const nullifier = evaluatePublicClaim('One nullifier for all contexts is safe.');
  const policyHash = evaluatePublicClaim('Policy hash prevents tracking.');

  assert.equal(nullifier.allowed, false);
  assert.ok(nullifier.replacements[0].includes('scoped by purpose'));
  assert.equal(policyHash.allowed, false);
  assert.ok(policyHash.replacements[0].includes('metadata minimization'));
});

test('careful boundary claim is allowed', () => {
  const result = evaluatePublicClaim('Ethereum may anchor public commitments when the application chooses that trust model.');

  assert.equal(result.allowed, true);
  assert.deepEqual(result.violatedNonClaims, []);
});
