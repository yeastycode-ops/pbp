import CampaignSidebar from '../CampaignSidebar';
import { useState } from 'react';

export default function CampaignSidebarExample() {
  const [activeCampaignId, setActiveCampaignId] = useState('1');

  const mockCampaigns = [
    { id: '1', name: 'Dragon Heist', unreadCount: 3, isActive: true, memberCount: 5 },
    { id: '2', name: 'Curse of Strahd', unreadCount: 0, isActive: false, memberCount: 4 },
    { id: '3', name: 'Tales from the Loop', unreadCount: 12, isActive: false, memberCount: 6 },
  ];

  return (
    <div className="h-screen">
      <CampaignSidebar
        campaigns={mockCampaigns}
        activeCampaignId={activeCampaignId}
        onCampaignSelect={(id) => {
          console.log('Campaign selected:', id);
          setActiveCampaignId(id);
        }}
        onCreateCampaign={() => console.log('Create campaign clicked')}
      />
    </div>
  );
}
