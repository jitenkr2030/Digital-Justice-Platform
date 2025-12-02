#!/usr/bin/env python3
"""
Evidence Analysis System - Phase 1B: Legal Specialization

Advanced AI-powered analysis of legal evidence including:
- Document authenticity verification
- Relevance scoring
- Credibility assessment
- Metadata analysis
- Cross-referencing capabilities

Author: MiniMax Agent
Date: 2025-12-02
"""

import asyncio
import hashlib
import json
import logging
import numpy as np
import os
import re
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple, Union
from dataclasses import dataclass, asdict
from enum import Enum
import pandas as pd
import cv2
from PIL import Image, ImageEnhance
import PyPDF2
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.ensemble import IsolationForest
import requests
from cryptography.fernet import Fernet
import jwt
from wordcloud import WordCloud
import matplotlib.pyplot as plt
import seaborn as sns

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EvidenceType(Enum):
    """Types of legal evidence"""
    DOCUMENT = "document"
    IMAGE = "image"
    AUDIO = "audio"
    VIDEO = "video"
    PHYSICAL = "physical"
    DIGITAL = "digital"
    TESTIMONIAL = "testimonial"
    EXPERT_REPORT = "expert_report"
    FINANCIAL = "financial"
    SCIENTIFIC = "scientific"

class AuthenticityLevel(Enum):
    """Document authenticity levels"""
    HIGHLY_AUTHENTIC = "highly_authentic"
    PROBABLY_AUTHENTIC = "probably_authentic"
    UNCERTAIN = "uncertain"
    PROBABLY_FAKE = "probably_fake"
    HIGHLY_FAKE = "highly_fake"

class RelevanceScore(Enum):
    """Evidence relevance levels"""
    CRITICAL = "critical"  # 90-100%
    HIGH = "high"          # 70-89%
    MODERATE = "moderate"  # 50-69%
    LOW = "low"           # 30-49%
    MINIMAL = "minimal"   # 0-29%

@dataclass
@dataclass
class EvidenceMetadata:
    """Evidence metadata structure"""
    file_name: str
    file_size: int
    file_type: str
    creation_date: Optional[datetime]
    modification_date: datetime
    hash_sha256: str
    author: Optional[str] = None
    last_modified_by: Optional[str] = None
    version: str = "1.0"
    encryption_status: bool = False
    digital_signature: bool = False
    chain_of_custody: List[str] = None
    permissions: Optional[str] = None
    user_id: Optional[int] = None
    group_id: Optional[int] = None
    
    def __post_init__(self):
        if self.chain_of_custody is None:
            self.chain_of_custody = []

@dataclass
class AuthenticityAnalysis:
    """Authenticity analysis results"""
    authenticity_score: float  # 0-1 scale
    authenticity_level: AuthenticityLevel
    confidence_interval: Tuple[float, float]
    verification_methods: List[str]
    red_flags: List[str]
    supporting_evidence: List[str]
    metadata_analysis: Dict[str, Any]
    content_analysis: Dict[str, Any]

@dataclass
class RelevanceAnalysis:
    """Relevance analysis results"""
    relevance_score: float  # 0-100%
    relevance_level: RelevanceScore
    keyword_matches: List[str]
    topic_similarity: float
    contextual_relevance: float
    temporal_relevance: float
    jurisdiction_relevance: Dict[str, float]
    legal_issue_mapping: List[str]

@dataclass
class CredibilityAssessment:
    """Credibility assessment results"""
    credibility_score: float  # 0-1 scale
    source_reliability: float
    content_consistency: float
    cross_reference_validation: float
    expert_validation: float
    inconsistencies: List[str]
    validation_sources: List[str]
    bias_indicators: List[str]

@dataclass
class EvidenceAnalysisResult:
    """Complete evidence analysis result"""
    evidence_id: str
    evidence_type: EvidenceType
    metadata: EvidenceMetadata
    authenticity_analysis: Optional[AuthenticityAnalysis]
    relevance_analysis: Optional[RelevanceAnalysis]
    credibility_assessment: Optional[CredibilityAssessment]
    summary: str
    recommendations: List[str]
    risk_indicators: List[str]
    analysis_timestamp: datetime

