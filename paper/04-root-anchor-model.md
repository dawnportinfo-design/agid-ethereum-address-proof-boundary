# 4. Root Anchor Model

An Ethereum anchor is a public commitment to an off-chain state.

```text
root = H(registry version, issuer set, revocation set, freshness checkpoint, policy id)
```

The chain records the root and metadata. Verifiers use the root to check that a
proof bundle refers to a known registry or policy version.

The anchor does not reveal the address, candidate set, recipient, or private
proof witness.

## Fixture Requirements

Root anchor fixtures must include both positive and negative paths:

| Fixture class | Expected result |
| --- | --- |
| registry root with valid policy binding | allowed |
| revocation root with `not_revoked` predicate | allowed |
| stale freshness root | rejected as stale |
| policy hash that does not accept the requested predicate | rejected as policy mismatch |
| proof profile over ambiguous AMT state | rejected by AMT state guard |
| address-shaped chain field | blocked as private content |
| malformed root value | manual review |

The tests are intentionally boundary tests. They do not claim circuit security,
source correctness, issuer trust, or address resolution correctness.
