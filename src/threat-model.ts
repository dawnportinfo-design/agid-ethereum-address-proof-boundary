export type ThreatSeverity = 'medium' | 'high' | 'critical';

export type EthereumBoundaryThreat = {
  id: string;
  severity: ThreatSeverity;
  attacker: string;
  asset: string;
  trustBoundary: string;
  scenario: string;
  controls: readonly string[];
  requiredTests: readonly string[];
};

export const ethereumBoundaryControls = [
  'address-text-never-on-chain',
  'witness-never-on-chain',
  'domain-separated-root',
  'policy-hash-binding',
  'proof-profile-binding',
  'revocation-root-check',
  'freshness-root-check',
  'issuer-registry-review',
  'amt-state-guard',
  'nullifier-scope-check',
  'metadata-minimization',
  'event-auditability',
  'reorg-aware-confirmation',
  'non-claim-disclosure',
] as const;

export const ethereumBoundaryThreats: readonly EthereumBoundaryThreat[] = [
  threat(
    'chain-address-content-disclosure',
    'critical',
    'Over-eager integrator',
    'Address text, delivery notes, and witness material',
    'off-chain proof system -> Ethereum event',
    'An application tries to publish more than root and policy metadata.',
    ['address-text-never-on-chain', 'witness-never-on-chain', 'metadata-minimization'],
    ['chain-field-safety-blocks-address-shaped-fields', 'publication-safety-scan']
  ),
  threat(
    'stale-root-acceptance',
    'critical',
    'Verifier using old data',
    'Revocation and freshness roots',
    'root registry -> verifier',
    'A verifier accepts a proof against an expired root after revocation or freshness rotation.',
    ['freshness-root-check', 'revocation-root-check', 'event-auditability'],
    ['stale-freshness-root-rejected', 'revocation-root-fixture-present']
  ),
  threat(
    'policy-confusion',
    'high',
    'Verifier or wallet selecting the wrong policy',
    'Verifier policy hash and proof profile id',
    'wallet request -> verifier policy registry',
    'A proof is checked under a policy that did not authorize the requested predicate.',
    ['policy-hash-binding', 'proof-profile-binding', 'non-claim-disclosure'],
    ['policy-predicate-mismatch-rejected', 'policy-hash-is-deterministic']
  ),
  threat(
    'amt-uncertainty-hidden-by-proof',
    'critical',
    'Issuer or resolver with weak evidence',
    'AMT resolution state and PID boundary',
    'AMT resolver -> proof request',
    'A proof-valid bundle is used to hide unresolved, ambiguous, or disputed AMT state.',
    ['amt-state-guard', 'non-claim-disclosure', 'issuer-registry-review'],
    ['ambiguous-amt-state-rejected', 'non-claim-root-does-not-resolve-addresses']
  ),
  threat(
    'linkability-from-public-metadata',
    'high',
    'Observer correlating events',
    'Policy hashes, profile ids, root timing, and nullifier scope',
    'public chain -> observer',
    'Public metadata is reused across contexts and becomes a tracking handle.',
    ['metadata-minimization', 'nullifier-scope-check', 'domain-separated-root'],
    ['non-claim-policy-hash-not-unlinkability', 'domain-separated-root-fixture']
  ),
  threat(
    'issuer-registry-centralization',
    'medium',
    'Registry maintainer or compromised issuer process',
    'Issuer registry root',
    'issuer registry -> root anchor',
    'A registry root is mistaken for proof that all issuers are trustworthy.',
    ['issuer-registry-review', 'event-auditability', 'non-claim-disclosure'],
    ['non-claim-registry-id-is-not-audit', 'registry-root-fixture-present']
  ),
  threat(
    'chain-reorg-or-domain-replay',
    'high',
    'Cross-chain or replay attacker',
    'Root anchor event and chain id',
    'Ethereum chain -> off-chain verifier cache',
    'A valid-looking anchor from another chain or earlier fork is replayed into the wrong verifier context.',
    ['domain-separated-root', 'reorg-aware-confirmation', 'policy-hash-binding'],
    ['invalid-chain-id-manual-review', 'domain-separated-root-fixture']
  ),
];

export function threatById(id: string, threats = ethereumBoundaryThreats): EthereumBoundaryThreat | undefined {
  return threats.find((item) => item.id === id);
}

export function threatCoverageReport(threats = ethereumBoundaryThreats) {
  const knownControls = new Set(ethereumBoundaryControls);
  const missingControls: string[] = [];
  const weakTests: string[] = [];
  const severityCounts = { medium: 0, high: 0, critical: 0 };

  for (const threatItem of threats) {
    severityCounts[threatItem.severity] += 1;
    if (threatItem.controls.length < 2) {
      missingControls.push(`weak-control-count:${threatItem.id}`);
    }
    for (const control of threatItem.controls) {
      if (!knownControls.has(control as (typeof ethereumBoundaryControls)[number])) {
        missingControls.push(`unknown-control:${threatItem.id}:${control}`);
      }
    }
    if (threatItem.requiredTests.length < 2) {
      weakTests.push(`weak-test-count:${threatItem.id}`);
    }
  }

  return {
    total: threats.length,
    severityCounts,
    missingControls,
    weakTests,
    coveredControls: [...new Set(threats.flatMap((item) => item.controls))].sort(),
  };
}

export function validateThreatModel(threats = ethereumBoundaryThreats): string[] {
  const errors: string[] = [];
  const requiredThreats = [
    'chain-address-content-disclosure',
    'stale-root-acceptance',
    'policy-confusion',
    'amt-uncertainty-hidden-by-proof',
    'linkability-from-public-metadata',
    'issuer-registry-centralization',
    'chain-reorg-or-domain-replay',
  ];
  const ids = new Set(threats.map((item) => item.id));
  for (const required of requiredThreats) {
    if (!ids.has(required)) {
      errors.push(`missing-threat:${required}`);
    }
  }

  const report = threatCoverageReport(threats);
  errors.push(...report.missingControls);
  errors.push(...report.weakTests);
  if (report.severityCounts.critical < 2) {
    errors.push('critical-threat-coverage-too-low');
  }
  if (!report.coveredControls.includes('non-claim-disclosure')) {
    errors.push('non-claim-control-missing');
  }
  return errors;
}

function threat(
  id: string,
  severity: ThreatSeverity,
  attacker: string,
  asset: string,
  trustBoundary: string,
  scenario: string,
  controls: readonly string[],
  requiredTests: readonly string[]
): EthereumBoundaryThreat {
  return { id, severity, attacker, asset, trustBoundary, scenario, controls, requiredTests };
}
