import json
import unittest
from pathlib import Path

class SwissReferenceReportTests(unittest.TestCase):
    def test_reference_report_covers_all_input_vectors(self):
        root = Path(__file__).resolve().parent
        inputs = json.loads((root / "vectors.json").read_text(encoding="utf-8"))
        report = json.loads((root / "results" / "latest.json").read_text(encoding="utf-8"))
        self.assertEqual(len(report["reference"]["vectors"]), len(inputs["cases"]))
        self.assertEqual({v["id"] for v in report["reference"]["vectors"]},
                         {v["id"] for v in inputs["cases"]})

    def test_reference_outputs_are_finite_and_complete(self):
        root = Path(__file__).resolve().parent
        report = json.loads((root / "results" / "latest.json").read_text(encoding="utf-8"))
        required = {"Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
                    "Rahu_mean", "Rahu_true"}
        for vector in report["reference"]["vectors"]:
            self.assertTrue(0 <= vector["ascendantLongitude"] < 360)
            self.assertTrue(required.issubset(vector["planets"]))
            for body in required:
                longitude = vector["planets"][body]["longitude"]
                self.assertTrue(0 <= longitude < 360)
                self.assertTrue(abs(longitude) < float("inf"))

if __name__ == "__main__":
    unittest.main()
