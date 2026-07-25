import { validateEthereumAnchor, policyAcceptsPredicate } from './anchor-policy.ts';
import type { ChainSafetyDecision, EthereumAnchor, PredicateName, VerifierPolicyAnchor } from './types.ts';

export type RootAnchorFixtureDecision =
  | ChainSafetyDecision
  | 'reject_stale_root'
  | 'reject_policy_mismatch'
  | 'reject_non_verified_amt_state';

export type RootAnchorFixture = {
  id: string;
  anchor: EthereumAnchor;
  policy?: VerifierPolicyAnchor;
  predicate?: PredicateName;
  observedAt: string;
  maxRootAgeDays: number;
  amtState: 'verified' | 'partial' | 'ambiguous' | 'unresolved' | 'deprecated';
  expectedDecision: RootAnchorFixtureDecision;
};

const rootA = '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' as const;
const rootB = '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' as const;
const rootC = '0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc' as const;
const rootD = '0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd' as const;
const rootE = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee' as const;
const policyA = '0x1111111111111111111111111111111111111111111111111111111111111111' as const;
const policyB = '0x2222222222222222222222222222222222222222222222222222222222222222' as const;

export const deliveryPolicyAnchor: VerifierPolicyAnchor = {
  schemaVersion: 'verifier-policy-anchor-v0.1',
  policyId: 'policy:delivery:v1',
  policyHash: policyA,
  acceptedPredicates: ['postal_equivalent_membership', 'freshness', 'not_revoked', 'delivery_zone_eligibility'],
  maxAgeDays: 30,
};

export const rootAnchoringFixtures: readonly RootAnchorFixture[] = [
  fixture('registry-root-accepted', 'registry_root', rootA, policyA, '2026-06-29T00:00:00.000Z', {
    predicate: 'postal_equivalent_membership',
    expectedDecision: 'allow_anchor',
  }),
  fixture('revocation-root-accepted', 'revocation_root', rootB, policyA, '2026-06-29T00:00:00.000Z', {
    predicate: 'not_revoked',
    expectedDecision: 'allow_anchor',
  }),
  fixture('freshness-root-stale-rejected', 'freshness_root', rootC, policyA, '2026-05-01T00:00:00.000Z', {
    predicate: 'freshness',
    expectedDecision: 'reject_stale_root',
  }),
  fixture('policy-hash-predicate-mismatch-rejected', 'policy_hash', rootD, policyA, '2026-06-29T00:00:00.000Z', {
    predicate: 'quality_threshold',
    expectedDecision: 'reject_policy_mismatch',
  }),
  fixture('proof-profile-ambiguous-amt-rejected', 'proof_profile', rootE, policyA, '2026-06-29T00:00:00.000Z', {
    predicate: 'delivery_zone_eligibility',
    amtState: 'ambiguous',
    expectedDecision: 'reject_non_verified_amt_state',
  }),
  {
    ...fixture('profile-id-with-address-shaped-content-blocked', 'registry_root', rootA, policyA, '2026-06-29T00:00:00.000Z', {
      predicate: 'postal_equivalent_membership',
      expectedDecision: 'block_private_content',
    }),
    anchor: {
      ...baseAnchor('registry_root', rootA, policyA, '2026-06-29T00:00:00.000Z'),
      profileId: 'recipientAddress:do-not-publish',
    },
  },
  {
    ...fixture('malformed-root-manual-review', 'registry_root', '0x1234' as `0x${string}`, policyB, '2026-06-29T00:00:00.000Z', {
      predicate: 'postal_equivalent_membership',
      expectedDecision: 'manual_review',
    }),
  },
];

