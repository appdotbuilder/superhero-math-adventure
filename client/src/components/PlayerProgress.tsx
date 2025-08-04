
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { PlayerProgress as PlayerProgressType, GameLevel } from '../../../server/src/schema';

interface PlayerProgressProps {
  playerName: string;
  progress: PlayerProgressType[];
  levels: GameLevel[];
  totalProgress: number;
  onBackToLevels: () => void;
}

export function PlayerProgress({ 
  playerName, 
  progress, 
  levels, 
  totalProgress, 
  onBackToLevels 
}: PlayerProgressProps) {
  
  const getTotalScore = () => {
    return progress.reduce((total: number, p: PlayerProgressType) => total + p.score, 0);
  };

  const getTotalActivitiesCompleted = () => {
    return progress.filter((p: PlayerProgressType) => p.is_completed).length;
  };

  const getTotalTimeSpent = () => {
    const totalSeconds = progress.reduce((total: number, p: PlayerProgressType) => total + p.time_spent_seconds, 0);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}m ${seconds}s`;
  };

  const getAverageScore = () => {
    const completedActivities = progress.filter((p: PlayerProgressType) => p.is_completed);
    if (completedActivities.length === 0) return 0;
    return Math.round(completedActivities.reduce((total: number, p: PlayerProgressType) => total + p.score, 0) / completedActivities.length);
  };

  const getLevelProgress = (levelId: number) => {
    const levelProgressEntries = progress.filter((p: PlayerProgressType) => p.level_id === levelId);
    return levelProgressEntries;
  };

  const getRank = () => {
    const totalScore = getTotalScore();
    if (totalScore >= 500) return { rank: 'Math Superhero', emoji: '🦸‍♂️', color: 'text-purple-600' };
    if (totalScore >= 300) return { rank: 'Math Hero', emoji: '🌟', color: 'text-blue-600' };
    if (totalScore >= 150) return { rank: 'Math Champion', emoji: '🏆', color: 'text-yellow-600' };
    if (totalScore >= 50) return { rank: 'Math Explorer', emoji: '🔍', color: 'text-green-600' };
    return { rank: 'Math Apprentice', emoji: '🎯', color: 'text-gray-600' };
  };

  const rank = getRank();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Hero Progress Report 📊</h2>
        <p className="text-gray-600">Keep up the amazing work, {playerName}!</p>
      </div>

      {/* Overall Stats */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{getTotalScore()}</div>
            <div className="text-sm text-gray-600">Total Points</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{getTotalActivitiesCompleted()}</div>
            <div className="text-sm text-gray-600">Activities Completed</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{getAverageScore()}</div>
            <div className="text-sm text-gray-600">Average Score</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{getTotalTimeSpent()}</div>
            <div className="text-sm text-gray-600">Time Played</div>
          </CardContent>
        </Card>
      </div>

      {/* Hero Rank */}
      <Card className="border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
        <CardContent className="p-6 text-center">
          <div className="text-4xl mb-2">{rank.emoji}</div>
          <div className={`text-2xl font-bold ${rank.color} mb-2`}>{rank.rank}</div>
          <div className="text-gray-600">
            {rank.rank === 'Math Superhero' ? 
              'You are a true Math Superhero! Amazing work!' :
              'Keep practicing to reach the next rank!'
            }
          </div>
        </CardContent>
      </Card>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Course Completion</span>
              <span>{totalProgress}%</span>
            </div>
            <Progress value={totalProgress} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Level-by-Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Level Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {levels.map((level: GameLevel) => {
            const levelProgress = getLevelProgress(level.id);
            const completed = levelProgress.filter((p: PlayerProgressType) => p.is_completed).length;
            const totalAttempts = levelProgress.length;
            const levelScore = levelProgress.reduce((sum: number, p: PlayerProgressType) => sum + p.score, 0);
            
            return (
              <div key={level.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{level.name}</h4>
                  <Badge variant="outline">Level {level.level_number}</Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                  <div className="text-center">
                    <div className="font-bold text-green-600">{completed}</div>
                    <div className="text-gray-600">Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-blue-600">{levelScore}</div>
                    <div className="text-gray-600">Points</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-purple-600">{totalAttempts}</div>
                    <div className="text-gray-600">Attempts</div>
                  </div>
                </div>

                {totalAttempts > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Progress</span>
                      <span>{completed} / {totalAttempts} activities</span>
                    </div>
                    <Progress value={(completed / totalAttempts) * 100} className="h-2" />
                  </div>
                )}

                {totalAttempts === 0 && (
                  <div className="text-center text-gray-500 text-sm py-2">
                    Not started yet
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Achievements 🏆</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {getTotalScore() >= 50 && (
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl mb-1">🎯</div>
                <div className="text-xs font-medium">First Steps</div>
              </div>
            )}
            
            {getTotalActivitiesCompleted() >= 5 && (
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl mb-1">🔥</div>
                <div className="text-xs font-medium">On Fire</div>
              </div>
            )}
            
            {getAverageScore() >= 15 && (
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl mb-1">🎖️</div>
                <div className="text-xs font-medium">High Scorer</div>
              </div>
            )}
            
            {progress.some((p: PlayerProgressType) => p.attempts === 1 && p.is_completed) && (
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl mb-1">⚡</div>
                <div className="text-xs font-medium">First Try</div>
              </div>
            )}
            
            {getTotalScore() >= 300 && (
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-2xl mb-1">🌟</div>
                <div className="text-xs font-medium">Math Star</div>
              </div>
            )}
            
            {getTotalScore() >= 500 && (
              <div className="text-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                <div className="text-2xl mb-1">🦸‍♂️</div>
                <div className="text-xs font-medium">Superhero</div>
              </div>
            )}
          </div>
          
          {getTotalScore() < 50 && (
            <div className="text-center text-gray-500 py-8">
              <div className="text-4xl mb-2">🎮</div>
              <p>Complete activities to unlock achievements!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Back Button */}
      <div className="text-center">
        <Button 
          onClick={onBackToLevels}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
        >
          🚀 Continue Training
        </Button>
      </div>
    </div>
  );
}
