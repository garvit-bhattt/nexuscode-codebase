import logging
from django.conf import settings

logger = logging.getLogger('viva')


def process_document_task(document_id):
    """Process a viva document: extract text, chunk it, extract topics.
    Designed to work with Dramatiq or Celery.
    
    Usage with Dramatiq (uncomment when dramatiq is configured):
    
    @dramatiq.actor
    def process_document_task(document_id):
        ...
    """
    from .models import VivaDocument
    from .document_processor import DocumentProcessor

    try:
        doc = VivaDocument.objects.get(id=document_id)
    except VivaDocument.DoesNotExist:
        logger.error(f'Document {document_id} not found')
        return

    processor = DocumentProcessor()
    try:
        result = processor.process_document(doc.file.path)
        doc.content_text = result['full_text']
        doc.chunk_count = result['chunk_count']
        doc.is_processed = True
        doc.save()
        logger.info(f'Document {doc.id} ({doc.title}) processed: {doc.chunk_count} chunks')
    except Exception as e:
        logger.error(f'Failed to process document {doc.id}: {e}')
        doc.is_processed = False
        doc.save()


def validate_difficulty_distribution(session_id):
    """Validate that session difficulty config is valid for async checks."""
    from .models import VivaSession
    try:
        session = VivaSession.objects.get(id=session_id)
        total = session.easy_questions + session.medium_questions + session.hard_questions
        if total != session.total_questions:
            logger.warning(
                f'Session {session_id}: difficulty distribution '
                f'({session.easy_questions}E + {session.medium_questions}M + '
                f'{session.hard_questions}H = {total}) != {session.total_questions}'
            )
    except VivaSession.DoesNotExist:
        logger.error(f'Session {session_id} not found for validation')
