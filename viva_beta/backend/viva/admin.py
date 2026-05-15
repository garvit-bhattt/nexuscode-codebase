from django.contrib import admin
from .models import (
    VivaSubject, VivaDocument, VivaVoiceProfile, VivaVoiceSample, VivaSession,
    VivaParticipant, VivaGeneratedQuestion, VivaQuestionInstance, VivaAnswer
)


@admin.register(VivaSubject)
class VivaSubjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'organization', 'created_by', 'is_active', 'created_at')
    list_filter = ('is_active', 'organization')
    search_fields = ('title', 'description')


@admin.register(VivaDocument)
class VivaDocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'file_type', 'file_size', 'is_processed', 'uploaded_at')
    list_filter = ('is_processed', 'file_type')
    search_fields = ('title',)


@admin.register(VivaVoiceProfile)
class VivaVoiceProfileAdmin(admin.ModelAdmin):
    list_display = ('subject', 'mentor', 'voice_tone', 'is_active')
    list_filter = ('is_active', 'voice_tone')


@admin.register(VivaVoiceSample)
class VivaVoiceSampleAdmin(admin.ModelAdmin):
    list_display = ('profile', 'is_primary', 'duration_seconds', 'uploaded_at')
    list_filter = ('is_primary',)


@admin.register(VivaSession)
class VivaSessionAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'mentor', 'scheduled_start', 'scheduled_end', 'status')
    list_filter = ('status',)
    search_fields = ('title', 'description')
    filter_horizontal = ('target_batches',)


@admin.register(VivaParticipant)
class VivaParticipantAdmin(admin.ModelAdmin):
    list_display = ('student', 'session', 'attempt_no', 'status', 'total_score', 'percentage', 'passed')
    list_filter = ('status', 'passed', 'flagged')
    search_fields = ('student__username', 'session__title')


@admin.register(VivaGeneratedQuestion)
class VivaGeneratedQuestionAdmin(admin.ModelAdmin):
    list_display = ('title', 'session', 'difficulty', 'order', 'is_active')
    list_filter = ('difficulty', 'is_active')


@admin.register(VivaQuestionInstance)
class VivaQuestionInstanceAdmin(admin.ModelAdmin):
    list_display = ('participant', 'question', 'order', 'current_phase', 'is_completed', 'total_score')
    list_filter = ('current_phase', 'is_completed')


@admin.register(VivaAnswer)
class VivaAnswerAdmin(admin.ModelAdmin):
    list_display = ('question_instance', 'phase', 'score', 'status')
    list_filter = ('phase', 'status')
