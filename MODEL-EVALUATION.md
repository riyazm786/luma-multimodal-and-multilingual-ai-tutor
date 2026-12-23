# Model evaluation • 26PB73

## Letter classifier

Run `python audit_letters.py` with the demo environment. It reads the shipped RealSign evaluation predictions in results/alphabet-check.csv and writes results/letter-audit.csv. Rows are actual A–Z, columns are predicted A–Z plus reject. This is a rescore of stored predictions. No images were newly captured or classified.

| Measure | Stored test candidates |
| --- | ---: |
| Evaluated | 3,881 |
| Correct | 3,059 |
| Wrong accepted | 153 |
| Missed detection or decode | 398 |
| Below threshold | 271 |
| Accuracy including misses | 78.82% |
| Rejection including misses | 17.24% |
| Macro precision | 95.79% |
| Macro recall | 80.10% |
| Macro F1 | 85.96% |

Macro averages treat each letter equally. Misses and uncertain outputs count against recall. Precision measures accepted predictions. The reported softmax score is uncalibrated. The browser uses a 0.72 cutoff on averaged mirrored scores. Temporal checks are separate from still-image scoring.

The original training script uses MediaPipe landmarks, a normalized 85-value representation, mirrored examples and a scikit-learn multilayer perceptron. Original split and hash exclusions are documented in START-HERE.md. Signer overlap and near duplicates remain possible. No raw signer-independent validation was available here. Preserve letter-model.json until new consenting signers, lighting conditions and devices can be held out by group. Calibrate on validation subjects and report false activations per minute on untouched test sessions.

## Topic matching and retrieval

train_topics.py uses authored English examples and character trigram TF-IDF with cosine similarity. results/topics.json records the calibration and synthetic test prompts. The browser regression compares all 20 predictions with the stored reference. The original reported 9/10 topic hits and 10/10 unrelated rejections are historical development results. These do not evaluate generated answers.

Chapter search ranks sentences by distinct query-term overlap and returns up to two page-labelled passages. Test with unrelated and paraphrased queries before making retrieval quality claims. No fresh classroom study, GPU training, fine-tuning, live provider benchmark or webcam accuracy measurement was performed. See TEST-RESULTS.md for release evidence.
