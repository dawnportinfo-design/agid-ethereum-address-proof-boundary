export type NonClaim = {
  id: string;
  statement: string;
  blockedPatterns: readonly RegExp[];
  safeReplacement: string;
};

export const ethereumBoundaryNonClaims: readonly NonClaim[] = [
  nonClaim(
    'ethereum-required',
    'Ethereum is optional infrastructure for anchors and registries, not a requirement for AGID.',
    [/ethereum\s+is\s+required/i, /agid\s+requires\s+ethereum/i],
    'Ethereum may anchor public commitments when an application chooses that trust model.'
  ),
  nonClaim(
    'chain-is-not-address-database',
    'The chain is not an address database.',
    [/store\s+address\s+text\s+on\s+chain/i, /address\s+database\s+on\s+chain/i],
    'The chain may store public roots, policy hashes, and profile identifiers.'
  ),
  nonClaim(
    'root-does-not-prove-source-correctness',
    'A root anchor does not prove that source data is correct.',
    [/root\s+anchor\s+proves\s+source\s+data\s+is\s+correct/i, /root\s+proves\s+the\s+registry\s+is\s+true/i],
    'A root anchor proves that a verifier is referring to a committed off-chain state.'
  ),
  nonClaim(
    'proof-profile-id-is-not-audit',
    'A proof profile id is not an audit result.',
    [/profile\s+id\s+means\s+audited/i, /registry\s+id\s+means\s+audited/i],
    'A profile id names a profile; audit status must be represented separately.'
  ),
  nonClaim(
    'zk-does-not-fix-resolution',
    'ZK validity does not fix weak AMT resolution.',
    [/zk\s+proof\s+fixes\s+address\s+resolution/i, /valid\s+proof\s+means\s+resolved\s+address/i],
    'ZK proofs may only prove predicates over an AMT-safe state.'
  ),
  nonClaim(
    'global-nullifier-not-safe-by-default',
    'Global nullifiers are not safe by default.',
    [/global\s+nullifier\s+is\s+safe/i, /one\s+nullifier\s+for\s+all\s+contexts/i],
    'Nullifiers must be scoped by purpose, verifier policy, and session class.'
  ),
  nonClaim(
    'policy-hash-is-not-unlinkability',
    'A policy hash does not by itself provide unlinkability.',
    [/policy\s+hash\s+guarantees\s+unlinkability/i, /policy\s+hash\s+prevents\s+tracking/i],
    'Policy hashes must be paired with metadata minimization and scoped nullifiers.'
  ),
];

export type ClaimEvaluation = {
  allowed: boolean;
  violatedNonClaims: string[];
  replacements: string[];
};

export function evaluatePublicClaim(claimText: string, nonClaims = ethereumBoundaryNonClaims): ClaimEvaluation {
  const violated = nonClaims.filter((item) => item.blockedPatterns.some((pattern) => pattern.test(claimText)));
  return {
    allowed: violated.length === 0,
    violatedNonClaims: violated.map((item) => item.id),
    replacements: violated.map((item) => item.safeReplacement),
  };
}

export function validateNonClaims(nonClaims = ethereumBoundaryNonClaims): string[] {
  const errors: string[] = [];
  const required = [
    'ethereum-required',
    'chain-is-not-address-database',
    'root-does-not-prove-source-correctness',
    'proof-profile-id-is-not-audit',
    'zk-does-not-fix-resolution',
    'global-nullifier-not-safe-by-default',
    'policy-hash-is-not-unlinkability',
  ];
  const ids = new Set(nonClaims.map((item) => item.id));
  for (const requiredId of required) {
    if (!ids.has(requiredId)) {
      errors.push(`missing-non-claim:${requiredId}`);
    }
  }
  for (const item of nonClaims) {
    if (item.blockedPatterns.length === 0) {
      errors.push(`non-claim-without-pattern:${item.id}`);
    }
    if (item.safeReplacement.length < 16) {
      errors.push(`weak-safe-replacement:${item.id}`);
    }
    const selfEvaluation = evaluatePublicClaim(item.statement, [item]);
    if (!selfEvaluation.allowed) {
      errors.push(`non-claim-statement-blocks-itself:${item.id}`);
    }
  }
  return errors;
}

function nonClaim(id: string, statement: string, blockedPatterns: readonly RegExp[], safeReplacement: string): NonClaim {
  return { id, statement, blockedPatterns, safeReplacement };
}
