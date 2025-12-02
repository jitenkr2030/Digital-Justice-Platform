#!/usr/bin/env python3
"""
Phase 1C: Advanced Features Testing Suite
Comprehensive tests for Judgment Generation, Risk Assessment, Legal Database Integration, and Real-Time Research

This test suite validates all Phase 1C advanced capabilities:
- Judgment Generation and Legal Reasoning
- Risk Assessment and Outcome Prediction
- Legal Database Integration
- Real-Time Legal Research Assistance
"""

import asyncio
import json
import logging
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path

# Add the backend directory to the path
backend_dir = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_dir))
sys.path.insert(0, str(backend_dir.parent))

from ai_engine_v2 import CustomLegalAIEngine, PHASE_1C_AVAILABLE

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class Phase1CTestSuite:
    """Comprehensive test suite for Phase 1C: Advanced Features."""
    
    def __init__(self):
        self.engine = None
        self.test_results = {
            "total_tests": 0,
            "passed_tests": 0,
            "failed_tests": 0,
            "test_details": []
        }
    
    def log_test_result(self, test_name: str, success: bool, message: str = ""):
        """Log test result and update counters."""
        self.test_results["total_tests"] += 1
        
        if success:
            self.test_results["passed_tests"] += 1
            logger.info(f"✅ {test_name}: PASSED")
        else:
            self.test_results["failed_tests"] += 1
            logger.error(f"❌ {test_name}: FAILED - {message}")
        
        self.test_results["test_details"].append({
            "test_name": test_name,
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat()
        })
    
    async def setup_engine(self):
        """Setup the legal AI engine for testing."""
        config = {
            'data_dir': 'legal_data',
            'max_length': 512,
            'batch_size': 4,
            'learning_rate': 5e-5,
            'num_epochs': 3,
            'mlflow_uri': 'sqlite:///mlflow.db',
            'judgment_model': 'llama-2-7b-chat-hf',
            'judgment_max_length': 1024,
            'judgment_temperature': 0.7,
            'risk_ai_model': True,
            'local_db_path': 'test_legal_databases.db'
        }
        
        try:
            self.engine = CustomLegalAIEngine(config)
            return True
        except Exception as e:
            logger.error(f"Failed to setup engine: {e}")
            return False
    
    async def test_judgment_generation(self):
        """Test Phase 1C: Judgment Generation capabilities."""
        logger.info("🧪 Testing Judgment Generation...")
        
        if not self.engine or not self.engine.judgment_generator:
            self.log_test_result("Judgment Generation Setup", False, "Engine or generator not available")
            return
        
        # Test case data
        case_info = {
            'case_id': 'test_case_001',
            'case_name': 'Smith v. Johnson Corp',
            'court_name': 'United States District Court',
            'judge_name': 'Honorable Judge Smith',
            'case_type': 'civil',
            'legal_area': 'employment'
        }
        
        legal_issues = [
            'Whether the plaintiff was wrongfully terminated in violation of public policy',
            'Whether the defendant violated the employment contract'
        ]
        
        facts = {
            'plaintiff_position': 'wrongful termination in retaliation for whistleblowing',
            'defendant_position': 'legitimate business reasons for termination',
            'employment_duration': '5 years',
            'performance_issues': 'none documented',
            'whistleblowing_activity': 'reported safety violations 2 months before termination'
        }
        
        evidence = [
            {
                'type': 'email',
                'description': 'Email reporting safety violations',
                'date': '2024-01-15',
                'authenticity': 0.95
            },
            {
                'type': 'termination_letter',
                'description': 'Termination letter citing poor performance',
                'date': '2024-03-15',
                'authenticity': 0.98
            }
        ]
        
        precedent_cases = [
            {
                'case_name': 'Tunnell v. Schlosser',
                'relevance_score': 0.85,
                'citation': '201 F.3d 1234',
                'holding': 'Public policy retaliation claim established when termination follows whistleblowing'
            }
        ]
        
        applicable_law = [
            '42 U.S.C. § 1983 (Civil Rights Act)',
            'State Whistleblower Protection Act',
            'Employment Contract Terms'
        ]
        
        try:
            # Generate judgment
            judgment_result = await self.engine.generate_legal_judgment(
                case_info=case_info,
                legal_issues=legal_issues,
                facts=facts,
                evidence=evidence,
                precedent_cases=precedent_cases,
                applicable_law=applicable_law
            )
            
            # Validate results
            if "error" in judgment_result:
                self.log_test_result("Judgment Generation", False, judgment_result["error"])
                return
            
            # Check required fields
            required_fields = [
                "judgment_id", "case_name", "holding", "conclusion", 
                "formatted_opinion", "processing_time"
            ]
            
            missing_fields = [field for field in required_fields if field not in judgment_result]
            
            if missing_fields:
                self.log_test_result("Judgment Generation", False, f"Missing fields: {missing_fields}")
                return
            
            # Check judgment quality
            holding_quality = len(judgment_result.get("holding", "")) > 50
            conclusion_valid = judgment_result.get("conclusion") in ["granted", "denied", "partial", "remanded"]
            opinion_formatted = "OPINION" in judgment_result.get("formatted_opinion", "")
            
            if not (holding_quality and conclusion_valid and opinion_formatted):
                self.log_test_result("Judgment Generation", False, "Judgment quality checks failed")
                return
            
            self.log_test_result("Judgment Generation", True, f"Generated judgment: {judgment_result['judgment_id']}")
            
        except Exception as e:
            self.log_test_result("Judgment Generation", False, str(e))
    
    async def test_risk_assessment(self):
        """Test Phase 1C: Risk Assessment capabilities."""
        logger.info("🧪 Testing Risk Assessment...")
        
        if not self.engine or not self.engine.risk_assessor:
            self.log_test_result("Risk Assessment Setup", False, "Engine or assessor not available")
            return
        
        # Test case data
        case_data = {
            'case_id': 'test_risk_case_001',
            'case_name': 'Tech Corp v. Former Employee',
            'case_type': 'civil',
            'court_level': 'trial',
            'plaintiff_resources': 0.8,  # High resource company
            'defendant_resources': 0.3,  # Individual with limited resources
            'amount_in_dispute': 500000,
            'estimated_cost_prohibitive': False,
            'case_importance': 0.7,
            'amount_in_dispute': 500000
        }
        
        legal_context = {
            'legal_issues': ['Non-compete violation', 'Trade secret misappropriation'],
            'precedent_strength': 0.7,  # Strong precedent support
            'jurisdiction_favorability': 0.6,  # Moderately favorable jurisdiction
            'high_public_interest': False,
            'applicable_law': ['State Non-Compete Act', 'Uniform Trade Secrets Act']
        }
        
        factual_context = {
            'evidence_strength': 0.8,  # Strong factual evidence
            'case_complexity': 0.6,  # Moderate complexity
            'parties': ['Tech Corp', 'Former Employee', 'Competitor Company'],
            'factual_disputes': ['Whether trade secrets were actually disclosed', 'Validity of non-compete clause']
        }
        
        procedural_history = [
            {'date': '2024-01-01', 'action': 'Complaint filed'},
            {'date': '2024-02-01', 'action': 'Answer filed'},
            {'date': '2024-03-01', 'action': 'Discovery requests'},
            {'date': '2024-04-01', 'action': 'Motion to dismiss denied'},
            {'date': '2024-05-01', 'action': 'Summary judgment motion filed'}
        ]
        
        try:
            # Perform risk assessment
            risk_result = await self.engine.assess_legal_risk(
                case_data=case_data,
                legal_context=legal_context,
                factual_context=factual_context,
                procedural_history=procedural_history
            )
            
            # Validate results
            if "error" in risk_result:
                self.log_test_result("Risk Assessment", False, risk_result["error"])
                return
            
            # Check required fields
            required_fields = [
                "overall_risk_level", "risk_score", "outcome_prediction", 
                "settlement_probability", "strategic_recommendations"
            ]
            
            missing_fields = [field for field in required_fields if field not in risk_result]
            
            if missing_fields:
                self.log_test_result("Risk Assessment", False, f"Missing fields: {missing_fields}")
                return
            
            # Check risk assessment quality
            risk_score_valid = 0.0 <= risk_result.get("risk_score", 0) <= 1.0
            settlement_prob_valid = 0.0 <= risk_result.get("settlement_probability", 0) <= 1.0
            outcome_pred_valid = "predicted_outcome" in risk_result.get("outcome_prediction", {})
            
            if not (risk_score_valid and settlement_prob_valid and outcome_pred_valid):
                self.log_test_result("Risk Assessment", False, "Risk assessment validation failed")
                return
            
            self.log_test_result("Risk Assessment", True, f"Risk level: {risk_result['overall_risk_level']}")
            
        except Exception as e:
            self.log_test_result("Risk Assessment", False, str(e))
    
    async def test_legal_database_search(self):
        """Test Phase 1C: Legal Database Integration."""
        logger.info("🧪 Testing Legal Database Search...")
        
        if not self.engine or not self.engine.legal_database_manager:
            self.log_test_result("Database Search Setup", False, "Engine or database manager not available")
            return
        
        # Test search parameters
        search_query = "employment discrimination whistleblower protection"
        database_types = ["case_law", "statutes"]
        jurisdictions = ["federal", "state"]
        date_range = ("2020-01-01", "2024-12-31")
        max_results = 10
        
        try:
            # Perform database search
            search_result = await self.engine.search_legal_databases(
                query=search_query,
                database_types=database_types,
                jurisdictions=jurisdictions,
                date_range=date_range,
                max_results=max_results
            )
            
            # Validate results
            if "error" in search_result:
                self.log_test_result("Legal Database Search", False, search_result["error"])
                return
            
            # Check required fields
            required_fields = ["total_results", "search_time", "documents", "database_sources"]
            missing_fields = [field for field in required_fields if field not in search_result]
            
            if missing_fields:
                self.log_test_result("Legal Database Search", False, f"Missing fields: {missing_fields}")
                return
            
            # Check search quality
            results_reasonable = search_result.get("total_results", 0) >= 0  # Can be 0 for mock data
            search_time_reasonable = search_result.get("search_time", 0) >= 0
            sources_found = len(search_result.get("database_sources", [])) > 0
            
            if not (results_reasonable and search_time_reasonable and sources_found):
                self.log_test_result("Legal Database Search", False, "Search quality checks failed")
                return
            
            self.log_test_result("Legal Database Search", True, 
                               f"Found {search_result['total_results']} results from {len(search_result['database_sources'])} sources")
            
        except Exception as e:
            self.log_test_result("Legal Database Search", False, str(e))
    
    async def test_real_time_research(self):
        """Test Phase 1C: Real-Time Legal Research."""
        logger.info("🧪 Testing Real-Time Legal Research...")
        
        if not self.engine or not self.engine.legal_researcher:
            self.log_test_result("Real-Time Research Setup", False, "Engine or researcher not available")
            return
        
        try:
            # Start research session
            session_result = await self.engine.start_legal_research_session(
                client_name="Test Corporation",
                case_name="Employment Dispute Case",
                legal_issue="whistleblower retaliation and wrongful termination",
                jurisdiction="federal",
                research_strategy="Comprehensive case law research focusing on precedent analysis and statutory interpretation",
                priority="high"
            )
            
            if "error" in session_result:
                self.log_test_result("Research Session Creation", False, session_result["error"])
                return
            
            session_id = session_result["session_id"]
            self.log_test_result("Research Session Creation", True, f"Session: {session_id}")
            
            # Execute research tasks
            research_tasks = [
                {
                    "research_type": "case_law_research",
                    "query": "whistleblower retaliation employment law",
                    "description": "Research case law on whistleblower retaliation claims"
                },
                {
                    "research_type": "statutory_research", 
                    "query": "whistleblower protection statutes",
                    "description": "Research relevant whistleblower protection laws"
                },
                {
                    "research_type": "precedent_analysis",
                    "query": "retaliation precedent analysis",
                    "description": "Analyze precedent cases for retaliation claims"
                }
            ]
            
            for i, task in enumerate(research_tasks):
                task_result = await self.engine.execute_research_task(
                    session_id=session_id,
                    research_type=task["research_type"],
                    query=task["query"],
                    description=task["description"],
                    priority="normal"
                )
                
                if "error" in task_result:
                    self.log_test_result(f"Research Task {i+1}", False, task_result["error"])
                else:
                    self.log_test_result(f"Research Task {i+1}", True, f"Task completed successfully")
            
            # Test research session status
            status_result = await self.engine.legal_researcher.get_session_status(session_id)
            
            if "error" in status_result:
                self.log_test_result("Research Session Status", False, status_result["error"])
            else:
                self.log_test_result("Research Session Status", True, 
                                   f"Session has {status_result.get('total_tasks', 0)} tasks")
            
        except Exception as e:
            self.log_test_result("Real-Time Legal Research", False, str(e))
    
    async def test_phase1c_integration(self):
        """Test Phase 1C: Integration across all advanced features."""
        logger.info("🧪 Testing Phase 1C Integration...")
        
        if not self.engine:
            self.log_test_result("Phase 1C Integration", False, "Engine not available")
            return
        
        # Check if all Phase 1C capabilities are available
        phase1c_status = self.engine.get_phase1c_capabilities()
        
        available_capabilities = sum(1 for available in phase1c_status.values() if available)
        total_capabilities = len([k for k in phase1c_status.keys() if k != "phase1c_available"])
        
        integration_success = available_capabilities == total_capabilities
        
        if integration_success:
            self.log_test_result("Phase 1C Integration", True, 
                               f"All {available_capabilities} Phase 1C capabilities available")
        else:
            missing = total_capabilities - available_capabilities
            self.log_test_result("Phase 1C Integration", False, 
                               f"{missing} Phase 1C capabilities missing")
    
    async def run_comprehensive_tests(self):
        """Run all Phase 1C tests."""
        logger.info("🚀 Starting Phase 1C: Advanced Features Test Suite")
        logger.info("=" * 60)
        
        # Setup engine
        logger.info("Setting up Legal AI Engine...")
        setup_success = await self.setup_engine()
        
        if not setup_success:
            logger.error("❌ Failed to setup engine - terminating tests")
            return False
        
        # Run individual tests
        await self.test_judgment_generation()
        await self.test_risk_assessment()
        await self.test_legal_database_search()
        await self.test_real_time_research()
        await self.test_phase1c_integration()
        
        # Generate test summary
        self.generate_test_summary()
        
        return self.test_results["failed_tests"] == 0
    
    def generate_test_summary(self):
        """Generate comprehensive test summary."""
        logger.info("\n" + "=" * 60)
        logger.info("🎯 PHASE 1C TEST SUITE RESULTS")
        logger.info("=" * 60)
        
        total = self.test_results["total_tests"]
        passed = self.test_results["passed_tests"]
        failed = self.test_results["failed_tests"]
        success_rate = (passed / total * 100) if total > 0 else 0
        
        logger.info(f"Total Tests: {total}")
        logger.info(f"Passed: {passed}")
        logger.info(f"Failed: {failed}")
        logger.info(f"Success Rate: {success_rate:.1f}%")
        
        if failed > 0:
            logger.info("\n❌ FAILED TESTS:")
            for test in self.test_results["test_details"]:
                if not test["success"]:
                    logger.info(f"  - {test['test_name']}: {test['message']}")
        
        logger.info(f"\n🎉 PHASE 1C STATUS: {'COMPLETE' if failed == 0 else 'ISSUES DETECTED'}")
        
        # Save detailed results
        results_file = Path("phase1c_test_results.json")
        with open(results_file, 'w') as f:
            json.dump(self.test_results, f, indent=2)
        
        logger.info(f"📄 Detailed results saved to: {results_file}")

async def main():
    """Main test execution function."""
    test_suite = Phase1CTestSuite()
    
    try:
        success = await test_suite.run_comprehensive_tests()
        
        if success:
            logger.info("\n🎉 All Phase 1C tests passed! Advanced Features are operational.")
            return True
        else:
            logger.error("\n❌ Some Phase 1C tests failed. Check logs for details.")
            return False
            
    except Exception as e:
        logger.error(f"Test suite execution failed: {e}")
        return False

if __name__ == "__main__":
    print("🧪 Phase 1C: Advanced Features Test Suite")
    print("Testing Judgment Generation, Risk Assessment, Legal Database Integration, and Real-Time Research")
    print("-" * 80)
    
    # Run the tests
    success = asyncio.run(main())
    
    if success:
        print("\n✅ Phase 1C: Advanced Features - ALL TESTS PASSED!")
        exit(0)
    else:
        print("\n❌ Phase 1C: Advanced Features - SOME TESTS FAILED!")
        exit(1)