import { Link, useLocation } from "react-router-dom";
import { Vote, BarChart3, CalendarDays, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVoting } from "@/context/VotingContext";
import { useVoterFlow } from "@/context/VoterFlowContext";

const Navbar = () => {
  const { isAdmin } = useVoting();
  const { canVote, slotBooked } = useVoterFlow();
  const location = useLocation();

  const navLinkClass = (path: string) => `
    text-[10px] uppercase tracking-[0.2em] font-bold transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]
    ${location.pathname === path ? 'text-super-accent' : 'text-super-text hover:text-super-accent'}
  `;
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-[80px] bg-[rgba(253,248,243,0.8)] backdrop-blur-xl border-b border-black/5">
      <div className="container h-full mx-auto px-6 flex items-center justify-between">
        {/* Left: Brand */}
        <div className="flex items-center gap-2">
          <Link to="/" className="text-xl font-black uppercase tracking-tighter text-super-text">
            SUPER VOTE
          </Link>
        </div>
        
        {/* Center: Links */}
        <div className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
          <Link to="/slot-booking" className={navLinkClass("/slot-booking")}>
            Slot Booking
          </Link>
          
          <Link 
            to="/face-verification" 
            className={navLinkClass("/face-verification")}
          >
            Face Verify
          </Link>

          <Link 
            to="/" 
            className={navLinkClass("/")}
          >
            Cast Vote
          </Link>

          <Link to="/results" className={navLinkClass("/results")}>
            Results
          </Link>
        </div>

        {/* Right: CTA */}
        <div>
          <Link 
            to="/results" 
            className="inline-flex items-center justify-center rounded-full bg-super-accent text-super-text text-[10px] uppercase font-black tracking-[0.2em] px-8 py-3 transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105"
          >
            {isAdmin ? 'Results' : 'Admin'}
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
