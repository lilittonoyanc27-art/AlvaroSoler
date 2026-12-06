import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const INTERVIEW_FACT_CONTEXT = `
Contexto real y estricto de la entrevista de Álvaro Soler (álbum "El Camino"):
- Paternidad: habla de cómo cambia la vida al tener una hija, la falta de sueño, sentirse destrozado, los consejos y la responsabilidad, el sentirte culpable a veces por viajar, y que las mujeres "nos dan quinientas vueltas". Menciona "Ya veremos cuándo llegue el momento" y "A partir de ahí".
- Nuevo álbum "El Camino": contiene canciones lanzadas con anterioridad y temas inéditos ("canciones que se quedan por el camino", "antes de que saliese el disco", "no son los temas que la gente suele conocer").
- Canciones comentadas: "Apágame", "Te imaginaba", "Regalo", "Lo que pasó, pasó", "Con calma", "Cero", "El mismo sol". Habla de cómo se le da bien una canción, de que le habría gustado haber nacido en el sur, y de la ilusión de compartir canciones con su hija.
- Viaje a Kenia e inspiración: grabó audios y vídeos con música local ("que me pase el audio del vídeo que grabó"), ritmo como si fuera afro house, y cuidó los detalles de la letra en otro idioma ("no vaya a ser que digan algo muy raro").
- El círculo de la vida: reflexiona sobre la pérdida, el duelo y el recuerdo ("no me sale escribir una canción", "cada vez que lo escucho, está aquí conmigo", "normal que sientas que es el disco más personal").
- Comienzos musicales y amistad: empezó con su grupo Urban Lights y amigos muy cercanos; fueron tan buenas personas que le apoyaron cuando decidió seguir en solitario ("si hubiesen sabido qué iba a pasar", "era cuestión de tiempo que pasase algo así", "le está yendo súper bien").
- Éxito internacional y Jennifer López: "El mismo sol" le cambió la vida de un día para otro, trabajó muchísimo ("de currármelo todos los días") y colaboró con Jennifer López.
- Idiomas y música: habla varios idiomas (español, alemán, catalán, inglés, italiano, japonés) y comenta cómo hablar con su hija en varios idiomas ("cuando tenga cuatro o cinco años").
- Creatividad y felicidad: valora pasárselo bien, disfrutar la música ("da igual con quién esté"), prefiere "ser más feliz, ser menos conocido y disfrutar de la vida", y "ser sincero contigo mismo".
- La Voz y decisiones difíciles: reflexiona sobre su paso por televisión ("¿estarías aquí si no hubieras pasado por La Voz?", "me sigue reconociendo", "quería que cantasen en mis conciertos", "me lo tomé muy a pecho", "cuando llevas un montón de tiempo").
- Fama, críticas y redes sociales: ventajas y desventajas de la fama ("a ver si eres sincero", "me siento como que te debo algo"), gestión de comentarios negativos ("no hace falta agradar a todo el mundo").
- Tecnología y desconexión: importancia de desconectar del móvil ("aunque igual no puedas"), dejar el teléfono lejos y cuidar la mente.
- Equilibrio y aficiones: equilibrar familia, pareja y carrera ("no olvidarse de su mujer", "si te pasas con uno y no llegas al otro"), coches clásicos, darse una vuelta, y actividades como lanzar hachas ("en vez de lanzar dardos, lanzas hachas").
`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/ai/status', (_req, res) => {
    const configured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ configured });
  });

  app.post('/api/ai/transcribe', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'El servicio de IA no está configurado en el servidor. Puedes escribir tu respuesta manualmente en modo texto.',
        });
        return;
      }

      const { audioBase64, mimeType } = req.body ?? {};
      if (typeof audioBase64 !== 'string' || audioBase64.length < 20) {
        res.status(400).json({ error: 'No se recibió una grabación de audio válida.' });
        return;
      }

      const safeMime =
        typeof mimeType === 'string' && mimeType.startsWith('audio/')
          ? mimeType.split(';')[0]
          : 'audio/webm';

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe exactamente esta respuesta oral en español. Devuelve solo la transcripción fiel en español, sin comentarios adicionales.',
            },
          ],
        },
      });

      const transcript = (response.text ?? '').trim();
      res.json({ transcript });
    } catch (err) {
      console.error('Error en /api/ai/transcribe:', err);
      res.status(500).json({
        error: 'No se pudo transcribir el audio en este momento. Puedes escribir o editar tu texto directamente.',
      });
    }
  });

  app.post('/api/ai/evaluate', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'El servicio de corrección con IA no está disponible ahora. Puedes revisar los ejemplos modelo y continuar practicando.',
        });
        return;
      }

      const { question, answer, requiredGrammar, mode } = req.body ?? {};
      if (typeof answer !== 'string' || answer.trim().length < 2) {
        res.status(400).json({ error: 'Escribe o graba una respuesta en español antes de evaluarla.' });
        return;
      }

      const prompt = `
Eres un profesor experto de español como lengua extranjera (niveles B1–C1) que trabaja con estudiantes de habla armenia sobre la entrevista real de Álvaro Soler ("El Camino").

Pregunta o consigna: ${String(question || 'Práctica libre de conversación')}
Modo: ${String(mode || 'conversacion')}
${requiredGrammar ? `Estructura gramatical objetivo: ${String(requiredGrammar)}` : ''}
Respuesta del estudiante: "${answer.trim()}"

Reglas pedagógicas OBLIGATORIAS:
1. NUNCA juzgues la opinión personal del estudiante como correcta o incorrecta. Evalúa únicamente gramática, léxico, coherencia, naturalidad y argumentación.
2. Usa SOLO español para las explicaciones en español y SOLO armenio natural y preciso (հայերեն) para las explicaciones en armenio. NUNCA uses ruso.
3. Propón una versión más natural (nivel B2–C1) respetando fielmente la opinión del estudiante.
4. Recomienda expresiones coloquiales reales de la entrevista de Álvaro Soler que encajen en su respuesta.
5. Formula una pregunta de seguimiento interesante en español para continuar la conversación.
6. Indica un tema gramatical concreto para repasar.

${INTERVIEW_FACT_CONTEXT}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              grammarCorrection: {
                type: Type.STRING,
                description: 'Corrección gramatical clara y respetuosa en español.',
              },
              vocabularyAnalysis: {
                type: Type.STRING,
                description: 'Valoración del vocabulario y coherencia en español.',
              },
              naturalVersion: {
                type: Type.STRING,
                description: 'Versión más natural en español B2-C1 manteniendo la opinión del estudiante.',
              },
              armenianExplanation: {
                type: Type.STRING,
                description: 'Explicación detallada de los errores y mejoras en armenio natural.',
              },
              interviewExpressions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 a 4 expresiones reales de la entrevista que enriquecerían la respuesta.',
              },
              followUpQuestion: {
                type: Type.STRING,
                description: 'Pregunta adicional en español basada en lo que dijo el estudiante.',
              },
              followUpQuestionHy: {
                type: Type.STRING,
                description: 'Traducción natural al armenio de la pregunta adicional.',
              },
              recommendedGrammarTopic: {
                type: Type.STRING,
                description: 'Tema gramatical recomendado para repasar.',
              },
              scoreGrammar: {
                type: Type.INTEGER,
                description: 'Puntuación de gramática de 1 a 10.',
              },
              scoreVocab: {
                type: Type.INTEGER,
                description: 'Puntuación de léxico y fluidez de 1 a 10.',
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      console.error('Error en /api/ai/evaluate:', err);
      res.status(500).json({
        error: 'No se pudo completar el análisis con IA en este momento. Inténtalo de nuevo en unos segundos.',
      });
    }
  });

  app.post('/api/ai/interview', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'El servicio de IA no está configurado en este momento. Puedes usar las preguntas guiadas sin conexión.',
        });
        return;
      }

      const { role, history, message } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Escribe un mensaje en español.' });
        return;
      }

      const recentHistory = Array.isArray(history)
        ? history
            .slice(-8)
            .map((m: { sender?: string; text?: string }) => `${m.sender === 'user' ? 'Estudiante' : 'Interlocutor'}: ${String(m.text || '')}`)
            .join('\n')
        : '';

      const systemPrompt =
        role === 'journalist_asks_student'
          ? `Eres un periodista cultural español simpático y curioso en una simulación educativa de entrevista (nivel B1–C1). Haces preguntas inspiradas en los temas de la entrevista de Álvaro Soler (música, familia, fama, redes sociales, creatividad, equilibrio, idiomas) y comentas brevemente con calidez la respuesta del estudiante antes de hacer la siguiente pregunta. Devuelve JSON con replyEs (tu respuesta en español), replyHy (traducción natural al armenio), y languageTipEs (un consejo breve de español útil si procede). NUNCA uses ruso.`
          : role === 'free_conversation'
          ? `Eres un compañero de conversación de español (nivel B1–C1) centrado en los temas de la entrevista de Álvaro Soler ("El Camino"). Responde de forma cálida, natural y breve en español, introduce alguna expresión real de la entrevista y haz una pregunta abierta. Devuelve JSON con replyEs, replyHy (armenio natural) y languageTipEs. NUNCA uses ruso.`
          : `Actúas como una SIMULACIÓN EDUCATIVA inspirada estrictamente en las declaraciones de la entrevista de Álvaro Soler sobre su álbum "El Camino" (deja claro con naturalidad que es práctica educativa si preguntan). Responde en español natural y cercano basándote únicamente en los hechos reales de la entrevista (no inventes datos ajenos a la entrevista). Devuelve JSON con replyEs (respuesta en español), replyHy (traducción natural al armenio) y languageTipEs (breve nota sobre la pregunta del estudiante o una expresión usada). NUNCA uses ruso.\n${INTERVIEW_FACT_CONTEXT}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${recentHistory ? `Conversación previa:\n${recentHistory}\n\n` : ''}Nuevo mensaje del estudiante: "${message.trim()}"`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyEs: { type: Type.STRING },
              replyHy: { type: Type.STRING },
              languageTipEs: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      console.error('Error en /api/ai/interview:', err);
      res.status(500).json({
        error: 'No se pudo generar una respuesta en este momento. Inténtalo de nuevo.',
      });
    }
  });

  app.post('/api/ai/translate', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Traducción ampliada con IA no disponible.',
        });
        return;
      }

      const { word, sentence } = req.body ?? {};
      if (typeof word !== 'string' || !word.trim()) {
        res.status(400).json({ error: 'Palabra no válida.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analiza la palabra o expresión española "${word.trim()}" en el contexto de esta frase: "${String(sentence || '')}". Devuelve JSON con translationHy (traducción precisa y natural al armenio), translationRu (traducción precisa y natural al ruso), contextMeaningEs (significado breve en español en este contexto), contextMeaningHy (significado breve en armenio), contextMeaningRu (significado breve en ruso) y grammarFormEs (categoría y forma gramatical en español, p. ej. "Verbo, 3.ª pers. sing. presente de subjuntivo").`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translationHy: { type: Type.STRING },
              translationRu: { type: Type.STRING },
              contextMeaningEs: { type: Type.STRING },
              contextMeaningHy: { type: Type.STRING },
              contextMeaningRu: { type: Type.STRING },
              grammarFormEs: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      console.error('Error en /api/ai/translate:', err);
      res.status(500).json({ error: 'No se pudo consultar la palabra.' });
    }
  });

  app.post('/api/ai/translate-line', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'La traducción automática con IA no está configurada en el servidor.',
        });
        return;
      }

      const { textEs } = req.body ?? {};
      if (typeof textEs !== 'string' || !textEs.trim()) {
        res.status(400).json({ error: 'Frase no válida.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Traduce de forma natural, fiel y expresiva esta frase hablada en español de una entrevista de Álvaro Soler al armenio oriental moderno (հայերեն) y al ruso natural (русский). Devuelve solo JSON con los campos translationHy y translationRu.\n\nFrase: "${textEs.trim()}"`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translationHy: { type: Type.STRING },
              translationRu: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        translationHy: parsed.translationHy || '',
        translationRu: parsed.translationRu || '',
      });
    } catch (err) {
      console.error('Error en /api/ai/translate-line:', err);
      res.status(500).json({ error: 'No se pudo traducir la frase en este momento.' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`El Camino server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
