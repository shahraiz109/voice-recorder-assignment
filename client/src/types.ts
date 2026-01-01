export interface Translation {
  sentenceId: string;
  original: string;
  translated: string;
  error?: boolean;
}

export interface VoiceRecorderProps {
  onSentenceComplete: (text: string, sentenceId: string) => void;
  disabled?: boolean;
}
