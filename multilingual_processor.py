#!/usr/bin/env python3
"""
Multilingual Legal Processing System - Phase 1B: Legal Specialization

Advanced multilingual processing for legal documents:
- Language detection and classification
- Legal terminology preservation and translation
- Cross-lingual legal concept mapping
- Multilingual document parsing and analysis
- Cultural and jurisdictional context awareness
- Quality validation and accuracy checking

Author: MiniMax Agent
Date: 2025-12-02
"""

import asyncio
import json
import logging
import numpy as np
import pandas as pd
import re
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple, Union
from dataclasses import dataclass, asdict
from enum import Enum
import langdetect
from langdetect import detect, DetectorFactory
from googletrans import Translator
import nltk
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.corpus import stopwords
import sentencepiece as spm
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import warnings
warnings.filterwarnings('ignore')

# Configure language detection
DetectorFactory.seed = 0

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class LegalLanguage(Enum):
    """Supported legal languages"""
    ENGLISH = "en"
    SPANISH = "es"
    FRENCH = "fr"
    CHINESE_SIMPLIFIED = "zh-cn"
    CHINESE_TRADITIONAL = "zh-tw"
    ARABIC = "ar"
    GERMAN = "de"
    ITALIAN = "it"
    PORTUGUESE = "pt"
    RUSSIAN = "ru"
    JAPANESE = "ja"
    KOREAN = "ko"

class TranslationQuality(Enum):
    """Translation quality levels"""
    EXCELLENT = "excellent"    # 95-100%
    VERY_GOOD = "very_good"    # 85-94%
    GOOD = "good"             # 75-84%
    FAIR = "fair"             # 65-74%
    POOR = "poor"             # 50-64%
    UNACCEPTABLE = "unacceptable"  # <50%

class LegalContext(Enum):
    """Legal context types"""
    COMMON_LAW = "common_law"
    CIVIL_LAW = "civil_law"
    MIXED_LAW = "mixed_law"
    RELIGIOUS_LAW = "religious_law"
    INTERNATIONAL = "international"

@dataclass
class LanguageDetection:
    """Language detection result"""
    primary_language: LegalLanguage
    confidence: float
    alternative_languages: List[Tuple[LegalLanguage, float]]
    script_type: str  # latin, cjk, arabic, cyrillic, etc.
    encoding: str

@dataclass
class LegalTermTranslation:
    """Legal term translation with context"""
    original_term: str
    source_language: LegalLanguage
    target_language: LegalLanguage
    translated_term: str
    confidence: float
    context_legal_area: str
    jurisdiction_specific: bool
    alternative_translations: List[str]
    usage_examples: List[str]

@dataclass
class DocumentAnalysis:
    """Multilingual document analysis result"""
    document_id: str
    original_language: LegalLanguage
    target_language: LegalLanguage
    language_detection: LanguageDetection
    translated_content: str
    legal_terminology: List[LegalTermTranslation]
    cultural_context: Dict[str, Any]
    jurisdictional_mapping: Dict[str, str]
    quality_metrics: Dict[str, Any]
    warnings: List[str]

