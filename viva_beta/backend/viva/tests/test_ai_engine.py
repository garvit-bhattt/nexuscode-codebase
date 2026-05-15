from django.test import TestCase
from unittest.mock import patch, MagicMock
from ..ml.question_agent import QuestionAgent
from ..ml.evaluation_agent import EvaluationAgent
from ..constants import QuestionPhase


class MockSession:
    model_name = None
    temperature = 0.7
    max_tokens = 2048
    easy_questions = 1
    medium_questions = 1
    hard_questions = 1
    total_questions = 3
    n_ctx = 4096
    n_gpu_layers = -1


class MockQuestion:
    title = 'Test Question'
    description = 'Test description'
    difficulty = 'medium'
    expected_approach = 'Use a hash map'
    expected_complexity = 'O(n) time, O(n) space'
    topics_covered = ['hash_map']


class MockQuestionInstance:
    question = MockQuestion()
    current_phase = QuestionPhase.APPROACH


class MockAnswer:
    answer_text = 'I would use a hash map to store values'
    code_snippet = 'map = {}\nfor x in items:\n    map[x] = True'


class TestQuestionAgent(TestCase):
    def setUp(self):
        self.session = MockSession()
        self.mock_llm = MagicMock()
        self.mock_llm.generate.return_value = '{"questions": [{"title": "Q1", "description": "Desc", "difficulty": "easy", "expected_approach": "Approach", "expected_complexity": "O(n)", "topics_covered": ["test"]}]}'
        self.mock_rag = MagicMock()
        self.mock_rag.retrieve_context.return_value = ['relevant context']

    def test_generate_questions_uses_llm(self):
        agent = QuestionAgent(self.session, llm_backend=self.mock_llm, rag_agent=self.mock_rag)
        questions = agent.generate_questions()
        self.assertEqual(len(questions), 1)
        self.assertEqual(questions[0]['title'], 'Q1')

    def test_generate_questions_fallback_on_llm_failure(self):
        self.mock_llm.generate.side_effect = Exception('LLM failed')
        agent = QuestionAgent(self.session, llm_backend=self.mock_llm, rag_agent=self.mock_rag)
        questions = agent.generate_questions()
        self.assertTrue(len(questions) > 0)

    def test_fallback_questions_have_required_keys(self):
        agent = QuestionAgent(self.session, llm_backend=self.mock_llm, rag_agent=self.mock_rag)
        questions = agent._generate_fallback_questions('Some context content')
        for q in questions:
            self.assertIn('title', q)
            self.assertIn('description', q)
            self.assertIn('difficulty', q)
            self.assertIn('expected_approach', q)
            self.assertIn('expected_complexity', q)
            self.assertIn('topics_covered', q)

    def test_get_context_handles_rag_failure_gracefully(self):
        self.mock_rag.retrieve_context.side_effect = Exception('RAG failed')
        agent = QuestionAgent(self.session, llm_backend=self.mock_llm, rag_agent=self.mock_rag)
        with patch('viva.ml.question_agent.VivaDocument') as mock_model:
            mock_model.objects.filter.return_value.exists.return_value = False
            context = agent._get_context()
            self.assertIn('No reference documents', context)


class TestEvaluationAgent(TestCase):
    def setUp(self):
        self.session = MockSession()
        self.mock_llm = MagicMock()
        self.mock_llm.generate.return_value = '{"score": 75, "feedback": "Good", "details": {"strengths": ["clear"], "weaknesses": [], "suggestions": [], "metric_scores": {"approach": 80, "code_quality": 70, "complexity": 75, "communication": 80, "problem_solving": 70}}}'

    def test_evaluate_returns_score(self):
        agent = EvaluationAgent(self.session, llm_backend=self.mock_llm)
        result = agent.evaluate(MockQuestionInstance(), QuestionPhase.APPROACH, MockAnswer())
        self.assertIn('score', result)
        self.assertEqual(result['score'], 75)

    def test_evaluate_fallback_on_failure(self):
        self.mock_llm.generate.side_effect = Exception('LLM failed')
        agent = EvaluationAgent(self.session, llm_backend=self.mock_llm)
        result = agent.evaluate(MockQuestionInstance(), QuestionPhase.APPROACH, MockAnswer())
        self.assertIn('score', result)
        self.assertTrue(0 <= result['score'] <= 100)

    def test_parse_evaluation_validates_score_range(self):
        agent = EvaluationAgent(self.session, llm_backend=self.mock_llm)
        result = agent._parse_evaluation('{"score": 150, "feedback": "", "details": {}}')
        self.assertEqual(result['score'], 100)

    def test_parse_evaluation_handles_min_score(self):
        agent = EvaluationAgent(self.session, llm_backend=self.mock_llm)
        result = agent._parse_evaluation('{"score": -10, "feedback": "", "details": {}}')
        self.assertEqual(result['score'], 0)
