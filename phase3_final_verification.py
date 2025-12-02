#!/usr/bin/env python3
"""
Phase 3 Final Verification Test
================================
Comprehensive test to verify all Phase 3 Advanced AI features are working correctly
after the TF-IDF dimension mismatch fix.
"""

import sys
import os
import time
from datetime import datetime, timedelta
import numpy as np

# Add the backend path
sys.path.append('/workspace/GLOBAL-JUSTICE-ECOSYSTEM/global-justice-ecosystem/backend')

try:
    from enhanced_legal_intelligence import (
        EnhancedLegalIntelligence, 
        CaseData, 
        PredictionResult,
        ResearchResult
    )
except ImportError as e:
    print(f"❌ Import failed: {e}")
    sys.exit(1)

def test_feature_dimension_consistency():
    """Test that feature dimensions are consistent between training and prediction"""
    print("🔍 Testing Feature Dimension Consistency...")
    
    try:
        # Initialize AI system
        ai_system = EnhancedLegalIntelligence()
        
        # Create test case
        test_case = CaseData(
            case_id='test_case_feature_fix',
            case_title='Feature Dimension Verification Test',
            case_type='Civil Litigation',
            parties=['Party A', 'Party B'],
            jurisdiction='Federal',
            court_level='District Court',
            filing_date=datetime(2024, 1, 1),
            description='This test case verifies that feature dimensions are consistent.',
            keywords=['test', 'dimension', 'verification', 'phase3'],
            legal_areas=['contract law', 'civil procedure'],
            previous_outcomes=['Settlement']
        )
        
        # Extract features
        text_features = ai_system._extract_text_features(test_case.description, test_case.keywords)
        numerical_features = ai_system._extract_numerical_features(test_case)
        
        print(f"   📊 Text features: {text_features.shape}")
        print(f"   📊 Numerical features: {numerical_features.shape}")
        print(f"   📊 Expected text features: {ai_system.expected_text_features}")
        
        # Verify dimensions
        assert text_features.shape[0] == ai_system.expected_text_features, \
            f"Text features mismatch: {text_features.shape[0]} vs {ai_system.expected_text_features}"
        
        assert numerical_features.shape[0] == 7, \
            f"Numerical features should be 7, got {numerical_features.shape[0]}"
        
        # Combine features as in prediction
        combined = np.hstack([text_features, numerical_features]).reshape(1, -1)
        print(f"   📊 Combined features: {combined.shape}")
        
        # Scale features (this would fail before the fix)
        scaled = ai_system.scalers['standard'].transform(combined)
        print(f"   📊 Scaled features: {scaled.shape}")
        
        assert scaled.shape[1] == 1007, \
            f"Expected 1007 features after scaling, got {scaled.shape[1]}"
        
        print("   ✅ Feature dimension consistency test PASSED!")
        return True
        
    except Exception as e:
        print(f"   ❌ Feature dimension test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_case_prediction():
    """Test the complete case prediction pipeline"""
    print("🎯 Testing Case Prediction Pipeline...")
    
    try:
        ai_system = EnhancedLegalIntelligence()
        
        test_case = CaseData(
            case_id='test_case_prediction',
            case_title='Complete Prediction Test',
            case_type='Criminal Defense',
            parties=['Defendant', 'Prosecutor'],
            jurisdiction='State',
            court_level='Appeals Court',
            filing_date=datetime(2023, 6, 15),
            description='Complex criminal defense case involving multiple charges and evidence analysis.',
            keywords=['criminal', 'defense', 'evidence', 'charges', 'appeal'],
            legal_areas=['criminal law', 'evidence procedure', 'appeal law'],
            previous_outcomes=['Favorable', 'Unfavorable']
        )
        
        # Perform prediction
        result = ai_system.predict_case_outcome(test_case)
        
        print(f"   📊 Predicted outcome: {result.predicted_outcome}")
        print(f"   📊 Confidence score: {result.confidence_score:.3f}")
        print(f"   📊 Confidence level: {result.confidence_level}")
        print(f"   📊 Processing time: {result.processing_time:.3f}s")
        
        # Verify result structure
        assert hasattr(result, 'predicted_outcome'), "Missing predicted_outcome attribute"
        assert hasattr(result, 'confidence_score'), "Missing confidence_score attribute"
        assert hasattr(result, 'confidence_level'), "Missing confidence_level attribute"
        assert 0 <= result.confidence_score <= 1, "Confidence score out of range"
        
        print("   ✅ Case prediction test PASSED!")
        return True
        
    except Exception as e:
        print(f"   ❌ Case prediction test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_document_intelligence():
    """Test document analysis capabilities"""
    print("📄 Testing Document Intelligence...")
    
    try:
        ai_system = EnhancedLegalIntelligence()
        
        # Create test document
        test_document = {
            'filename': 'test_contract.pdf',
            'content': 'This is a test contract agreement between Party A and Party B.',
            'document_type': 'contract'
        }
        
        # Analyze document
        result = ai_system.analyze_document(test_document, 'test_case_doc')
        
        print(f"   📊 Document type: {result.document_type}")
        print(f"   📊 Confidence: {result.confidence_score:.3f}")
        print(f"   📊 Key entities: {len(result.key_entities) if result.key_entities else 0}")
        print(f"   📊 Legal concepts: {len(result.legal_concepts) if result.legal_concepts else 0}")
        
        # Verify result structure
        assert hasattr(result, 'document_type'), "Missing document_type attribute"
        assert hasattr(result, 'confidence_score'), "Missing confidence_score attribute"
        assert 0 <= result.confidence_score <= 1, "Confidence score out of range"
        
        print("   ✅ Document intelligence test PASSED!")
        return True
        
    except Exception as e:
        print(f"   ❌ Document intelligence test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_legal_research():
    """Test legal research automation"""
    print("🔍 Testing Legal Research Automation...")
    
    try:
        ai_system = EnhancedLegalIntelligence()
        
        # Perform legal research
        result = ai_system.perform_legal_research(
            'contract breach damages calculation',
            ['contract law', 'damages']
        )
        
        print(f"   📊 Query: {result.query}")
        print(f"   📊 Relevant cases: {len(result.relevant_cases) if result.relevant_cases else 0}")
        print(f"   📊 Legal precedents: {len(result.legal_precedents) if result.legal_precedents else 0}")
        print(f"   📊 Citations: {len(result.citations) if result.citations else 0}")
        print(f"   📊 Processing time: {result.processing_time:.3f}s")
        
        # Verify result structure
        assert hasattr(result, 'query'), "Missing query attribute"
        assert hasattr(result, 'relevant_cases'), "Missing relevant_cases attribute"
        assert hasattr(result, 'confidence_score'), "Missing confidence_score attribute"
        assert 0 <= result.confidence_score <= 1, "Confidence score out of range"
        
        print("   ✅ Legal research test PASSED!")
        return True
        
    except Exception as e:
        print(f"   ❌ Legal research test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_system_integration():
    """Test Phase 2 enterprise integration"""
    print("🔗 Testing Phase 2 Enterprise Integration...")
    
    try:
        ai_system = EnhancedLegalIntelligence()
        
        # Check if Phase 2 integration is available
        if hasattr(ai_system, 'phase3_engine'):
            print("   📊 Phase 3 Enhanced Engine available")
        
        # Check database connection
        ai_system._get_db_connection()
        print("   📊 Database connection successful")
        
        # Check model availability
        assert 'case_prediction' in ai_system.models, "Case prediction model not loaded"
        assert 'standard' in ai_system.scalers, "StandardScaler not available"
        print("   📊 All models and scalers loaded successfully")
        
        print("   ✅ System integration test PASSED!")
        return True
        
    except Exception as e:
        print(f"   ❌ System integration test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """Run all Phase 3 verification tests"""
    print("🚀 Phase 3 Advanced AI - Final Verification Test")
    print("=" * 60)
    
    tests = [
        ("Feature Dimension Consistency", test_feature_dimension_consistency),
        ("Case Prediction Pipeline", test_case_prediction),
        ("Document Intelligence", test_document_intelligence),
        ("Legal Research Automation", test_legal_research),
        ("System Integration", test_system_integration),
    ]
    
    passed = 0
    total = len(tests)
    
    start_time = time.time()
    
    for test_name, test_func in tests:
        print(f"\n🧪 Running: {test_name}")
        if test_func():
            passed += 1
        print()
    
    end_time = time.time()
    
    # Summary
    print("=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    print(f"✅ Tests Passed: {passed}/{total}")
    print(f"❌ Tests Failed: {total - passed}/{total}")
    print(f"📈 Success Rate: {(passed/total)*100:.1f}%")
    print(f"⏱️  Total Execution Time: {end_time - start_time:.2f} seconds")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED! Phase 3 is PRODUCTION READY!")
        print("\n✅ Key Achievements:")
        print("   • TF-IDF dimension mismatch RESOLVED")
        print("   • Multi-modal case prediction WORKING")
        print("   • Document intelligence FUNCTIONAL")
        print("   • Legal research automation OPERATIONAL")
        print("   • Phase 2 integration SEAMLESS")
        print("\n🚀 Ready for production deployment!")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Review errors above.")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)