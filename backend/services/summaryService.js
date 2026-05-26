const Groq = require('groq-sdk');
const pdfParse = require('pdf-parse');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SUMMARIZABLE_TYPES = [
  'application/pdf',
  'text/plain',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'video/mp4',
  'video/quicktime',
  'video/webm'
];

function isSummarizable(mimeType) {
  return SUMMARIZABLE_TYPES.some(t => mimeType.startsWith(t.split('/')[0] + '/') || mimeType === t);
}

async function extractShortText(fileBuffer, mimeType) {
  if (mimeType === 'application/pdf') {
    const data = await pdfParse(fileBuffer);
    return data.text.slice(0, 3000);
  }
  if (mimeType === 'text/plain') {
    return fileBuffer.toString('utf-8').slice(0, 3000);
  }
  return null;
}

async function generateSummary(fileBuffer, mimeType, fileName, transcriptText = null) {
  if (!isSummarizable(mimeType)) return null;

  let contentToSummarize = transcriptText;

  if (!contentToSummarize) {
    contentToSummarize = await extractShortText(fileBuffer, mimeType);
  }

  if (!contentToSummarize || contentToSummarize.trim().length < 50) return null;

  console.log('[Summary] Generating summary for:', fileName);

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    max_tokens: 80,
    temperature: 0.3,
    messages: [
      {
        role: 'system',
        content: 'You are a summarization assistant. Write a 1-2 sentence summary of the document content provided. Be concise. Respond in the same language as the document. No preamble, just the summary.'
      },
      {
        role: 'user',
        content: `File: "${fileName}"\n\nContent:\n${contentToSummarize}`
      }
    ]
  });

  return response.choices[0].message.content.trim();
}

module.exports = { generateSummary, isSummarizable };
