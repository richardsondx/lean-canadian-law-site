import sqlite3
import unittest
import building_gates as gates

author=dict(login="author",id=1)
reviewer=dict(login="reviewer",id=2)
fire="nbc-part3-fire-protection"
spatial="nbc-part9-spatial-separation"
permit="tor-ch363-building-permits"
zone="tor-zoning-height-setbacks"
fees="tor-dc-ch415"

class Path(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)

    def call(self,task,action,level="text",answer=""):
        return gates.run(self.db,dict(id=task,action=action,layer=level,name="@me",answer=answer),author,None)

    def finish(self,task):
        for i,level in enumerate(gates.LEVELS):
            self.assertEqual(self.call(task,"read")["level"],level)
            self.call(task,"claim",level)
            with self.assertRaises(ValueError):
                self.call(task,"claim",level)
            entry=self.call(task,"submit",level,"https://example.org/test\nFixture for isolated tests only")["work"]
            digest=entry["digest"]
            self.assertEqual(self.call(task,"read")["level"],level)
            with self.assertRaises(ValueError):
                gates.accept(self.db,task,level,digest,author)
            with self.assertRaises(ValueError):
                gates.accept(self.db,task,level,"stale",reviewer)
            gates.accept(self.db,task,level,digest,reviewer,1 if i==1 else None)
        self.assertIsNone(self.call(task,"read")["level"])

    def test_provincial(self):
        self.assertEqual(len({t["slug"] for t in gates.PROVINCIAL}),7)
        for t in gates.PROVINCIAL:
            key = t["id"]
            with self.assertRaises(ValueError):
                self.call(key,"claim","rules")
            self.finish(key)
            self.assertEqual(len(gates.snapshot(self.db)[key]["accepted"]),4)

    def test_preserve_when_prerequisite_added(self):
        self.finish(fire)
        self.finish(spatial)
        self.call(permit,"claim")
        self.db.execute("DELETE FROM challenge WHERE task=?", (fire,))
        self.assertTrue(gates.snapshot(self.db)[permit]["blockers"])
        submission=self.call(permit,"submit","text","https://example.org/test\nFixture for isolated tests only")
        gates.accept(self.db,permit,"text",submission["work"]["digest"],reviewer)
        self.assertEqual(len(gates.snapshot(self.db)[permit]["accepted"]),1)
        with self.assertRaises(ValueError):
            self.call(permit,"claim","rules")

    def test_shared_national_prerequisites(self):
        before = gates.snapshot(self.db)
        self.call(spatial, "claim")
        self.finish(fire)
        halfway = gates.snapshot(self.db)
        self.assertEqual(halfway[spatial]["work"]["name"], author["login"])
        self.assertFalse(any(v["next"] and not before[k]["next"] for k, v in halfway.items()))
        self.call(spatial, "release")
        self.finish(spatial)
        after = gates.snapshot(self.db)
        self.assertEqual(after[fire], halfway[fire])
        self.assertEqual({k for k, v in after.items() if v["next"] and not before[k]["next"]}, {
            "tor-obc-part9-spatial-separation", "tor-obc-part3-inherited",
            permit, "ott-building-permits", "van-vbbl-egress",
        })
        for task in gates.PROVINCIAL:
            key = task["id"]
            self.assertEqual(before[key], after[key])

    def test_unlock(self):
        with self.assertRaises(ValueError):
            self.call(fire,"claim","rules")
        with self.assertRaises(ValueError):
            self.call(gates.PILOT["id"],"claim","rules")
        self.finish(fire)
        with self.assertRaises(ValueError):
            self.call(permit,"claim")
        self.finish(spatial)
        self.finish(permit)
        self.finish("tor-obc-part9-spatial-separation")
        with self.assertRaises(ValueError):
            self.call(zone,"claim")
        self.finish("tor-obc-part3-inherited")
        self.finish(zone)
        self.assertIsNone(self.call("ott-zoning-2008-250","read")["level"])
        self.assertIsNone(self.call("cal-land-use-1p2007","read")["level"])
        self.assertTrue(gates.snapshot(self.db)["van-zoning-density"]["blockers"])
        self.assertFalse(gates.snapshot(self.db)[gates.PILOT["id"]]["blockers"])
        self.finish("tor-green-roof-ch492")
        self.assertIsNone(self.call(fees,"read")["level"])
        self.finish("tor-trees-ch813")
        self.assertEqual(self.call(fees,"read")["level"],"text")

if __name__=="__main__":
    unittest.main()
