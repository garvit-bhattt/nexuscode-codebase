import json
from django.db import transaction, models
from django.utils.timezone import now
from django.db.models import Avg, Count, Q
from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from django.core.cache import cache
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

from utils.api import APIView, validate_serializer
from account.decorators import login_required, admin_role_required
from account.models import AdminType

from .models import (
    VivaSubject, VivaDocument, VivaVoiceProfile, VivaVoiceSample, VivaSession,
    VivaParticipant, VivaGeneratedQuestion, VivaQuestionInstance, VivaAnswer
)
from .serializers import (
    VivaSubjectSerializer, VivaSubjectCreateSerializer,
    VivaDocumentSerializer,
    VivaVoiceProfileSerializer, VivaVoiceProfileCreateSerializer,
    VivaVoiceSampleSerializer,
    VivaSessionSerializer, VivaSessionCreateSerializer, VivaSessionUpdateSerializer,
    VivaParticipantSerializer,
    VivaGeneratedQuestionSerializer,
    VivaQuestionInstanceSerializer,
    VivaAnswerSerializer, VivaAnswerSubmitSerializer,
    VivaSessionStatusSerializer, VivaDashboardStatsSerializer,
)
from .constants import (
    VivaStatus, VivaParticipantStatus, DifficultyLevel,
    QuestionPhase, AnswerStatus, ScoringMetric
)
from .ai_engine import AIEngine
from .ml.orchestrator import VivaOrchestrator
from .tasks import process_document_task


class VivaSubjectAPI(APIView):
    @login_required
    def get(self, request):
        subject_id = request.GET.get('id')
        if subject_id:
            try:
                subject = VivaSubject.objects.get(id=subject_id)
            except VivaSubject.DoesNotExist:
                return self.error('Subject not found')
            return self.success(VivaSubjectSerializer(subject).data)

        subjects = VivaSubject.objects.filter(is_active=True)
        # Filter by organization if user is org admin
        if request.user.is_admin_role() and not request.user.is_super_admin():
            orgs = request.user.managed_organizations.values_list('organization_id', flat=True)
            subjects = subjects.filter(organization_id__in=orgs)
        return self.success(VivaSubjectSerializer(subjects, many=True).data)

    @login_required
    @validate_serializer(VivaSubjectCreateSerializer)
    def post(self, request):
        data = request.data
        subject = VivaSubject.objects.create(
            title=data['title'],
            description=data.get('description', ''),
            organization_id=data.get('organization_id'),
            created_by=request.user
        )
        return self.success(VivaSubjectSerializer(subject).data)


class VivaDocumentAPI(APIView):
    request_parsers = ()

    @login_required
    def get(self, request):
        subject_id = request.GET.get('subject_id')
        session_id = request.GET.get('session_id')
        if not subject_id and not session_id:
            return self.error('subject_id or session_id is required')
        filters = {}
        if session_id:
            filters['session_id'] = session_id
        if subject_id:
            filters['subject_id'] = subject_id
        docs = VivaDocument.objects.filter(**filters)
        return self.success(VivaDocumentSerializer(docs, many=True).data)

    @login_required
    def post(self, request):
        subject_id = request.POST.get('subject_id')
        session_id = request.POST.get('session_id')
        file = request.FILES.get('file')
        title = request.POST.get('title', file.name if file else 'Untitled')

        if not subject_id or not file:
            return self.error('subject_id and file are required')

        subject = get_object_or_404(VivaSubject, id=subject_id)
        doc_kwargs = dict(
            subject=subject,
            title=title,
            file=file,
            file_type=file.name.split('.')[-1] if '.' in file.name else 'unknown',
            file_size=file.size,
            uploaded_by=request.user,
        )
        if session_id:
            doc_kwargs['session_id'] = session_id
        doc = VivaDocument.objects.create(**doc_kwargs)
        process_document_task(doc.id)
        doc.refresh_from_db()
        return self.success(VivaDocumentSerializer(doc).data)

    @login_required
    def delete(self, request):
        doc_id = request.GET.get('id') or request.data.get('id')
        if not doc_id:
            return self.error('id is required')
        try:
            doc = VivaDocument.objects.get(id=doc_id)
            doc.delete()
            return self.success('Document deleted')
        except VivaDocument.DoesNotExist:
            return self.error('Document not found')


