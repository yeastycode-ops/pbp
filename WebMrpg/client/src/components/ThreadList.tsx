import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, MessageSquare, Pin } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Thread {
  id: string;
  name: string;
  lastActivity: Date;
  unreadCount: number;
  isPinned: boolean;
  messageCount: number;
}

interface ThreadListProps {
  threads: Thread[];
  activeThreadId: string | null;
  onThreadSelect: (id: string) => void;
  onCreateThread: () => void;
}

export default function ThreadList({
  threads,
  activeThreadId,
  onThreadSelect,
  onCreateThread,
}: ThreadListProps) {
  const sortedThreads = [...threads].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return b.lastActivity.getTime() - a.lastActivity.getTime();
  });

  return (
    <div className="flex flex-col h-full bg-background border-r border-border">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Threads</h2>
          <Button
            size="icon"
            variant="ghost"
            onClick={onCreateThread}
            data-testid="button-create-thread"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sortedThreads.map((thread) => (
            <button
              key={thread.id}
              onClick={() => onThreadSelect(thread.id)}
              className={`w-full text-left px-4 py-3 rounded-md hover-elevate active-elevate-2 ${
                activeThreadId === thread.id ? "bg-accent" : ""
              }`}
              data-testid={`thread-item-${thread.id}`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {thread.isPinned && (
                    <Pin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                  )}
                  <h3 className="font-medium text-sm truncate">{thread.name}</h3>
                </div>
                {thread.unreadCount > 0 && (
                  <Badge variant="default" className="h-5 px-1.5 text-xs flex-shrink-0">
                    {thread.unreadCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  <span>{thread.messageCount}</span>
                </div>
                <span>{formatDistanceToNow(thread.lastActivity, { addSuffix: true })}</span>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
