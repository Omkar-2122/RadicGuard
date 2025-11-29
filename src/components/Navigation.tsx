import { Link } from "react-router-dom";
import { Shield, Puzzle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const Navigation = () => {
  const { toast } = useToast();

  const handleExtensionClick = () => {
    toast({
      title: "Browser Extension",
      description: "Chrome and Firefox extensions coming soon! Analyze text directly from any webpage.",
    });
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold text-lg">
            <Shield className="h-6 w-6 text-primary" />
            <span>RadicGuard</span>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExtensionClick}
            className="gap-2"
          >
            <Puzzle className="h-4 w-4" />
            <span className="hidden sm:inline">Extension</span>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
