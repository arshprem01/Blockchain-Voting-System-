import { useEffect, useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getVoteCounts } from "@/utils/blockchainService";
import { candidates } from "@/utils/candidatesData";
import { ShieldCheck, RefreshCw, TrendingUp } from "lucide-react";
import { toast } from "sonner";

interface VoteCount { candidateId: string; count: number; }

const COLORS = [
  "bg-super-accent",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-purple-500",
  "bg-orange-500",
];

const Results = () => {
  const [voteCounts, setVoteCounts] = useState<VoteCount[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadResults = useCallback(async () => {
    setIsLoading(true);
    try {
      const counts = await getVoteCounts();
      // Merge with candidates to include those with 0 votes
      const merged: VoteCount[] = candidates.map(c => ({
        candidateId: c.id,
        count: counts.find(vc => vc.candidateId === c.id)?.count ?? 0,
      }));
      // Sort descending by vote count
      merged.sort((a, b) => b.count - a.count);
      setVoteCounts(merged);
      setTotalVotes(merged.reduce((sum, v) => sum + v.count, 0));
      setLastUpdated(new Date());
    } catch (e) {
      toast.error("Could not fetch results from blockchain");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResults();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadResults, 30000);
    return () => clearInterval(interval);
  }, [loadResults]);

  const winner = !isLoading && voteCounts.length > 0 && voteCounts[0].count > 0
    ? candidates.find(c => c.id === voteCounts[0].candidateId)
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-super-bg overflow-x-hidden">
      <Navbar />

      <main className="flex-1 pt-[80px] pb-24 px-6 md:px-12">
        <div className="max-w-4xl mx-auto">

          {/* Header */}
          <div className="py-16 border-b border-super-text/10 mb-16">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-super-accent mb-4">
              Live — Sepolia Testnet
            </p>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-super-text uppercase leading-none mb-6">
              Election<br />Results
            </h1>
            <div className="flex items-center gap-6 flex-wrap">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-super-accent" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-super-text/50">
                  Blockchain Verified
                </span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-super-text/50">
                {totalVotes} vote{totalVotes !== 1 ? "s" : ""} cast
              </div>
              {lastUpdated && (
                <div className="text-[10px] font-bold uppercase tracking-widest text-super-text/30">
                  Updated {lastUpdated.toLocaleTimeString()}
                </div>
              )}
              <button
                onClick={loadResults}
                disabled={isLoading}
                className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-super-accent hover:opacity-70 transition-opacity disabled:opacity-30"
              >
                <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Winner Banner */}
          {winner && !isLoading && (
            <div className="mb-12 p-8 bg-super-accent flex items-center gap-6">
              <TrendingUp className="h-10 w-10 text-super-text shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-super-text/70 mb-1">
                  Currently Leading
                </p>
                <p className="text-3xl font-black text-super-text tracking-tight">
                  {winner.name}
                  <span className="text-base font-bold ml-4 opacity-70">{winner.party}</span>
                </p>
              </div>
              <div className="ml-auto text-right shrink-0">
                <p className="text-5xl font-black text-super-text">{voteCounts[0].count}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-super-text/70">votes</p>
              </div>
            </div>
          )}

          {/* Bar Chart */}
          <div className="space-y-0 border border-super-text/10">
            {isLoading
              ? Array(4).fill(0).map((_, i) => (
                  <div key={i} className="flex items-center gap-6 p-6 border-b border-super-text/10 last:border-b-0 animate-pulse">
                    <div className="w-8 h-8 rounded-full bg-super-text/10 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-super-text/10 w-32 rounded" />
                      <div className="h-4 bg-super-text/10 w-3/4 rounded" />
                    </div>
                    <div className="h-8 bg-super-text/10 w-12 rounded shrink-0" />
                  </div>
                ))
              : voteCounts.map((vc, i) => {
                  const candidate = candidates.find(c => c.id === vc.candidateId);
                  if (!candidate) return null;
                  const pct = totalVotes > 0 ? Math.round((vc.count / totalVotes) * 100) : 0;
                  return (
                    <div key={vc.candidateId} className="p-6 border-b border-super-text/10 last:border-b-0">
                      <div className="flex items-center gap-4 mb-3">
                        {/* Rank */}
                        <span className="text-[10px] font-bold text-super-text/30 w-5 shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {/* Photo */}
                        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-super-text/10">
                          <img src={candidate.image} alt={candidate.name} className="w-full h-full object-cover grayscale" />
                        </div>
                        {/* Name */}
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-super-accent font-bold uppercase tracking-widest">{candidate.party}</p>
                          <p className="text-lg font-black text-super-text tracking-tight truncate">{candidate.name}</p>
                        </div>
                        {/* Count */}
                        <div className="text-right shrink-0">
                          <p className="text-2xl font-black text-super-text">{vc.count}</p>
                          <p className="text-[10px] font-bold text-super-text/40 uppercase tracking-widest">{pct}%</p>
                        </div>
                      </div>
                      {/* Bar */}
                      <div className="ml-9 h-1.5 bg-super-text/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${COLORS[i % COLORS.length]} rounded-full transition-all duration-1000 ease-out`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
          </div>

          {/* No votes state */}
          {!isLoading && totalVotes === 0 && (
            <div className="mt-12 text-center py-16 border border-super-text/10">
              <p className="text-[10px] font-bold uppercase tracking-widest text-super-text/40">
                No votes have been cast yet
              </p>
            </div>
          )}

          {/* Footer note */}
          <p className="mt-8 text-[10px] font-bold uppercase tracking-widest text-super-text/30 text-center">
            Results auto-refresh every 30 seconds · All data sourced directly from the Sepolia blockchain
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Results;
