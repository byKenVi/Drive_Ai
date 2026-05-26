const Groq = require('groq-sdk');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const fs = require('fs');
const path = require('path');
const os = require('os');

ffmpeg.setFfmpegPath(ffmpegPath);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function extractAudioFromVideo(inputPath) {
  const outputPath = path.join(os.tmpdir(), `audio_${Date.now()}.mp3`);
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .noVideo()
      .audioCodec('libmp3lame')
      .audioBitrate('64k')
      .on('end', () => resolve(outputPath))
      .on('error', reject)
      .save(outputPath);
  });
}

async function transcribeFile(fileBuffer, mimeType, originalName) {
  const tmpInput = path.join(os.tmpdir(), `input_${Date.now()}_${originalName}`);
  fs.writeFileSync(tmpInput, fileBuffer);

  let audioPath = tmpInput;

  try {
    if (mimeType.startsWith('video/')) {
      console.log('[Transcription] Extracting audio from video...');
      audioPath = await extractAudioFromVideo(tmpInput);
    }

    console.log('[Transcription] Sending to Groq Whisper...');
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: 'whisper-large-v3-turbo',
      response_format: 'text'
    });

    return transcription;
  } finally {
    if (fs.existsSync(tmpInput)) fs.unlinkSync(tmpInput);
    if (audioPath !== tmpInput && fs.existsSync(audioPath)) fs.unlinkSync(audioPath);
  }
}

module.exports = { transcribeFile };
