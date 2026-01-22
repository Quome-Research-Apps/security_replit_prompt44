import { Button } from "@/components/ui/button";
import { Disc3, Music2, Headphones, Sparkles, Crown, Download } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Disc3 className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Wavelength</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="/api/login">
              <Button variant="ghost" data-testid="button-header-login">
                Log in
              </Button>
            </a>
            <a href="/api/login">
              <Button data-testid="button-header-signup">
                Sign up free
              </Button>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-chart-2/10 rounded-full blur-3xl" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text">
            Music that moves you
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Stream millions of songs and podcasts for free. Create playlists, discover new artists, and enjoy music like never before.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="/api/login">
              <Button size="lg" className="text-lg px-8 py-6" data-testid="button-get-started">
                Get Started Free
              </Button>
            </a>
            <a href="#features">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6" data-testid="button-learn-more">
                Learn More
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Everything you need
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            From curated playlists to personalized recommendations, we've got your music covered.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-card border border-border" data-testid="feature-stream">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Music2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Millions of Songs</h3>
              <p className="text-muted-foreground">
                Access an endless library of tracks from every genre. New releases added daily.
              </p>
            </div>
            
            <div className="p-6 rounded-xl bg-card border border-border" data-testid="feature-discover">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Personalized For You</h3>
              <p className="text-muted-foreground">
                Smart recommendations based on what you love. Discover your next favorite artist.
              </p>
            </div>
            
            <div className="p-6 rounded-xl bg-card border border-border" data-testid="feature-quality">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center mb-4">
                <Headphones className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-semibold mb-2">High Quality Audio</h3>
              <p className="text-muted-foreground">
                Experience crystal-clear sound with premium audio quality options.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-background via-card/50 to-background">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Crown className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Premium</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Unlock the full experience
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Go Premium for ad-free listening, offline downloads, unlimited skips, and the highest audio quality.
          </p>
          
          <div className="grid sm:grid-cols-2 gap-4 max-w-lg mx-auto text-left mb-8">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
                <Music2 className="w-4 h-4 text-primary" />
              </div>
              <span>Ad-free music</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
                <Download className="w-4 h-4 text-primary" />
              </div>
              <span>Offline downloads</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <span>Unlimited skips</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50">
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
                <Headphones className="w-4 h-4 text-primary" />
              </div>
              <span>HiFi audio quality</span>
            </div>
          </div>
          
          <a href="/api/login">
            <Button size="lg" className="text-lg px-8" data-testid="button-try-premium">
              Try Premium Free
            </Button>
          </a>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to start listening?
          </h2>
          <p className="text-muted-foreground mb-8">
            Create your free account and start streaming in seconds.
          </p>
          <a href="/api/login">
            <Button size="lg" className="text-lg px-8" data-testid="button-start-listening">
              Start Listening
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <Disc3 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">Wavelength</span>
          </div>
          <p className="text-sm text-muted-foreground">
            2024 Wavelength. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
