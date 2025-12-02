#!/usr/bin/env python3
"""
Legal Document Summarization System - Phase 1B: Legal Specialization

Advanced summarization for legal documents including:
- Contracts, briefs, depositions, opinions
- Legal accuracy preservation
- Key point extraction
- Section-aware summarization
- Multi-level detail generation
- Citation preservation and analysis

Author: MiniMax Agent
Date: 2025-12-02
"""

import asyncio
import hashlib
import json
import logging
import numpy as np
import re
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple, Union
from dataclasses import dataclass, asdict
from enum import Enum
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.tag import pos_tag
from nltk.chunk import ne_chunk
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.cluster import KMeans
import networkx as nx
from sentence_transformers import SentenceTransformer
from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM
import PyPDF2
from bs4 import BeautifulSoup
import warnings
warnings.filterwarnings('ignore')

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

try:
    nltk.data.find('taggers/averaged_perceptron_tagger')
except LookupError:
    nltk.download('averaged_perceptron_tagger')

try:
    nltk.data.find('chunkers/maxent_ne_chunker')
except LookupError:
    nltk.download('maxent_ne_chunker')

try:
    nltk.data.find('corpora/words')
except LookupError:
    nltk.download('words')

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DocumentType(Enum):
    """Types of legal documents"""
    CONTRACT = "contract"
    BRIEF = "brief"
    OPINION = "opinion"
    DEPOSITION = "deposition"
    MOTION = "motion"
    COMPLAINT = "complaint"
    ANSWER = "answer"
    MEMORANDUM = "memorandum"
    ORDER = "order"
    JUDGMENT = "judgment"
    STATUTE = "statute"
    REGULATION = "regulation"
    CASE_LAW = "case_law"

class SummaryLevel(Enum):
    """Levels of summarization detail"""
    EXECUTIVE = "executive"     # Very brief overview
    BRIEF = "brief"            # Key points only
    STANDARD = "standard"      # Balanced detail
    COMPREHENSIVE = "comprehensive"  # Detailed analysis
    TECHNICAL = "technical"    # Maximum detail

class SummaryFormat(Enum):
    """Output formats for summaries"""
    PARAGRAPH = "paragraph"
    BULLET_POINTS = "bullet_points"
    STRUCTURED = "structured"
    NARRATIVE = "narrative"

@dataclass
class LegalSection:
    """Represents a section of a legal document"""
    section_id: str
    title: str
    content: str
    section_type: str
    importance_score: float
    key_terms: List[str]
    legal_citations: List[str]
    subsections: List['LegalSection']

@dataclass
class SummaryElement:
    """Individual element of a summary"""
    element_id: str
    content: str
    importance_level: float
    legal_significance: float
    source_sections: List[str]
    confidence_score: float

@dataclass
class LegalSummary:
    """Complete legal document summary"""
    document_id: str
    document_type: DocumentType
    document_title: str
    summary_level: SummaryLevel
    summary_format: SummaryFormat
    executive_summary: str
    key_points: List[str]
    detailed_analysis: List[SummaryElement]
    legal_citations: List[str]
    key_terms: List[str]
    parties_involved: List[str]
    legal_issues: List[str]
    outcomes: List[str]
    recommendations: List[str]
    metadata: Dict[str, Any]
    generated_at: datetime

