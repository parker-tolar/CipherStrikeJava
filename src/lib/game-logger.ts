// @/lib/game-logger.ts
export class GameLogger {
  public indentLevel = 0;

  constructor(initialIndent = 0) {
    this.indentLevel = initialIndent;
  }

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
}
