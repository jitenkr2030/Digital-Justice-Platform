"""
Phase 3: Advanced AI Features Test Suite

Comprehensive testing of enhanced legal intelligence system including:
- Multi-modal ML case prediction with confidence scoring
- Advanced document intelligence with OCR capabilities
- Real-time legal research automation engine
- Integration with Phase 2 enterprise systems
- Performance metrics and model optimization

Author: MiniMax Agent
Date: December 2, 2025
"""

import asyncio
import json
import logging
import sqlite3
import time
import unittest
import tempfile
import os
import uuid
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
import shutil
from unittest.mock import Mock, patch

# Import Phase 2 and Phase 3 components
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.enhanced_legal_intelligence import (
    EnhancedLegalIntelligence, Phase3EnhancedEngine, CaseData, PredictionResult,
    DocumentAnalysis, ResearchResult, DocumentType, ResearchSource, PredictionConfidence
)
from backend.phase2_enterprise_engine import (
    Phase2EnterpriseEngine, EnterpriseConfiguration, SystemStatus
)
from backend.enterprise_auth_manager import EnterpriseAuthManager
from backend.audit_trail_system import AuditTrailSystem
from backend.advanced_legal_analytics import AdvancedLegalAnalytics
from backend.integration_automation import IntegrationAutomation

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class TestEnhancedLegalIntelligence(unittest.TestCase):
    """Test suite for Enhanced Legal Intelligence System"""
    
    def setUp(self):
        """Set up test environment"""
        # Set testing environment variable
        os.environ['TESTING'] = 'true'
        
        # Create temporary database for testing
        self.test_db_path = tempfile.mktemp(suffix='.db')
        
        # Initialize enhanced legal intelligence system (with testing optimizations)
        self.enhanced_ai = EnhancedLegalIntelligence(self.test_db_path)
        
        # Create test case data
        self.test_case_data = CaseData(
            case_id="test_case_001",
            case_title="Smith vs. Jones Corp - Contract Dispute",
            case_type="Civil Litigation",
            parties=["John Smith", "Jones Corporation"],
            jurisdiction="Federal",
            court_level="District Court",
            filing_date=datetime.now() - timedelta(days=30),
            description="A civil litigation case involving breach of contract. Plaintiff alleges defendant failed to deliver services as agreed in the service agreement dated January 2023.",
            keywords=["breach of contract", "service agreement", "civil litigation"],
            legal_areas=["Contract Law", "Commercial Law", "Civil Procedure"],
            previous_outcomes=["mediation attempted"]
        )
        
        logger.info("✅ Test environment setup complete")
    
    def tearDown(self):
        """Clean up test environment"""
        try:
            # Remove temporary database
            if os.path.exists(self.test_db_path):
                os.remove(self.test_db_path)
                
        except Exception as e:
            logger.warning(f"Test cleanup warning: {e}")
    
    def test_01_system_initialization(self):
        """Test 01: System Initialization"""
        logger.info("🧪 Testing system initialization...")
        
        # Test database initialization
        self.assertTrue(os.path.exists(self.test_db_path))
        
        # Test database schema
        with sqlite3.connect(self.test_db_path) as conn:
            cursor = conn.cursor()
            
            # Check tables exist
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            tables = [row[0] for row in cursor.fetchall()]
            
            expected_tables = ['cases', 'document_analyses', 'research_results', 
                             'model_performance', 'feature_store']
            
            for table in expected_tables:
                self.assertIn(table, tables, f"Table {table} not found")
        
        # Test model initialization
        self.assertIn('case_prediction', self.enhanced_ai.models)
        self.assertIn('text', self.enhanced_ai.vectorizers)
        self.assertIn('standard', self.enhanced_ai.scalers)
        
        # Test performance metrics initialization
        metrics = self.enhanced_ai.get_performance_metrics()
        self.assertIn('predictions_made', metrics)
        self.assertIn('documents_processed', metrics)
        self.assertIn('research_queries', metrics)
        
        self.assertEqual(metrics['predictions_made'], 0)
        self.assertEqual(metrics['documents_processed'], 0)
        self.assertEqual(metrics['research_queries'], 0)
        
        logger.info("✅ Test 01 PASSED: System initialization working correctly")
    
    def test_02_multi_modal_case_prediction(self):
        """Test 02: Multi-Modal Case Prediction"""
        logger.info("🧪 Testing multi-modal case prediction...")
        
        # Make prediction
        prediction = self.enhanced_ai.predict_case_outcome(self.test_case_data)
        
        # Validate prediction structure
        self.assertIsInstance(prediction, PredictionResult)
        self.assertEqual(prediction.case_id, self.test_case_data.case_id)
        self.assertIsInstance(prediction.predicted_outcome, str)
        self.assertIsInstance(prediction.confidence_score, float)
        self.assertIsInstance(prediction.confidence_level, PredictionConfidence)
        self.assertIsInstance(prediction.uncertainty_metrics, dict)
        self.assertIsInstance(prediction.contributing_factors, list)
        self.assertIsInstance(prediction.similar_cases, list)
        self.assertIsInstance(prediction.risk_assessment, dict)
        
        # Validate confidence score range
        self.assertGreaterEqual(prediction.confidence_score, 0.0)
        self.assertLessEqual(prediction.confidence_score, 1.0)
        
        # Validate uncertainty metrics
        self.assertIn('entropy', prediction.uncertainty_metrics)
        self.assertIn('prediction_margin', prediction.uncertainty_metrics)
        self.assertGreaterEqual(prediction.uncertainty_metrics['entropy'], 0.0)
        
        # Validate risk assessment
        self.assertIn('risk_score', prediction.risk_assessment)
        self.assertIn('risk_level', prediction.risk_assessment)
        self.assertIn('risk_factors', prediction.risk_assessment)
        self.assertIn('mitigation_strategies', prediction.risk_assessment)
        
        risk_score = prediction.risk_assessment['risk_score']
        self.assertGreaterEqual(risk_score, 0.0)
        self.assertLessEqual(risk_score, 1.0)
        
        # Test prediction storage
        with sqlite3.connect(self.test_db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT outcome, confidence_score FROM cases WHERE case_id = ?', 
                         (self.test_case_data.case_id,))
            result = cursor.fetchone()
            
            self.assertIsNotNone(result)
            self.assertEqual(result[0], prediction.predicted_outcome)
            self.assertEqual(result[1], prediction.confidence_score)
        
        # Test performance metrics update
        metrics = self.enhanced_ai.get_performance_metrics()
        self.assertEqual(metrics['predictions_made'], 1)
        
        logger.info(f"✅ Test 02 PASSED: Multi-modal prediction - {prediction.predicted_outcome} ({prediction.confidence_score:.3f})")
    
    def test_03_confidence_scoring_and_uncertainty(self):
        """Test 03: Confidence Scoring and Uncertainty Quantification"""
        logger.info("🧪 Testing confidence scoring and uncertainty...")
        
        # Create different case scenarios for testing confidence levels
        test_cases = [
            {
                'case': CaseData(
                    case_id="high_confidence_case",
                    case_title="Clear Breach of Contract",
                    case_type="Civil Litigation",
                    parties=["Party A", "Party B"],
                    jurisdiction="Federal",
                    court_level="District Court",
                    filing_date=datetime.now() - timedelta(days=10),
                    description="Clear evidence of contract breach with signed documents and witnesses.",
                    keywords=["breach", "contract", "evidence", "witnesses"],
                    legal_areas=["Contract Law"],
                    previous_outcomes=[]
                ),
                'expected_confidence_level': PredictionConfidence.HIGH
            },
            {
                'case': CaseData(
                    case_id="low_confidence_case",
                    case_title="Complex Legal Matter",
                    case_type="Civil Litigation",
                    parties=["Party A", "Party B"],
                    jurisdiction="State",
                    court_level="Appeals Court",
                    filing_date=datetime.now() - timedelta(days=5),
                    description="Complex legal matter with unclear facts and multiple legal theories.",
                    keywords=["complex", "unclear", "multiple"],
                    legal_areas=["Contract Law", "Tort Law", "Administrative Law"],
                    previous_outcomes=["dismissed once", "appeal pending"]
                ),
                'expected_confidence_level': PredictionConfidence.LOW
            }
        ]
        
        confidence_scores = []
        uncertainty_metrics = []
        
        for test_case in test_cases:
            prediction = self.enhanced_ai.predict_case_outcome(test_case['case'])
            confidence_scores.append(prediction.confidence_score)
            uncertainty_metrics.append(prediction.uncertainty_metrics)
            
            # Validate confidence level is reasonable
            self.assertIsInstance(prediction.confidence_level, PredictionConfidence)
            
            # Validate uncertainty metrics are present and valid
            for metric_name, metric_value in prediction.uncertainty_metrics.items():
                self.assertIsInstance(metric_value, float)
                self.assertGreaterEqual(metric_value, 0.0)
        
        # Test that predictions are consistent for same input
        second_prediction = self.enhanced_ai.predict_case_outcome(self.test_case_data)
        self.assertEqual(prediction.confidence_score, second_prediction.confidence_score)
        self.assertEqual(prediction.predicted_outcome, second_prediction.predicted_outcome)
        
        logger.info(f"✅ Test 03 PASSED: Confidence scoring - ranges [{min(confidence_scores):.3f}, {max(confidence_scores):.3f}]")
    
    def test_04_document_intelligence_analysis(self):
        """Test 04: Document Intelligence and Analysis"""
        logger.info("🧪 Testing document intelligence analysis...")
        
        # Create test document files
        test_documents = self._create_test_documents()
        
        try:
            for doc_type, file_path in test_documents.items():
                # Analyze document
                analysis = self.enhanced_ai.analyze_document(file_path, self.test_case_data.case_id)
                
                # Validate analysis structure
                self.assertIsInstance(analysis, DocumentAnalysis)
                self.assertIsInstance(analysis.document_type, DocumentType)
                self.assertIsInstance(analysis.extracted_text, str)
                self.assertIsInstance(analysis.key_entities, list)
                self.assertIsInstance(analysis.legal_concepts, list)
                self.assertIsInstance(analysis.confidence_scores, dict)
                self.assertIsInstance(analysis.ocr_quality, float)
                self.assertIsInstance(analysis.document_integrity, float)
                
                # Validate confidence scores
                self.assertIn('overall', analysis.confidence_scores)
                self.assertGreaterEqual(analysis.confidence_scores['overall'], 0.0)
                self.assertLessEqual(analysis.confidence_scores['overall'], 1.0)
                
                # Validate OCR quality
                self.assertGreaterEqual(analysis.ocr_quality, 0.0)
                self.assertLessEqual(analysis.ocr_quality, 1.0)
                
                # Validate document integrity
                self.assertGreaterEqual(analysis.document_integrity, 0.0)
                self.assertLessEqual(analysis.document_integrity, 1.0)
                
                # Test document type classification
                self.assertIsInstance(analysis.document_type, DocumentType)
                self.assertNotEqual(analysis.document_type, DocumentType.UNKNOWN)
                
                logger.info(f"   📄 {doc_type}: {analysis.document_type.value} (confidence: {analysis.confidence_scores['overall']:.3f})")
        
        finally:
            # Clean up test documents
            for doc_type, file_path in test_documents.items():
                if os.path.exists(file_path):
                    os.remove(file_path)
        
        # Test database storage
        with sqlite3.connect(self.test_db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT COUNT(*) FROM document_analyses')
            doc_count = cursor.fetchone()[0]
            
            self.assertGreater(doc_count, 0)
        
        # Test performance metrics update
        metrics = self.enhanced_ai.get_performance_metrics()
        self.assertGreater(metrics['documents_processed'], 0)
        
        logger.info(f"✅ Test 04 PASSED: Document analysis - {len(test_documents)} documents processed")
    
    def test_05_legal_research_automation(self):
        """Test 05: Legal Research Automation"""
        logger.info("🧪 Testing legal research automation...")
        
        # Test different research queries
        research_queries = [
            "breach of contract damages calculation",
            "intellectual property licensing agreements",
            "employment discrimination law precedents",
            "contract law supreme court cases"
        ]
        
        for query in research_queries:
            # Perform legal research
            result = self.enhanced_ai.perform_legal_research(query)
            
            # Validate research result structure
            self.assertIsInstance(result, ResearchResult)
            self.assertEqual(result.query, query)
            self.assertIsInstance(result.sources, list)
            self.assertIsInstance(result.relevant_cases, list)
            self.assertIsInstance(result.legal_precedents, list)
            self.assertIsInstance(result.regulations, list)
            self.assertIsInstance(result.citations, list)
            self.assertIsInstance(result.confidence_scores, dict)
            self.assertIsInstance(result.processing_time, float)
            
            # Validate sources
            for source in result.sources:
                self.assertIsInstance(source, ResearchSource)
            
            # Validate confidence scores
            self.assertIn('overall', result.confidence_scores)
            self.assertGreaterEqual(result.confidence_scores['overall'], 0.0)
            self.assertLessEqual(result.confidence_scores['overall'], 1.0)
            
            # Test relevance scoring for cases
            for case in result.relevant_cases:
                self.assertIn('relevance_score', case)
                self.assertGreaterEqual(case['relevance_score'], 0.0)
                self.assertLessEqual(case['relevance_score'], 1.0)
            
            logger.info(f"   🔍 Query: '{query}' -> {len(result.relevant_cases)} cases, {len(result.legal_precedents)} precedents")
        
        # Test caching
        cached_result = self.enhanced_ai.perform_legal_research(research_queries[0])
        self.assertIn(research_queries[0], self.enhanced_ai.research_cache)
        
        # Test database storage
        with sqlite3.connect(self.test_db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT COUNT(*) FROM research_results')
            research_count = cursor.fetchone()[0]
            
            self.assertGreater(research_count, 0)
        
        # Test performance metrics update
        metrics = self.enhanced_ai.get_performance_metrics()
        self.assertGreater(metrics['research_queries'], 0)
        
        logger.info(f"✅ Test 05 PASSED: Legal research - {len(research_queries)} queries processed")
    
    def test_06_performance_metrics_and_tracking(self):
        """Test 06: Performance Metrics and Tracking"""
        logger.info("🧪 Testing performance metrics and tracking...")
        
        # Make multiple predictions to generate metrics data
        for i in range(5):
            case_data = CaseData(
                case_id=f"test_case_{i:03d}",
                case_title=f"Test Case {i}",
                case_type="Civil Litigation",
                parties=[f"Party {i}A", f"Party {i}B"],
                jurisdiction="Federal",
                court_level="District Court",
                filing_date=datetime.now() - timedelta(days=i+1),
                description=f"Test case description {i} with legal matter.",
                keywords=[f"keyword_{i}"],
                legal_areas=["Contract Law"],
                previous_outcomes=[]
            )
            self.enhanced_ai.predict_case_outcome(case_data)
        
        # Process documents
        test_documents = self._create_test_documents()
        for doc_type, file_path in test_documents.items():
            try:
                self.enhanced_ai.analyze_document(file_path)
            finally:
                if os.path.exists(file_path):
                    os.remove(file_path)
        
        # Perform research
        for query in ["test query 1", "test query 2", "test query 3"]:
            self.enhanced_ai.perform_legal_research(query)
        
        # Get comprehensive metrics
        metrics = self.enhanced_ai.get_performance_metrics()
        
        # Validate metrics structure and values
        self.assertIn('predictions_made', metrics)
        self.assertIn('documents_processed', metrics)
        self.assertIn('research_queries', metrics)
        self.assertIn('average_processing_time', metrics)
        self.assertIn('max_processing_time', metrics)
        self.assertIn('processing_times', metrics)
        
        # Validate metric values
        self.assertEqual(metrics['predictions_made'], 5)
        self.assertEqual(metrics['documents_processed'], len(test_documents))
        self.assertEqual(metrics['research_queries'], 3)
        self.assertIsInstance(metrics['average_processing_time'], float)
        self.assertIsInstance(metrics['max_processing_time'], float)
        self.assertGreaterEqual(metrics['average_processing_time'], 0.0)
        self.assertGreaterEqual(metrics['max_processing_time'], 0.0)
        self.assertLessEqual(metrics['average_processing_time'], 10.0)  # Reasonable upper bound
        self.assertLessEqual(metrics['max_processing_time'], 10.0)
        
        # Validate processing times array
        self.assertIsInstance(metrics['processing_times'], list)
        self.assertGreater(len(metrics['processing_times']), 0)
        
        logger.info(f"✅ Test 06 PASSED: Performance metrics - {metrics['predictions_made']} predictions, "
                   f"{metrics['documents_processed']} documents, {metrics['research_queries']} research queries")
    
    def test_07_model_optimization_and_updates(self):
        """Test 07: Model Optimization and Updates"""
        logger.info("🧪 Testing model optimization and updates...")
        
        # Make predictions to build up history for optimization
        for i in range(10):
            case_data = CaseData(
                case_id=f"optimization_test_{i:03d}",
                case_title=f"Optimization Test Case {i}",
                case_type="Civil Litigation",
                parties=[f"Party {i}A", f"Party {i}B"],
                jurisdiction="Federal",
                court_level="District Court",
                filing_date=datetime.now() - timedelta(days=i+1),
                description=f"Test case for model optimization {i} with various legal considerations.",
                keywords=[f"keyword_{i}", f"legal_{i}"],
                legal_areas=["Contract Law", "Commercial Law"],
                previous_outcomes=[]
            )
            self.enhanced_ai.predict_case_outcome(case_data)
        
        # Test model optimization
        initial_metrics = self.enhanced_ai.get_performance_metrics()
        initial_last_optimization = initial_metrics.get('last_optimization')
        
        # Perform optimization
        self.enhanced_ai.optimize_models()
        
        # Validate optimization completed
        optimized_metrics = self.enhanced_ai.get_performance_metrics()
        
        # Check that optimization timestamp was updated
        new_last_optimization = optimized_metrics.get('last_optimization')
        self.assertIsNotNone(new_last_optimization)
        
        # Test that models still work after optimization
        test_prediction = self.enhanced_ai.predict_case_outcome(self.test_case_data)
        self.assertIsInstance(test_prediction, PredictionResult)
        self.assertIsInstance(test_prediction.confidence_score, float)
        
        # Test model persistence
        self.assertIn('case_prediction', self.enhanced_ai.models)
        self.assertIn('text', self.enhanced_ai.vectorizers)
        
        logger.info("✅ Test 07 PASSED: Model optimization completed successfully")
    
    def test_08_integration_with_phase2_engine(self):
        """Test 08: Integration with Phase 2 Enterprise Engine"""
        logger.info("🧪 Testing integration with Phase 2 Enterprise Engine...")
        
        # Create Phase 2 engine with components
        config = EnterpriseConfiguration(
            system_name="Test System",
            version="2.0",
            environment="testing",
            maintenance_mode=False,
            features_enabled=["authentication", "audit", "analytics", "automation", "enhanced_ai"],
            performance_settings={},
            security_settings={},
            compliance_settings={},
            integration_settings={}
        )
        
        # Initialize Phase 2 components
        auth_manager = EnterpriseAuthManager("test_auth.db")
        audit_system = AuditTrailSystem("test_audit.db")
        analytics_engine = AdvancedLegalAnalytics("test_analytics.db")
        automation_system = IntegrationAutomation("test_automation.db")
        
        # Create Phase 2 engine
        phase2_engine = Phase2EnterpriseEngine(
            config=config,
            auth_manager=auth_manager,
            audit_system=audit_system,
            analytics_engine=analytics_engine,
            automation_system=automation_system
        )
        
        # Create Phase 3 enhanced engine
        phase3_enhanced = Phase3EnhancedEngine(phase2_engine, self.enhanced_ai)
        
        # Test enhanced methods are available on phase2 engine
        self.assertTrue(hasattr(phase2_engine, 'enhanced_predict_case_outcome'))
        self.assertTrue(hasattr(phase2_engine, 'enhanced_analyze_document'))
        self.assertTrue(hasattr(phase2_engine, 'enhanced_legal_research'))
        self.assertTrue(hasattr(phase2_engine, 'get_enhanced_metrics'))
        
        # Test enhanced prediction through phase2 engine
        prediction = phase2_engine.enhanced_predict_case_outcome(self.test_case_data)
        self.assertIsInstance(prediction, PredictionResult)
        self.assertEqual(prediction.case_id, self.test_case_data.case_id)
        
        # Test enhanced metrics through phase2 engine
        metrics = phase2_engine.get_enhanced_metrics()
        self.assertIsInstance(metrics, dict)
        self.assertIn('predictions_made', metrics)
        
        # Test service registration
        self.assertIn('enhanced_ai', phase2_engine.services)
        
        # Clean up Phase 2 test databases
        test_dbs = ["test_auth.db", "test_audit.db", "test_analytics.db", "test_automation.db"]
        for db_file in test_dbs:
            if os.path.exists(db_file):
                os.remove(db_file)
        
        logger.info("✅ Test 08 PASSED: Phase 2 and Phase 3 integration working correctly")
    
    def _create_test_documents(self) -> Dict[str, str]:
        """Create test documents for document intelligence testing"""
        test_documents = {}
        
        try:
            # Create test contract document
            contract_content = """
            SERVICE AGREEMENT
            
            This Service Agreement is entered into between Company A and Company B.
            
            The parties agree to the following terms:
            1. Service provider will deliver consulting services
            2. Client will pay $50,000 for services rendered
            3. Agreement effective date: January 1, 2024
            4. Breach of contract will result in damages
            
            Signed: ________________
            Date: January 1, 2024
            """
            
            contract_path = tempfile.mktemp(suffix='.txt', prefix='contract_')
            with open(contract_path, 'w') as f:
                f.write(contract_content)
            test_documents['contract'] = contract_path
            
            # Create test legal brief
            brief_content = """
            LEGAL BRIEF
            
            Plaintiff John Smith vs. Defendant Jones Corporation
            
            Case No. 2024-CV-12345
            
            PLAINTIFF'S MOTION FOR SUMMARY JUDGMENT
            
            This motion is based on the breach of contract claim. 
            The defendant failed to deliver services as agreed.
            Damages amount to $100,000 in lost business opportunities.
            
            Respectfully submitted,
            Attorney for Plaintiff
            """
            
            brief_path = tempfile.mktemp(suffix='.txt', prefix='brief_')
            with open(brief_path, 'w') as f:
                f.write(brief_content)
            test_documents['legal_brief'] = brief_path
            
        except Exception as e:
            logger.warning(f"Test document creation warning: {e}")
        
        return test_documents

class TestPhase3IntegrationWorkflow(unittest.TestCase):
    """Test Phase 3 integration workflow with end-to-end scenarios"""
    
    def setUp(self):
        """Set up integration test environment"""
        self.test_db_path = tempfile.mktemp(suffix='.db')
        self.enhanced_ai = EnhancedLegalIntelligence(self.test_db_path)
        
        # Create comprehensive test case
        self.comprehensive_case = CaseData(
            case_id="integration_test_case",
            case_title="Comprehensive Legal Intelligence Test Case",
            case_type="Civil Litigation",
            parties=["Plaintiff ABC Corp", "Defendant XYZ Inc"],
            jurisdiction="Federal",
            court_level="District Court",
            filing_date=datetime.now() - timedelta(days=90),
            description="""A complex civil litigation case involving multiple legal areas:
            - Breach of contract claims
            - Intellectual property disputes
            - Employment law violations
            - Securities fraud allegations
            
            The case involves damages exceeding $5 million and multiple parties. 
            Previous attempts at mediation have failed. Expert witnesses have 
            been retained for both plaintiff and defendant sides.""",
            keywords=["breach of contract", "intellectual property", "employment law", 
                     "securities fraud", "mediation", "expert witnesses"],
            legal_areas=["Contract Law", "IP Law", "Employment Law", "Securities Law"],
            previous_outcomes=["mediation failed", "summary judgment denied", "discovery ongoing"]
        )
        
        logger.info("✅ Integration test environment setup complete")
    
    def tearDown(self):
        """Clean up integration test environment"""
        try:
            self.enhanced_ai.shutdown()
            if os.path.exists(self.test_db_path):
                os.remove(self.test_db_path)
            if os.path.exists("models"):
                shutil.rmtree("models")
        except Exception as e:
            logger.warning(f"Integration test cleanup warning: {e}")
    
    def test_01_comprehensive_legal_intelligence_workflow(self):
        """Test 01: Comprehensive Legal Intelligence Workflow"""
        logger.info("🧪 Testing comprehensive legal intelligence workflow...")
        
        # Step 1: Case prediction
        logger.info("   📊 Step 1: Making case outcome prediction...")
        prediction = self.enhanced_ai.predict_case_outcome(self.comprehensive_case)
        
        self.assertIsInstance(prediction, PredictionResult)
        self.assertIsNotNone(prediction.predicted_outcome)
        self.assertGreater(prediction.confidence_score, 0.0)
        
        logger.info(f"      Prediction: {prediction.predicted_outcome} (confidence: {prediction.confidence_score:.3f})")
        logger.info(f"      Risk Assessment: {prediction.risk_assessment['risk_level']} (score: {prediction.risk_assessment['risk_score']:.3f})")
        
        # Step 2: Document analysis
        logger.info("   📄 Step 2: Analyzing supporting documents...")
        test_docs = self._create_test_documents()
        
        document_analyses = []
        try:
            for doc_type, file_path in test_docs.items():
                analysis = self.enhanced_ai.analyze_document(file_path, self.comprehensive_case.case_id)
                document_analyses.append(analysis)
                logger.info(f"      {doc_type}: {analysis.document_type.value} (confidence: {analysis.confidence_scores['overall']:.3f})")
        finally:
            # Clean up documents
            for doc_type, file_path in test_docs.items():
                if os.path.exists(file_path):
                    os.remove(file_path)
        
        # Step 3: Legal research
        logger.info("   🔍 Step 3: Performing legal research...")
        research_queries = [
            "breach of contract damages federal court",
            "intellectual property licensing disputes",
            "employment law violations damages calculation"
        ]
        
        research_results = []
        for query in research_queries:
            result = self.enhanced_ai.perform_legal_research(query)
            research_results.append(result)
            logger.info(f"      Query: '{query}' -> {len(result.relevant_cases)} cases, "
                       f"{len(result.legal_precedents)} precedents, confidence: {result.confidence_scores['overall']:.3f}")
        
        # Step 4: Performance metrics validation
        logger.info("   📈 Step 4: Validating performance metrics...")
        metrics = self.enhanced_ai.get_performance_metrics()
        
        self.assertEqual(metrics['predictions_made'], 1)
        self.assertEqual(metrics['documents_processed'], len(document_analyses))
        self.assertEqual(metrics['research_queries'], len(research_results))
        
        # Step 5: Integration validation
        logger.info("   🔗 Step 5: Validating integration and data persistence...")
        
        # Check database storage
        with sqlite3.connect(self.test_db_path) as conn:
            cursor = conn.cursor()
            
            # Verify case prediction stored
            cursor.execute('SELECT outcome FROM cases WHERE case_id = ?', (self.comprehensive_case.case_id,))
            case_outcome = cursor.fetchone()
            self.assertIsNotNone(case_outcome)
            
            # Verify document analyses stored
            cursor.execute('SELECT COUNT(*) FROM document_analyses WHERE case_id = ?', (self.comprehensive_case.case_id,))
            doc_count = cursor.fetchone()[0]
            self.assertEqual(doc_count, len(document_analyses))
            
            # Verify research results stored
            cursor.execute('SELECT COUNT(*) FROM research_results')
            research_count = cursor.fetchone()[0]
            self.assertEqual(research_count, len(research_results))
        
        logger.info("✅ Test 01 PASSED: Comprehensive legal intelligence workflow completed successfully")
    
    def test_02_enhanced_accuracy_validation(self):
        """Test 02: Enhanced Accuracy and Model Performance Validation"""
        logger.info("🧪 Testing enhanced accuracy and model performance...")
        
        # Create multiple test cases for accuracy validation
        accuracy_test_cases = []
        
        # Generate diverse test cases
        case_scenarios = [
            {
                'case_type': 'Contract Dispute',
                'complexity': 'high',
                'expected_outcome_pattern': 'settlement'
            },
            {
                'case_type': 'Criminal Defense',
                'complexity': 'medium',
                'expected_outcome_pattern': 'mixed'
            },
            {
                'case_type': 'IP Litigation',
                'complexity': 'high',
                'expected_outcome_pattern': 'favorable'
            },
            {
                'case_type': 'Employment Law',
                'complexity': 'low',
                'expected_outcome_pattern': 'favorable'
            }
        ]
        
        for i, scenario in enumerate(case_scenarios):
            case_data = CaseData(
                case_id=f"accuracy_test_{i:03d}",
                case_title=f"{scenario['case_type']} Case - Test {i}",
                case_type=scenario['case_type'],
                parties=[f"Test Party {i}A", f"Test Party {i}B"],
                jurisdiction="Federal",
                court_level="District Court",
                filing_date=datetime.now() - timedelta(days=30 + i * 10),
                description=f"Test case for {scenario['case_type']} with {scenario['complexity']} complexity. "
                          f"This case involves various legal considerations and potential outcomes.",
                keywords=[scenario['case_type'].lower().replace(' ', '_'), scenario['complexity']],
                legal_areas=[scenario['case_type']] if scenario['case_type'] != 'IP Litigation' else ['IP Law', 'Contract Law'],
                previous_outcomes=[]
            )
            accuracy_test_cases.append(case_data)
        
        # Run predictions and collect metrics
        predictions = []
        confidence_scores = []
        processing_times = []
        
        start_time = time.time()
        for case_data in accuracy_test_cases:
            pred_start = time.time()
            prediction = self.enhanced_ai.predict_case_outcome(case_data)
            pred_time = time.time() - pred_start
            
            predictions.append(prediction)
            confidence_scores.append(prediction.confidence_score)
            processing_times.append(pred_time)
        
        total_time = time.time() - start_time
        
        # Validate accuracy metrics
        avg_confidence = np.mean(confidence_scores)
        min_confidence = min(confidence_scores)
        max_confidence = max(confidence_scores)
        avg_processing_time = np.mean(processing_times)
        
        logger.info(f"   📊 Accuracy Metrics:")
        logger.info(f"      Average confidence: {avg_confidence:.3f}")
        logger.info(f"      Confidence range: [{min_confidence:.3f}, {max_confidence:.3f}]")
        logger.info(f"      Average processing time: {avg_processing_time:.3f}s")
        logger.info(f"      Total processing time: {total_time:.3f}s for {len(accuracy_test_cases)} cases")
        
        # Performance validation criteria
        self.assertGreater(avg_confidence, 0.6, "Average confidence should be > 60%")
        self.assertGreater(min_confidence, 0.4, "Minimum confidence should be > 40%")
        self.assertLess(avg_processing_time, 5.0, "Average processing time should be < 5 seconds")
        self.assertLess(total_time, 30.0, "Total processing time should be < 30 seconds")
        
        # Validate prediction consistency
        for i, prediction in enumerate(predictions):
            self.assertIsInstance(prediction.predicted_outcome, str)
            self.assertGreater(prediction.confidence_score, 0.0)
            self.assertLess(prediction.confidence_score, 1.0)
            self.assertIsInstance(prediction.uncertainty_metrics, dict)
            self.assertIsInstance(prediction.risk_assessment, dict)
            
            # Validate risk assessment
            risk_score = prediction.risk_assessment['risk_score']
            self.assertGreaterEqual(risk_score, 0.0)
            self.assertLessEqual(risk_score, 1.0)
        
        logger.info("✅ Test 02 PASSED: Enhanced accuracy validation completed")
    
    def _create_test_documents(self) -> Dict[str, str]:
        """Create test documents for integration testing"""
        test_documents = {}
        
        try:
            # Create comprehensive contract document
            contract_content = """
            MASTER SERVICE AGREEMENT
            
            This Master Service Agreement ("Agreement") is entered into by and between:
            
            Service Provider: Tech Solutions Inc.
            Client: Enterprise Corp
            
            1. SERVICES
            Service Provider agrees to provide software development services including:
            - Custom application development
            - System integration
            - Technical support and maintenance
            
            2. PAYMENT TERMS
            Total contract value: $750,000
            Payment schedule: 25% upfront, 50% milestone payments, 25% upon completion
            
            3. TERM
            Agreement effective: January 15, 2024
            Completion date: December 31, 2024
            
            4. BREACH AND REMEDIES
            In the event of breach, the non-breaching party may seek damages including:
            - Direct damages up to contract value
            - Consequential damages
            - Attorney fees and costs
            
            5. INTELLECTUAL PROPERTY
            All work product becomes client property upon full payment.
            
            Authorized Signatures:
            Service Provider: _________________ Date: _______
            Client: _________________________ Date: _______
            """
            
            contract_path = tempfile.mktemp(suffix='.txt', prefix='master_contract_')
            with open(contract_path, 'w') as f:
                f.write(contract_content)
            test_documents['master_contract'] = contract_path
            
            # Create legal brief
            brief_content = """
            MEMORANDUM
            
            TO: Senior Partners
            FROM: Litigation Team
            RE: Enterprise Corp vs. Tech Solutions Inc. - Contract Dispute
            DATE: March 15, 2024
            
            SUMMARY
            Client Enterprise Corp has sued Tech Solutions Inc. for breach of contract 
            regarding the master service agreement. Damages claimed: $2.5M
            
            LEGAL ANALYSIS
            1. Breach of Contract Elements
               - Valid contract exists ✓
               - Breach of material terms ✓
               - Damages resulting from breach ✓
            
            2. Potential Defenses
               - Force majeure (COVID-related delays)
               - Client change orders caused delays
               - Mitigation failure
            
            3. Recommended Strategy
               - Focus on clear contractual language
               - Emphasize milestone delays
               - Counterclaim for additional work
            
            4. Settlement Considerations
               - Case strength: Strong
               - Estimated trial time: 3-4 weeks
               - Settlement range: $1.8M - $2.2M
            
            NEXT STEPS
            - Complete document review
            - Schedule expert witness consultations
            - Prepare for mediation
            
            Respectfully submitted,
            Lead Counsel
            """
            
            brief_path = tempfile.mktemp(suffix='.txt', prefix='legal_brief_')
            with open(brief_path, 'w') as f:
                f.write(brief_content)
            test_documents['legal_brief'] = brief_path
            
        except Exception as e:
            logger.warning(f"Integration test document creation warning: {e}")
        
        return test_documents

def run_phase3_advanced_ai_tests():
    """Run complete Phase 3 Advanced AI test suite"""
    logger.info("🚀 Starting Phase 3 Advanced AI Test Suite")
    logger.info("=" * 60)
    
    # Create test suite
    test_suite = unittest.TestSuite()
    
    # Add Enhanced Legal Intelligence tests
    test_suite.addTest(unittest.makeSuite(TestEnhancedLegalIntelligence))
    test_suite.addTest(unittest.makeSuite(TestPhase3IntegrationWorkflow))
    
    # Run tests
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(test_suite)
    
    # Generate summary
    logger.info("=" * 60)
    logger.info("🎯 Phase 3 Advanced AI Test Results Summary")
    logger.info("=" * 60)
    
    total_tests = result.testsRun
    passed_tests = total_tests - len(result.failures) - len(result.errors)
    success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
    
    logger.info(f"Total Tests Run: {total_tests}")
    logger.info(f"Tests Passed: {passed_tests}")
    logger.info(f"Tests Failed: {len(result.failures)}")
    logger.info(f"Tests Errored: {len(result.errors)}")
    logger.info(f"Success Rate: {success_rate:.1f}%")
    
    if result.failures:
        logger.info("\n❌ Test Failures:")
        for test, traceback in result.failures:
            logger.info(f"  - {test}: {traceback.split('AssertionError:')[-1].strip() if 'AssertionError:' in traceback else 'Test assertion failed'}")
    
    if result.errors:
        logger.info("\n💥 Test Errors:")
        for test, traceback in result.errors:
            logger.info(f"  - {test}: {traceback.split('Exception:')[-1].strip() if 'Exception:' in traceback else 'Test execution error'}")
    
    if success_rate >= 95:
        logger.info("\n🎊 PHASE 3 ADVANCED AI IMPLEMENTATION VERIFIED")
        logger.info("✅ System ready for production deployment")
    elif success_rate >= 85:
        logger.info("\n⚠️  PHASE 3 ADVANCED AI MOSTLY FUNCTIONAL")
        logger.info("⚠️  Some tests need attention before deployment")
    else:
        logger.info("\n🚨 PHASE 3 ADVANCED AI NEEDS MAJOR FIXES")
        logger.info("🚨 Critical issues must be resolved before deployment")
    
    return result

if __name__ == "__main__":
    run_phase3_advanced_ai_tests()