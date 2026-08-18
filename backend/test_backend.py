import unittest
import json
import os
from app import create_app
from db import init_db, execute_query

class PFMSBackendTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()

    def test_health_check(self):
        res = self.client.get('/api/health')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data['status'], 'healthy')

    def test_user_login_demo(self):
        res = self.client.post('/api/auth/login', json={
            'email': 'user@pfms.com',
            'password': 'user123'
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIn('token', data)

    def test_ai_analysis_endpoint(self):
        # Login first
        login_res = self.client.post('/api/auth/login', json={
            'email': 'user@pfms.com',
            'password': 'user123'
        })
        token = login_res.get_json()['token']

        res = self.client.get('/api/ai/analysis', headers={
            'Authorization': f'Bearer {token}'
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIn('predictions', data)
        self.assertIn('anomalies', data)
        self.assertIn('insights', data)
        print("[TEST SUCCESS] AI Analysis Endpoint returned valid predictions & anomaly scores!")

if __name__ == '__main__':
    unittest.main()
