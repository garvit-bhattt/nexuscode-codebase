"""Answer Evaluation Agent.
Evaluates student responses across approach / complexity / code phases
using the local LLM directly — no external APIs."""

import json
import logging
from .llm_backend import LLMBackend
from ..constants import QuestionPhase

logger = logging.getLogger('viva.ml.eval')

EVALUATION_SYSTEM_PROMPT = """You are an expert technical evaluator for a viva (oral exam) in computer science.
Evaluate student responses fairly, thoroughly, and consistently.

Scoring Guide (each out of 100):
- APPROACH: Is the approach correct? Are alternatives considered? Edge cases handled? (25% weight)
- CODE QUALITY: Is the code correct, efficient, readable, well-structured? (25% weight)
- COMPLEXITY: Accurate Big-O? Trade-offs explained? Optimization suggestions? (20% weight)
- COMMUNICATION: Clear, structured, confident explanation? (15% weight)
- PROBLEM SOLVING: Edge cases handled? Optimization thinking? Alternative approaches? (15% weight)

HARD difficulty = higher standards for depth and accuracy.
EASY difficulty = focus on basic correctness.

Return ONLY valid JSON:
{
    "score": <0-100>,
    "feedback": "<2-3 sentence constructive feedback for the student>",
    "details": {
        "strengths": ["strength1", "strength2"],
        "weaknesses": ["weakness1", "weakness2"],
        "suggestions": ["suggestion1", "suggestion2"],
        "metric_scores": {
            "approach": <0-100>,
            "code_quality": <0-100>,
            "complexity": <0-100>,
            "communication": <0-100>,
            "problem_solving": <0-100>
        }
    }
}"""


class EvaluationAgent:
    def __init__(self, session, llm_backend=None):
        self.session = session
        self.llm = llm_backend or LLMBackend(
            temperature=min(session.temperature, 0.3),
            max_tokens=session.max_tokens,
        )

    def evaluate(self, question_instance, phase, answer):
        prompt = self._build_prompt(question_instance, phase, answer)
        try:
            response = self.llm.generate(prompt, EVALUATION_SYSTEM_PROMPT)
            result = self._parse_evaluation(response)
            return result
        except Exception as e:
            logger.error(f'Evaluation failed: {e}')
            return self._fallback_evaluation(answer.answer_text)

    def _build_prompt(self, instance, phase, answer):
        q = instance.question
        expected = {
            QuestionPhase.APPROACH: q.expected_approach,
            QuestionPhase.COMPLEXITY: q.expected_complexity,
            QuestionPhase.CODE: 'Reference solution from problem context',
        }.get(phase, '')

        return f"""
Question: {q.title}
Description: {q.description}
Difficulty: {q.difficulty}

Phase: {phase}
Expected Answer: {expected}

Student's Response:
{answer.answer_text}

Code (if any):
{answer.code_snippet or 'N/A'}

Evaluate this response considering difficulty level ({q.difficulty}).
"""

    def _parse_evaluation(self, response):
        try:
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            if json_start >= 0 and json_end > json_start:
                data = json.loads(response[json_start:json_end])
                return {
                    'score': min(max(int(data.get('score', 0)), 0), 100),
                    'feedback': data.get('feedback', ''),
                    'details': data.get('details', {
                        'strengths': [],
                        'weaknesses': [],
                        'suggestions': [],
                        'metric_scores': {
                            'approach': 50, 'code_quality': 50,
                            'complexity': 50, 'communication': 50,
                            'problem_solving': 50,
                        }
                    }),
                }
        except (json.JSONDecodeError, ValueError) as e:
            logger.warning(f'Evaluation parse error: {e}')
        return self._fallback_evaluation(response)

    def _fallback_evaluation(self, student_answer):
        score = 50 if student_answer and len(student_answer) > 20 else 30
        return {
            'score': score,
            'feedback': 'Evaluation completed based on response length and completeness.',
            'details': {
                'strengths': ['Response provided'] if score > 30 else [],
                'weaknesses': ['Could not perform detailed semantic evaluation'],
                'suggestions': ['Provide more detailed and structured answers'],
                'metric_scores': {
                    'approach': score, 'code_quality': score,
                    'complexity': score, 'communication': score,
                    'problem_solving': score,
                }
            }
        }
