import PostCard from '../PostCard';

export default function PostCardExample() {
  const mockPosts = [
    {
      id: '1',
      authorName: 'Alice',
      characterName: 'Aria the Brave',
      content: 'I draw my sword and charge at the goblin, yelling a battle cry!',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      type: 'in-character' as const,
      diceRoll: {
        formula: '1d20+5',
        result: 23,
        breakdown: '[18] + 5',
        isCritical: false,
      },
    },
    {
      id: '2',
      authorName: 'GM',
      content: 'The ancient door creaks open, revealing a dimly lit chamber. Shadows dance on the walls as your torchlight flickers. In the center of the room, you see a pedestal with a glowing crystal.',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      type: 'gm-narration' as const,
    },
    {
      id: '3',
      authorName: 'Bob',
      content: 'Hey everyone, I might be a bit late to the next session. Should be there by 7:30 though!',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      type: 'out-of-character' as const,
      isEdited: true,
    },
  ];

  return (
    <div className="space-y-4 p-4 max-w-3xl">
      {mockPosts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onEdit={() => console.log('Edit post:', post.id)}
          onDelete={() => console.log('Delete post:', post.id)}
        />
      ))}
    </div>
  );
}
