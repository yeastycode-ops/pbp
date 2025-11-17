import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import TopBar from "@/components/TopBar";
import CampaignSidebar from "@/components/CampaignSidebar";
import ThreadList from "@/components/ThreadList";
import ThreadView from "@/components/ThreadView";
import CharacterSheet from "@/components/CharacterSheet";
import MobileNav from "@/components/MobileNav";
import type { Campaign, Thread, Post, Character } from "@shared/schema";

type MobileTab = "campaigns" | "threads" | "character" | "menu";

export default function MainLayout() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  // URL params
  const [matchCampaign, paramsCampaign] = useRoute("/campaign/:campaignId");
  const [matchThread, paramsThread] = useRoute("/campaign/:campaignId/thread/:threadId");
  
  const activeCampaignId = matchThread ? paramsThread.campaignId : (matchCampaign ? paramsCampaign.campaignId : null);
  const activeThreadId = matchThread ? paramsThread.threadId : null;
  
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("threads");

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  // Fetch campaigns
  const { data: campaigns = [] } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
    enabled: !!user,
  });

  // Fetch threads for active campaign
  const { data: threads = [] } = useQuery<Thread[]>({
    queryKey: ["/api/campaigns", activeCampaignId, "threads"],
    enabled: !!activeCampaignId,
  });

  // Fetch posts for active thread
  const { data: posts = [] } = useQuery<Post[]>({
    queryKey: ["/api/threads", activeThreadId, "posts"],
    enabled: !!activeThreadId,
  });

  // Fetch characters for active campaign
  const { data: characters = [] } = useQuery<Character[]>({
    queryKey: ["/api/campaigns", activeCampaignId, "characters"],
    enabled: !!activeCampaignId,
  });

  // Auto-select first campaign if none selected
  useEffect(() => {
    if (campaigns.length > 0 && !activeCampaignId) {
      setLocation(`/campaign/${campaigns[0].id}`);
    }
  }, [campaigns, activeCampaignId, setLocation]);

  // Auto-select first thread if none selected
  useEffect(() => {
    if (threads.length > 0 && activeCampaignId && !activeThreadId) {
      setLocation(`/campaign/${activeCampaignId}/thread/${threads[0].id}`);
    }
  }, [threads, activeCampaignId, activeThreadId, setLocation]);

  // Auto-select first character
  useEffect(() => {
    if (characters.length > 0 && !activeCharacterId) {
      const myCharacter = characters.find(c => c.ownerId === user?.id && c.type === "pc");
      setActiveCharacterId(myCharacter?.id || characters[0].id);
    }
  }, [characters, activeCharacterId, user]);

  const activeCampaign = campaigns.find(c => c.id === activeCampaignId);
  const activeThread = threads.find(t => t.id === activeThreadId);
  const activeCharacter = characters.find(c => c.id === activeCharacterId);

  // Transform character data for CharacterSheet component
  const transformedCharacter = activeCharacter ? {
    id: activeCharacter.id,
    name: activeCharacter.name,
    type: activeCharacter.type as "pc" | "npc" | "knowledge",
    sections: Object.entries(activeCharacter.sheetData as any || {}).map(([key, section]: any) => ({
      id: key,
      title: section.title || key,
      fields: Object.entries(section.fields || {}).map(([fieldKey, field]: any) => ({
        id: fieldKey,
        label: field.label || fieldKey,
        value: field.value,
        type: field.type || "text",
        editable: field.editable !== false,
      })),
    })),
    macros: [], // TODO: fetch macros
  } : null;

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (authLoading || !user) {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="h-screen flex flex-col">
      <TopBar
        userName={user.firstName || user.email || "User"}
        campaignName={activeCampaign?.name}
        onLogout={handleLogout}
        onSettings={() => console.log("Settings")}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <div className="hidden lg:block w-64 flex-shrink-0">
          <CampaignSidebar
            campaigns={campaigns.map(c => ({
              id: c.id,
              name: c.name,
              unreadCount: 0,
              isActive: c.id === activeCampaignId,
              memberCount: 0,
            }))}
            activeCampaignId={activeCampaignId || ""}
            onCampaignSelect={(id) => setLocation(`/campaign/${id}`)}
            onCreateCampaign={() => console.log("Create campaign")}
          />
        </div>

        <div className="hidden md:block md:w-80 lg:w-80 flex-shrink-0">
          <ThreadList
            threads={threads.map(t => ({
              id: t.id,
              name: t.name,
              lastActivity: new Date(t.updatedAt || Date.now()),
              unreadCount: 0,
              isPinned: t.isPinned || false,
              messageCount: 0,
            }))}
            activeThreadId={activeThreadId || ""}
            onThreadSelect={(id) => setLocation(`/campaign/${activeCampaignId}/thread/${id}`)}
            onCreateThread={() => console.log("Create thread")}
          />
        </div>

        <div className={`flex-1 ${mobileTab !== "threads" ? "hidden md:flex" : "flex"} md:flex flex-col pb-14 md:pb-0`}>
          <ThreadView
            thread={activeThread ? {
              id: activeThread.id,
              name: activeThread.name,
              lastActivity: new Date(activeThread.updatedAt || Date.now()),
              unreadCount: 0,
              isPinned: activeThread.isPinned || false,
              messageCount: posts.length,
            } : null}
            posts={posts.map(p => ({
              id: p.id,
              authorName: "User", // TODO: join with users table
              characterName: p.characterId ? characters.find(c => c.id === p.characterId)?.name : undefined,
              content: p.content,
              timestamp: new Date(p.createdAt || Date.now()),
              type: p.postType as any,
              diceRoll: p.diceRoll as any,
            }))}
            characters={characters.filter(c => c.type === "pc" || c.type === "npc").map(c => ({
              id: c.id,
              name: c.name,
            }))}
            onPostSubmit={(data) => console.log("Post submitted:", data)}
            onPostEdit={(id) => console.log("Edit post:", id)}
            onPostDelete={(id) => console.log("Delete post:", id)}
          />
        </div>

        <div className="hidden lg:block w-96 flex-shrink-0">
          {transformedCharacter && (
            <CharacterSheet
              character={transformedCharacter}
              onFieldChange={(sectionId, fieldId, value) =>
                console.log("Field changed:", sectionId, fieldId, value)
              }
              onMacroExecute={(macroId) => console.log("Macro executed:", macroId)}
            />
          )}
        </div>

        <div className={`md:hidden ${mobileTab === "campaigns" ? "block" : "hidden"} w-full pb-14`}>
          <CampaignSidebar
            campaigns={campaigns.map(c => ({
              id: c.id,
              name: c.name,
              unreadCount: 0,
              isActive: c.id === activeCampaignId,
              memberCount: 0,
            }))}
            activeCampaignId={activeCampaignId || ""}
            onCampaignSelect={(id) => {
              setLocation(`/campaign/${id}`);
              setMobileTab("threads");
            }}
            onCreateCampaign={() => console.log("Create campaign")}
          />
        </div>

        <div className={`md:hidden ${mobileTab === "character" ? "block" : "hidden"} w-full pb-14`}>
          {transformedCharacter && (
            <CharacterSheet
              character={transformedCharacter}
              onFieldChange={(sectionId, fieldId, value) =>
                console.log("Field changed:", sectionId, fieldId, value)
              }
              onMacroExecute={(macroId) => console.log("Macro executed:", macroId)}
            />
          )}
        </div>
      </div>

      <MobileNav activeTab={mobileTab} onTabChange={setMobileTab} />
    </div>
  );
}
