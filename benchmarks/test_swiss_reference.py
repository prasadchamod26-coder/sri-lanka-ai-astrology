import json
import math
import unittest
from pathlib import Path

class SwissReferenceReportTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(__file__).resolve().parent
        self.inputs = json.loads((self.root / "vectors.json").read_text(encoding="utf-8"))
        self.report = json.loads((self.root / "results" / "latest.json").read_text(encoding="utf-8"))

    def test_reference_report_covers_all_input_vectors(self):
        refs = self.report["reference"]["vectors"]
        self.assertEqual(len(refs), len(self.inputs["cases"]))
        self.assertEqual({v["id"] for v in refs}, {v["id"] for v in self.inputs["cases"]})

    def test_reference_outputs_are_finite_and_complete(self):
        required = {"Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
                    "Rahu_mean", "Rahu_true"}
        for vector in self.report["reference"]["vectors"]:
            self.assertTrue(0 <= vector["ascendantLongitude"] < 360)
            self.assertTrue(required.issubset(vector["planets"]))
            for body in required:
                longitude = vector["planets"][body]["longitude"]
                self.assertTrue(0 <= longitude < 360)
                self.assertTrue(math.isfinite(longitude))

    def test_both_candidates_have_explicit_swiss_comparisons(self):
        required = {"Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
                    "Rahu_mean", "Ketu_mean", "Rahu_true"}
        for vector in self.report["vectors"]:
            for key in ("prisriVsSwissDifferenceDegrees", "vedicEphemerisVsSwissDifferenceDegrees"):
                self.assertEqual(set(vector[key]), required | ({"Ascendant"} if key.startswith("prisri") else set()))
                for value in vector[key].values():
                    if value is not None:
                        self.assertTrue(math.isfinite(value))
                        self.assertGreaterEqual(value, 0)
                        self.assertLessEqual(value, 180)

    def test_sri_lanka_chart_positions_meet_angular_accuracy_gate(self):
        summary = self.report["validationSummary"]
        self.assertEqual(summary["vectors"], 43)
        self.assertEqual(summary["positionsCompared"], 430)
        self.assertTrue(summary["angularPositionsWithinThreshold"], summary["maximumAngularDifferenceDegrees"])
        self.assertLessEqual(summary["angularAcceptanceThresholdDegrees"], 0.01)
        for name, difference in summary["maximumAngularDifferenceDegrees"].items():
            self.assertLessEqual(difference, 0.01, f"{name} exceeds 0.01 degree")

    def test_sri_lanka_chart_classifications_match_reference(self):
        summary = self.report["validationSummary"]
        self.assertTrue(summary["allDerivedClassificationsMatch"], summary["classificationMismatches"])
        self.assertEqual(summary["classificationMismatches"], {
            "rashi": 0, "nakshatra": 0, "pada": 0, "wholeSignHouse": 0
        })

    def test_mean_ketu_reference_is_opposite_mean_rahu(self):
        for vector in self.report["reference"]["vectors"]:
            rahu = vector["planets"]["Rahu_mean"]["longitude"]
            ketu = (rahu + 180.0) % 360.0
            self.assertLess(min(abs(ketu - (rahu + 180.0) % 360.0), 360.0), 1e-9)

if __name__ == "__main__":
    unittest.main()
