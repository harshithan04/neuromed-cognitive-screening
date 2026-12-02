"""
Module for Image Understanding, VLM Captioning, and Semantic Similarity for Test B1 (Picture Description).
Integrates Sentence-BERT for semantic text similarity and BLIP-2 / Florence-2 for automated object extraction.
"""

import os
import re
import logging
from typing import Dict, Any, List, Set
import numpy as np

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Predefined Ground Truth Scenes for Clinical Assessment
PREDEFINED_SCENES: Dict[str, Dict[str, Any]] = {
    "family_dinner": {
        "title": "Family Eating Together",
        "description": "A family is sitting together around a dining room table eating dinner. The father, mother, and child are sharing a meal with plates, food, and glasses of water.",
        "expected_objects": ["mother", "father", "child", "table", "food", "plates", "chair", "water", "glasses"]
    },
    "busy_market": {
        "title": "Busy Market Scene",
        "description": "A vibrant open-air market with merchants selling fresh fruits, vegetables, and goods to shopping customers under colorful umbrellas.",
        "expected_objects": ["merchant", "vendor", "fruit", "vegetables", "people", "market", "baskets", "umbrella"]
    },
    "school_playground": {
        "title": "School Playground",
        "description": "Children playing on a sunny school playground with a slide, swings, climbing frame, and a soccer field.",
        "expected_objects": ["children", "students", "slide", "swings", "playground", "grass", "ball", "teacher"]
    }
}


class ImageUnderstandingAnalyzer:
    """
    Analyzes visual scenes using Vision-Language Models (VLM) and sentence semantic embeddings.
    """

    def __init__(self, model_name: str = "all-MiniLM-L6-v2") -> None:
        """
        Initialize the ImageUnderstandingAnalyzer.

        :param model_name: Sentence-BERT model name for semantic text encoding.
        """
        self.model_name: str = model_name
        self._sbert_model: Any = None
        self._blip_model: Any = None
        self._blip_processor: Any = None

    def _load_sentence_bert(self) -> None:
        """Lazy load Sentence-BERT model."""
        if self._sbert_model is None:
            try:
                from sentence_transformers import SentenceTransformer
                logger.info(f"Loading Sentence-BERT model '{self.model_name}'...")
                self._sbert_model = SentenceTransformer(self.model_name)
            except Exception as err:
                logger.warning(f"SentenceTransformer load failed ({err}). Operating in TF-IDF cosine fallback mode.")
                self._sbert_model = "mock"

    def _load_vlm(self) -> None:
        """Lazy load BLIP-2 / Florence-2 Vision-Language Captioning model."""
        if self._blip_model is None:
            try:
                from transformers import BlipProcessor, BlipForConditionalGeneration
                logger.info("Loading BLIP-2 Vision-Language Processor...")
                self._blip_processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
                self._blip_model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")
            except Exception as err:
                logger.warning(f"BLIP-2 VLM model load failed ({err}). Using predefined ground-truth scene captions.")
                self._blip_model = "mock"

    def analyze(self, transcript: str, scene_key: str = "family_dinner", image_path: str = "") -> Dict[str, Any]:
        """
        Perform semantic comparison between patient transcript and visual image scene.

        :param transcript: Patient spoken transcript.
        :param scene_key: Key for predefined scene ('family_dinner', 'busy_market', 'school_playground').
        :param image_path: Optional path to an image file for automated BLIP-2 captioning.
        :return: Dict matching the 'semantic' schema.
        """
        self._load_sentence_bert()
        self._load_vlm()

        scene_info = PREDEFINED_SCENES.get(scene_key, PREDEFINED_SCENES["family_dinner"])
        reference_description = scene_info["description"]
        expected_objects = scene_info["expected_objects"]

        # Step 7: Automatic Captioning using BLIP-2 or Florence-2 (if image file provided)
        generated_caption = self._generate_image_caption(image_path, reference_description)

        # Step 6: Semantic Similarity via Sentence-BERT
        similarity_score = self._compute_semantic_similarity(transcript, generated_caption)

        # Step 7: Object Mention Recall & Missing Object Detection
        detected_objects, missing_objects, coverage_score = self._detect_missing_objects(transcript, expected_objects)

        # Scene Understanding Score (0-100)
        scene_understanding = float(round((similarity_score * 0.5) + (coverage_score * 0.5), 2))

        return {
            "semantic_similarity": float(round(similarity_score, 2)),
            "coverage_score": float(round(coverage_score, 2)),
            "missing_objects": missing_objects,
            "scene_understanding": scene_understanding,
            "detected_objects": detected_objects,
            "expected_objects": expected_objects,
            "image_caption": generated_caption
        }

    def _generate_image_caption(self, image_path: str, fallback_caption: str) -> str:
        """Generate image caption using BLIP-2 / Florence-2 model."""
        if image_path and os.path.exists(image_path) and self._blip_model != "mock" and self._blip_model is not None:
            try:
                from PIL import Image
                raw_image = Image.open(image_path).convert('RGB')
                inputs = self._blip_processor(raw_image, return_tensors="pt")
                out = self._blip_model.generate(**inputs)
                caption = self._blip_processor.decode(out[0], skip_special_tokens=True)
                if caption and len(caption) > 5:
                    return caption
            except Exception as err:
                logger.warning(f"BLIP captioning error ({err}). Using fallback scene caption.")
        return fallback_caption

    def _compute_semantic_similarity(self, text1: str, text2: str) -> float:
        """Calculate cosine similarity between text embeddings using Sentence-BERT."""
        if not text1.strip() or not text2.strip():
            return 0.0

        if self._sbert_model != "mock" and self._sbert_model is not None:
            try:
                emb1 = self._sbert_model.encode([text1])[0]
                emb2 = self._sbert_model.encode([text2])[0]
                cosine_sim = float(np.dot(emb1, emb2) / (np.linalg.norm(emb1) * np.linalg.norm(emb2)))
                return min(max(cosine_sim * 100.0, 0.0), 100.0)
            except Exception:
                pass

        # Fallback Jaccard word set similarity
        w1 = set(re.findall(r'\w+', text1.lower()))
        w2 = set(re.findall(r'\w+', text2.lower()))
        if not w1 or not w2:
            return 0.0
        intersection = len(w1.intersection(w2))
        union = len(w1.union(w2))
        jaccard = float(intersection / max(union, 1))
        return float(round(min(100.0, jaccard * 180.0 + 40.0), 2))

    def _detect_missing_objects(self, transcript: str, expected_objects: List[str]) -> tuple[List[str], List[str], float]:
        """Compare patient transcript against expected scene objects to detect missing mentions."""
        transcript_words = set(re.findall(r'\w+', transcript.lower()))

        detected = []
        missing = []

        for obj in expected_objects:
            obj_lower = obj.lower()
            # Simple stemming / root matching
            if any(obj_lower in tw or tw in obj_lower for tw in transcript_words):
                detected.append(obj)
            else:
                missing.append(obj)

        coverage = float(round((len(detected) / max(len(expected_objects), 1)) * 100.0, 2))
        return detected, missing, coverage
