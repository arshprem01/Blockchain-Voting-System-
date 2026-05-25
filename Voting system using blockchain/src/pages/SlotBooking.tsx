import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVoterFlow } from "@/context/VoterFlowContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StepProgress from "@/components/StepProgress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CalendarDays, Clock, Users, ArrowRight, ShieldCheck, AlertCircle, Fingerprint } from "lucide-react";
import { toast } from "sonner";

const SLOTS_API_URL = import.meta.env.VITE_SLOTS_API_URL || '/api/slots';

interface Slot {
  time: string;
  booked: number;
  voters: string[];
}

const SlotBooking = () => {
  const [voterIdInput, setVoterIdInput] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  
  const { voterId, setVoterId, completeSlotBooking, slotBooked, bookedSlotTime } = useVoterFlow();
  const navigate = useNavigate();

  useEffect(() => {
    if (voterId) {
      setVoterIdInput(voterId);
      checkExistingBooking(voterId);
    }
  }, []);

  const fetchSlots = async () => {
    setIsLoadingSlots(true);
    setError(null);
    try {
      const response = await fetch(SLOTS_API_URL);
      if (!response.ok) throw new Error('Failed to fetch slots');
      const data = await response.json();
      setSlots(data);
    } catch (err) {
      console.error(err);
      setError("Could not load available time slots. Please try again later.");
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const checkExistingBooking = async (id: string) => {
    setIsChecking(true);
    try {
      const response = await fetch(`${SLOTS_API_URL}/check-booking/${id}`);
      const data = await response.json();
      
      if (data.status === 'invalid') {
        setError(data.message || 'Voter ID not recognized. Please contact the election office.');
        return;
      } else if (data.status === 'found') {
        completeSlotBooking(data.time);
        toast.success(`You already have a slot booked for ${data.time}`);
      } else if (!slotBooked) {
        fetchSlots();
      }
    } catch (err) {
      console.error(err);
      fetchSlots(); 
    } finally {
      setIsChecking(false);
    }
  };

  const handleIdentify = (e: React.FormEvent) => {
    e.preventDefault();
    if (voterIdInput.length !== 10 || !/^\d+$/.test(voterIdInput)) {
      toast.error("Please enter a valid 10-digit Voter ID");
      return;
    }
    
    setVoterId(voterIdInput);
    checkExistingBooking(voterIdInput);
  };

  const bookSlot = async (time: string) => {
    if (!voterId) return;
    
    setIsBooking(true);
    try {
      const response = await fetch(`${SLOTS_API_URL}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ time, voterId })
      });
      
      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        completeSlotBooking(time);
        toast.success("Slot booked successfully!");
        
        setTimeout(() => {
          navigate('/face-verification');
        }, 1500);
      } else {
        toast.error(data.message || "Failed to book slot");
        fetchSlots(); 
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while booking slot");
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-super-bg text-super-text overflow-x-hidden transition-colors duration-1000 relative">
      <div className="fixed inset-0 z-0 bg-[url('/bg-slot.png')] bg-cover bg-center bg-no-repeat opacity-40 mix-blend-multiply pointer-events-none" />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        
        <main className="flex-1 container py-[120px] max-w-7xl mx-auto px-6 md:px-12 animate-[translate-y-0_1s_cubic-bezier(0.16,1,0.3,1)]">
          <div className="mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-super-bg2 text-super-text text-[10px] uppercase tracking-widest font-bold mb-6 border border-super-text/10">
              <ShieldCheck className="w-4 h-4 text-super-accent" /> Secure Gateway
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 uppercase text-super-text">
              Identity &<br/>Allocation
            </h1>
            <p className="text-xl text-super-text/70 max-w-2xl leading-relaxed">
              Step 1: Authenticate your universal voter ID and secure your dedicated time slot on the network.
            </p>
          </div>
          
          <div className="mb-24">
            <StepProgress />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            {/* Left Column: Identity Form */}
            <div className="lg:col-span-5 lg:sticky lg:top-32">
              <div className="bg-super-bg2 p-8 md:p-12 border border-super-text/10 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]">
                  <div className="flex items-center justify-between mb-12 border-b border-super-text/10 pb-6">
                    <div>
                      <h2 className="text-2xl font-black uppercase tracking-tighter">Authentication</h2>
                      <p className="text-[10px] text-super-accent font-bold uppercase tracking-widest mt-2">Decentralized ID Access</p>
                    </div>
                    <Fingerprint className="w-8 h-8 text-super-accent" />
                  </div>

                  <form onSubmit={handleIdentify} className="space-y-8">
                    <div className="space-y-4">
                      <Label htmlFor="voterId" className="text-[10px] font-bold uppercase tracking-widest text-super-text">
                        10-Digit Universal ID
                      </Label>
                      <Input 
                        id="voterId" 
                        placeholder="0000000000" 
                        maxLength={10}
                        value={voterIdInput}
                        onChange={(e) => setVoterIdInput(e.target.value.replace(/\D/g, ''))}
                        disabled={!!voterId && slotBooked}
                        className="h-16 font-mono text-2xl tracking-[0.3em] text-center bg-transparent border-0 border-b-2 border-super-text/20 focus:border-super-accent rounded-none shadow-none focus-visible:ring-0 px-0 transition-colors duration-500"
                      />
                    </div>

                    {(!voterId || !slotBooked) && (
                      <button 
                        type="submit" 
                        className="w-full h-16 bg-super-text text-super-bg text-sm font-bold uppercase tracking-widest transition-all duration-1000 hover:bg-super-accent hover:text-super-text disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-4"
                        disabled={voterIdInput.length !== 10 || isChecking}
                      >
                        {isChecking ? "Authenticating..." : (
                          <>Initialize Session <ArrowRight className="w-5 h-5" /></>
                        )}
                      </button>
                    )}
                  </form>

                  {slotBooked && (
                    <div className="mt-12 p-8 bg-super-accent border border-super-text text-center">
                      <div className="mx-auto w-12 h-12 rounded-full border-2 border-super-text flex items-center justify-center mb-6">
                        <ShieldCheck className="w-6 h-6 text-super-text" />
                      </div>
                      <h3 className="font-black text-2xl uppercase tracking-tighter mb-2 text-super-text">Allocation Confirmed</h3>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-super-text/80 mb-8">
                        Slot: <span className="text-super-text text-sm ml-2">{bookedSlotTime}</span>
                      </p>
                      <button 
                        onClick={() => navigate('/face-verification')} 
                        className="w-full h-16 bg-super-text text-super-bg text-[10px] font-bold uppercase tracking-widest transition-all hover:bg-black/80 flex items-center justify-center gap-4"
                      >
                        Continue to Validation <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
              </div>
            </div>

            {/* Right Column: Time Slots */}
            <div className="lg:col-span-7">
              {!voterId ? (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 border border-super-text/10 bg-super-bg2">
                  <CalendarDays className="w-16 h-16 text-super-text/20 mb-8" />
                  <h3 className="text-4xl font-black uppercase tracking-tighter mb-4">Network Capacity</h3>
                  <p className="text-super-text/60 max-w-md text-lg leading-relaxed">
                    Please initialize your session with a universal ID to reveal network node availability and secure your allocation.
                  </p>
                </div>
              ) : slotBooked ? (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 bg-super-bg2 border border-super-text/10">
                  <div className="w-32 h-32 rounded-full border-2 border-super-text flex items-center justify-center mb-12">
                    <ShieldCheck className="w-12 h-12 text-super-accent" />
                  </div>
                  <h3 className="text-6xl font-black uppercase tracking-tighter mb-6">Secured</h3>
                  <p className="text-super-text/70 max-w-lg text-lg mb-12 leading-relaxed">
                    Your temporal allocation block has been reserved for <strong className="text-super-text font-bold">{bookedSlotTime}</strong>. 
                    The network requires biometric validation to complete the handshake.
                  </p>
                  <button className="h-16 px-12 bg-super-text text-super-bg text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-super-accent hover:text-super-text flex items-center gap-4" onClick={() => navigate('/face-verification')}>
                    Initialize Biometric Scan <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="animate-[translate-y-0_1s_cubic-bezier(0.16,1,0.3,1)]">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-super-text/10 pb-8 mb-12">
                    <h3 className="text-4xl font-black uppercase tracking-tighter flex items-center gap-4">
                      Available Allocations
                    </h3>
                    <button onClick={fetchSlots} disabled={isLoadingSlots} className="text-[10px] font-bold uppercase tracking-widest text-super-accent hover:text-super-text transition-colors mt-4 sm:mt-0">
                      Refresh Data
                    </button>
                  </div>

                  {error ? (
                    <div className="p-6 bg-[#262626] text-[#e4a4bd] font-bold uppercase tracking-widest text-[10px] flex items-center gap-4 mb-8">
                      <AlertCircle className="w-5 h-5" /> {error}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {isLoadingSlots ? (
                        Array(6).fill(0).map((_, i) => (
                          <div key={i} className="border border-super-text/10 bg-super-bg2 p-8">
                            <div className="w-24 h-8 bg-super-text/10 animate-pulse mb-8" />
                            <div className="w-full h-1 bg-super-text/10 animate-pulse mb-8" />
                            <div className="w-full h-16 bg-super-text/5 animate-pulse" />
                          </div>
                        ))
                      ) : (
                        slots.map((slot) => {
                          const isFull = slot.booked >= 50;
                          const isAlmostFull = slot.booked >= 40 && !isFull;
                          const percentage = (slot.booked / 50) * 100;
                          
                          return (
                            <div 
                              key={slot.time} 
                              className={`group relative p-8 border transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                isFull 
                                  ? 'bg-super-text/5 border-super-text/10 opacity-50' 
                                  : 'bg-super-bg2 border-super-text/10 hover:bg-super-accent hover:border-super-text cursor-pointer'
                              }`}
                              onClick={() => !isFull && !isBooking && bookSlot(slot.time)}
                            >
                              <div className="flex justify-between items-start mb-8">
                                <h4 className="text-3xl font-black tracking-tighter text-super-text group-hover:text-super-text transition-colors">{slot.time}</h4>
                                <span className={`text-[10px] font-bold uppercase tracking-widest border px-3 py-1 ${
                                  isFull ? 'border-super-text/20 text-super-text/50' 
                                  : isAlmostFull ? 'border-super-text text-super-text bg-white'
                                  : 'border-super-accent text-super-accent group-hover:border-super-text group-hover:text-super-text'
                                }`}>
                                  {isFull ? 'Full' : isAlmostFull ? 'High Demand' : 'Optimal'}
                                </span>
                              </div>
                              
                              <div className="mb-8">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-3 text-super-text/60 group-hover:text-super-text/80 transition-colors">
                                  <span>Network Load</span>
                                  <span>{slot.booked} / 50</span>
                                </div>
                                <div className="h-1 w-full bg-super-text/10 relative overflow-hidden">
                                  <div 
                                    className={`absolute left-0 top-0 bottom-0 transition-all duration-1000 ${
                                      isFull ? 'bg-super-text' : 'bg-super-accent group-hover:bg-super-text'
                                    }`}
                                    style={{ width: `${percentage}%` }}
                                  />
                                </div>
                              </div>
                              
                              <button 
                                className={`w-full h-12 border-t border-super-text/10 pt-4 text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center justify-between ${
                                  isFull ? "text-super-text/30" : "text-super-text/60 group-hover:text-super-text"
                                }`}
                                disabled={isFull || isBooking}
                              >
                                {isFull ? "No Availability" : isBooking ? "Confirming..." : "Secure Allocation"}
                                {!isFull && <ArrowRight className="w-4 h-4 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500" />}
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
};

export default SlotBooking;

// Helper component
const CheckCircle2 = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
