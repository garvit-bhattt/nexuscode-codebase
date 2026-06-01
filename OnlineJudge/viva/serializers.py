from rest_framework import serializers
from .models import (
    VivaSubject, VivaDocument, VivaVoiceProfile, VivaVoiceSample, VivaSession,
    VivaParticipant, VivaGeneratedQuestion, VivaQuestionInstance, VivaAnswer
)
from .constants import DifficultyLevel, QuestionPhase, ScoringMetric


class VivaSubjectSerializer(serializers.ModelSerializer):
    document_count = serializers.SerializerMethodField()
    session_count = serializers.SerializerMethodField()

    class Meta:
        model = VivaSubject
        fields = ['id', 'title', 'description', 'organization', 'created_by',
                  'created_at', 'updated_at', 'is_active', 'document_count',
                  'session_count']

    def get_document_count(self, obj):
        return obj.documents.count()

    def get_session_count(self, obj):
        return obj.sessions.count()


class VivaSubjectCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255)
    description = serializers.CharField(required=False, allow_blank=True)
    organization_id = serializers.IntegerField(required=False, allow_null=True)


class VivaDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = VivaDocument
        fields = ['id', 'subject', 'session', 'title', 'file', 'file_type', 'file_size',
                  'is_processed', 'chunk_count', 'uploaded_by', 'uploaded_at']


class VivaVoiceProfileSerializer(serializers.ModelSerializer):
    mentor_username = serializers.SerializerMethodField()
    subject_title = serializers.SerializerMethodField()
    sample_count = serializers.SerializerMethodField()

    class Meta:
        model = VivaVoiceProfile
        fields = ['id', 'subject', 'subject_title', 'mentor', 'mentor_username',
                  'mentor_name', 'greeting_message', 'voice_tone',
                  'speaking_style', 'custom_prompt_prefix', 'is_active',
                  'sample_count', 'created_at']

    def get_mentor_username(self, obj):
        return obj.mentor.username

    def get_subject_title(self, obj):
        return obj.subject.title if obj.subject else None

    def get_sample_count(self, obj):
        return obj.voice_samples.count()


class VivaVoiceProfileCreateSerializer(serializers.Serializer):
    subject_id = serializers.IntegerField(required=False, allow_null=True)
    mentor_name = serializers.CharField(required=False, allow_blank=True)
    greeting_message = serializers.CharField(required=False)
    voice_tone = serializers.ChoiceField(
        choices=['professional', 'encouraging', 'strict', 'friendly'],
        default='professional'
    )
    speaking_style = serializers.CharField(required=False, allow_blank=True)
    custom_prompt_prefix = serializers.CharField(required=False, allow_blank=True)


class VivaSessionSerializer(serializers.ModelSerializer):
    mentor_name = serializers.SerializerMethodField()
    subject_name = serializers.SerializerMethodField()
    participant_count = serializers.SerializerMethodField()
    status_display = serializers.SerializerMethodField()
    voice_profile_name = serializers.SerializerMethodField()

    class Meta:
        model = VivaSession
        fields = ['id', 'subject', 'subject_name', 'title', 'description',
                  'mentor', 'mentor_name', 'scheduled_start', 'scheduled_end',
                  'actual_start', 'actual_end', 'status', 'status_display',
                  'target_batches', 'require_proctoring', 'proctoring_strict_mode',
                  'total_questions', 'easy_questions', 'medium_questions', 'hard_questions',
                  'time_per_question', 'ai_provider', 'model_name', 'model_path',
                  'temperature', 'max_tokens', 'n_ctx', 'n_gpu_layers',
                  'passing_percentage', 'max_retakes', 'participant_count',
                  'voice_profile', 'voice_profile_name',
                  'created_at', 'updated_at']

    def get_voice_profile_name(self, obj):
        if obj.voice_profile:
            return obj.voice_profile.mentor.username
        return None

    def get_mentor_name(self, obj):
        return obj.mentor.username

    def get_subject_name(self, obj):
        return obj.subject.title

    def get_participant_count(self, obj):
        return obj.participants.count()

    def get_status_display(self, obj):
        return obj.status_display


class VivaVoiceSampleSerializer(serializers.ModelSerializer):
    class Meta:
        model = VivaVoiceSample
        fields = ['id', 'profile', 'audio_file', 'duration_seconds', 'is_primary', 'uploaded_at']


