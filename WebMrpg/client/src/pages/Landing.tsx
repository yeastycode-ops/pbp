import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dices, Users, BookOpen, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Landing() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const seedMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/seed");
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Demo data created! Refreshing...",
      });
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
        window.location.href = "/";
      }, 1000);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-muted p-4">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold tracking-tight">Play-by-Post RPG Platform</h1>
          <p className="text-xl text-muted-foreground">
            A flexible tabletop RPG platform for asynchronous storytelling
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Dices className="h-6 w-6 text-primary" />
                <CardTitle>Advanced Dice & Macros</CardTitle>
              </div>
              <CardDescription>
                Roll dice with RPG notation (1d20+5) and create powerful macros that can read and modify character sheets
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-primary" />
                <CardTitle>Flexible Character Sheets</CardTitle>
              </div>
              <CardDescription>
                JSON-based character sheets that adapt to any RPG system, with support for PCs, NPCs, and knowledge bases
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-6 w-6 text-primary" />
                <CardTitle>Invite-Only Campaigns</CardTitle>
              </div>
              <CardDescription>
                Create private campaigns with unique invite codes and manage multiple concurrent storylines
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-primary" />
                <CardTitle>Responsive Design</CardTitle>
              </div>
              <CardDescription>
                Discord-like interface with dockable panels optimized for both desktop and mobile play
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="flex flex-col items-center gap-4 pt-4">
          {user ? (
            <>
              <p className="text-muted-foreground">You're logged in! Create demo data to get started:</p>
              <Button
                size="lg"
                onClick={() => seedMutation.mutate()}
                disabled={seedMutation.isPending}
                data-testid="button-seed"
              >
                {seedMutation.isPending ? "Creating Demo Data..." : "Create Demo Campaign"}
              </Button>
            </>
          ) : (
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Log In to Start Playing
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
