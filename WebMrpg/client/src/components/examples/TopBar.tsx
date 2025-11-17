import TopBar from '../TopBar';

export default function TopBarExample() {
  return (
    <TopBar
      userName="Alice"
      campaignName="Dragon Heist"
      onLogout={() => console.log('Logout clicked')}
      onSettings={() => console.log('Settings clicked')}
    />
  );
}
