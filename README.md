# AGID Ethereum Address Proof Boundary

AGID Ethereum Address Proof Boundary defines how AGID can interoperate with
Ethereum-style ecosystems without placing address content on chain.

For Ethereum high-tier public-good readiness, read
[`grant-readiness/ethereum-high-tier-roadmap.md`](grant-readiness/ethereum-high-tier-roadmap.md).

This repository is intentionally a boundary repository. It is not a claim that
AGID requires Ethereum, nor that private address data should be stored on any
blockchain.

## Core Claim

Ethereum is useful for:

- anchoring roots;
- publishing verifier policy registries;
- recording revocation or freshness checkpoints;
- coordinating open-source proof profiles;
- funding and reviewing public-good infrastructure.

Ethereum is not suitable for:

- storing address text;
- storing personal delivery records;
- storing private location data;
- storing proof witnesses;
- making global address resolution decisions.

## Repository Relationship

```text
address-morphism-theory
  -> referents, ambiguity, PID, lineage, safe resolution

zk-address-predicates
  -> address predicates and proof bundles

agid-interoperability-contracts
  -> shared schemas, types, and vectors

agid-ethereum-address-proof-boundary
  -> Ethereum registry anchors, verifier policy IDs, event shapes, and non-claims
```

## What Goes On Chain

Only public, non-address content may be anchored:

- registry root;
- revocation root;
- freshness root;
- verifier policy hash;
- proof profile id;
- issuer registry id;
- event metadata with no private address content.

## Ethereum Boundary Test Focus

The reference tests now cover:

- threat model coverage for disclosure, stale roots, policy confusion, AMT
  uncertainty, metadata linkability, issuer registry centralization, and replay;
- root anchoring fixtures for registry, revocation, freshness, policy, and proof
  profile anchors;
- negative fixtures for stale roots, predicate-policy mismatch, ambiguous AMT
  state, malformed roots, and address-shaped chain fields;
- non-claims tests that reject overstatements about Ethereum, root anchors,
  profile ids, ZK validity, nullifiers, and policy hashes.

## What Must Stay Off Chain

- address text;
- personal delivery records;
- private coordinates;
- proof witnesses;
- signing or proof-only secret material;
- delivery instructions;
- hotel guest records;
- raw QR payloads.

## Quick Start

```bash
npm install
npm run verify
```

Verification is local-only.

## License

- Code and schemas: MIT.
- Papers and documentation: CC BY 4.0, see `LICENSE-PAPERS.md`.
