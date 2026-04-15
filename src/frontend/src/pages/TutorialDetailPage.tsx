import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { useGetTutorial } from "../hooks/useQueries";

export default function TutorialDetailPage() {
  const { tutorialId } = useParams({ strict: false });
  const navigate = useNavigate();
  const {
    data: tutorial,
    isLoading,
    isError,
  } = useGetTutorial(tutorialId as string);

  if (isLoading) {
    return (
      <div className="container py-16">
        <p className="text-center text-muted-foreground">Loading tutorial...</p>
      </div>
    );
  }

  if (isError || !tutorial) {
    return (
      <div className="container py-16">
        <Alert variant="destructive">
          <AlertDescription>
            Failed to load tutorial. Please try again later.
          </AlertDescription>
        </Alert>
        <div className="mt-4 text-center">
          <Button
            onClick={() => navigate({ to: "/tutorials" })}
            variant="outline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tutorials
          </Button>
        </div>
      </div>
    );
  }

  const hasVideo = tutorial.videoUrl && tutorial.videoUrl.trim() !== "";

  const getEmbedUrl = (url: string): string | null => {
    // YouTube
    const youtubeRegex =
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const youtubeMatch = url.match(youtubeRegex);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    // Vimeo
    const vimeoRegex = /vimeo\.com\/(?:.*\/)?(\d+)/;
    const vimeoMatch = url.match(vimeoRegex);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    // Direct video URL
    if (url.match(/\.(mp4|webm|ogg)$/i)) {
      return url;
    }

    return null;
  };

  const embedUrl = hasVideo ? getEmbedUrl(tutorial.videoUrl) : null;

  return (
    <div className="container py-8 max-w-4xl">
      <Button
        onClick={() => navigate({ to: "/tutorials" })}
        variant="ghost"
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Tutorials
      </Button>

      <Card className="border-2 border-slime-primary/20">
        <CardHeader>
          <CardTitle className="text-3xl bg-gradient-to-r from-slime-primary via-slime-secondary to-slime-accent bg-clip-text text-transparent">
            {tutorial.title}
          </CardTitle>
          <CardDescription className="text-base">
            {tutorial.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {hasVideo && embedUrl ? (
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-muted">
              {embedUrl.match(/\.(mp4|webm|ogg)$/i) ? (
                <video controls className="w-full h-full" src={embedUrl}>
                  <track kind="captions" />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <iframe
                  src={embedUrl}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={tutorial.title}
                />
              )}
            </div>
          ) : null}

          {tutorial.instructions && tutorial.instructions.trim() !== "" && (
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <div className="whitespace-pre-wrap text-foreground leading-relaxed">
                {tutorial.instructions}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