class VivaVoiceProfileAPI(APIView):
    @login_required
    def get(self, request):
        subject_id = request.GET.get('subject_id')
        if subject_id:
            try:
                profile = VivaVoiceProfile.objects.get(subject_id=subject_id)
                return self.success(VivaVoiceProfileSerializer(profile).data)
            except VivaVoiceProfile.DoesNotExist:
                return self.success(None)
        all_profiles = VivaVoiceProfile.objects.select_related('mentor', 'subject').all()
        return self.success(VivaVoiceProfileSerializer(all_profiles, many=True).data)

    @login_required
    @validate_serializer(VivaVoiceProfileCreateSerializer)
    def post(self, request):
        data = request.data
        subject_id = data.get('subject_id')
        defaults = {
            'mentor': request.user,
            'mentor_name': data.get('mentor_name', ''),
            'greeting_message': data.get('greeting_message',
                "Hello! I'm your AI mentor for this viva."),
            'voice_tone': data.get('voice_tone', 'professional'),
            'speaking_style': data.get('speaking_style', ''),
            'custom_prompt_prefix': data.get('custom_prompt_prefix', ''),
        }
        if subject_id:
            profile, _ = VivaVoiceProfile.objects.update_or_create(
                subject_id=subject_id,
                defaults=defaults
            )
        else:
            profile = VivaVoiceProfile.objects.create(
                **defaults
            )
        return self.success(VivaVoiceProfileSerializer(profile).data)

    @login_required
    def delete(self, request):
        profile_id = request.GET.get('id') or request.data.get('id')
        if not profile_id:
            return self.error('id is required')
        try:
            profile = VivaVoiceProfile.objects.get(id=profile_id)
            profile.delete()
            return self.success('Voice profile deleted')
        except VivaVoiceProfile.DoesNotExist:
            return self.error('Voice profile not found')


class VivaSessionAPI(APIView):
    @login_required
    def get(self, request):
        session_id = request.GET.get('id')
        if session_id:
            try:
                session = VivaSession.objects.select_related(
                    'subject', 'mentor'
                ).prefetch_related('target_batches').get(id=session_id)
            except VivaSession.DoesNotExist:
                return self.error('Session not found')
            return self.success(VivaSessionSerializer(session).data)

        sessions = VivaSession.objects.select_related('subject', 'mentor').all()
        if request.user.is_admin_role() and not request.user.is_super_admin():
            sessions = sessions.filter(mentor=request.user)
        return self.success(VivaSessionSerializer(sessions, many=True).data)

    @login_required
    @validate_serializer(VivaSessionCreateSerializer)
    def post(self, request):
        data = request.data
        with transaction.atomic():
            session = VivaSession.objects.create(
                status=VivaStatus.SCHEDULED,
                subject_id=data['subject_id'],
                title=data['title'],
                description=data.get('description', ''),
                mentor=request.user,
                scheduled_start=data['scheduled_start'],
                scheduled_end=data['scheduled_end'],
                require_proctoring=data.get('require_proctoring', True),
                proctoring_strict_mode=data.get('proctoring_strict_mode', False),
                total_questions=data['total_questions'],
                easy_questions=data.get('easy_questions', 1),
                medium_questions=data.get('medium_questions', 1),
                hard_questions=data.get('hard_questions', 1),
                time_per_question=data.get('time_per_question', 300),
                ai_provider=data.get('ai_provider', 'local_llama_cpp'),
                model_name=data.get('model_name', ''),
                model_path=data.get('model_path', ''),
                temperature=data.get('temperature', 0.7),
                max_tokens=data.get('max_tokens', 2048),
                n_ctx=data.get('n_ctx', 4096),
                n_gpu_layers=data.get('n_gpu_layers', -1),
                passing_percentage=data.get('passing_percentage', 40.0),
                max_retakes=data.get('max_retakes', 1),
            )
            voice_profile_id = data.get('voice_profile_id')
            if voice_profile_id:
                session.voice_profile_id = voice_profile_id
                session.save()

            batch_ids = data.get('target_batches', [])
            if batch_ids:
                session.target_batches.set(batch_ids)

            document_ids = data.get('document_ids', [])
            if document_ids:
                VivaDocument.objects.filter(id__in=document_ids, subject_id=data['subject_id']).update(session=session)

        return self.success(VivaSessionSerializer(session).data)

    @login_required
    @validate_serializer(VivaSessionUpdateSerializer)
    def put(self, request):
        data = request.data
        try:
            session = VivaSession.objects.get(id=data['id'])
        except VivaSession.DoesNotExist:
            return self.error('Session not found')

        updatable = [
            'title', 'description', 'subject_id', 'scheduled_start', 'scheduled_end',
            'voice_profile_id', 'require_proctoring', 'proctoring_strict_mode',
            'total_questions', 'easy_questions', 'medium_questions', 'hard_questions',
            'time_per_question', 'ai_provider', 'model_name', 'model_path',
            'temperature', 'max_tokens', 'n_ctx', 'n_gpu_layers',
            'passing_percentage', 'max_retakes',
        ]
        for field in updatable:
            if field in data:
                setattr(session, field, data[field])

        session.save()
        return self.success(VivaSessionSerializer(session).data)

    @login_required
    def delete(self, request):
        session_id = request.GET.get('id') or request.data.get('id')
        if not session_id:
            return self.error('id is required')
        try:
            session = VivaSession.objects.get(id=session_id)
            session.delete()
            return self.success('Session deleted')
        except VivaSession.DoesNotExist:
            return self.error('Session not found')


