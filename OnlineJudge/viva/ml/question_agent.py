"""Question Generation Agent.
Uses LlamaIndex RAG context + direct LLM prompting to generate
viva questions at specified difficulty levels."""

import json
import logging
from .llm_backend import LLMBackend
from .rag_agent import RAGAgent

logger = logging.getLogger('viva.ml.question')


QUESTION_SYSTEM_PROMPT = """You are an expert technical interviewer creating questions for a viva (oral exam) in computer science.

Rules:
1. Generate questions that test DEEP understanding, not memorization
2. Each question must have a clear expected approach, complexity analysis, and reference solution
3. Difficulty levels:
   - EASY: Basic concept understanding, straightforward application
   - MEDIUM: Multi-step reasoning, trade-off analysis
   - HARD: Complex problem-solving, optimization, edge cases
4. Questions MUST be based on the provided reference material context
5. Description must be ONE flowing text: specific scenario or comparison, then naturally
   leading into an approach/algorithm/data structure question. NO standalone instruction
   headers like "Explain your approach" as separate paragraphs.
6. Return ONLY valid JSON, no other text

Output format:
{
    "questions": [
        {
            "title": "short_title",
            "description": "scenario naturally leading into an approach question as one paragraph",
            "difficulty": "easy|medium|hard",
            "expected_approach": "what approach the student should describe",
            "expected_complexity": "time and space complexity analysis",
            "topics_covered": ["topic1", "topic2"]
        }
    ]
}"""


class QuestionAgent:
    def __init__(self, session, llm_backend=None, rag_agent=None):
        self.session = session
        self.llm = llm_backend or LLMBackend(
            temperature=session.temperature,
            max_tokens=session.max_tokens,
        )
        self.rag = rag_agent or RAGAgent()
        self.difficulty_map = {
            'easy': session.easy_questions,
            'medium': session.medium_questions,
            'hard': session.hard_questions,
        }

    def generate_questions(self):
        context = self._get_context()
        prompt = self._build_prompt(context)

        try:
            response = self.llm.generate(prompt, QUESTION_SYSTEM_PROMPT)
            questions = self._parse_response(response)
            if questions:
                return questions
        except Exception as e:
            logger.error(f'Question generation failed: {e}')

        return self._generate_fallback_questions(context)

    def _get_context(self):
        """Gather relevant context from all session documents via RAG."""
        from ..models import VivaDocument
        docs = VivaDocument.objects.filter(
            subject=self.session.subject, is_processed=True
        )
        if not docs.exists():
            return 'No reference documents uploaded for this subject.'

        # Try RAG first, fall back to raw document text
        contexts = []
        try:
            for diff in ['easy', 'medium', 'hard']:
                query = (
                    f"Generate a {diff} difficulty technical question about "
                    f"{self.session.subject.title}"
                )
                retrieved = self.rag.retrieve_context(query, similarity_top_k=2)
                contexts.extend(retrieved)
        except Exception as e:
            logger.warning(f'RAG query failed, using raw text: {e}')

        if contexts:
            return '\n\n---\n\n'.join(contexts[:5])

        # Fallback: use raw document text
        texts = []
        for doc in docs:
            if doc.content_text:
                texts.append(doc.content_text[:1500])
        return '\n\n---\\n\n'.join(texts[:3]) if texts else 'No content available.'

    def _build_prompt(self, context):
        diff_summary = (
            f"Easy: {self.session.easy_questions}, "
            f"Medium: {self.session.medium_questions}, "
            f"Hard: {self.session.hard_questions}"
        )
        return f"""
Based on the following reference material, generate exactly {self.session.total_questions} questions.

Reference Material:
{context}

Requirements:
- Difficulty distribution: {diff_summary}
- Each question follows: title, description, expected_approach, expected_complexity, topics_covered
- Descriptions must be pure problem scenarios, not instruction lists
- Return ONLY valid JSON
"""

    def _parse_response(self, response):
        try:
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            if json_start >= 0 and json_end > json_start:
                data = json.loads(response[json_start:json_end])
                return data.get('questions', [])
        except (json.JSONDecodeError, ValueError) as e:
            logger.warning(f'Failed to parse questions JSON: {e}')
        return []

    def _generate_fallback_questions(self, context):
        """Template-based fallback when LLM generation fails."""
        questions = []
        from .rag_agent import RAGAgent
        rag = RAGAgent()
        topics = set()

        # Extract potential topics from context
        for line in context.split('\n'):
            line = line.strip()
            if line.startswith('#') or line.isupper() and 3 < len(line) < 80:
                topics.add(line.lstrip('#').strip())

        topics = list(topics) or ['Data Structures', 'Algorithms', 'Problem Solving']

        difficulty_order = (
            ['easy'] * self.session.easy_questions +
            ['medium'] * self.session.medium_questions +
            ['hard'] * self.session.hard_questions
        )

        templates = {
            'easy': {
                'title': 'Explain {topic}',
                'description': 'Explain the concept of {topic} in detail. What are its key characteristics and primary use cases?',
                'approach': 'Define {topic}, list key properties, explain when and why it is used with examples.',
                'complexity': 'Discuss time and space complexity of basic operations with {topic}.',
            },
            'medium': {
                'title': 'Apply {topic} to solve a problem',
                'description': 'Given a scenario, how would you apply {topic} to solve it efficiently? Justify your choice.',
                'approach': 'Analyze requirements, select appropriate variant, justify with trade-offs.',
                'complexity': 'Analyze time/space complexity. Compare with alternative approaches.',
            },
            'hard': {
                'title': 'Optimize using {topic}',
                'description': 'Design an optimized solution using {topic} for large-scale inputs. Handle edge cases.',
                'approach': 'Design advanced solution with optimizations. Consider memory, scalability, edge cases.',
                'complexity': 'Detailed complexity analysis: best/average/worst cases. Discuss optimization trade-offs.',
            },
        }

        for idx, diff in enumerate(difficulty_order):
            topic = topics[idx % len(topics)]
            t = templates.get(diff, templates['easy'])
            questions.append({
                'title': t['title'].format(topic=topic),
                'description': t['description'].format(topic=topic),
                'difficulty': diff,
                'expected_approach': t['approach'].format(topic=topic),
                'expected_complexity': t['complexity'].format(topic=topic),
                'topics_covered': [topic],
            })

        return questions
