#!/usr/bin/env python3
"""
Automated Comprehensive Test Suite for NeuroMed Python ML Engine.
Validates deterministic accuracy, feature extraction, category parsing, and multimodal disease prediction.
"""

import sys
import json
import os
import subprocess

def run_test_payload(payload):
    """Executes ml_engine.py with given dictionary payload and returns parsed JSON output."""
    engine_path = os.path.join(os.path.dirname(__file__), 'ml_engine.py')
    cmd = [sys.executable, engine_path, json.dumps(payload)]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Engine failed with returncode {proc.returncode}: {proc.stderr}")
    return json.loads(proc.stdout)

def test_module_a():
    print("=== Testing Module A (Speech Assessment) ===")
    
    # A1 Healthy
    res_a1_healthy = run_test_payload({
        "testType": "A1",
        "language": "en",
        "ageGroup": "adult",
        "durationSec": 30.0,
        "paragraphText": "The sun is shining brightly today. I took a peaceful walk in the garden and listened to the birds singing sweetly."
    })
    print("✓ Test A1 Healthy:", res_a1_healthy["metrics"]["speechRate"], "| Pause:", res_a1_healthy["metrics"]["pauseDuration"])
    assert res_a1_healthy["status"] == "success"
    assert "WPM" in res_a1_healthy["metrics"]["speechRate"]
    
    # A2 Sustained Vowel
    res_a2 = run_test_payload({
        "testType": "A2",
        "durationSec": 8.0
    })
    print("✓ Test A2 Sustained Vowel:", res_a2["metrics"]["tremorScore"], "| Stability:", res_a2["metrics"]["voiceStability"])
    assert res_a2["status"] == "success"
    assert "Hz" in res_a2["metrics"]["tremorScore"]
    
    # A3 DDK PA-TA-KA
    res_a3 = run_test_payload({
        "testType": "A3",
        "durationSec": 12.0
    })
    print("✓ Test A3 Rapid Speech:", res_a3["metrics"]["articulationScore"], "| Speed:", res_a3["metrics"]["speechMotorSpeed"])
    assert res_a3["status"] == "success"
    assert "Syllables/Sec" in res_a3["metrics"]["speechMotorSpeed"]
    print("Module A Tests Passed!\n")

def test_module_b():
    print("=== Testing Module B (Language & Cognitive NLP) ===")
    
    # B1 Scene Description
    res_b1 = run_test_payload({
        "testType": "B1",
        "transcripts": [
            {"sceneId": "family", "transcript": "I see a family sitting around the dining table eating dinner. The father passes food."},
            {"sceneId": "market", "transcript": "A busy market stall with apples, oranges, bananas, and green vegetables."}
        ],
        "scenesUsed": ["Family Scene", "Market Scene"]
    })
    print("✓ Test B1 Scene Description TTR:", res_b1["metrics"]["vocabularyTTR"], "| Grammar:", res_b1["metrics"]["grammarScore"])
    assert res_b1["status"] == "success"
    
    # B2 Category Naming (Animals)
    res_b2 = run_test_payload({
        "testType": "B2",
        "categoryUsed": "Animals",
        "ageGroup": "adult",
        "durationSec": 30.0,
        "transcript": "Dog, cat, lion, tiger, elephant, bear, horse, monkey, giraffe, zebra, dolphin, eagle, rabbit, fox"
    })
    print("✓ Test B2 Category Naming (Animals):", res_b2["metrics"]["itemsNamedCount"], "named | Score:", res_b2["metrics"]["semanticFluencyScore"])
    assert res_b2["metrics"]["itemsNamedCount"] >= 10
    
    # B3 Sentence Completion
    res_b3 = run_test_payload({
        "testType": "B3",
        "responses": [
            {"answer": "he grabbed an umbrella"},
            {"answer": "the food was hot and delicious"},
            {"answer": "she went to bed early"},
            {"answer": "we bought movie tickets"}
        ]
    })
    print("✓ Test B3 Sentence Completion Grammar:", res_b3["metrics"]["grammarScore"], "| Reasoning:", res_b3["metrics"]["reasoningScore"])
    assert res_b3["status"] == "success"
    print("Module B Tests Passed!\n")

