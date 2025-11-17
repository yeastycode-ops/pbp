import PostComposer from '../PostComposer';

export default function PostComposerExample() {
  const mockCharacters = [
    { id: '1', name: 'Aria the Brave' },
    { id: '2', name: 'Thornwick the Wise' },
    { id: '3', name: 'Shadowblade' },
  ];

  return (
    <div className="max-w-3xl">
      <PostComposer
        characters={mockCharacters}
        onSubmit={(data) => console.log('Post submitted:', data)}
      />
    </div>
  );
}
