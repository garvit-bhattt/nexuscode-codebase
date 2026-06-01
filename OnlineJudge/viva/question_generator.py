"""Backward-compatible wrapper. Delegates to ml/question_agent.py"""

import logging
from .ml.question_agent import QuestionAgent

logger = logging.getLogger('viva')


class QuestionGenerator(QuestionAgent):
    pass
