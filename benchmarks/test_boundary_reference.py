import json, unittest
from pathlib import Path

class BoundaryReferenceTests(unittest.TestCase):
    def test_candidate_boundary_events_match_swiss_reference(self):
        path = Path(__file__).resolve().parent / "results" / "boundary-reference.json"
        report = json.loads(path.read_text(encoding="utf-8"))
        self.assertGreater(report["eventsChecked"], 0)
        self.assertEqual(report["failed"], 0, report)
        self.assertTrue(report["allPassed"])
        self.assertEqual(report["passed"], report["eventsChecked"])

if __name__ == "__main__":
    unittest.main()