class VivaSessionStatusAPI(APIView):
    @login_required
    @validate_serializer(VivaSessionStatusSerializer)
    def patch(self, request):
        session_id = request.GET.get('id')
        if not session_id:
            return self.error('Session id is required')

        try:
            session = VivaSession.objects.get(id=session_id)
        except VivaSession.DoesNotExist:
            return self.error('Session not found')

        new_status = request.data['status']
        if new_status == VivaStatus.ACTIVE:
            session.actual_start = now()
        elif new_status == VivaStatus.COMPLETED:
            session.actual_end = now()
        session.status = new_status
        session.save()
        return self.success(VivaSessionSerializer(session).data)


class VivaParticipantAPI(APIView):
    @login_required
    def get(self, request):
        session_id = request.GET.get('session_id')
        if session_id:
            participants = VivaParticipant.objects.filter(
                session_id=session_id
            ).select_related('student', 'session')
            return self.success(VivaParticipantSerializer(participants, many=True).data)

        participant_id = request.GET.get('id')
        if participant_id:
            participant = get_object_or_404(
                VivaParticipant.objects.select_related('student', 'session'),
                id=participant_id
            )
            return self.success(VivaParticipantSerializer(participant).data)
        return self.error('session_id or id is required')

    @login_required
    def post(self, request):
        """Register a student for a viva session or start their attempt."""
        session_id = request.data.get('session_id')
        if not session_id:
            return self.error('session_id is required')

        session = get_object_or_404(VivaSession, id=session_id)

        if session.status_display != VivaStatus.SCHEDULED and session.status_display != VivaStatus.ACTIVE:
            return self.error('Viva session is not active')

        student = request.user
        existing_attempts = VivaParticipant.objects.filter(
            session=session, student=student
        ).count()

        if existing_attempts >= session.max_retakes + 1:
            return self.error('Maximum retake attempts reached')

        with transaction.atomic():
            participant = VivaParticipant.objects.create(
                session=session,
                student=student,
                attempt_no=existing_attempts + 1,
                status=VivaParticipantStatus.IN_PROGRESS,
                started_at=now()
            )

            # Generate questions using AI engine (honors ai_provider from session)
            engine = AIEngine(session)
            questions_data = engine.generate_questions()

            for idx, q_data in enumerate(questions_data):
                q = VivaGeneratedQuestion.objects.create(
                    session=session,
                    difficulty=q_data['difficulty'],
                    title=q_data['title'],
                    description=q_data['description'],
                    expected_approach=q_data.get('expected_approach', ''),
                    expected_complexity=q_data.get('expected_complexity', ''),
                    topics_covered=q_data.get('topics_covered', []),
                    order=idx + 1,
                )
                VivaQuestionInstance.objects.create(
                    participant=participant,
                    question=q,
                    order=idx + 1,
                )

        return self.success({
            'participant_id': participant.id,
            'total_questions': session.total_questions,
            'questions': VivaQuestionInstanceSerializer(
                participant.question_instances.select_related('question').all(),
                many=True
            ).data
        })


