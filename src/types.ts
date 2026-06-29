export type AnchorType =
  | 'registry_root'
  | 'revocation_root'
  | 'freshness_root'
  | 'policy_hash'
  | 'proof_profile';

export type PredicateName =
  | 'region_membership'
  | 'quality_threshold'
  | 'consent_scope'
  | 'freshness'
  | 'not_revoked'
  | 'delivery_zone_eligibility'
  | 'anonymous_rate_limit'
  | 'postal_equivalent_membership';

export type EthereumAnchor = {
  schemaVersion: 'agid-ethereum-anchor-v0.1';
  chainId: number;
  anchorType: AnchorType;
  root: `0x${string}`;
  policyHash: `0x${string}`;
  profileId: string;
  createdAt: string;
};

export type VerifierPolicyAnchor = {
  schemaVersion: 'verifier-policy-anchor-v0.1';
  policyId: string;
  policyHash: `0x${string}`;
  acceptedPredicates: readonly PredicateName[];
  maxAgeDays: number;
};

export type ChainSafetyDecision = 'allow_anchor' | 'block_private_content' | 'manual_review';

export type ChainField = {
  name: string;
  value: string;
};
