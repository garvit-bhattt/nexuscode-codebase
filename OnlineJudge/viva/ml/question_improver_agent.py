"""Question Improver Agent.
Post-processes raw questions from QuestionAgent to merge generic
approach instructions with specific DSA problem scenarios into one
natural-flowing description."""

import json
import logging
from .llm_backend import LLMBackend

logger = logging.getLogger('viva.ml.improver')

IMPROVER_SYSTEM_PROMPT = """You are a question design expert for technical viva exams.
Your job is to take raw questions and merge their approach-instruction
with their scenario into ONE fluid description.

Rules:
1. The description must be ONE flowing text: scenario first, then naturally
   leading into the approach/algorithm/data structure question.
2. NO standalone instruction lines like "Explain your approach to solve this problem."
   or "What algorithm/data structure would you use and why?" as separate sentences.
   These must be seamlessly merged into the scenario text.
3. Example of GOOD output:
   "Optimizing Route for Emergency Services — A city's emergency services need to
   optimize their response route through 10,000 intersections with positive edge weights.
   Which shortest-path algorithm and priority queue implementation would you choose, and why?"
4. Example of BAD output (do NOT do this):
   "Explain your approach to solve this problem. What algorithm/data structure would you use and why?
   A city's emergency services need to optimize..."
5. Keep the original difficulty level and topics_covered.
6. Return ONLY valid JSON, no other text.

Output format:
{
    "improved_questions": [
        {
            "title": "short_title",
            "description": "scenario with approach question naturally merged in",
            "difficulty": "easy|medium|hard",
            "expected_approach": "the approach the student should describe",
            "expected_complexity": "time and space complexity analysis",
            "topics_covered": ["topic1", "topic2"]
        }
    ]
}"""

COMBINE_PROMPT = """Given these raw questions, improve each one following the rules above.
Each raw question has:
- "title": the topic
- "description": the problem text (may start with generic approach instruction)
- "difficulty", "expected_approach", "expected_complexity", "topics_covered"

For each question:
1. If description starts with a generic approach instruction (like "Explain your approach..."
   or "What algorithm/data structure would you use..."), merge that instruction into the
   scenario as a natural ending question.
2. If description is already a pure scenario, add a natural closing question that asks
   about approach/algorithm/data structure choice.

Raw questions to improve:
{questions_json}
"""


class QuestionImproverAgent:
    def __init__(self, session, llm_backend=None):
        self.session = session
        self.llm = llm_backend or LLMBackend(
            temperature=session.temperature,
            max_tokens=session.max_tokens,
        )

    def improve_questions(self, questions):
        if not questions:
            return questions
        try:
            prompt = COMBINE_PROMPT.format(
                questions_json=json.dumps(questions, indent=2)
            )
            response = self.llm.generate(prompt, IMPROVER_SYSTEM_PROMPT)
            improved = self._parse_response(response)
            if improved and len(improved) == len(questions):
                logger.info(f'Improved {len(improved)} questions via LLM')
                return self._strip_boilerplate(improved)
        except Exception as e:
            logger.warning(f'LLM improvement failed: {e}')

        return self._rule_based_improve(questions)

    def _parse_response(self, response):
        try:
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            if json_start >= 0 and json_end > json_start:
                data = json.loads(response[json_start:json_end])
                return data.get('improved_questions', [])
        except (json.JSONDecodeError, ValueError) as e:
            logger.warning(f'Failed to parse improved questions JSON: {e}')
        return []

    def _strip_boilerplate(self, questions):
        """Deterministically strip leading boilerplate from all descriptions."""
        boilerplate_sentences = [
            'explain your approach to solve this problem.',
            'explain your approach to solve this problem',
            'what algorithm/data structure would you use and why?',
            'what algorithm/data structure would you use and why',
            'explain your approach step by step, justify your algorithm/data structure choice',
            'explain your approach step by step',
            'justify your choice',
            'what would you do and why',
        ]
        for q in questions:
            desc = q.get('description', '')
            if not desc:
                continue
            lines = desc.split('\n')
            filtered = []
            skip = True
            for line in lines:
                stripped = line.strip()
                if skip and stripped:
                    lower = stripped.lower()
                    if any(lower == pat or lower.startswith(pat) or pat in lower for pat in boilerplate_sentences):
                        continue
                    if stripped == q.get('title', ''):
                        continue
                    skip = False
                if not skip:
                    filtered.append(line)
            cleaned = '\n'.join(filtered).strip()
            if cleaned:
                q['description'] = cleaned
        return questions

    def _rule_based_improve(self, questions):
        """Fallback: strip leading boilerplate lines from descriptions."""
        boilerplate_sentences = [
            'explain your approach to solve this problem.',
            'explain your approach to solve this problem',
            'what algorithm/data structure would you use and why?',
            'what algorithm/data structure would you use and why',
            'explain your approach step by step, justify your algorithm/data structure choice',
            'explain your approach step by step',
            'justify your choice',
            'what would you do and why',
        ]
        improved = []
        for q in questions:
            desc = q.get('description', '')
            desc_lower = desc.lower().strip()
            title = q.get('title', '')

            lines = desc.split('\n')
            filtered_lines = []
            skip_boilerplate = True

            for line in lines:
                stripped = line.strip()
                if skip_boilerplate and stripped:
                    lower = stripped.lower()
                    is_boilerplate = False
                    for pat in boilerplate_sentences:
                        if lower == pat or lower.startswith(pat) or pat in lower:
                            is_boilerplate = True
                            break
                    if is_boilerplate:
                        continue
                    if stripped == title:
                        continue
                    skip_boilerplate = False
                if not skip_boilerplate:
                    filtered_lines.append(line)

            desc = '\n'.join(filtered_lines).strip()

            if not desc or desc_lower.startswith('explain the concept'):
                topic = title.replace('Explain ', '').replace('Apply ', '').replace('Optimize using ', '') or 'the topic'
                desc = (
                    f"Given a real-world scenario involving {topic}, "
                    f"compare the available options and determine which approach is best. "
                    f"What algorithm or data structure would you choose and why?"
                )

            q['description'] = desc
            improved.append(q)
        return improved
