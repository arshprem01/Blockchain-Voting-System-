import { ethers } from "ethers";
import fs from "fs";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  const rpcUrl = process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org";
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) throw new Error("PRIVATE_KEY is not defined in .env");

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);

  const adminSigner = process.env.ADMIN_SIGNER_ADDRESS || "0xE23731f15F0887925903EE329ee3384EF73C74fc";
  
  const artifactPath = "./artifacts/contracts/Voting.sol/Voting.json";
  if (!fs.existsSync(artifactPath)) throw new Error("Contract not compiled. Please run 'npx hardhat compile' first.");
  
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
  
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  
  console.log("Deploying Voting contract to Sepolia testnet...");
  console.log("Using Admin Signer Address:", adminSigner);
  
  const contract = await factory.deploy(adminSigner);
  
  const address = await contract.getAddress();
  console.log("Waiting for block confirmations...");
  await contract.waitForDeployment();
  
  console.log("====================================================");
  console.log("Voting contract successfully deployed!");
  console.log("Contract Address:", address);
  console.log("====================================================");
  fs.writeFileSync("deployed.json", JSON.stringify({ address }));
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
