export type CoreVoiceMode = 'idle' | 'awaiting' | 'awakening' | 'speaking';

export interface CoreInstance {
  available: boolean;
  pulse?: () => void;
  setVoiceMode?: (mode: CoreVoiceMode) => void;
  setVoiceEnergy?: (level: number) => void;
  dispose: () => void;
}

export function createCore(
  container: HTMLElement,
  options?: { label?: string },
): CoreInstance;
