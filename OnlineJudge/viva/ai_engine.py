"""Backward-compatible wrapper for the ML orchestrator.
Delegates all AI work to the agent system in ml/."""

import logging
from .ml.orchestrator import VivaOrchestrator

logger = logging.getLogger('viva')


class AIEngine:
    def __init__(self, session):
        self.session = session
        self.orchestrator = VivaOrchestrator(session)

    def generate_questions(self):
        return self.orchestrator.generate_questions()

    def evaluate_answer(self, question_instance, phase, answer):
        return self.orchestrator.evaluate_answer(question_instance, phase, answer)

    def build_document_index(self):
        return self.orchestrator.build_document_index()

    def speak_question(self, mentor_audio_path, question_text, question_id):
        return self.orchestrator.speak_question(
            mentor_audio_path, question_text, question_id
        )
