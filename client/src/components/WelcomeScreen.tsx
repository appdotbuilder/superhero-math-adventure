
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface WelcomeScreenProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  onStartGame: () => void;
}

export function WelcomeScreen({ playerName, onPlayerNameChange, onStartGame }: WelcomeScreenProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) {
      onStartGame();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-2 border-blue-200 shadow-lg">
        <CardHeader className="text-center bg-gradient-to-r from-blue-50 to-purple-50">
          <CardTitle className="text-3xl mb-4">
            Welcome to Math Hero Academy! 🦸‍♂️✨
          </CardTitle>
          <div className="text-lg text-gray-700 space-y-2">
            <p>🎯 Master numbers up to 1000</p>
            <p>🧮 Learn place values</p>
            <p>📊 Compare and order numbers</p>
            <p>🎮 Fun interactive activities</p>
          </div>
        </CardHeader>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-4">
                What's your hero name? 🌟
              </h3>
              <Input
                type="text"
                placeholder="Enter your name..."
                value={playerName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onPlayerNameChange(e.target.value)}
                className="text-center text-lg h-12 max-w-xs mx-auto"
                maxLength={20}
                required
              />
            </div>
            
            <div className="text-center">
              <Button 
                type="submit" 
                disabled={!playerName.trim()}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 text-lg h-auto"
              >
                🚀 Start Your Hero Journey!
              </Button>
            </div>
          </form>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">🎮 What You'll Learn:</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl mb-1">📝</div>
                <div className="font-medium">Reading & Writing</div>
                <div className="text-gray-600">Numbers up to 1000</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🏗️</div>
                <div className="font-medium">Place Value</div>
                <div className="text-gray-600">Hundreds, Tens, Ones</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">⚖️</div>
                <div className="font-medium">Compare & Order</div>
                <div className="text-gray-600">Find bigger/smaller</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
