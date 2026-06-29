# 2. Compatibility with the AGID Stack

Ethereum compatibility is downstream of the AGID proof stack.

```text
Address Morphism Theory
  -> AMT envelope
  -> ZK Address Predicates
  -> proof bundle
  -> interoperability contract
  -> Ethereum anchor or verifier policy registry
```

## AMT Boundary

AMT decides referent safety, ambiguity, quality, lineage, and PID lifecycle.
Ethereum must not decide address resolution.

## ZK Boundary

ZK Address Predicates proves scoped claims. Ethereum may verify public proof
signals or root membership, but it must not receive proof witnesses.

## Interoperability Contract Boundary

`agid-interoperability-contracts` defines the shared field names and fixture
shape. This repository maps those fields to Ethereum-safe anchors.

