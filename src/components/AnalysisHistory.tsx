import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface Analysis {
  id: string;
  text_content: string;
  classification: "safe" | "radical";
  confidence_score: number;
  threat_level: "low" | "medium" | "high";
  created_at: string;
}

const AnalysisHistory = () => {
  const { data: analyses, isLoading } = useQuery({
    queryKey: ["analyses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("text_analyses")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      return data as Analysis[];
    },
  });

  if (isLoading) {
    return (
      <section className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">Recent Analyses</h2>
          </div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="h-24 animate-pulse bg-muted" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!analyses || analyses.length === 0) {
    return (
      <section className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">Recent Analyses</h2>
          </div>
          <Card className="p-8 text-center">
            <TrendingUp className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">
              No analyses yet. Start analyzing text to see results here.
            </p>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">Your Recent Analyses</h2>
          </div>
          <Badge variant="secondary">{analyses.length} total</Badge>
        </div>

        <div className="space-y-3">
          {analyses.map((analysis) => (
            <Card
              key={analysis.id}
              className="p-4 transition-smooth hover:shadow-lg"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1 space-y-1">
                  <p className="line-clamp-2 text-sm">
                    {analysis.text_content}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      {new Date(analysis.created_at).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span>
                      {(analysis.confidence_score * 100).toFixed(0)}% confidence
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      analysis.classification === "radical"
                        ? "destructive"
                        : "default"
                    }
                    className="text-xs"
                  >
                    {analysis.classification}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs",
                      analysis.threat_level === "high" && "border-danger text-danger",
                      analysis.threat_level === "medium" && "border-warning text-warning",
                      analysis.threat_level === "low" && "border-success text-success"
                    )}
                  >
                    {analysis.threat_level}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AnalysisHistory;
