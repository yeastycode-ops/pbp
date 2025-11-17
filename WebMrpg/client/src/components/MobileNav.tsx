import { Button } from "@/components/ui/button";
import { BookOpen, MessageSquare, User, Menu } from "lucide-react";

type MobileTab = "campaigns" | "threads" | "character" | "menu";

interface MobileNavProps {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
}

export default function MobileNav({ activeTab, onTabChange }: MobileNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background flex md:hidden z-50">
      <Button
        variant="ghost"
        className={`flex-1 rounded-none h-14 flex flex-col gap-1 ${
          activeTab === "campaigns" ? "bg-accent" : ""
        }`}
        onClick={() => onTabChange("campaigns")}
        data-testid="mobile-tab-campaigns"
      >
        <BookOpen className="h-5 w-5" />
        <span className="text-xs">Campaigns</span>
      </Button>
      <Button
        variant="ghost"
        className={`flex-1 rounded-none h-14 flex flex-col gap-1 ${
          activeTab === "threads" ? "bg-accent" : ""
        }`}
        onClick={() => onTabChange("threads")}
        data-testid="mobile-tab-threads"
      >
        <MessageSquare className="h-5 w-5" />
        <span className="text-xs">Threads</span>
      </Button>
      <Button
        variant="ghost"
        className={`flex-1 rounded-none h-14 flex flex-col gap-1 ${
          activeTab === "character" ? "bg-accent" : ""
        }`}
        onClick={() => onTabChange("character")}
        data-testid="mobile-tab-character"
      >
        <User className="h-5 w-5" />
        <span className="text-xs">Character</span>
      </Button>
      <Button
        variant="ghost"
        className={`flex-1 rounded-none h-14 flex flex-col gap-1 ${
          activeTab === "menu" ? "bg-accent" : ""
        }`}
        onClick={() => onTabChange("menu")}
        data-testid="mobile-tab-menu"
      >
        <Menu className="h-5 w-5" />
        <span className="text-xs">Menu</span>
      </Button>
    </div>
  );
}
