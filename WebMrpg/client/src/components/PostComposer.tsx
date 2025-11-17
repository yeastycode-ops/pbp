import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Send, Dices } from "lucide-react";

export type PostType = "in-character" | "out-of-character" | "gm-narration" | "npc";

interface Character {
  id: string;
  name: string;
}

interface PostComposerProps {
  characters: Character[];
  onSubmit: (data: {
    content: string;
    type: PostType;
    characterId?: string;
    diceRoll?: string;
  }) => void;
}

export default function PostComposer({ characters, onSubmit }: PostComposerProps) {
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState<PostType>("in-character");
  const [characterId, setCharacterId] = useState<string>("");
  const [diceRoll, setDiceRoll] = useState("");

  const handleSubmit = () => {
    if (!content.trim()) return;

    onSubmit({
      content,
      type: postType,
      characterId: postType === "in-character" ? characterId : undefined,
      diceRoll: diceRoll.trim() || undefined,
    });

    setContent("");
    setDiceRoll("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border bg-background p-4">
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="post-type" className="sr-only">
              Post Type
            </Label>
            <Select
              value={postType}
              onValueChange={(value) => setPostType(value as PostType)}
            >
              <SelectTrigger id="post-type" data-testid="select-post-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in-character">In Character</SelectItem>
                <SelectItem value="out-of-character">Out of Character</SelectItem>
                <SelectItem value="gm-narration">GM Narration</SelectItem>
                <SelectItem value="npc">NPC</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {postType === "in-character" && characters.length > 0 && (
            <div className="flex-1">
              <Label htmlFor="character-select" className="sr-only">
                Character
              </Label>
              <Select value={characterId} onValueChange={setCharacterId}>
                <SelectTrigger id="character-select" data-testid="select-character">
                  <SelectValue placeholder="Select character" />
                </SelectTrigger>
                <SelectContent>
                  {characters.map((char) => (
                    <SelectItem key={char.id} value={char.id}>
                      {char.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="post-content" className="sr-only">
            Message
          </Label>
          <Textarea
            id="post-content"
            placeholder="Write your message..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={4}
            data-testid="input-post-content"
          />
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="dice-roll" className="sr-only">
              Dice Roll (optional)
            </Label>
            <div className="relative">
              <Dices className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="dice-roll"
                placeholder="e.g., 1d20+5"
                value={diceRoll}
                onChange={(e) => setDiceRoll(e.target.value)}
                className="pl-10 font-mono"
                data-testid="input-dice-roll"
              />
            </div>
          </div>
          <Button
            onClick={handleSubmit}
            disabled={!content.trim()}
            data-testid="button-submit-post"
            className="gap-2"
          >
            <Send className="h-4 w-4" />
            Post
          </Button>
        </div>
      </div>
    </div>
  );
}
