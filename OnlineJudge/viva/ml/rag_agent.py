"""LlamaIndex-based RAG agent for document indexing and retrieval.
Processes uploaded PDFs/DOCX/TXT into a vector index for context-aware Q&A."""

import logging
import os
import tempfile
from pathlib import Path
from django.conf import settings

logger = logging.getLogger('viva.ml.rag')


class RAGAgent:
    def __init__(self, persist_dir=None, embedding_model=None):
        self.persist_dir = persist_dir or getattr(
            settings, 'VIVA_INDEX_DIR', '/data/viva/index'
        )
        self.embedding_model = embedding_model or 'BAAI/bge-small-en-v1.5'
        self._index = None

    def _check_deps(self):
        try:
            import llama_index
        except ImportError:
            raise ImportError(
                'llama-index not installed.\n'
                'Install: pip install llama-index llama-index-embeddings-huggingface'
            )

    def _get_embed_model(self):
        from llama_index.embeddings.huggingface import HuggingFaceEmbedding
        return HuggingFaceEmbedding(model_name=self.embedding_model)

    def build_index(self, documents):
        """Build a vector index from a list of document texts.
        
        Args:
            documents: List of VivaDocument model instances
        """
        self._check_deps()
        from llama_index.core import Document as LIDocument, VectorStoreIndex

        li_docs = []
        for doc in documents:
            text = doc.content_text or ''
            if not text and doc.file:
                text = self._extract_from_file(doc.file.path)
            if text:
                li_docs.append(LIDocument(
                    text=text,
                    metadata={
                        'doc_id': doc.id,
                        'title': doc.title,
                        'file_type': doc.file_type,
                    }
                ))

        if not li_docs:
            logger.warning('No document content to index')
            return False

        logger.info(f'Building index with {len(li_docs)} documents')
        self._index = VectorStoreIndex.from_documents(
            li_docs,
            embed_model=self._get_embed_model(),
            show_progress=True,
        )

        os.makedirs(self.persist_dir, exist_ok=True)
        self._index.storage_context.persist(persist_dir=self.persist_dir)
        logger.info(f'Index persisted to {self.persist_dir}')
        return True

    def load_index(self):
        """Load a previously persisted index."""
        self._check_deps()
        from llama_index.core import StorageContext, load_index_from_storage

        if not os.path.exists(self.persist_dir):
            logger.warning(f'No persisted index found at {self.persist_dir}')
            return False

        storage_context = StorageContext.from_defaults(persist_dir=self.persist_dir)
        self._index = load_index_from_storage(storage_context)
        logger.info(f'Loaded index from {self.persist_dir}')
        return True

    def query(self, question, similarity_top_k=3):
        """Query the index for relevant context."""
        if self._index is None:
            if not self.load_index():
                return ''

        from llama_index.core import Settings
        Settings.embed_model = self._get_embed_model()

        query_engine = self._index.as_query_engine(
            similarity_top_k=similarity_top_k,
        )
        response = query_engine.query(question)
        return str(response)

    def retrieve_context(self, question, similarity_top_k=3):
        """Retrieve raw context chunks without LLM synthesis."""
        if self._index is None:
            if not self.load_index():
                return []

        from llama_index.core import Settings
        Settings.embed_model = self._get_embed_model()

        retriever = self._index.as_retriever(
            similarity_top_k=similarity_top_k,
        )
        nodes = retriever.retrieve(question)
        return [node.text for node in nodes]

    def _extract_from_file(self, file_path):
        ext = Path(file_path).suffix.lower()
        try:
            if ext == '.txt' or ext == '.md':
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
        except Exception as e:
            logger.error(f'Failed to extract {file_path}: {e}')
        return ''