class LegalDocumentParser:
    """Advanced parser for legal document structure and content"""
    
    def __init__(self):
        self.section_patterns = self._initialize_section_patterns()
        self.citation_patterns = self._initialize_citation_patterns()
        self.legal_keywords = self._initialize_legal_keywords()
        
    def _initialize_section_patterns(self) -> Dict[str, str]:
        """Initialize patterns for identifying document sections"""
        return {
            'contract': {
                'recitals': r'(?:recitals|whereas|parties|background)',
                'definitions': r'(?:definitions|definitions and interpretations)',
                'terms': r'(?:terms and conditions|obligations|requirements)',
                'payment': r'(?:payment|consideration|fees)',
                'termination': r'(?:termination|expiration|rescission)',
                'dispute_resolution': r'(?:dispute|arbitration|mediation)',
                'governing_law': r'(?:governing law|jurisdiction|choice of law)',
                'signatures': r'(?:signatures|execution|in witness whereof)'
            },
            'brief': {
                'caption': r'(?:caption|title|parties)',
                'statement_of_facts': r'(?:statement of facts|facts)',
                'argument': r'(?:argument|analysis|discussion)',
                'conclusion': r'(?:conclusion|prayer for relief)',
                'certificate_of_service': r'(?:certificate of service|proof of service)'
            },
            'opinion': {
                'background': r'(?:background|procedural history)',
                'issues': r'(?:issues presented|questions)',
                'analysis': r'(?:analysis|discussion)',
                'holding': r'(?:holding|decision)',
                'conclusion': r'(?:conclusion)'
            },
            'deposition': {
                'examination': r'(?:direct examination|cross-examination|redirect)',
                'objections': r'(?:objection|sustained|overruled)',
                'questions': r'(?:q\.?|question)',
                'answers': r'(?:a\.?|answer|response)',
                'exhibits': r'(?:exhibit|marked for identification)'
            }
        }
    
    def _initialize_citation_patterns(self) -> List[str]:
        """Initialize patterns for legal citations"""
        return [
            r'\b\d+\s+u\.s\.\s+\d+',  # US Supreme Court
            r'\b\d+\s+f\.\d+\s+\d+',  # Federal reporter
            r'\b\d+\s+s\.ct\.\s+\d+', # Supreme Court reporter
            r'\b\d+\s+f\.\s?app\.?x?\.?\s+\d+', # Federal appendix
            r'\b\d+\s+f\.\s?supp\.?\s+\d+', # Federal supplement
            r'\b\d+\s+cal\.?\s?app\.?\s+\d+', # California reports
            r'\b\d+\s+n\.y\.?\s?\d+', # New York reports
            r'\d+\s+static?\s+\w+', # Public Law citations
            r'Pub\.?\s+L\.?\s+No\.?\s+\d+-\d+', # Public law format
            r'\d+\s+U\.S\.C\.?\s+§\s*\d+', # US Code
            r'\d+\s+C\.F\.R\.?\s+§\s*\d+', # Code of Federal Regulations
            r'Fed\.?\s+R\.?\s+(?:Civ|App)\s+Proc\.?\s+\d+', # Federal Rules
        ]
    
    def _initialize_legal_keywords(self) -> Dict[str, List[str]]:
        """Initialize legal keyword dictionaries"""
        return {
            'legal_areas': [
                'contract', 'tort', 'criminal', 'constitutional', 'family',
                'property', 'intellectual', 'employment', 'tax', 'corporate',
                'bankruptcy', 'immigration', 'environmental', 'antitrust'
            ],
            'legal_actions': [
                'breach', 'negligence', 'fraud', 'breach of contract',
                'intentional tort', 'strict liability', 'duty of care',
                'foreseeability', 'proximate cause', 'damages'
            ],
            'legal_parties': [
                'plaintiff', 'defendant', 'appellant', 'appellee',
                'petitioner', 'respondent', 'movant', 'intervenor'
            ],
            'legal_outcomes': [
                'judgment', 'verdict', 'settlement', 'dismissal',
                'summary judgment', 'directed verdict', 'appeal',
                'reversal', 'affirmation', 'remand'
            ],
            'legal_procedures': [
                'motion', 'pleading', 'discovery', 'trial',
                'deposition', 'interrogatory', 'subpoena',
                'appeal', 'habeas corpus', 'injunction'
            ]
        }
    
    async def parse_document(self, document_path: str, document_type: DocumentType) -> LegalSection:
        """Parse legal document into structured sections"""
        logger.info(f"Parsing document: {document_path}")
        
        try:
            # Extract text content
            text_content = await self._extract_text_content(document_path)
            
            # Parse structure
            sections = await self._parse_document_structure(text_content, document_type)
            
            # Analyze each section
            analyzed_sections = []
            for section in sections:
                analyzed_section = await self._analyze_section(section, document_type)
                analyzed_sections.append(analyzed_section)
            
            # Create root section
            root_section = LegalSection(
                section_id="root",
                title=Path(document_path).stem,
                content=text_content,
                section_type="document_root",
                importance_score=1.0,
                key_terms=[],
                legal_citations=[],
                subsections=analyzed_sections
            )
            
            logger.info(f"Document parsed into {len(analyzed_sections)} sections")
            return root_section
            
        except Exception as e:
            logger.error(f"Error parsing document: {e}")
            raise
    
    async def _extract_text_content(self, document_path: str) -> str:
        """Extract text content from document file"""
        file_path = Path(document_path)
        
        if file_path.suffix.lower() == '.pdf':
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
    
    async def _parse_document_structure(self, text: str, doc_type: DocumentType) -> List[LegalSection]:
        """Parse document structure based on type"""
        sections = []
        
        if doc_type == DocumentType.CONTRACT:
            sections = await self._parse_contract_structure(text)
        elif doc_type == DocumentType.BRIEF:
            sections = await self._parse_brief_structure(text)
        elif doc_type == DocumentType.OPINION:
            sections = await self._parse_opinion_structure(text)
        elif doc_type == DocumentType.DEPOSITION:
            sections = await self._parse_deposition_structure(text)
        else:
            # Generic parsing
            sections = await self._parse_generic_structure(text)
        
        return sections
    
    async def _parse_contract_structure(self, text: str) -> List[LegalSection]:
        """Parse contract structure"""
        sections = []
        
        for section_name, pattern in self.section_patterns['contract'].items():
            matches = re.finditer(pattern, text, re.IGNORECASE)
            
            for match in matches:
                start_pos = match.start()
                # Find section end (next section or document end)
                end_pos = len(text)
                for other_section in self.section_patterns['contract'].values():
                    for other_match in re.finditer(other_section, text, re.IGNORECASE):
                        other_start = other_match.start()
                        if other_start > start_pos and other_start < end_pos:
                            end_pos = other_start
                
                section_content = text[start_pos:end_pos].strip()
                
                section = LegalSection(
                    section_id=f"contract_{section_name}",
                    title=section_name.replace('_', ' ').title(),
                    content=section_content,
                    section_type="contract_section",
                    importance_score=0.8,
                    key_terms=[],
                    legal_citations=[],
                    subsections=[]
                )
                
                sections.append(section)
        
        return sections
    
    async def _parse_brief_structure(self, text: str) -> List[LegalSection]:
        """Parse legal brief structure"""
        sections = []
        
        for section_name, pattern in self.section_patterns['brief'].items():
            matches = re.finditer(pattern, text, re.IGNORECASE)
            
            for match in matches:
                start_pos = match.start()
                end_pos = len(text)
                
                # Find next section
                for other_section in self.section_patterns['brief'].values():
                    for other_match in re.finditer(other_section, text, re.IGNORECASE):
                        other_start = other_match.start()
                        if other_start > start_pos and other_start < end_pos:
                            end_pos = other_start
                
                section_content = text[start_pos:end_pos].strip()
                
                section = LegalSection(
                    section_id=f"brief_{section_name}",
                    title=section_name.replace('_', ' ').title(),
                    content=section_content,
                    section_type="brief_section",
                    importance_score=0.9,
                    key_terms=[],
                    legal_citations=[],
                    subsections=[]
                )
                
                sections.append(section)
        
        return sections
    
    async def _parse_opinion_structure(self, text: str) -> List[LegalSection]:
        """Parse judicial opinion structure"""
        sections = []
        
        for section_name, pattern in self.section_patterns['opinion'].items():
            matches = re.finditer(pattern, text, re.IGNORECASE)
            
            for match in matches:
                start_pos = match.start()
                end_pos = len(text)
                
                # Find next section
                for other_section in self.section_patterns['opinion'].values():
                    for other_match in re.finditer(other_section, text, re.IGNORECASE):
                        other_start = other_match.start()
                        if other_start > start_pos and other_start < end_pos:
                            end_pos = other_start
                
                section_content = text[start_pos:end_pos].strip()
                
                section = LegalSection(
                    section_id=f"opinion_{section_name}",
                    title=section_name.replace('_', ' ').title(),
                    content=section_content,
                    section_type="opinion_section",
                    importance_score=0.95,
                    key_terms=[],
                    legal_citations=[],
                    subsections=[]
                )
                
                sections.append(section)
        
        return sections
    
    async def _parse_deposition_structure(self, text: str) -> List[LegalSection]:
        """Parse deposition structure"""
        sections = []
        
        # Split deposition into examination segments
        segments = re.split(r'\n\s*(?:DIRECT|CROSS|REDIRECT)\s+EXAMINATION\s*\n', text, flags=re.IGNORECASE)
        
        for i, segment in enumerate(segments):
            if segment.strip():
                section = LegalSection(
                    section_id=f"deposition_segment_{i}",
                    title=f"Examination Segment {i+1}",
                    content=segment.strip(),
                    section_type="deposition_segment",
                    importance_score=0.7,
                    key_terms=[],
                    legal_citations=[],
                    subsections=[]
                )
                
                sections.append(section)
        
        return sections
    
    async def _parse_generic_structure(self, text: str) -> List[LegalSection]:
        """Generic document structure parsing"""
        # Split into paragraphs
        paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
        
        sections = []
        for i, paragraph in enumerate(paragraphs):
            # Check if paragraph looks like a heading
            is_heading = (
                len(paragraph.split()) < 10 and
                paragraph.isupper() or
                paragraph.istitle()
            )
            
            section = LegalSection(
                section_id=f"generic_section_{i}",
                title=paragraph[:50] + "..." if len(paragraph) > 50 else paragraph,
                content=paragraph,
                section_type="generic_paragraph",
                importance_score=0.6,
                key_terms=[],
                legal_citations=[],
                subsections=[]
            )
            
            sections.append(section)
        
        return sections
    
    async def _analyze_section(self, section: LegalSection, doc_type: DocumentType) -> LegalSection:
        """Analyze section for key information"""
        
        # Extract key terms
        section.key_terms = self._extract_key_terms(section.content)
        
        # Extract legal citations
        section.legal_citations = self._extract_legal_citations(section.content)
        
        # Calculate importance score based on content
        section.importance_score = self._calculate_importance_score(section.content, doc_type)
        
        return section
    
    def _extract_key_terms(self, text: str) -> List[str]:
        """Extract key legal terms from text"""
        # Tokenize and get POS tags
        tokens = word_tokenize(text.lower())
        pos_tags = pos_tag(tokens)
        
        # Extract nouns and proper nouns (potential key terms)
        key_terms = []
        stop_words = set(stopwords.words('english'))
        
        for word, pos in pos_tags:
            # Include proper nouns, noun phrases, and legal keywords
            if (pos.startswith('NN') and word not in stop_words and len(word) > 3) or \
               (word in [keyword for keywords in self.legal_keywords.values() for keyword in keywords]):
                key_terms.append(word)
        
        # Remove duplicates and return top terms
        unique_terms = list(set(key_terms))
        return unique_terms[:20]  # Top 20 terms
    
    def _extract_legal_citations(self, text: str) -> List[str]:
        """Extract legal citations from text"""
        citations = []
        
        for pattern in self.citation_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            citations.extend(matches)
        
        return list(set(citations))
    
    def _calculate_importance_score(self, content: str, doc_type: DocumentType) -> float:
        """Calculate importance score for section content"""
        score = 0.5  # Base score
        
        # Boost for legal keywords
        legal_terms = sum(1 for keyword in sum(self.legal_keywords.values(), []) 
                         if keyword in content.lower())
        score += min(legal_terms * 0.1, 0.3)
        
        # Boost for legal citations
        citations = self._extract_legal_citations(content)
        score += min(len(citations) * 0.05, 0.2)
        
        # Content length factor
        word_count = len(content.split())
        if word_count > 100:  # Substantial content
            score += 0.1
        elif word_count > 500:  # Detailed content
            score += 0.2
        
        # Section type importance
        if doc_type == DocumentType.BRIEF and 'argument' in content.lower():
            score += 0.3
        elif doc_type == DocumentType.CONTRACT and 'payment' in content.lower():
            score += 0.2
        elif doc_type == DocumentType.OPINION and 'holding' in content.lower():
            score += 0.4
        
        return min(score, 1.0)

