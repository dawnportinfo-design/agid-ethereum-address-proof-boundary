# 5. Verifier Policy Registry

Verifier policies define what proofs a service accepts.

Example:

```text
policy id: policy:delivery:v1
accepted predicates: postal_equivalent_membership, not_revoked, freshness
max age: 30 days
accepted issuers: approved registry root
public signals: policy id, predicate, status, commitment, scoped nullifier
```

Ethereum may publish the hash of this policy. The complete policy can remain
off-chain and be retrieved from a content-addressed or signed registry.

