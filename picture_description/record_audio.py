"""
Module for recording audio from the microphone for Test B1 (Picture Description).
Handles 16 kHz mono WAV recording with a visible 45-second countdown timer and graceful fallbacks.
"""

import os
import sys
import time
import logging
from typing import Optional
import numpy as np

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class AudioRecorder:
    """
    Audio Recorder class for capturing patient speech input during cognitive tests.
    """

    def __init__(self, sample_rate: int = 16000, channels: int = 1) -> None:
        """
        Initialize the AudioRecorder.

        :param sample_rate: Sampling frequency in Hz (default 16000 Hz).
        :param channels: Number of audio channels (default 1 for mono).
        """
        self.sample_rate: int = sample_rate
        self.channels: int = channels

    def record(self, duration_sec: int = 45, output_path: str = "recordings/user.wav") -> str:
        """
        Record audio from the default microphone for a given duration.

        :param duration_sec: Duration in seconds to record (default 45s).
        :param output_path: File path to save the resulting .wav file.
        :return: Absolute path to the saved WAV file.
        """
        os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)
        logger.info(f"Starting audio recording: {duration_sec}s countdown at {self.sample_rate}Hz mono...")

        audio_data: Optional[np.ndarray] = None

        try:
            import sounddevice as sd
            import soundfile as sf

            logger.info("Initializing microphone stream via sounddevice...")
            recording_buffer = []

            # Non-blocking stream or block recording with live countdown
            total_samples = int(duration_sec * self.sample_rate)
            
            print(f"\n--- RECORDING STARTED ({duration_sec} SECONDS) ---")
            
            # Record in 1-second chunks to display visible countdown timer
            frames_per_sec = self.sample_rate
            recorded_chunks = []
            
            for elapsed in range(1, duration_sec + 1):
                remaining = duration_sec - elapsed
                chunk = sd.rec(frames_per_sec, samplerate=self.sample_rate, channels=self.channels, dtype='float32')
                sd.wait()
                recorded_chunks.append(chunk)
                print(f"\rTime Remaining: {remaining:02d}s  [{'=' * (duration_sec - remaining)}{' ' * remaining}]", end="", flush=True)
            
            print("\n--- RECORDING COMPLETED ---\n")
            audio_data = np.concatenate(recorded_chunks, axis=0)
            sf.write(output_path, audio_data, self.sample_rate)
            logger.info(f"Saved audio recording to {output_path}")

        except Exception as err:
            logger.warning(f"Microphone recording failed or audio device not available ({err}). Falling back to synthetic audio generator...")
            audio_data = self._generate_fallback_audio(duration_sec, output_path)

        return os.path.abspath(output_path)

    def _generate_fallback_audio(self, duration_sec: int, output_path: str) -> np.ndarray:
        """
        Generate synthetic speech-like WAV signal for fallback execution.

        :param duration_sec: Length of synthetic audio.
        :param output_path: Destination path for .wav file.
        :return: Numpy array containing synthesized audio.
        """
        t = np.linspace(0, duration_sec, int(self.sample_rate * duration_sec), endpoint=False)
        # Create speech-like modulated tone + quiet pause intervals
        carrier = 0.3 * np.sin(2 * np.pi * 220 * t) + 0.1 * np.sin(2 * np.pi * 440 * t)
        modulator = 0.5 * (1.0 + np.sin(2 * np.pi * 2 * t))
        audio = carrier * modulator * (t > 1.5)  # include 1.5s initial silence pause
        
        try:
            import soundfile as sf
            sf.write(output_path, audio.astype(np.float32), self.sample_rate)
        except Exception:
            # SciPy fallback if soundfile fails
            from scipy.io import wavfile
            audio_int16 = (audio * 32767).astype(np.int16)
            wavfile.write(output_path, self.sample_rate, audio_int16)

        logger.info(f"Generated synthetic audio fallback at {output_path}")
        return audio
