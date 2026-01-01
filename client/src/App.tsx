import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import VoiceRecorder from './components/VoiceRecorder';
import TranslationList from './components/TranslationList';
import type { Translation } from './types';

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialize Socket.io connection
    const newSocket = io('http://localhost:3001', {
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    // Listen for translation responses
    newSocket.on('translation', (data: Translation) => {
      setTranslations((prev) => {
        // Update existing translation or add new one
        const existingIndex = prev.findIndex((t) => t.sentenceId === data.sentenceId);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = data;
          return updated;
        }
        return [...prev, data];
      });
    });

    newSocket.on('translation-error', (data: { sentenceId: string; error: string }) => {
      console.error('Translation error:', data.error);
      setTranslations((prev) =>
        prev.map((t) =>
          t.sentenceId === data.sentenceId
            ? { ...t, translated: `Error: ${data.error}`, error: true }
            : t
        )
      );
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
  }, []);

  const handleSentenceComplete = (text: string, sentenceId: string) => {
    if (socket && text.trim()) {
      socket.emit('translate', { text, sentenceId });
      
      // Add placeholder translation immediately for better UX
      setTranslations((prev) => [
        ...prev,
        {
          sentenceId,
          original: text,
          translated: 'Translating...',
          error: false,
        },
      ]);
    }
  };

  const handleClearTranslations = () => {
    setTranslations([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center p-5">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl p-10">
        <header className="flex justify-between items-center mb-8 pb-5 border-b-2 border-gray-200">
          <h1 className="text-gray-800 text-3xl font-semibold">
            Voice Recorder & Translator
          </h1>
          <div className={`flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full ${
            isConnected
              ? 'text-green-700 bg-green-100'
              : 'text-red-700 bg-red-100'
          }`}>
            <span className={`w-2.5 h-2.5 rounded-full ${
              isConnected ? 'bg-green-600' : 'bg-red-600'
            } animate-pulse`}></span>
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
        </header>

        <VoiceRecorder
          onSentenceComplete={handleSentenceComplete}
          disabled={!isConnected}
        />

        <TranslationList
          translations={translations}
          onClear={handleClearTranslations}
        />
      </div>
    </div>
  );
}

export default App;
