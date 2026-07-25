import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ethereumBoundaryControls,
  ethereumBoundaryThreats,
  threatById,
  threatCoverageReport,
  validateThreatModel,
} from '../src/threat-model.ts';

test('Ethereum boundary threat model has required coverage', () => {
  assert.deepEqual(validateThreatModel(), []);
  assert.ok(ethereumBoundaryThreats.length >= 7);
  assert.ok(ethereumBoundaryControls.includes('address-text-never-on-chain'));
  assert.ok(ethereumBoundaryControls.includes('amt-state-guard'));
});

test('critical threats cover disclosure, stale roots, and weak AMT state', () => {
  const criticalIds = ethereumBoundaryThreats
    .filter((threat) => threat.severity === 'critical')
    .map((threat) => threat.id);

  assert.ok(criticalIds.includes('chain-address-content-disclosure'));
  assert.ok(criticalIds.includes('stale-root-acceptance'));
  assert.ok(criticalIds.includes('amt-uncertainty-hidden-by-proof'));
});

test('threat coverage report requires controls and tests for every threat', () => {
  const report = threatCoverageReport();

  assert.equal(report.total, ethereumBoundaryThreats.length);
  assert.equal(report.missingControls.length, 0);
  assert.equal(report.weakTests.length, 0);
  assert.ok(report.coveredControls.includes('non-claim-disclosure'));
  assert.ok(report.severityCounts.high >= 2);
});

test('threat lookup exposes trust boundary and required tests', () => {
  const threat = threatById('policy-confusion');

  assert.ok(threat);
  assert.match(threat.trustBoundary, /policy registry/);
  assert.ok(threat.requiredTests.includes('policy-predicate-mismatch-rejected'));
  assert.ok(threat.controls.includes('policy-hash-binding'));
});