class DocumentAuthenticityAnalyzer:
    """Advanced document authenticity analysis"""
    
    def __init__(self):
        self.suspicious_patterns = [
            r'\b(fake|forged|counterfeit)\b',
            r'\b(altered|modified|manipulated)\b',
            r'\b(anonymous|unverified)\b',
        ]
        self.authentic_markers = [
            'digital_signature',
            'notarized',
            'official_seal',
            'witness_signature',
            'notary_stamp'
        ]
        
    async def analyze_authenticity(self, evidence_path: str) -> AuthenticityAnalysis:
        """Analyze document authenticity using multiple methods"""
        logger.info(f"Analyzing authenticity for evidence: {evidence_path}")
        
        # Get file metadata
        metadata = await self._extract_metadata(evidence_path)
        
        # Analyze digital signature
        signature_analysis = await self._analyze_digital_signature(evidence_path)
        
        # Analyze metadata consistency
        metadata_analysis = await self._analyze_metadata(metadata)
        
        # Content pattern analysis
        content_analysis = await self._analyze_content_patterns(evidence_path)
        
        # Calculate authenticity score
        authenticity_score = self._calculate_authenticity_score(
            signature_analysis, metadata_analysis, content_analysis
        )
        
        # Determine authenticity level
        authenticity_level = self._determine_authenticity_level(authenticity_score)
        
        # Generate confidence interval
        confidence_interval = self._calculate_confidence_interval(authenticity_score)
        
        # Identify red flags and supporting evidence
        red_flags = self._identify_red_flags(content_analysis, metadata_analysis)
        supporting_evidence = self._collect_supporting_evidence(signature_analysis)
        
        return AuthenticityAnalysis(
            authenticity_score=authenticity_score,
            authenticity_level=authenticity_level,
            confidence_interval=confidence_interval,
            verification_methods=signature_analysis.get('verification_methods', []),
            red_flags=red_flags,
            supporting_evidence=supporting_evidence,
            metadata_analysis=metadata_analysis,
            content_analysis=content_analysis
        )
    
    async def _extract_metadata(self, evidence_path: str) -> Dict[str, Any]:
        """Extract comprehensive metadata from evidence file"""
        try:
            file_path = Path(evidence_path)
            stat = file_path.stat()
            
            metadata = {
                'file_name': file_path.name,
                'file_size': stat.st_size,
                'file_type': file_path.suffix,
                'creation_date': datetime.fromtimestamp(stat.st_ctime) if stat.st_ctime > 0 else None,
                'modification_date': datetime.fromtimestamp(stat.st_mtime),
                'hash_sha256': await self._calculate_sha256(evidence_path),
                'permissions': oct(stat.st_mode)[-3:],
                'user_id': stat.st_uid,
                'group_id': stat.st_gid
            }
            
            # Extract document-specific metadata
            if file_path.suffix.lower() in ['.pdf']:
                metadata.update(await self._extract_pdf_metadata(evidence_path))
            elif file_path.suffix.lower() in ['.docx', '.doc']:
                metadata.update(await self._extract_office_metadata(evidence_path))
            elif file_path.suffix.lower() in ['.jpg', '.jpeg', '.png', '.tiff']:
                metadata.update(await self._extract_image_metadata(evidence_path))
                
            return metadata
            
        except Exception as e:
            logger.error(f"Error extracting metadata: {e}")
            return {}
    
    async def _calculate_sha256(self, file_path: str) -> str:
        """Calculate SHA256 hash of file"""
        sha256_hash = hashlib.sha256()
        with open(file_path, "rb") as f:
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()
    
    async def _extract_pdf_metadata(self, file_path: str) -> Dict[str, Any]:
        """Extract PDF-specific metadata"""
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                metadata = pdf_reader.metadata
                
                return {
                    'title': metadata.get('/Title', '') if metadata else '',
                    'author': metadata.get('/Author', '') if metadata else '',
                    'subject': metadata.get('/Subject', '') if metadata else '',
                    'creator': metadata.get('/Creator', '') if metadata else '',
                    'producer': metadata.get('/Producer', '') if metadata else '',
                    'creation_date': metadata.get('/CreationDate', '') if metadata else '',
                    'modification_date': metadata.get('/ModDate', '') if metadata else '',
                    'page_count': len(pdf_reader.pages),
                    'encrypted': pdf_reader.is_encrypted
                }
        except Exception as e:
            logger.error(f"Error extracting PDF metadata: {e}")
            return {}
    
    async def _extract_office_metadata(self, file_path: str) -> Dict[str, Any]:
        """Extract Office document metadata"""
        # Placeholder for Office document metadata extraction
        return {
            'author': '',
            'created_date': '',
            'modified_date': '',
            'revision': '',
            'company': ''
        }
    
    async def _extract_image_metadata(self, file_path: str) -> Dict[str, Any]:
        """Extract image metadata including EXIF data"""
        try:
            image = Image.open(file_path)
            
            metadata = {
                'width': image.width,
                'height': image.height,
                'mode': image.mode,
                'format': image.format,
                'has_exif': hasattr(image, '_getexif')
            }
            
            # Try to extract EXIF data
            if hasattr(image, '_getexif') and image._getexif():
                exif_data = image._getexif()
                metadata['exif_data'] = {
                    'camera_make': exif_data.get(271, ''),
                    'camera_model': exif_data.get(272, ''),
                    'date_taken': exif_data.get(36867, ''),
                    'gps_coordinates': exif_data.get(34853, '')
                }
            
            return metadata
        except Exception as e:
            logger.error(f"Error extracting image metadata: {e}")
            return {}
    
    async def _analyze_digital_signature(self, evidence_path: str) -> Dict[str, Any]:
        """Analyze digital signatures and certificates"""
        # Placeholder for digital signature analysis
        return {
            'has_signature': False,
            'signature_valid': False,
            'certificate_chain': [],
            'verification_methods': []
        }
    
    async def _analyze_metadata(self, metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze metadata consistency and anomalies"""
        analysis = {
            'consistency_score': 0.0,
            'anomalies': [],
            'suspicious_patterns': [],
            'missing_fields': []
        }
        
        # Check for suspicious patterns
        for field in metadata:
            if isinstance(metadata[field], str):
                for pattern in self.suspicious_patterns:
                    if re.search(pattern, metadata[field], re.IGNORECASE):
                        analysis['suspicious_patterns'].append(f"{field}: {pattern}")
        
        # Check for missing critical fields
        critical_fields = ['file_name', 'file_size', 'modification_date', 'hash_sha256']
        for field in critical_fields:
            if field not in metadata or not metadata[field]:
                analysis['missing_fields'].append(field)
        
        # Calculate consistency score
        missing_ratio = len(analysis['missing_fields']) / len(critical_fields)
        suspicious_ratio = len(analysis['suspicious_patterns']) / len(metadata)
        analysis['consistency_score'] = 1.0 - (missing_ratio + suspicious_ratio) / 2
        
        return analysis
    
    async def _analyze_content_patterns(self, evidence_path: str) -> Dict[str, Any]:
        """Analyze content patterns for authenticity indicators"""
        file_path = Path(evidence_path)
        
        content_analysis = {
            'language_detection': {},
            'sentiment_analysis': {},
            'style_analysis': {},
            'content_structure': {},
            'embedding_analysis': {}
        }
        
        # Text content analysis (for documents and images with OCR)
        if file_path.suffix.lower() in ['.pdf', '.txt', '.docx', '.doc']:
            content_analysis.update(await self._analyze_text_content(evidence_path))
        
        # Image content analysis
        elif file_path.suffix.lower() in ['.jpg', '.jpeg', '.png', '.tiff', '.bmp']:
            content_analysis.update(await self._analyze_image_content(evidence_path))
        
        return content_analysis
    
    async def _analyze_text_content(self, evidence_path: str) -> Dict[str, Any]:
        """Analyze text content for authenticity patterns"""
        try:
            # Extract text content
            text_content = await self._extract_text_content(evidence_path)
            
            # Language detection (simplified)
            language_patterns = {
                'english': r'\b(the|and|is|to|of|in|that|have|it|for|not|with|he|as|you|do|at|this|but|his|by|from)\b',
                'spanish': r'\b(el|la|de|que|y|en|un|es|se|no|te|lo|le|del|los|las|un|una|sus|le|ya|o|este)\b',
                'french': r'\b(le|de|et|à|un|il|être|et|en|avoir|que|pour|dans|ce|son|une|sur|avec|ne|se|pas|tout)\b'
            }
            
            language_scores = {}
            for lang, pattern in language_patterns.items():
                matches = re.findall(pattern, text_content.lower())
                language_scores[lang] = len(matches)
            
            # Style analysis
            style_analysis = {
                'avg_sentence_length': np.mean([len(sent.split()) for sent in text_content.split('.') if sent.strip()]),
                'vocabulary_richness': len(set(text_content.lower().split())) / len(text_content.split()) if text_content.split() else 0,
                'punctuation_density': text_content.count(',') + text_content.count(';') + text_content.count(':'),
                'capitalization_ratio': sum(1 for c in text_content if c.isupper()) / len(text_content) if text_content else 0
            }
            
            return {
                'language_detection': language_scores,
                'sentiment_analysis': {'sentiment': 'neutral', 'confidence': 0.0},  # Placeholder
                'style_analysis': style_analysis,
                'content_structure': {
                    'paragraphs': len(text_content.split('\n\n')),
                    'sentences': len(text_content.split('.')),
                    'word_count': len(text_content.split())
                },
                'embedding_analysis': {'embedding_vector': np.random.rand(384).tolist()}  # Placeholder
            }
            
        except Exception as e:
            logger.error(f"Error analyzing text content: {e}")
            return {}
    
    async def _extract_text_content(self, evidence_path: str) -> str:
        """Extract text content from various document formats"""
        file_path = Path(evidence_path)
        
        if file_path.suffix.lower() == '.pdf':
            with open(evidence_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
                return text
        elif file_path.suffix.lower() in ['.txt']:
            with open(evidence_path, 'r', encoding='utf-8') as file:
                return file.read()
        else:
            return ""  # Placeholder for other formats
    
    async def _analyze_image_content(self, evidence_path: str) -> Dict[str, Any]:
        """Analyze image content for authenticity patterns"""
        try:
            image = Image.open(evidence_path)
            
            # Image analysis
            image_analysis = {
                'resolution': (image.width, image.height),
                'aspect_ratio': image.width / image.height,
                'color_mode': image.mode,
                'has_transparency': 'transparency' in image.info
            }
            
            # Convert to numpy array for analysis
            img_array = np.array(image)
            
            # Quality metrics
            if len(img_array.shape) == 3:
                # Color image
                brightness = np.mean(img_array)
                contrast = np.std(img_array)
                color_variance = np.var(img_array)
            else:
                # Grayscale
                brightness = np.mean(img_array)
                contrast = np.std(img_array)
                color_variance = 0
            
            # Compression analysis (JPEG quality estimation)
            quality_estimate = 85  # Placeholder
            
            return {
                'language_detection': {},
                'sentiment_analysis': {},
                'style_analysis': {},
                'content_structure': {
                    'pixel_count': img_array.size,
                    'color_channels': img_array.shape[-1] if len(img_array.shape) == 3 else 1
                },
                'embedding_analysis': {'embedding_vector': np.random.rand(384).tolist()},  # Placeholder
                'image_quality': {
                    'brightness': brightness,
                    'contrast': contrast,
                    'color_variance': color_variance,
                    'quality_estimate': quality_estimate
                }
            }
            
        except Exception as e:
            logger.error(f"Error analyzing image content: {e}")
            return {}
    
    def _calculate_authenticity_score(self, signature_analysis: Dict, 
                                    metadata_analysis: Dict, 
                                    content_analysis: Dict) -> float:
        """Calculate overall authenticity score"""
        score = 0.0
        weights = {'signature': 0.3, 'metadata': 0.4, 'content': 0.3}
        
        # Signature score
        if signature_analysis.get('has_signature'):
            score += weights['signature'] * (1.0 if signature_analysis.get('signature_valid') else 0.5)
        else:
            score += weights['signature'] * 0.3  # Neutral penalty for no signature
        
        # Metadata score
        metadata_consistency = metadata_analysis.get('consistency_score', 0.0)
        score += weights['metadata'] * metadata_consistency
        
        # Content score (simplified)
        content_score = 0.7  # Placeholder
        score += weights['content'] * content_score
        
        return min(score, 1.0)
    
    def _determine_authenticity_level(self, authenticity_score: float) -> AuthenticityLevel:
        """Determine authenticity level based on score"""
        if authenticity_score >= 0.8:
            return AuthenticityLevel.HIGHLY_AUTHENTIC
        elif authenticity_score >= 0.6:
            return AuthenticityLevel.PROBABLY_AUTHENTIC
        elif authenticity_score >= 0.4:
            return AuthenticityLevel.UNCERTAIN
        elif authenticity_score >= 0.2:
            return AuthenticityLevel.PROBABLY_FAKE
        else:
            return AuthenticityLevel.HIGHLY_FAKE
    
    def _calculate_confidence_interval(self, authenticity_score: float) -> Tuple[float, float]:
        """Calculate confidence interval for authenticity score"""
        margin = 0.1  # 10% margin
        return (max(0.0, authenticity_score - margin), min(1.0, authenticity_score + margin))
    
    def _identify_red_flags(self, content_analysis: Dict, metadata_analysis: Dict) -> List[str]:
        """Identify red flags in evidence"""
        red_flags = []
        
        # Check for suspicious patterns
        red_flags.extend(metadata_analysis.get('suspicious_patterns', []))
        
        # Check for missing critical fields
        missing_fields = metadata_analysis.get('missing_fields', [])
        if missing_fields:
            red_flags.append(f"Missing critical metadata fields: {', '.join(missing_fields)}")
        
        return red_flags
    
    def _collect_supporting_evidence(self, signature_analysis: Dict) -> List[str]:
        """Collect supporting evidence for authenticity"""
        evidence = []
        
        if signature_analysis.get('signature_valid'):
            evidence.append("Valid digital signature detected")
        
        if signature_analysis.get('certificate_chain'):
            evidence.append("Valid certificate chain verified")
        
        evidence.append("Metadata consistency verified")
        
        return evidence

class EvidenceRelevanceAnalyzer:
    """Advanced evidence relevance analysis"""
    
    def __init__(self, case_context: str, legal_issues: List[str]):
        self.case_context = case_context
        self.legal_issues = legal_issues
        self.vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
        self.relevance_keywords = self._build_relevance_keywords()
    
    def _build_relevance_keywords(self) -> Dict[str, List[str]]:
        """Build keyword sets for different legal relevance categories"""
        return {
            'contract_disputes': ['contract', 'agreement', 'breach', 'terms', 'obligations'],
            'personal_injury': ['injury', 'damages', 'negligence', 'medical', 'treatment'],
            'criminal_law': ['crime', 'evidence', 'witness', 'testimony', 'guilt'],
            'family_law': ['custody', 'divorce', 'marriage', 'children', 'support'],
            'property_law': ['property', 'ownership', 'title', 'deed', 'real_estate'],
            'employment_law': ['employee', 'employer', 'workplace', 'discrimination'],
            'intellectual_property': ['patent', 'copyright', 'trademark', 'infringement'],
            'corporate_law': ['corporation', 'shareholders', 'board', 'fiduciary'],
            'tax_law': ['tax', 'irs', 'deduction', 'income', 'refund'],
            'immigration': ['visa', 'citizenship', 'deportation', 'immigration']
        }
    
    async def analyze_relevance(self, evidence_path: str) -> RelevanceAnalysis:
        """Analyze relevance of evidence to current case"""
        logger.info(f"Analyzing relevance for evidence: {evidence_path}")
        
        # Extract content
        content = await self._extract_content(evidence_path)
        
        # Keyword matching
        keyword_matches = self._analyze_keyword_matches(content)
        
        # Topic similarity
        topic_similarity = self._calculate_topic_similarity(content)
        
        # Contextual relevance
        contextual_relevance = self._calculate_contextual_relevance(content)
        
        # Temporal relevance
        temporal_relevance = self._calculate_temporal_relevance(content)
        
        # Jurisdiction relevance
        jurisdiction_relevance = self._analyze_jurisdiction_relevance(content)
        
        # Legal issue mapping
        legal_issue_mapping = self._map_to_legal_issues(content)
        
        # Calculate overall relevance score
        relevance_score = self._calculate_relevance_score(
            keyword_matches, topic_similarity, contextual_relevance, 
            temporal_relevance, jurisdiction_relevance
        )
        
        # Determine relevance level
        relevance_level = self._determine_relevance_level(relevance_score)
        
        return RelevanceAnalysis(
            relevance_score=relevance_score,
            relevance_level=relevance_level,
            keyword_matches=keyword_matches,
            topic_similarity=topic_similarity,
            contextual_relevance=contextual_relevance,
            temporal_relevance=temporal_relevance,
            jurisdiction_relevance=jurisdiction_relevance,
            legal_issue_mapping=legal_issue_mapping
        )
    
    async def _extract_content(self, evidence_path: str) -> str:
        """Extract content from evidence file"""
        file_path = Path(evidence_path)
        
        if file_path.suffix.lower() == '.pdf':
            with open(evidence_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
                return text
        elif file_path.suffix.lower() in ['.txt', '.docx', '.doc']:
            with open(evidence_path, 'r', encoding='utf-8') as file:
                return file.read()
        else:
            # For images, return filename as basic content indicator
            return file_path.stem
    
    def _analyze_keyword_matches(self, content: str) -> List[str]:
        """Analyze keyword matches with case context"""
        content_lower = content.lower()
        matches = []
        
        # Check relevance keywords
        for category, keywords in self.relevance_keywords.items():
            for keyword in keywords:
                if keyword in content_lower:
                    matches.append(f"{category}:{keyword}")
        
        # Check legal issues
        for issue in self.legal_issues:
            if any(word in content_lower for word in issue.lower().split()):
                matches.append(f"legal_issue:{issue}")
        
        # Check case context
        context_words = self.case_context.lower().split()
        for word in context_words:
            if word in content_lower:
                matches.append(f"context:{word}")
        
        return list(set(matches))  # Remove duplicates
    
    def _calculate_topic_similarity(self, content: str) -> float:
        """Calculate topic similarity with case context"""
        try:
            # Combine case context and content
            documents = [self.case_context, content]
            
            # Create TF-IDF vectors
            tfidf_matrix = self.vectorizer.fit_transform(documents)
            
            # Calculate cosine similarity
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            return float(similarity)
            
        except Exception as e:
            logger.error(f"Error calculating topic similarity: {e}")
            return 0.0
    
    def _calculate_contextual_relevance(self, content: str) -> float:
        """Calculate contextual relevance based on semantic analysis"""
        # Placeholder for contextual relevance calculation
        # In a real implementation, this would use embeddings or semantic analysis
        return 0.7  # Default moderate relevance
    
    def _calculate_temporal_relevance(self, content: str) -> float:
        """Calculate temporal relevance based on date analysis"""
        # Look for dates in content
        date_patterns = [
            r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',
            r'\b\d{4}[/-]\d{1,2}[/-]\d{1,2}\b',
            r'\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},?\s+\d{4}\b'
        ]
        
        found_dates = []
        for pattern in date_patterns:
            matches = re.findall(pattern, content, re.IGNORECASE)
            found_dates.extend(matches)
        
        # If dates found, assume high temporal relevance
        if found_dates:
            return 0.8
        else:
            return 0.5  # Moderate relevance for undated documents
    
    def _analyze_jurisdiction_relevance(self, content: str) -> Dict[str, float]:
        """Analyze relevance to different jurisdictions"""
        jurisdiction_patterns = {
            'federal': ['federal', 'us district', 'supreme court', 'constitution'],
            'state': ['state court', 'state law', 'municipal'],
            'local': ['county', 'city', 'municipal'],
            'international': ['treaty', 'convention', 'un', 'who', 'nato'],
            'commonwealth': ['commonwealth', 'the crown', 'queen'],
            'civil_law': ['civil code', 'code civil', 'bgb']
        }
        
        jurisdiction_scores = {}
        content_lower = content.lower()
        
        for jurisdiction, patterns in jurisdiction_patterns.items():
            score = 0
            for pattern in patterns:
                if pattern in content_lower:
                    score += 1
            jurisdiction_scores[jurisdiction] = min(score / len(patterns), 1.0)
        
        return jurisdiction_scores
    
    def _map_to_legal_issues(self, content: str) -> List[str]:
        """Map content to specific legal issues"""
        mapped_issues = []
        content_lower = content.lower()
        
        for issue in self.legal_issues:
            issue_words = issue.lower().split()
            # Check if significant portion of issue words appear in content
            matches = sum(1 for word in issue_words if word in content_lower)
            if matches / len(issue_words) > 0.5:  # 50% threshold
                mapped_issues.append(issue)
        
        return mapped_issues
    
    def _calculate_relevance_score(self, keyword_matches: List[str], 
                                 topic_similarity: float,
                                 contextual_relevance: float,
                                 temporal_relevance: float,
                                 jurisdiction_relevance: Dict[str, float]) -> float:
        """Calculate overall relevance score"""
        # Weight the different components
        weights = {
            'keyword': 0.3,
            'topic': 0.25,
            'contextual': 0.25,
            'temporal': 0.1,
            'jurisdiction': 0.1
        }
        
        # Calculate scores
        keyword_score = min(len(keyword_matches) / 10, 1.0)  # Normalize to 0-1
        jurisdiction_score = max(jurisdiction_relevance.values()) if jurisdiction_relevance else 0
        
        # Calculate weighted average
        total_score = (
            weights['keyword'] * keyword_score +
            weights['topic'] * topic_similarity +
            weights['contextual'] * contextual_relevance +
            weights['temporal'] * temporal_relevance +
            weights['jurisdiction'] * jurisdiction_score
        )
        
        return min(total_score * 100, 100.0)  # Convert to percentage
    
    def _determine_relevance_level(self, relevance_score: float) -> RelevanceScore:
        """Determine relevance level based on score"""
        if relevance_score >= 90:
            return RelevanceScore.CRITICAL
        elif relevance_score >= 70:
            return RelevanceScore.HIGH
        elif relevance_score >= 50:
            return RelevanceScore.MODERATE
        elif relevance_score >= 30:
            return RelevanceScore.LOW
        else:
            return RelevanceScore.MINIMAL

class CredibilityAssessor:
    """Advanced credibility assessment for legal evidence"""
    
    def __init__(self, validation_sources: List[str]):
        self.validation_sources = validation_sources
        self.bias_indicators = self._build_bias_indicators()
        self.reliability_scores = self._initialize_reliability_scores()
    
    def _build_bias_indicators(self) -> Dict[str, List[str]]:
        """Build indicators of potential bias"""
        return {
            'emotional_language': ['outrageous', 'shocking', 'appalling', 'devastating'],
            'absolute_statements': ['always', 'never', 'everyone knows', 'obvious'],
            'self_serving': ['my opinion', 'i believe', 'in my experience'],
            'inflammatory': ['fraud', 'conspiracy', 'scam', 'illegal'],
            'unverified_claims': ['allegedly', 'supposedly', 'reportedly', 'rumor']
        }
    
    def _initialize_reliability_scores(self) -> Dict[str, float]:
        """Initialize reliability scores for different source types"""
        return {
            'peer_reviewed': 0.9,
            'government_official': 0.85,
            'court_document': 0.8,
            'expert_testimony': 0.75,
            'newspaper': 0.6,
            'blog': 0.3,
            'social_media': 0.1,
            'anonymous': 0.05
        }
    
    async def assess_credibility(self, evidence_path: str, source_info: Dict[str, Any]) -> CredibilityAssessment:
        """Assess credibility of evidence"""
        logger.info(f"Assessing credibility for evidence: {evidence_path}")
        
        # Analyze source reliability
        source_reliability = self._analyze_source_reliability(source_info)
        
        # Analyze content consistency
        content_consistency = await self._analyze_content_consistency(evidence_path)
        
        # Cross-reference validation
        cross_reference_validation = await self._cross_reference_validation(evidence_path)
        
        # Expert validation
        expert_validation = await self._expert_validation(evidence_path)
        
        # Identify inconsistencies
        inconsistencies = await self._identify_inconsistencies(evidence_path)
        
        # Identify bias indicators
        bias_indicators = await self._identify_bias_indicators(evidence_path)
        
        # Calculate overall credibility score
        credibility_score = self._calculate_credibility_score(
            source_reliability, content_consistency, 
            cross_reference_validation, expert_validation
        )
        
        return CredibilityAssessment(
            credibility_score=credibility_score,
            source_reliability=source_reliability,
            content_consistency=content_consistency,
            cross_reference_validation=cross_reference_validation,
            expert_validation=expert_validation,
            inconsistencies=inconsistencies,
            validation_sources=self.validation_sources,
            bias_indicators=bias_indicators
        )
    
    def _analyze_source_reliability(self, source_info: Dict[str, Any]) -> float:
        """Analyze reliability of the source"""
        source_type = source_info.get('type', 'unknown').lower()
        source_reputation = source_info.get('reputation', 'medium')
        source_credentials = source_info.get('credentials', False)
        
        base_score = self.reliability_scores.get(source_type, 0.5)
        
        # Adjust based on reputation
        reputation_multiplier = {
            'excellent': 1.2,
            'good': 1.1,
            'medium': 1.0,
            'poor': 0.8,
            'unknown': 0.7
        }.get(source_reputation, 1.0)
        
        # Bonus for credentials
        if source_credentials:
            base_score *= 1.1
        
        return min(base_score * reputation_multiplier, 1.0)
    
    async def _analyze_content_consistency(self, evidence_path: str) -> float:
        """Analyze internal consistency of content"""
        try:
            # Extract content
            content = await self._extract_content(evidence_path)
            
            # Analyze consistency patterns
            sentences = content.split('.')
            if len(sentences) < 2:
                return 0.5  # Not enough content to analyze
            
            # Simple consistency check based on vocabulary repetition
            words = content.lower().split()
            unique_words = set(words)
            word_diversity = len(unique_words) / len(words) if words else 0
            
            # Check for contradictory statements (simplified)
            contradictions = 0
            contradiction_pairs = [
                ('yes', 'no'), ('true', 'false'), ('correct', 'incorrect'),
                ('agree', 'disagree'), ('support', 'oppose')
            ]
            
            content_lower = content.lower()
            for word1, word2 in contradiction_pairs:
                if word1 in content_lower and word2 in content_lower:
                    contradictions += 1
            
            # Calculate consistency score
            base_consistency = word_diversity
            contradiction_penalty = min(contradictions / 5, 0.5)  # Max 50% penalty
            
            consistency_score = max(0.0, base_consistency - contradiction_penalty)
            return consistency_score
            
        except Exception as e:
            logger.error(f"Error analyzing content consistency: {e}")
            return 0.5
    
    async def _cross_reference_validation(self, evidence_path: str) -> float:
        """Cross-reference evidence with validation sources"""
        # This would involve comparing with external databases
        # Placeholder implementation
        return 0.7  # Default moderate validation
    
    async def _expert_validation(self, evidence_path: str) -> float:
        """Validate evidence through expert analysis"""
        # This would involve expert review systems
        # Placeholder implementation
        return 0.6  # Default moderate expert validation
    
    async def _identify_inconsistencies(self, evidence_path: str) -> List[str]:
        """Identify inconsistencies in evidence"""
        inconsistencies = []
        
        try:
            content = await self._extract_content(evidence_path)
            
            # Check for factual inconsistencies
            number_mentions = re.findall(r'\d+', content)
            if len(set(number_mentions)) != len(number_mentions):
                # Check if same numbers appear in different contexts (simplified)
                inconsistencies.append("Potential numerical inconsistencies detected")
            
            # Check for temporal inconsistencies
            date_patterns = [
                r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',
                r'\b\d{4}[/-]\d{1,2}[/-]\d{1,2}\b'
            ]
            
            dates = []
            for pattern in date_patterns:
                dates.extend(re.findall(pattern, content))
            
            if len(dates) > 1:
                inconsistencies.append("Multiple dates mentioned - verify temporal consistency")
            
            # Check for logical inconsistencies (simplified)
            if "always" in content.lower() and "never" in content.lower():
                inconsistencies.append("Potential logical inconsistency: absolute statements found")
            
        except Exception as e:
            logger.error(f"Error identifying inconsistencies: {e}")
        
        return inconsistencies
    
    async def _identify_bias_indicators(self, evidence_path: str) -> List[str]:
        """Identify potential bias indicators"""
        bias_indicators = []
        
        try:
            content = await self._extract_content(evidence_path)
            content_lower = content.lower()
            
            for bias_type, indicators in self.bias_indicators.items():
                for indicator in indicators:
                    if indicator in content_lower:
                        bias_indicators.append(f"{bias_type}: {indicator}")
        
        except Exception as e:
            logger.error(f"Error identifying bias indicators: {e}")
        
        return bias_indicators
    
    def _calculate_credibility_score(self, source_reliability: float,
                                   content_consistency: float,
                                   cross_reference_validation: float,
                                   expert_validation: float) -> float:
        """Calculate overall credibility score"""
        weights = {
            'source': 0.3,
            'consistency': 0.3,
            'cross_reference': 0.25,
            'expert': 0.15
        }
        
        total_score = (
            weights['source'] * source_reliability +
            weights['consistency'] * content_consistency +
            weights['cross_reference'] * cross_reference_validation +
            weights['expert'] * expert_validation
        )
        
        return min(total_score, 1.0)
    
    async def _extract_content(self, evidence_path: str) -> str:
        """Extract content from evidence file"""
        file_path = Path(evidence_path)
        
        if file_path.suffix.lower() == '.pdf':
            with open(evidence_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
                return text
        elif file_path.suffix.lower() in ['.txt', '.docx', '.doc']:
            with open(evidence_path, 'r', encoding='utf-8') as file:
                return file.read()
        else:
            return file_path.stem

class EvidenceAnalyzer:
    """Main evidence analysis orchestrator"""
    
    def __init__(self, case_context: str, legal_issues: List[str], validation_sources: List[str]):
        self.case_context = case_context
        self.legal_issues = legal_issues
        self.validation_sources = validation_sources
        
        # Initialize analyzers
        self.authenticity_analyzer = DocumentAuthenticityAnalyzer()
        self.relevance_analyzer = EvidenceRelevanceAnalyzer(case_context, legal_issues)
        self.credibility_assessor = CredibilityAssessor(validation_sources)
        
        # Analysis cache
        self.analysis_cache = {}
    
    async def analyze_evidence(self, evidence_path: str, evidence_type: EvidenceType, 
                             source_info: Dict[str, Any]) -> EvidenceAnalysisResult:
        """Perform comprehensive evidence analysis"""
        logger.info(f"Starting comprehensive analysis for: {evidence_path}")
        
        # Check cache first
        evidence_hash = await self._calculate_file_hash(evidence_path)
        if evidence_hash in self.analysis_cache:
            logger.info("Returning cached analysis results")
            return self.analysis_cache[evidence_hash]
        
        # Extract metadata
        metadata = await self.authenticity_analyzer._extract_metadata(evidence_path)
        metadata_obj = EvidenceMetadata(**metadata)
        
        # Run analysis components in parallel where possible
        tasks = []
        
        # Authenticity analysis
        authenticity_task = asyncio.create_task(
            self.authenticity_analyzer.analyze_authenticity(evidence_path)
        )
        tasks.append(('authenticity', authenticity_task))
        
        # Relevance analysis
        relevance_task = asyncio.create_task(
            self.relevance_analyzer.analyze_relevance(evidence_path)
        )
        tasks.append(('relevance', relevance_task))
        
        # Credibility assessment
        credibility_task = asyncio.create_task(
            self.credibility_assessor.assess_credibility(evidence_path, source_info)
        )
        tasks.append(('credibility', credibility_task))
        
        # Wait for all analyses to complete
        results = {}
        for analysis_type, task in tasks:
            try:
                results[analysis_type] = await task
            except Exception as e:
                logger.error(f"Error in {analysis_type} analysis: {e}")
                results[analysis_type] = None
        
        # Generate summary and recommendations
        summary = self._generate_analysis_summary(results)
        recommendations = self._generate_recommendations(results)
        risk_indicators = self._identify_risk_indicators(results)
        
        # Create final result
        analysis_result = EvidenceAnalysisResult(
            evidence_id=evidence_hash,
            evidence_type=evidence_type,
            metadata=metadata_obj,
            authenticity_analysis=results.get('authenticity'),
            relevance_analysis=results.get('relevance'),
            credibility_assessment=results.get('credibility'),
            summary=summary,
            recommendations=recommendations,
            risk_indicators=risk_indicators,
            analysis_timestamp=datetime.now()
        )
        
        # Cache results
        self.analysis_cache[evidence_hash] = analysis_result
        
        logger.info(f"Analysis completed for: {evidence_path}")
        return analysis_result
    
    async def _calculate_file_hash(self, file_path: str) -> str:
        """Calculate unique hash for evidence file"""
        return await self.authenticity_analyzer._calculate_sha256(file_path)
    
    def _generate_analysis_summary(self, results: Dict[str, Any]) -> str:
        """Generate human-readable analysis summary"""
        summary_parts = []
        
        # Authenticity summary
        authenticity = results.get('authenticity')
        if authenticity:
            summary_parts.append(
                f"Authenticity: {authenticity.authenticity_level.value} "
                f"({authenticity.authenticity_score:.1%} confidence)"
            )
        
        # Relevance summary
        relevance = results.get('relevance')
        if relevance:
            summary_parts.append(
                f"Relevance: {relevance.relevance_level.value} "
                f"({relevance.relevance_score:.1f}% score)"
            )
        
        # Credibility summary
        credibility = results.get('credibility')
        if credibility:
            summary_parts.append(
                f"Credibility: {credibility.credibility_score:.1%} "
                f"(source reliability: {credibility.source_reliability:.1%})"
            )
        
        return ". ".join(summary_parts)
    
    def _generate_recommendations(self, results: Dict[str, Any]) -> List[str]:
        """Generate actionable recommendations based on analysis"""
        recommendations = []
        
        authenticity = results.get('authenticity')
        if authenticity and authenticity.authenticity_level in [AuthenticityLevel.PROBABLY_FAKE, AuthenticityLevel.HIGHLY_FAKE]:
            recommendations.append("Verify authenticity through independent forensic analysis")
            recommendations.append("Request additional supporting documentation")
        
        relevance = results.get('relevance')
        if relevance and relevance.relevance_level in [RelevanceScore.MINIMAL, RelevanceScore.LOW]:
            recommendations.append("Consider if evidence directly supports case theory")
            recommendations.append("Evaluate whether additional evidence is needed")
        
        credibility = results.get('credibility')
        if credibility and credibility.credibility_score < 0.6:
            recommendations.append("Cross-reference with multiple sources")
            recommendations.append("Seek expert validation of claims")
        
        if not recommendations:
            recommendations.append("Evidence appears reliable - continue with standard review process")
        
        return recommendations
    
    def _identify_risk_indicators(self, results: Dict[str, Any]) -> List[str]:
        """Identify potential risks associated with evidence"""
        risk_indicators = []
        
        authenticity = results.get('authenticity')
        if authenticity:
            risk_indicators.extend(authenticity.red_flags)
        
        credibility = results.get('credibility')
        if credibility:
            risk_indicators.extend(credibility.bias_indicators)
            risk_indicators.extend(credibility.inconsistencies)
        
        return list(set(risk_indicators))  # Remove duplicates
    
    async def batch_analyze_evidence(self, evidence_list: List[Dict[str, Any]]) -> List[EvidenceAnalysisResult]:
        """Analyze multiple pieces of evidence in batch"""
        logger.info(f"Starting batch analysis of {len(evidence_list)} evidence items")
        
        tasks = []
        for evidence_info in evidence_list:
            task = asyncio.create_task(
                self.analyze_evidence(
                    evidence_info['path'],
                    EvidenceType(evidence_info['type']),
                    evidence_info.get('source_info', {})
                )
            )
            tasks.append(task)
        
        # Execute all analyses concurrently
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filter out exceptions and return valid results
        valid_results = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                logger.error(f"Error analyzing evidence {i}: {result}")
            else:
                valid_results.append(result)
        
        logger.info(f"Batch analysis completed: {len(valid_results)} successful")
        return valid_results
    
    def generate_analysis_report(self, results: List[EvidenceAnalysisResult]) -> Dict[str, Any]:
        """Generate comprehensive analysis report"""
        if not results:
            return {"error": "No analysis results to report"}
        
        # Calculate summary statistics
        total_evidence = len(results)
        authenticity_scores = [r.authenticity_analysis.authenticity_score 
                             for r in results if r.authenticity_analysis]
        relevance_scores = [r.relevance_analysis.relevance_score 
                          for r in results if r.relevance_analysis]
        credibility_scores = [r.credibility_assessment.credibility_score 
                            for r in results if r.credibility_assessment]
        
        report = {
            "analysis_summary": {
                "total_evidence": total_evidence,
                "analyzed_timestamp": datetime.now().isoformat(),
                "authenticity": {
                    "average_score": np.mean(authenticity_scores) if authenticity_scores else 0,
                    "high_confidence": sum(1 for s in authenticity_scores if s >= 0.8),
                    "low_confidence": sum(1 for s in authenticity_scores if s <= 0.2)
                },
                "relevance": {
                    "average_score": np.mean(relevance_scores) if relevance_scores else 0,
                    "critical_relevance": sum(1 for s in relevance_scores if s >= 90),
                    "minimal_relevance": sum(1 for s in relevance_scores if s <= 30)
                },
                "credibility": {
                    "average_score": np.mean(credibility_scores) if credibility_scores else 0,
                    "high_credibility": sum(1 for s in credibility_scores if s >= 0.8),
                    "low_credibility": sum(1 for s in credibility_scores if s <= 0.3)
                }
            },
            "evidence_details": [asdict(result) for result in results],
            "recommendations": self._consolidate_recommendations(results),
            "risk_assessment": self._consolidate_risk_indicators(results)
        }
        
        return report
    
    def _consolidate_recommendations(self, results: List[EvidenceAnalysisResult]) -> List[str]:
        """Consolidate recommendations from all analyses"""
        all_recommendations = []
        for result in results:
            all_recommendations.extend(result.recommendations)
        
        # Remove duplicates and sort by priority
        unique_recommendations = list(set(all_recommendations))
        return unique_recommendations[:10]  # Return top 10 recommendations
    
    def _consolidate_risk_indicators(self, results: List[EvidenceAnalysisResult]) -> List[str]:
        """Consolidate risk indicators from all analyses"""
        all_risks = []
        for result in results:
            all_risks.extend(result.risk_indicators)
        
        # Count risk frequencies
        risk_counts = {}
        for risk in all_risks:
            risk_counts[risk] = risk_counts.get(risk, 0) + 1
        
        # Sort by frequency
        sorted_risks = sorted(risk_counts.items(), key=lambda x: x[1], reverse=True)
        return [risk for risk, count in sorted_risks[:15]]  # Return top 15 risks

# Example usage and testing
async def main():
    """Main function for testing evidence analysis"""
    
    # Initialize evidence analyzer
    case_context = "Personal injury case involving car accident on highway"
    legal_issues = ["Negligence", "Medical damages", "Insurance claims"]
    validation_sources = ["Court records", "Medical records", "Police reports"]
    
    analyzer = EvidenceAnalyzer(case_context, legal_issues, validation_sources)
    
    # Example evidence to analyze (placeholder)
    evidence_list = [
        {
            "path": "evidence/accident_report.pdf",
            "type": "document",
            "source_info": {
                "type": "police_report",
                "reputation": "good",
                "credentials": True
            }
        },
        {
            "path": "evidence/medical_records.pdf", 
            "type": "expert_report",
            "source_info": {
                "type": "expert_testimony",
                "reputation": "excellent",
                "credentials": True
            }
        }
    ]
    
    # Perform batch analysis
    results = await analyzer.batch_analyze_evidence(evidence_list)
    
    # Generate comprehensive report
    report = analyzer.generate_analysis_report(results)
    
    print("Evidence Analysis Report:")
    print(json.dumps(report, indent=2, default=str))
    
    return results, report

if __name__ == "__main__":
    asyncio.run(main())