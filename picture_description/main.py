"""
Main Pipeline & CLI Orchestrator for Test B1 (Picture Description).
Coordinates Step 1 (Display Image), Step 2 (Recording), Step 3 (STT),
Step 4 (Audio Analysis), Step 5 (Language Analysis), Step 6/7 (Semantic & Vision),
and Step 8 (Structured Feature Vector Generation).
"""

import argparse
import json
import logging
import os
import sys
from typing import Dict, Any, Optional

from .record_audio import AudioRecorder
from .speech_to_text import SpeechToTextTranscriber
from .audio_features import AudioAnalyzer
from .language_features import LanguageAnalyzer
from .image_understanding import ImageUnderstandingAnalyzer, PREDEFINED_SCENES
from .feature_vector import FeatureVectorBuilder

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("PictureDescriptionPipeline")


class PictureDescriptionPipeline:
    """
    End-to-end AI Pipeline for Test B1 Picture Description Assessment.
    """

    def __init__(self, whisper_model: str = "base", device: str = "cpu") -> None:
        """
        Initialize all modular analysis components.

        :param whisper_model: Model size for Speech-to-Text.
        :param device: Hardware device ('cpu' or 'cuda').
        """
        self.recorder = AudioRecorder(sample_rate=16000, channels=1)
        self.transcriber = SpeechToTextTranscriber(model_name=whisper_model, device=device)
        self.audio_analyzer = AudioAnalyzer(sample_rate=16000)
        self.language_analyzer = LanguageAnalyzer(language_code="en-US")
        self.image_analyzer = ImageUnderstandingAnalyzer()
        self.vector_builder = FeatureVectorBuilder()

    def run_pipeline(
        self,
        scene_key: str = "family_dinner",
        record_duration_sec: int = 45,
        audio_file_path: Optional[str] = None,
        override_transcript: Optional[str] = None,
        output_dir: str = "recordings"
    ) -> Dict[str, Any]:
        """
        Execute full end-to-end Test B1 assessment workflow.

        :param scene_key: Key of scene to display ('family_dinner', 'busy_market', 'school_playground').
        :param record_duration_sec: Countdown timer duration (default 45s).
        :param audio_file_path: Path to pre-existing WAV file (if skipping live recording).
        :param override_transcript: Optional transcript override for testing.
        :param output_dir: Directory to store recording and feature output files.
        :return: Final structured JSON feature vector dict.
        """
        os.makedirs(output_dir, exist_ok=True)
        wav_path = os.path.join(output_dir, "user.wav")
        transcript_json_path = os.path.join(output_dir, "transcript.json")
        feature_vector_path = os.path.join(output_dir, "feature_vector.json")

        # Step 1 – Display Image & Instructions
        scene_info = PREDEFINED_SCENES.get(scene_key, PREDEFINED_SCENES["family_dinner"])
        print("\n" + "=" * 60)
        print(f"TEST B1 – PICTURE DESCRIPTION: {scene_info['title'].upper()}")
        print("=" * 60)
        print(f"\nInstruction for User:")
        print(' -> "Describe everything you see."')
        print(f"\nDisplayed Scene: {scene_info['title']}")
        print(f"Description: {scene_info['description']}")
        print(f"Expected Objects: {', '.join(scene_info['expected_objects'])}\n")

        # Step 2 – Audio Recording (or pre-recorded input)
        if audio_file_path and os.path.exists(audio_file_path):
            logger.info(f"Using pre-recorded audio file: {audio_file_path}")
            wav_path = audio_file_path
        else:
            logger.info(f"Starting {record_duration_sec}s audio recording...")
            wav_path = self.recorder.record(duration_sec=record_duration_sec, output_path=wav_path)

        # Step 3 – Speech-to-Text
        if override_transcript:
            logger.info("Using override transcript provided by caller.")
            transcript_text = override_transcript
            stt_result = {"transcript": transcript_text, "confidence": 0.98, "timestamps": []}
        else:
            logger.info("Converting audio to text via Whisper...")
            stt_result = self.transcriber.transcribe(wav_path, output_json_path=transcript_json_path)
            transcript_text = stt_result.get("transcript", "")

        print(f"\nExtracted Patient Transcript:\n\"{transcript_text}\"\n")

        # Step 4 – Audio Analysis
        logger.info("Analyzing acoustic audio signal...")
        audio_metrics = self.audio_analyzer.analyze(wav_path, transcript=transcript_text)

        # Step 5 – Transcript Analysis (Language)
        logger.info("Analyzing NLP linguistic features...")
        language_metrics = self.language_analyzer.analyze(transcript_text)

        # Step 6 & 7 – Semantic Analysis & Missing Object Detection
        logger.info("Analyzing visual semantic understanding & missing objects...")
        semantic_metrics = self.image_analyzer.analyze(transcript_text, scene_key=scene_key)

        # Step 8 – Assemble Structured Feature Vector
        feature_vector = self.vector_builder.build_feature_vector(
            audio_features=audio_metrics,
            language_features=language_metrics,
            semantic_features=semantic_metrics
        )

        # Save feature vector to JSON file
        self.vector_builder.to_json(feature_vector, output_path=feature_vector_path)

        print("\n" + "=" * 60)
        print("FINAL CLINICAL FEATURE VECTOR PRODUCED:")
        print("=" * 60)
        print(json.dumps(feature_vector, indent=2))
        print("=" * 60 + "\n")

        return feature_vector


def main() -> None:
    """CLI entry point for picture_description package."""
    parser = argparse.ArgumentParser(description="Test B1 Picture Description AI Pipeline")
    parser.add_argument("--scene", type=str, default="family_dinner", choices=["family_dinner", "busy_market", "school_playground"], help="Predefined scene to display")
    parser.add_argument("--duration", type=int, default=45, help="Recording duration in seconds")
    parser.add_argument("--audio", type=str, default=None, help="Path to input audio file (skips live mic recording)")
    parser.add_argument("--transcript", type=str, default=None, help="Override text transcript")
    parser.add_argument("--whisper-model", type=str, default="base", help="Whisper model size")
    args = parser.parse_args()

    pipeline = PictureDescriptionPipeline(whisper_model=args.whisper_model)
    pipeline.run_pipeline(
        scene_key=args.scene,
        record_duration_sec=args.duration,
        audio_file_path=args.audio,
        override_transcript=args.transcript
    )


if __name__ == "__main__":
    main()
