# Ethereum High-Tier Readiness Roadmap

This roadmap prepares AGID's Ethereum-facing work for a high-impact Ethereum
Foundation ESP Wishlist or RFP opportunity.

It is not an application text. It is a readiness artifact for scope, milestones,
evidence, verification, and safety boundaries.

## Funding Strategy

Ethereum ESP currently routes financial support through Wishlist items and
Requests for Proposals. A high-tier AGID proposal should therefore be scoped as
an Ethereum public-good deliverable with clear milestones rather than as a
general AGID product.

Recommended framing:

```text
Privacy-preserving address proof infrastructure for Ethereum ecosystems
without placing address content on chain.
```

## Primary Proposal Package

**Recommended package:** Ethereum Address Proof Boundary and ZK Address
Predicate Public-Good Profile.

Why this first:

- It has a clear Ethereum boundary: roots, verifier policies, proof profile
  identifiers, and registry anchors.
- It does not require Ethereum for AGID itself.
- It makes on-chain/off-chain separation testable.
- It can be reviewed independently from the full AGID application.
- It supports later circuit, formal verification, wallet, and registry work.

## Work Packages

The machine-readable plan is in
[`ethereum-workpackages.json`](ethereum-workpackages.json).

| ID | Package | Target |
| --- | --- | --- |
| `eth-wp1-boundary-release` | Ethereum boundary schemas, events, and non-claims | Initial RFP/Wishlist |
| `eth-wp2-public-signal-profile` | Public-signal safety and verifier policy profile | Initial RFP/Wishlist |
| `eth-wp3-nullifier-revocation-freshness` | Nullifier, revocation, and freshness root model | Initial or follow-up |
| `eth-wp4-proof-profile-registry` | Open proof profile and policy registry | Follow-up |
| `eth-wp5-circuit-readiness` | Circuit relation specs and audit checklist | Follow-up |
| `eth-wp6-wallet-app-integration` | Wallet and proof-request UX without address disclosure | Follow-up |
| `eth-wp7-security-review` | Threat model, independent review prep, and release hardening | Later hardening |

## Ethereum Public-Good Fit

AGID should be framed as:

- a reusable public-signal and policy profile;
- an example of Ethereum as a root and registry layer, not a data dump;
- infrastructure for selective disclosure and verifier policies;
- a bridge between real-world address claims and Ethereum ecosystems that
  preserves off-chain privacy boundaries.

## Required Evidence Before Applying

- Passing local and CI verification.
- A tagged release of this boundary repository.
- A matching ZK Address Predicates release that consumes the same policy and
  predicate vocabulary.
- A demo using the no-postcode AGID to postal-equivalent to proof request path.
- A threat model covering replay, linkability, stale roots, issuer trust,
  policy confusion, and registry downgrade risk.
- A circuit-readiness matrix that separates relation definitions, public
  inputs, off-chain witness fields, audit status, and non-claims.

## Review Red Flags To Avoid

- Suggesting address content belongs on chain.
- Claiming audited circuit security before external review.
- Presenting AGID as requiring Ethereum.
- Hiding AMT resolution uncertainty behind proof validity.
- Mixing the full commercial AGID app into the public-good boundary package.

## Definition of High-Tier Readiness

AGID reaches high-tier Ethereum readiness when:

1. The boundary package is independently useful to Ethereum builders.
2. On-chain content is limited to roots, policies, profile identifiers, and
   registry metadata.
3. Every claim has a test, schema, fixture, or documented non-claim.
4. ZK Address Predicates can consume the same proof profile vocabulary.
5. Security risks are written as verifier-facing failure modes.
6. The first milestone can ship without waiting for production circuits.

