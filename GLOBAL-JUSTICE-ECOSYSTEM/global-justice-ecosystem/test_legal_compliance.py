#!/usr/bin/env python3
"""
Legal Compliance Testing Script
Tests all implemented legal compliance features
Author: MiniMax Agent
Version: 1.0.0
"""

import asyncio
import json
import requests
import uuid
from datetime import datetime, timedelta
from typing import Dict, Any

class LegalComplianceTester:
    """Test suite for legal compliance features"""
    
    def __init__(self, base_url: str = "http://localhost:8000", token: str = None):
        self.base_url = base_url
        self.token = token
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {token}" if token else None
        }
    
    def test_compliance_status(self) -> Dict[str, Any]:
        """Test legal compliance status endpoint"""
        print("Testing compliance status...")
        try:
            response = requests.get(f"{self.base_url}/api/legal/compliance/status", headers=self.headers)
            if response.status_code == 200:
                data = response.json()
                print("✅ Compliance status retrieved successfully")
                print(f"   - GDPR requests: {data['data']['gdpr_requests_total']}")
                print(f"   - Recent audits: {data['data']['recent_audits_30_days']}")
                print(f"   - High risk assessments: {data['data']['high_risk_assessments']}")
                return {"success": True, "data": data}
            else:
                print(f"❌ Failed to get compliance status: {response.status_code}")
                return {"success": False, "error": response.text}
        except Exception as e:
            print(f"❌ Error testing compliance status: {e}")
            return {"success": False, "error": str(e)}
    
    def test_gdpr_request(self) -> Dict[str, Any]:
        """Test GDPR data subject request"""
        print("Testing GDPR request...")
        try:
            gdpr_request = {
                "request_type": "access",
                "legal_basis": "Article 15 - Right of access",
                "data_categories": ["user_profile", "case_data", "audit_logs"],
                "processing_purposes": ["legal_obligation", "user_request"],
                "retention_days": 365
            }
            
            response = requests.post(f"{self.base_url}/api/legal/gdpr/request", 
                                   headers=self.headers, json=gdpr_request)
            if response.status_code == 200:
                data = response.json()
                print("✅ GDPR request submitted successfully")
                print(f"   - Request ID: {data['data']['request_id']}")
                print(f"   - Status: {data['data']['status']}")
                return {"success": True, "data": data}
            else:
                print(f"❌ Failed to submit GDPR request: {response.status_code}")
                return {"success": False, "error": response.text}
        except Exception as e:
            print(f"❌ Error testing GDPR request: {e}")
            return {"success": False, "error": str(e)}
    
    def test_audit_trail(self) -> Dict[str, Any]:
        """Test audit trail retrieval"""
        print("Testing audit trail...")
        try:
            params = {
                "limit": 10,
                "date_from": (datetime.utcnow() - timedelta(days=30)).isoformat(),
                "date_to": datetime.utcnow().isoformat()
            }
            
            response = requests.get(f"{self.base_url}/api/legal/audit/trail", 
                                  headers=self.headers, params=params)
            if response.status_code == 200:
                data = response.json()
                audit_trail = data['data']['audit_trail']
                print("✅ Audit trail retrieved successfully")
                print(f"   - Total events: {len(audit_trail)}")
                if audit_trail:
                    latest_event = audit_trail[0]
                    print(f"   - Latest event: {latest_event['event_type']} at {latest_event['timestamp']}")
                return {"success": True, "data": data}
            else:
                print(f"❌ Failed to retrieve audit trail: {response.status_code}")
                return {"success": False, "error": response.text}
        except Exception as e:
            print(f"❌ Error testing audit trail: {e}")
            return {"success": False, "error": str(e)}
    
    def test_liability_assessment(self) -> Dict[str, Any]:
        """Test professional liability assessment"""
        print("Testing liability assessment...")
        try:
            assessment_data = {
                "professional_role": "judge",
                "case_id": f"case_{uuid.uuid4().hex[:8]}",
                "assessment_type": "case_risk_assessment",
                "case_data": {
                    "case_complexity": 0.8,
                    "media_attention": 0.6,
                    "controversial_decision": 0.7,
                    "time_pressure": 0.5,
                    "precedent_setting": 0.9
                }
            }
            
            response = requests.post(f"{self.base_url}/api/legal/liability/assess",
                                   headers=self.headers, json=assessment_data)
            if response.status_code == 200:
                data = response.json()
                print("✅ Liability assessment created successfully")
                print(f"   - Risk score: {data['data']['risk_score']:.3f}")
                print(f"   - Risk level: {data['data']['risk_level']}")
                print(f"   - Insurance required: {data['data']['insurance_required']}")
                print(f"   - Recommendations: {len(data['data']['mitigation_recommendations'])}")
                return {"success": True, "data": data}
            else:
                print(f"❌ Failed to create liability assessment: {response.status_code}")
                return {"success": False, "error": response.text}
        except Exception as e:
            print(f"❌ Error testing liability assessment: {e}")
            return {"success": False, "error": str(e)}
    
    def test_retention_processing(self) -> Dict[str, Any]:
        """Test data retention processing"""
        print("Testing retention processing...")
        try:
            response = requests.post(f"{self.base_url}/api/legal/retention/process",
                                   headers=self.headers)
            if response.status_code == 200:
                data = response.json()
                print("✅ Retention queue processed successfully")
                print(f"   - Notifications sent: {data['data']['notifications_sent']}")
                print(f"   - Deletions scheduled: {data['data']['deletions_scheduled']}")
                print(f"   - Archivals scheduled: {data['data']['archivals_scheduled']}")
                return {"success": True, "data": data}
            else:
                print(f"❌ Failed to process retention queue: {response.status_code}")
                return {"success": False, "error": response.text}
        except Exception as e:
            print(f"❌ Error testing retention processing: {e}")
            return {"success": False, "error": str(e)}
    
    def test_evidence_registration(self) -> Dict[str, Any]:
        """Test evidence registration (requires file upload)"""
        print("Testing evidence registration...")
        try:
            # Create a test file
            test_file_content = b"This is a test evidence file for chain of custody testing."
            files = {'file': ('test_evidence.txt', test_file_content, 'text/plain')}
            
            evidence_data = {
                "case_id": f"case_{uuid.uuid4().hex[:8]}",
                "evidence_type": "document",
                "description": "Test evidence for chain of custody verification",
                "metadata": json.dumps({"test": True, "purpose": "compliance_testing"})
            }
            
            response = requests.post(f"{self.base_url}/api/legal/evidence/register",
                                   headers=self.headers, data=evidence_data, files=files)
            if response.status_code == 200:
                data = response.json()
                print("✅ Evidence registered successfully")
                print(f"   - Evidence ID: {data['data']['evidence_id']}")
                print(f"   - Original filename: {data['data']['original_filename']}")
                return {"success": True, "data": data, "evidence_id": data['data']['evidence_id']}
            else:
                print(f"❌ Failed to register evidence: {response.status_code}")
                return {"success": False, "error": response.text}
        except Exception as e:
            print(f"❌ Error testing evidence registration: {e}")
            return {"success": False, "error": str(e)}
    
    def test_custody_certificate(self, evidence_id: str) -> Dict[str, Any]:
        """Test custody certificate generation"""
        print(f"Testing custody certificate for evidence {evidence_id}...")
        try:
            response = requests.get(f"{self.base_url}/api/legal/custody/certificate/{evidence_id}",
                                  headers=self.headers)
            if response.status_code == 200:
                data = response.json()
                certificate = data['data']
                print("✅ Custody certificate generated successfully")
                print(f"   - Certificate ID: {certificate['certificate_id']}")
                print(f"   - Evidence type: {certificate['evidence_type']}")
                print(f"   - Timeline events: {len(certificate['custody_timeline'])}")
                print(f"   - Integrity status: {certificate['integrity_status']}")
                return {"success": True, "data": data}
            else:
                print(f"❌ Failed to generate custody certificate: {response.status_code}")
                return {"success": False, "error": response.text}
        except Exception as e:
            print(f"❌ Error testing custody certificate: {e}")
            return {"success": False, "error": str(e)}
    
    def run_all_tests(self) -> Dict[str, Any]:
        """Run all legal compliance tests"""
        print("="*60)
        print("🧪 LEGAL COMPLIANCE TESTING SUITE")
        print("="*60)
        
        results = {
            "compliance_status": self.test_compliance_status(),
            "gdpr_request": self.test_gdpr_request(),
            "audit_trail": self.test_audit_trail(),
            "liability_assessment": self.test_liability_assessment(),
            "retention_processing": self.test_retention_processing(),
            "evidence_registration": self.test_evidence_registration()
        }
        
        # Test custody certificate if evidence was registered
        if results["evidence_registration"]["success"]:
            evidence_id = results["evidence_registration"]["evidence_id"]
            results["custody_certificate"] = self.test_custody_certificate(evidence_id)
        
        # Summary
        print("\n" + "="*60)
        print("📊 TEST RESULTS SUMMARY")
        print("="*60)
        
        passed = sum(1 for result in results.values() if result["success"])
        total = len(results)
        
        for test_name, result in results.items():
            status = "✅ PASS" if result["success"] else "❌ FAIL"
            print(f"{test_name.replace('_', ' ').title():<25} {status}")
        
        print(f"\nOverall: {passed}/{total} tests passed ({passed/total*100:.1f}%)")
        
        if passed == total:
            print("\n🎉 ALL LEGAL COMPLIANCE TESTS PASSED!")
            print("The system is ready for production deployment.")
        else:
            print(f"\n⚠️  {total-passed} tests failed. Please review the errors above.")
        
        return results

def main():
    """Main testing function"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Legal Compliance Testing Suite")
    parser.add_argument("--url", default="http://localhost:8000", help="API base URL")
    parser.add_argument("--token", help="Authentication token")
    parser.add_argument("--test", choices=["all", "compliance", "gdpr", "audit", "liability", "retention", "evidence"], 
                       default="all", help="Specific test to run")
    
    args = parser.parse_args()
    
    tester = LegalComplianceTester(base_url=args.url, token=args.token)
    
    if args.test == "all":
        tester.run_all_tests()
    elif args.test == "compliance":
        tester.test_compliance_status()
    elif args.test == "gdpr":
        tester.test_gdpr_request()
    elif args.test == "audit":
        tester.test_audit_trail()
    elif args.test == "liability":
        tester.test_liability_assessment()
    elif args.test == "retention":
        tester.test_retention_processing()
    elif args.test == "evidence":
        result = tester.test_evidence_registration()
        if result["success"]:
            tester.test_custody_certificate(result["evidence_id"])

if __name__ == "__main__":
    main()