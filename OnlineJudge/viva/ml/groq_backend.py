"""Groq API backend for Viva system.
Uses Groq's hosted inference API with Llama 4 Scout 17B - no local model needed."""

import json
import logging
from django.conf import settings

logger = logging.getLogger('viva.ml.groq')


class GroqBackend:
    def __init__(self, model_name=None, temperature=0.7, max_tokens=2048):
        self.model_name = model_name or getattr(
            settings, 'GROQ_MODEL_NAME',
            'meta-llama/llama-4-scout-17b-16e-instruct'
        )
        self.temperature = temperature
        self.max_tokens = max_tokens
        self._client = None

    @property
    def client(self):
        if self._client is None:
            from groq import Groq
            api_key = getattr(settings, 'GROQ_API_KEY', None)
            if not api_key:
                raise ValueError(
                    'GROQ_API_KEY not set. Add it to settings or set '
                    'the GROQ_API_KEY environment variable.'
                )
            self._client = Groq(api_key=api_key)
        return self._client

    def generate(self, prompt, system_prompt=None, temperature=None, max_tokens=None):
        messages = []
        if system_prompt:
            messages.append({'role': 'system', 'content': system_prompt})
        messages.append({'role': 'user', 'content': prompt})

        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=messages,
                temperature=temperature or self.temperature,
                max_tokens=max_tokens or self.max_tokens,
                stream=False,
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f'Groq API error: {e}')
            raise

    def generate_structured(self, prompt, system_prompt=None, response_format=None):
        messages = []
        if system_prompt:
            messages.append({'role': 'system', 'content': system_prompt})
        messages.append({'role': 'user', 'content': prompt})

        kwargs = {
            'model': self.model_name,
            'messages': messages,
            'temperature': self.temperature,
            'max_tokens': self.max_tokens,
            'stream': False,
        }
        if response_format:
            kwargs['response_format'] = response_format

        try:
            response = self.client.chat.completions.create(**kwargs)
            content = response.choices[0].message.content
            if response_format and response_format.get('type') == 'json_object':
                return json.loads(content)
            return content
        except Exception as e:
            logger.error(f'Groq structured generation error: {e}')
            raise

    def evaluate(self, prompt, system_prompt=None):
        result = self.generate(prompt, system_prompt, temperature=0.3)
        try:
            json_start = result.find('{')
            json_end = result.rfind('}') + 1
            if json_start >= 0 and json_end > json_start:
                return json.loads(result[json_start:json_end])
        except (json.JSONDecodeError, ValueError) as e:
            logger.warning(f'Failed to parse evaluation JSON: {e}')
        return {
            'score': 50,
            'feedback': 'Evaluation completed via Groq API.',
            'details': {
                'strengths': ['Response provided'],
                'weaknesses': ['Could not perform detailed semantic evaluation'],
                'suggestions': ['Provide more detailed answers'],
                'metric_scores': {
                    'approach': 50, 'code_quality': 50,
                    'complexity': 50, 'communication': 50,
                    'problem_solving': 50,
                }
            }
        }
