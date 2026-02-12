import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from django.conf import settings
import warnings

warnings.filterwarnings("ignore")


class DistilBARTSummarizer:
    _instance = None
    _model = None
    _tokenizer = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DistilBARTSummarizer, cls).__new__(cls)
        return cls._instance

    def _initialize_model(self):
        """Lazy loading of the model and tokenizer"""
        if self._model is None or self._tokenizer is None:
            config = settings.DISTILBART_CONFIG
            model_name = config.get("model_name", "sshleifer/distilbart-cnn-12-6")
            print(f"Loading {model_name}...")

            try:
                self._tokenizer = AutoTokenizer.from_pretrained(model_name)
                self._model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
                self._model = self._model.to("cpu")
                self._model.eval()
                print("Model and tokenizer loaded successfully")
            except Exception as e:
                print(f"Error loading model: {e}")
                raise

    def summarize(self, text, max_length=None, min_length=None, **kwargs):
        if self._model is None or self._tokenizer is None:
            self._initialize_model()

        # Get configuration from Django settings
        config = settings.DISTILBART_CONFIG
        max_length = max_length or config.get("max_summary_length", 130)
        min_length = min_length or config.get("min_summary_length", 50)
        max_input_length = config.get("max_input_length", 1024)

        try:
            # Truncate text if too long
            if len(text) > max_input_length:
                tokens = self._tokenizer.encode(text, truncation=False)
                if len(tokens) > max_input_length:
                    truncated_tokens = tokens[:max_input_length]
                    text = self._tokenizer.decode(
                        truncated_tokens, skip_special_tokens=True
                    )

            # Tokenize input
            inputs = self._tokenizer(
                [text],
                max_length=max_input_length,
                truncation=True,
                return_tensors="pt",
            )

            # Move to CPU
            inputs = {k: v.to("cpu") for k, v in inputs.items()}

            # Define generation parameters
            generate_kwargs = {
                "max_length": max_length,
                "min_length": min_length,
                "num_beams": 4,
                "length_penalty": 2.0,
                "early_stopping": True,
                "no_repeat_ngram_size": 3,
            }

            # Update with any additional kwargs (avoid duplicates)
            for key, value in kwargs.items():
                if key not in generate_kwargs:
                    generate_kwargs[key] = value

            # Generate summary
            with torch.no_grad():
                summary_ids = self._model.generate(
                    inputs["input_ids"], **generate_kwargs
                )

            # Decode summary
            summary = self._tokenizer.decode(
                summary_ids[0],
                skip_special_tokens=True,
                clean_up_tokenization_spaces=True,
            )

            return {
                "summary": summary,
                "status": "success",
                "model": config.get("model_name", "sshleifer/distilbart-cnn-12-6"),
            }

        except Exception as e:
            print(f"Summarization error: {e}")
            return {"summary": "", "status": "error", "error": str(e)}
