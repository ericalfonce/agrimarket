import os
import sys
import types
import unittest

os.environ.setdefault("SECRET_KEY", "test-secret-key-that-is-long-enough")
if "psycopg2" not in sys.modules:
    psycopg2_stub = types.ModuleType("psycopg2")
    psycopg2_stub.connect = lambda *args, **kwargs: None
    sys.modules["psycopg2"] = psycopg2_stub

from app import app


class AppSmokeTests(unittest.TestCase):
    def setUp(self):
        app.config.update(TESTING=True)
        self.client = app.test_client()

    def test_health(self):
        response = self.client.get("/healthz")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["status"], "ok")
        self.assertEqual(response.headers["X-Content-Type-Options"], "nosniff")

    def test_ai_requires_authentication(self):
        response = self.client.post("/api/ai/market-insight", json={})
        self.assertEqual(response.status_code, 401)


if __name__ == "__main__":
    unittest.main()