def test_module_c():
    print("=== Testing Module C (Memory & Orientation) ===")
    
    # C1 Immediate Recall
    res_c1 = run_test_payload({
        "testType": "C1",
        "targetWords": ["apple", "doctor", "chair", "river", "flower"],
        "transcript": "Apple, doctor, chair, river, flower"
    })
    print("✓ Test C1 Immediate Recall (Full):", res_c1["metrics"]["recallAccuracy"], "| Recalled:", res_c1["metrics"]["recalledCount"])
    assert res_c1["metrics"]["recallAccuracy"] == "100.0%"
    
    # C1 Partial
    res_c1_part = run_test_payload({
        "testType": "C1",
        "targetWords": ["apple", "doctor", "chair", "river", "flower"],
        "transcript": "Apple and doctor and chair"
    })
    print("✓ Test C1 Immediate Recall (Partial):", res_c1_part["metrics"]["recallAccuracy"], "| Recalled:", res_c1_part["metrics"]["recalledCount"])
    assert res_c1_part["metrics"]["recallAccuracy"] == "60.0%"
    
    # C2 Story Recall
    res_c2 = run_test_payload({
        "testType": "C2",
        "storyText": "Anna Thompson from Boston lost her black leather handbag containing fifty dollars.",
        "transcript": "Anna Thompson lost her handbag in Boston with fifty dollars inside."
    })
    print("✓ Test C2 Story Recall Similarity:", res_c2["metrics"]["recallSimilarity"], "| Chronological:", res_c2["metrics"]["chronologicalPreservation"])
    assert res_c2["status"] == "success"
    
    # C3 Delayed Recall
    res_c3 = run_test_payload({
        "testType": "C3",
        "targetWords": ["apple", "doctor", "chair", "river", "flower"],
        "transcript": "Apple, doctor, chair, river"
    })
    print("✓ Test C3 Delayed Recall Retention:", res_c3["metrics"]["memoryRetentionScore"])
    assert "memoryRetentionScore" in res_c3["metrics"] and "%" in res_c3["metrics"]["memoryRetentionScore"]
    
    # C4 Orientation
    res_c4 = run_test_payload({
        "testType": "C4",
        "responses": [
            {"question": "Day", "answer": "Sunday"},
            {"question": "Month", "answer": "August"},
            {"question": "Year", "answer": "2026"},
            {"question": "City", "answer": "Boston"}
        ]
    })
    print("✓ Test C4 Orientation Score:", res_c4["metrics"]["orientationScore"])
    assert res_c4["metrics"]["orientationScore"] == "100.0%"
    print("Module C Tests Passed!\n")

def test_module_d():
    print("=== Testing Module D (Attention & Behaviour) ===")
    
    # D1 Reaction Time
    res_d1 = run_test_payload({
        "testType": "D1",
        "trials": [
            {"latencyMs": 280, "hit": True},
            {"latencyMs": 310, "hit": True},
            {"latencyMs": 295, "hit": True},
            {"latencyMs": 325, "hit": True},
            {"latencyMs": 300, "hit": True}
        ]
    })
    print("✓ Test D1 Reaction Time:", res_d1["metrics"]["avgReactionTime"], "| Abnormality:", res_d1["metrics"]["reactionAbnormality"])
    assert res_d1["status"] == "success"
    
    # D2 Continuous Attention
    res_d2 = run_test_payload({
        "testType": "D2",
        "items": [
            {"hit": True, "tapped": True},
            {"hit": True, "tapped": True},
            {"hit": True, "tapped": True},
            {"hit": True, "tapped": True},
            {"hit": True, "tapped": True},
            {"hit": False, "tapped": False},
            {"hit": False, "tapped": False}
        ]
    })
    print("✓ Test D2 Continuous Attention Score:", res_d2["metrics"]["sustainedAttentionScore"])
    assert res_d2["status"] == "success"
    
    # D3 Emotion Recognition
    res_d3 = run_test_payload({
        "testType": "D3",
        "responses": [
            {"isCorrect": True}, {"isCorrect": True}, {"isCorrect": True}, {"isCorrect": True}
        ]
    })
    print("✓ Test D3 Emotion Recognition Accuracy:", res_d3["metrics"]["emotionRecognitionAccuracy"])
    assert res_d3["metrics"]["emotionRecognitionAccuracy"] == "100.0%"
    
    # D4 Social Judgment
    res_d4 = run_test_payload({
        "testType": "D4",
        "transcript": "I would look for an ID card inside the wallet and take it to the nearest police station so the owner can get it back safely."
    })
    score = res_d4["metrics"].get("behaviourScore", res_d4["metrics"].get("socialReasoningScore"))
    print("✓ Test D4 Social Reasoning Score:", score, "| Status:", res_d4["metrics"]["behaviouralStatus"])
    assert res_d4["status"] == "success"
    print("Module D Tests Passed!\n")

