from django.db import models


class VivaStatus:
    DRAFT = 'draft'
    SCHEDULED = 'scheduled'
    ACTIVE = 'active'
    COMPLETED = 'completed'
    CANCELLED = 'cancelled'

    CHOICES = [
        (DRAFT, 'Draft'),
        (SCHEDULED, 'Scheduled'),
        (ACTIVE, 'Active'),
        (COMPLETED, 'Completed'),
        (CANCELLED, 'Cancelled'),
    ]


class VivaParticipantStatus:
    PENDING = 'pending'
    IN_PROGRESS = 'in_progress'
    COMPLETED = 'completed'
    DISCONNECTED = 'disconnected'
    FLAGGED = 'flagged'

    CHOICES = [
        (PENDING, 'Pending'),
        (IN_PROGRESS, 'In Progress'),
        (COMPLETED, 'Completed'),
        (DISCONNECTED, 'Disconnected'),
        (FLAGGED, 'Flagged'),
    ]


class DifficultyLevel:
    EASY = 'easy'
    MEDIUM = 'medium'
    HARD = 'hard'

    CHOICES = [
        (EASY, 'Easy'),
        (MEDIUM, 'Medium'),
        (HARD, 'Hard'),
    ]


class QuestionPhase:
    APPROACH = 'approach'
    COMPLEXITY = 'complexity'
    CODE = 'code'

    CHOICES = [
        (APPROACH, 'Approach'),
        (COMPLEXITY, 'Complexity'),
        (CODE, 'Code'),
    ]


class AnswerStatus:
    PENDING = 'pending'
    ANSWERED = 'answered'
    SKIPPED = 'skipped'
    TIMEOUT = 'timeout'

    CHOICES = [
        (PENDING, 'Pending'),
        (ANSWERED, 'Answered'),
        (SKIPPED, 'Skipped'),
        (TIMEOUT, 'Timeout'),
    ]


class ScoringMetric:
    APPROACH = 'approach'
    CODE_QUALITY = 'code_quality'
    COMPLEXITY = 'complexity'
    COMMUNICATION = 'communication'
    PROBLEM_SOLVING = 'problem_solving'

    METRIC_WEIGHTS = {
        APPROACH: 0.25,
        CODE_QUALITY: 0.25,
        COMPLEXITY: 0.20,
        COMMUNICATION: 0.15,
        PROBLEM_SOLVING: 0.15,
    }

    ALL_METRICS = [APPROACH, CODE_QUALITY, COMPLEXITY, COMMUNICATION, PROBLEM_SOLVING]

    CHOICES = [
        (APPROACH, 'Approach Correctness'),
        (CODE_QUALITY, 'Code Quality'),
        (COMPLEXITY, 'Complexity Analysis'),
        (COMMUNICATION, 'Communication Clarity'),
        (PROBLEM_SOLVING, 'Problem Solving'),
    ]


class AIProvider:
    LOCAL_LLAMA_CPP = 'local_llama_cpp'
    LOCAL_HF = 'local_hf'
    GROQ = 'groq'

    CHOICES = [
        (LOCAL_LLAMA_CPP, 'llama-cpp-python (GGUF, in-process)'),
        (LOCAL_HF, 'HuggingFace Transformers (in-process)'),
        (GROQ, 'Groq API (Llama 4 Scout 17B)'),
    ]

    DEFAULT_MODELS = {
        LOCAL_LLAMA_CPP: 'llama-3.1-8b-instruct.Q4_K_M.gguf',
        LOCAL_HF: 'meta-llama/Llama-3.1-8B-Instruct',
        GROQ: 'meta-llama/llama-4-scout-17b-16e-instruct',
    }


class QuestionSource:
    AI_GENERATED = 'ai_generated'
    MANUAL = 'manual'
    TEMPLATE = 'template'

    CHOICES = [
        (AI_GENERATED, 'AI Generated'),
        (MANUAL, 'Manual'),
        (TEMPLATE, 'Template'),
    ]
