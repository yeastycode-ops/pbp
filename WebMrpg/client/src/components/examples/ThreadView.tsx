import ThreadView from '../ThreadView';

export default function ThreadViewExample() {
  const mockThread = {
    id: '1',
    name: 'The Yawning Portal',
  };

  const mockPosts = [
    {
      id: '1',
      authorName: 'GM',
      content: 'You enter the famous Yawning Portal tavern. The smell of ale and roasted meat fills your nostrils. A bard plays a lively tune in the corner.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      type: 'gm-narration' as const,
    },
    {
      id: '2',
      authorName: 'Alice',
      characterName: 'Aria the Brave',
      content: 'I approach the bar and order an ale, keeping my eyes on the entrance.',
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      type: 'in-character' as const,
    },
    {
      id: '3',
      authorName: 'Bob',
      characterName: 'Thornwick',
      content: 'I scan the room, looking for anyone who might be hiring adventurers.',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      type: 'in-character' as const,
      diceRoll: {
        formula: '1d20+3',
        result: 18,
        breakdown: '[15] + 3',
      },
    },
  ];

  const mockCharacters = [
    { id: '1', name: 'Aria the Brave' },
    { id: '2', name: 'Thornwick' },
  ];

  return (
    <div className="h-screen">
      <ThreadView
        thread={mockThread}
        posts={mockPosts}
        characters={mockCharacters}
        onPostSubmit={(data) => console.log('Post submitted:', data)}
        onPostEdit={(id) => console.log('Edit post:', id)}
        onPostDelete={(id) => console.log('Delete post:', id)}
      />
    </div>
  );
}
