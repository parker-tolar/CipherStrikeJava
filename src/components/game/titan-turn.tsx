
'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface TitanTurnProps {
  d20Roll: number;
  onContinue: () => void;
}

export function TitanTurn({ d20Roll, onContinue }: TitanTurnProps) {
  const psychicAttackDamage = d20Roll; // Example: damage is the d20 roll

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

              <p className="text-lg text-muted-foreground">
                The Titan stirs, its mind brushing against yours. It projects a chilling ultimatum across the veil, a psychic assault of pure dread. The projected psychic attack damage is <strong className="text-destructive">{psychicAttackDamage}</strong>.
              </p>

              <div className="w-full p-6 bg-secondary/30 border border-border rounded-lg text-left space-y-4">
                <h2 className="font-bold text-xl text-accent-foreground">Knowledge Check!</h2>
                <p className="text-muted-foreground">The entity poses a cryptic question. A correct answer may weaken its psychic assault.</p>
                <p className="font-mono text-primary p-4 bg-black/30 rounded-md">"Which forgotten star first whispered the echo of the void?"</p>
                
                {/* Placeholder Multiple Choice */}
                <RadioGroup defaultValue="option-one" className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="option-one" id="option-one" />
                    <Label htmlFor="option-one">Alnair</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="option-two" id="option-two" />
                    <Label htmlFor="option-two">Xylos</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="option-three" id="option-three" />
                    <Label htmlFor="option-three">The Cygnus Rift</Label>
                  </div>
                </RadioGroup>
              </div>

            </div>
          </div>
        </div>

        {/* Footer with Continue Button */}
        <div className="mt-6 flex justify-end pt-4 border-t border-border">
          <Button
            onClick={onContinue}
            size="lg"
            variant="destructive"
            className="font-headline tracking-wider text-lg px-12 py-7"
          >
            Brace Yourselves
          </Button>
        </div>
      </div>
    </div>
  );
}
