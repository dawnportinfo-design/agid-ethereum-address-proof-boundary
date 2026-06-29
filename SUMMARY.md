# Summary

This repository defines the Ethereum boundary for AGID.

## Design Principle

Ethereum may anchor public commitments and registries. It must not become an
address database.

The correct integration pattern is:

```text
AMT envelope
  -> ZK predicate proof
  -> proof bundle
  -> verifier policy hash
  -> root anchor or registry event
```

## Outputs

- paper chapters;
- JSON schemas;
- TypeScript reference model;
- Solidity interface stubs;
- compatibility tests;
- publication safety scan.

