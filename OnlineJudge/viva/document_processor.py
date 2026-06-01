import os
import logging
import tempfile
from pathlib import Path

logger = logging.getLogger('viva')


class DocumentProcessor:
    SUPPORTED_TYPES = {
        '.txt': 'text',
        '.md': 'markdown',
        '.pdf': 'pdf',
        '.docx': 'docx',
        '.pptx': 'pptx',
    }

    def __init__(self, chunk_size=1000, chunk_overlap=200):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def extract_text(self, file_path):
        ext = Path(file_path).suffix.lower()
        if ext == '.txt' or ext == '.md':
            return self._extract_text(file_path)
        elif ext == '.pdf':
            return self._extract_pdf(file_path)
        elif ext == '.docx':
            return self._extract_docx(file_path)
        elif ext == '.pptx':
            return self._extract_pptx(file_path)
        else:
            raise ValueError(f'Unsupported file type: {ext}')

    def _extract_text(self, file_path):
        with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
            return f.read()

    def _extract_pdf(self, file_path):
        try:
            from PyPDF2 import PdfReader
            reader = PdfReader(file_path)
            text = '\n'.join(page.extract_text() or '' for page in reader.pages)
            return text
        except ImportError:
            logger.error('PyPDF2 not installed. Install with: pip install PyPDF2')
            raise

    def _extract_docx(self, file_path):
        try:
            from docx import Document
            doc = Document(file_path)
            text = '\n'.join(p.text for p in doc.paragraphs)
            return text
        except ImportError:
            logger.error('python-docx not installed. Install with: pip install python-docx')
            raise

    def _extract_pptx(self, file_path):
        try:
            from pptx import Presentation
            prs = Presentation(file_path)
            text = '\n'.join(
                shape.text for slide in prs.slides
                for shape in slide.shapes
                if hasattr(shape, 'text')
            )
            return text
        except ImportError:
            logger.error('python-pptx not installed. Install with: pip install python-pptx')
            raise

    def chunk_text(self, text):
        words = text.split()
        chunks = []
        start = 0

        while start < len(words):
            end = min(start + self.chunk_size, len(words))
            chunk = ' '.join(words[start:end])
            chunks.append(chunk)
            start += self.chunk_size - self.chunk_overlap

        return chunks

    def process_document(self, file_path):
        text = self.extract_text(file_path)
        chunks = self.chunk_text(text)
        return {
            'full_text': text,
            'chunks': chunks,
            'chunk_count': len(chunks),
            'total_chars': len(text),
        }

    def extract_topics(self, text):
        """Extract potential topic keywords from text."""
        import re
        # Find capitalized phrases, headings, and common patterns
        topics = set()

        # Headings (lines that are all caps or markdown headings)
        for line in text.split('\n'):
            line = line.strip()
            if line.startswith('#'):
                topics.add(line.lstrip('#').strip())
            elif line.isupper() and len(line) > 3 and len(line) < 100:
                topics.add(line)

        # Key terms (words in bold or specific patterns)
        bold_terms = re.findall(r'\*\*(.+?)\*\*', text)
        topics.update(bold_terms)

        return list(topics)
