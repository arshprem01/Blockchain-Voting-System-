
import { Candidate } from '@/utils/candidatesData';
import { Check, Vote } from 'lucide-react';
import { useVoting } from '@/context/VotingContext';
import React from 'react';

interface CandidateCardProps {
  candidate: Candidate;
  index: number;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, index }) => {
  const { selectCandidate, hasVoted, selectedCandidate } = useVoting();
  const isSelected = selectedCandidate?.id === candidate.id;

  return (
    <div
      className={`group relative flex items-center gap-6 p-6 border transition-all duration-500 cursor-pointer ${
        isSelected
          ? 'border-super-accent bg-super-accent/10'
          : 'border-super-text/10 bg-super-bg2 hover:border-super-text/40 hover:bg-super-bg2/80'
      } ${hasVoted ? 'pointer-events-none opacity-60' : ''}`}
      onClick={() => !hasVoted && selectCandidate(candidate)}
    >
      {/* Index Number */}
      <span className="text-[10px] font-bold uppercase tracking-widest text-super-text/30 w-6 shrink-0">
        {String(index + 1).padStart(2, '0')}
      </span>

      {/* Photo - small and contained */}
      <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-super-text/10 group-hover:border-super-accent transition-colors duration-500">
        <img
          src={candidate.image}
          alt={candidate.name}
          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-super-accent font-bold uppercase tracking-widest mb-1">{candidate.party}</p>
        <h3 className="text-xl font-black text-super-text tracking-tight truncate">{candidate.name}</h3>
        <p className="text-[10px] font-bold uppercase tracking-widest text-super-text/40 mt-1">Candidate • 2026 Election</p>
      </div>

      {/* Vote Button */}
      <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
        isSelected
          ? 'bg-super-accent border-super-accent'
          : 'border-super-text/20 group-hover:border-super-accent'
      }`}>
        {isSelected
          ? <Check className="w-4 h-4 text-super-text" />
          : <Vote className="w-4 h-4 text-super-text/40 group-hover:text-super-accent transition-colors duration-500" />
        }
      </div>
    </div>
  );
};

export default CandidateCard;
