"""Re-score stored predictions, including detection failures as abstentions."""
from pathlib import Path
from string import ascii_uppercase
import csv
from sklearn.metrics import precision_recall_fscore_support, confusion_matrix

base = Path(__file__).resolve().parent / "results"
with (base / "alphabet-check.csv").open(encoding="utf-8-sig") as source:
    rows = list(csv.DictReader(source))
letters = list(ascii_uppercase)
targets = [r["target"] for r in rows]
predictions = [r["predicted"] if r["outcome"] in ("correct", "wrong") and r["predicted"] in letters else "reject" for r in rows]
labels = letters + ["reject"]
matrix = confusion_matrix(targets, predictions, labels=labels)
with (base / "letter-audit.csv").open("w", newline="") as dest:
    output = csv.writer(dest)
    output.writerow(["actual"] + labels)
    output.writerows([label, *row] for label, row in zip(letters, matrix))
precision, recall, f1, _ = precision_recall_fscore_support(targets, predictions, labels=letters, average="macro", zero_division=0)
print("Outcomes", {v:sum(r["outcome"] == v for r in rows) for v in set(r["outcome"] for r in rows)})
print(f"N={len(rows)} correct={matrix.trace()} accuracy={matrix.trace()/len(rows):.4f} rejected={predictions.count('reject')/len(rows):.4f}")
print(f"Macro precision={precision:.4f} recall={recall:.4f} F1={f1:.4f}")

