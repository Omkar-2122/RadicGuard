import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Shield } from "lucide-react";
import ResultsDisplay from "./ResultsDisplay";

interface AnalysisResult {
  id: string;
  classification: "safe" | "radical";
  confidence_score: number;
  threat_level: "low" | "medium" | "high";
  reasoning: string;
  created_at: string;
}

const TextAnalyzer = () => {
  const [text, setText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!text.trim()) {
      toast({
        title: "Error",
        description: "Please enter some text to analyze",
        variant: "destructive",
      });
      return;
    }

    if (text.length > 10000) {
      toast({
        title: "Error",
        description: "Text must not exceed 10,000 characters",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-text', {
        body: { text },
      });

      if (error) {
        console.error("Analysis error:", error);
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setResult(data);
      
      toast({
        title: "Analysis Complete",
        description: `Text classified as ${data.classification} with ${(data.confidence_score * 100).toFixed(0)}% confidence`,
      });
    } catch (error: any) {
      console.error("Error analyzing text:", error);
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze text. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClear = () => {
    setText("");
    setResult(null);
  };

  return (
    <section className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold">Text Analysis</h2>
          <p className="text-muted-foreground">
            Enter text below to analyze for radical or extremist content
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border bg-card p-6 shadow-lg">
            <Textarea
              placeholder="Enter text to analyze (max 10,000 characters)..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[200px] resize-none"
              maxLength={10000}
              disabled={isAnalyzing}
            />
            <div className="text-sm text-muted-foreground text-right mt-2">
              {text.length} / 10,000 characters
            </div>

            <div className="mt-4 flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={handleClear}
                disabled={isAnalyzing || !text}
              >
                Clear
              </Button>
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !text.trim()}
                className="gradient-primary shadow-glow"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    Analyze Text
                  </>
                )}
              </Button>
            </div>
          </div>

          {result && <ResultsDisplay result={result} />}
        </div>
      </div>
    </section>
  );
};

export default TextAnalyzer;