class LegalTerminologyDatabase:
    """Database for legal terminology across languages"""
    
    def __init__(self):
        self.terminology_db = self._initialize_terminology_database()
        self.legal_concepts = self._initialize_legal_concepts()
        
    def _initialize_terminology_database(self) -> Dict[str, Dict[str, Dict[str, Any]]]:
        """Initialize legal terminology database"""
        return {
            'contract': {
                'en': {
                    'term': 'contract',
                    'definition': 'A legally binding agreement',
                    'legal_areas': ['contract_law', 'commercial'],
                    'jurisdictions': ['common_law', 'civil_law']
                },
                'es': {
                    'term': 'contrato',
                    'definition': 'Acuerdo legalmente vinculante',
                    'legal_areas': ['derecho_contractual', 'comercial'],
                    'jurisdictions': ['derecho_civil']
                },
                'fr': {
                    'term': 'contrat',
                    'definition': 'Accord juridiquement contraignant',
                    'legal_areas': ['droit_contractuel', 'commercial'],
                    'jurisdictions': ['droit_civil']
                },
                'zh-cn': {
                    'term': '合同',
                    'definition': '具有法律约束力的协议',
                    'legal_areas': ['合同法', '商业法'],
                    'jurisdictions': ['民法体系']
                },
                'ar': {
                    'term': 'عقد',
                    'definition': 'اتفاقية ملزمة قانونياً',
                    'legal_areas': ['القانون المدني', 'التجاري'],
                    'jurisdictions': ['النظام القانوني المدني']
                }
            },
            'tort': {
                'en': {
                    'term': 'tort',
                    'definition': 'Civil wrong causing harm',
                    'legal_areas': ['tort_law', 'civil_law'],
                    'jurisdictions': ['common_law']
                },
                'es': {
                    'term': 'agravio',
                    'definition': 'Acto ilícito civil que causa daño',
                    'legal_areas': ['derecho_de_daños', 'civil'],
                    'jurisdictions': ['derecho_común']
                },
                'fr': {
                    'term': 'délit',
                    'definition': 'Acte illégal civil causant un préjudice',
                    'legal_areas': ['droit_délictuel', 'civil'],
                    'jurisdictions': ['droit_civil']
                },
                'zh-cn': {
                    'term': '侵权',
                    'definition': '造成损害的民事违法行为',
                    'legal_areas': ['侵权法', '民法'],
                    'jurisdictions': ['民法体系']
                },
                'ar': {
                    'term': 'ضرر',
                    'definition': 'خطأ مدني يسبب ضرر',
                    'legal_areas': ['قانون الضرر', 'المدني'],
                    'jurisdictions': ['النظام القانوني المدني']
                }
            },
            'negligence': {
                'en': {
                    'term': 'negligence',
                    'definition': 'Failure to exercise reasonable care',
                    'legal_areas': ['tort_law', 'civil_liability'],
                    'jurisdictions': ['common_law']
                },
                'es': {
                    'term': 'negligencia',
                    'definition': 'Falta de cuidado razonable',
                    'legal_areas': ['derecho_de_daños', 'responsabilidad_civil'],
                    'jurisdictions': ['derecho_común']
                },
                'fr': {
                    'term': 'négligence',
                    'definition': 'Manque de diligence raisonnable',
                    'legal_areas': ['droit_délictuel', 'responsabilité_civile'],
                    'jurisdictions': ['droit_civil']
                },
                'zh-cn': {
                    'term': '过失',
                    'definition': '未能谨慎行使合理注意义务',
                    'legal_areas': ['侵权法', '民事责任'],
                    'jurisdictions': ['民法体系']
                },
                'ar': {
                    'term': 'إهمال',
                    'definition': 'فشل في ممارسة العناية المعقولة',
                    'legal_areas': ['قانون الضرر', 'المسؤولية المدنية'],
                    'jurisdictions': ['النظام القانوني المدني']
                }
            }
            # Additional terms would be added here
        }
    
    def _initialize_legal_concepts(self) -> Dict[str, Dict[str, Any]]:
        """Initialize legal concept mappings"""
        return {
            'civil_rights': {
                'en': ['civil rights', 'constitutional rights', 'human rights'],
                'es': ['derechos civiles', 'derechos constitucionales', 'derechos humanos'],
                'fr': ['droits civils', 'droits constitutionnels', 'droits de l\'homme'],
                'zh-cn': ['公民权利', '宪法权利', '人权'],
                'ar': ['الحقوق المدنية', 'الحقوق الدستورية', 'حقوق الإنسان']
            },
            'contract_law': {
                'en': ['contract', 'agreement', 'consideration', 'offer', 'acceptance'],
                'es': ['contrato', 'acuerdo', 'consideración', 'oferta', 'aceptación'],
                'fr': ['contrat', 'accord', 'considération', 'offre', 'acceptation'],
                'zh-cn': ['合同', '协议', '对价', '要约', '承诺'],
                'ar': ['عقد', 'اتفاقية', 'اعتبار', 'عرض', 'قبول']
            },
            'criminal_law': {
                'en': ['crime', 'offense', 'penalty', 'conviction', 'sentencing'],
                'es': ['crimen', 'delito', 'pena', 'condena', 'sentencia'],
                'fr': ['crime', 'délit', 'peine', 'condamnation', 'sentence'],
                'zh-cn': ['犯罪', '违法行为', '刑罚', '定罪', '判决'],
                'ar': ['جريمة', 'جنحة', 'عقوبة', 'إدانة', 'حكم']
            }
        }
    
    def lookup_legal_term(self, term: str, source_lang: LegalLanguage, 
                         target_lang: LegalLanguage) -> Optional[LegalTermTranslation]:
        """Look up legal term translation"""
        term_lower = term.lower().strip()
        
        # Search through terminology database
        for concept, languages in self.terminology_db.items():
            if source_lang.value in languages and target_lang.value in languages:
                if term_lower == languages[source_lang.value]['term'].lower():
                    source_info = languages[source_lang.value]
                    target_info = languages[target_lang.value]
                    
                    return LegalTermTranslation(
                        original_term=term,
                        source_language=source_lang,
                        target_language=target_lang,
                        translated_term=target_info['term'],
                        confidence=0.95,  # High confidence for database terms
                        context_legal_area=source_info['legal_areas'][0] if source_info['legal_areas'] else '',
                        jurisdiction_specific=len(source_info['jurisdictions']) == 1,
                        alternative_translations=[],
                        usage_examples=[]
                    )
        
        # Search through legal concepts
        for concept, language_terms in self.legal_concepts.items():
            if source_lang.value in language_terms and target_lang.value in language_terms:
                source_terms = language_terms[source_lang.value]
                target_terms = language_terms[target_lang.value]
                
                if term_lower in [t.lower() for t in source_terms]:
                    source_index = next(i for i, t in enumerate(source_terms) if t.lower() == term_lower)
                    if source_index < len(target_terms):
                        return LegalTermTranslation(
                            original_term=term,
                            source_language=source_lang,
                            target_language=target_lang,
                            translated_term=target_terms[source_index],
                            confidence=0.9,
                            context_legal_area=concept,
                            jurisdiction_specific=False,
                            alternative_translations=target_terms,
                            usage_examples=[]
                        )
        
        return None
    
    def get_all_translations(self, term: str, source_lang: LegalLanguage) -> List[LegalTermTranslation]:
        """Get all available translations for a term"""
        translations = []
        
        target_languages = [lang for lang in LegalLanguage if lang != source_lang]
        
        for target_lang in target_languages:
            translation = self.lookup_legal_term(term, source_lang, target_lang)
            if translation:
                translations.append(translation)
        
        return translations

