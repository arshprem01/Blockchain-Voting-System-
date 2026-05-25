// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Voting {
    struct Vote {
        string id;
        string candidateId;
        uint256 timestamp;
        address voter;
    }

    Vote[] public votes;
    mapping(address => bool) public hasVoted;

    // The backend's public address that signs authorization tokens
    address public adminSigner;

    event VoteCast(address indexed voter, string candidateId, uint256 timestamp);

    constructor(address _adminSigner) {
        adminSigner = _adminSigner;
    }

    function castVote(
        string memory _candidateId, 
        string memory _voteId, 
        bytes memory signature
    ) public {
        require(!hasVoted[msg.sender], "Voter has already cast a vote");

        // Hash the voter's address to verify authorization
        bytes32 messageHash = keccak256(abi.encodePacked(msg.sender));
        bytes32 ethSignedMessageHash = getEthSignedMessageHash(messageHash);

        // Verify the signature is from the trusted admin backend
        require(recoverSigner(ethSignedMessageHash, signature) == adminSigner, "Unauthorized: Failed biometric verification signature");

        hasVoted[msg.sender] = true;

        Vote memory newVote = Vote({
            id: _voteId,
            candidateId: _candidateId,
            timestamp: block.timestamp * 1000, // Matching JS Date.now() format
            voter: msg.sender
        });

        votes.push(newVote);

        emit VoteCast(msg.sender, _candidateId, block.timestamp);
    }

    function getAllVotes() public view returns (Vote[] memory) {
        return votes;
    }

    function checkVoterHasVoted(address _voter) public view returns (bool) {
        return hasVoted[_voter];
    }

    // Standard string prep for ethereum signed messages
    function getEthSignedMessageHash(bytes32 _messageHash) public pure returns (bytes32) {
        return keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", _messageHash));
    }

    // Recover the signer address from the signature
    function recoverSigner(bytes32 _ethSignedMessageHash, bytes memory _signature) public pure returns (address) {
        (bytes32 r, bytes32 s, uint8 v) = splitSignature(_signature);
        return ecrecover(_ethSignedMessageHash, v, r, s);
    }

    // Split signature into r, s, v components
    function splitSignature(bytes memory sig) public pure returns (bytes32 r, bytes32 s, uint8 v) {
        require(sig.length == 65, "Invalid signature length");

        assembly {
            // first 32 bytes, after the length prefix
            r := mload(add(sig, 32))
            // second 32 bytes
            s := mload(add(sig, 64))
            // final byte (first byte of the next 32 bytes)
            v := byte(0, mload(add(sig, 96)))
        }
    }
}