class VivaQuestionAPI(APIView):
    @login_required
    def get(self, request):
        """Get current active question for a participant."""
        participant_id = request.GET.get('participant_id')
        if not participant_id:
            return self.error('participant_id is required')

        participant = get_object_or_404(
            VivaParticipant, id=participant_id, student=request.user
        )

        # Find the first incomplete question
        current = participant.question_instances.filter(
            is_completed=False
        ).select_related('question').order_by('order').first()

        if not current:
            return self.success({'status': 'completed', 'message': 'All questions completed'})

        return self.success({
            'question_instance': VivaQuestionInstanceSerializer(current).data,
            'phase': current.current_phase,
            'message': self._get_phase_message(current),
        })

    def _get_phase_message(self, instance):
        messages = {
            QuestionPhase.APPROACH: "Describe your solution approach.",
            QuestionPhase.COMPLEXITY: "Analyze the time and space complexity.",
            QuestionPhase.CODE: "Now write the code to implement your solution.",
        }
        return messages.get(instance.current_phase, '')


class VivaAnswerAPI(APIView):
    @login_required
    @validate_serializer(VivaAnswerSubmitSerializer)
    def post(self, request):
        data = request.data
        instance = get_object_or_404(
            VivaQuestionInstance, id=data['question_instance_id'],
            participant__student=request.user,
            is_completed=False
        )

        phase = data['phase']
        if phase != instance.current_phase:
            return self.error(
                f'Invalid phase. Expected {instance.current_phase}, got {phase}'
            )

        answer, created = VivaAnswer.objects.update_or_create(
            question_instance=instance,
            phase=phase,
            defaults={
                'answer_text': data.get('answer_text', ''),
                'code_snippet': data.get('code_snippet', ''),
                'time_taken': data.get('time_taken', 0),
                'status': AnswerStatus.ANSWERED,
            }
        )

        # Evaluate the answer using AI engine (honors ai_provider from session)
        session = instance.participant.session
        engine = AIEngine(session)
        evaluation = engine.evaluate_answer(instance, phase, answer)

        answer.score = evaluation['score']
        answer.ai_feedback = evaluation['feedback']
        answer.ai_evaluation = evaluation['details']
        answer.save()

        phase_order = [QuestionPhase.APPROACH, QuestionPhase.COMPLEXITY, QuestionPhase.CODE]
        current_idx = phase_order.index(phase)

        if current_idx < len(phase_order) - 1:
            instance.current_phase = phase_order[current_idx + 1]
            instance.save()
            next_message = {
                QuestionPhase.COMPLEXITY: "Great! Now analyze the time and space complexity.",
                QuestionPhase.CODE: "Excellent! Now write the implementation code.",
            }.get(instance.current_phase, '')
            return self.success({
                'completed': False,
                'next_phase': instance.current_phase,
                'message': next_message,
                'score': answer.score,
                'feedback': answer.ai_feedback,
                'evaluation': answer.ai_evaluation,
            })
        else:
            # All phases done for this question
            instance.is_completed = True
            instance.completed_at = now()
            # Aggregate scores from all phases
            phase_scores = instance.answers.all().values_list('score', flat=True)
            instance.total_score = sum(phase_scores) / len(phase_scores) if phase_scores else 0
            instance.save()

            # Check if all questions are done
            all_done = not instance.participant.question_instances.filter(
                is_completed=False
            ).exists()

            if all_done:
                self._finalize_participant(instance.participant)

            return self.success({
                'completed': True,
                'question_score': instance.total_score,
                'all_questions_done': all_done,
                'score': answer.score,
                'feedback': answer.ai_feedback,
                'evaluation': answer.ai_evaluation,
            })

    def _finalize_participant(self, participant):
        instances = participant.question_instances.all()
        total = instances.aggregate(models.Avg('total_score'))['total_score__avg'] or 0
        max_score = 100
        participant.total_score = round(total * max_score / 100, 2) if total > 0 else 0
        participant.percentage = round(total, 2) if total > 0 else 0
        participant.passed = participant.percentage >= participant.session.passing_percentage
        participant.finished_at = now()
        participant.status = VivaParticipantStatus.COMPLETED
        participant.save()