class LanguageDetector:
    """Advanced language detection for legal documents"""
    
    def __init__(self):
        self.stopwords_cache = {}
        self.detector_models = {}
        
    async def detect_language(self, text: str) -> LanguageDetection:
        """Detect language of legal document"""
        logger.info("Detecting document language")
        
        try:
            # Primary detection using langdetect
            detected_lang_code = detect(text)
            primary_language = LegalLanguage(detected_lang_code)
            
            # Calculate confidence (langdetect doesn't provide confidence, so we estimate)
            confidence = self._estimate_confidence(text, primary_language)
            
            # Alternative language detection
            alternative_languages = await self._detect_alternative_languages(text)
            
            # Detect script type
            script_type = self._detect_script_type(text)
            
            # Detect encoding
            encoding = self._detect_encoding(text)
            
            detection = LanguageDetection(
                primary_language=primary_language,
                confidence=confidence,
                alternative_languages=alternative_languages,
                script_type=script_type,
                encoding=encoding
            )
            
            logger.info(f"Language detected: {primary_language.value} (confidence: {confidence:.2f})")
            return detection
            
        except Exception as e:
            logger.error(f"Error in language detection: {e}")
            # Default to English if detection fails
            return LanguageDetection(
                primary_language=LegalLanguage.ENGLISH,
                confidence=0.1,
                alternative_languages=[],
                script_type="latin",
                encoding="utf-8"
            )
    
    def _estimate_confidence(self, text: str, language: LegalLanguage) -> float:
        """Estimate detection confidence"""
        # Simple heuristic: longer text = higher confidence
        word_count = len(text.split())
        
        if word_count < 10:
            return 0.3
        elif word_count < 50:
            return 0.6
        elif word_count < 200:
            return 0.8
        else:
            return 0.9
    
    async def _detect_alternative_languages(self, text: str) -> List[Tuple[LegalLanguage, float]]:
        """Detect alternative possible languages"""
        alternatives = []
        
        # Get language probabilities using langdetect
        try:
            from langdetect import detect_langs
            detected_langs = detect_langs(text)
            
            for det_lang in detected_langs[:3]:  # Top 3 alternatives
                if det_lang.lang != 'en':  # Exclude primary language
                    try:
                        legal_lang = LegalLanguage(det_lang.lang)
                        alternatives.append((legal_lang, det_lang.prob))
                    except ValueError:
                        continue
                        
        except Exception as e:
            logger.warning(f"Could not detect alternative languages: {e}")
        
        return alternatives
    
    def _detect_script_type(self, text: str) -> str:
        """Detect script type of text"""
        # Check for CJK characters
        if re.search(r'[\u4e00-\u9fff]', text):
            return 'cjk'
        
        # Check for Arabic script
        if re.search(r'[\u0600-\u06ff]', text):
            return 'arabic'
        
        # Check for Cyrillic
        if re.search(r'[\u0400-\u04ff]', text):
            return 'cyrillic'
        
        # Check for Latin
        if re.search(r'[a-zA-Z]', text):
            return 'latin'
        
        return 'unknown'
    
    def _detect_encoding(self, text: str) -> str:
        """Detect text encoding"""
        # Simple heuristic based on character patterns
        if self._detect_script_type(text) == 'cjk':
            return 'utf-8'  # Most common for CJK
        elif self._detect_script_type(text) == 'arabic':
            return 'utf-8'  # Most common for Arabic
        elif self._detect_script_type(text) == 'latin':
            return 'utf-8'  # Most common for Latin scripts
        else:
            return 'utf-8'  # Default

