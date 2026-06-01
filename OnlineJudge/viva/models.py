from django.db import models
from django.utils.timezone import now
from django.conf import settings
from .constants import (
    VivaStatus, VivaParticipantStatus, DifficultyLevel,
    QuestionPhase, AnswerStatus, ScoringMetric, AIProvider, QuestionSource,
)


class VivaSubject(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    organization = models.ForeignKey(
        'oj_account.Organization', on_delete=models.CASCADE,
        null=True, blank=True, related_name='viva_subjects'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='created_viva_subjects'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'viva_subject'
        ordering = ('-created_at',)
        verbose_name = 'Viva Subject'
        verbose_name_plural = 'Viva Subjects'

    def __str__(self):
        return self.title


class VivaDocument(models.Model):
    subject = models.ForeignKey(
        VivaSubject, on_delete=models.CASCADE,
        related_name='documents'
    )
    session = models.ForeignKey(
        'VivaSession', on_delete=models.CASCADE,
        null=True, blank=True, related_name='documents',
        help_text='Link to a specific viva session (optional)'
    )
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to='viva/documents/%Y/%m/%d/')
    file_type = models.CharField(max_length=50)
    file_size = models.BigIntegerField(default=0)
    content_text = models.TextField(blank=True)
    chunk_count = models.IntegerField(default=0)
    is_processed = models.BooleanField(default=False)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, related_name='uploaded_viva_docs'
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'viva_document'
        ordering = ('-uploaded_at',)
        verbose_name = 'Viva Document'
        verbose_name_plural = 'Viva Documents'

    def __str__(self):
        return self.title


class VivaVoiceProfile(models.Model):
    subject = models.OneToOneField(
        VivaSubject, on_delete=models.CASCADE,
        null=True, blank=True,
        related_name='voice_profile'
    )
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='viva_voice_profiles'
    )
    mentor_name = models.CharField(max_length=255, blank=True, default='',
        help_text='Display name for the mentor (e.g. Dr. Smith)')
    greeting_message = models.TextField(
        default="Hello! I'm your AI mentor for this viva. I'll be asking you questions based on the subject material. Let's begin."
    )
    voice_tone = models.CharField(
        max_length=50, default='professional',
        help_text='Tone: professional, encouraging, strict, friendly'
    )
    speaking_style = models.TextField(
        blank=True,
        help_text='Describe how the AI mentor should speak (e.g., "Like a professor with 20 years of experience")'
    )
    custom_prompt_prefix = models.TextField(
        blank=True,
        help_text='Additional context to prepend to every AI prompt for persona consistency'
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'viva_voice_profile'
        verbose_name = 'Viva Voice Profile'
        verbose_name_plural = 'Viva Voice Profiles'

    def __str__(self):
        return f"Voice Profile for {self.subject.title}"


class VivaVoiceSample(models.Model):
    """Stores mentor voice recordings for voice cloning via Coqui XTTS."""
    profile = models.ForeignKey(
        VivaVoiceProfile, on_delete=models.CASCADE,
        related_name='voice_samples'
    )
    audio_file = models.FileField(
        upload_to='viva/voice_samples/%Y/%m/%d/',
        help_text='Mentor voice recording (3-10 seconds, WAV/MP3)'
    )
    duration_seconds = models.FloatField(default=0)
    is_primary = models.BooleanField(
        default=False,
        help_text='Primary sample used for voice cloning'
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'viva_voice_sample'
        verbose_name = 'Viva Voice Sample'
        verbose_name_plural = 'Viva Voice Samples'

    def __str__(self):
        return f"Voice sample for {self.profile.subject.title} ({self.duration_seconds}s)"


class VivaSession(models.Model):
    subject = models.ForeignKey(
        VivaSubject, on_delete=models.CASCADE,
        related_name='sessions'
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='mentor_viva_sessions'
    )
    scheduled_start = models.DateTimeField()
    scheduled_end = models.DateTimeField()
    actual_start = models.DateTimeField(null=True, blank=True)
    actual_end = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=20, choices=VivaStatus.CHOICES,
        default=VivaStatus.DRAFT
    )

    # Target batches/students
    target_batches = models.ManyToManyField(
        'oj_account.Batch', blank=True, related_name='viva_sessions'
    )
    require_proctoring = models.BooleanField(default=True)
    proctoring_strict_mode = models.BooleanField(default=False)

    # Question config
    voice_profile = models.ForeignKey(
        VivaVoiceProfile, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='sessions',
        help_text='Voice profile to use for AI mentor voice'
    )

    total_questions = models.IntegerField(default=3)
    easy_questions = models.IntegerField(default=1)
    medium_questions = models.IntegerField(default=1)
    hard_questions = models.IntegerField(default=1)
    time_per_question = models.IntegerField(
        default=300, help_text='Time per question in seconds'
    )

    # AI config — all local, no APIs
    ai_provider = models.CharField(
        max_length=30, choices=AIProvider.CHOICES,
        default=AIProvider.GROQ
    )
    model_name = models.CharField(
        max_length=200, default='',
        help_text='GGUF filename or HF model name. Leave empty for default.'
    )
    model_path = models.CharField(
        max_length=500, default='',
        help_text='Full path to GGUF model file. Overrides model_name if set.'
    )
    temperature = models.FloatField(default=0.7)
    max_tokens = models.IntegerField(default=2048)
    n_ctx = models.IntegerField(default=4096, help_text='Context window size')
    n_gpu_layers = models.IntegerField(
        default=-1, help_text='GPU layers (-1 = all, 0 = CPU only)'
    )

    # Scoring config
    passing_percentage = models.FloatField(default=40.0)
    max_retakes = models.IntegerField(default=1)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'viva_session'
        ordering = ('-scheduled_start',)
        verbose_name = 'Viva Session'
        verbose_name_plural = 'Viva Sessions'

    def __str__(self):
        return f"{self.title} - {self.subject.title}"

    @property
    def status_display(self):
        if self.actual_start and not self.actual_end:
            return VivaStatus.ACTIVE
        if self.actual_end:
            return VivaStatus.COMPLETED
        if self.status in (VivaStatus.SCHEDULED, VivaStatus.DRAFT) and self.scheduled_start <= now():
            return VivaStatus.ACTIVE
        if self.scheduled_start > now():
            return VivaStatus.SCHEDULED
        return self.status


class VivaParticipant(models.Model):
    session = models.ForeignKey(
        VivaSession, on_delete=models.CASCADE,
        related_name='participants'
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='viva_participations'
    )
    attempt_no = models.IntegerField(default=1)
    status = models.CharField(
        max_length=20, choices=VivaParticipantStatus.CHOICES,
        default=VivaParticipantStatus.PENDING
    )
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    total_score = models.FloatField(default=0.0)
    percentage = models.FloatField(default=0.0)
    passed = models.BooleanField(default=False)

    # Proctoring (leveraging existing ContesAttempt pattern)
    fullscreen_exit_count = models.IntegerField(default=0)
    violations = models.JSONField(default=list)
    flagged = models.BooleanField(default=False)
    flagged_reason = models.TextField(null=True, blank=True)
    last_heartbeat = models.DateTimeField(null=True, blank=True)

    # Scoring breakdown
    scores = models.JSONField(
        default=dict,
        help_text='Detailed scores per metric: {"approach": 80, "code_quality": 75, ...}'
    )

    class Meta:
        db_table = 'viva_participant'
        unique_together = (('session', 'student', 'attempt_no'),)
        ordering = ('-started_at',)
        verbose_name = 'Viva Participant'
        verbose_name_plural = 'Viva Participants'

    def __str__(self):
        return f"{self.student.username} - {self.session.title} (Attempt {self.attempt_no})"


class VivaGeneratedQuestion(models.Model):
    session = models.ForeignKey(
        VivaSession, on_delete=models.CASCADE,
        related_name='questions'
    )
    difficulty = models.CharField(
        max_length=10, choices=DifficultyLevel.CHOICES
    )
    source = models.CharField(
        max_length=20, choices=QuestionSource.CHOICES,
        default=QuestionSource.AI_GENERATED
    )
    title = models.CharField(max_length=255)
    description = models.TextField(
        help_text='The problem statement / question text'
    )
    expected_approach = models.TextField(blank=True)
    expected_complexity = models.TextField(blank=True)
    reference_code = models.TextField(blank=True)
    topics_covered = models.JSONField(default=list)
    hints = models.JSONField(default=list)
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'viva_generated_question'
        ordering = ('session', 'order')
        verbose_name = 'Viva Generated Question'
        verbose_name_plural = 'Viva Generated Questions'

    def __str__(self):
        return f"[{self.difficulty.upper()}] {self.title}"


class VivaQuestionInstance(models.Model):
    """
    Tracks each student's specific question instance.
    Each question goes through 3 phases: approach, complexity, code.
    """
    participant = models.ForeignKey(
        VivaParticipant, on_delete=models.CASCADE,
        related_name='question_instances'
    )
    question = models.ForeignKey(
        VivaGeneratedQuestion, on_delete=models.CASCADE,
        related_name='instances'
    )
    order = models.IntegerField(default=0)
    current_phase = models.CharField(
        max_length=20, choices=QuestionPhase.CHOICES,
        default=QuestionPhase.APPROACH
    )
    is_completed = models.BooleanField(default=False)
    total_score = models.FloatField(default=0.0)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'viva_question_instance'
        ordering = ('participant', 'order')
        verbose_name = 'Viva Question Instance'
        verbose_name_plural = 'Viva Question Instances'

    def __str__(self):
        return f"Q{self.order}: {self.question.title} ({self.participant.student.username})"


class VivaAnswer(models.Model):
    question_instance = models.ForeignKey(
        VivaQuestionInstance, on_delete=models.CASCADE,
        related_name='answers'
    )
    phase = models.CharField(
        max_length=20, choices=QuestionPhase.CHOICES
    )
    answer_text = models.TextField()
    code_snippet = models.TextField(blank=True)
    status = models.CharField(
        max_length=20, choices=AnswerStatus.CHOICES,
        default=AnswerStatus.ANSWERED
    )
    score = models.FloatField(default=0.0)
    ai_feedback = models.TextField(blank=True)
    ai_evaluation = models.JSONField(
        default=dict,
        help_text='Detailed AI evaluation: {"strengths": [...], "weaknesses": [...], "score_explanation": "..."}'
    )
    time_taken = models.IntegerField(
        default=0, help_text='Time taken in seconds'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'viva_answer'
        ordering = ('question_instance', 'phase')
        unique_together = (('question_instance', 'phase'),)
        verbose_name = 'Viva Answer'
        verbose_name_plural = 'Viva Answers'

    def __str__(self):
        return f"{self.question_instance} - {self.phase}"
