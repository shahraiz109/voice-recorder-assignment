import { useState, useRef, useEffect } from 'react';
import type { VoiceRecorderProps } from '../types';

const VoiceRecorder = ({ onSentenceComplete, disabled }: VoiceRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Your browser does not support audio recording');
    }
  }, []);

  const startRecording = async () => {
    try {
      setError(null);
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        
        processAudioForSpeech(audioBlob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100); 
      setIsRecording(true);

      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognitionClass = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        const recognition = new SpeechRecognitionClass();
        
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        let sentenceId = 0;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            }
          }

          if (finalTranscript) {
            const sentences = finalTranscript
              .split(/[.!?]+/)
              .map(s => s.trim())
              .filter(s => s.length > 0);

            sentences.forEach((sentence) => {
              if (sentence.length > 0) {
                sentenceId++;
                onSentenceComplete(sentence, `sentence-${Date.now()}-${sentenceId}`);
              }
            });
          }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'no-speech' || event.error === 'audio-capture') {
            setError('Microphone access issue. Please check permissions.');
          }
        };

        recognition.onend = () => {
          if (isRecording) {
            try {
              recognition.start();
            } catch (e) {
              console.error('Failed to restart recognition:', e);
            }
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } else {
        setError('Speech recognition not available. Using audio recording only.');
      }

    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Failed to access microphone. Please check permissions.');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      setIsRecording(false);
    }
  };

  const processAudioForSpeech = async (audioBlob: Blob) => {

    console.log('Audio blob created:', audioBlob.size, 'bytes');
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="mb-10">
      <div className="flex justify-center mb-5">
        <button
          className={`flex items-center gap-3 px-8 py-4 text-lg font-semibold text-white rounded-full transition-all duration-300 shadow-lg ${
            isRecording
              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 animate-pulse'
              : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 hover:-translate-y-1 hover:shadow-xl'
          } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
          onClick={handleToggleRecording}
          disabled={disabled}
        >
          <span className="text-2xl">{isRecording ? '⏹' : '🎤'}</span>
          <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-5 text-center font-medium">
          {error}
        </div>
      )}

      {isRecording && (
        <div className="flex items-center justify-center gap-2.5 px-3 py-3 bg-red-100 text-red-800 rounded-lg mb-5 font-medium">
          <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
          Recording in progress...
        </div>
      )}

      {audioUrl && !isRecording && (
        <div className="mt-5 p-5 bg-gray-50 rounded-lg">
          <audio src={audioUrl} controls className="w-full outline-none" />
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;
