import CharacterSheet from '../CharacterSheet';

export default function CharacterSheetExample() {
  const mockCharacter = {
    id: '1',
    name: 'Aria the Brave',
    type: 'pc' as const,
    sections: [
      {
        id: 'stats',
        title: 'Attributes',
        fields: [
          { id: 'str', label: 'Strength', value: 16, type: 'number' as const, editable: true },
          { id: 'dex', label: 'Dexterity', value: 14, type: 'number' as const, editable: true },
          { id: 'con', label: 'Constitution', value: 15, type: 'number' as const, editable: true },
          { id: 'int', label: 'Intelligence', value: 10, type: 'number' as const, editable: true },
          { id: 'wis', label: 'Wisdom', value: 12, type: 'number' as const, editable: true },
          { id: 'cha', label: 'Charisma', value: 8, type: 'number' as const, editable: true },
        ],
      },
      {
        id: 'vitals',
        title: 'Vitals',
        fields: [
          { id: 'hp', label: 'Hit Points', value: 45, type: 'number' as const, editable: true },
          { id: 'maxhp', label: 'Max HP', value: 52, type: 'number' as const, editable: true },
          { id: 'ac', label: 'Armor Class', value: 18, type: 'number' as const, editable: true },
          { id: 'level', label: 'Level', value: 5, type: 'number' as const, editable: true },
        ],
      },
      {
        id: 'background',
        title: 'Background',
        fields: [
          {
            id: 'bio',
            label: 'Biography',
            value: 'A noble knight seeking to restore her family honor.',
            type: 'textarea' as const,
            editable: true,
          },
        ],
      },
    ],
    macros: [
      { id: '1', name: 'Longsword Attack', formula: '1d20+5', type: 'public' as const },
      { id: '2', name: 'Damage', formula: '1d8+3', type: 'public' as const },
      { id: '3', name: 'Healing Surge', formula: '2d8+2', type: 'private' as const },
    ],
  };

  return (
    <div className="h-screen w-96">
      <CharacterSheet
        character={mockCharacter}
        onFieldChange={(sectionId, fieldId, value) =>
          console.log('Field changed:', sectionId, fieldId, value)
        }
        onMacroExecute={(macroId) => console.log('Macro executed:', macroId)}
      />
    </div>
  );
}
