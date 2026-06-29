# 3. On-Chain / Off-Chain Boundary

## On-Chain Eligible

- registry root;
- revocation root;
- freshness root;
- verifier policy hash;
- proof profile id;
- issuer registry id;
- event timestamp and chain id;
- domain-separated nullifier when policy explicitly allows it.

## Off-Chain Required

- address text;
- personal delivery records;
- private coordinates;
- witness material;
- signing or proof-only secret material;
- delivery instructions;
- QR payloads;
- hotel or PMS data.

## Rule

If a field helps a courier find a person, room, phone, entrance, or private
delivery point directly, it does not belong on chain.
