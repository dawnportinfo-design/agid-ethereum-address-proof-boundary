import { createHash } from 'node:crypto';

export function sha256Hex(input: string): `0x${string}` {
  return `0x${createHash('sha256').update(input).digest('hex')}`;
}

export function policyHash(policy: unknown): `0x${string}` {
  return sha256Hex(JSON.stringify(policy));
}

