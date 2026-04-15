import { BookOpen } from "lucide-react";
import { VideoTutorialCard } from "../components/VideoTutorialCard";
import { WrittenTutorialCard } from "../components/WrittenTutorialCard";
import { Alert, AlertDescription } from "../components/ui/alert";
import { useGetTutorials } from "../hooks/useQueries";

export default function TutorialsPage() {
  const { data: tutorials, isLoading, isError } = useGetTutorials();

  if (isLoading) {
    return (
      <div className="container py-16">
        <p className="text-center text-muted-foreground">
          Loading tutorials...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container py-16">
        <Alert variant="destructive">
          <AlertDescription>
            Failed to load tutorials. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <BookOpen className="h-10 w-10 text-slime-primary" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slime-primary via-slime-secondary to-slime-accent bg-clip-text text-transparent">
            Learn to Make Slime
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Follow our step-by-step tutorials to create amazing slime at home!
        </p>
      </div>

      {!tutorials || tutorials.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground text-lg">
            No tutorials available yet. Check back soon!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutorials.map((tutorial) => {
            const hasVideo =
              tutorial.videoUrl && tutorial.videoUrl.trim() !== "";

            if (hasVideo) {
              return (
                <VideoTutorialCard key={tutorial.id} tutorial={tutorial} />
              );
            }
            return (
              <WrittenTutorialCard key={tutorial.id} tutorial={tutorial} />
            );
          })}
        </div>
      )}
    </div>
  );
}
