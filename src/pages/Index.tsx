import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";
import Hero from "@/components/Hero";
import Navigation from "@/components/Navigation";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <Hero />
      
      <section className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-md text-center">
          <Button
            asChild
            size="lg"
            className="gradient-primary shadow-glow text-lg px-8 py-6 h-auto"
          >
            <Link to="/analyze">
              <Shield className="mr-2 h-6 w-6" />
              Start Analysis
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Index;
