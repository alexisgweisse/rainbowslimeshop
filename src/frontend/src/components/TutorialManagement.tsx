import { Edit, Trash2, Video, X } from "lucide-react";
import { useState } from "react";
import type { Tutorial } from "../backend";
import {
  useAddTutorial,
  useDeleteTutorial,
  useGetTutorials,
  useUpdateTutorial,
} from "../hooks/useQueries";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export function TutorialManagement() {
  const { data: tutorials, isLoading } = useGetTutorials();
  const addTutorial = useAddTutorial();
  const updateTutorial = useUpdateTutorial();
  const deleteTutorial = useDeleteTutorial();

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    videoUrl: "",
    instructions: "",
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      videoUrl: "",
      instructions: "",
    });
    setIsEditing(false);
    setEditingId(null);
  };

  const handleEdit = (tutorial: Tutorial) => {
    setFormData({
      title: tutorial.title,
      description: tutorial.description,
      videoUrl: tutorial.videoUrl,
      instructions: tutorial.instructions,
    });
    setEditingId(tutorial.id);
    setIsEditing(true);
  };

  const validateVideoUrl = (url: string): boolean => {
    if (!url.trim()) return true; // Empty is valid (optional)

    // YouTube patterns
    const youtubeRegex =
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    if (youtubeRegex.test(url)) return true;

    // Vimeo patterns
    const vimeoRegex = /vimeo\.com\/(?:.*\/)?(\d+)/;
    if (vimeoRegex.test(url)) return true;

    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("Title is required");
      return;
    }

    if (!formData.description.trim()) {
      alert("Description is required");
      return;
    }

    if (formData.videoUrl.trim() && !validateVideoUrl(formData.videoUrl)) {
      alert("Please enter a valid YouTube or Vimeo URL");
      return;
    }

    const tutorial: Tutorial = {
      id: editingId || `tutorial-${Date.now()}`,
      title: formData.title,
      description: formData.description,
      videoUrl: formData.videoUrl.trim(),
      instructions: formData.instructions,
    };

    try {
      if (editingId) {
        await updateTutorial.mutateAsync(tutorial);
      } else {
        await addTutorial.mutateAsync(tutorial);
      }
      alert("Tutorial saved successfully!");
      resetForm();
    } catch (error) {
      console.error("Failed to save tutorial:", error);
      alert("Failed to save tutorial. Please try again.");
    }
  };

  const handleDelete = async (tutorialId: string) => {
    if (confirm("Are you sure you want to delete this tutorial?")) {
      try {
        await deleteTutorial.mutateAsync(tutorialId);
        alert("Tutorial deleted successfully!");
      } catch (error) {
        console.error("Failed to delete tutorial:", error);
        alert("Failed to delete tutorial. Please try again.");
      }
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-muted-foreground">
            Loading tutorials...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tutorial Management</CardTitle>
        <CardDescription>
          Create and manage video tutorials and written instructions for making
          slime
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 p-4 border rounded-lg bg-muted/30"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              {isEditing ? "Edit Tutorial" : "Add New Tutorial"}
            </h3>
            {isEditing && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g., How to Make Fluffy Slime"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Brief description of the tutorial"
              rows={2}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="videoUrl" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              Video URL (YouTube or Vimeo)
            </Label>
            <Input
              id="videoUrl"
              value={formData.videoUrl}
              onChange={(e) =>
                setFormData({ ...formData, videoUrl: e.target.value })
              }
              placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
              type="url"
            />
            <p className="text-xs text-muted-foreground">
              Optional: Leave empty for text-only tutorials. Supports YouTube
              and Vimeo URLs.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="instructions">Written Instructions</Label>
            <Textarea
              id="instructions"
              value={formData.instructions}
              onChange={(e) =>
                setFormData({ ...formData, instructions: e.target.value })
              }
              placeholder="Step-by-step instructions..."
              rows={8}
            />
            <p className="text-xs text-muted-foreground">
              Provide detailed written instructions. These will appear alongside
              or below the video.
            </p>
          </div>

          <Button
            type="submit"
            disabled={addTutorial.isPending || updateTutorial.isPending}
          >
            {addTutorial.isPending || updateTutorial.isPending
              ? "Saving..."
              : isEditing
                ? "Update Tutorial"
                : "Add Tutorial"}
          </Button>
        </form>

        {/* Tutorial List */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">Existing Tutorials</h3>
          {!tutorials || tutorials.length === 0 ? (
            <Alert>
              <AlertDescription>
                No tutorials yet. Add your first tutorial above.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-2">
              {tutorials.map((tutorial) => (
                <div
                  key={tutorial.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{tutorial.title}</h4>
                      {tutorial.videoUrl?.trim() && (
                        <Video className="w-4 h-4 text-slime-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {tutorial.description}
                    </p>
                    {tutorial.videoUrl?.trim() && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Video: {tutorial.videoUrl.substring(0, 50)}...
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(tutorial)}
                      title="Edit tutorial"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(tutorial.id)}
                      disabled={deleteTutorial.isPending}
                      title="Delete tutorial"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
