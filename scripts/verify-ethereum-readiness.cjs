const fs = require('node:fs');

const plan = JSON.parse(fs.readFileSync('grant-readiness/ethereum-workpackages.json', 'utf8'));

if (plan.schemaVersion !== 'agid-ethereum-workpackages-v0.1') {
  throw new Error('Unexpected Ethereum workpackage schema version.');
}

if (plan.budgetPolicy !== 'milestone-based-no-fixed-public-ceiling') {
  throw new Error('Ethereum readiness must avoid unsupported fixed ceiling claims.');
}

if (plan.proposalTextPolicy !== 'applicant-written') {
  throw new Error('Ethereum readiness must not encourage generated application text.');
}

const packages = plan.workPackages;
if (!Array.isArray(packages) || packages.length < 7) {
  throw new Error('Expected at least 7 Ethereum work packages.');
}

const requiredIds = new Set([
  'eth-wp1-boundary-release',
  'eth-wp2-public-signal-profile',
  'eth-wp3-nullifier-revocation-freshness',
  'eth-wp4-proof-profile-registry',
  'eth-wp5-circuit-readiness',
  'eth-wp6-wallet-app-integration',
  'eth-wp7-security-review',
]);

for (const item of packages) {
  requiredIds.delete(item.id);
  if (!['initial', 'initial-or-follow-up', 'follow-up', 'later-hardening'].includes(item.phase)) {
    throw new Error(`Work package ${item.id} has invalid phase.`);
  }
  for (const key of ['id', 'title', 'publicGood', 'ethereumFit']) {
    if (typeof item[key] !== 'string' || item[key].length < 8) {
      throw new Error(`Work package ${item.id ?? '<missing>'} has weak ${key}.`);
    }
  }
  for (const key of ['repos', 'deliverables', 'verification']) {
    if (!Array.isArray(item[key]) || item[key].length === 0) {
      throw new Error(`Work package ${item.id} has no ${key}.`);
    }
  }
  if (item.independentValue !== true) {
    throw new Error(`Work package ${item.id} must be independently useful.`);
  }
}

if (requiredIds.size > 0) {
  throw new Error(`Missing required work package(s): ${Array.from(requiredIds).join(', ')}`);
}

console.log(`Verified Ethereum readiness plan with ${packages.length} work package(s).`);

