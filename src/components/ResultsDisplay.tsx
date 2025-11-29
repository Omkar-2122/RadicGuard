import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, AlertOctagon, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultsDisplayProps {
  result: {
    classification: "safe" | "radical";
    confidence_score: number;
    threat_level: "low" | "medium" | "high";
    reasoning: string;
    created_at: string;
  };
}

const ResultsDisplay = ({ result }: ResultsDisplayProps) => {
  const isRadical = result.classification === "radical";
  const confidencePercent = (result.confidence_score * 100).toFixed(1);

  const getThreatColor = (level: string) => {
    switch (level) {
      case "high":
        return "text-danger";
      case "medium":
        return "text-warning";
      default:
        return "text-success";
    }
  };

  const getThreatBg = (level: string) => {
    switch (level) {
      case "high":
        return "bg-danger/10 border-danger/20";
      case "medium":
        return "bg-warning/10 border-warning/20";
      default:
        return "bg-success/10 border-success/20";
    }
  };

  const getThreatIcon = (level: string) => {
    switch (level) {
      case "high":
        return <AlertOctagon className="h-5 w-5" />;
      case "medium":
        return <AlertTriangle className="h-5 w-5" />;
      default:
        return <Shield className="h-5 w-5" />;
    }
  };

  return (
    <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
      <Card className="overflow-hidden border-2 shadow-xl">
        <div
          className={cn(
            "p-6",
            isRadical ? "gradient-danger" : "gradient-security"
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isRadical ? (
                <AlertOctagon className="h-8 w-8 text-white" />
              ) : (
                <CheckCircle2 className="h-8 w-8 text-white" />
              )}
              <div>
                <h3 className="text-2xl font-bold text-white">
                  {isRadical ? "Radical Content Detected" : "Content is Safe"}
                </h3>
                <p className="text-sm text-white/80">
                  Analysis completed on {new Date(result.created_at).toLocaleString()}
                </p>
              </div>
            </div>
            <Badge
              variant="secondary"
              className="bg-white/20 text-white hover:bg-white/30"
            >
              {confidencePercent}% Confidence
            </Badge>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Classification
            </span>
            <Badge
              variant={isRadical ? "destructive" : "default"}
              className="text-sm"
            >
              {result.classification.toUpperCase()}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Threat Level
            </span>
            <div
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1",
                getThreatBg(result.threat_level)
              )}
            >
              <span className={getThreatColor(result.threat_level)}>
                {getThreatIcon(result.threat_level)}
              </span>
              <span
                className={cn(
                  "text-sm font-semibold uppercase",
                  getThreatColor(result.threat_level)
                )}
              >
                {result.threat_level}
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-4">
            <h4 className="mb-2 text-sm font-semibold">Analysis Reasoning</h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {result.reasoning}
            </p>
          </div>

          <div className="rounded-lg border bg-card p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full transition-all duration-500",
                    isRadical ? "bg-danger" : "bg-success"
                  )}
                  style={{ width: `${confidencePercent}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Confidence Score: {confidencePercent}%
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ResultsDisplay;