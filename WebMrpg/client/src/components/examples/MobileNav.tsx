import MobileNav from '../MobileNav';
import { useState } from 'react';

export default function MobileNavExample() {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'threads' | 'character' | 'menu'>('campaigns');

  return (
    <div className="h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center bg-muted">
        <p className="text-muted-foreground">Active tab: {activeTab}</p>
      </div>
      <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
