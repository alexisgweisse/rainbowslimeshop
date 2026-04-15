import { useNavigate } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import type { Tutorial } from "../backend";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

interface WrittenTutorialCardProps {
  tutorial: Tutorial;
}

export function WrittenTutorialCard({ tutorial }: WrittenTutorialCardProps) {
  const navigate = useNavigate();

  const getPreviewText = (text: string): string => {
    const maxLength = 120;
    if (text.length <= maxLength) return text;
    return `${text.substring(0, maxLength).trim()}...`;
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-slime-secondary/30 cursor-pointer">
      <button
        type="button"
        onClick={() => navigate({ to: `/tutorials/${tutorial.id}` })}
        onKeyDown={(e) =>
          e.key === "Enter" && navigate({ to: `/tutorials/${tutorial.id}` })
        }
        tabIndex={0}
        className="relative aspect-video bg-gradient-to-br from-slime-secondary/20 via-slime-primary/10 to-slime-accent/20 flex items-center justify-center w-full"
      >
        <FileText className="h-20 w-20 text-slime-secondary opacity-50 group-hover:opacity-70 transition-opacity" />
      </button>
      <CardHeader>
        <CardTitle className="text-xl line-clamp-2">{tutorial.title}</CardTitle>
        <CardDescription className="line-clamp-2">
          {tutorial.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {tutorial.instructions && tutorial.instructions.trim() !== "" && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {getPreviewText(tutorial.instructions)}
          </p>
        )}
        <Button
          onClick={() => navigate({ to: `/tutorials/${tutorial.id}` })}
          className="w-full bg-slime-secondary hover:bg-slime-secondary/90"
        >
          Read Instructions
        </Button>
      </CardContent>
    </Card>
  );
}
