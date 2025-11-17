import ThreadList from '../ThreadList';
import { useState } from 'react';

export default function ThreadListExample() {
  const [activeThreadId, setActiveThreadId] = useState('1');

  const mockThreads = [
    {
      id: '1',
      name: 'The Yawning Portal',
      lastActivity: new Date(Date.now() - 1000 * 60 * 30),
      unreadCount: 2,
      isPinned: true,
      messageCount: 145,
    },
    {
      id: '2',
      name: 'Undermountain Level 1',
      lastActivity: new Date(Date.now() - 1000 * 60 * 60 * 2),
      unreadCount: 0,
      isPinned: false,
      messageCount: 89,
    },
    {
      id: '3',
      name: 'Character Planning',
      lastActivity: new Date(Date.now() - 1000 * 60 * 60 * 24),
      unreadCount: 5,
      isPinned: false,
      messageCount: 23,
    },
  ];

  return (
    <div className="h-screen w-80">
      <ThreadList
        threads={mockThreads}
        activeThreadId={activeThreadId}
        onThreadSelect={(id) => {
          console.log('Thread selected:', id);
          setActiveThreadId(id);
        }}
        onCreateThread={() => console.log('Create thread clicked')}
      />
    </div>
  );
}
