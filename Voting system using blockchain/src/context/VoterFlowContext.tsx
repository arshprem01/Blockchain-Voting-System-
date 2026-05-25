import React, { createContext, useContext, useState, ReactNode } from 'react';

interface VoterFlowState {
  voterId: string;
  slotBooked: boolean;
  bookedSlotTime: string;
  faceVerified: boolean;
  canVote: boolean;
}

interface VoterFlowContextType extends VoterFlowState {
  setVoterId: (id: string) => void;
  completeSlotBooking: (slotTime: string) => void;
  completeFaceVerification: () => void;
  resetFlow: () => void;
}

const VoterFlowContext = createContext<VoterFlowContextType | undefined>(undefined);

export const VoterFlowProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [voterId, setVoterIdState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('voter_flow_id') || '';
    }
    return '';
  });
  const [slotBooked, setSlotBooked] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('voter_flow_slot_booked') === 'true';
    }
    return false;
  });
  const [bookedSlotTime, setBookedSlotTime] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('voter_flow_slot_time') || '';
    }
    return '';
  });
  const [faceVerified, setFaceVerified] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('voter_flow_face_verified') === 'true';
    }
    return false;
  });

  const canVote = slotBooked && faceVerified;

  const setVoterId = (id: string) => {
    setVoterIdState(id);
    sessionStorage.setItem('voter_flow_id', id);
  };

  const completeSlotBooking = (slotTime: string) => {
    setSlotBooked(true);
    setBookedSlotTime(slotTime);
    sessionStorage.setItem('voter_flow_slot_booked', 'true');
    sessionStorage.setItem('voter_flow_slot_time', slotTime);
  };

  const completeFaceVerification = () => {
    setFaceVerified(true);
    sessionStorage.setItem('voter_flow_face_verified', 'true');
  };

  const resetFlow = () => {
    setVoterIdState('');
    setSlotBooked(false);
    setBookedSlotTime('');
    setFaceVerified(false);
    sessionStorage.removeItem('voter_flow_id');
    sessionStorage.removeItem('voter_flow_slot_booked');
    sessionStorage.removeItem('voter_flow_slot_time');
    sessionStorage.removeItem('voter_flow_face_verified');
  };

  return (
    <VoterFlowContext.Provider
      value={{
        voterId,
        slotBooked,
        bookedSlotTime,
        faceVerified,
        canVote,
        setVoterId,
        completeSlotBooking,
        completeFaceVerification,
        resetFlow,
      }}
    >
      {children}
    </VoterFlowContext.Provider>
  );
};

export const useVoterFlow = (): VoterFlowContextType => {
  const context = useContext(VoterFlowContext);
  if (context === undefined) {
    throw new Error('useVoterFlow must be used within a VoterFlowProvider');
  }
  return context;
};
