"""Backward-compatible wrapper. Accepts question_instance or session."""

import logging
from .ml.evaluation_agent import EvaluationAgent

logger = logging.getLogger('viva')


class AnswerEvaluator(EvaluationAgent):
    def __init__(self, question_instance=None, session=None, llm_backend=None):
        if question_instance:
            session = question_instance.participant.session
        super().__init__(session=session, llm_backend=llm_backend)
        self.instance = question_instance

    def evaluate(self, phase, answer):
        return super().evaluate(self.instance, phase, answer)