class VivaResultAPI(APIView):
    @login_required
    def get(self, request):
        participant_id = request.GET.get('participant_id')
        session_id = request.GET.get('session_id')

        if participant_id:
            participant = get_object_or_404(
                VivaParticipant.objects.select_related('session__subject', 'student'),
                id=participant_id
            )
        elif session_id:
            participants = VivaParticipant.objects.filter(
                session_id=session_id, student=request.user
            ).select_related('session__subject', 'student').order_by('-attempt_no')
            if not participants.exists():
                return self.error('No participation found')
            participant = participants.first()
        else:
            return self.error('participant_id or session_id is required')

        instances = participant.question_instances.select_related(
            'question'
        ).prefetch_related('answers').all()

        questions_data = []
        for inst in instances:
            answers_data = VivaAnswerSerializer(inst.answers.all(), many=True).data
            questions_data.append({
                'question': VivaGeneratedQuestionSerializer(inst.question).data,
                'order': inst.order,
                'total_score': inst.total_score,
                'answers': answers_data,
            })

        return self.success({
            'participant': VivaParticipantSerializer(participant).data,
            'session': VivaSessionSerializer(participant.session).data,
            'questions': questions_data,
            'summary': {
                'total_score': participant.total_score,
                'percentage': participant.percentage,
                'passed': participant.passed,
                'total_questions': instances.count(),
                'completed_questions': instances.filter(is_completed=True).count(),
            }
        })


class VivaDashboardAPI(APIView):
    @login_required
    def get(self, request):
        sessions = VivaSession.objects.all()
        if request.user.is_admin_role() and not request.user.is_super_admin():
            sessions = sessions.filter(mentor=request.user)

        total = sessions.count()
        active = sessions.filter(status=VivaStatus.ACTIVE).count()
        participants = VivaParticipant.objects.filter(session__in=sessions)
        stats = participants.aggregate(
            avg_score=Avg('percentage'),
            total_count=Count('id'),
            pass_count=Count('id', filter=Q(passed=True)),
            flagged_count=Count('id', filter=Q(flagged=True)),
        )

        return self.success({
            'total_sessions': total,
            'active_sessions': active,
            'total_participants': stats['total_count'] or 0,
            'average_score': round(stats['avg_score'] or 0, 2),
            'pass_rate': round(
                (stats['pass_count'] / stats['total_count'] * 100) if stats['total_count'] else 0,
                2
            ),
            'flagged_count': stats['flagged_count'] or 0,
            'completion_rate': round(
                (VivaParticipant.objects.filter(
                    session__in=sessions, status=VivaParticipantStatus.COMPLETED
                ).count() / stats['total_count'] * 100) if stats['total_count'] else 0,
                2
            ),
        })


class VivaLeaderboardAPI(APIView):
    @login_required
    def get(self, request):
        session_id = request.GET.get('session_id')
        if not session_id:
            return self.error('session_id is required')

        participants = VivaParticipant.objects.filter(
            session_id=session_id, status=VivaParticipantStatus.COMPLETED
        ).select_related('student').order_by('-percentage')

        data = []
        for idx, p in enumerate(participants, 1):
            from django.utils.timezone import localtime
            data.append({
                'rank': idx,
                'student_name': p.student.username,
                'percentage': p.percentage,
                'passed': p.passed,
                'total_score': p.total_score,
                'finished_at': localtime(p.finished_at).isoformat() if p.finished_at else None,
                'flagged': p.flagged,
            })

        return self.success(data)


