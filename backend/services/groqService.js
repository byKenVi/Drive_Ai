const Groq = require('groq-sdk');
const pdfParse = require('pdf-parse');
const { transcribeFile } = require('./transcriptionService');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function extractTextFromBuffer(fileBuffer, mimeType, fileName) {
  if (mimeType === 'application/pdf') {
    console.log('[Groq] Extracting text from PDF...');
    const data = await pdfParse(fileBuffer);
    return data.text;
  }

  if (mimeType === 'text/plain') {
    return fileBuffer.toString('utf-8');
  }

  if (mimeType.startsWith('audio/') || mimeType.startsWith('video/')) {
    console.log('[Groq] Transcribing audio/video with Whisper via Groq...');
    const transcript = await transcribeFile(fileBuffer, mimeType, fileName);
    return `[Transcription of ${fileName}]\n\n${transcript}`;
  }

  return `[File: ${fileName} — content not extractable]`;
}

async function chatWithDocument(fileBuffer, mimeType, fileName, userMessage, history = []) {
  const documentText = await extractTextFromBuffer(fileBuffer, mimeType, fileName);

  const messages = [
    {
      role: 'system',
      content: `You are a helpful AI assistant specialized in analyzing documents.
The user has selected the file: "${fileName}".
Here is its content:

---
${documentText.slice(0, 24000)}
---

Answer questions based on this content.
Be concise, accurate, and helpful.
If the content is a transcription, treat it as such.
Always respond in the same language as the user's message.`
    },
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage }
  ];

  console.log('[Groq] Sending to llama-3.3-70b-versatile...');
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    max_tokens: 1024,
    temperature: 0.7
  });

  return response.choices[0].message.content;
}

async function chatWithDriveContext(driveFiles, userQuestion, history = []) {
  const FOLDER_MIME = 'application/vnd.google-apps.folder';
  const fileList = driveFiles.length > 0
    ? driveFiles.map((f) => {
        const isFolder = f.mimeType === FOLDER_MIME;
        const type = isFolder ? 'Folder' : (f.mimeType || 'File');
        const size = f.size ? ` (${(parseInt(f.size) / 1024).toFixed(0)} KB)` : '';
        const date = f.modifiedTime
          ? ` — modified ${new Date(f.modifiedTime).toLocaleDateString()}`
          : '';
        return `• ${f.name} [${type}]${size}${date}`;
      }).join('\n')
    : '(no files in drive)';

  const messages = [
    {
      role: 'system',
      content: `You are DriveAI, an intelligent Google Drive assistant.
You help the user find, understand, and manage their files.
You have real-time access to their Drive contents listed below.

Drive contents (${driveFiles.length} items):
${fileList}

Rules:
- When asked to find a file, search the list and give the exact name.
- If nothing matches, say so clearly and suggest alternatives.
- Keep answers concise and friendly.
- You can answer general questions too — not everything needs a file.
- Always respond in the same language as the user's message.`
    },
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userQuestion }
  ];

  console.log('[Groq] Drive assistant query:', userQuestion.substring(0, 60));
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    max_tokens: 1024,
    temperature: 0.7
  });

  return response.choices[0].message.content;
}

module.exports = { chatWithDocument, chatWithDriveContext };
