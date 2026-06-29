import assert from 'node:assert/strict';
import test from 'node:test';
import { decideChainFieldSafety, policyAcceptsPredicate, validateEthereumAnchor } from '../src/anchor-policy.ts';
import { policyHash } from '../src/hash.ts';

const root = '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' as const;
const hash = '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' as const;

test('valid root anchor is allowed', () => {
  assert.equal(validateEthereumAnchor({
    schemaVersion: 'agid-ethereum-anchor-v0.1',
    chainId: 1,
    anchorType: 'registry_root',
    root,
    policyHash: hash,
    profileId: 'agid-proof-profile-v0.1',
    createdAt: '2026-06-29T00:00:00.000Z',
  }), 'allow_anchor');
});

test('chain field safety blocks private content shaped fields', () => {
  assert.equal(decideChainFieldSafety([
    { name: 'policyHash', value: hash },
    { name: 'recipientAddress', value: 'hidden' },
  ]), 'block_private_content');
});

test('verifier policy anchor checks accepted predicates', () => {
  const policy = {
    schemaVersion: 'verifier-policy-anchor-v0.1' as const,
    policyId: 'policy:delivery:v1',
    policyHash: hash,
    acceptedPredicates: ['postal_equivalent_membership', 'freshness', 'not_revoked'] as const,
    maxAgeDays: 30,
  };

  assert.equal(policyAcceptsPredicate(policy, 'postal_equivalent_membership'), true);
  assert.equal(policyAcceptsPredicate(policy, 'delivery_zone_eligibility'), false);
});

test('policy hash is deterministic and chain-shaped', () => {
  assert.match(policyHash({ policyId: 'policy:delivery:v1', maxAgeDays: 30 }), /^0x[a-f0-9]{64}$/);
  assert.equal(policyHash({ a: 1 }), policyHash({ a: 1 }));
});