class VivaVoiceSampleAPI(APIView):
    request_parsers = ()

    @login_required
    def get(self, request):
        profile_id = request.GET.get('profile_id')
        if profile_id:
            samples = VivaVoiceSample.objects.filter(profile_id=profile_id)
            return self.success(VivaVoiceSampleSerializer(samples, many=True).data)
        return self.error('profile_id is required')

    @login_required
    def post(self, request):
        profile_id = request.POST.get('profile_id')
        audio = request.FILES.get('audio_file') or request.FILES.get('file')
        is_primary = request.POST.get('is_primary', 'false').lower() == 'true'

        if not profile_id or not audio:
            return self.error('profile_id and audio_file are required')

        profile = get_object_or_404(VivaVoiceProfile, id=profile_id)

        if is_primary:
            VivaVoiceSample.objects.filter(profile=profile, is_primary=True).update(is_primary=False)

        sample = VivaVoiceSample.objects.create(
            profile=profile,
            audio_file=audio,
            is_primary=is_primary,
        )
        return self.success(VivaVoiceSampleSerializer(sample).data)


class VivaBuildIndexAPI(APIView):
    @login_required
    def post(self, request):
        from django.db.models import Q
        from .models import VivaDocument
        subject_id = request.data.get('subject_id')
        session_id = request.data.get('session_id')

        if session_id:
            session = get_object_or_404(VivaSession, id=session_id)
            orchestrator = VivaOrchestrator(session)
            success = orchestrator.build_document_index()
        elif subject_id:
            docs = VivaDocument.objects.filter(
                Q(subject_id=subject_id) & Q(content_text__isnull=False)
            ).exclude(content_text='')
            if not docs.exists():
                return self.error('No documents to index or documents not processed')
            from .ml.rag_agent import RAGAgent
            rag = RAGAgent()
            success = rag.build_index(docs)
        else:
            return self.error('subject_id or session_id is required')

        if success:
            return self.success({'status': 'indexed', 'message': 'Document index built successfully'})
        return self.error('No documents to index or documents not processed')


@method_decorator(csrf_exempt, name='dispatch')
class CameraFeedAPI(APIView):
    """Receive frames from phone cam and serve latest frame to laptop."""

    def post(self, request):
        session_id = request.data.get('session_id')
        frame = request.data.get('frame')
        if not session_id or not frame:
            return self.error('session_id and frame are required')
        cache.set(f'cam_frame_{session_id}', frame, timeout=30)
        return self.success({'status': 'ok'})

    def get(self, request):
        session_id = request.GET.get('session_id')
        if not session_id:
            return self.error('session_id is required')
        frame = cache.get(f'cam_frame_{session_id}')
        if not frame:
            return self.error('No frame available')
        return self.success({'frame': frame})


