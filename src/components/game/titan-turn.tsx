
'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { generateTitanChallenge } from '@/ai/flows/generate-titan-challenge';
import type { TitanTurnPayload, GameState } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from '../ui/label';

interface TitanTurnProps {
  d20Roll: number;
  gameState: GameState;
  onContinue: (engagementLevel: 'low' | 'medium' | 'high') => void;
}

const getPhaseIcon = (phase: TitanTurnPayload['prompt']['phase']) => {
    switch (phase) {
        case 'check-in': return '🏁';
        case 'emotional-wave': return '🌊';
        case 'insight': return '💡';
        case 'solution': return '🛠️';
        case 'commitment': return '🤝';
        default: return '❓';
    }
}

export function TitanTurn({ d20Roll, gameState, onContinue }: TitanTurnProps) {
  const [payload, setPayload] = useState<TitanTurnPayload | null>(null);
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
        const result = await generateTitanChallenge({ d20Roll, gameState });
        setPayload(result);
      } catch (error) {
        console.error("Failed to generate Titan challenge:", error);
        setPayload({
          threat: `The veil shudders as a psychic shockwave of intensity ${d20Roll} emanates from the abyss. The system is rebooting with default protocols.`,
          prompt: { phase: 'check-in', framework: 'SFBT', question: 'As the system recalibrates, what is one unexpected strength you discovered in the last turn?', difficulty: 'low', engagementType: 'reflective' },
        });
      } finally {
        setIsLoading(false);
      }
    };
    getChallenge();
  }, [d20Roll, gameState]);

  const handleSubmit = () => {
    setIsSubmitted(true);
    setTimeout(() => onContinue(engagementLevel), 100);
  };

  const ChallengeContent = () => {
    if (isLoading || !payload) {
      return (
        <div className="w-full p-6 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <div className="space-y-2 pt-4">
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      );
    }
    
    const prompt = payload.prompt;

    return (
       <div className="w-full p-4 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
          <div className="flex items-center gap-3">
             <span className="text-4xl">{getPhaseIcon(prompt.phase)}</span>
             <div className="flex flex-col items-start">
               <span className="font-headline text-xl capitalize text-primary">{prompt.phase.replace('-', ' ')}</span>
               <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{prompt.framework}</Badge>
                  <Badge variant="secondary" className="capitalize text-xs">{prompt.difficulty}</Badge>
               </div>
             </div>
          </div>
          
          <p className="text-lg text-accent-foreground pl-14">{prompt.question}</p>
          {prompt.optionalNotes && <p className="text-xs text-muted-foreground mt-2 pl-14">({prompt.optionalNotes})</p>}
        </div>
    );
  }

  const EngagementTracker = () => (
    <div className="p-4 border border-dashed border-primary/50 rounded-lg">
        <h3 className="font-headline text-primary mb-2">Engagement Level</h3>
        <RadioGroup defaultValue="medium" onValueChange={(value: 'low' | 'medium' | 'high') => setEngagementLevel(value)} className="flex gap-4">
            <div className="flex items-center space-x-2">
                <RadioGroupItem value="low" id="low" />
                <Label htmlFor="low">Low</Label>
            </div>
             <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="medium" />
                <Label htmlFor="medium">Medium</Label>
            </div>
             <div className="flex items-center space-x-2">
                <RadioGroupItem value="high" id="high" />
                <Label htmlFor="high">High</Label>
            </div>
        </RadioGroup>
        <p className="text-xs text-muted-foreground mt-2">High engagement reduces psychic damage.</p>
    </div>
  );


  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in-50">
      <div className="w-full max-w-4xl h-full max-h-[90vh] bg-background border-2 border-destructive/50 rounded-lg shadow-2xl shadow-destructive/20 flex flex-col p-4 md:p-8 overflow-hidden">
        <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
            {/* Left side - Menacing Image */}
            <div className="relative w-full h-[300px] md:h-full rounded-md overflow-hidden border border-destructive/30">
              <Image
                src="https://placehold.co/800x1200.png"
                alt="Menacing Titan"
                layout="fill"
                objectFit="cover"
                className="opacity-80"
                data-ai-hint="menacing cosmic horror"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            </div>

            {/* Right side - Text and Interaction */}
            <div className="flex flex-col items-start justify-center text-center gap-6">
              <div className="border-4 border-destructive rounded-full w-32 h-32 flex flex-col items-center justify-center bg-destructive/10 self-center">
                <span className="text-5xl font-bold text-destructive animate-pulse">{d20Roll}</span>
                <span className="text-sm text-destructive/80 font-headline tracking-widest">PSYCHIC ATTACK</span>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-headline text-primary self-center">A Malevolent Presence Emerges...</h1>

              <div className="text-lg text-muted-foreground h-6 self-center">
                {isLoading ? <Skeleton className="h-full w-3/4 mx-auto" /> : payload?.threat}
              </div>

              <ChallengeContent />
              <EngagementTracker />

            </div>
          </div>
        </div>

        {/* Footer with Continue Button */}
        <div className="mt-6 flex justify-end pt-4 border-t border-border">
          <Button
            onClick={handleSubmit}
            size="lg"
            variant="destructive"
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