class LegalSummarizer:
    """Advanced legal document summarization engine"""
    
    def __init__(self):
        self.parser = LegalDocumentParser()
        self.sentence_model = SentenceTransformer('all-MiniLM-L6-v2')
        self.summary_models = {}
        self._initialize_summary_models()
        
    def _initialize_summary_models(self):
        """Initialize summarization models"""
        try:
            # Initialize BERT-based summarizer
            self.summary_models['bert'] = pipeline(
                "summarization",
                model="facebook/bart-large-cnn",
                tokenizer="facebook/bart-large-cnn"
            )
        except Exception as e:
            logger.warning(f"Could not initialize BERT summarizer: {e}")
            self.summary_models['bert'] = None
    
    async def summarize_document(self, document_path: str, document_type: DocumentType,
                               summary_level: SummaryLevel = SummaryLevel.STANDARD,
                               summary_format: SummaryFormat = SummaryFormat.PARAGRAPH) -> LegalSummary:
        """Generate comprehensive summary of legal document"""
        logger.info(f"Summarizing document: {document_path}")
        
        # Parse document
        parsed_document = await self.parser.parse_document(document_path, document_type)
        
        # Extract key information
        metadata = await self._extract_document_metadata(parsed_document)
        
        # Generate different summary components
        executive_summary = await self._generate_executive_summary(parsed_document, summary_level)
        key_points = await self._extract_key_points(parsed_document, summary_level)
        detailed_analysis = await self._generate_detailed_analysis(parsed_document, summary_level)
        
        # Extract specialized information
        legal_citations = self._consolidate_citations(parsed_document)
        key_terms = self._consolidate_key_terms(parsed_document)
        parties_involved = await self._extract_parties(parsed_document)
        legal_issues = await self._extract_legal_issues(parsed_document)
        outcomes = await self._extract_outcomes(parsed_document)
        recommendations = await self._generate_recommendations(parsed_document, detailed_analysis)
        
        # Create summary object
        summary = LegalSummary(
            document_id=hashlib.md5(document_path.encode()).hexdigest(),
            document_type=document_type,
            document_title=Path(document_path).stem,
            summary_level=summary_level,
            summary_format=summary_format,
            executive_summary=executive_summary,
            key_points=key_points,
            detailed_analysis=detailed_analysis,
            legal_citations=legal_citations,
            key_terms=key_terms,
            parties_involved=parties_involved,
            legal_issues=legal_issues,
            outcomes=outcomes,
            recommendations=recommendations,
            metadata=metadata,
            generated_at=datetime.now()
        )
        
        logger.info("Document summary generated successfully")
        return summary
    
    async def _extract_document_metadata(self, document: LegalSection) -> Dict[str, Any]:
        """Extract metadata from parsed document"""
        metadata = {
            'total_sections': len(document.subsections),
            'total_words': len(document.content.split()),
            'document_complexity': self._calculate_complexity(document.content),
            'legal_density': self._calculate_legal_density(document.content),
            'citation_density': self._calculate_citation_density(document.content)
        }
        
        # Document type specific metadata
        if document.section_type == "contract":
            metadata['contract_type'] = self._identify_contract_type(document.content)
        elif document.section_type == "brief":
            metadata['brief_type'] = self._identify_brief_type(document.content)
        
        return metadata
    
    def _calculate_complexity(self, text: str) -> float:
        """Calculate document complexity score"""
        sentences = sent_tokenize(text)
        words = word_tokenize(text)
        
        # Average sentence length
        avg_sentence_length = len(words) / len(sentences) if sentences else 0
        
        # Vocabulary richness
        unique_words = set(word.lower() for word in words if word.isalpha())
        vocabulary_richness = len(unique_words) / len(words) if words else 0
        
        # Combine metrics
        complexity = (avg_sentence_length / 20) * 0.6 + vocabulary_richness * 0.4
        return min(complexity, 1.0)
    
    def _calculate_legal_density(self, text: str) -> float:
        """Calculate legal information density"""
        legal_term_count = 0
        total_words = len(text.split())
        
        # Count legal terms
        for keyword_list in self.parser.legal_keywords.values():
            for keyword in keyword_list:
                legal_term_count += text.lower().count(keyword)
        
        return min(legal_term_count / total_words, 1.0) if total_words > 0 else 0.0
    
    def _calculate_citation_density(self, text: str) -> float:
        """Calculate citation density"""
        citations = self.parser._extract_legal_citations(text)
        total_sentences = len(sent_tokenize(text))
        
        return len(citations) / total_sentences if total_sentences > 0 else 0.0
    
    def _identify_contract_type(self, text: str) -> str:
        """Identify type of contract"""
        contract_indicators = {
            'employment': ['employment', 'employee', 'employer', 'salary', 'benefits'],
            'lease': ['lease', 'tenant', 'landlord', 'rent', 'property'],
            'sale': ['sale', 'purchase', 'buyer', 'seller', 'consideration'],
            'service': ['service', 'provider', 'client', 'consulting', 'professional'],
            'partnership': ['partnership', 'partner', 'joint venture', 'collaboration']
        }
        
        text_lower = text.lower()
        scores = {}
        
        for contract_type, indicators in contract_indicators.items():
            score = sum(1 for indicator in indicators if indicator in text_lower)
            scores[contract_type] = score
        
        if scores:
            return max(scores, key=scores.get)
        return 'general'
    
    def _identify_brief_type(self, text: str) -> str:
        """Identify type of legal brief"""
        brief_indicators = {
            'appellate': ['appellate', 'appeal', 'court of appeals', 'brief'],
            'trial': ['trial', 'court', 'plaintiff', 'defendant', 'motion'],
            'response': ['response', 'opposition', 'answer', 'reply'],
            'amicus': ['amicus', 'friend of court', 'curiae']
        }
        
        text_lower = text.lower()
        scores = {}
        
        for brief_type, indicators in brief_indicators.items():
            score = sum(1 for indicator in indicators if indicator in text_lower)
            scores[brief_type] = score
        
        if scores:
            return max(scores, key=scores.get)
        return 'general'
    
    async def _generate_executive_summary(self, document: LegalSection, 
                                        summary_level: SummaryLevel) -> str:
        """Generate executive summary based on document content"""
        
        # Extract key sentences from high-importance sections
        key_sentences = []
        for section in document.subsections:
            if section.importance_score > 0.7:
                sentences = sent_tokenize(section.content)
                # Score sentences by importance
                for sentence in sentences:
                    if len(sentence.split()) > 10:  # Substantive sentences
                        score = self._score_sentence_importance(sentence, section)
                        key_sentences.append((sentence, score))
        
        # Sort by importance and take top sentences
        key_sentences.sort(key=lambda x: x[1], reverse=True)
        
        # Adjust number of sentences based on summary level
        sentence_counts = {
            SummaryLevel.EXECUTIVE: 2,
            SummaryLevel.BRIEF: 5,
            SummaryLevel.STANDARD: 8,
            SummaryLevel.COMPREHENSIVE: 12,
            SummaryLevel.TECHNICAL: 20
        }
        
        target_count = sentence_counts[summary_level]
        selected_sentences = [s[0] for s in key_sentences[:target_count]]
        
        # Use AI summarizer if available
        if self.summary_models['bert'] and len(selected_sentences) > 5:
            try:
                combined_text = ' '.join(selected_sentences)
                summary = self.summary_models['bert'](combined_text, max_length=200, min_length=50)
                return summary[0]['summary_text']
            except Exception as e:
                logger.warning(f"AI summarization failed: {e}")
        
        # Fallback to manual summary
        return ' '.join(selected_sentences)
    
    def _score_sentence_importance(self, sentence: str, section: LegalSection) -> float:
        """Score importance of a sentence"""
        score = 0.5  # Base score
        
        # Boost for legal keywords
        sentence_lower = sentence.lower()
        legal_terms = sum(1 for keyword_list in self.parser.legal_keywords.values() 
                         for keyword in keyword_list if keyword in sentence_lower)
        score += min(legal_terms * 0.1, 0.3)
        
        # Boost for citations
        citations = self.parser._extract_legal_citations(sentence)
        score += min(len(citations) * 0.1, 0.2)
        
        # Boost for section importance
        score += section.importance_score * 0.2
        
        # Boost for key terms
        matching_terms = sum(1 for term in section.key_terms if term in sentence_lower)
        score += min(matching_terms * 0.05, 0.2)
        
        return min(score, 1.0)
    
    async def _extract_key_points(self, document: LegalSection, 
                                summary_level: SummaryLevel) -> List[str]:
        """Extract key points from document"""
        key_points = []
        
        # Extract points from each section
        for section in document.subsections:
            section_points = await self._extract_section_key_points(section, summary_level)
            key_points.extend(section_points)
        
        # Remove duplicates and sort by importance
        unique_points = list(set(key_points))
        unique_points.sort(key=lambda x: len(x), reverse=True)  # Longer points often more important
        
        # Adjust number based on summary level
        point_counts = {
            SummaryLevel.EXECUTIVE: 5,
            SummaryLevel.BRIEF: 10,
            SummaryLevel.STANDARD: 15,
            SummaryLevel.COMPREHENSIVE: 25,
            SummaryLevel.TECHNICAL: 40
        }
        
        return unique_points[:point_counts[summary_level]]
    
    async def _extract_section_key_points(self, section: LegalSection, 
                                        summary_level: SummaryLevel) -> List[str]:
        """Extract key points from a specific section"""
        points = []
        
        # Look for declarative statements
        sentences = sent_tokenize(section.content)
        
        for sentence in sentences:
            # Skip short sentences
            if len(sentence.split()) < 8:
                continue
            
            # Score sentence for importance
            score = self._score_sentence_importance(sentence, section)
            
            # Threshold based on summary level
            thresholds = {
                SummaryLevel.EXECUTIVE: 0.8,
                SummaryLevel.BRIEF: 0.7,
                SummaryLevel.STANDARD: 0.6,
                SummaryLevel.COMPREHENSIVE: 0.5,
                SummaryLevel.TECHNICAL: 0.4
            }
            
            if score >= thresholds[summary_level]:
                points.append(sentence.strip())
        
        return points
    
    async def _generate_detailed_analysis(self, document: LegalSection, 
                                        summary_level: SummaryLevel) -> List[SummaryElement]:
        """Generate detailed analysis elements"""
        analysis_elements = []
        
        # Analyze each section
        for section in document.subsections:
            elements = await self._create_section_analysis(section, summary_level)
            analysis_elements.extend(elements)
        
        # Sort by importance and legal significance
        analysis_elements.sort(
            key=lambda x: (x.importance_level + x.legal_significance) / 2, 
            reverse=True
        )
        
        # Adjust number based on summary level
        element_counts = {
            SummaryLevel.EXECUTIVE: 3,
            SummaryLevel.BRIEF: 8,
            SummaryLevel.STANDARD: 15,
            SummaryLevel.COMPREHENSIVE: 25,
            SummaryLevel.TECHNICAL: 40
        }
        
        return analysis_elements[:element_counts[summary_level]]
    
    async def _create_section_analysis(self, section: LegalSection, 
                                     summary_level: SummaryLevel) -> List[SummaryElement]:
        """Create analysis elements for a section"""
        elements = []
        
        # Create main section analysis
        main_element = SummaryElement(
            element_id=f"analysis_{section.section_id}",
            content=f"{section.title}: {section.content[:200]}...",
            importance_level=section.importance_score,
            legal_significance=self._calculate_legal_significance(section),
            source_sections=[section.section_id],
            confidence_score=0.8
        )
        
        elements.append(main_element)
        
        # Create analysis for key terms
        if section.key_terms:
            terms_element = SummaryElement(
                element_id=f"terms_{section.section_id}",
                content=f"Key terms in {section.title}: {', '.join(section.key_terms[:10])}",
                importance_level=0.6,
                legal_significance=0.7,
                source_sections=[section.section_id],
                confidence_score=0.9
            )
            elements.append(terms_element)
        
        # Create analysis for citations
        if section.legal_citations:
            citations_element = SummaryElement(
                element_id=f"citations_{section.section_id}",
                content=f"Legal authorities in {section.title}: {', '.join(section.legal_citations[:5])}",
                importance_level=0.7,
                legal_significance=0.9,
                source_sections=[section.section_id],
                confidence_score=0.95
            )
            elements.append(citations_element)
        
        return elements
    
    def _calculate_legal_significance(self, section: LegalSection) -> float:
        """Calculate legal significance of a section"""
        significance = 0.5  # Base score
        
        # Boost for legal keywords
        legal_term_count = len(section.key_terms)
        significance += min(legal_term_count * 0.05, 0.3)
        
        # Boost for citations
        citation_count = len(section.legal_citations)
        significance += min(citation_count * 0.1, 0.3)
        
        # Section type importance
        if 'holding' in section.title.lower() or 'decision' in section.title.lower():
            significance += 0.4
        elif 'argument' in section.title.lower() or 'analysis' in section.title.lower():
            significance += 0.3
        elif 'conclusion' in section.title.lower():
            significance += 0.2
        
        return min(significance, 1.0)
    
    def _consolidate_citations(self, document: LegalSection) -> List[str]:
        """Consolidate all citations from document"""
        all_citations = []
        
        for section in document.subsections:
            all_citations.extend(section.legal_citations)
        
        # Remove duplicates and sort
        unique_citations = list(set(all_citations))
        unique_citations.sort()
        
        return unique_citations
    
    def _consolidate_key_terms(self, document: LegalSection) -> List[str]:
        """Consolidate key terms from document"""
        all_terms = []
        
        for section in document.subsections:
            all_terms.extend(section.key_terms)
        
        # Count term frequency
        term_counts = {}
        for term in all_terms:
            term_counts[term] = term_counts.get(term, 0) + 1
        
        # Sort by frequency
        sorted_terms = sorted(term_counts.items(), key=lambda x: x[1], reverse=True)
        
        # Return top terms
        return [term for term, count in sorted_terms[:50]]
    
    async def _extract_parties(self, document: LegalSection) -> List[str]:
        """Extract parties involved in the legal matter"""
        parties = []
        
        party_patterns = [
            r'(?:plaintiff|defendant|appellant|appellee|petitioner|respondent):\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)',
            r'(?:by and between|between)\s+([A-Z][^,]+)\s+(?:and|&)\s+([A-Z][^,]+)',
            r'(?:employer|employee|landlord|tenant|buyer|seller):\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)'
        ]
        
        text = document.content
        for pattern in party_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            if isinstance(matches[0], tuple) if matches else False:
                parties.extend([match for match_tuple in matches for match in match_tuple if match])
            else:
                parties.extend(matches)
        
        # Clean and deduplicate
        clean_parties = []
        for party in parties:
            clean_party = re.sub(r'[^\w\s]', '', party).strip()
            if clean_party and len(clean_party.split()) <= 4:  # Reasonable party name length
                clean_parties.append(clean_party)
        
        return list(set(clean_parties))
    
    async def _extract_legal_issues(self, document: LegalSection) -> List[str]:
        """Extract legal issues from document"""
        issues = []
        
        # Look for issue keywords
        issue_keywords = [
            'whether', 'issue', 'question', 'matter', 'controversy',
            'dispute', 'claim', 'allegation', 'violation', 'breach'
        ]
        
        sentences = sent_tokenize(document.content)
        
        for sentence in sentences:
            sentence_lower = sentence.lower()
            if any(keyword in sentence_lower for keyword in issue_keywords):
                # This sentence likely contains a legal issue
                # Clean and extract the issue
                issue = re.sub(r'^(?:the\s+)?(?:question|issue|issue)\s+(?:is\s+)?', '', sentence, flags=re.IGNORECASE)
                issue = re.sub(r'[^\w\s\?\.]', '', issue).strip()
                if len(issue.split()) > 3 and len(issue.split()) < 50:
                    issues.append(issue)
        
        return list(set(issues))
    
    async def _extract_outcomes(self, document: LegalSection) -> List[str]:
        """Extract outcomes and results from document"""
        outcomes = []
        
        # Outcome keywords
        outcome_keywords = [
            'granted', 'denied', 'dismissed', 'awarded', 'reversed',
            'affirmed', 'remanded', 'settlement', 'judgment', 'verdict'
        ]
        
        sentences = sent_tokenize(document.content)
        
        for sentence in sentences:
            sentence_lower = sentence.lower()
            if any(keyword in sentence_lower for keyword in outcome_keywords):
                # This sentence likely contains outcome information
                outcome = re.sub(r'[^\w\s\.,]', '', sentence).strip()
                if len(outcome.split()) > 5 and len(outcome.split()) < 100:
                    outcomes.append(outcome)
        
        return list(set(outcomes))
    
    async def _generate_recommendations(self, document: LegalSection, 
                                     analysis: List[SummaryElement]) -> List[str]:
        """Generate recommendations based on document analysis"""
        recommendations = []
        
        # Check for legal issues that need attention
        unresolved_issues = [elem for elem in analysis 
                           if 'issue' in elem.content.lower() or 'question' in elem.content.lower()]
        
        if unresolved_issues:
            recommendations.append("Address identified legal issues and questions")
        
        # Check for citations
        citation_elements = [elem for elem in analysis if 'authority' in elem.content.lower()]
        if citation_elements:
            recommendations.append("Review and verify cited legal authorities")
        
        # Check for parties
        if document.subsections:
            parties = await self._extract_parties(document)
            if parties:
                recommendations.append(f"Ensure proper representation of parties: {', '.join(parties[:3])}")
        
        # Document-specific recommendations
        doc_type_specific = {
            'contract': [
                "Review contract terms for clarity and enforceability",
                "Verify all parties have signed the agreement"
            ],
            'brief': [
                "Ensure legal arguments are well-supported by authorities",
                "Check citation format and accuracy"
            ],
            'opinion': [
                "Verify court has proper jurisdiction",
                "Review procedural requirements"
            ],
            'deposition': [
                "Review transcript for accuracy",
                "Identify key testimony for trial preparation"
            ]
        }
        
        section_types = set(section.section_type for section in document.subsections)
        for section_type in section_types:
            if section_type in doc_type_specific:
                recommendations.extend(doc_type_specific[section_type])
        
        return list(set(recommendations))
    
    async def batch_summarize_documents(self, documents: List[Dict[str, Any]]) -> List[LegalSummary]:
        """Summarize multiple documents in batch"""
        logger.info(f"Batch summarizing {len(documents)} documents")
        
        summaries = []
        
        # Process documents sequentially to avoid memory issues
        for doc_info in documents:
            try:
                summary = await self.summarize_document(
                    doc_info['path'],
                    DocumentType(doc_info['type']),
                    SummaryLevel(doc_info.get('summary_level', 'standard')),
                    SummaryFormat(doc_info.get('summary_format', 'paragraph'))
                )
                summaries.append(summary)
                logger.info(f"Summary completed for: {doc_info['path']}")
            except Exception as e:
                logger.error(f"Error summarizing {doc_info['path']}: {e}")
        
        logger.info(f"Batch summarization completed: {len(summaries)} successful")
        return summaries
    
    def generate_summary_report(self, summaries: List[LegalSummary]) -> Dict[str, Any]:
        """Generate comprehensive summary report"""
        if not summaries:
            return {"error": "No summaries to report"}
        
        # Calculate summary statistics
        total_documents = len(summaries)
        document_types = {}
        summary_levels = {}
        total_citations = 0
        total_key_terms = 0
        
        for summary in summaries:
            # Count document types
            doc_type = summary.document_type.value
            document_types[doc_type] = document_types.get(doc_type, 0) + 1
            
            # Count summary levels
            level = summary.summary_level.value
            summary_levels[level] = summary_levels.get(level, 0) + 1
            
            # Sum citations and key terms
            total_citations += len(summary.legal_citations)
            total_key_terms += len(summary.key_terms)
        
        # Compile all unique citations and terms
        all_citations = []
        all_key_terms = []
        all_parties = []
        all_legal_issues = []
        
        for summary in summaries:
            all_citations.extend(summary.legal_citations)
            all_key_terms.extend(summary.key_terms)
            all_parties.extend(summary.parties_involved)
            all_legal_issues.extend(summary.legal_issues)
        
        # Remove duplicates
        unique_citations = list(set(all_citations))
        unique_key_terms = list(set(all_key_terms))
        unique_parties = list(set(all_parties))
        unique_issues = list(set(all_legal_issues))
        
        report = {
            "summary_statistics": {
                "total_documents": total_documents,
                "document_types": document_types,
                "summary_levels": summary_levels,
                "average_citations_per_document": total_citations / total_documents if total_documents > 0 else 0,
                "average_key_terms_per_document": total_key_terms / total_documents if total_documents > 0 else 0
            },
            "consolidated_information": {
                "unique_citations": unique_citations,
                "unique_key_terms": unique_key_terms,
                "unique_parties": unique_parties,
                "unique_legal_issues": unique_issues
            },
            "document_summaries": [asdict(summary) for summary in summaries],
            "recommendations": self._consolidate_recommendations(summaries),
            "generated_at": datetime.now().isoformat()
        }
        
        return report
    
    def _consolidate_recommendations(self, summaries: List[LegalSummary]) -> List[str]:
        """Consolidate recommendations from all summaries"""
        all_recommendations = []
        
        for summary in summaries:
            all_recommendations.extend(summary.recommendations)
        
        # Count recommendation frequency
        recommendation_counts = {}
        for rec in all_recommendations:
            recommendation_counts[rec] = recommendation_counts.get(rec, 0) + 1
        
        # Sort by frequency
        sorted_recommendations = sorted(recommendation_counts.items(), 
                                      key=lambda x: x[1], reverse=True)
        
        return [rec for rec, count in sorted_recommendations[:15]]  # Top 15

