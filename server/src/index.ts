import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", 
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

async function translateText(text: string): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const mockTranslations: Record<string, string> = {
    'hello': 'Hola',
    'world': 'Mundo',
    'how are you': '¿Cómo estás?',
    'thank you': 'Gracias',
    'goodbye': 'Adiós'
  };

  const lowerText = text.toLowerCase().trim();
  if (mockTranslations[lowerText]) {
    return mockTranslations[lowerText];
  }

  return `[Translated: ${text}]`;
}

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('translate', async (data: { text: string; sentenceId: string }) => {
    try {
      console.log('Received text for translation:', data.text);
      
      const translatedText = await translateText(data.text);
      
      socket.emit('translation', {
        sentenceId: data.sentenceId,
        original: data.text,
        translated: translatedText
      });
    } catch (error) {
      console.error('Translation error:', error);
      socket.emit('translation-error', {
        sentenceId: data.sentenceId,
        error: 'Translation failed'
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
