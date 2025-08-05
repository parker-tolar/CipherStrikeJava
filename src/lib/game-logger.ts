// @/lib/game-logger.ts
import type { GameState, PlayerState } from './types';
import { cloneDeep } from 'lodash';

export class GameLogger {
  private indentLevel = 0;

  private getIndent(): string {
    return '  '.repeat(this.indentLevel);
  }

  log(emoji: string, message: string) {
    console.log(`${this.getIndent()}${emoji} ${message}`);
  }

  warn(message: string) {
    console.warn(`${this.getIndent()}⚠️ ${message}`);
  }

  group() {
    this.indentLevel++;
  }

  groupEnd() {
    this.indentLevel = Math.max(0, this.indentLevel - 1);
  }

  logStateChanges(initialState: GameState, finalState: GameState) {
    // Titan and Veil changes
    if (finalState.titanHP < initialState.titanHP) {
      this.log('💥', `Titan takes ${initialState.titanHP - finalState.titanHP} damage.`);
    }
    if (finalState.veilIntegrity < initialState.veilIntegrity) {
      this.log('🛡️', `Veil Integrity decreases by ${initialState.veilIntegrity - finalState.veilIntegrity}.`);
    }
     if (finalState.veilTargetable && !initialState.veilTargetable) {
      this.log('🎯', 'Veil has been breached! The Titan is now targetable.');
    }

    // Core Power changes
    if (finalState.corePower > initialState.corePower) {
      this.log('💡', `Core Power increases by ${finalState.corePower - initialState.corePower}.`);
    }
    if (finalState.corePower < initialState.corePower) {
      this.log('💡', `Core Power decreases by ${initialState.corePower - finalState.corePower}.`);
    }
    
    // Player-specific changes
    initialState.players.forEach(initialPlayer => {
      const finalPlayer = finalState.players.find(p => p.id === initialPlayer.id);
      if (!finalPlayer) return;

      this.group();
      let hasPlayerLogs = false;
      
      // Card changes
      const cardsDrawn = finalPlayer.hand.length - initialPlayer.hand.length;
      if (cardsDrawn > 0) {
        this.log('🃏', `${initialPlayer.name} draws ${cardsDrawn} card(s).`);
        hasPlayerLogs = true;
      }
      
      // EE changes
      if (finalPlayer.eeMax > initialPlayer.eeMax) {
        this.log('⚡️', `${initialPlayer.name} gains ${finalPlayer.eeMax - initialPlayer.eeMax} max EE.`);
        hasPlayerLogs = true;
      }
      if (finalPlayer.eeMax < initialPlayer.eeMax) {
        this.log('⚡️', `${initialPlayer.name} loses ${initialPlayer.eeMax - finalPlayer.eeMax} max EE.`);
        hasPlayerLogs = true;
      }
      if (finalPlayer.currentEE !== initialPlayer.currentEE) {
         this.log('⚡️', `${initialPlayer.name}'s current EE changes to ${finalPlayer.currentEE}.`);
         hasPlayerLogs = true;
      }

      // Cipher HP changes
      if (finalPlayer.cipherHP > initialPlayer.cipherHP) {
        this.log('❤️‍🩹', `${initialPlayer.name}'s Cipher heals for ${finalPlayer.cipherHP - initialPlayer.cipherHP} HP.`);
        hasPlayerLogs = true;
      }
      if (finalPlayer.cipherHP < initialPlayer.cipherHP) {
        this.log('💔', `${initialPlayer.name}'s Cipher takes ${initialPlayer.cipherHP - finalPlayer.cipherHP} damage.`);
        hasPlayerLogs = true;
      }

      if (hasPlayerLogs) {
          // Log player name only if there are changes
          // console.log(`${this.getIndent()}${initialPlayer.name}'s changes:`);
      }
      this.groupEnd();
    });

    // Minion changes
    initialState.minions.forEach(initialMinion => {
      const finalMinion = finalState.minions.find(m => m.id === initialMinion.id);
      if (!finalMinion) {
        this.log('💀', `Minion ${initialMinion.id} is defeated.`);
      } else {
        if (finalMinion.hp < initialMinion.hp) {
          this.log('💥', `Minion ${initialMinion.id} takes ${initialMinion.hp - finalMinion.hp} damage.`);
        }
        if (finalMinion.positionIndex !== initialMinion.positionIndex) {
          this.log('🚶', `Minion ${initialMinion.id} moves to position ${finalMinion.positionIndex}.`);
        }
        if (finalMinion.paralyzed && !initialMinion.paralyzed) {
          this.log('❄️', `Minion ${initialMinion.id} becomes paralyzed.`);
        }
      }
    });
  }
}
