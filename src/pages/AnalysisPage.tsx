import TextAnalyzer from "@/components/TextAnalyzer";
import AnalysisHistory from "@/components/AnalysisHistory";
import Navigation from "@/components/Navigation";

const AnalysisPage = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <TextAnalyzer />
      <AnalysisHistory />
    </div>
  );
};

export default AnalysisPage;
