"""Document Scraper Agent.
Extracts text from uploaded PDFs/DOCX/TXT, chunks content, and creates
VivaDocument records linked to a subject/session."""

import logging
import os
from pathlib import Path

logger = logging.getLogger('viva.ml.scraper')


class DocumentScraperAgent:
    def __init__(self, chunk_size=2000, chunk_overlap=200):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def extract_text(self, file_path):
        """Extract text from a file (PDF/DOCX/TXT/MD)."""
        ext = Path(file_path).suffix.lower()
        try:
            if ext in ('.txt', '.md'):
                with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
                    return f.read()
            elif ext == '.pdf':
                from PyPDF2 import PdfReader
                reader = PdfReader(file_path)
                return '\n'.join(page.extract_text() or '' for page in reader.pages)
            elif ext == '.docx':
                from docx import Document
                doc = Document(file_path)
                return '\n'.join(p.text for p in doc.paragraphs)
            else:
                logger.error(f'Unsupported file type: {ext}')
                return ''
        except Exception as e:
            logger.error(f'Failed to extract {file_path}: {e}')
            return ''

    def chunk_text(self, text):
        """Split long text into overlapping chunks."""
        if len(text) <= self.chunk_size:
            return [text]
        chunks = []
        start = 0
        while start < len(text):
            end = start + self.chunk_size
            if end < len(text):
                last_space = text.rfind(' ', start, end)
                if last_space > start:
                    end = last_space
            chunks.append(text[start:end].strip())
            start = end - self.chunk_overlap
        return chunks

    def create_document(self, subject, title, file_path=None, raw_text=None, session=None):
        """Extract content and create a VivaDocument record."""
        from ..models import VivaDocument

        content_text = raw_text or ''
        if file_path and not content_text:
            content_text = self.extract_text(file_path)

        if not content_text:
            logger.error('No content extracted')
            return None

        kwargs = {
            'subject': subject,
            'title': title,
            'content_text': content_text,
            'file_type': Path(file_path).suffix[1:] if file_path else 'text',
            'file_size': os.path.getsize(file_path) if file_path and os.path.exists(file_path) else len(content_text),
            'is_processed': True,
        }
        if session:
            kwargs['session'] = session

        doc = VivaDocument.objects.create(**kwargs)
        logger.info(f'Created document {doc.id}: {title} ({len(content_text)} chars)')
        return doc
