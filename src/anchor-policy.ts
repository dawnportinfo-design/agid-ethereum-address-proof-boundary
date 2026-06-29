import type { AnchorType, ChainField, ChainSafetyDecision, EthereumAnchor, PredicateName, VerifierPolicyAnchor } from './types.ts';

const forbiddenFieldPatterns = [
  /address/i,
  /recipient/i,
  /phone/i,
  /email/i,
  /room/i,
  /unit/i,
  /coordinate/i,
  /witness/i,
  /private/i,
  /qr/i,
  /payload/i,
];

export function isAnchorTypeAllowed(anchorType: AnchorType): boolean {
  return ['registry_root', 'revocation_root', 'freshness_root', 'policy_hash', 'proof_profile'].includes(anchorType);
}

export function decideChainFieldSafety(fields: ChainField[]): ChainSafetyDecision {
  for (const field of fields) {
    const combined = `${field.name}:${field.value}`;
    if (forbiddenFieldPatterns.some((pattern) => pattern.test(combined))) {
      return 'block_private_content';
    }
  }
  return 'allow_anchor';
}

export function validateEthereumAnchor(anchor: EthereumAnchor): ChainSafetyDecision {
  if (!Number.isInteger(anchor.chainId) || anchor.chainId < 1) {
    return 'manual_review';
  }
  if (!isAnchorTypeAllowed(anchor.anchorType)) {
    return 'manual_review';
  }
  if (!/^0x[a-fA-F0-9]{64}$/.test(anchor.root) || !/^0x[a-fA-F0-9]{64}$/.test(anchor.policyHash)) {
    return 'manual_review';
  }
  return decideChainFieldSafety([
    { name: 'profileId', value: anchor.profileId },
    { name: 'anchorType', value: anchor.anchorType },
  ]);
}

export function policyAcceptsPredicate(policy: VerifierPolicyAnchor, predicate: PredicateName): boolean {
  return policy.acceptedPredicates.includes(predicate);
}

