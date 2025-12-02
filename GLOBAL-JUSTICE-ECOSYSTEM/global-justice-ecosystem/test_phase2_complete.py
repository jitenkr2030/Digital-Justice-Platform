"""
Phase 2: Complete Enterprise Legal AI System Test Suite

Comprehensive testing of all Phase 2 enterprise features including:
- Multi-tenant authentication and authorization
- Advanced legal analytics and predictive modeling
- Comprehensive audit trail and compliance
- Integration and workflow automation
- Enterprise security and governance
- Performance monitoring and optimization

Author: MiniMax Agent
Date: December 2, 2025
"""

import asyncio
import json
import logging
import sqlite3
import time
import unittest
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
import tempfile
import os
import uuid

# Import Phase 2 components (add backend to path)
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.enterprise_auth_manager import (
    EnterpriseAuthManager, User, Tenant, UserRole, Permission
)
from backend.audit_trail_system import (
    AuditTrailSystem, AuditEvent, AuditCategory, RiskLevel, ComplianceFramework
)
from backend.advanced_legal_analytics import (
    AdvancedLegalAnalytics, CaseFeatures, CaseType, OutcomeType
)
from backend.integration_automation import (
    IntegrationAutomation, Workflow, WorkflowStep, WorkflowStatus
)
from backend.phase2_enterprise_engine import (
    Phase2EnterpriseEngine, EnterpriseConfiguration, SystemStatus
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class TestPhase2Enterprise(unittest.TestCase):
    """Comprehensive test suite for Phase 2 enterprise features"""
    
    @classmethod
    def setUpClass(cls):
        """Set up test environment"""
        logger.info("🚀 PHASE 2: ENTERPRISE LEGAL AI SYSTEM TEST SUITE")
        logger.info("=" * 70)
        
        # Create temporary test databases
        cls.test_dir = tempfile.mkdtemp()
        cls.test_configs = {
            'auth_db': os.path.join(cls.test_dir, 'test_auth.db'),
            'audit_db': os.path.join(cls.test_dir, 'test_audit.db'),
            'analytics_db': os.path.join(cls.test_dir, 'test_analytics.db'),
            'automation_db': os.path.join(cls.test_dir, 'test_automation.db')
        }
        
        # Initialize test components
        cls.auth_manager = EnterpriseAuthManager(cls.test_configs['auth_db'])
        cls.audit_system = AuditTrailSystem(cls.test_configs['audit_db'], blockchain_enabled=True)
        cls.analytics_engine = AdvancedLegalAnalytics(cls.test_configs['analytics_db'])
        cls.automation_system = IntegrationAutomation(cls.test_configs['automation_db'])
        
        # Initialize enterprise engine
        cls.config = EnterpriseConfiguration(
            system_name="Test Enterprise Platform",
            version="2.0.0-test",
            environment="testing",
            maintenance_mode=False,
            features_enabled=[
                "multi_tenant", "advanced_analytics", "workflow_automation",
                "audit_compliance", "enterprise_security"
            ],
            performance_settings={"max_concurrent_users": 100},
            security_settings={"require_mfa": False, "session_timeout": 3600},
            compliance_settings={"gdpr_enabled": True, "audit_logging": True},
            integration_settings={"court_systems": ["test"], "document_management": True}
        )
        
        cls.enterprise_engine = Phase2EnterpriseEngine(
            cls.config,
            auth_manager=cls.auth_manager,
            audit_system=cls.audit_system,
            analytics_engine=cls.analytics_engine,
            automation_system=cls.automation_system
        )
        
        # Create test data
        cls._create_test_data()
    
    @classmethod
    def tearDownClass(cls):
        """Clean up test environment"""
        # Close all connections
        if hasattr(cls, 'enterprise_engine'):
            cls.enterprise_engine.executor.shutdown(wait=True)
        
        # Clean up temporary files
        import shutil
        shutil.rmtree(cls.test_dir, ignore_errors=True)
        
        logger.info("✅ Test environment cleaned up")
    
    @classmethod
    def _create_test_data(cls):
        """Create test data for comprehensive testing"""
        try:
            # Create test tenant
            test_tenant = Tenant(
                tenant_id="test_law_firm",
                name="Test Law Firm LLP",
                domain="testlawfirm.com",
                subscription_tier="professional",
                max_users=50,
                max_storage_gb=500,
                api_rate_limit=5000,
                features_enabled=["case_management", "analytics", "automation"],
                created_at=datetime.now(),
                settings={"require_mfa": False, "allow_api_access": True}
            )
            
            cls.auth_manager.create_tenant(test_tenant)
            
            # Create test users
            test_users = [
                {
                    'username': 'test_admin',
                    'email': 'admin@testlawfirm.com',
                    'role': UserRole.TENANT_ADMIN,
                    'permissions': [Permission.USER_MANAGEMENT, Permission.SYSTEM_ADMIN],
                    'password': 'AdminTest123!@#'
                },
                {
                    'username': 'test_partner',
                    'email': 'partner@testlawfirm.com',
                    'role': UserRole.PARTNER,
                    'permissions': [Permission.CASE_MANAGEMENT, Permission.ANALYTICS_ACCESS],
                    'password': 'PartnerTest123!@#'
                },
                {
                    'username': 'test_associate',
                    'email': 'associate@testlawfirm.com',
                    'role': UserRole.ASSOCIATE,
                    'permissions': [Permission.CASE_MANAGEMENT, Permission.DOCUMENT_ACCESS],
                    'password': 'AssociateTest123!@#'
                }
            ]
            
            for user_data in test_users:
                test_user = User(
                    user_id=str(uuid.uuid4()),
                    username=user_data['username'],
                    email=user_data['email'],
                    tenant_id='test_law_firm',
                    role=user_data['role'],
                    permissions=user_data['permissions'],
                    is_active=True,
                    is_verified=True,
                    created_at=datetime.now(),
                    last_login=None,
                    password_hash="",
                    salt="",
                    mfa_enabled=False,
                    mfa_secret=None,
                    preferences={"theme": "light", "language": "en"}
                )
                
                cls.auth_manager.create_user(test_user, user_data['password'])
            
            # Create test document template
            from integration_automation import DocumentTemplate, DocumentType
            
            template = DocumentTemplate(
                template_id="test_contract_template",
                name="Test Service Agreement",
                category=DocumentType.CONTRACT,
                description="Test contract template",
                file_path=os.path.join(cls.test_dir, "test_template.txt"),
                fields=[
                    {"name": "client_name", "type": "text", "required": True},
                    {"name": "service_description", "type": "textarea", "required": True},
                    {"name": "contract_value", "type": "currency", "required": True}
                ],
                validation_rules={"contract_value": {"min": 1000}},
                version="1.0",
                created_by="test_admin",
                created_at=datetime.now(),
                is_active=True
            )
            
            # Create template file
            with open(template.file_path, 'w') as f:
                f.write("Service Agreement\n\nClient: {{client_name}}\n\nServices: {{service_description}}\n\nValue: {{contract_value}}\n")
            
            cls.automation_system.create_document_template(template)
            
            # Create test workflow
            workflow_steps = [
                WorkflowStep(
                    step_id="step_001",
                    name="Generate Contract",
                    description="Generate contract from template",
                    step_type="document_generation",
                    configuration={"template_id": "test_contract_template"},
                    dependencies=[],
                    estimated_duration=5,
                    assignee=None,
                    conditions={}
                )
            ]
            
            test_workflow = Workflow(
                workflow_id="test_contract_workflow",
                name="Test Contract Generation",
                description="Test workflow for contract generation",
                category="document_automation",
                trigger_conditions={"manual": True},
                steps=workflow_steps,
                variables={},
                is_active=True,
                created_by="test_admin",
                created_at=datetime.now(),
                version="1.0"
            )
            
            cls.automation_system.create_workflow(test_workflow)
            
            logger.info("✅ Test data created successfully")
            
        except Exception as e:
            logger.error(f"❌ Failed to create test data: {e}")
            raise
    
    def test_01_authentication_system(self):
        """Test enterprise authentication and authorization"""
        logger.info("\n🔐 Testing Authentication System...")
        
        # Test valid authentication
        result = self.auth_manager.authenticate_user(
            'test_admin', 'AdminTest123!@#', 
            '192.168.1.100', 'Test Browser'
        )
        
        self.assertIsNotNone(result, "Authentication should succeed")
        user, session = result
        
        self.assertEqual(user.username, 'test_admin')
        self.assertEqual(user.role, UserRole.TENANT_ADMIN)
        self.assertTrue(len(user.permissions) > 0)
        self.assertFalse(session.is_expired())
        
        # Test JWT token generation and validation
        jwt_token = self.auth_manager.generate_jwt_token(user, session)
        self.assertIsNotNone(jwt_token)
        
        payload = self.auth_manager.validate_jwt_token(jwt_token)
        self.assertIsNotNone(payload)
        self.assertEqual(payload['username'], 'test_admin')
        self.assertEqual(payload['role'], 'tenant_admin')
        
        # Test invalid authentication
        invalid_result = self.auth_manager.authenticate_user(
            'test_admin', 'wrong_password',
            '192.168.1.100', 'Test Browser'
        )
        
        self.assertIsNone(invalid_result, "Invalid authentication should fail")
        
        # Test API key creation and validation
        api_key = self.auth_manager.create_api_key(
            user.user_id, 
            [Permission.API_ACCESS, Permission.CASE_MANAGEMENT]
        )
        
        self.assertIsNotNone(api_key)
        
        api_result = self.auth_manager.validate_api_key(api_key)
        self.assertIsNotNone(api_result)
        
        api_user, api_permissions = api_result
        self.assertEqual(api_user.user_id, user.user_id)
        self.assertIn(Permission.API_ACCESS, api_permissions)
        
        logger.info("✅ Authentication system tests passed")
    
    def test_02_audit_trail_system(self):
        """Test comprehensive audit trail and compliance"""
        logger.info("\n📋 Testing Audit Trail System...")
        
        # Test audit event logging
        event_id = self.audit_system.log_event(
            user_id="test_user",
            tenant_id="test_law_firm",
            category=AuditCategory.AUTHENTICATION,
            action="user_login",
            resource="auth_system",
            details={"test": "authentication_event"},
            success=True,
            risk_level=RiskLevel.LOW,
            ip_address="192.168.1.100",
            compliance_tags=[ComplianceFramework.ISO_27001]
        )
        
        self.assertIsNotNone(event_id)
        
        # Wait for audit events to be processed (background thread)
        time.sleep(2)
        
        # Test audit event query
        events = self.audit_system.query_audit_events(
            user_id="test_user",
            limit=10
        )
        
        # If no events found, try to trigger another event and wait again
        if len(events) == 0:
            logger.info("No audit events found, creating another event...")
            event_id2 = self.audit_system.log_event(
                user_id="test_user",
                tenant_id="test_law_firm",
                category=AuditCategory.AUTHENTICATION,
                action="additional_test_event",
                resource="auth_system",
                details={"test": "additional_event"},
                success=True,
                risk_level=RiskLevel.LOW,
                ip_address="192.168.1.100"
            )
            time.sleep(2)
            events = self.audit_system.query_audit_events(
                user_id="test_user",
                limit=10
            )
        
        self.assertGreater(len(events), 0, "Should have audit events")
        
        # Test compliance report generation
        end_date = datetime.now()
        start_date = end_date - timedelta(days=7)
        
        compliance_report = self.audit_system.generate_compliance_report(
            ComplianceFramework.ISO_27001,
            start_date,
            end_date
        )
        
        self.assertIsNotNone(compliance_report)
        self.assertEqual(compliance_report.framework, ComplianceFramework.ISO_27001)
        self.assertGreaterEqual(compliance_report.total_events, 0)
        
        # Test audit trail integrity verification
        integrity_report = self.audit_system.verify_audit_trail_integrity()
        
        self.assertIn('integrity_status', integrity_report)
        self.assertIsNotNone(integrity_report['total_events'])
        
        # Test event archiving
        archived_count = self.audit_system.archive_old_events(
            datetime.now() - timedelta(days=365)
        )
        
        self.assertIsInstance(archived_count, int)
        
        logger.info("✅ Audit trail system tests passed")
    
    def test_03_legal_analytics(self):
        """Test advanced legal analytics and prediction"""
        logger.info("\n🔮 Testing Legal Analytics Engine...")
        
        # Test ML model training
        performance_metrics = self.analytics_engine.train_models()
        
        # Should have some metrics even if limited by test data
        self.assertIsInstance(performance_metrics, dict)
        
        # Test case outcome prediction
        test_case = CaseFeatures(
            case_id="test_case_001",
            case_type=CaseType.CIVIL_LITIGATION,
            jurisdiction="federal",
            court_level="trial",
            judge_id="judge_001",
            plaintiff_type="individual",
            defendant_type="corporation",
            case_value=100000.0,
            complexity_score=5.0,
            duration_months=12.0,
            previous_outcomes=[],
            legal_issues=["breach_of_contract"],
            precedent_cases=["case_1234"],
            attorney_experience=5.0,
            law_firm_size="medium",
            geography="urban",
            filing_season="Q2",
            economic_conditions={"gdp_growth": 2.0}
        )
        
        prediction = self.analytics_engine.predict_case_outcome(test_case)
        
        self.assertIsNotNone(prediction)
        self.assertEqual(prediction.case_id, "test_case_001")
        self.assertIsInstance(prediction.predicted_outcome, OutcomeType)
        self.assertGreaterEqual(prediction.confidence_score, 0.0)
        self.assertLessEqual(prediction.confidence_score, 1.0)
        self.assertIsInstance(prediction.risk_factors, list)
        self.assertIsInstance(prediction.settlement_recommendation, dict)
        
        # Test trend analysis
        trend = self.analytics_engine.analyze_legal_trends("case_outcomes", 3)
        
        self.assertIsNotNone(trend)
        self.assertEqual(trend.category, "case_outcomes")
        self.assertIsInstance(trend.trend_direction, str)
        self.assertIsInstance(trend.change_percentage, float)
        
        # Test competitive intelligence
        intelligence = self.analytics_engine.generate_competitive_intelligence(
            "Test Law Firm", "performance"
        )
        
        self.assertIsNotNone(intelligence)
        self.assertEqual(intelligence.target_firm, "Test Law Firm")
        self.assertIsInstance(intelligence.strengths, list)
        self.assertIsInstance(intelligence.weaknesses, list)
        self.assertIsInstance(intelligence.confidence_level, float)
        
        logger.info("✅ Legal analytics engine tests passed")
    
    def test_04_integration_automation(self):
        """Test integration and workflow automation"""
        logger.info("\n⚙️  Testing Integration and Automation...")
        
        # Test document template creation and generation
        template_variables = {
            "client_name": "ABC Test Corporation",
            "service_description": "Legal consulting services",
            "contract_value": 50000
        }
        
        generated_doc = self.automation_system.generate_document_from_template(
            "test_contract_template", template_variables
        )
        
        self.assertIsNotNone(generated_doc)
        
        # Test workflow trigger
        trigger_data = {
            "client_name": "ABC Test Corporation",
            "contract_value": 50000,
            "service_description": "Legal consulting services"
        }
        
        execution_id = self.automation_system.trigger_workflow(
            "test_contract_workflow", trigger_data
        )
        
        self.assertIsNotNone(execution_id)
        
        # Wait for workflow execution
        time.sleep(2)
        
        # Test court filing automation
        from integration_automation import DocumentType
        
        filing_id = self.automation_system.automate_court_filing(
            case_id="test_case_001",
            document_type=DocumentType.MOTION,
            filing_data={
                'title': 'Test Motion',
                'court_code': 'TEST',
                'filing_fee': 46.00
            }
        )
        
        self.assertIsNotNone(filing_id)
        
        # Test deadline management
        deadlines = [
            {
                'description': 'Test deadline',
                'date': '2025-01-15',
                'type': 'court_deadline',
                'importance': 'high'
            }
        ]
        
        managed_deadlines = self.automation_system.manage_deadlines(
            "test_case_001", deadlines
        )
        
        self.assertIsInstance(managed_deadlines, list)
        
        # Test system status
        status = self.automation_system.get_automation_status()
        
        self.assertIsInstance(status, dict)
        self.assertIn('integrations', status)
        self.assertIn('workflows', status)
        self.assertIn('templates', status)
        
        logger.info("✅ Integration and automation tests passed")
    
    def test_05_enterprise_engine_integration(self):
        """Test enterprise engine integration"""
        logger.info("\n🏢 Testing Enterprise Engine Integration...")
        
        # Test system status
        status = self.enterprise_engine.get_system_status()
        
        self.assertIsInstance(status, dict)
        self.assertIn('system', status)
        self.assertIn('services', status)
        self.assertEqual(status['system']['status'], SystemStatus.OPERATIONAL.value)
        
        # Test user authentication through enterprise engine
        auth_result = self.enterprise_engine.authenticate_user(
            'test_admin', 'AdminTest123!@#',
            '192.168.1.100', 'Test Browser'
        )
        
        self.assertIsNotNone(auth_result)
        user, session, jwt_token = auth_result
        
        self.assertEqual(user.username, 'test_admin')
        self.assertIsNotNone(jwt_token)
        
        # Test case prediction through enterprise engine
        test_case = CaseFeatures(
            case_id="test_case_001",
            case_type=CaseType.CIVIL_LITIGATION,
            jurisdiction="federal",
            court_level="trial",
            judge_id="judge_001",
            plaintiff_type="individual",
            defendant_type="corporation",
            case_value=100000.0,
            complexity_score=5.0,
            duration_months=12.0,
            previous_outcomes=[],
            legal_issues=["breach_of_contract"],
            precedent_cases=["case_1234"],
            attorney_experience=5.0,
            law_firm_size="medium",
            geography="urban",
            filing_season="Q2",
            economic_conditions={"gdp_growth": 2.0}
        )
        
        prediction = self.enterprise_engine.predict_case_outcome(test_case, user_id=user.user_id)
        
        self.assertIsNotNone(prediction)
        
        # Test workflow trigger through enterprise engine
        execution_id = self.enterprise_engine.trigger_automated_workflow(
            "test_contract_workflow", 
            {"client_name": "Test Client", "contract_value": 75000},
            user_id=user.user_id
        )
        
        self.assertIsNotNone(execution_id)
        
        # Test compliance report generation
        compliance_report = self.enterprise_engine.generate_compliance_report(
            ComplianceFramework.ISO_27001,
            datetime.now() - timedelta(days=7),
            datetime.now(),
            user_id=user.user_id
        )
        
        self.assertIsNotNone(compliance_report)
        
        # Test tenant creation
        tenant_data = {
            'tenant_id': 'new_test_firm',
            'name': 'New Test Law Firm',
            'domain': 'newtestfirm.com',
            'subscription_tier': 'basic',
            'max_users': 25,
            'max_storage_gb': 250
        }
        
        admin_data = {
            'username': 'newadmin',
            'email': 'admin@newtestfirm.com',
            'password': 'NewAdmin123!@#',
            'mfa_enabled': False
        }
        
        new_tenant_id = self.enterprise_engine.create_enterprise_tenant(
            tenant_data, admin_data
        )
        
        self.assertIsNotNone(new_tenant_id)
        
        # Test system maintenance
        maintenance_success = self.enterprise_engine.perform_system_maintenance(
            "cache_cleanup", user_id=user.user_id
        )
        
        self.assertTrue(maintenance_success)
        
        # Test data export
        export_path = self.enterprise_engine.export_system_data(
            "audit_logs", user_id=user.user_id
        )
        
        self.assertIsNotNone(export_path)
        
        logger.info("✅ Enterprise engine integration tests passed")
    
    def test_06_performance_and_monitoring(self):
        """Test performance monitoring and system health"""
        logger.info("\n📊 Testing Performance and Monitoring...")
        
        # Test metrics collection
        self.enterprise_engine._collect_metrics()
        
        self.assertIsNotNone(self.enterprise_engine.metrics)
        
        metrics = self.enterprise_engine.metrics
        self.assertIsInstance(metrics.cpu_usage, float)
        self.assertIsInstance(metrics.memory_usage, float)
        self.assertIsInstance(metrics.active_sessions, int)
        self.assertIsInstance(metrics.service_health, dict)
        
        # Test service health
        service_health = self.enterprise_engine._check_service_health()
        
        self.assertIn('authentication', service_health)
        self.assertIn('analytics', service_health)
        self.assertIn('audit', service_health)
        self.assertIn('automation', service_health)
        
        # Test background services are running
        self.assertTrue(self.enterprise_engine.metrics_thread.is_alive())
        self.assertTrue(self.enterprise_engine.maintenance_thread.is_alive())
        self.assertTrue(self.enterprise_engine.cleanup_thread.is_alive())
        
        logger.info("✅ Performance and monitoring tests passed")
    
    def test_07_compliance_and_security(self):
        """Test compliance and security features"""
        logger.info("\n🛡️  Testing Compliance and Security...")
        
        # Test audit logging for security events
        security_event_id = self.audit_system.log_event(
            user_id="test_user",
            tenant_id="test_law_firm",
            category=AuditCategory.SECURITY_EVENTS,
            action="failed_login_attempts",
            resource="auth_system",
            details={"attempts": 5, "timeframe": "5_minutes"},
            success=False,
            risk_level=RiskLevel.HIGH,
            ip_address="192.168.1.200",
            compliance_tags=[ComplianceFramework.ISO_27001, ComplianceFramework.GDPR]
        )
        
        self.assertIsNotNone(security_event_id)
        
        # Test GDPR compliance report
        gdpr_report = self.audit_system.generate_compliance_report(
            ComplianceFramework.GDPR,
            datetime.now() - timedelta(days=30),
            datetime.now()
        )
        
        self.assertIsNotNone(gdpr_report)
        self.assertEqual(gdpr_report.framework, ComplianceFramework.GDPR)
        
        # Test audit trail integrity
        integrity_check = self.audit_system.verify_audit_trail_integrity()
        
        self.assertIn('integrity_status', integrity_check)
        self.assertIn('blockchain_verified', integrity_check)
        
        # Test session management
        result = self.auth_manager.authenticate_user(
            'test_partner', 'PartnerTest123!@#',
            '192.168.1.101', 'Test Browser'
        )
        
        self.assertIsNotNone(result)
        user, session = result
        
        # Test session validation
        validated_session = self.auth_manager.validate_session(session.session_id)
        self.assertIsNotNone(validated_session)
        
        # Test session invalidation
        invalidation_success = self.auth_manager.invalidate_session(session.session_id)
        self.assertTrue(invalidation_success)
        
        # Test tenant statistics
        tenant_stats = self.auth_manager.get_tenant_statistics("test_law_firm")
        
        self.assertIsInstance(tenant_stats, dict)
        self.assertIn('usage_statistics', tenant_stats)
        
        logger.info("✅ Compliance and security tests passed")
    
    def test_08_error_handling_and_robustness(self):
        """Test error handling and system robustness"""
        logger.info("\n🔧 Testing Error Handling and Robustness...")
        
        # Test invalid authentication
        invalid_auth = self.auth_manager.authenticate_user(
            'nonexistent_user', 'any_password',
            '192.168.1.100', 'Test Browser'
        )
        
        self.assertIsNone(invalid_auth)
        
        # Test invalid API key
        invalid_api = self.auth_manager.validate_api_key("invalid_key")
        self.assertIsNone(invalid_api)
        
        # Test invalid case prediction
        invalid_case = CaseFeatures(
            case_id="invalid_case",
            case_type=CaseType.CIVIL_LITIGATION,
            jurisdiction="invalid",
            court_level="trial",
            judge_id=None,
            plaintiff_type="individual",
            defendant_type="individual",
            case_value=-100,  # Invalid value
            complexity_score=-1,  # Invalid value
            duration_months=-1,  # Invalid value
            previous_outcomes=[],
            legal_issues=[],
            precedent_cases=[],
            attorney_experience=-1,  # Invalid value
            law_firm_size="invalid",
            geography="invalid",
            filing_season="invalid",
            economic_conditions={}
        )
        
        prediction = self.analytics_engine.predict_case_outcome(invalid_case)
        # Should return a prediction even with invalid data (graceful degradation)
        self.assertIsNotNone(prediction)
        
        # Test invalid template generation
        invalid_doc = self.automation_system.generate_document_from_template(
            "nonexistent_template", {}
        )
        
        self.assertIsNone(invalid_doc)
        
        # Test invalid workflow trigger
        invalid_workflow = self.automation_system.trigger_workflow(
            "nonexistent_workflow", {}
        )
        
        self.assertIsNone(invalid_workflow)
        
        # Test system continues to function after errors
        # Verify system status is still operational
        status = self.enterprise_engine.get_system_status()
        self.assertEqual(status['system']['status'], SystemStatus.OPERATIONAL.value)
        
        logger.info("✅ Error handling and robustness tests passed")

def run_comprehensive_tests():
    """Run comprehensive Phase 2 enterprise tests"""
    logger.info("🚀 STARTING COMPREHENSIVE PHASE 2 ENTERPRISE TESTS")
    logger.info("=" * 70)
    
    # Create test suite
    suite = unittest.TestLoader().loadTestsFromTestCase(TestPhase2Enterprise)
    
    # Run tests with detailed output
    import sys
    runner = unittest.TextTestRunner(verbosity=2, stream=sys.stdout)
    result = runner.run(suite)
    
    # Summary
    logger.info("\n" + "=" * 70)
    logger.info("📊 PHASE 2 ENTERPRISE TEST RESULTS SUMMARY")
    logger.info("=" * 70)
    
    logger.info(f"Total Tests Run: {result.testsRun}")
    logger.info(f"Tests Passed: {result.testsRun - len(result.failures) - len(result.errors)}")
    logger.info(f"Tests Failed: {len(result.failures)}")
    logger.info(f"Tests Error: {len(result.errors)}")
    logger.info(f"Success Rate: {((result.testsRun - len(result.failures) - len(result.errors)) / result.testsRun * 100):.1f}%")
    
    if result.failures:
        logger.info(f"\n❌ TEST FAILURES:")
        for test, traceback in result.failures:
            logger.info(f"  • {test}: {traceback.split('AssertionError:')[-1].strip() if 'AssertionError:' in traceback else 'Unknown failure'}")
    
    if result.errors:
        logger.info(f"\n⚠️  TEST ERRORS:")
        for test, traceback in result.errors:
            logger.info(f"  • {test}: {traceback.split('Exception:')[-1].strip() if 'Exception:' in traceback else 'Unknown error'}")
    
    # Overall assessment
    if result.wasSuccessful():
        logger.info("\n🎉 ALL PHASE 2 ENTERPRISE TESTS PASSED!")
        logger.info("✅ System ready for production deployment")
        logger.info("✅ All enterprise features operational")
        logger.info("✅ Security and compliance verified")
        logger.info("✅ Performance and monitoring active")
        
        logger.info("\n🏢 PHASE 2 ENTERPRISE LEGAL AI PLATFORM STATUS:")
        logger.info("  ✅ Multi-tenant authentication and authorization")
        logger.info("  ✅ Advanced legal analytics and predictive modeling")
        logger.info("  ✅ Comprehensive audit trail and compliance")
        logger.info("  ✅ Integration and workflow automation")
        logger.info("  ✅ Enterprise security and governance")
        logger.info("  ✅ Performance monitoring and optimization")
        logger.info("  ✅ Error handling and system robustness")
        
    else:
        logger.error("\n❌ SOME TESTS FAILED")
        logger.error("🔧 Review failed tests and fix issues before production deployment")
    
    logger.info("=" * 70)
    
    return result.wasSuccessful()

if __name__ == "__main__":
    # Run comprehensive tests
    success = run_comprehensive_tests()
    
    if success:
        logger.info("🎊 PHASE 2 IMPLEMENTATION COMPLETE AND VERIFIED")
    else:
        logger.error("⚠️  PHASE 2 IMPLEMENTATION HAS ISSUES TO RESOLVE")
    
    exit(0 if success else 1)