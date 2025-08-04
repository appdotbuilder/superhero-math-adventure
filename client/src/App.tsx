
import { useState, useEffect, useCallback } from 'react';
import { trpc } from '@/utils/trpc';
import { GameLevelSelector } from '@/components/GameLevelSelector';
import { GameActivity } from '@/components/GameActivity';
import { PlayerProgress } from '@/components/PlayerProgress';
import { SuperheroThemeProvider } from '@/components/SuperheroThemeProvider';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
// Using type-only imports for better TypeScript compliance
import type { GameLevel, GameActivity as GameActivityType, SuperheroTheme, PlayerProgress as PlayerProgressType } from '../../server/src/schema';

function App() {
  const [gameState, setGameState] = useState<'welcome' | 'level-select' | 'playing' | 'progress'>('welcome');
  const [playerName, setPlayerName] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<GameLevel | null>(null);
  const [currentActivity, setCurrentActivity] = useState<GameActivityType | null>(null);
  const [gameLevels, setGameLevels] = useState<GameLevel[]>([]);
  const [activities, setActivities] = useState<GameActivityType[]>([]);
  const [themes, setThemes] = useState<SuperheroTheme[]>([]);
  const [playerProgress, setPlayerProgress] = useState<PlayerProgressType[]>([]);
  const [currentTheme, setCurrentTheme] = useState<SuperheroTheme | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load initial data
  const loadGameData = useCallback(async () => {
    try {
      const [levelsResult, themesResult] = await Promise.all([
        trpc.getGameLevels.query(),
        trpc.getSuperheroThemes.query()
      ]);
      setGameLevels(levelsResult);
      setThemes(themesResult);
      
      // Set default theme
      if (themesResult.length > 0) {
        setCurrentTheme(themesResult[0]);
      }
    } catch (error) {
      console.error('Failed to load game data:', error);
      // Since backend handlers are stubs, provide demo data
      const demoLevels: GameLevel[] = [
        {
          id: 1,
          name: '🦸‍♂️ Number Hero Academy',
          description: 'Learn to read and write numbers up to 1000 with Captain Numeral!',
          superhero_theme: 'Captain Numeral',
          level_number: 1,
          skill_type: 'reading_writing',
          min_number: 1,
          max_number: 100,
          is_active: true,
          created_at: new Date()
        },
        {
          id: 2,
          name: '🚀 Place Value Power',
          description: 'Master place values with Decimal Defender!',
          superhero_theme: 'Decimal Defender',
          level_number: 2,
          skill_type: 'place_value',
          min_number: 100,
          max_number: 1000,
          is_active: true,
          created_at: new Date()
        },
        {
          id: 3,
          name: '⚡ Compare & Order Champion',
          description: 'Compare and order numbers with Magnitude Master!',
          superhero_theme: 'Magnitude Master',
          level_number: 3,
          skill_type: 'comparing_ordering',
          min_number: 1,
          max_number: 1000,
          is_active: true,
          created_at: new Date()
        }
      ];

      const demoThemes: SuperheroTheme[] = [
        {
          id: 1,
          name: 'Captain Numeral',
          description: 'The hero of reading and writing numbers!',
          primary_color: '#3B82F6',
          secondary_color: '#60A5FA',
          icon_url: null,
          background_url: null,
          power_description: 'Can see through any number puzzle!',
          created_at: new Date()
        },
        {
          id: 2,
          name: 'Decimal Defender',
          description: 'Guardian of place values!',
          primary_color: '#10B981',
          secondary_color: '#34D399',
          icon_url: null,
          background_url: null,
          power_description: 'Protects the hundreds, tens, and ones!',
          created_at: new Date()
        },
        {
          id: 3,
          name: 'Magnitude Master',
          description: 'Expert in comparing numbers!',
          primary_color: '#F59E0B',
          secondary_color: '#FBBF24',
          icon_url: null,
          background_url: null,
          power_description: 'Can instantly tell which number is bigger!',
          created_at: new Date()
        }
      ];

      setGameLevels(demoLevels);
      setThemes(demoThemes);
      setCurrentTheme(demoThemes[0]);
    }
  }, []);

  useEffect(() => {
    loadGameData();
  }, [loadGameData]);

  const startGame = async () => {
    if (!playerName.trim()) return;
    setGameState('level-select');
  };

  const selectLevel = async (level: GameLevel) => {
    setSelectedLevel(level);
    setIsLoading(true);
    
    try {
      const activitiesResult = await trpc.getActivitiesByLevel.query({ level_id: level.id });
      setActivities(activitiesResult);
      
      // Find matching theme
      const matchingTheme = themes.find(theme => theme.name === level.superhero_theme);
      if (matchingTheme) {
        setCurrentTheme(matchingTheme);
      }
      
      setGameState('playing');
      
      if (activitiesResult.length > 0) {
        setCurrentActivity(activitiesResult[0]);
      }
    } catch (error) {
      console.error('Failed to load activities:', error);
      // Demo activities for each skill type
      const demoActivities: GameActivityType[] = level.skill_type === 'reading_writing' ? [
        {
          id: 1,
          level_id: level.id,
          activity_type: 'multiple_choice',
          question_text: 'How do you write the number "four hundred twenty-three" in digits?',
          correct_answer: '423',
          options: ['423', '432', '243', '324'],
          points: 10,
          difficulty: 'easy',
          created_at: new Date()
        },
        {
          id: 2,
          level_id: level.id,
          activity_type: 'drag_drop',
          question_text: 'Drag the number words to match their digit form',
          correct_answer: 'two hundred fifty-six',
          options: ['two hundred fifty-six', 'three hundred forty-two', 'one hundred sixty-seven'],
          points: 15,
          difficulty: 'medium',
          created_at: new Date()
        }
      ] : level.skill_type === 'place_value' ? [
        {
          id: 3,
          level_id: level.id,
          activity_type: 'multiple_choice',
          question_text: 'In the number 567, what digit is in the tens place?',
          correct_answer: '6',
          options: ['5', '6', '7', '0'],
          points: 10,
          difficulty: 'easy',
          created_at: new Date()
        },
        {
          id: 4,
          level_id: level.id,
          activity_type: 'matching',
          question_text: 'Match each number to its expanded form',
          correct_answer: '300 + 40 + 5',
          options: ['300 + 40 + 5', '400 + 30 + 5', '300 + 50 + 4'],
          points: 15,
          difficulty: 'medium',
          created_at: new Date()
        }
      ] : [
        {
          id: 5,
          level_id: level.id,
          activity_type: 'multiple_choice',
          question_text: 'Which number is the largest?',
          correct_answer: '756',
          options: ['756', '675', '567', '657'],
          points: 10,
          difficulty: 'easy',
          created_at: new Date()
        },
        {
          id: 6,
          level_id: level.id,
          activity_type: 'drag_drop',
          question_text: 'Put these numbers in order from smallest to largest',
          correct_answer: '234, 342, 423, 432',
          options: ['234', '342', '423', '432'],
          points: 15,
          difficulty: 'medium',
          created_at: new Date()
        }
      ];
      
      setActivities(demoActivities);
      setCurrentActivity(demoActivities[0]);
      setGameState('playing');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPlayerProgress = async () => {
    if (!playerName) return;
    
    try {
      const progressResult = await trpc.getPlayerProgress.query({ player_name: playerName });
      setPlayerProgress(progressResult);
      setGameState('progress');
    } catch (error) {
      console.error('Failed to load player progress:', error);
      // Demo progress data
      setPlayerProgress([]);
      setGameState('progress');
    }
  };

  const calculateProgress = () => {
    if (gameLevels.length === 0) return 0;
    const completedLevels = playerProgress.filter(p => p.is_completed).length;
    return Math.round((completedLevels / gameLevels.length) * 100);
  };

  const backToLevelSelect = () => {
    setSelectedLevel(null);
    setCurrentActivity(null);
    setActivities([]);
    setGameState('level-select');
  };

  const restartGame = () => {
    setPlayerName('');
    setSelectedLevel(null);
    setCurrentActivity(null);
    setActivities([]);
    setPlayerProgress([]);
    setGameState('welcome');
  };

  return (
    <SuperheroThemeProvider theme={currentTheme}>
      <div className="min-h-screen transition-all duration-500" 
           style={{ 
             background: currentTheme ? 
               `linear-gradient(135deg, ${currentTheme.primary_color}15, ${currentTheme.secondary_color}15)` : 
               'linear-gradient(135deg, #3B82F615, #60A5FA15)'
           }}>
        <div className="container mx-auto p-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              🦸‍♂️ Math Hero Academy 🦸‍♀️
            </h1>
            <p className="text-lg text-gray-600">
              Join our superhero team and master numbers up to 1000! 🚀
            </p>
            {playerName && (
              <Badge variant="outline" className="mt-2 text-sm">
                Hero-in-Training: {playerName} 🌟
              </Badge>
            )}
          </div>

          {/* Navigation */}
          {gameState !== 'welcome' && (
            <div className="flex justify-between items-center mb-6">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setGameState('level-select')}
                  disabled={gameState === 'level-select'}
                >
                  🎯 Levels
                </Button>
                <Button
                  variant="outline"
                  onClick={loadPlayerProgress}
                  disabled={gameState === 'progress'}
                >
                  📊 Progress
                </Button>
              </div>
              <Button variant="ghost" onClick={restartGame}>
                🔄 New Hero
              </Button>
            </div>
          )}

          {/* Game States */}
          {gameState === 'welcome' && (
            <WelcomeScreen
              playerName={playerName}
              onPlayerNameChange={setPlayerName}
              onStartGame={startGame}
            />
          )}

          {gameState === 'level-select' && (
            <GameLevelSelector
              levels={gameLevels}
              themes={themes}
              playerProgress={playerProgress}
              onSelectLevel={selectLevel}
              isLoading={isLoading}
            />
          )}

          {gameState === 'playing' && selectedLevel && currentActivity && (
            <div className="space-y-6">
              {/* Level Header */}
              <Card className="border-2" style={{ borderColor: currentTheme?.primary_color || '#3B82F6' }}>
                <CardHeader className="text-center" style={{ backgroundColor: `${currentTheme?.primary_color || '#3B82F6'}10` }}>
                  <CardTitle className="flex items-center justify-center gap-2">
                    <span className="text-2xl">{selectedLevel.name}</span>
                  </CardTitle>
                  <p className="text-gray-600">{selectedLevel.description}</p>
                  <div className="flex justify-center gap-4 mt-2">
                    <Badge variant="secondary">Level {selectedLevel.level_number}</Badge>
                    <Badge variant="outline">{selectedLevel.skill_type.replace('_', ' ').toUpperCase()}</Badge>
                    <Badge variant="outline">Numbers {selectedLevel.min_number}-{selectedLevel.max_number}</Badge>
                  </div>
                </CardHeader>
              </Card>

              {/* Current Activity */}
              <GameActivity
                activity={currentActivity}
                activities={activities}
                playerName={playerName}
                theme={currentTheme}
                onActivityComplete={(score: number) => {
                  console.log(`Activity completed with score: ${score}`);
                  // Move to next activity or complete level
                  const currentIndex = activities.findIndex(a => a.id === currentActivity.id);
                  if (currentIndex < activities.length - 1) {
                    setCurrentActivity(activities[currentIndex + 1]);
                  } else {
                    // Level completed!
                    backToLevelSelect();
                  }
                }}
                onBackToLevels={backToLevelSelect}
              />
            </div>
          )}

          {gameState === 'progress' && (
            <PlayerProgress
              playerName={playerName}
              progress={playerProgress}
              levels={gameLevels}
              totalProgress={calculateProgress()}
              onBackToLevels={() => setGameState('level-select')}
            />
          )}

          {/* Footer */}
          <div className="text-center mt-12 text-sm text-gray-500">
            <p>🎯 Practice makes perfect! Keep training to become a Math Hero! 🏆</p>
            {/* Development Note */}
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800">
              <p className="text-xs">
                📝 <strong>Development Note:</strong> This demo uses placeholder data since backend handlers are stubs. 
                In production, all game data, progress tracking, and activities would be stored in a database.
              </p>
            </div>
          </div>
        </div>
      </div>
    </SuperheroThemeProvider>
  );
}

export default App;
