
'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { generateTitanChallenge } from '@/ai/flows/generate-titan-challenge';
import type { IBSF_Prompt, GameState } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from '../ui/label';

interface TitanTurnProps {
  gameState: GameState;
  onContinue: (engagementLevel: 'low' | 'medium' | 'high') => void;
}

const getPhaseIcon = (phase: IBSF_Prompt['phase']) => {
    switch (phase) {
        case 'check-in': return '🏁';
        case 'emotional-wave': return '🌊';
        case 'insight': return '💡';
        case 'solution': return '🛠️';
        case 'commitment': return '🤝';
        default: return '❓';
    }
}

export function TitanTurn({ gameState, onContinue }: TitanTurnProps) {
  const [prompt, setPrompt] = useState<IBSF_Prompt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [engagementLevel, setEngagementLevel] = useState<'medium' | 'low' | 'high'>('medium');
  const challengeFetched = useRef(false);

  useEffect(() => {
    if (challengeFetched.current) return;
    challengeFetched.current = true;

    const getChallenge = async () => {
      setIsLoading(true);
      try {
        const result = await generateTitanChallenge({ d20Roll: gameState.d20Roll, gameState });
        setPrompt(result);
      } catch (error) {
        console.error("Failed to generate Titan challenge:", error);
        // Fallback prompt in case of error
        setPrompt({ 
          phase: 'check-in', 
          framework: 'SFBT', 
          question: 'As the system recalibrates, what is one unexpected strength you discovered in the last turn?', 
          difficulty: 'low', 
          engagementType: 'reflective' 
        });
      } finally {
        setIsLoading(false);
      }
    };
    getChallenge();
  }, [gameState]);

  const handleSubmit = () => {
    setIsSubmitted(true);
    // Add a small delay for visual feedback before continuing
    setTimeout(() => onContinue(engagementLevel), 200);
  };

  const ChallengeContent = () => {
    if (isLoading || !prompt) {
      return (
        <div className="w-full p-6 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <div className="space-y-2 pt-4">
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      );
    }

    return (
       <div className="w-full p-6 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
          <div className="flex items-center gap-4">
             <span className="text-5xl">{getPhaseIcon(prompt.phase)}</span>
             <div className="flex flex-col items-start">
               <h2 className="font-headline text-2xl capitalize text-primary">{prompt.phase.replace('-', ' ')}</h2>
               <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">{prompt.framework}</Badge>
                  <Badge variant="secondary" className="capitalize text-xs">{prompt.difficulty}</Badge>
               </div>
             </div>
          </div>
          
          <p className="text-xl text-accent-foreground ml-2">{prompt.question}</p>
          {prompt.optionalNotes && <p className="text-sm text-muted-foreground mt-2 ml-2">({prompt.optionalNotes})</p>}
        </div>
    );
  }

  const EngagementTracker = () => (
    <div className="p-4 border border-dashed border-primary/50 rounded-lg space-y-3">
        <h3 className="font-headline text-primary">Clinician: Rate Group Engagement</h3>
        <RadioGroup defaultValue="medium" onValueChange={(value: 'low' | 'medium' | 'high') => setEngagementLevel(value)} className="flex gap-6">
            <div className="flex items-center space-x-2">
                <RadioGroupItem value="low" id="low" />
                <Label htmlFor="low" className="text-base">Low</Label>
            </div>
             <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="medium" />
                <Label htmlFor="medium" className="text-base">Medium</Label>
            </div>
             <div className="flex items-center space-x-2">
                <RadioGroupItem value="high" id="high" />
                <Label htmlFor="high" className="text-base">High</Label>
            </div>
        </RadioGroup>
        <p className="text-xs text-muted-foreground pt-1">This score will adjust the intensity of the Titan's next psychic attack.</p>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in-50">
      <div className="w-full max-w-2xl bg-background border-2 border-primary/20 rounded-lg shadow-2xl shadow-primary/10 flex flex-col p-6 md:p-8">
        
        <div className="flex flex-col items-center justify-center text-center gap-6">
          <h1 className="text-3xl md:text-4xl font-headline text-primary">Titan's Turn</h1>
          <p className="text-lg text-muted-foreground">The veil thins... A challenge emerges from the static.</p>

          <ChallengeContent />
          
          <EngagementTracker />
        </div>

        <div className="mt-8 flex justify-end pt-6 border-t border-border">
          <Button
            onClick={handleSubmit}
            size="lg"
            className="font-headline tracking-wider text-lg px-12 py-7"
            disabled={isLoading || isSubmitted}
          >
            {isSubmitted ? "Continuing..." : "Brace Yourselves"}
          </Button>
        </div>
      </div>
    </div>
  );
}
