"""Voice Agent for AI Mentor voice cloning.
Uses Coqui TTS (XTTS v2) to clone a mentor's voice from audio samples
and generate speech that sounds like the real mentor."""

import logging
import os
import tempfile
from pathlib import Path
from django.conf import settings
from django.core.files.storage import default_storage

logger = logging.getLogger('viva.ml.voice')


class VoiceAgent:
    def __init__(self, tts_model_name='tts_models/multilingual/multi-dataset/xtts_v2'):
        self.model_name = tts_model_name
        self._tts = None

    @property
    def tts(self):
        if self._tts is None:
            self._load_tts()
        return self._tts

    def _load_tts(self):
        try:
            from TTS.api import TTS
        except ImportError:
            raise ImportError(
                'Coqui TTS not installed.\n'
                'Install: pip install TTS\n'
                'Or for faster install: pip install coqui-tts'
            )
        logger.info(f'Loading TTS model: {self.model_name}')
        self._tts = TTS(self.model_name)
        logger.info('TTS model loaded')

    def clone_voice(self, speaker_audio_path, output_path, text, language='en'):
        """Clone a voice and generate speech.

        Args:
            speaker_audio_path: Path to mentor's voice sample (3-10 sec WAV/MP3)
            output_path: Where to save the generated WAV file
            text: Text to speak in the cloned voice
            language: Language code (default: 'en')
        """
        if not os.path.exists(speaker_audio_path):
            raise FileNotFoundError(f'Speaker audio not found: {speaker_audio_path}')

        os.makedirs(os.path.dirname(output_path), exist_ok=True)

        self.tts.tts_to_file(
            text=text,
            file_path=output_path,
            speaker_wav=speaker_audio_path,
            language=language,
        )
        logger.info(f'Generated voice output: {output_path}')
        return output_path

    def train_on_mentor(self, mentor_audio_dir, mentor_name='mentor'):
        """Train/cache a voice profile from multiple mentor recordings.

        Args:
            mentor_audio_dir: Directory containing mentor's voice samples
            mentor_name: Identifier for this voice profile
        """
        audio_files = list(Path(mentor_audio_dir).glob('*.wav')) + \
                      list(Path(mentor_audio_dir).glob('*.mp3')) + \
                      list(Path(mentor_audio_dir).glob('*.m4a'))

        if not audio_files:
            raise FileNotFoundError(f'No audio files found in {mentor_audio_dir}')

        # XTTS v2 doesn't need explicit training - just a reference audio
        # Return the first file as the speaker reference
        logger.info(f'Voice profile ready for {mentor_name} with {len(audio_files)} samples')
        return str(audio_files[0])

    def generate_question_audio(self, mentor_audio_path, question_text,
                                 output_dir='/data/viva/audio', question_id=None):
        """Generate AI mentor's voice asking a question.

        Args:
            mentor_audio_path: Path to mentor's voice sample
            question_text: The question text to speak
            output_dir: Directory to save audio files
            question_id: Unique ID for the audio file name
        """
        os.makedirs(output_dir, exist_ok=True)

        filename = f'q_{question_id or hash(question_text)}.wav'
        output_path = os.path.join(output_dir, filename)

        self.clone_voice(mentor_audio_path, output_path, question_text)
        return output_path

    def get_available_gpu_memory(self):
        """Check if GPU is available for faster TTS."""
        try:
            import torch
            if torch.cuda.is_available():
                return torch.cuda.get_device_properties(0).total_memory
            return 0
        except ImportError:
            return 0
