// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice Boundary-only interface for AGID proof anchors.
/// @dev Implementations MUST NOT store address text, recipient data, private
/// coordinates, witness material, or raw QR payloads.
interface IAgidAddressProofRegistry {
    event RootAnchored(
        bytes32 indexed root,
        bytes32 indexed policyHash,
        string profileId,
        uint256 chainId,
        uint256 createdAt
    );

    event PolicyRegistered(
        string indexed policyId,
        bytes32 indexed policyHash,
        string profileId,
        uint256 createdAt
    );

    function anchorRoot(bytes32 root, bytes32 policyHash, string calldata profileId) external;

    function registerPolicy(string calldata policyId, bytes32 policyHash, string calldata profileId) external;
}

