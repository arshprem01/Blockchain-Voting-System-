// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Voting {
    struct Vote {
        string id;
        string candidateId;
        uint256 timestamp;
        address voter;
    }

    // Array to store all votes for transparency
    Vote[] public votes;

    // Mapping to keep track of who has voted
    mapping(address => bool) public hasVoted;

    // Events to allow off-chain applications to subscribe
    event VoteCast(address indexed voter, string candidateId, uint256 timestamp);

    // Cast a vote for a candidate
    function castVote(string memory _candidateId, string memory _voteId) public {
        require(!hasVoted[msg.sender], "Voter has already cast a vote");
        
        hasVoted[msg.sender] = true;

        Vote memory newVote = Vote({
            id: _voteId,
            candidateId: _candidateId,
            timestamp: block.timestamp * 1000, // Matching JS Date.now()
            voter: msg.sender
        });

        votes.push(newVote);

        emit VoteCast(msg.sender, _candidateId, block.timestamp);
    }

    // Retrieve all votes
    function getAllVotes() public view returns (Vote[] memory) {
        return votes;
    }

    // Check if an address has voted
    function checkVoterHasVoted(address _voter) public view returns (bool) {
        return hasVoted[_voter];
    }
}
