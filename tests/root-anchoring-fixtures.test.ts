import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateRootAnchorFixture,
  rootAnchorFixtureSummary,
  rootAnchoringFixtures,
  validateRootAnchoringFixtures,
} from '../src/root-anchoring-fixtures.ts';

test('root anchoring fixtures cover all anchor types and decisions', () => {
  assert.deepEqual(validateRootAnchoringFixtures(), []);

  const anchorTypes = new Set(rootAnchoringFixtures.map((fixture) => fixture.anchor.anchorType));
  for (const requiredType of ['registry_root', 'revocation_root', 'freshness_root', 'policy_hash', 'proof_profile']) {
    assert.ok(anchorTypes.has(requiredType as never), requiredType);
  }
});

test('accepted registry and revocation fixtures are allowed', () => {
  const accepted = rootAnchoringFixtures.filter((fixture) =>
    ['registry-root-accepted', 'revocation-root-accepted'].includes(fixture.id)
  );

  assert.equal(accepted.length, 2);
  for (const fixture of accepted) {
    assert.equal(evaluateRootAnchorFixture(fixture), 'allow_anchor', fixture.id);
  }
});

test('stale root, policy mismatch, and ambiguous AMT state are rejected', () => {
  const expectations = new Map([
    ['freshness-root-stale-rejected', 'reject_stale_root'],
    ['policy-hash-predicate-mismatch-rejected', 'reject_policy_mismatch'],
    ['proof-profile-ambiguous-amt-rejected', 'reject_non_verified_amt_state'],
  ]);

  for (const [id, expected] of expectations) {
    const fixture = rootAnchoringFixtures.find((candidate) => candidate.id === id);
    assert.ok(fixture, id);
    assert.equal(evaluateRootAnchorFixture(fixture), expected);
  }
});

test('address-shaped chain fields and malformed roots do not pass', () => {
  const fieldLeak = rootAnchoringFixtures.find((fixture) => fixture.id === 'profile-id-with-address-shaped-content-blocked');
  const malformed = rootAnchoringFixtures.find((fixture) => fixture.id === 'malformed-root-manual-review');

  assert.ok(fieldLeak);
  assert.ok(malformed);
  assert.equal(evaluateRootAnchorFixture(fieldLeak), 'block_private_content');
  assert.equal(evaluateRootAnchorFixture(malformed), 'manual_review');
});

test('root anchor fixture summary separates allowed and rejected fixtures', () => {
  const summary = rootAnchorFixtureSummary();

  assert.equal(summary.total, rootAnchoringFixtures.length);
  assert.equal(summary.allowed, 2);
  assert.equal(summary.rejected, rootAnchoringFixtures.length - 2);
  assert.ok(summary.decisions.some((item) => item.decision === 'reject_stale_root'));
});