def phone_cam_page(request, session_id):
    """Minimal HTML page for phone camera streaming."""
    html = '''<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Camera 2</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#000;color:#fff;font-family:sans-serif;text-align:center;padding:20px;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center}
video{width:100%;max-width:400px;border-radius:12px;background:#111;display:none}
video.active{display:block}
h2{color:#22c55e;margin-bottom:4px;font-size:20px}
#status{color:#94a3b8;font-size:14px;margin:12px 0}
#errorBox{color:#ef4444;font-size:13px;margin:8px 0;display:none;background:#1a1a1a;padding:12px;border-radius:8px;word-break:break-word;max-width:360px}
#counter{color:#64748b;font-size:12px;margin-top:4px;display:none}
.btn{background:#22c55e;color:#000;border:none;border-radius:12px;padding:14px 28px;font-size:15px;font-weight:700;cursor:pointer;margin-top:16px;touch-action:manipulation}
.btn:active{transform:scale(0.96)}
.btn-outline{background:transparent;color:#22c55e;border:2px solid #22c55e;margin-left:8px}
.btn-small{padding:10px 20px;font-size:13px;margin-top:8px}
.icon{font-size:56px;margin-bottom:8px}
.hidden{display:none}
.capture-btn{display:inline-flex;align-items:center;gap:8px}
</style></head><body>
<div id="landing">
<div class="icon">&#x1F4F7;</div>
<h2>Phone Camera</h2>
<p id="status">Starting camera...</p>
<p id="errorBox"></p>
<div id="btnGroup">
<button class="btn capture-btn" id="startBtn">&#x1F4F7; Start Camera</button>
</div>
<div id="manualGroup" class="hidden">
<p style="color:#94a3b8;font-size:13px;margin-top:16px">Or take a photo instead:</p>
<input type="file" accept="image/*" capture="environment" id="fileInput" style="display:none">
<button class="btn btn-small" id="captureBtn">&#x1F4F8; Take Photo</button>
</div>
</div>
<div id="streaming" class="hidden">
<video id="video" autoplay playsinline muted></video>
<p id="counter">Frames sent: <span id="frameCount">0</span></p>
</div>
<canvas id="canvas" style="display:none"></canvas>
<script>
(function(){
var video=document.getElementById('video');
var canvas=document.getElementById('canvas');
var ctx=canvas.getContext('2d');
var statusEl=document.getElementById('status');
var errorEl=document.getElementById('errorBox');
var frameCountEl=document.getElementById('frameCount');
var counterEl=document.getElementById('counter');
var landingEl=document.getElementById('landing');
var streamingEl=document.getElementById('streaming');
var btn=document.getElementById('startBtn');
var fileInput=document.getElementById('fileInput');
var captureBtn=document.getElementById('captureBtn');
var manualGroup=document.getElementById('manualGroup');
var API='/api/viva/camera/';
var SID='__SESSION_ID__';
var frameCount=0;
var captureInterval=null;

function showError(msg){
errorEl.style.display='block';
errorEl.textContent=msg;
manualGroup.classList.remove('hidden');
}
function hideError(){errorEl.style.display='none'}

function sendFrame(frame){
if(!frame||frame.length<50)return;
fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session_id:SID,frame:frame})})
.then(function(r){if(r.ok){frameCount++;frameCountEl.textContent=frameCount}})
.catch(function(){});
}

function startLiveCapture(){
landingEl.style.display='none';
streamingEl.classList.remove('hidden');
counterEl.style.display='block';
captureInterval=setInterval(function(){
if(!video.videoWidth||!video.videoHeight)return;
canvas.width=video.videoWidth;
canvas.height=video.videoHeight;
try{
ctx.drawImage(video,0,0);
sendFrame(canvas.toDataURL('image/jpeg',0.4).split(',')[1]);
}catch(e){}
},1200);
}

btn.addEventListener('click',function(){
hideError();
btn.textContent='Starting...';
btn.disabled=true;
var gum=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;
if(gum){
gum.call(navigator.mediaDevices,{video:{facingMode:'environment'},audio:false})
.then(function(s){
video.srcObject=s;
statusEl.textContent='Camera active';
if(video.readyState>=2)startLiveCapture();
else video.addEventListener('loadeddata',startLiveCapture);
})
.catch(function(e){
btn.textContent='&#x1F4F7; Start Camera';
btn.disabled=false;
showError('Could not access camera directly. Use "Take Photo" instead.');
manualGroup.classList.remove('hidden');
});
}else{
btn.textContent='&#x1F4F7; Start Camera';
btn.disabled=false;
showError('Camera API not available in your browser. Use "Take Photo" instead.');
manualGroup.classList.remove('hidden');
}
});

captureBtn.addEventListener('click',function(){fileInput.click()});

fileInput.addEventListener('change',function(e){
if(!e.target.files||!e.target.files[0])return;
var reader=new FileReader();
reader.onload=function(ev){
var b64=ev.target.result.split(',')[1];
if(b64)sendFrame(b64);
};
reader.readAsDataURL(e.target.files[0]);
statusEl.textContent='Photo sent! Take another to keep streaming.';
e.target.value='';
manualGroup.classList.remove('hidden');
});
})();
</script></body></html>'''.replace('__SESSION_ID__', session_id)
    return HttpResponse(html)
