"""Run event handlers without network or live claims."""
import json
import unittest
from unittest.mock import patch
from pathlib import Path
import regional_route as route
import claim_catalog

ROOT = Path(__file__).resolve().parents[2]

class Routes(unittest.TestCase):
    def test_catalog(self):
        tasks=claim_catalog.catalog()
        self.assertEqual(json.loads((ROOT/"federal-claim-preview/docs/claim-catalog.json").read_text()), tasks)
        repos=[*ROOT.glob("provincial-repos/lean-*-law"),*ROOT.glob("municipal-repos/lean-*-law")]
        self.assertEqual(len(repos),8)
        for repo in repos:
            self.assertEqual((repo/"tools/regional_route.py").read_bytes(), Path(route.__file__).read_bytes())
            ids=json.loads((repo/"docs/claim-ids.json").read_text())
            self.assertTrue(ids)
            self.assertEqual(sorted(ids), sorted(k for k,v in tasks.items() if v["repo"]==repo.name))
            self.assertIn("regional_route.py --apply",(repo/".github/workflows/claim-route.yml").read_text())
            row=dict(title="Claim: "+ids[0],state="open",number=42,updated_at="now")
            event=dict(issue=row,action="opened")
            with patch.object(route,"api",side_effect=[row,[[]],row,{},{}]) as api:
                self.assertEqual(route.redirect(event,ids,True),"central")
                self.assertIn("state=closed",api.call_args_list[3].args)
            with patch.object(route,"api",side_effect=[row,[[dict(title="Existing draft",body="Closes #42",head=dict(ref="draft"))]]]) as api:
                self.assertIsNone(route.redirect(event,ids,True))
                self.assertEqual(api.call_count,2)
            with patch.object(route,"api") as api:
                route.redirect(dict(event,action="edited"),ids,True)
                route.redirect(dict(event,issue=dict(row,title="Defect: "+ids[0])),ids,True)
                api.assert_not_called()

if __name__=="__main__":
    unittest.main()
