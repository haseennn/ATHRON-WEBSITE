export interface CoreInstance {
  available: boolean;
  pulse?: () => void;
  dispose: () => void;
}

export function createCore(
  container: HTMLElement,
  options?: { label?: string },
): CoreInstance;