export function evaluateRootAnchorFixture(anchorFixture: RootAnchorFixture): RootAnchorFixtureDecision {
  const baseDecision = validateEthereumAnchor(anchorFixture.anchor);
  if (baseDecision !== 'allow_anchor') {
    return baseDecision;
  }
  if (anchorFixture.amtState !== 'verified') {
    return 'reject_non_verified_amt_state';
  }
  if (anchorFixture.policy && anchorFixture.predicate && !policyAcceptsPredicate(anchorFixture.policy, anchorFixture.predicate)) {
    return 'reject_policy_mismatch';
  }
  if (isRootStale(anchorFixture.anchor.createdAt, anchorFixture.observedAt, anchorFixture.maxRootAgeDays)) {
    return 'reject_stale_root';
  }
  return 'allow_anchor';
}

export function rootAnchorFixtureSummary(fixtures = rootAnchoringFixtures) {
  const decisions = fixtures.map((item) => ({ id: item.id, decision: evaluateRootAnchorFixture(item) }));
  return {
    total: fixtures.length,
    allowed: decisions.filter((item) => item.decision === 'allow_anchor').length,
    rejected: decisions.filter((item) => item.decision !== 'allow_anchor').length,
    decisions,
  };
}

export function validateRootAnchoringFixtures(fixtures = rootAnchoringFixtures): string[] {
  const errors: string[] = [];
  const requiredTypes = new Set(['registry_root', 'revocation_root', 'freshness_root', 'policy_hash', 'proof_profile']);
  const seenTypes = new Set(fixtures.map((item) => item.anchor.anchorType));
  for (const requiredType of requiredTypes) {
    if (!seenTypes.has(requiredType as EthereumAnchor['anchorType'])) {
      errors.push(`missing-anchor-type:${requiredType}`);
    }
  }

  const requiredDecisions = new Set<RootAnchorFixtureDecision>([
    'allow_anchor',
    'block_private_content',
    'manual_review',
    'reject_stale_root',
    'reject_policy_mismatch',
    'reject_non_verified_amt_state',
  ]);
  const seenDecisions = new Set<RootAnchorFixtureDecision>();
  for (const item of fixtures) {
    const decision = evaluateRootAnchorFixture(item);
    seenDecisions.add(decision);
    if (decision !== item.expectedDecision) {
      errors.push(`unexpected-decision:${item.id}:${decision}:expected:${item.expectedDecision}`);
    }
  }
  for (const requiredDecision of requiredDecisions) {
    if (!seenDecisions.has(requiredDecision)) {
      errors.push(`missing-decision:${requiredDecision}`);
    }
  }
  return errors;
}

function fixture(
  id: string,
  anchorType: EthereumAnchor['anchorType'],
  root: `0x${string}`,
  policyHash: `0x${string}`,
  createdAt: string,
  options: Partial<Pick<RootAnchorFixture, 'predicate' | 'amtState' | 'expectedDecision'>> = {}
): RootAnchorFixture {
  return {
    id,
    anchor: baseAnchor(anchorType, root, policyHash, createdAt),
    policy: deliveryPolicyAnchor,
    predicate: options.predicate,
    observedAt: '2026-06-30T00:00:00.000Z',
    maxRootAgeDays: 30,
    amtState: options.amtState ?? 'verified',
    expectedDecision: options.expectedDecision ?? 'allow_anchor',
  };
}

function baseAnchor(
  anchorType: EthereumAnchor['anchorType'],
  root: `0x${string}`,
  policyHash: `0x${string}`,
  createdAt: string
): EthereumAnchor {
  return {
    schemaVersion: 'agid-ethereum-anchor-v0.1',
    chainId: 1,
    anchorType,
    root,
    policyHash,
    profileId: 'agid-proof-profile-v0.1',
    createdAt,
  };
}

function isRootStale(createdAt: string, observedAt: string, maxRootAgeDays: number): boolean {
  const created = Date.parse(createdAt);
  const observed = Date.parse(observedAt);
  if (!Number.isFinite(created) || !Number.isFinite(observed)) {
    return true;
  }
  const ageMs = observed - created;
  return ageMs > maxRootAgeDays * 24 * 60 * 60 * 1000;
}
