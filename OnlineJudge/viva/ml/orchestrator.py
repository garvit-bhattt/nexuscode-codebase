"""Orchestrator that coordinates all AI agents for a viva session.
Loads the LLM once and shares it across all agents to minimize memory."""

import logging
import re
from django.conf import settings
from ..constants import QuestionPhase, AIProvider
from .llm_backend import LLMBackend
from .groq_backend import GroqBackend
from .rag_agent import RAGAgent
from .question_agent import QuestionAgent
from .question_improver_agent import QuestionImproverAgent
from .evaluation_agent import EvaluationAgent
from .voice_agent import VoiceAgent
from .document_scraper_agent import DocumentScraperAgent

logger = logging.getLogger('viva.ml.orchestrator')

# Hard patterns to strip from the START of any description, regardless of source
BOILERPLATE_LEADER = re.compile(
    r'^(Explain your approach to solve this problem\.?\s*'
    r'(What algorithm/data structure would you use and why\??\s*)?'
    r')',
    re.IGNORECASE
)


class VivaOrchestrator:
    """Central coordinator that manages all AI agents for a viva session.
    
    - One shared LLM instance per session (avoid reloading)
    - Supports multiple AI providers: local_llama_cpp, local_hf, groq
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
        self._question_improver = None
        self._evaluation_agent = None
        self._voice_agent = None
        self._document_scraper = None

    @property
    def llm(self):
        if self._llm is not None:
            return self._llm

        provider = self.session.ai_provider or AIProvider.LOCAL_LLAMA_CPP
        logger.info(f'Creating LLM backend for provider: {provider}')

        if provider == AIProvider.GROQ:
            self._llm = GroqBackend(
                model_name=self.session.model_name or getattr(settings, 'GROQ_MODEL_NAME', 'meta-llama/llama-4-scout-17b-16e-instruct'),
                temperature=self.session.temperature,
                max_tokens=self.session.max_tokens,
            )
        else:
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
            try:
                self._rag.load_index()
            except Exception as e:
                logger.warning(f'RAG index not available (non-critical): {e}')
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
    def question_improver(self):
        if self._question_improver is None:
            self._question_improver = QuestionImproverAgent(
                session=self.session,
                llm_backend=self.llm,
            )
        return self._question_improver

    @property
    def document_scraper(self):
        if self._document_scraper is None:
            self._document_scraper = DocumentScraperAgent()
        return self._document_scraper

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
        """Process all documents for this session/subject and build a RAG index."""
        from django.db.models import Q
        from ..models import VivaDocument
        base = Q(content_text__isnull=False) & ~Q(content_text='')
        if self.session.id:
            base &= Q(session_id=self.session.id) | Q(subject=self.session.subject)
        else:
            base &= Q(subject=self.session.subject)
        docs = VivaDocument.objects.filter(base)

        if not docs.exists():
            logger.warning(f'No processed documents for session {self.session.id}')
            return False

        return self.rag.build_index(docs)

    def generate_questions(self):
        """Generate questions using the question agent, then improve them."""
        logger.info(f'Generating {self.session.total_questions} questions '
                     f'({self.session.easy_questions}E/{self.session.medium_questions}M/'
                     f'{self.session.hard_questions}H)')
        questions = self.question_agent.generate_questions()
        improved = self.question_improver.improve_questions(questions)
        result = improved or questions
        for q in result:
            desc = q.get('description', '')
            desc = BOILERPLATE_LEADER.sub('', desc).strip()
            # Also strip the title line if it appears right after the boilerplate
            if desc.startswith(q.get('title', '') + '\n'):
                desc = desc[len(q['title']):].strip()
            q['description'] = desc
        return result

    def evaluate_answer(self, question_instance, phase, answer):
        """Evaluate a student answer using the evaluation agent."""
        logger.info(f'Evaluating {phase} for question {question_instance.id}')
        return self.evaluation_agent.evaluate(question_instance, phase, answer)

    def scrape_document(self, title, file_path=None, raw_text=None):
        """Scrape a document and create a VivaDocument record."""
        return self.document_scraper.create_document(
            subject=self.session.subject,
            title=title,
            file_path=file_path,
            raw_text=raw_text,
            session=self.session,
        )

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
