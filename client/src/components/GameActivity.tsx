
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { trpc } from '@/utils/trpc';
import type { GameActivity as GameActivityType, SuperheroTheme } from '../../../server/src/schema';

interface GameActivityProps {
  activity: GameActivityType;
  activities: GameActivityType[];
  playerName: string;
  theme: SuperheroTheme | null;
  onActivityComplete: (score: number) => void;
  onBackToLevels: () => void;
}

export function GameActivity({ 
  activity, 
  activities, 
  playerName, 
  theme, 
  onActivityComplete, 
  onBackToLevels 
}: GameActivityProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [draggedItems, setDraggedItems] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<{[key: string]: string}>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [startTime] = useState(Date.now());

  const currentIndex = activities.findIndex(a => a.id === activity.id);
  const progress = ((currentIndex + 1) / activities.length) * 100;

  useEffect(() => {
    // Reset state when activity changes
    setSelectedAnswer('');
    setDraggedItems([]);
    setMatchedPairs({});
    setIsSubmitted(false);
    setIsCorrect(false);
    setShowFeedback(false);
    setAttempts(0);
  }, [activity.id]);

  const getDifficultyEmoji = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '🟢';
      case 'medium': return '🟡';
      case 'hard': return '🔴';
      default: return '⚪';
    }
  };

  const getActivityTypeEmoji = (type: string) => {
    switch (type) {
      case 'multiple_choice': return '🎯';
      case 'drag_drop': return '🎪';
      case 'matching': return '🔗';
      default: return '🎮';
    }
  };

  const handleSubmit = async () => {
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    setIsSubmitted(true);

    let userAnswer = '';
    let correct = false;

    switch (activity.activity_type) {
      case 'multiple_choice': {
        userAnswer = selectedAnswer;
        correct = selectedAnswer === activity.correct_answer;
        break;
      }
      case 'drag_drop': {
        userAnswer = draggedItems.join(', ');
        correct = userAnswer === activity.correct_answer;
        break;
      }
      case 'matching': {
        // Check if all pairs are correctly matched
        const expectedPairs = activity.options || [];
        correct = expectedPairs.length > 0 && 
                 expectedPairs.every(option => matchedPairs[option] === activity.correct_answer);
        break;
      }
    }

    setIsCorrect(correct);
    setShowFeedback(true);

    // Calculate score
    let score = correct ? activity.points : 0;
    if (correct && newAttempts === 1) {
      score = Math.round(score * 1.5); // Bonus for first try
    }

    // Record progress
    try {
      await trpc.createPlayerProgress.mutate({
        player_name: playerName,
        level_id: activity.level_id,
        activity_id: activity.id,
        is_completed: correct,
        score: score,
        attempts: newAttempts,
        time_spent_seconds: Math.round((Date.now() - startTime) / 1000)
      });
    } catch {
      console.log('Progress recording stub - would save to database:', {
        player_name: playerName,
        level_id: activity.level_id,
        activity_id: activity.id,
        is_completed: correct,
        score: score,
        attempts: newAttempts
      });
    }

    // Auto-advance after correct answer
    if (correct) {
      setTimeout(() => {
        onActivityComplete(score);
      }, 2000);
    }
  };

  const handleTryAgain = () => {
    setIsSubmitted(false);
    setShowFeedback(false);
    setSelectedAnswer('');
    setDraggedItems([]);
    setMatchedPairs({});
  };

  const canSubmit = () => {
    switch (activity.activity_type) {
      case 'multiple_choice':
        return selectedAnswer !== '';
      case 'drag_drop':
        return draggedItems.length > 0;
      case 'matching':
        return Object.keys(matchedPairs).length > 0;
      default:
        return false;
    }
  };

  const renderActivity = () => {
    switch (activity.activity_type) {
      case 'multiple_choice':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">{activity.question_text}</h3>
            <div className="grid gap-3">
              {activity.options?.map((option: string, index: number) => (
                <Button
                  key={index}
                  variant={selectedAnswer === option ? "default" : "outline"}
                  className="text-left justify-start h-auto p-4"
                  onClick={() => !isSubmitted && setSelectedAnswer(option)}
                  disabled={isSubmitted}
                  style={{
                    backgroundColor: selectedAnswer === option && !isSubmitted ? 
                      (theme?.primary_color || '#3B82F6') : undefined
                  }}
                >
                  <span className="font-mono mr-2">{String.fromCharCode(65 + index)})</span>
                  {option}
                </Button>
              ))}
            </div>
          </div>
        );

      case 'drag_drop':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">{activity.question_text}</h3>
            
            {/* For demo purposes, showing a simplified drag-drop */}
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg min-h-20 bg-gray-50">
              <p className="text-sm text-gray-600 mb-2">Drop zone:</p>
              <div className="flex flex-wrap gap-2">
                {draggedItems.map((item: string, index: number) => (
                  <Badge key={index} variant="secondary">{item}</Badge>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm font-medium">Available items:</p>
              <div className="flex flex-wrap gap-2">
                {activity.options?.filter((option: string) => !draggedItems.includes(option)).map((option: string, index: number) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => !isSubmitted && setDraggedItems(prev => [...prev, option])}
                    disabled={isSubmitted}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>
            
            {draggedItems.length > 0 && !isSubmitted && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDraggedItems([])}
              >
                🔄 Reset
              </Button>
            )}
          </div>
        );

      case 'matching':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">{activity.question_text}</h3>
            
            {/* For demo: show number 345 and user selects its expanded form */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-medium">Number:</h4>
                <Card className="p-4 text-center">
                  <span className="text-3xl font-bold">345</span>
                </Card>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium">Select the expanded form:</h4>
                <div className="space-y-2">
                  {activity.options?.map((option: string, index: number) => (
                    <Button
                      key={index}
                      variant={matchedPairs['345'] === option ? "default" : "outline"}
                      className="w-full justify-start"
                      onClick={() => !isSubmitted && setMatchedPairs(prev => ({ ...prev, '345': option }))}
                      disabled={isSubmitted}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div>Unknown activity type</div>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Activity {currentIndex + 1} of {activities.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Activity Card */}
      <Card className="border-2" style={{ borderColor: theme?.primary_color || '#3B82F6' }}>
        <CardHeader style={{ backgroundColor: `${theme?.primary_color || '#3B82F6'}10` }}>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <span className="text-xl">{getActivityTypeEmoji(activity.activity_type)}</span>
              Activity {currentIndex + 1}
            </CardTitle>
            <div className="flex gap-2">
              <Badge variant="outline">
                {getDifficultyEmoji(activity.difficulty)} {activity.difficulty}
              </Badge>
              <Badge variant="secondary">
                {activity.points} points
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {renderActivity()}

          {/* Feedback */}
          {showFeedback && (
            <Alert className={`mt-4 ${isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
              <AlertDescription className="flex items-center gap-2">
                <span className="text-xl">{isCorrect ? '🎉' : '😅'}</span>
                {isCorrect ? (
                  <span>
                    <strong>Excellent work!</strong> You got it right! 
                    {attempts === 1 && ' 🌟 Perfect on first try!'}
                  </span>
                ) : (
                  <span>
                    <strong>Not quite right.</strong> The correct answer is: <strong>{activity.correct_answer}</strong>
                  </span>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={onBackToLevels}>
              ← Back to Levels
            </Button>
            
            <div className="flex gap-2">
              {!isSubmitted ? (
                <Button
                  onClick={handleSubmit}
                  disabled={!canSubmit()}
                  style={{ backgroundColor: theme?.primary_color || '#3B82F6' }}
                >
                  Submit Answer
                </Button>
              ) : !isCorrect ? (
                <Button
                  onClick={handleTryAgain}
                  variant="outline"
                >
                  Try Again
                </Button>
              ) : (
                <Button
                  onClick={() => onActivityComplete(activity.points)}
                  style={{ backgroundColor: theme?.secondary_color || '#60A5FA' }}
                >
                  Next Activity →
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