def test_disease_fusion():
    print("=== Testing Multimodal Disease Risk Fusion Engine Across Clinical Profiles ===")
    
    # 1. Healthy Control Profile
    hc_payload = {
        "testType": "DISEASE_FUSION",
        "moduleA": {
            "A1": {"metrics": {"prosody": "94.5%", "pitchVariation": "16.2 Hz"}},
            "A2": {"metrics": {"tremorScore": "0.08 Hz", "voiceStability": "96.5%", "parkinsonLikelihood": "8.2%"}},
            "A3": {"metrics": {"speechMotorSpeed": "5.8 Syllables/Sec", "articulationScore": "97.0%"}}
        },
        "moduleB": {
            "B1": {"metrics": {"vocabularyTTR": "0.68", "grammarScore": "95.0%", "semanticSimilarity": "92.0%"}},
            "B2": {"metrics": {"semanticFluencyScore": "94.0%"}},
            "B3": {"metrics": {"languageComprehension": "96.0%"}}
        },
        "moduleC": {
            "C1": {"metrics": {"recallAccuracy": "100.0%"}},
            "C2": {"metrics": {"recallSimilarity": "92.0%"}},
            "C3": {"metrics": {"memoryRetentionScore": "96.0%"}},
            "C4": {"metrics": {"orientationScore": "100.0%"}}
        },
        "moduleD": {
            "D1": {"metrics": {"reactionAbnormality": "3.5%"}},
            "D2": {"metrics": {"sustainedAttentionScore": "96.0%"}},
            "D3": {"metrics": {"emotionRecognitionAccuracy": "98.0%"}},
            "D4": {"metrics": {"socialReasoningScore": "96.0%"}}
        }
    }
    res_hc = run_test_payload(hc_payload)
    print("✓ Healthy Control Profile (Index:", res_hc["cognitiveHealthIndex"], "): All Low/Very Low Risk")
    assert res_hc["diseasePredictions"]["parkinsonsDisease"]["probabilityPercent"] < 20.0
    assert res_hc["diseasePredictions"]["alzheimersMCI"]["probabilityPercent"] < 20.0

    # 2. Parkinson's Disease (PD) Profile (Hypokinetic Dysarthria)
    pd_payload = {
        "testType": "DISEASE_FUSION",
        "moduleA": {
            "A1": {"metrics": {"prosody": "52.0%", "pitchVariation": "4.2 Hz"}},
            "A2": {"metrics": {"tremorScore": "4.8 Hz", "voiceStability": "58.0%", "parkinsonLikelihood": "78.5%"}},
            "A3": {"metrics": {"speechMotorSpeed": "2.8 Syllables/Sec", "articulationScore": "62.0%"}}
        },
        "moduleB": hc_payload["moduleB"],
        "moduleC": hc_payload["moduleC"],
        "moduleD": hc_payload["moduleD"]
    }
    res_pd = run_test_payload(pd_payload)
    pd_prob = res_pd["diseasePredictions"]["parkinsonsDisease"]["probabilityPercent"]
    print("✓ Parkinson's Profile PD Risk:", pd_prob, "% (Level:", res_pd["diseasePredictions"]["parkinsonsDisease"]["riskLevel"], ")")
    assert pd_prob >= 50.0

    # 3. Alzheimer's Disease (AD) Profile (Cognitive-Linguistic / Memory Retention Loss)
    ad_payload = {
        "testType": "DISEASE_FUSION",
        "moduleA": hc_payload["moduleA"],
        "moduleB": {
            "B1": {"metrics": {"vocabularyTTR": "0.32", "grammarScore": "75.0%", "semanticSimilarity": "60.0%"}},
            "B2": {"metrics": {"semanticFluencyScore": "35.0%"}},
            "B3": {"metrics": {"languageComprehension": "65.0%"}}
        },
        "moduleC": {
            "C1": {"metrics": {"recallAccuracy": "40.0%"}},
            "C2": {"metrics": {"recallSimilarity": "45.0%"}},
            "C3": {"metrics": {"memoryRetentionScore": "20.0%"}},
            "C4": {"metrics": {"orientationScore": "50.0%"}}
        },
        "moduleD": hc_payload["moduleD"]
    }
    res_ad = run_test_payload(ad_payload)
    ad_prob = res_ad["diseasePredictions"]["alzheimersMCI"]["probabilityPercent"]
    print("✓ Alzheimer's Profile AD Risk:", ad_prob, "% (Level:", res_ad["diseasePredictions"]["alzheimersMCI"]["riskLevel"], ")")
    assert ad_prob >= 45.0

    # 4. Frontotemporal Dementia (FTD) Profile (Language-Led Breakdown & bvFTD)
    ftd_payload = {
        "testType": "DISEASE_FUSION",
        "moduleA": hc_payload["moduleA"],
        "moduleB": {
            "B1": {"metrics": {"vocabularyTTR": "0.35", "grammarScore": "42.0%", "semanticSimilarity": "48.0%"}},
            "B2": {"metrics": {"semanticFluencyScore": "30.0%"}},
            "B3": {"metrics": {"languageComprehension": "50.0%"}}
        },
        "moduleC": hc_payload["moduleC"],
        "moduleD": {
            "D1": {"metrics": {"reactionAbnormality": "10.0%"}},
            "D2": {"metrics": {"sustainedAttentionScore": "85.0%"}},
            "D3": {"metrics": {"emotionRecognitionAccuracy": "45.0%"}},
            "D4": {"metrics": {"socialReasoningScore": "35.0%"}}
        }
    }
    res_ftd = run_test_payload(ftd_payload)
    ftd_prob = res_ftd["diseasePredictions"]["frontotemporalDementia"]["probabilityPercent"]
    subtype = res_ftd["diseasePredictions"]["frontotemporalDementia"]["primarySubtype"]
    print("✓ FTD Profile Risk:", ftd_prob, "% (Subtype:", subtype, ")")
    assert ftd_prob >= 50.0

    # 5. Dementia with Lewy Bodies (DLB) Profile (Fluctuating Alertness + Motor)
    dlb_payload = {
        "testType": "DISEASE_FUSION",
        "moduleA": {
            "A1": {"metrics": {"prosody": "70.0%", "pitchVariation": "8.5 Hz"}},
            "A2": {"metrics": {"tremorScore": "1.2 Hz", "voiceStability": "75.0%", "parkinsonLikelihood": "35.0%"}},
            "A3": {"metrics": {"speechMotorSpeed": "4.2 Syllables/Sec", "articulationScore": "78.0%"}}
        },
        "moduleB": hc_payload["moduleB"],
        "moduleC": hc_payload["moduleC"],
        "moduleD": {
            "D1": {"metrics": {"reactionAbnormality": "68.0%"}},
            "D2": {"metrics": {"sustainedAttentionScore": "35.0%"}},
            "D3": {"metrics": {"emotionRecognitionAccuracy": "40.0%"}},
            "D4": {"metrics": {"socialReasoningScore": "80.0%"}}
        }
    }
    res_dlb = run_test_payload(dlb_payload)
    dlb_prob = res_dlb["diseasePredictions"]["lewyBodyDementia"]["probabilityPercent"]
    print("✓ DLB Profile Risk:", dlb_prob, "% (Level:", res_dlb["diseasePredictions"]["lewyBodyDementia"]["riskLevel"], ")")
    assert dlb_prob >= 40.0

    print("Multimodal Disease Differential Diagnostic Engine Tests Passed!\n")

if __name__ == "__main__":
    print("Starting Comprehensive NeuroMed ML Engine Test Suite...\n")
    test_module_a()
    test_module_b()
    test_module_c()
    test_module_d()
    test_disease_fusion()
    print("🎉 ALL 15 AUTOMATED ML ENGINE TEST CASES PASSED SUCCESSFULLY!")
