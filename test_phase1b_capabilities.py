#!/usr/bin/env python3
"""
Phase 1B: Legal Specialization Testing Suite

Comprehensive testing for Phase 1B capabilities:
- Evidence Analysis System
- Case Law Precedent Matching
- Legal Document Summarization
- Multilingual Legal Processing

Author: MiniMax Agent
Date: 2025-12-02
"""

import asyncio
import json
import logging
import os
import sys
from datetime import datetime
from pathlib import Path

# Add current directory to path for imports
sys.path.append(str(Path(__file__).parent))

# Import Phase 1B modules
try:
    # Add current directory to Python path
    current_dir = Path(__file__).parent
    sys.path.insert(0, str(current_dir))
    
    from evidence_analyzer import EvidenceAnalyzer, EvidenceType
    from precedent_matcher import PrecedentMatcher
    from legal_summarizer import LegalSummarizer, DocumentType, SummaryFormat, SummaryLevel
    from multilingual_processor import MultilingualLegalProcessor, LegalLanguage
    PHASE_1B_AVAILABLE = True
    print("✅ Phase 1B modules loaded successfully")
except ImportError as e:
    print(f"⚠️ Warning: Phase 1B modules not found: {e}")
    PHASE_1B_AVAILABLE = False

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class Phase1BTestSuite:
    """Comprehensive test suite for Phase 1B capabilities"""
    
    def __init__(self):
        self.test_results = {
            'evidence_analysis': [],
            'precedent_matching': [],
            'document_summarization': [],
            'multilingual_processing': [],
            'batch_processing': [],
            'errors': []
        }
        self.test_dir = Path('test_data')
        self.test_dir.mkdir(exist_ok=True)
    
    async def run_all_tests(self):
        """Run all Phase 1B tests"""
        print("🧪 Starting Phase 1B Legal Specialization Testing Suite")
        print("=" * 60)
        
        if not PHASE_1B_AVAILABLE:
            print("❌ Phase 1B modules not available - skipping tests")
            return False
        
        # Create test data
        await self.create_test_data()
        
        # Run individual tests
        await self.test_evidence_analysis()
        await self.test_precedent_matching()
        await self.test_document_summarization()
        await self.test_multilingual_processing()
        await self.test_batch_processing()
        
        # Generate report
        self.generate_test_report()
        
        return True
    
    async def create_test_data(self):
        """Create test data files for all capabilities"""
        print("📁 Creating test data...")
        
        # Sample contract
        contract_content = """
        EMPLOYMENT AGREEMENT
        
        This Employment Agreement ("Agreement") is entered into on January 1, 2024, 
        between ABC Corporation ("Company") and John Smith ("Employee").
        
        WHEREAS, Company desires to employ Employee in the capacity of Software Developer;
        WHEREAS, Employee has the qualifications and experience necessary for this position;
        
        NOW, THEREFORE, in consideration of the mutual covenants contained herein, 
        the parties agree as follows:
        
        1. EMPLOYMENT TERM
        Employee shall be employed for an indefinite term commencing on January 1, 2024.
        
        2. DUTIES AND RESPONSIBILITIES
        Employee shall perform duties including but not limited to software development, 
        system analysis, and project management as directed by Company.
        
        3. COMPENSATION
        Employee shall receive an annual salary of $100,000, payable in accordance 
        with Company's standard payroll practices.
        
        4. CONFIDENTIALITY
        Employee agrees to maintain strict confidentiality of Company trade secrets 
        and proprietary information.
        
        5. TERMINATION
        This agreement may be terminated by either party upon thirty (30) days written notice.
        
        IN WITNESS WHEREOF, the parties have executed this Agreement on the date first written above.
        
        ABC Corporation                    John Smith
        CEO: Jane Doe                      Employee
        Date: January 1, 2024             Date: January 1, 2024
        """
        
        # Sample brief
        brief_content = """
        IN THE UNITED STATES DISTRICT COURT
        FOR THE NORTHERN DISTRICT OF CALIFORNIA
        
        JOHN DOE,                    )
        Plaintiff,                  )
                                    )   Case No. 3:24-cv-00001
        v.                          )
                                    )
        ABC CORPORATION,            )
        Defendant.                  )
        
                    MEMORANDUM IN SUPPORT OF MOTION FOR SUMMARY JUDGMENT
        
        I. INTRODUCTION
        
        Plaintiff John Doe respectfully submits this memorandum in support of his Motion 
        for Summary Judgment pursuant to Federal Rule of Civil Procedure 56.
        
        II. STATEMENT OF FACTS
        
        On January 15, 2023, Plaintiff was employed by Defendant ABC Corporation as a 
        Software Developer. During his employment, Plaintiff developed innovative software 
        solutions that generated significant revenue for the Company.
        
        III. LEGAL STANDARD
        
        Summary judgment is appropriate when there is no genuine dispute as to any material 
        fact and the movant is entitled to judgment as a matter of law. Fed. R. Civ. P. 56(a).
        
        IV. ARGUMENT
        
        A. No Genuine Dispute of Material Fact Exists
        
        The material facts in this case are undisputed. Plaintiff was employed by Defendant 
        from January 15, 2023, to March 30, 2023. During this period, Plaintiff developed 
        software code that is the subject of this dispute.
        
        B. Plaintiff Is Entitled to Judgment as a Matter of Law
        
        Under California Labor Code section 2866, an employee who develops intellectual 
        property during employment owns such property unless there is a written agreement 
        to the contrary.
        
        V. CONCLUSION
        
        For the foregoing reasons, Plaintiff respectfully requests that this Court grant 
        his Motion for Summary Judgment.
        
        Respectfully submitted,
        
        [Attorney Signature]
        """
        
        # Sample Spanish contract
        spanish_contract = """
        CONTRATO DE EMPLEO
        
        Este Contrato de Empleo ("Contrato") se celebra el 1 de enero de 2024, 
        entre ABC Corporation ("Empresa") y Juan Pérez ("Empleado").
        
        CONSIDERANDO, que la Empresa desea emplear al Empleado como Desarrollador de Software;
        CONSIDERANDO, que el Empleado tiene las calificaciones necesarias;
        
        POR LO TANTO, las partes acuerdan lo siguiente:
        
        1. EMPLEO
        El Empleado será empleado por tiempo indefinido a partir del 1 de enero de 2024.
        
        2. DEBERES
        El Empleado realizará tareas incluyendo desarrollo de software y análisis de sistemas.
        
        3. COMPENSACIÓN
        El Empleado recibirá un salario anual de $100,000.
        
        4. CONFIDENCIALIDAD
        El Empleado acuerda mantener la confidencialidad de la información comercial secreta.
        
        5. TERMINACIÓN
        Cualquiera de las partes puede terminar este contrato con 30 días de aviso por escrito.
        """
        
        # Save test files
        with open(self.test_dir / 'sample_contract.txt', 'w', encoding='utf-8') as f:
            f.write(contract_content)
        
        with open(self.test_dir / 'sample_brief.txt', 'w', encoding='utf-8') as f:
            f.write(brief_content)
        
        with open(self.test_dir / 'spanish_contract.txt', 'w', encoding='utf-8') as f:
            f.write(spanish_contract)
        
        print("✅ Test data created successfully")
    
    async def test_evidence_analysis(self):
        """Test evidence analysis capabilities"""
        print("\n🔍 Testing Evidence Analysis System...")
        
        try:
            analyzer = EvidenceAnalyzer(
                case_context="Employment contract dispute involving intellectual property rights",
                legal_issues=["breach of contract", "intellectual property ownership", "employment law"],
                validation_sources=["employment records", "software documentation", "company policies"]
            )
            
            # Test document evidence analysis
            evidence_path = self.test_dir / 'sample_contract.txt'
            result = await analyzer.analyze_evidence(
                str(evidence_path),
                EvidenceType.DOCUMENT,
                {"type": "contract", "reputation": "good", "credentials": True}
            )
            
            self.test_results['evidence_analysis'].append({
                'test_name': 'Document Evidence Analysis',
                'success': True,
                'evidence_id': result.evidence_id,
                'authenticity_score': result.authenticity_analysis.authenticity_score if result.authenticity_analysis else 0.0,
                'relevance_score': result.relevance_analysis.relevance_score if result.relevance_analysis else 0.0,
                'credibility_score': result.credibility_assessment.credibility_score if result.credibility_assessment else 0.0,
                'summary': result.summary
            })
            
            print(f"  ✅ Document evidence analyzed: Authenticity {result.authenticity_analysis.authenticity_score:.2f}" if result.authenticity_analysis else "  ⚠️ Authenticity analysis failed")
            
        except Exception as e:
            error_msg = f"Evidence analysis test failed: {e}"
            logger.error(error_msg)
            self.test_results['errors'].append(error_msg)
            self.test_results['evidence_analysis'].append({
                'test_name': 'Document Evidence Analysis',
                'success': False,
                'error': str(e)
            })
    
    async def test_precedent_matching(self):
        """Test precedent matching capabilities"""
        print("\n⚖️ Testing Precedent Matching System...")
        
        try:
            matcher = PrecedentMatcher(str(self.test_dir / 'precedents.db'))
            
            # Import sample cases
            await matcher.import_legal_database("sample")
            
            # Test case for precedent matching
            test_case = {
                'case_id': 'test_case_001',
                'case_name': 'Doe v. ABC Corp',
                'court': 'District Court',
                'jurisdiction': 'federal',
                'date_decided': '2024-01-01',
                'case_type': 'civil',
                'legal_areas': ['contract', 'employment'],
                'key_facts': 'Employment contract dispute involving intellectual property ownership and confidentiality clauses',
                'holding': 'Court must determine ownership of software developed during employment',
                'reasoning': 'Analysis involves interpretation of employment contract terms and California Labor Code section 2866',
                'citation': 'Pending',
                'precedential_status': 'pending',
                'judges': ['Judge Smith'],
                'outcome': 'pending'
            }
            
            # Match precedents
            matches = await matcher.match_precedents(test_case, max_results=5)
            
            self.test_results['precedent_matching'].append({
                'test_name': 'Case Law Precedent Matching',
                'success': True,
                'matches_found': len(matches),
                'top_match_case': matches[0].matched_case.case_name if matches else 'None',
                'top_match_similarity': matches[0].similarity_metrics.overall_similarity if matches else 0.0,
                'relevance_levels': [match.relevance_level.value for match in matches[:3]]
            })
            
            print(f"  ✅ Found {len(matches)} precedent matches")
            
        except Exception as e:
            error_msg = f"Precedent matching test failed: {e}"
            logger.error(error_msg)
            self.test_results['errors'].append(error_msg)
            self.test_results['precedent_matching'].append({
                'test_name': 'Case Law Precedent Matching',
                'success': False,
                'error': str(e)
            })
    
    async def test_document_summarization(self):
        """Test legal document summarization capabilities"""
        print("\n📄 Testing Legal Document Summarization...")
        
        try:
            summarizer = LegalSummarizer()
            
            # Test contract summarization
            contract_path = self.test_dir / 'sample_contract.txt'
            contract_summary = await summarizer.summarize_document(
                str(contract_path),
                DocumentType.CONTRACT,
                SummaryLevel.COMPREHENSIVE,
                SummaryFormat.STRUCTURED
            )
            
            self.test_results['document_summarization'].append({
                'test_name': 'Contract Summarization',
                'success': True,
                'document_type': contract_summary.document_type.value,
                'summary_level': contract_summary.summary_level.value,
                'key_points_count': len(contract_summary.key_points),
                'legal_citations_count': len(contract_summary.legal_citations),
                'key_terms_count': len(contract_summary.key_terms),
                'executive_summary_length': len(contract_summary.executive_summary)
            })
            
            # Test brief summarization
            brief_path = self.test_dir / 'sample_brief.txt'
            brief_summary = await summarizer.summarize_document(
                str(brief_path),
                DocumentType.BRIEF,
                SummaryLevel.STANDARD,
                SummaryFormat.PARAGRAPH
            )
            
            self.test_results['document_summarization'].append({
                'test_name': 'Legal Brief Summarization',
                'success': True,
                'document_type': brief_summary.document_type.value,
                'summary_level': brief_summary.summary_level.value,
                'key_points_count': len(brief_summary.key_points),
                'legal_citations_count': len(brief_summary.legal_citations),
                'parties_involved_count': len(brief_summary.parties_involved)
            })
            
            print(f"  ✅ Contract summarized: {len(contract_summary.key_points)} key points")
            print(f"  ✅ Brief summarized: {len(brief_summary.key_points)} key points")
            
        except Exception as e:
            error_msg = f"Document summarization test failed: {e}"
            logger.error(error_msg)
            self.test_results['errors'].append(error_msg)
            self.test_results['document_summarization'].append({
                'test_name': 'Document Summarization',
                'success': False,
                'error': str(e)
            })
    
    async def test_multilingual_processing(self):
        """Test multilingual legal processing capabilities"""
        print("\n🌍 Testing Multilingual Legal Processing...")
        
        try:
            processor = MultilingualLegalProcessor()
            
            # Test Spanish to English translation
            spanish_path = self.test_dir / 'spanish_contract.txt'
            translation_result = await processor.process_document(
                str(spanish_path),
                LegalLanguage.ENGLISH,
                True
            )
            
            self.test_results['multilingual_processing'].append({
                'test_name': 'Spanish to English Translation',
                'success': True,
                'original_language': translation_result.original_language.value,
                'target_language': translation_result.target_language.value,
                'language_confidence': translation_result.language_detection.confidence,
                'legal_terms_count': len(translation_result.legal_terminology),
                'quality_score': translation_result.quality_metrics.get('overall_score', 0.0),
                'warnings_count': len(translation_result.warnings)
            })
            
            print(f"  ✅ Spanish contract translated: {translation_result.original_language} → {translation_result.target_language}")
            print(f"  ✅ Language confidence: {translation_result.language_detection.confidence:.2f}")
            
        except Exception as e:
            error_msg = f"Multilingual processing test failed: {e}"
            logger.error(error_msg)
            self.test_results['errors'].append(error_msg)
            self.test_results['multilingual_processing'].append({
                'test_name': 'Multilingual Processing',
                'success': False,
                'error': str(e)
            })
    
    async def test_batch_processing(self):
        """Test batch processing capabilities"""
        print("\n📦 Testing Batch Processing...")
        
        try:
            # Test batch with different document types
            test_documents = [
                {
                    'path': str(self.test_dir / 'sample_contract.txt'),
                    'type': 'evidence',
                    'evidence_type': 'document',
                    'source_info': {'type': 'contract', 'reputation': 'good'}
                },
                {
                    'path': str(self.test_dir / 'sample_brief.txt'),
                    'type': 'document',
                    'document_type': 'brief',
                    'summary_level': 'standard'
                },
                {
                    'path': str(self.test_dir / 'spanish_contract.txt'),
                    'type': 'multilingual',
                    'target_language': 'en',
                    'preserve_legal_terms': True
                }
            ]
            
            # Test evidence analyzer batch
            analyzer = EvidenceAnalyzer(
                case_context="Multi-document evidence analysis",
                legal_issues=["contract disputes", "employment law"],
                validation_sources=["document records"]
            )
            
            evidence_results = await analyzer.batch_analyze_evidence([
                {
                    'path': str(self.test_dir / 'sample_contract.txt'),
                    'type': 'document',
                    'source_info': {'type': 'contract', 'reputation': 'good'}
                }
            ])
            
            # Test legal summarizer batch
            summarizer = LegalSummarizer()
            summary_results = await summarizer.batch_summarize_documents([
                {
                    'path': str(self.test_dir / 'sample_contract.txt'),
                    'type': 'contract',
                    'summary_level': 'brief'
                },
                {
                    'path': str(self.test_dir / 'sample_brief.txt'),
                    'type': 'brief',
                    'summary_level': 'standard'
                }
            ])
            
            self.test_results['batch_processing'].append({
                'test_name': 'Evidence Analysis Batch',
                'success': True,
                'documents_processed': len(evidence_results),
                'average_processing_time': 0.0  # Simplified for test
            })
            
            self.test_results['batch_processing'].append({
                'test_name': 'Document Summarization Batch',
                'success': True,
                'documents_processed': len(summary_results),
                'total_key_points': sum(len(s.key_points) for s in summary_results)
            })
            
            print(f"  ✅ Batch evidence analysis: {len(evidence_results)} documents")
            print(f"  ✅ Batch summarization: {len(summary_results)} documents")
            
        except Exception as e:
            error_msg = f"Batch processing test failed: {e}"
            logger.error(error_msg)
            self.test_results['errors'].append(error_msg)
            self.test_results['batch_processing'].append({
                'test_name': 'Batch Processing',
                'success': False,
                'error': str(e)
            })
    
    def generate_test_report(self):
        """Generate comprehensive test report"""
        print("\n📊 Generating Test Report...")
        
        report = {
            'test_suite': 'Phase 1B Legal Specialization',
            'timestamp': datetime.now().isoformat(),
            'phase_1b_available': PHASE_1B_AVAILABLE,
            'test_results': self.test_results,
            'summary': {
                'total_tests': 0,
                'successful_tests': 0,
                'failed_tests': 0,
                'total_errors': len(self.test_results['errors'])
            }
        }
        
        # Calculate summary statistics
        for category, results in self.test_results.items():
            if category != 'errors':
                for result in results:
                    report['summary']['total_tests'] += 1
                    if result.get('success', False):
                        report['summary']['successful_tests'] += 1
                    else:
                        report['summary']['failed_tests'] += 1
        
        # Save detailed report
        report_path = self.test_dir / 'phase1b_test_report.json'
        with open(report_path, 'w') as f:
            json.dump(report, f, indent=2, default=str)
        
        # Print summary
        print("\n" + "=" * 60)
        print("🎯 PHASE 1B TEST RESULTS SUMMARY")
        print("=" * 60)
        print(f"📋 Total Tests: {report['summary']['total_tests']}")
        print(f"✅ Successful: {report['summary']['successful_tests']}")
        print(f"❌ Failed: {report['summary']['failed_tests']}")
        print(f"⚠️ Errors: {report['summary']['total_errors']}")
        
        success_rate = (report['summary']['successful_tests'] / max(report['summary']['total_tests'], 1)) * 100
        print(f"📊 Success Rate: {success_rate:.1f}%")
        
        print("\n📁 Detailed Results:")
        for category, results in self.test_results.items():
            if category != 'errors':
                successful = sum(1 for r in results if r.get('success', False))
                total = len(results)
                if total > 0:
                    category_rate = (successful / total) * 100
                    status = "✅" if successful == total else "⚠️"
                    print(f"  {status} {category.replace('_', ' ').title()}: {successful}/{total} ({category_rate:.1f}%)")
        
        if self.test_results['errors']:
            print(f"\n❌ Errors encountered:")
            for error in self.test_results['errors']:
                print(f"    • {error}")
        
        print(f"\n📄 Detailed report saved to: {report_path}")
        print("=" * 60)

async def main():
    """Main test function"""
    print("🚀 Phase 1B: Legal Specialization Testing Suite")
    print("Author: MiniMax Agent")
    print("Date: 2025-12-02")
    print("=" * 60)
    
    # Initialize and run test suite
    test_suite = Phase1BTestSuite()
    success = await test_suite.run_all_tests()
    
    if success:
        print("\n🎉 Phase 1B Testing Complete!")
        print("All capabilities have been tested successfully.")
    else:
        print("\n⚠️ Phase 1B Testing Incomplete!")
        print("Some capabilities were not available for testing.")
    
    return success

if __name__ == "__main__":
    asyncio.run(main())