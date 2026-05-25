import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { VotingProvider } from "@/context/VotingContext";
import { VoterFlowProvider } from "@/context/VoterFlowContext";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";
import Results from "./pages/Results";
import NotFound from "./pages/NotFound";
import SlotBooking from "./pages/SlotBooking";
import FaceVerification from "./pages/FaceVerification";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <VoterFlowProvider>
          <VotingProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/slot-booking" element={<SlotBooking />} />
                <Route path="/face-verification" element={<FaceVerification />} />
                <Route path="/" element={<Index />} />
                <Route path="/results" element={<Results />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
            <Toaster />
            <Sonner />
          </VotingProvider>
        </VoterFlowProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
