
'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { generateTitanChallenge } from '@/ai/flows/generate-titan-challenge';
import type { TitanTurnPayload, IBSF_Prompt } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '../ui/badge';
import { GameState } from '@/lib/types';

interface TitanTurnProps {
  d20Roll: number;
  gameState: GameState;
  onContinue: (wasCorrect: boolean) => void;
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

export function TitanTurn({ d20Roll, gameState, onContinue }: TitanTurnProps) {
  const [payload, setPayload] = useState<TitanTurnPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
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
        // Fallback to a static challenge in case of an error
        setPayload({
          threat: `The veil shudders as a psychic shockwave of intensity ${d20Roll} emanates from the abyss. The system is rebooting with default protocols.`,
          prompts: [
            { phase: 'check-in', framework: 'SFBT', question: 'As the system recalibrates, what is one unexpected strength you discovered in the last turn?', difficulty: 'low', engagementType: 'reflective' },
            { phase: 'emotional-wave', framework: 'DBT', question: 'A feedback loop of pure static washes over you. Name the core emotion this generates and how you can surf the noise without being consumed.', difficulty: 'medium', engagementType: 'experiential' },
            { phase: 'insight', framework: 'CBT', question: 'Error Log: A "doubt" subroutine is running in a loop. What core belief is powering it?', difficulty: 'high', engagementType: 'behavioral' },
            { phase: 'solution', framework: 'SFBT', question: 'If you could patch one vulnerability in your team’s strategy for the next cycle, what would it be?', difficulty: 'medium', engagementType: 'behavioral' },
            { phase: 'commitment', framework: 'MI', question: 'What is one action you will commit to this next cycle to bolster the team\'s defenses?', difficulty: 'low', engagementType: 'reflective' },
          ]
        });
      } finally {
        setIsLoading(false);
      }
    };
    getChallenge();
  }, [d20Roll, gameState]);

  const handleSubmit = () => {
    // The concept of a single "correct" answer is no longer applicable.
    // We pass `true` to signify the turn was acknowledged.
    // In a future implementation, this could be tied to an "engagement score".
    const wasAcknowledged = true;
    setIsSubmitted(true);
    setTimeout(() => onContinue(wasAcknowledged), 100);
  };

  const ChallengeContent = () => {
    if (isLoading || !payload) {
      return (
        <div className="w-full p-6 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <div className="space-y-2 pt-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        </div>
      );
    }
    
    return (
       <div className="w-full p-4 bg-secondary/30 border border-border rounded-lg text-left space-y-2">
          <h2 className="font-bold text-xl text-accent-foreground mb-2">IBSF-Guided Prompts</h2>
          <p className="text-sm text-muted-foreground mb-4">The entity's psychic assault manifests as a series of clinical inquiries. Reflect with your team.</p>
          
          <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
            {payload.prompts.map((prompt, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger className="text-left hover:no-underline">
                        <div className="flex items-center gap-3">
                           <span className="text-2xl">{getPhaseIcon(prompt.phase)}</span>
                           <div className="flex flex-col items-start">
                             <span className="font-headline text-base capitalize text-primary">{prompt.phase.replace('-', ' ')}</span>
                             <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">{prompt.framework}</Badge>
                                <Badge variant="secondary" className="capitalize text-xs">{prompt.difficulty}</Badge>
                             </div>
                           </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="pl-12">
                        <p className="text-base">{prompt.question}</p>
                        {prompt.optionalNotes && <p className="text-xs text-muted-foreground mt-2">({prompt.optionalNotes})</p>}
                    </AccordionContent>
                </AccordionItem>
            ))}
          </Accordion>
        </div>
    );
  }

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
