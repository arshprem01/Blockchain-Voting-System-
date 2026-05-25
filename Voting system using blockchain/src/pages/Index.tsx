import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVoting } from "@/context/VotingContext";
import { useVoterFlow } from "@/context/VoterFlowContext";
import CandidateCard from "@/components/CandidateCard";
import VotingConfirmation from "@/components/VotingConfirmation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StepProgress from "@/components/StepProgress";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { ShieldCheck, Info, ArrowRight, CalendarDays, Vote } from "lucide-react";

const Index = () => {
  const { candidates, hasVoted, isLoading } = useVoting();
  const { canVote, voterId } = useVoterFlow();
  const navigate = useNavigate();

  // useEffect(() => {
  //   // If user hasn't completed previous steps, redirect to slot booking
  //   if (!canVote) {
  //     navigate('/slot-booking');
  //   }
  // }, [canVote, navigate]);

  // if (!canVote) return null; // Avoid rendering flash before redirect

  return (
    <div className="min-h-screen flex flex-col bg-super-bg overflow-x-hidden relative">
      <div className="fixed inset-0 z-0 bg-[url('/bg-index.png')] bg-cover bg-center bg-no-repeat opacity-20 mix-blend-multiply pointer-events-none" />
      <div className="relative z-10 flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="min-h-screen w-full flex items-center pt-[80px] pb-24 px-6 md:px-12 relative">
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Typography */}
          <div className="flex flex-col animate-[translate-y-0_1s_cubic-bezier(0.16,1,0.3,1)]">
            <h1 className="text-[15vw] lg:text-[12vw] font-black leading-[0.8] tracking-tighter text-super-text uppercase mb-8">
              SECURE <br />
              YOUR <br />
              <span className="text-super-accent lowercase italic">vote</span>
            </h1>
            <p className="text-2xl text-super-text/70 mb-12 max-w-lg leading-relaxed">
              Step into the future of democracy. Your identity is verified, your slot is booked, and the blockchain awaits your immutable decision.
            </p>
            <div className="flex items-center gap-6">
              <a href="#candidates" className="inline-flex items-center gap-4 border-b-2 border-super-accent pb-2 text-super-text text-xl font-bold uppercase tracking-widest hover:text-super-accent transition-colors duration-500">
                View Candidates
                <ArrowRight className="w-5 h-5" />
              </a>
              <div className="flex items-center gap-2">
                 <ShieldCheck className="h-5 w-5 text-super-accent" />
                 <span className="text-[10px] font-bold uppercase tracking-widest text-super-text/50">ID: {voterId}</span>
              </div>
            </div>
          </div>

          {/* Right: Feature Image & Badge */}
          <div className="relative h-[600px] lg:h-[800px] w-full mt-12 lg:mt-0">
            <div className="absolute inset-0 rounded-[24px] overflow-hidden group">
              <div className="absolute inset-0 bg-super-text/5 z-10"></div>
              <img 
                src="https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=2670&auto=format&fit=crop" 
                alt="Voting Box"
                className="w-full h-full object-cover grayscale transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:grayscale-0 group-hover:scale-[1.08]"
              />
            </div>
            
            {/* Floating Concierge Badge */}
            <div className="absolute -left-12 top-1/4 w-[160px] h-[160px] rounded-full bg-super-accent text-super-text flex flex-col items-center justify-center animate-bounce-slow z-20 shadow-2xl">
              <span className="text-5xl font-black italic">01</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] mt-1">Verified User</span>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-super-bg2 py-32 px-6 md:px-12 border-y border-super-text/5">
        <div className="container mx-auto">
          <h2 className="text-6xl md:text-8xl font-black tracking-tighter text-super-text mb-16 uppercase">
            The Process
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-super-text/10 border border-super-text/10">
            {/* Step 1 */}
            <div className="group p-[40px] transition-colors duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-super-accent">
              <CalendarDays className="w-12 h-12 text-super-accent mb-8 transition-colors duration-1000 group-hover:text-super-text" />
              <h3 className="text-2xl font-bold uppercase tracking-widest text-super-text mb-4">Slot Booking</h3>
              <p className="text-sm leading-relaxed text-super-text/70 group-hover:text-super-text/90">
                You successfully reserved a dedicated time slot to ensure network stability and voting privacy.
              </p>
            </div>
            {/* Step 2 */}
            <div className="group p-[40px] transition-colors duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-super-accent">
              <ShieldCheck className="w-12 h-12 text-super-accent mb-8 transition-colors duration-1000 group-hover:text-super-text" />
              <h3 className="text-2xl font-bold uppercase tracking-widest text-super-text mb-4">Face Match</h3>
              <p className="text-sm leading-relaxed text-super-text/70 group-hover:text-super-text/90">
                Your identity was verified using live facial recognition and liveness blink detection to prevent fraud.
              </p>
            </div>
            {/* Step 3 */}
            <div className="group p-[40px] transition-colors duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-super-accent">
              <Vote className="w-12 h-12 text-super-accent mb-8 transition-colors duration-1000 group-hover:text-super-text" />
              <h3 className="text-2xl font-bold uppercase tracking-widest text-super-text mb-4">Blockchain</h3>
              <p className="text-sm leading-relaxed text-super-text/70 group-hover:text-super-text/90">
                Your vote will be recorded immutably on the decentralized ledger, ensuring absolute transparency.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="candidates" className="py-24 px-6 md:px-12 max-w-4xl mx-auto w-full">
        <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-super-text mb-6 uppercase">
          Elections
        </h2>
        <p className="text-super-text/50 text-sm uppercase tracking-widest font-bold mb-16">2026 — Select a candidate to cast your vote</p>

        {hasVoted && (
          <div className="mb-10 p-6 border-2 border-super-text bg-super-accent text-super-text">
            <h3 className="text-2xl font-black uppercase tracking-widest mb-1">Vote Successfully Cast!</h3>
            <p className="text-sm font-medium opacity-80">Your decision has been securely recorded on the blockchain.</p>
          </div>
        )}
        
        {isLoading ? (
          <div className="flex flex-col gap-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="flex items-center gap-6 p-6 border border-super-text/10 bg-super-bg2">
                <Skeleton className="w-16 h-16 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-6 w-48" />
                </div>
                <Skeleton className="w-10 h-10 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3 mb-24">
            {candidates.map((candidate, index) => (
              <CandidateCard key={candidate.id} candidate={candidate} index={index} />
            ))}
          </div>
        )}
      </section>
      
      <VotingConfirmation />
      <Footer />
      </div>
    </div>
  );
};

export default Index;
