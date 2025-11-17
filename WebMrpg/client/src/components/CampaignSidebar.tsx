import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Users, BookOpen } from "lucide-react";

interface Campaign {
  id: string;
  name: string;
  unreadCount: number;
  isActive: boolean;
  memberCount: number;
}

interface CampaignSidebarProps {
  campaigns: Campaign[];
  activeCampaignId: string | null;
  onCampaignSelect: (id: string) => void;
  onCreateCampaign: () => void;
}

export default function CampaignSidebar({
  campaigns,
  activeCampaignId,
  onCampaignSelect,
  onCreateCampaign,
}: CampaignSidebarProps) {
  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-sidebar-foreground">Campaigns</h2>
          <Button
            size="icon"
            variant="ghost"
            onClick={onCreateCampaign}
            data-testid="button-create-campaign"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {campaigns.map((campaign) => (
            <button
              key={campaign.id}
              onClick={() => onCampaignSelect(campaign.id)}
              className={`w-full text-left px-3 py-3 rounded-md hover-elevate active-elevate-2 flex items-center gap-3 ${
                activeCampaignId === campaign.id ? "bg-sidebar-accent" : ""
              }`}
              data-testid={`campaign-item-${campaign.id}`}
            >
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                  {campaign.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium text-sm text-sidebar-foreground truncate">
                    {campaign.name}
                  </h3>
                  {campaign.unreadCount > 0 && (
                    <Badge variant="default" className="h-5 px-1.5 text-xs">
                      {campaign.unreadCount}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  <span>{campaign.memberCount}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
