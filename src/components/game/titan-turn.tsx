
'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { generateTitanChallenge } from '@/ai/flows/generate-titan-challenge';
import type { GenerateTitanChallengeOutput } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

interface TitanTurnProps {
  d20Roll: number;
  onContinue: (wasCorrect: boolean) => void;
}

export function TitanTurn({ d20Roll, onContinue }: TitanTurnProps) {
  const [challenge, setChallenge] = useState<GenerateTitanChallengeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [answer, setAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const challengeFetched = useRef(false);

  useEffect(() => {
    if (challengeFetched.current) return;
    challengeFetched.current = true;

    const getChallenge = async () => {
      setIsLoading(true);
      try {
        const result = await generateTitanChallenge({ d20Roll });
        setChallenge(result);
      } catch (error) {
        console.error("Failed to generate Titan challenge:", error);
        // Fallback to a static challenge
        setChallenge({
          threat: `The veil shudders as a psychic shockwave of intensity ${d20Roll} emanates from the abyss.`,
          challengeType: 'multiple_choice',
          question: 'Which forgotten star first whispered the echo of the void?',
          options: ['Alnair', 'Xylos', 'The Cygnus Rift', 'Orions Belt'],
        });
      } finally {
        setIsLoading(false);
      }
    };
    getChallenge();
  }, [d20Roll]);

  const handleSubmit = () => {
    if (!challenge) return;
    // For now, we assume the first option is correct for multiple choice
    // For short answer, we can't verify yet, so we'll assume it's incorrect.
    const wasCorrect = challenge.challengeType === 'multiple_choice' && answer === challenge.options?.[0];
    setIsSubmitted(true);
    // Use a short timeout to allow the UI to update before calling onContinue
    setTimeout(() => onContinue(wasCorrect), 100);
  };

  const ChallengeContent = () => {
    if (isLoading || !challenge) {
      return (
        <div className="w-full p-6 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-6 w-full" />
          <div className="space-y-2 pt-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-6 w-3/4" />
          </div>
        </div>
      );
    }
    
    return (
       <div className="w-full p-6 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
          <h2 className="font-bold text-xl text-accent-foreground">Knowledge Check!</h2>
          <p className="text-muted-foreground">The entity poses a cryptic question. A correct answer may weaken its psychic assault.</p>
          <p className="font-mono text-primary p-4 bg-black/30 rounded-md">{challenge.question}</p>
          
          {challenge.challengeType === 'multiple_choice' && challenge.options && (
            <RadioGroup onValueChange={setAnswer} value={answer} className="space-y-2">
              {challenge.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={option} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`}>{option}</Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {challenge.challengeType === 'short_answer' && (
             <Input 
                type="text"
                placeholder="Your answer..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="bg-black/30"
             />
          )}
        </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in-50">
      <div className="w-full max-w-4xl h-full max-h-[90vh] bg-background border-2 border-destructive/50 rounded-lg shadow-2xl shadow-destructive/20 flex flex-col p-4 md:p-8 overflow-hidden">
        <div className="flex-1 overflow-y-auto pr-4">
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
            <div className="flex flex-col items-center justify-center text-center gap-6">
              <div className="border-4 border-destructive rounded-full w-32 h-32 flex flex-col items-center justify-center bg-destructive/10">
                <span className="text-5xl font-bold text-destructive animate-pulse">{d20Roll}</span>
                <span className="text-sm text-destructive/80 font-headline tracking-widest">PSYCHIC ATTACK</span>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-headline text-primary">A Malevolent Presence Emerges...</h1>

              <div className="text-lg text-muted-foreground h-6">
                {isLoading ? <Skeleton className="h-full w-full" /> : challenge?.threat}
              </div>

              <ChallengeContent />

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
            disabled={isLoading || !answer || isSubmitted}
          >
            {isSubmitted ? "Continuing..." : "Brace Yourselves"}
          </Button>
        </div>
      </div>
    </div>
  );
}