class VivaSessionCreateSerializer(serializers.Serializer):
    subject_id = serializers.IntegerField()
    title = serializers.CharField(max_length=255)
    description = serializers.CharField(required=False, allow_blank=True)
    scheduled_start = serializers.DateTimeField()
    scheduled_end = serializers.DateTimeField()
    target_batches = serializers.ListField(
        child=serializers.IntegerField(), required=False, default=list
    )
    voice_profile_id = serializers.IntegerField(required=False, allow_null=True)
    require_proctoring = serializers.BooleanField(default=True)
    proctoring_strict_mode = serializers.BooleanField(default=False)
    total_questions = serializers.IntegerField(default=3, min_value=1, max_value=20)
    easy_questions = serializers.IntegerField(default=1, min_value=0)
    medium_questions = serializers.IntegerField(default=1, min_value=0)
    hard_questions = serializers.IntegerField(default=1, min_value=0)
    time_per_question = serializers.IntegerField(default=300, min_value=60)
    ai_provider = serializers.ChoiceField(
        choices=['local_llama_cpp', 'local_hf', 'groq'], default='groq'
    )
    model_name = serializers.CharField(
        required=False, allow_blank=True, default='',
        help_text='GGUF filename (e.g. llama-3.1-8b-instruct.Q4_K_M.gguf) or Groq model ID'
    )
    model_path = serializers.CharField(
        required=False, allow_blank=True, default='',
        help_text='Full path to model file. Overrides model_name.'
    )
    temperature = serializers.FloatField(default=0.7, min_value=0.0, max_value=2.0)
    max_tokens = serializers.IntegerField(default=2048, min_value=256)
    n_ctx = serializers.IntegerField(default=4096, min_value=512)
    n_gpu_layers = serializers.IntegerField(default=-1)
    passing_percentage = serializers.FloatField(default=40.0, min_value=0.0, max_value=100.0)
    max_retakes = serializers.IntegerField(default=1, min_value=0)
    document_ids = serializers.ListField(
        child=serializers.IntegerField(), required=False, default=list
    )

    def validate(self, data):
        total = data['easy_questions'] + data['medium_questions'] + data['hard_questions']
        if total != data['total_questions']:
            raise serializers.ValidationError(
                f"Difficulty distribution ({data['easy_questions']}E + "
                f"{data['medium_questions']}M + {data['hard_questions']}H = {total}) "
                f"must equal total_questions ({data['total_questions']})"
            )
        return data


class VivaSessionUpdateSerializer(VivaSessionCreateSerializer):
    id = serializers.IntegerField()


class VivaParticipantSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    session_title = serializers.SerializerMethodField()

    class Meta:
        model = VivaParticipant
        fields = ['id', 'session', 'session_title', 'student', 'student_name',
                  'attempt_no', 'status', 'started_at', 'finished_at',
                  'total_score', 'percentage', 'passed',
                  'fullscreen_exit_count', 'violations', 'flagged',
                  'flagged_reason', 'last_heartbeat', 'scores']

    def get_student_name(self, obj):
        return obj.student.username

    def get_session_title(self, obj):
        return obj.session.title


class VivaGeneratedQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = VivaGeneratedQuestion
        fields = ['id', 'session', 'difficulty', 'source', 'title', 'description',
                  'expected_approach', 'expected_complexity', 'reference_code',
                  'topics_covered', 'hints', 'order', 'is_active', 'created_at']


class VivaQuestionInstanceSerializer(serializers.ModelSerializer):
    question_detail = VivaGeneratedQuestionSerializer(source='question', read_only=True)

    class Meta:
        model = VivaQuestionInstance
        fields = ['id', 'participant', 'question', 'question_detail', 'order',
                  'current_phase', 'is_completed', 'total_score',
                  'started_at', 'completed_at']


class VivaAnswerSerializer(serializers.ModelSerializer):
    phase_name = serializers.SerializerMethodField()

    class Meta:
        model = VivaAnswer
        fields = ['id', 'question_instance', 'phase', 'phase_name',
                  'answer_text', 'code_snippet', 'status', 'score',
                  'ai_feedback', 'ai_evaluation', 'time_taken', 'created_at']

    def get_phase_name(self, obj):
        return dict(QuestionPhase.CHOICES).get(obj.phase, obj.phase)


class VivaAnswerSubmitSerializer(serializers.Serializer):
    question_instance_id = serializers.IntegerField()
    phase = serializers.ChoiceField(choices=QuestionPhase.CHOICES)
    answer_text = serializers.CharField(allow_blank=True)
    code_snippet = serializers.CharField(required=False, allow_blank=True)
    time_taken = serializers.IntegerField(default=0, min_value=0)


class VivaSessionStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[
        'draft', 'scheduled', 'active', 'completed', 'cancelled'
    ])


class VivaDashboardStatsSerializer(serializers.Serializer):
    total_sessions = serializers.IntegerField()
    active_sessions = serializers.IntegerField()
    total_participants = serializers.IntegerField()
    average_score = serializers.FloatField()
    pass_rate = serializers.FloatField()
    flagged_count = serializers.IntegerField()
    completion_rate = serializers.FloatField()
