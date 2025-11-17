import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type PostType = "in-character" | "out-of-character" | "gm-narration" | "npc";

interface DiceRoll {
  formula: string;
  result: number;
  breakdown: string;
  isCritical?: boolean;
  isFumble?: boolean;
}

interface Post {
  id: string;
  authorName: string;
  characterName?: string;
  content: string;
  timestamp: Date;
  type: PostType;
  diceRoll?: DiceRoll;
  isEdited?: boolean;
}

interface PostCardProps {
  post: Post;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function PostCard({ post, onEdit, onDelete }: PostCardProps) {
  const getPostTypeStyles = () => {
    switch (post.type) {
      case "gm-narration":
        return "border-l-4 border-l-primary bg-accent/30";
      case "out-of-character":
        return "bg-muted/30";
      case "npc":
        return "border-l-4 border-l-chart-3";
      default:
        return "";
    }
  };

  const getPostTypeLabel = () => {
    switch (post.type) {
      case "gm-narration":
        return "GM";
      case "out-of-character":
        return "OOC";
      case "npc":
        return "NPC";
      default:
        return null;
    }
  };

  const displayName = post.characterName || post.authorName;
  const typeLabel = getPostTypeLabel();

  return (
    <div
      className={`p-4 rounded-md ${getPostTypeStyles()}`}
      data-testid={`post-${post.id}`}
    >
      <div className="flex gap-3">
        <Avatar className="h-10 w-10 flex-shrink-0">
          <AvatarFallback className="bg-primary text-primary-foreground text-sm">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-base">{displayName}</span>
              {typeLabel && (
                <Badge variant="secondary" className="h-5 px-2 text-xs">
                  {typeLabel}
                </Badge>
              )}
              {post.characterName && post.type === "in-character" && (
                <span className="text-xs text-muted-foreground">
                  ({post.authorName})
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {formatDistanceToNow(post.timestamp, { addSuffix: true })}
                {post.isEdited && " (edited)"}
              </span>
              {(onEdit || onDelete) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      data-testid={`button-post-menu-${post.id}`}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onEdit && (
                      <DropdownMenuItem onClick={onEdit}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                    )}
                    {onDelete && (
                      <DropdownMenuItem onClick={onDelete} className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
          <div className="prose prose-sm max-w-none leading-relaxed">
            <p className="whitespace-pre-wrap">{post.content}</p>
          </div>
          {post.diceRoll && (
            <div
              className={`mt-3 p-3 rounded-md font-mono text-sm border ${
                post.diceRoll.isCritical
                  ? "bg-green-500/10 border-green-500/30"
                  : post.diceRoll.isFumble
                    ? "bg-red-500/10 border-red-500/30"
                    : "bg-muted border-muted-foreground/20"
              }`}
              data-testid={`dice-roll-${post.id}`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">{post.diceRoll.formula}</span>
                <span className="font-semibold text-base">{post.diceRoll.result}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {post.diceRoll.breakdown}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
