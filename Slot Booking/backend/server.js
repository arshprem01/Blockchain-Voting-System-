require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');
const app = express();
const port = process.env.PORT || 3000;

// Enable CORS for all origins in development
app.use(cors());
app.use(express.json());

// Ensure the slots.json path is correct
const slotsFilePath = path.join(__dirname, 'slots.json');
const votersFilePath = path.join(__dirname, 'voters.json');
const validVoterIdsFilePath = path.join(__dirname, 'validVoterIds.json');

// Load approved voter IDs whitelist
let validVoterIds = new Set();
try {
    const raw = JSON.parse(fs.readFileSync(validVoterIdsFilePath, 'utf8'));
    validVoterIds = new Set(raw.validVoterIds.map(String));
    console.log(`Loaded ${validVoterIds.size} approved voter IDs`);
} catch (e) {
    console.warn('No validVoterIds.json found – all voter IDs will be accepted.');
}

// In-memory set of voters who have PASSED face verification this session
// The Python Flask backend calls POST /slots/face-verified to mark this
const faceVerifiedVoters = new Set();

// Load or initialize slots and voters
let slots;
let voterBookings = {};

try {
    if (fs.existsSync(slotsFilePath)) {
        slots = JSON.parse(fs.readFileSync(slotsFilePath, 'utf8'));
    } else {
        slots = Array(12).fill().map((_, i) => {
            const startHour = i + 6;
            const endHour = startHour + 1;
            const startTime = `${startHour % 12 || 12}:00 ${startHour < 12 ? 'AM' : 'PM'}`;
            const endTime = `${endHour % 12 || 12}:00 ${endHour < 12 ? 'AM' : 'PM'}`;
            return {
                time: `${startTime} to ${endTime}`,
                booked: 0,
                voters: []
            };
        });
        fs.writeFileSync(slotsFilePath, JSON.stringify(slots, null, 2));
    }

    if (fs.existsSync(votersFilePath)) {
        voterBookings = JSON.parse(fs.readFileSync(votersFilePath, 'utf8'));
    }
    
    console.log('Data loaded successfully');
} catch (error) {
    console.error('Error loading data:', error);
    slots = [];
    voterBookings = {};
}

function saveData() {
    try {
        fs.writeFileSync(slotsFilePath, JSON.stringify(slots, null, 2));
        fs.writeFileSync(votersFilePath, JSON.stringify(voterBookings, null, 2));
        console.log('Data saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving data:', error);
        return false;
    }
}

app.get('/slots/check-booking/:voterId', (req, res) => {
    try {
        const voterId = req.params.voterId;
        
        // Whitelist check
        if (validVoterIds.size > 0 && !validVoterIds.has(voterId)) {
            return res.status(403).json({ status: 'invalid', message: 'Voter ID not recognized. Please contact the election office.' });
        }
        console.log('Checking booking for:', voterId);
        
        if (voterBookings[voterId]) {
            const bookedSlot = slots.find(s => s.time === voterBookings[voterId]);
            if (bookedSlot) {
                res.json({
                    status: 'found',
                    time: bookedSlot.time,
                    booked: bookedSlot.booked
                });
                return;
            }
        }
        
        res.json({ status: 'not_found', message: 'No booking found' });
    } catch (error) {
        console.error('Error checking booking:', error);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
});

app.post('/slots/book', (req, res) => {
    try {
        const { time, voterId } = req.body;
        console.log('Booking attempt:', { time, voterId });

        // Whitelist check
        if (validVoterIds.size > 0 && !validVoterIds.has(voterId)) {
            return res.status(403).json({ status: 'error', message: 'Voter ID not recognized. Please contact the election office.' });
        }

        // Remove previous booking if exists
        if (voterBookings[voterId]) {
            const oldSlot = slots.find(s => s.time === voterBookings[voterId]);
            if (oldSlot) {
                oldSlot.booked -= 1;
                oldSlot.voters = oldSlot.voters.filter(v => v !== voterId);
            }
        }

        const slot = slots.find(s => s.time === time);
        if (slot && slot.booked < 50) {
            slot.booked += 1;
            slot.voters.push(voterId);
            voterBookings[voterId] = time;
            
            if (saveData()) {
                console.log(`Booked slot ${time} for voter ${voterId}`);
                res.json({ status: 'success', message: 'Slot booked successfully' });
            } else {
                res.status(500).json({ status: 'error', message: 'Error saving booking' });
            }
        } else {
            res.status(400).json({ status: 'error', message: 'Slot not available' });
        }
    } catch (error) {
        console.error('Error booking slot:', error);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
});

// Called by Python Flask after successful face verification
app.post('/slots/face-verified', (req, res) => {
    try {
        const { voterId } = req.body;
        if (!voterId) return res.status(400).json({ status: 'error', message: 'voterId is required' });
        faceVerifiedVoters.add(String(voterId));
        console.log(`Face verification confirmed for voter: ${voterId}`);
        res.json({ status: 'success', message: 'Face verification recorded' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
});

app.post('/slots/authorize', async (req, res) => {
    try {
        const { voterId, userAddress } = req.body;
        console.log('Authorization request for:', voterId, userAddress);

        if (!voterBookings[voterId]) {
            return res.status(401).json({ status: 'error', message: 'Voter has not booked a slot' });
        }

        // Critical: only authorize if face verification was completed
        if (!faceVerifiedVoters.has(String(voterId))) {
            return res.status(403).json({ status: 'error', message: 'Face verification not completed. Please verify your identity first.' });
        }

        const privateKey = process.env.ADMIN_PRIVATE_KEY;
        if (!privateKey) {
            console.error("ADMIN_PRIVATE_KEY is not configured in .env");
            return res.status(500).json({ status: 'error', message: 'Server configuration error' });
        }

        const wallet = new ethers.Wallet(privateKey);
        
        // Hash the user's Ethereum address to match the Solidity contract
        const messageHash = ethers.solidityPackedKeccak256(['address'], [userAddress]);
        
        // Sign the raw bytes of the hash
        const signature = await wallet.signMessage(ethers.getBytes(messageHash));

        console.log(`Successfully authorized vote for address ${userAddress}`);
        res.json({ status: 'success', signature });
    } catch (error) {
        console.error('Error generating authorization:', error);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
});

app.get('/slots', (req, res) => {
  try {
    console.log('Sending slots data:', slots.length, 'slots');
    res.json(slots);
  } catch (error) {
    console.error('Error getting slots:', error);
    res.status(500).json({ status: 'error', message: 'Server error' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});
