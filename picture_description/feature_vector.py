"""
Module for constructing structured JSON feature vectors for Test B1 (Picture Description).
Assembles speech acoustics, NLP language features, and VLM semantic metrics.
"""

import json
import logging
from typing import Dict, Any, List

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class FeatureVectorBuilder:
    """
    Builds standardized, clinical-grade JSON feature vectors for downstream ML models.
    """

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        """Initialize FeatureVectorBuilder."""
        pass

    def build_feature_vector(
        self,
        audio_features: Dict[str, Any],
        language_features: Dict[str, Any],
        semantic_features: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Synthesize audio, language, and semantic dicts into the exact required JSON structure.

        :param audio_features: Extracted acoustic metrics from AudioAnalyzer.
        :param language_features: Extracted NLP metrics from LanguageAnalyzer.
        :param semantic_features: Extracted visual-semantic metrics from ImageUnderstandingAnalyzer.
        :return: Dict adhering strictly to the Step 8 Feature Vector JSON specification.
        """
        logger.info("Constructing structured clinical feature vector...")

        feature_vector = {
            "speech": {
                "speech_rate": float(audio_features.get("speech_rate", 0.0)),
                "pause_count": int(audio_features.get("pause_count", 0)),
                "average_pause": float(audio_features.get("average_pause", 0.0)),
                "voice_energy": float(audio_features.get("voice_energy", 0.0)),
                "pitch_mean": float(audio_features.get("pitch_mean", 0.0)),
                "pitch_std": float(audio_features.get("pitch_std", 0.0)),
                "mfcc": [float(x) for x in audio_features.get("mfcc", [])],
                "voice_embedding": [float(x) for x in audio_features.get("voice_embedding", [])]
            },
            "language": {
                "vocabulary_score": float(language_features.get("vocabulary_score", 0.0)),
                "grammar_score": float(language_features.get("grammar_score", 0.0)),
                "sentence_complexity": float(language_features.get("sentence_complexity", 0.0)),
                "average_sentence_length": float(language_features.get("average_sentence_length", 0.0)),
                "repetition_score": float(language_features.get("repetition_score", 0.0))
            },
            "semantic": {
                "semantic_similarity": float(semantic_features.get("semantic_similarity", 0.0)),
                "coverage_score": float(semantic_features.get("coverage_score", 0.0)),
                "missing_objects": list(semantic_features.get("missing_objects", [])),
                "scene_understanding": float(semantic_features.get("scene_understanding", 0.0))
            }
        }

        return feature_vector

    def to_json(self, feature_vector: Dict[str, Any], output_path: str = "") -> str:
        """
        Serialize feature vector dictionary to JSON string and optionally write to disk.

        :param feature_vector: Assembled feature vector.
        :param output_path: Destination JSON file path.
        :return: JSON formatted string.
        """
        json_str = json.dumps(feature_vector, indent=2)
        if output_path:
            with open(output_path, "w", encoding="utf-8") as f:
                f.write(json_str)
            logger.info(f"Saved feature vector JSON to {output_path}")
        return json_str
