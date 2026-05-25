# 🗳️ Secure Blockchain Voting System
### AI Face Recognition + Ethereum Smart Contract + Slot Booking

A production-grade Web3 voting platform that enforces a **three-step gated flow**: voters must book a slot, pass biometric face verification, and then cast a cryptographically signed vote on the Ethereum Sepolia testnet.

---

## 🏗️ System Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌────────────────────────┐
│  Slot Booking   │────▶│ Face Verification │────▶│   Blockchain Voting    │
│  Node.js/Express│     │   Flask + OpenCV  │     │  React + Solidity/EVM  │
│  Port 3000      │     │   Port 5000       │     │  Port 8080 (Vite)      │
└─────────────────┘     └──────────────────┘     └────────────────────────┘
         │                       │                           │
         ▼                       ▼                           ▼
   voters.json           data/faces_data.pkl        Sepolia Testnet
   slots.json            data/voting_records.json   Contract: 0x791d...E103A
   validVoterIds.json    data/photos/<id>.jpg
```

**Security chain:** Each step is cryptographically enforced — you cannot vote without a backend-signed authorization, and authorization is only granted after confirmed face verification.

---

## 🔒 Security Model

| Layer | Mechanism |
|-------|-----------|
| Voter Whitelist | `validVoterIds.json` — only approved IDs can book |
| Slot Gating | Voters must book a slot before accessing face verification |
| Biometric Gate | Flask backend notifies Node.js after successful face match + liveness blink |
| Authorize Gate | `/slots/authorize` only signs if `faceVerifiedVoters.has(voterId)` |
| Smart Contract | `castVote()` requires `ecrecover` signature from admin signer key |
| Anti-double vote | Flask `voting_records.json` + on-chain duplicate prevention |

---

## 📁 Project Structure

```
Voting_Main/
├── Slot Booking/backend/        # Node.js/Express REST API (port 3000)
│   ├── server.js                # All routes + whitelist + face-verified gate
│   ├── validVoterIds.json       # Approved voter ID whitelist ← edit this
│   ├── voters.json              # Booked slot records
│   └── slots.json               # Slot availability data
│
├── AI face reognition/          # Python Flask face service (port 5000)
│   ├── app.py                   # Routes: /register, /verify, /photo/<id>
│   └── utils/
│       ├── face_recognition.py  # Capture 51 frames, save to pickle + photo
│       └── face_verification.py # Verify face + blink, notify Node.js
│
├── Voting system using blockchain/  # React + TypeScript frontend (port 8080)
│   ├── src/pages/
│   │   ├── SlotBooking.tsx      # Step 1: Book a slot
│   │   ├── FaceVerification.tsx # Step 2: Register & verify face
│   │   ├── Index.tsx            # Step 3: Cast vote (candidate list)
│   │   └── Results.tsx          # Live blockchain results with bar chart
│   ├── src/utils/blockchainService.ts  # Ethers.js + Sepolia integration
│   └── vite.config.ts           # Proxy: /api/slots → :3000, /api/face → :5000
│
└── SmartContract/               # Hardhat + Solidity
    ├── contracts/Voting.sol     # ecrecover-based signature verification
    ├── scripts/deploy.js        # Deployment script
    └── deployed.json            # Contract address after deployment
```

---

## 🚀 Running Locally

### Prerequisites
- Node.js v18+
- Python 3.11+
- A webcam (for real face verification)
- MetaMask browser extension + Sepolia ETH

### 1. Slot Booking Backend
```bash
cd "Slot Booking/backend"
npm install
# Add ADMIN_PRIVATE_KEY to .env (must match smart contract deployer)
npm start               # Runs on port 3000
```

### 2. Face Recognition Backend
```bash
cd "AI face reognition"
pip install flask flask-cors opencv-python numpy requests
python app.py           # Runs on port 5000
```

### 3. Frontend (React)
```bash
cd "Voting system using blockchain"
npm install
npm run dev             # Runs on port 8080
```

Open `http://localhost:8080` — all three backends must be running simultaneously.

---

## 🗳️ Voting Flow

```
1. Enter 10-digit Voter ID  →  Must be in validVoterIds.json
2. Book a time slot         →  One of 12 hourly slots (6 AM – 7 PM, max 50/slot)
3. Register face (1st time) →  Desktop camera window captures 51 frames
4. Verify face + blink      →  Must blink for liveness detection
5. Flask notifies Node.js   →  POST /slots/face-verified marks voter as biometric-cleared
6. Cast vote                →  MetaMask signs; backend signs with ADMIN_PRIVATE_KEY
7. Smart contract validates →  ecrecover checks admin signature, records vote immutably
8. View results             →  /results page pulls live tallies from Sepolia
```

---

## ➕ Adding New Voter IDs

Edit `Slot Booking/backend/validVoterIds.json`:
```json
{
  "validVoterIds": [
    "1234567890",
    "9699204864",
    "NEW_ID_HERE"
  ]
}
```
Then restart the Node.js backend.

---

## 📊 Smart Contract

- **Network:** Ethereum Sepolia Testnet
- **Address:** `0x791d0DCBd839432D10d5340383A9461cD93E103A`
- **Key function:** `castVote(candidateId, signature)` — verifies ECDSA signature from admin signer before recording vote
- **View on Etherscan:** [Sepolia Etherscan](https://sepolia.etherscan.io/address/0x791d0DCBd839432D10d5340383A9461cD93E103A)

---

## ⚠️ Environment Variables

`Slot Booking/backend/.env`:
```
ADMIN_PRIVATE_KEY=0x<your_deployer_private_key>
PORT=3000
```

`SmartContract/.env`:
```
PRIVATE_KEY=0x<your_deployer_private_key>
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/<your_alchemy_key>
ADMIN_SIGNER_ADDRESS=0x<your_public_address>
```

---

## 🔮 Future Roadmap

| Priority | Enhancement |
|----------|-------------|
| 🔴 High | Replace OpenCV desktop window with browser webcam capture (WebRTC) |
| 🔴 High | Switch from Haar Cascade to ArcFace/Dlib deep embeddings |
| 🟡 Medium | Persist `faceVerifiedVoters` to disk (survives server restart) |
| 🟡 Medium | Rate-limit `/slots/authorize` to prevent brute force |
| 🟢 Low | Deploy to Ethereum Mainnet / Polygon for real elections |
| 🟢 Low | Zero-knowledge proofs for voter privacy |

---

## 📄 License

Research prototype — not suitable for real elections without significant production hardening.