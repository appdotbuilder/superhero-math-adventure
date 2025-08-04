
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { GameLevel, SuperheroTheme, PlayerProgress } from '../../../server/src/schema';

interface GameLevelSelectorProps {
  levels: GameLevel[];
  themes: SuperheroTheme[];
  playerProgress: PlayerProgress[];
  onSelectLevel: (level: GameLevel) => void;
  isLoading: boolean;
}

export function GameLevelSelector({ 
  levels, 
  themes, 
  playerProgress, 
  onSelectLevel, 
  isLoading 
}: GameLevelSelectorProps) {
  
  const getThemeForLevel = (themeName: string) => {
    return themes.find(theme => theme.name === themeName);
  };

  const getLevelProgress = (levelId: number) => {
    const levelProgressEntries = playerProgress.filter(p => p.level_id === levelId);
    if (levelProgressEntries.length === 0) return 0;
    
    const completed = levelProgressEntries.filter(p => p.is_completed).length;
    return Math.round((completed / levelProgressEntries.length) * 100);
  };

  const getSkillTypeEmoji = (skillType: string) => {
    switch (skillType) {
      case 'reading_writing': return '📝';
      case 'place_value': return '🏗️';
      case 'comparing_ordering': return '⚖️';
      default: return '🎯';
    }
  };

  const getSkillTypeDescription = (skillType: string) => {
    switch (skillType) {
      case 'reading_writing': return 'Learn to read and write numbers in digits and words';
      case 'place_value': return 'Understand hundreds, tens, and ones places';
      case 'comparing_ordering': return 'Compare numbers and put them in order';
      default: return 'Mathematical skills training';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Choose Your Mission! 🎯</h2>
        <p className="text-gray-600">Select a level to start your superhero training</p>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-1">
        {levels.map((level: GameLevel) => {
          const theme = getThemeForLevel(level.superhero_theme);
          const progress = getLevelProgress(level.id);
          const isCompleted = progress === 100;

          return (
            <Card 
              key={level.id} 
              className="border-2 hover:shadow-lg transition-all duration-200 cursor-pointer"
              style={{ 
                borderColor: theme?.primary_color || '#3B82F6',
                backgroundColor: `${theme?.primary_color || '#3B82F6'}05`
              }}
              onClick={() => onSelectLevel(level)}
            >
              <CardHeader 
                className="pb-4"
                style={{ backgroundColor: `${theme?.primary_color || '#3B82F6'}10` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2 text-xl">
                      <span className="text-2xl">{getSkillTypeEmoji(level.skill_type)}</span>
                      {level.name}
                      {isCompleted && <span className="text-green-500">✅</span>}
                    </CardTitle>
                    <p className="text-gray-600 mt-1">{level.description}</p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className="ml-2"
                    style={{ 
                      borderColor: theme?.primary_color || '#3B82F6',
                      color: theme?.primary_color || '#3B82F6'
                    }}
                  >
                    Level {level.level_number}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Skill Description */}
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>Mission Objective:</strong> {getSkillTypeDescription(level.skill_type)}
                  </p>
                </div>

                {/* Level Details */}
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    {level.skill_type.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <Badge variant="outline">
                    Numbers {level.min_number}-{level.max_number}
                  </Badge>
                  {theme && (
                    <Badge 
                      variant="outline"
                      style={{ 
                        borderColor: theme.secondary_color,
                        color: theme.secondary_color
                      }}
                    >
                      🦸‍♂️ {theme.name}
                    </Badge>
                  )}
                </div>

                {/* Progress Bar */}
                {progress > 0 && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <Progress 
                      value={progress} 
                      className="h-2"
                    />
                  </div>
                )}

                {/* Superhero Theme Info */}
                {theme && (
                  <div 
                    className="p-3 rounded-lg"
                    style={{ backgroundColor: `${theme.secondary_color}15` }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">🦸‍♂️ Hero Power:</span>
                    </div>
                    <p className="text-sm text-gray-700">{theme.power_description}</p>
                  </div>
                )}

                {/* Action Button */}
                <Button 
                  className="w-full mt-4"
                  style={{ 
                    backgroundColor: theme?.primary_color || '#3B82F6',
                    borderColor: theme?.primary_color || '#3B82F6'
                  }}
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    onSelectLevel(level);
                  }}
                >
                  {isCompleted ? '🔄 Practice Again' : '🚀 Start Mission'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {levels.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-4xl mb-4">🎮</div>
            <h3 className="text-xl font-semibold mb-2">No Levels Available Yet</h3>
            <p className="text-gray-600">
              The superhero training levels are being prepared! Check back soon.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