# Example usage and testing
async def main():
    """Main function for testing legal document summarization"""
    
    # Initialize summarizer
    summarizer = LegalSummarizer()
    
    # Create sample document for testing
    sample_text = """
    CONTRACT AGREEMENT
    
    THIS AGREEMENT is entered into on January 1, 2024, between ABC Corporation ("Company") and John Doe ("Employee").
    
    WHEREAS, Company desires to employ Employee in the capacity of software developer;
    WHEREAS, Employee has the qualifications and experience necessary for this position;
    
    NOW, THEREFORE, in consideration of the mutual covenants contained herein, the parties agree as follows:
    
    1. EMPLOYMENT TERM
    Employee shall be employed for an indefinite term commencing on January 1, 2024.
    
    2. DUTIES AND RESPONSIBILITIES
    Employee shall perform duties including but not limited to software development, system analysis, and project management.
    
    3. COMPENSATION
    Employee shall receive an annual salary of $100,000, payable in accordance with Company's standard payroll practices.
    
    4. TERMINATION
    This agreement may be terminated by either party upon thirty (30) days written notice.
    
    IN WITNESS WHEREOF, the parties have executed this Agreement on the date first written above.
    
    ABC Corporation                    John Doe
    _____________________             _____________________
    """
    
    # Save sample document
    sample_path = "/workspace/sample_contract.txt"
    with open(sample_path, 'w') as f:
        f.write(sample_text)
    
    # Summarize document
    summary = await summarizer.summarize_document(
        sample_path,
        DocumentType.CONTRACT,
        SummaryLevel.COMPREHENSIVE,
        SummaryFormat.STRUCTURED
    )
    
    # Generate report
    report = summarizer.generate_summary_report([summary])
    
    print("Legal Document Summary Report:")
    print(json.dumps(report, indent=2, default=str))
    
    return summary, report

if __name__ == "__main__":
    asyncio.run(main())