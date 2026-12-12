import React from 'react';
import { AboutScreen } from './components/AboutScreen';
import { AchievementsScreen } from './components/AchievementsScreen';
import { GameShellLayout } from './components/GameShellLayout';
import { GameplayScreen } from './components/GameplayScreen';
import { HintsScreen } from './components/HintsScreen';
import { HomeScreen } from './components/HomeScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { LevelMapScreen } from './components/LevelMapScreen';
import { ModesHubScreen } from './components/ModesHubScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashScreen } from './components/SplashScreen';
import { StatsScreen } from './components/StatsScreen';
import { StoreScreen } from './components/StoreScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { WorldsScreen } from './components/WorldsScreen';
import { GameProvider, useGame } from './context/GameContext';

const ScreenRouter: React.FC = () => {
  const { screen } = useGame();

  if (screen === 'splash') return <SplashScreen />;
  if (screen === 'welcome') return <WelcomeScreen />;

  const isGameplay = screen === 'gameplay';

  return (
    <GameShellLayout hideBottomNav={isGameplay}>
      {screen === 'home' && <HomeScreen />}
      {screen === 'worlds' && <WorldsScreen />}
      {screen === 'level_map' && <LevelMapScreen />}
      {screen === 'gameplay' && <GameplayScreen />}
      {screen === 'modes' && <ModesHubScreen />}
      {screen === 'store' && <StoreScreen />}
      {screen === 'hints' && <HintsScreen />}
      {screen === 'achievements' && <AchievementsScreen />}
      {screen === 'leaderboard' && <LeaderboardScreen />}
      {screen === 'profile' && <ProfileScreen />}
      {screen === 'stats' && <StatsScreen />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'about' && <AboutScreen />}
    </GameShellLayout>
  );
};

export default function App() {
  return (
    <GameProvider>
      <ScreenRouter />
    </GameProvider>
  );
}
