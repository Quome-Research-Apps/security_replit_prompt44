import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Crown, 
  Check, 
  Music2, 
  Download, 
  Sparkles, 
  Headphones, 
  Zap,
  X,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";
import type { UserProfile } from "@shared/schema";

const freeFeatures = [
  { text: "Shuffle play only", included: true },
  { text: "6 skips per hour", included: true },
  { text: "Ad-supported listening", included: true },
  { text: "Standard audio quality", included: true },
  { text: "Offline downloads", included: false },
  { text: "On-demand playback", included: false },
];

const premiumFeatures = [
  { text: "Play any song", included: true },
  { text: "Unlimited skips", included: true },
  { text: "No ads ever", included: true },
  { text: "High quality audio", included: true },
  { text: "Offline downloads", included: true },
  { text: "On-demand playback", included: true },
];

export default function Premium() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { toast } = useToast();

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: isAuthenticated,
  });

  const upgradeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/profile/upgrade");
      return response.json();
    },
    onSuccess: () => {
      toast({ 
        title: "Welcome to Premium!", 
        description: "You now have access to all premium features." 
      });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
    onError: () => {
      toast({ 
        title: "Upgrade failed", 
        description: "Please try again later.",
        variant: "destructive" 
      });
    },
  });

  const downgradeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/profile/downgrade");
      return response.json();
    },
    onSuccess: () => {
      toast({ 
        title: "Subscription cancelled", 
        description: "Your premium features will remain active until the end of your billing period." 
      });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
    onError: () => {
      toast({ 
        title: "Failed to cancel", 
        description: "Please try again later.",
        variant: "destructive" 
      });
    },
  });

  const isPremium = profile?.isPremium;

  return (
    <div className="p-6 pb-28 max-w-4xl mx-auto">
      <Link href="/">
        <Button variant="ghost" className="mb-6" data-testid="button-back-home">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </Link>

      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
          <Crown className="w-5 h-5 text-primary" />
          <span className="font-medium text-primary">Premium</span>
        </div>
        <h1 className="text-4xl font-bold mb-4" data-testid="text-premium-title">
          {isPremium ? "You're on Premium" : "Go Premium"}
        </h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          {isPremium 
            ? "Enjoy all the benefits of ad-free music, unlimited skips, and the best audio quality."
            : "Upgrade for the best listening experience. Ad-free music, unlimited skips, and more."
          }
        </p>
      </div>

      {/* Current status */}
      {isAuthenticated && profile && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isPremium ? (
                <>
                  <Crown className="w-5 h-5 text-primary" />
                  Premium Member
                </>
              ) : (
                "Free Plan"
              )}
            </CardTitle>
            <CardDescription>
              {isPremium 
                ? "You have access to all premium features"
                : `${profile.skipsRemaining} skips remaining this hour`
              }
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Plans comparison */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {/* Free Plan */}
        <Card className={!isPremium ? "border-primary/50" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Free</CardTitle>
              {!isPremium && <Badge variant="outline">Current</Badge>}
            </div>
            <CardDescription>Basic music streaming</CardDescription>
            <div className="mt-4">
              <span className="text-3xl font-bold">$0</span>
              <span className="text-muted-foreground">/month</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {freeFeatures.map((feature, i) => (
                <li key={i} className="flex items-center gap-2">
                  {feature.included ? (
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  ) : (
                    <X className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span className={feature.included ? "" : "text-muted-foreground"}>
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Premium Plan */}
        <Card className={`border-primary ${isPremium ? "" : "ring-2 ring-primary/20"}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-primary" />
                Premium
              </CardTitle>
              {isPremium && <Badge>Current</Badge>}
            </div>
            <CardDescription>The ultimate music experience</CardDescription>
            <div className="mt-4">
              <span className="text-3xl font-bold">$9.99</span>
              <span className="text-muted-foreground">/month</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 mb-6">
              {premiumFeatures.map((feature, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{feature.text}</span>
                </li>
              ))}
            </ul>
            {isAuthenticated ? (
              isPremium ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => downgradeMutation.mutate()}
                  disabled={downgradeMutation.isPending}
                  data-testid="button-cancel-premium"
                >
                  Cancel Subscription
                </Button>
              ) : (
                <Button
                  className="w-full"
                  onClick={() => upgradeMutation.mutate()}
                  disabled={upgradeMutation.isPending}
                  data-testid="button-upgrade"
                >
                  {upgradeMutation.isPending ? "Processing..." : "Upgrade to Premium"}
                </Button>
              )
            ) : (
              <a href="/api/login">
                <Button className="w-full" data-testid="button-login-premium">
                  Log in to Upgrade
                </Button>
              </a>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Premium benefits */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">Why go Premium?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-card text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Music2 className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-1">No Ads</h3>
            <p className="text-sm text-muted-foreground">
              Uninterrupted music, all the time
            </p>
          </div>
          <div className="p-4 rounded-lg bg-card text-center">
            <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-6 h-6 text-chart-2" />
            </div>
            <h3 className="font-semibold mb-1">Unlimited Skips</h3>
            <p className="text-sm text-muted-foreground">
              Skip as many songs as you want
            </p>
          </div>
          <div className="p-4 rounded-lg bg-card text-center">
            <div className="w-12 h-12 rounded-full bg-chart-4/10 flex items-center justify-center mx-auto mb-3">
              <Download className="w-6 h-6 text-chart-4" />
            </div>
            <h3 className="font-semibold mb-1">Offline Mode</h3>
            <p className="text-sm text-muted-foreground">
              Download and listen anywhere
            </p>
          </div>
          <div className="p-4 rounded-lg bg-card text-center">
            <div className="w-12 h-12 rounded-full bg-chart-3/10 flex items-center justify-center mx-auto mb-3">
              <Headphones className="w-6 h-6 text-chart-3" />
            </div>
            <h3 className="font-semibold mb-1">HiFi Quality</h3>
            <p className="text-sm text-muted-foreground">
              Crystal clear audio experience
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
