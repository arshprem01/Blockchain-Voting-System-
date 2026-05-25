import { ethers } from "ethers";
import { toast } from "sonner";

export interface Vote {
  id: string;
  candidateId: string;
  timestamp: number;
  transactionHash: string;
}

export interface VoteCount {
  candidateId: string;
  count: number;
}

const CONTRACT_ADDRESS = "0x791d0DCBd839432D10d5340383A9461cD93E103A";

// Standard ABI based on the Voting.sol Smart Contract
const CONTRACT_ABI = [
  "function castVote(string memory _candidateId, string memory _voteId, bytes memory signature) public",
  "function getAllVotes() public view returns (tuple(string id, string candidateId, uint256 timestamp, address voter)[])",
  "function checkVoterHasVoted(address _voter) public view returns (bool)"
];

let provider: ethers.BrowserProvider | null = null;
let signer: ethers.JsonRpcSigner | null = null;
let contract: ethers.Contract | null = null;

// Connect to blockchain via MetaMask
export const connectToBlockchain = async (): Promise<boolean> => {
  if (typeof (window as any).ethereum !== 'undefined') {
    try {
      provider = new ethers.BrowserProvider((window as any).ethereum);
      
      // Request account access
      const accounts = await provider.send("eth_requestAccounts", []);
      
      // Request switch to Sepolia testnet
      const chainId = await provider.send("eth_chainId", []);
      if (chainId !== "0xaa36a7") { // 11155111
        try {
          await provider.send("wallet_switchEthereumChain", [{ chainId: "0xaa36a7" }]);
        } catch (switchError: any) {
          if (switchError.code === 4902) {
            toast.error("Sepolia network hasn't been added to your wallet.");
          }
          return false;
        }
      }

      signer = await provider.getSigner();
      contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      
      console.log('Connected to Sepolia network with account', accounts[0]);
      return true;
    } catch (error) {
      console.error('User denied account access or error details', error);
      toast.error('Could not connect to MetaMask');
      return false;
    }
  } else {
    toast.error('MetaMask is not installed. Please install it to participate.');
    return false;
  }
};

// Cast a real transaction on Sepolia
export const castVote = async (candidateId: string): Promise<Vote> => {
  if (!contract || !signer) throw new Error("Contract not connected. Please connect MetaMask.");
  
  const voteId = Date.now().toString() + '-' + Math.random().toString(36).substring(2, 15);
  
  try {
    toast.info('Requesting cryptographic authorization from backend...');
    
    // Get Voter ID stored during Phase 1
    const voterId = sessionStorage.getItem('voter_flow_id');
    if (!voterId) throw new Error("No Voter ID found. Please go through Slot Booking and Face Verification first.");
    
    const userAddress = await signer.getAddress();
    const SLOTS_API_URL = import.meta.env.VITE_SLOTS_API_URL || '/api/slots';
    
    const authResponse = await fetch(`${SLOTS_API_URL}/authorize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voterId, userAddress })
    });
    
    const authData = await authResponse.json();
    if (authData.status !== 'success') {
        throw new Error(authData.message || "Failed to authorize vote payload.");
    }
    
    const signature = authData.signature;

    toast.info('Initiating transaction. Please confirm in MetaMask...');
    // We pass the signature from the backend into the smart contract now
    const tx = await contract.castVote(candidateId, voteId, signature);
    toast.info('Transaction submitted. Waiting for confirmation on Sepolia...');
    
    // Wait for transaction to be mined
    const receipt = await tx.wait();
    
    const vote: Vote = {
      id: voteId,
      candidateId,
      timestamp: Date.now(),
      transactionHash: receipt.hash
    };
    
    toast.success('Vote successfully recorded on the blockchain!', {
      description: `Transaction hash: ${receipt.hash.substring(0, 10)}...`,
      duration: 5000,
    });
    
    return vote;
  } catch (error: any) {
    console.error('Error casting vote:', error);
    if (error.reason) {
      toast.error(`Transaction failed: ${error.reason}`);
    } else {
      toast.error('Transaction failed or was rejected.');
    }
    throw error;
  }
};

// Retrieve history directly from contract
export const getAllVotes = async (): Promise<Vote[]> => {
  if (!contract) return [];
  
  try {
    const rawVotes = await contract.getAllVotes();
    return rawVotes.map((v: any) => ({
      id: v.id,
      candidateId: v.candidateId,
      timestamp: Number(v.timestamp),
      transactionHash: "0x0" // We'd need to fetch events to get true TX hashes
    }));
  } catch (error) {
    console.error("Error fetching votes:", error);
    return [];
  }
};

// Count votes directly from mapped results
export const getVoteCounts = async (): Promise<VoteCount[]> => {
  try {
    const votes = await getAllVotes();
    const counts: Record<string, number> = {};
    
    votes.forEach(vote => {
      counts[vote.candidateId] = (counts[vote.candidateId] || 0) + 1;
    });
    
    return Object.entries(counts).map(([candidateId, count]) => ({
      candidateId,
      count
    }));
  } catch (error) {
    console.error('Error getting vote counts:', error);
    return [];
  }
};

export const clearAllVotes = async (): Promise<boolean> => {
  toast.error('Cannot clear votes from the immutable blockchain.');
  return false;
};

export const checkIfVoted = async (address: string): Promise<boolean> => {
  if (!contract) return false;
  try {
    return await contract.checkVoterHasVoted(address);
  } catch (error) {
    console.error("Error checking vote status:", error);
    return false;
  }
};

