"""Direct in-process LLM loading via llama-cpp-python.
No APIs, no servers, no REST calls. Loads GGUF models directly."""

import logging
import os
from pathlib import Path
from django.conf import settings

logger = logging.getLogger('viva.ml.llm')


class LLMBackend:
    _instances = {}

    def __init__(self, model_path=None, model_name=None, n_ctx=4096,
                 n_gpu_layers=-1, temperature=0.7, max_tokens=2048):
        self.model_path = model_path or self._resolve_model_path(model_name)
        self.n_ctx = n_ctx
        self.n_gpu_layers = n_gpu_layers
        self.temperature = temperature
        self.max_tokens = max_tokens
        self._llm = None

    def _resolve_model_path(self, model_name):
        model_name = model_name or getattr(settings, 'VIVA_MODEL_NAME', 'llama-3.1-8b-instruct.Q4_K_M.gguf')
        models_dir = getattr(settings, 'VIVA_MODELS_DIR', '/models')

        path = Path(models_dir) / model_name
        if path.exists():
            return str(path)

        alt_path = Path(models_dir) / f'{model_name}.gguf'
        if alt_path.exists():
            return str(alt_path)

        return str(Path(models_dir) / model_name)

    @property
    def llm(self):
        if self._llm is None:
            self._load_model()
        return self._llm

    def _load_model(self):
        try:
            from llama_cpp import Llama
        except ImportError:
            raise ImportError(
                'llama-cpp-python not installed.\n'
                'Install: pip install llama-cpp-python\n'
                'Download a GGUF model: https://huggingface.co/models?library=gguf'
            )

        if not os.path.exists(self.model_path):
            hint = ('\n  Download: '
                    'wget -O /models/llama-3.1-8b-instruct.Q4_K_M.gguf '
                    'https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF/'
                    'resolve/main/Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf')
            raise FileNotFoundError(
                f'Model not found at: {self.model_path}{hint}'
            )

        logger.info(f'Loading LLM from {self.model_path} '
                     f'(ctx={self.n_ctx}, gpu_layers={self.n_gpu_layers})')

        self._llm = Llama(
            model_path=self.model_path,
            n_ctx=self.n_ctx,
            n_gpu_layers=self.n_gpu_layers,
            verbose=False,
        )
        logger.info('LLM loaded successfully')

    def generate(self, prompt, system_prompt=None, temperature=None, max_tokens=None):
        messages = []
        if system_prompt:
            messages.append({'role': 'system', 'content': system_prompt})
        messages.append({'role': 'user', 'content': prompt})

        try:
            response = self.llm.create_chat_completion(
                messages=messages,
                temperature=temperature or self.temperature,
                max_tokens=max_tokens or self.max_tokens,
            )
            return response['choices'][0]['message']['content']
        except Exception as e:
            logger.error(f'LLM inference error: {e}')
            raise

    def generate_stream(self, prompt, system_prompt=None):
        messages = []
        if system_prompt:
            messages.append({'role': 'system', 'content': system_prompt})
        messages.append({'role': 'user', 'content': prompt})

        response = self.llm.create_chat_completion(
            messages=messages,
            temperature=self.temperature,
            max_tokens=self.max_tokens,
            stream=True,
        )
        for chunk in response:
            delta = chunk['choices'][0].get('delta', {}).get('content', '')
            if delta:
                yield delta
