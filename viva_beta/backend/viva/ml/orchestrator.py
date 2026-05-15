"""Orchestrator that coordinates all AI agents for a viva session.
Loads the LLM once and shares it across all agents to minimize memory."""

import logging
from ..constants import QuestionPhase
from .llm_backend import LLMBackend
from .rag_agent import RAGAgent
from .question_agent import QuestionAgent
from .evaluation_agent import EvaluationAgent
from .voice_agent import VoiceAgent

logger = logging.getLogger('viva.ml.orchestrator')


class VivaOrchestrator:
    """Central coordinator that manages all AI agents for a viva session.
    
    - One shared LLM instance per session (avoid reloading)
    - RAG for document context
    - Question generation
    - Answer evaluation
    - Voice synthesis
    """

    def __init__(self, session):
        self.session = session
        self._llm = None
        self._rag = None
        self._question_agent = None
        self._evaluation_agent = None
        self._voice_agent = None

    @property
    def llm(self):
        if self._llm is None:
            self._llm = LLMBackend(
                model_name=self.session.model_name or None,
                temperature=self.session.temperature,
                max_tokens=self.session.max_tokens,
            )
        return self._llm

    @property
    def rag(self):
        if self._rag is None:
            self._rag = RAGAgent()
            # Try loading existing index
            self._rag.load_index()
        return self._rag

    @property
    def question_agent(self):
        if self._question_agent is None:
            self._question_agent = QuestionAgent(
                session=self.session,
                llm_backend=self.llm,
                rag_agent=self.rag,
            )
        return self._question_agent

    @property
    def evaluation_agent(self):
        if self._evaluation_agent is None:
            self._evaluation_agent = EvaluationAgent(
                session=self.session,
                llm_backend=self.llm,
            )
        return self._evaluation_agent

    @property
    def voice_agent(self):
        if self._voice_agent is None:
            self._voice_agent = VoiceAgent()
        return self._voice_agent

    def build_document_index(self):
        """Process all documents for this subject and build a RAG index."""
        from ..models import VivaDocument
        docs = VivaDocument.objects.filter(
            subject=self.session.subject,
            content_text__isnull=False,
        ).exclude(content_text='')

        if not docs.exists():
            logger.warning(f'No processed documents for subject {self.session.subject_id}')
            return False

        return self.rag.build_index(docs)

    def generate_questions(self):
        """Generate questions using the question agent."""
        logger.info(f'Generating {self.session.total_questions} questions '
                     f'({self.session.easy_questions}E/{self.session.medium_questions}M/'
                     f'{self.session.hard_questions}H)')
        return self.question_agent.generate_questions()

    def evaluate_answer(self, question_instance, phase, answer):
        """Evaluate a student answer using the evaluation agent."""
        logger.info(f'Evaluating {phase} for question {question_instance.id}')
        return self.evaluation_agent.evaluate(question_instance, phase, answer)

    def speak_question(self, mentor_audio_path, question_text, question_id):
        """Generate audio of the mentor's voice asking a question."""
        return self.voice_agent.generate_question_audio(
            mentor_audio_path, question_text, question_id=question_id
        )

    def get_voice_greeting(self, mentor_audio_path):
        """Generate a greeting in the mentor's voice."""
        from ..models import VivaVoiceProfile
        try:
            profile = VivaVoiceProfile.objects.get(
                subject=self.session.subject, is_active=True
            )
            greeting = profile.greeting_message
        except Exception:
            greeting = "Hello! I'm your AI mentor for this viva. Let's begin."

        return self.voice_agent.generate_question_audio(
            mentor_audio_path, greeting, question_id='greeting'
        )