class LegalTranslator:
    """Advanced legal document translator"""
    
    def __init__(self, terminology_db: LegalTerminologyDatabase):
        self.terminology_db = terminology_db
        self.translator = Translator()
        self.translation_cache = {}
        self.stopwords_cache = {}
        
    async def translate_document(self, text: str, source_lang: LegalLanguage, 
                               target_lang: LegalLanguage) -> Dict[str, Any]:
        """Translate legal document with terminology preservation"""
        logger.info(f"Translating document from {source_lang.value} to {target_lang.value}")
        
        try:
            # Segment document into sentences
            sentences = self._segment_sentences(text, source_lang)
            
            # Translate sentences
            translated_sentences = []
            legal_terms_found = []
            
            for sentence in sentences:
                # Check for legal terms in sentence
                legal_terms = await self._extract_legal_terms(sentence, source_lang)
                
                # Translate sentence
                translated_sentence = await self._translate_sentence_with_terms(
                    sentence, legal_terms, source_lang, target_lang
                )
                
                translated_sentences.append(translated_sentence)
                legal_terms_found.extend(legal_terms)
            
            # Combine translated sentences
            translated_text = ' '.join(translated_sentences)
            
            # Process legal terminology
            legal_terminology = await self._process_legal_terminology(
                legal_terms_found, source_lang, target_lang
            )
            
            # Calculate translation quality
            quality_metrics = await self._calculate_translation_quality(
                text, translated_text, source_lang, target_lang
            )
            
            return {
                'translated_text': translated_text,
                'legal_terminology': legal_terminology,
                'quality_metrics': quality_metrics,
                'word_count': {
                    'source': len(text.split()),
                    'target': len(translated_text.split())
                },
                'legal_terms_count': len(legal_terms_found)
            }
            
        except Exception as e:
            logger.error(f"Error in document translation: {e}")
            raise
    
    def _segment_sentences(self, text: str, language: LegalLanguage) -> List[str]:
        """Segment text into sentences based on language"""
        if language in [LegalLanguage.ENGLISH, LegalLanguage.SPANISH, 
                       LegalLanguage.FRENCH, LegalLanguage.GERMAN, LegalLanguage.ITALIAN]:
            # Use NLTK for Latin-script languages
            try:
                sentences = sent_tokenize(text)
                return [s.strip() for s in sentences if s.strip()]
            except:
                # Fallback to regex
                return re.split(r'[.!?]+', text)
        else:
            # Use regex for other languages
            # Simple sentence segmentation for CJK and Arabic
            sentence_patterns = {
                LegalLanguage.CHINESE_SIMPLIFIED: r'[。！？]+',
                LegalLanguage.CHINESE_TRADITIONAL: r'[。！？]+',
                LegalLanguage.ARABIC: r'[.!?]+',
            }
            
            pattern = sentence_patterns.get(language, r'[.!?]+')
            sentences = re.split(pattern, text)
            return [s.strip() for s in sentences if s.strip()]
    
    async def _extract_legal_terms(self, sentence: str, language: LegalLanguage) -> List[str]:
        """Extract legal terms from sentence"""
        legal_terms = []
        
        # Get stopwords for the language
        stopwords_set = self._get_stopwords(language)
        
        # Tokenize sentence
        if language == LegalLanguage.ARABIC:
            # Arabic tokenization (simplified)
            words = re.findall(r'\b\w+\b', sentence)
        elif language in [LegalLanguage.CHINESE_SIMPLIFIED, LegalLanguage.CHINESE_TRADITIONAL]:
            # Chinese character segmentation (simplified - no proper segmentation)
            words = re.findall(r'[\w]+', sentence)
        else:
            # Latin script languages
            words = word_tokenize(sentence.lower())
        
        # Look for legal terms in terminology database
        for concept, lang_data in self.terminology_db.terminology_db.items():
            if language.value in lang_data:
                term_info = lang_data[language.value]
                original_term = term_info['term']
                
                # Check if term appears in sentence
                if original_term.lower() in sentence.lower():
                    legal_terms.append(original_term)
        
        # Remove stopwords and duplicates
        filtered_terms = [term for term in legal_terms 
                         if term.lower() not in stopwords_set]
        
        return list(set(filtered_terms))
    
    def _get_stopwords(self, language: LegalLanguage) -> set:
        """Get stopwords for language"""
        if language not in self.stopwords_cache:
            try:
                if language == LegalLanguage.ENGLISH:
                    stopwords_set = set(stopwords.words('english'))
                elif language == LegalLanguage.SPANISH:
                    stopwords_set = set(stopwords.words('spanish'))
                elif language == LegalLanguage.FRENCH:
                    stopwords_set = set(stopwords.words('french'))
                else:
                    # For other languages, use basic stopword lists
                    stopwords_set = set()  # Placeholder
                
                self.stopwords_cache[language] = stopwords_set
                
            except Exception as e:
                logger.warning(f"Could not load stopwords for {language.value}: {e}")
                self.stopwords_cache[language] = set()
        
        return self.stopwords_cache[language]
    
    async def _translate_sentence_with_terms(self, sentence: str, legal_terms: List[str],
                                           source_lang: LegalLanguage, 
                                           target_lang: LegalLanguage) -> str:
        """Translate sentence while preserving legal terms"""
        
        # First, try to use terminology database for exact matches
        translated_sentence = sentence
        term_replacements = {}
        
        for term in legal_terms:
            # Look up in terminology database
            term_translation = self.terminology_db.lookup_legal_term(
                term, source_lang, target_lang
            )
            
            if term_translation:
                term_replacements[term] = term_translation.translated_term
        
        # Replace known legal terms
        for original_term, translated_term in term_replacements.items():
            # Use word boundaries to avoid partial replacements
            pattern = r'\b' + re.escape(original_term) + r'\b'
            translated_sentence = re.sub(pattern, translated_term, translated_sentence, flags=re.IGNORECASE)
        
        # If sentence still contains legal terms, translate the whole sentence
        if any(term.lower() in translated_sentence.lower() for term in legal_terms):
            try:
                # Use Google Translate
                translation = self.translator.translate(
                    translated_sentence, 
                    src=source_lang.value, 
                    dest=target_lang.value
                )
                translated_sentence = translation.text
            except Exception as e:
                logger.warning(f"Google Translate failed: {e}")
                # Fallback: return original sentence
                translated_sentence = sentence
        
        return translated_sentence
    
    async def _process_legal_terminology(self, legal_terms: List[str], 
                                       source_lang: LegalLanguage,
                                       target_lang: LegalLanguage) -> List[LegalTermTranslation]:
        """Process and translate legal terminology"""
        translations = []
        
        for term in legal_terms:
            # Get translation from database
            translation = self.terminology_db.lookup_legal_term(term, source_lang, target_lang)
            if translation:
                translations.append(translation)
            else:
                # Try to translate unknown term
                try:
                    google_translation = self.translator.translate(
                        term, src=source_lang.value, dest=target_lang.value
                    )
                    
                    # Create translation record for unknown term
                    unknown_translation = LegalTermTranslation(
                        original_term=term,
                        source_language=source_lang,
                        target_language=target_lang,
                        translated_term=google_translation.text,
                        confidence=0.6,  # Lower confidence for unverified terms
                        context_legal_area='unknown',
                        jurisdiction_specific=False,
                        alternative_translations=[],
                        usage_examples=[]
                    )
                    translations.append(unknown_translation)
                    
                except Exception as e:
                    logger.warning(f"Could not translate term '{term}': {e}")
        
        return translations
    
    async def _calculate_translation_quality(self, source_text: str, translated_text: str,
                                           source_lang: LegalLanguage, 
                                           target_lang: LegalLanguage) -> Dict[str, Any]:
        """Calculate translation quality metrics"""
        quality_metrics = {
            'overall_score': 0.0,
            'terminology_preservation': 0.0,
            'completeness': 0.0,
            'readability': 0.0,
            'quality_level': TranslationQuality.POOR
        }
        
        try:
            # Terminology preservation
            source_terms = await self._extract_legal_terms(source_text, source_lang)
            target_terms = await self._extract_legal_terms(translated_text, target_lang)
            
            if source_terms:
                preserved_terms = set(term.lower() for term in source_terms) & set(term.lower() for term in target_terms)
                terminology_preservation = len(preserved_terms) / len(source_terms)
            else:
                terminology_preservation = 1.0
            
            # Completeness (word count ratio)
            source_words = len(source_text.split())
            target_words = len(translated_text.split())
            completeness = min(target_words / source_words, 1.0) if source_words > 0 else 0.0
            
            # Readability (sentence structure)
            source_sentences = len(sent_tokenize(source_text))
            target_sentences = len(sent_tokenize(translated_text))
            readability = 1.0 - abs(source_sentences - target_sentences) / max(source_sentences, target_sentences)
            
            # Overall score
            overall_score = (terminology_preservation * 0.4 + completeness * 0.3 + readability * 0.3)
            
            # Determine quality level
            if overall_score >= 0.95:
                quality_level = TranslationQuality.EXCELLENT
            elif overall_score >= 0.85:
                quality_level = TranslationQuality.VERY_GOOD
            elif overall_score >= 0.75:
                quality_level = TranslationQuality.GOOD
            elif overall_score >= 0.65:
                quality_level = TranslationQuality.FAIR
            elif overall_score >= 0.50:
                quality_level = TranslationQuality.POOR
            else:
                quality_level = TranslationQuality.UNACCEPTABLE
            
            quality_metrics.update({
                'overall_score': overall_score,
                'terminology_preservation': terminology_preservation,
                'completeness': completeness,
                'readability': readability,
                'quality_level': quality_level
            })
            
        except Exception as e:
            logger.error(f"Error calculating translation quality: {e}")
        
        return quality_metrics

