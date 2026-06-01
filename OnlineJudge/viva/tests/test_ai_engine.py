from django.test import TestCase
from unittest.mock import patch, MagicMock
from ..ai_engine import AIEngine


class TestAIEngine(TestCase):
    def setUp(self):
        self.engine = AIEngine(provider='GEMINI')

    def test_initialization(self):
        self.assertEqual(self.engine.provider, 'GEMINI')
        self.assertIsNotNone(self.engine.prompt_builder)

    @patch('google.generativeai.GenerativeModel')
    def test_generate_content(self, mock_model):
        mock_instance = MagicMock()
        mock_instance.generate_content.return_value.text = "Test response"
        mock_model.return_value = mock_instance

        result = self.engine._call_gemini("Test prompt")
        self.assertEqual(result, "Test response")

    def test_build_viva_prompt(self):
        context = "This is test context about data structures."
        question = "What is a linked list?"
        prompt = self.engine.build_viva_prompt(context, question)
        self.assertIn("linked list", prompt)
        self.assertIn("context", prompt.lower())
