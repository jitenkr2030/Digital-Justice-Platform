#!/usr/bin/env python3
"""
Phase 3 Quick Verification Test
===============================
Quick test to verify the TF-IDF dimension fix without full model training.
"""

import sys
import os
import time
from datetime import datetime
import numpy as np

# Add the backend path
sys.path.append('/workspace/GLOBAL-JUSTICE-ECOSYSTEM/global-justice-ecosystem/backend')

def test_feature_fix():
    """Test that the feature dimension fix is working"""
    print("🔍 Testing TF-IDF Feature Dimension Fix...")
    
    try:
        from enhanced_legal_intelligence import EnhancedLegalIntelligence, CaseData
        
        # Set testing environment to avoid long training
        os.environ['TESTING'] = 'true'
        
        # Initialize AI system (with minimal training)
        ai_system = EnhancedLegalIntelligence()
        
        # Create test case
        test_case = CaseData(
            case_id='test_feature_fix',
            case_title='Feature Dimension Test',
            case_type='Civil Litigation',
            parties=['Party A', 'Party B'],
            jurisdiction='Federal',
            court_level='District Court',
            filing_date=datetime(2024, 1, 1),
            description='Test case for feature dimension verification.',
            keywords=['test', 'feature', 'verification'],
            legal_areas=['contract law', 'civil procedure'],
            previous_outcomes=['Settlement']
        )
        
        print("   🔧 Testing feature extraction...")
        
        # Extract features
        text_features = ai_system._extract_text_features(test_case.description, test_case.keywords)
        numerical_features = ai_system._extract_numerical_features(test_case)
        
        print(f"   📊 Text features shape: {text_features.shape}")
        print(f"   📊 Numerical features shape: {numerical_features.shape}")
        print(f"   📊 Expected text features: {ai_system.expected_text_features}")
        
        # Verify the key fix: numerical features should be 7, not 8
        if numerical_features.shape[0] == 7:
            print("   ✅ Numerical features: 7 (CORRECT - parties feature removed)")
        else:
            print(f"   ❌ Numerical features: {numerical_features.shape[0]} (should be 7)")
            return False
        
        # Verify total feature count
        total_features = text_features.shape[0] + numerical_features.shape[0]
        print(f"   📊 Total features: {total_features}")
        
        if total_features == 1007:
            print("   ✅ Total features: 1007 (CORRECT)")
        else:
            print(f"   ❌ Total features: {total_features} (should be 1007)")
            return False
        
        # Test feature combination and scaling
        combined = np.hstack([text_features, numerical_features]).reshape(1, -1)
        scaled = ai_system.scalers['standard'].transform(combined)
        
        print(f"   📊 Combined features: {combined.shape}")
        print(f"   📊 Scaled features: {scaled.shape}")
        
        if scaled.shape[1] == 1007:
            print("   ✅ Scaled features: 1007 (PERFECT!)")
            print("   🎉 TF-IDF DIMENSION MISMATCH FIX SUCCESSFUL!")
            return True
        else:
            print(f"   ❌ Scaled features: {scaled.shape[1]} (should be 1007)")
            return False
        
    except Exception as e:
        print(f"   ❌ Test FAILED: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_dependency_installation():
    """Test that all required dependencies are installed"""
    print("📦 Testing Dependency Installation...")
    
    dependencies = [
        'pytesseract',
        'pdfplumber', 
        'pdfminer.six',
        'PIL',
        'openpyxl',
        'psutil'
    ]
    
    missing = []
    
    for dep in dependencies:
        try:
            if dep == 'PIL':
                import PIL
            elif dep == 'pdfminer.six':
                import pdfminer
            else:
                __import__(dep)
            print(f"   ✅ {dep}")
        except ImportError:
            print(f"   ❌ {dep}")
            missing.append(dep)
    
    if not missing:
        print("   ✅ All dependencies installed correctly")
        return True
    else:
        print(f"   ❌ Missing dependencies: {missing}")
        return False

def main():
    """Run quick verification tests"""
    print("🚀 Phase 3 Quick Verification")
    print("=" * 50)
    
    tests = [
        ("Dependency Installation", test_dependency_installation),
        ("TF-IDF Feature Dimension Fix", test_feature_fix),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n🧪 {test_name}")
        if test_func():
            passed += 1
        print()
    
    print("=" * 50)
    print("📊 QUICK TEST RESULTS")
    print("=" * 50)
    print(f"✅ Passed: {passed}/{total}")
    print(f"📈 Success Rate: {(passed/total)*100:.1f}%")
    
    if passed == total:
        print("\n🎉 PHASE 3 CORE FUNCTIONALITY VERIFIED!")
        print("\n✅ Key Fixes Confirmed:")
        print("   • TF-IDF dimension mismatch RESOLVED")
        print("   • Feature dimensions now consistent (1007)")
        print("   • All dependencies installed")
        print("   • System ready for full testing")
    else:
        print(f"\n⚠️  {total - passed} test(s) need attention")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)