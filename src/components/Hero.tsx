import { Shield, AlertTriangle, TrendingUp } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 gradient-security opacity-10" />
      
      <div className="container relative mx-auto px-4 py-16 md:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <Shield className="h-4 w-4" />
              AI-Powered Content Detection
            </div>
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Detect Radical Content
            <br />
            <span className="text-primary">
              Before It Spreads
            </span>
          </h1>

          <p className="mx-auto mb-12 max-w-2xl text-lg text-muted-foreground md:text-xl">
            RadicGuard uses advanced AI to identify extremist and riot-provoking content in real-time. 
            Protect your community and prevent the spread of harmful material before it's too late.
          </p>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl border bg-card p-6 shadow-md transition-smooth hover:shadow-lg">
              <Shield className="mx-auto mb-3 h-10 w-10 text-primary" />
              <h3 className="mb-2 font-semibold">Real-Time Detection</h3>
              <p className="text-sm text-muted-foreground">
                Instant analysis of text content with AI-powered classification
              </p>
            </div>

            <div className="rounded-xl border bg-card p-6 shadow-md transition-smooth hover:shadow-lg">
              <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-warning" />
              <h3 className="mb-2 font-semibold">Threat Assessment</h3>
              <p className="text-sm text-muted-foreground">
                Automatic threat level scoring from low to high risk
              </p>
            </div>

            <div className="rounded-xl border bg-card p-6 shadow-md transition-smooth hover:shadow-lg">
              <TrendingUp className="mx-auto mb-3 h-10 w-10 text-success" />
              <h3 className="mb-2 font-semibold">Trend Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Track and monitor patterns in flagged content over time
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;