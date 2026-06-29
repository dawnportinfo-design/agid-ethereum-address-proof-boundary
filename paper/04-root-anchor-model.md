# 4. Root Anchor Model

An Ethereum anchor is a public commitment to an off-chain state.

```text
root = H(registry version, issuer set, revocation set, freshness checkpoint, policy id)
```

The chain records the root and metadata. Verifiers use the root to check that a
proof bundle refers to a known registry or policy version.

The anchor does not reveal the address, candidate set, recipient, or private
proof witness.