class MultilingualLegalProcessor:
    """Main multilingual legal processing orchestrator"""
    
    def __init__(self):
        self.terminology_db = LegalTerminologyDatabase()
        self.language_detector = LanguageDetector()
        self.legal_translator = LegalTranslator(self.terminology_db)
        self.processing_cache = {}
        
    async def process_document(self, document_path: str, target_language: LegalLanguage = LegalLanguage.ENGLISH,
                             preserve_legal_terms: bool = True) -> DocumentAnalysis:
        """Process multilingual legal document"""
        logger.info(f"Processing document: {document_path}")
        
        # Generate document ID
        document_id = f"doc_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        try:
            # Read document content
            content = await self._read_document_content(document_path)
            
            # Detect language
            language_detection = await self.language_detector.detect_language(content)
            source_language = language_detection.primary_language
            
            # If source language equals target, no translation needed
            if source_language == target_language:
                translated_content = content
                quality_metrics = {
                    'translation_required': False,
                    'original_language': source_language.value
                }
            else:
                # Translate document
                translation_result = await self.legal_translator.translate_document(
                    content, source_language, target_language
                )
                
                translated_content = translation_result['translated_text']
                quality_metrics = {
                    'translation_required': True,
                    'original_language': source_language.value,
                    **translation_result['quality_metrics']
                }
            
            # Analyze legal terminology
            legal_terminology = await self._analyze_legal_terminology(
                content, source_language, target_language
            )
            
            # Determine cultural context
            cultural_context = await self._determine_cultural_context(source_language, content)
            
            # Map jurisdictional concepts
            jurisdictional_mapping = await self._map_jurisdictional_concepts(
                content, source_language, target_language
            )
            
            # Check for warnings and quality issues
            warnings = await self._check_quality_warnings(
                content, translated_content, source_language, target_language
            )
            
            analysis = DocumentAnalysis(
                document_id=document_id,
                original_language=source_language,
                target_language=target_language,
                language_detection=language_detection,
                translated_content=translated_content,
                legal_terminology=legal_terminology,
                cultural_context=cultural_context,
                jurisdictional_mapping=jurisdictional_mapping,
                quality_metrics=quality_metrics,
                warnings=warnings
            )
            
            logger.info(f"Document processing completed: {document_id}")
            return analysis
            
        except Exception as e:
            logger.error(f"Error processing document: {e}")
            raise
    
    async def _read_document_content(self, document_path: str) -> str:
        """Read document content based on file type"""
        file_path = Path(document_path)
        
        if file_path.suffix.lower() == '.pdf':
            import PyPDF2
            with open(document_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
                return text
        elif file_path.suffix.lower() in ['.txt']:
            with open(document_path, 'r', encoding='utf-8') as file:
                return file.read()
        else:
            raise ValueError(f"Unsupported file format: {file_path.suffix}")
    
    async def _analyze_legal_terminology(self, content: str, source_lang: LegalLanguage,
                                       target_lang: LegalLanguage) -> List[LegalTermTranslation]:
        """Analyze legal terminology in document"""
        # Extract all legal terms from document
        sentences = self.legal_translator._segment_sentences(content, source_lang)
        
        all_legal_terms = []
        for sentence in sentences:
            terms = await self.legal_translator._extract_legal_terms(sentence, source_lang)
            all_legal_terms.extend(terms)
        
        # Remove duplicates
        unique_terms = list(set(all_legal_terms))
        
        # Translate terms
        terminology_translations = []
        for term in unique_terms:
            translation = self.terminology_db.lookup_legal_term(term, source_lang, target_lang)
            if translation:
                terminology_translations.append(translation)
        
        return terminology_translations
    
    async def _determine_cultural_context(self, language: LegalLanguage, content: str) -> Dict[str, Any]:
        """Determine cultural and legal context of document"""
        context = {
            'legal_tradition': LegalContext.COMMON_LAW,
            'jurisdiction_family': 'common_law',
            'cultural_indicators': [],
            'legal_system_characteristics': []
        }
        
        # Map languages to legal traditions
        language_legal_mapping = {
            LegalLanguage.ENGLISH: LegalContext.COMMON_LAW,
            LegalLanguage.SPANISH: LegalContext.CIVIL_LAW,
            LegalLanguage.FRENCH: LegalContext.CIVIL_LAW,
            LegalLanguage.GERMAN: LegalContext.CIVIL_LAW,
            LegalLanguage.ITALIAN: LegalContext.CIVIL_LAW,
            LegalLanguage.ARABIC: LegalContext.RELIGIOUS_LAW,
            LegalLanguage.CHINESE_SIMPLIFIED: LegalContext.CIVIL_LAW,
            LegalLanguage.CHINESE_TRADITIONAL: LegalContext.MIXED_LAW,
        }
        
        context['legal_tradition'] = language_legal_mapping.get(language, LegalContext.COMMON_LAW)
        
        # Analyze content for cultural indicators
        content_lower = content.lower()
        
        # Religious law indicators
        if any(indicator in content_lower for indicator in ['sharia', 'islamic', 'religious law']):
            context['legal_tradition'] = LegalContext.RELIGIOUS_LAW
            context['cultural_indicators'].append('religious_law_references')
        
        # Common law indicators
        if any(indicator in content_lower for indicator in ['precedent', 'case law', 'stare decisis']):
            context['cultural_indicators'].append('common_law_references')
        
        # International law indicators
        if any(indicator in content_lower for indicator in ['treaty', 'international', 'convention']):
            context['legal_tradition'] = LegalContext.INTERNATIONAL
            context['cultural_indicators'].append('international_law_references')
        
        # Legal system characteristics
        if context['legal_tradition'] == LegalContext.CIVIL_LAW:
            context['legal_system_characteristics'] = [
                'codified_statutes',
                'comprehensive_codes',
                'civil_procedure_rules'
            ]
        elif context['legal_tradition'] == LegalContext.COMMON_LAW:
            context['legal_system_characteristics'] = [
                'case_precedent_system',
                'jury_trials',
                'adversarial_procedure'
            ]
        
        return context
    
    async def _map_jurisdictional_concepts(self, content: str, source_lang: LegalLanguage,
                                         target_lang: LegalLanguage) -> Dict[str, str]:
        """Map jurisdictional concepts between legal systems"""
        mappings = {}
        
        # Common concept mappings
        concept_mappings = {
            'tort': {
                LegalLanguage.ENGLISH: 'tort',
                LegalLanguage.SPANISH: 'responsabilidad extracontractual',
                LegalLanguage.FRENCH: 'responsabilité délictuelle',
                LegalLanguage.CHINESE_SIMPLIFIED: '侵权',
                LegalLanguage.ARABIC: 'الضرر'
            },
            'contract': {
                LegalLanguage.ENGLISH: 'contract',
                LegalLanguage.SPANISH: 'contrato',
                LegalLanguage.FRENCH: 'contrat',
                LegalLanguage.CHINESE_SIMPLIFIED: '合同',
                LegalLanguage.ARABIC: 'عقد'
            },
            'negligence': {
                LegalLanguage.ENGLISH: 'negligence',
                LegalLanguage.SPANISH: 'negligencia',
                LegalLanguage.FRENCH: 'négligence',
                LegalLanguage.CHINESE_SIMPLIFIED: '过失',
                LegalLanguage.ARABIC: 'إهمال'
            }
        }
        
        # Add mappings for known concepts
        for concept, lang_mappings in concept_mappings.items():
            if source_lang in lang_mappings and target_lang in lang_mappings:
                mappings[concept] = lang_mappings[target_lang]
        
        return mappings
    
    async def _check_quality_warnings(self, source_content: str, translated_content: str,
                                    source_lang: LegalLanguage, target_lang: LegalLanguage) -> List[str]:
        """Check for translation quality warnings"""
        warnings = []
        
        # Check if translation is significantly shorter/longer
        source_words = len(source_content.split())
        target_words = len(translated_content.split())
        
        if source_words > 0:
            length_ratio = target_words / source_words
            if length_ratio < 0.5:
                warnings.append("Translation significantly shorter than original")
            elif length_ratio > 2.0:
                warnings.append("Translation significantly longer than original")
        
        # Check for script compatibility
        if source_lang in [LegalLanguage.CHINESE_SIMPLIFIED, LegalLanguage.CHINESE_TRADITIONAL]:
            if target_lang in [LegalLanguage.ENGLISH, LegalLanguage.SPANISH, LegalLanguage.FRENCH]:
                warnings.append("Cross-script translation may lose cultural nuances")
        
        if source_lang == LegalLanguage.ARABIC:
            warnings.append("Arabic text requires careful handling of legal terminology")
        
        # Check for potential terminology issues
        legal_terms_in_source = await self.legal_translator._extract_legal_terms(
            source_content, source_lang
        )
        
        if len(legal_terms_in_source) > 5:
            warnings.append("Document contains many legal terms - verify translation accuracy")
        
        return warnings
    
    async def batch_process_documents(self, documents: List[Dict[str, Any]]) -> List[DocumentAnalysis]:
        """Process multiple documents in batch"""
        logger.info(f"Batch processing {len(documents)} documents")
        
        analyses = []
        
        for doc_info in documents:
            try:
                analysis = await self.process_document(
                    doc_info['path'],
                    LegalLanguage(doc_info.get('target_language', 'en')),
                    doc_info.get('preserve_legal_terms', True)
                )
                analyses.append(analysis)
                logger.info(f"Processing completed for: {doc_info['path']}")
            except Exception as e:
                logger.error(f"Error processing {doc_info['path']}: {e}")
        
        logger.info(f"Batch processing completed: {len(analyses)} successful")
        return analyses
    
    def generate_processing_report(self, analyses: List[DocumentAnalysis]) -> Dict[str, Any]:
        """Generate comprehensive processing report"""
        if not analyses:
            return {"error": "No analyses to report"}
        
        # Calculate statistics
        total_documents = len(analyses)
        languages_detected = {}
        quality_distribution = {}
        total_warnings = 0
        
        for analysis in analyses:
            # Count languages
            source_lang = analysis.original_language.value
            languages_detected[source_lang] = languages_detected.get(source_lang, 0) + 1
            
            # Count quality levels
            quality_level = analysis.quality_metrics.get('quality_level', 'unknown')
            quality_distribution[quality_level] = quality_distribution.get(quality_level, 0) + 1
            
            # Count warnings
            total_warnings += len(analysis.warnings)
        
        # Compile legal terminology
        all_terminology = []
        all_cultural_contexts = []
        all_jurisdictional_mappings = []
        
        for analysis in analyses:
            all_terminology.extend(analysis.legal_terminology)
            all_cultural_contexts.append(analysis.cultural_context)
            all_jurisdictional_mappings.append(analysis.jurisdictional_mapping)
        
        # Remove duplicates
        unique_terminology = list({term.original_term: term for term in all_terminology}.values())
        
        report = {
            "processing_summary": {
                "total_documents": total_documents,
                "languages_detected": languages_detected,
                "quality_distribution": quality_distribution,
                "total_warnings": total_warnings,
                "average_warnings_per_document": total_warnings / total_documents if total_documents > 0 else 0
            },
            "legal_terminology": [asdict(term) for term in unique_terminology],
            "cultural_analysis": {
                "legal_traditions": {},
                "jurisdiction_families": {},
                "cultural_indicators": []
            },
            "document_analyses": [asdict(analysis) for analysis in analyses],
            "recommendations": self._generate_processing_recommendations(analyses),
            "generated_at": datetime.now().isoformat()
        }
        
        # Analyze cultural contexts
        for context in all_cultural_contexts:
            tradition = context['legal_tradition'].value
            report["cultural_analysis"]["legal_traditions"][tradition] = \
                report["cultural_analysis"]["legal_traditions"].get(tradition, 0) + 1
        
        return report
    
    def _generate_processing_recommendations(self, analyses: List[DocumentAnalysis]) -> List[str]:
        """Generate recommendations based on processing results"""
        recommendations = []
        
        # Check for quality issues
        poor_quality_count = sum(
            1 for analysis in analyses 
            if analysis.quality_metrics.get('quality_level') in ['poor', 'unacceptable']
        )
        
        if poor_quality_count > len(analyses) * 0.3:
            recommendations.append("Consider manual review for documents with poor translation quality")
        
        # Check for language distribution
        languages = [analysis.original_language.value for analysis in analyses]
        unique_languages = set(languages)
        
        if len(unique_languages) > 5:
            recommendations.append("Wide language diversity - consider specialized translators for each language")
        
        # Check for warnings
        total_warnings = sum(len(analysis.warnings) for analysis in analyses)
        if total_warnings > len(analyses):
            recommendations.append("High number of processing warnings - review translation quality")
        
        # Check for legal terminology
        high_legal_content = sum(
            1 for analysis in analyses 
            if len(analysis.legal_terminology) > 10
        )
        
        if high_legal_content > len(analyses) * 0.5:
            recommendations.append("Many documents contain extensive legal terminology - use legal translation specialists")
        
        if not recommendations:
            recommendations.append("Translation processing completed successfully - review individual documents as needed")
        
        return recommendations

# Example usage and testing
async def main():
    """Main function for testing multilingual legal processing"""
    
    # Initialize processor
    processor = MultilingualLegalProcessor()
    
    # Create sample multilingual documents
    sample_documents = [
        {
            'path': '/workspace/sample_english_contract.txt',
            'target_language': 'es',
            'preserve_legal_terms': True
        },
        {
            'path': '/workspace/sample_spanish_contract.txt', 
            'target_language': 'en',
            'preserve_legal_terms': True
        }
    ]
    
    # Create sample English contract
    english_contract = """
    CONTRACT AGREEMENT
    
    This Contract is entered into between ABC Corporation and John Smith.
    
    WHEREAS, Company desires to employ Employee;
    WHEREAS, Employee has the necessary qualifications;
    
    NOW, THEREFORE, the parties agree as follows:
    
    1. EMPLOYMENT
    Employee shall be employed as Software Developer.
    
    2. COMPENSATION
    Employee shall receive annual salary of $100,000.
    
    3. TERMINATION
    Either party may terminate this contract with 30 days notice.
    """
    
    # Create sample Spanish contract  
    spanish_contract = """
    CONTRATO DE EMPLEO
    
    Este Contrato se celebra entre ABC Corporation y Juan Pérez.
    
    CONSIDERANDO, que la Empresa desea emplear al Empleado;
    CONSIDERANDO, que el Empleado tiene las calificaciones necesarias;
    
    POR LO TANTO, las partes acuerdan lo siguiente:
    
    1. EMPLEO
    El Empleado será empleado como Desarrollador de Software.
    
    2. COMPENSACIÓN
    El Empleado recibirá un salario anual de $100,000.
    
    3. TERMINACIÓN
    Cualquiera de las partes puede terminar este contrato con 30 días de aviso.
    """
    
    # Save sample documents
    with open('/workspace/sample_english_contract.txt', 'w', encoding='utf-8') as f:
        f.write(english_contract)
    
    with open('/workspace/sample_spanish_contract.txt', 'w', encoding='utf-8') as f:
        f.write(spanish_contract)
    
    # Process documents
    analyses = await processor.batch_process_documents(sample_documents)
    
    # Generate report
    report = processor.generate_processing_report(analyses)
    
    print("Multilingual Legal Processing Report:")
    print(json.dumps(report, indent=2, default=str))
    
    return analyses, report

if __name__ == "__main__":
    asyncio.run(main())