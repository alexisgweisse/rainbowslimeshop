import { useNavigate } from "@tanstack/react-router";
import { Play } from "lucide-react";
import type { Tutorial } from "../backend";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

interface VideoTutorialCardProps {
  tutorial: Tutorial;
}

export function VideoTutorialCard({ tutorial }: VideoTutorialCardProps) {
  const navigate = useNavigate();

  const getThumbnailUrl = (url: string): string => {
    // YouTube thumbnail
    const youtubeRegex =
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const youtubeMatch = url.match(youtubeRegex);
    if (youtubeMatch) {
      return `https://img.youtube.com/vi/${youtubeMatch[1]}/hqdefault.jpg`;
    }

    // Vimeo - use placeholder
    const vimeoRegex = /vimeo\.com\/(?:.*\/)?(\d+)/;
    if (url.match(vimeoRegex)) {
      return "https://via.placeholder.com/400x225/8B5CF6/FFFFFF?text=Video+Tutorial";
    }

    // Default placeholder
    return "https://via.placeholder.com/400x225/8B5CF6/FFFFFF?text=Video+Tutorial";
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-slime-primary/30 cursor-pointer overflow-hidden">
      <button
        type="button"
        onClick={() => navigate({ to: `/tutorials/${tutorial.id}` })}
        onKeyDown={(e) =>
          e.key === "Enter" && navigate({ to: `/tutorials/${tutorial.id}` })
        }
        tabIndex={0}
        className="relative aspect-video bg-muted overflow-hidden w-full"
      >
        <img
          src={getThumbnailUrl(tutorial.videoUrl)}
          alt={tutorial.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-slime-primary rounded-full p-4">
            <Play className="h-8 w-8 text-white fill-white" />
          </div>
        </div>
      </button>
      <CardHeader>
        <CardTitle className="text-xl line-clamp-2">{tutorial.title}</CardTitle>
        <CardDescription className="line-clamp-2">
          {tutorial.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          onClick={() => navigate({ to: `/tutorials/${tutorial.id}` })}
          className="w-full bg-slime-primary hover:bg-slime-primary/90"
        >
          Watch Tutorial
        </Button>
      </CardContent>
    </Card>
  );
}
