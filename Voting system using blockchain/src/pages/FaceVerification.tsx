import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVoterFlow } from "@/context/VoterFlowContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StepProgress from "@/components/StepProgress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldCheck, Camera, Loader2, RefreshCcw, ArrowRight, ShieldAlert, Fingerprint } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const FACE_API_URL = import.meta.env.VITE_FACE_API_URL || '/api/face';

const FaceVerification = () => {
  const { voterId, slotBooked, faceVerified, completeFaceVerification } = useVoterFlow();
  const navigate = useNavigate();
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [registrationDone, setRegistrationDone] = useState(false);
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);

  // Security check - must have booked a slot first
  // useEffect(() => {
  //   if (!voterId || !slotBooked) {
  //     toast.error("Please book a slot first");
  //     navigate("/slot-booking");
  //   }
  // }, [voterId, slotBooked, navigate]);

  const triggerVerification = async () => {
    setIsVerifying(true);
    setError(null);

    // Provide a demo mode for testing without a real backend face model
    if (demoMode) {
      setTimeout(async () => {
        // Notify the slot backend that this voter is face-verified (same as real flow)
        try {
          await fetch(`/api/slots/face-verified`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ voterId }),
          });
        } catch (e) {
          console.warn("Could not notify backend of demo face verification:", e);
        }
        completeFaceVerification();
        setIsVerifying(false);
        toast.success("Identity verified successfully (Demo Mode)");
        setTimeout(() => navigate("/"), 1000);
      }, 1500);
      return;
    }

    const formData = new FormData();
    formData.append("voterId", voterId);

    try {
      toast.info("Look at the camera window that opens...");
      const response = await fetch(`${FACE_API_URL}/verify`, {
        method: "POST",
        body: formData,
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        completeFaceVerification();
        toast.success(data.message || "Identity verified successfully");
      } else {
        setError(data.message || "Verification failed. Please try again.");
        toast.error("Verification failed");
      }
    } catch (err) {
      console.error(err);
      setError("Network error connecting to verification server.");
    } finally {
      setIsVerifying(false);
    }
  };

  const triggerRegistration = async () => {
    setIsVerifying(true);
    setError(null);
    const formData = new FormData();
    formData.append("voterId", voterId);

    try {
      toast.info("Opening camera for registration. Look at the camera window...");
      const response = await fetch(`${FACE_API_URL}/register`, {
        method: "POST",
        body: formData,
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        const photoUrl = data.photoUrl ? `/api/face${data.photoUrl}` : null;
        setCapturedPhotoUrl(photoUrl);
        setRegistrationDone(true);
        toast.success("Face captured! Starting verification scan in 2 seconds...");
        // Auto-trigger verification after showing the photo
        setTimeout(() => {
          triggerVerification();
        }, 2500);
      } else {
        setError(data.message || "Registration failed. Please try again.");
        toast.error("Registration failed");
      }
    } catch (err) {
      console.error(err);
      setError("Network error connecting to registration server.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-super-bg text-super-text transition-colors duration-1000 overflow-x-hidden relative">
      <div className="fixed inset-0 z-0 bg-[url('/bg-face.png')] bg-cover bg-center bg-no-repeat opacity-30 mix-blend-multiply pointer-events-none" />
      <div className="relative z-10 flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container py-[120px] max-w-7xl mx-auto px-6 md:px-12 animate-[translate-y-0_1s_cubic-bezier(0.16,1,0.3,1)]">
        <div className="mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-super-bg2 text-super-text text-[10px] uppercase tracking-widest font-bold mb-6 border border-super-text/10">
            <Camera className="w-4 h-4 text-super-accent" /> Biometric Scan
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 uppercase text-super-text">
            Identity<br/>Verification
          </h1>
          <p className="text-xl text-super-text/70 max-w-2xl leading-relaxed">
            Step 2: Authenticate your physical presence using our AI facial recognition and liveness detection.
          </p>
        </div>
        
        <div className="mb-24">
          <StepProgress />
        </div>
        
        <div className="mt-8 max-w-4xl mx-auto">
          {faceVerified ? (
             <div className="bg-super-accent border-2 border-super-text text-center py-24 px-8 relative overflow-hidden group transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#e4a4bd]/90">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=2670&auto=format&fit=crop')] opacity-10 mix-blend-overlay grayscale group-hover:grayscale-0 transition-all duration-1000" />
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-24 h-24 border-[3px] border-super-text rounded-full flex items-center justify-center mb-8 bg-super-bg/50 backdrop-blur-sm">
                    <ShieldCheck className="h-10 w-10 text-super-text" />
                  </div>
                  <h3 className="text-5xl font-black mb-6 uppercase tracking-tighter text-super-text">Identity Verified</h3>
                  <p className="text-super-text/80 text-xl mb-12 max-w-lg leading-relaxed font-medium">
                    Your physical identity and liveness have been securely verified. 
                    You are now authorized to cast your encrypted vote.
                  </p>
                  <button onClick={() => navigate('/')} className="h-20 px-12 bg-super-text text-super-bg text-sm font-bold uppercase tracking-widest transition-all hover:bg-black/80 flex items-center justify-center gap-6">
                    Proceed to Elections <ArrowRight className="h-6 w-6" />
                  </button>
                </div>
            </div>
          ) : (
            <div className="bg-super-bg2 border border-super-text/10 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-8 md:p-12 border-b border-super-text/10">
                <div>
                  <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-4">
                    Local Camera Verification
                  </h2>
                </div>
                <div className="flex items-center space-x-4 mt-6 sm:mt-0">
                  <Switch 
                    id="demo-mode" 
                    checked={demoMode} 
                    onCheckedChange={setDemoMode} 
                    className="data-[state=checked]:bg-super-accent"
                  />
                  <Label htmlFor="demo-mode" className="text-[10px] font-bold uppercase tracking-widest text-super-text/50 cursor-pointer hover:text-super-text transition-colors">
                    Demo Mode
                  </Label>
                </div>
              </div>
              
              <div className="p-8 md:p-12">
                {registrationDone && (
                  <div className="mb-8 p-6 bg-super-accent/20 text-super-text border border-super-accent font-bold uppercase tracking-widest text-[10px] flex items-center gap-4">
                    <ShieldCheck className="h-5 w-5 text-super-accent shrink-0" />
                    <span>✅ Face Registered! Your face data has been saved. Now click <strong>"Initialize Biometric Scan"</strong> below to verify your identity and proceed.</span>
                  </div>
                )}
                {error && (
                  <div className="mb-8 p-6 bg-[#262626] text-[#e4a4bd] font-bold uppercase tracking-widest text-[10px] flex items-center gap-4 border-l-4 border-super-accent">
                    <ShieldAlert className="h-5 w-5" />
                    <span>{error}</span>
                  </div>
                )}
                
                <div className="relative aspect-video bg-[#262626] border-2 border-super-text/20 mb-12 flex items-center justify-center overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-b from-super-text/0 to-super-text/10 pointer-events-none" />
                  {capturedPhotoUrl ? (
                    <div className="flex flex-col items-center justify-center w-full h-full relative">
                      <img
                        src={capturedPhotoUrl}
                        alt="Captured face"
                        className="w-48 h-48 object-cover rounded-full border-4 border-super-accent shadow-2xl"
                        style={{ imageRendering: 'pixelated' }}
                      />
                      <p className="absolute bottom-4 text-[10px] font-bold uppercase tracking-widest text-super-accent animate-pulse">
                        {isVerifying ? "Running Verification Scan..." : "Face Captured ✓"}
                      </p>
                    </div>
                  ) : demoMode ? (
                     <div className="flex flex-col items-center text-super-accent animate-pulse">
                        <Fingerprint className="h-24 w-24 mb-6 opacity-80" />
                        <p className="text-[10px] uppercase font-bold tracking-widest">Simulating AI Scan...</p>
                     </div>
                  ) : (
                    <div className="flex flex-col items-center text-center p-8 text-super-bg/50 transition-colors duration-1000 group-hover:text-super-accent">
                      <Camera className="h-24 w-24 mb-8" />
                      <h3 className="text-2xl font-black uppercase tracking-tighter text-super-bg mb-4">Awaiting Scan Initialization</h3>
                      <p className="text-sm max-w-md leading-relaxed font-medium">
                        Clicking the verification button below will initialize the secure OpenCV module. 
                        Please look directly at the window and follow the liveness instructions (e.g. blink).
                        If this is your first time using this ID, please register your face first.
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    className="flex-1 h-20 bg-super-text text-super-bg text-sm font-bold uppercase tracking-widest flex items-center justify-center gap-4 transition-all duration-500 hover:bg-super-accent hover:text-super-text disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={triggerVerification}
                    disabled={isVerifying}
                  >
                    {isVerifying ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-6 w-6" />
                    )}
                    Initialize Biometric Scan
                  </button>
                  
                  {!demoMode && (
                    <button 
                      className="flex-1 h-20 bg-transparent border-2 border-super-text text-super-text text-sm font-bold uppercase tracking-widest flex items-center justify-center gap-4 transition-all duration-500 hover:bg-super-text hover:text-super-bg disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={triggerRegistration}
                      disabled={isVerifying}
                    >
                      {isVerifying ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <Camera className="h-6 w-6" />
                      )}
                      Register Face (1st Time)
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
      </div>
    </div>
  );
};

export default FaceVerification;
