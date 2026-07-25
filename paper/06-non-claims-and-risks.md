# 6. Non-Claims and Risks

This repository does not claim:

- Ethereum is required for AGID;
- address data should be stored on chain;
- verifier contracts solve address resolution;
- a root anchor proves source data is correct;
- a proof profile is audited simply because it has a registry id;
- global nullifiers are safe.

Key risks:

- public metadata correlation;
- policy hashes becoming de facto tracking tags;
- issuer registry centralization;
- stale roots;
- users misunderstanding root anchors as address verification.

## Threat Model Coverage

The reference threat model covers:

| Threat | Boundary |
| --- | --- |
| chain content disclosure | off-chain proof system to Ethereum event |
| stale root acceptance | root registry to verifier |
| policy confusion | wallet request to verifier policy registry |
| AMT uncertainty hidden by proof validity | AMT resolver to proof request |
| public metadata linkability | public chain to observer |
| issuer registry centralization | issuer registry to root anchor |
| chain reorg or replay | Ethereum chain to off-chain verifier cache |

Each threat has at least two controls and at least two required tests. This
keeps the repository honest: Ethereum anchoring is a public commitment layer,
not a substitute for AMT resolution, issuer review, circuit review, or privacy
analysis.

## Non-Claim Tests

The tests reject public claims that say:

- Ethereum is mandatory for AGID.
- The chain should become an address database.
- A root anchor proves source correctness.
- A profile or registry id implies audit status.
- ZK validity fixes weak AMT resolution.
- One global nullifier is safe for all contexts.
- A policy hash alone prevents tracking.
