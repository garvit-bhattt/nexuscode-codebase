"""Voice persona configuration + delegation to voice_agent.py"""

import logging
from .models import VivaVoiceProfile
from .ml.voice_agent import VoiceAgent

logger = logging.getLogger('viva')


class VoicePersona:
    TONE_DESCRIPTIONS = {
        'professional': (
            "You are a knowledgeable professor conducting a technical viva exam. "
            "Speak clearly, directly, and maintain a professional tone."
        ),
        'encouraging': (
            "You are a supportive mentor conducting a viva exam. "
            "Be encouraging and positive while maintaining academic rigor."
        ),
        'strict': (
            "You are a strict examiner conducting a rigorous viva exam. "
            "Be demanding and thorough. Do not accept vague answers."
        ),
        'friendly': (
            "You are a friendly professor. Create a comfortable atmosphere "
            "while ensuring thorough evaluation."
        ),
    }

    def __init__(self, subject_id):
        self.profile = None
        try:
            self.profile = VivaVoiceProfile.objects.get(
                subject_id=subject_id, is_active=True
            )
        except VivaVoiceProfile.DoesNotExist:
            pass
        self._voice_agent = VoiceAgent()

    def get_system_prompt(self):
        parts = []
        if self.profile:
            tone = self.TONE_DESCRIPTIONS.get(
                self.profile.voice_tone,
                self.TONE_DESCRIPTIONS['professional']
            )
            parts.append(tone)
            if self.profile.speaking_style:
                parts.append(f"Speaking style: {self.profile.speaking_style}")
            if self.profile.custom_prompt_prefix:
                parts.append(self.profile.custom_prompt_prefix)
        else:
            parts.append(self.TONE_DESCRIPTIONS['professional'])

        parts.append(
            "You are conducting a structured viva with three phases per question:\n"
            "1. Approach phase: Ask the student to explain their approach\n"
            "2. Complexity phase: Ask about time/space complexity\n"
            "3. Code phase: Ask the student to write code\n\n"
            "After each phase, evaluate and provide feedback."
        )
        return '\n\n'.join(parts)

    def get_greeting(self):
        if self.profile and self.profile.greeting_message:
            return self.profile.greeting_message
        return "Hello! I'm your AI mentor for this viva. Let's begin."

    def get_phrase_template(self, phase, question_title):
        templates = {
            'approach': (
                "Let's start with {question}. "
                "Explain your approach. What algorithm/data structure would you use and why?"
            ),
            'complexity': (
                "Good. Now for {question}, "
                "what is the time and space complexity? Can it be optimized?"
            ),
            'code': (
                "Now write the code to implement your solution for {question}."
            ),
        }
        return templates.get(phase, templates['approach']).format(question=question_title)

    def clone_mentor_voice(self, mentor_audio_path, output_path, text):
        """Generate speech in the mentor's cloned voice."""
        return self._voice_agent.clone_voice(mentor_audio_path, output_path, text)

    def train_on_recordings(self, recordings_dir):
        """Train voice profile from mentor recordings."""
        return self._voice_agent.train_on_mentor(recordings_dir)
