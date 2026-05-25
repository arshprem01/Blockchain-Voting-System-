import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("VotingModule", (m) => {
  const adminSigner = process.env.ADMIN_SIGNER_ADDRESS || "0xE23731f15F0887925903EE329ee3384EF73C74fc";
  const voting = m.contract("Voting", [adminSigner]);
  return { voting };
});
