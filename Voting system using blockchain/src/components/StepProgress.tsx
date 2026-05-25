import { useVoterFlow } from "@/context/VoterFlowContext";
import { CheckCircle2, Circle, ArrowRight } from "lucide-react";

const steps = [
  { key: "slot", label: "Book Slot", path: "/slot-booking" },
  { key: "face", label: "Verify Identity", path: "/face-verification" },
  { key: "vote", label: "Cast Vote", path: "/" },
];

const StepProgress = () => {
  const { slotBooked, faceVerified } = useVoterFlow();

  const getStepStatus = (key: string) => {
    switch (key) {
      case "slot":
        return slotBooked ? "completed" : "current";
      case "face":
        return faceVerified ? "completed" : slotBooked ? "current" : "upcoming";
      case "vote":
        return slotBooked && faceVerified ? "current" : "upcoming";
      default:
        return "upcoming";
    }
  };

  return (
    <div className="flex items-center justify-center gap-2 py-4 px-6">
      {steps.map((step, index) => {
        const status = getStepStatus(step.key);
        return (
          <div key={step.key} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                status === "completed"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : status === "current"
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 ring-2 ring-blue-300 dark:ring-blue-700"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {status === "completed" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">{step.label}</span>
              <span className="sm:hidden">{index + 1}</span>
            </div>
            {index < steps.length - 1 && (
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default StepProgress;
