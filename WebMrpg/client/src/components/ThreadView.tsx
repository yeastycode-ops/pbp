import { ScrollArea } from "@/components/ui/scroll-area";
import PostCard, { type PostType } from "./PostCard";
import PostComposer from "./PostComposer";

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

interface Character {
  id: string;
  name: string;
}

interface Thread {
  id: string;
  name: string;
}

interface ThreadViewProps {
  thread: Thread | null;
  posts: Post[];
  characters: Character[];
  onPostSubmit: (data: {
    content: string;
    type: PostType;
    characterId?: string;
    diceRoll?: string;
  }) => void;
  onPostEdit?: (postId: string) => void;
  onPostDelete?: (postId: string) => void;
}

export default function ThreadView({
  thread,
  posts,
  characters,
  onPostSubmit,
  onPostEdit,
  onPostDelete,
}: ThreadViewProps) {
  if (!thread) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Select a thread to view messages</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border bg-background">
        <h1 className="text-2xl font-bold">{thread.name}</h1>
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onEdit={() => onPostEdit?.(post.id)}
              onDelete={() => onPostDelete?.(post.id)}
            />
          ))}
        </div>
      </ScrollArea>
      <PostComposer characters={characters} onSubmit={onPostSubmit} />
    </div>
  );
}
