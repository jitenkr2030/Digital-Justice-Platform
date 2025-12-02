"""
Phase 3: Fast Test for Enhanced Legal Intelligence

Simplified test suite for quick validation of core Phase 3 functionality.

Author: MiniMax Agent
Date: December 2, 2025
"""

import os
import sys
import tempfile
import unittest
import logging

# Set testing environment
os.environ['TESTING'] = 'true'

sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.enhanced_legal_intelligence import (
    EnhancedLegalIntelligence, CaseData, PredictionResult, DocumentAnalysis, ResearchResult,
    DocumentType, ResearchSource, PredictionConfidence
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class TestFastEnhancedLegalIntelligence(unittest.TestCase):
    """Fast test suite for Enhanced Legal Intelligence"""
    
    def setUp(self):
        """Set up fast test environment"""
        self.test_db_path = tempfile.mktemp(suffix='.db')
        self.enhanced_ai = EnhancedLegalIntelligence(self.test_db_path)
        
        # Create simple test case
        self.test_case = CaseData(
            case_id="fast_test_case",
            case_title="Test Contract Case",
            case_type="Civil Litigation",
            parties=["Party A", "Party B"],
            jurisdiction="Federal",
            court_level="District Court",
            filing_date=__import__('datetime').datetime.now() - __import__('datetime').timedelta(days=30),
            description="Simple breach of contract case.",
            keywords=["contract", "breach"],
            legal_areas=["Contract Law"],
            previous_outcomes=[]
        )
    
    def tearDown(self):
        """Clean up test environment"""
        try:
            if os.path.exists(self.test_db_path):
                os.remove(self.test_db_path)
        except Exception as e:
            logger.warning(f"Cleanup warning: {e}")
    
    def test_01_basic_functionality(self):
        """Test basic functionality works"""
        logger.info("🧪 Testing basic functionality...")
        
        # Test system initialization
        self.assertIsNotNone(self.enhanced_ai)
        self.assertIn('case_prediction', self.enhanced_ai.models)
        
        # Test prediction
        prediction = self.enhanced_ai.predict_case_outcome(self.test_case)
        self.assertIsInstance(prediction, PredictionResult)
        self.assertEqual(prediction.case_id, self.test_case.case_id)
        self.assertIsInstance(prediction.confidence_score, float)
        self.assertGreaterEqual(prediction.confidence_score, 0.0)
        self.assertLessEqual(prediction.confidence_score, 1.0)
        
        logger.info(f"✅ Basic prediction works: {prediction.predicted_outcome} ({prediction.confidence_score:.3f})")
    
    def test_02_document_analysis(self):
        """Test document analysis"""
        logger.info("🧪 Testing document analysis...")
        
        # Create test document
        test_doc_path = tempfile.mktemp(suffix='.txt')
        with open(test_doc_path, 'w') as f:
            f.write("Contract Agreement\nThis is a simple contract.")
        
        try:
            # Analyze document
            analysis = self.enhanced_ai.analyze_document(test_doc_path)
            self.assertIsInstance(analysis, DocumentAnalysis)
            self.assertIsInstance(analysis.document_type, DocumentType)
            self.assertIsInstance(analysis.confidence_scores, dict)
            self.assertIn('overall', analysis.confidence_scores)
            
            logger.info(f"✅ Document analysis works: {analysis.document_type.value}")
            
        finally:
            os.remove(test_doc_path)
    
    def test_03_research_functionality(self):
        """Test legal research"""
        logger.info("🧪 Testing legal research...")
        
        # Perform research
        result = self.enhanced_ai.perform_legal_research("contract law")
        self.assertIsInstance(result, ResearchResult)
        self.assertEqual(result.query, "contract law")
        self.assertIsInstance(result.sources, list)
        self.assertIsInstance(result.confidence_scores, dict)
        
        logger.info(f"✅ Legal research works: {len(result.relevant_cases)} results")
    
    def test_04_integration_with_phase2(self):
        """Test integration with Phase 2 engine"""
        logger.info("🧪 Testing Phase 2 integration...")
        
        # Import Phase 2 components
        from backend.phase2_enterprise_engine import Phase2EnterpriseEngine, EnterpriseConfiguration
        from backend.enterprise_auth_manager import EnterpriseAuthManager
        from backend.audit_trail_system import AuditTrailSystem
        from backend.advanced_legal_analytics import AdvancedLegalAnalytics
        from backend.integration_automation import IntegrationAutomation
        from backend.enhanced_legal_intelligence import Phase3EnhancedEngine
        
        # Create minimal Phase 2 setup
        config = EnterpriseConfiguration(
            system_name="Test",
            version="2.0",
            environment="testing",
            maintenance_mode=False,
            features_enabled=["enhanced_ai"],
            performance_settings={},
            security_settings={},
            compliance_settings={},
            integration_settings={}
        )
        
        auth_manager = EnterpriseAuthManager("test_auth.db")
        audit_system = AuditTrailSystem("test_audit.db")
        analytics_engine = AdvancedLegalAnalytics("test_analytics.db")
        automation_system = IntegrationAutomation("test_automation.db")
        
        phase2_engine = Phase2EnterpriseEngine(
            config=config,
            auth_manager=auth_manager,
            audit_system=audit_system,
            analytics_engine=analytics_engine,
            automation_system=automation_system
        )
        
        # Create Phase 3 enhanced engine
        phase3_enhanced = Phase3EnhancedEngine(phase2_engine, self.enhanced_ai)
        
        # Test enhanced methods are available
        self.assertTrue(hasattr(phase2_engine, 'enhanced_predict_case_outcome'))
        self.assertTrue(hasattr(phase2_engine, 'enhanced_analyze_document'))
        self.assertTrue(hasattr(phase2_engine, 'enhanced_legal_research'))
        
        # Test enhanced prediction
        prediction = phase2_engine.enhanced_predict_case_outcome(self.test_case)
        self.assertIsInstance(prediction, PredictionResult)
        
        logger.info("✅ Phase 2 integration works")
        
        # Clean up Phase 2 test databases
        for db in ["test_auth.db", "test_audit.db", "test_analytics.db", "test_automation.db"]:
            if os.path.exists(db):
                os.remove(db)
    
    def test_05_performance_metrics(self):
        """Test performance metrics"""
        logger.info("🧪 Testing performance metrics...")
        
        # Make predictions to generate metrics
        for i in range(3):
            test_case = CaseData(
                case_id=f"metric_test_{i}",
                case_title=f"Test Case {i}",
                case_type="Civil Litigation",
                parties=[f"Party {i}A", f"Party {i}B"],
                jurisdiction="Federal",
                court_level="District Court",
                filing_date=__import__('datetime').datetime.now() - __import__('datetime').timedelta(days=i+1),
                description=f"Test case {i} description.",
                keywords=[f"keyword_{i}"],
                legal_areas=["Contract Law"],
                previous_outcomes=[]
            )
            self.enhanced_ai.predict_case_outcome(test_case)
        
        # Get metrics
        metrics = self.enhanced_ai.get_performance_metrics()
        
        # Validate metrics
        self.assertIn('predictions_made', metrics)
        self.assertIn('documents_processed', metrics)
        self.assertIn('research_queries', metrics)
        self.assertEqual(metrics['predictions_made'], 3)
        
        logger.info(f"✅ Performance metrics work: {metrics['predictions_made']} predictions")

def run_fast_phase3_tests():
    """Run fast Phase 3 test suite"""
    logger.info("🚀 Starting Fast Phase 3 Test Suite")
    logger.info("=" * 50)
    
    # Run tests
    suite = unittest.TestLoader().loadTestsFromTestCase(TestFastEnhancedLegalIntelligence)
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    # Generate summary
    logger.info("=" * 50)
    logger.info("🎯 Fast Phase 3 Test Results Summary")
    logger.info("=" * 50)
    
    total_tests = result.testsRun
    passed_tests = total_tests - len(result.failures) - len(result.errors)
    success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
    
    logger.info(f"Total Tests Run: {total_tests}")
    logger.info(f"Tests Passed: {passed_tests}")
    logger.info(f"Tests Failed: {len(result.failures)}")
    logger.info(f"Tests Errored: {len(result.errors)}")
    logger.info(f"Success Rate: {success_rate:.1f}%")
    
    if success_rate >= 100:
        logger.info("\n🎊 PHASE 3 ADVANCED AI IMPLEMENTATION VERIFIED")
        logger.info("✅ System ready for production deployment")
    elif success_rate >= 80:
        logger.info("\n⚠️  PHASE 3 ADVANCED AI MOSTLY FUNCTIONAL")
        logger.info("⚠️  Some issues need attention")
    else:
        logger.info("\n🚨 PHASE 3 ADVANCED AI NEEDS FIXES")
        logger.info("🚨 Critical issues must be resolved")
    
    return result

if __name__ == "__main__":
    run_fast_phase3_tests()