
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Gamepad2, Layers3 } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const [sessionType, setSessionType] = useState('skills-acquisition');
  const [framework, setFramework] = useState('IBSF');
  const [languageMode, setLanguageMode] = useState('conventional');

  const handleStartGame = () => {
    const params = new URLSearchParams({
      sessionType,
      framework,
      languageMode,
    });
    router.push(`/game?${params.toString()}`);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
      <div className="absolute top-4 left-4 flex gap-2">
         <Link href="/game" passHref>
            <Button variant="outline"><Gamepad2 className="mr-2"/> Game</Button>
         </Link>
         <Link href="/collection" passHref>
            <Button variant="outline"><Layers3 className="mr-2" /> Collection</Button>
         </Link>
      </div>
      <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
        <CardHeader>
          <CardTitle className="text-2xl font-headline text-primary text-center">CIPHERSTRIKE</CardTitle>
          <CardDescription className="text-center">
            Configure your therapeutic game session.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor="session-type">Session Type</Label>
            <Select value={sessionType} onValueChange={setSessionType}>
              <SelectTrigger id="session-type">
                <SelectValue placeholder="Select session type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="skills-acquisition">Skills Acquisition</SelectItem>
                <SelectItem value="psychoeducational">Psychoeducational</SelectItem>
                <SelectItem value="grief-and-loss">Grief & Loss</SelectItem>
                <SelectItem value="interpersonal">Interpersonal Process</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="framework">Therapeutic Framework</Label>
            <Select value={framework} onValueChange={setFramework}>
              <SelectTrigger id="framework">
                <SelectValue placeholder="Select framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IBSF">Integrated Behavioral Solutions (IBSF)</SelectItem>
                <SelectItem value="CBT">Cognitive Behavioral Therapy (CBT)</SelectItem>
                <SelectItem value="DBT">Dialectical Behavior Therapy (DBT)</SelectItem>
              </SelectContent>
            </Select>
          </div>
           <div className="grid gap-2">
            <Label htmlFor="language-mode">Language Immersion</Label>
            <Select value={languageMode} onValueChange={setLanguageMode}>
              <SelectTrigger id="language-mode">
                <SelectValue placeholder="Select language mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="conventional">Conventional</SelectItem>
                <SelectItem value="lore">Lore-based</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartGame} className="w-full font-headline tracking-wider text-lg py-6">
            Start Game Session
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
