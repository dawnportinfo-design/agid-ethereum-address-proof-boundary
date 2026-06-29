# 1. Problem Statement

AGID needs a way to interoperate with public verification ecosystems without
turning addresses into public chain data.

The problem is to define a boundary:

```text
What can be anchored publicly?
What must stay private?
What can a verifier contract check?
What must remain in AMT, ZK, country data, or off-chain audit?
```

The answer is not "put addresses on Ethereum." The answer is "anchor only
public roots and policy identifiers while keeping address resolution and proof
witnesses off chain."

