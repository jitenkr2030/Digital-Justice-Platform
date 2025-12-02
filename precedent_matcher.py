#!/usr/bin/env python3
"""
Case Law Precedent Matching System - Phase 1B: Legal Specialization

Advanced system to match current cases with relevant legal precedents:
- Similarity scoring across legal documents
- Jurisdiction-specific precedent analysis
- Cross-jurisdiction precedent mapping
- Historical precedent evolution tracking
- Precedent strength and relevance ranking

Author: MiniMax Agent
Date: 2025-12-02
"""

import asyncio
import json
import logging
import numpy as np
import pandas as pd
import re
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple, Union
from dataclasses import dataclass, asdict
from enum import Enum
import sqlite3
import pickle
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import networkx as nx
from sentence_transformers import SentenceTransformer
import requests
from bs4 import BeautifulSoup
import time
import hashlib
from concurrent.futures import ThreadPoolExecutor

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class JurisdictionType(Enum):
    """Types of legal jurisdictions"""
    FEDERAL = "federal"
    STATE = "state"
    INTERNATIONAL = "international"
    COMMONWEALTH = "commonwealth"
    CIVIL_LAW = "civil_law"
    SUPRANATIONAL = "supranational"

class PrecedentStrength(Enum):
    """Strength levels of legal precedents"""
    BINDING = "binding"           # Must be followed
    PERSUASIVE = "persuasive"     # Should be considered
    SUPPORTING = "supporting"     # Supports argument
    DISTINGUISHABLE = "distinguishable"  # Different circumstances
    OVERRULED = "overruled"       # No longer valid
    QUESTIONED = "questioned"     # Validity questioned

class PrecedentRelevance(Enum):
    """Relevance levels of precedents"""
    DIRECT = "direct"             # Directly on point
    CLOSE = "close"              # Very similar issues
    RELATED = "related"          # Related legal principles
    ANALOGOUS = "analogous"      # Analogous reasoning
    DISTANT = "distant"          # Some connection but weak

@dataclass
class CaseMetadata:
    """Legal case metadata"""
    case_id: str
    case_name: str
    court: str
    jurisdiction: str
    date_decided: datetime
    case_type: str
    legal_areas: List[str]
    key_facts: str
    holding: str
    reasoning: str
    citation: str
    precedential_status: str
    judges: List[str]
    outcome: str
    url: Optional[str]

@dataclass
class SimilarityMetrics:
    """Similarity analysis metrics"""
    text_similarity: float
    fact_pattern_similarity: float
    legal_issue_similarity: float
    jurisdiction_similarity: float
    temporal_similarity: float
    citation_similarity: float
    overall_similarity: float

@dataclass
class PrecedentMatch:
    """Precedent matching result"""
    matched_case: CaseMetadata
    similarity_metrics: SimilarityMetrics
    relevance_level: PrecedentRelevance
    strength_level: PrecedentStrength
    match_explanation: str
    distinguishing_factors: List[str]
    supporting_factors: List[str]
    applicability_score: float
    risk_assessment: Dict[str, Any]

class LegalVectorizer:
    """Advanced vectorizer for legal document similarity"""
    
    def __init__(self):
        self.tfidf_vectorizer = TfidfVectorizer(
            max_features=5000,
            stop_words='english',
            ngram_range=(1, 3),
            min_df=2,
            max_df=0.8
        )
        self.sentence_model = SentenceTransformer('all-MiniLM-L6-v2')
        self.legal_embeddings = None
        
    def create_legal_vectors(self, cases: List[Dict[str, Any]]) -> Dict[str, np.ndarray]:
        """Create comprehensive vectors for legal cases"""
        vectors = {}
        
        # Extract text components for vectorization
        case_texts = []
        case_ids = []
        
        for case in cases:
            # Combine relevant text fields
            combined_text = self._combine_case_text(case)
            case_texts.append(combined_text)
            case_ids.append(case['case_id'])
        
        # Create TF-IDF vectors
        tfidf_vectors = self.tfidf_vectorizer.fit_transform(case_texts)
        
        # Create sentence embeddings
        sentence_embeddings = self.sentence_model.encode(case_texts)
        
        # Combine vectors
        for i, case_id in enumerate(case_ids):
            vectors[case_id] = {
                'tfidf': tfidf_vectors[i].toarray().flatten(),
                'embedding': sentence_embeddings[i],
                'combined': np.concatenate([tfidf_vectors[i].toarray().flatten(), sentence_embeddings[i]])
            }
        
        return vectors
    
    def _combine_case_text(self, case: Dict[str, Any]) -> str:
        """Combine relevant text fields from case"""
        text_fields = [
            case.get('key_facts', ''),
            case.get('holding', ''),
            case.get('reasoning', ''),
            ' '.join(case.get('legal_areas', [])),
            case.get('outcome', '')
        ]
        
        return ' '.join([field for field in text_fields if field])

class PrecedentMatcher:
    """Advanced case law precedent matching engine"""
    
    def __init__(self, database_path: str = "legal_precedents.db"):
        self.database_path = database_path
        self.vectorizer = LegalVectorizer()
        self.similarity_threshold = 0.7
        self.precedent_cache = {}
        self.jurisdiction_weights = self._initialize_jurisdiction_weights()
        self._initialize_database()
        
    def _initialize_jurisdiction_weights(self) -> Dict[str, float]:
        """Initialize weights for different jurisdiction types"""
        return {
            'federal': 1.0,
            'state': 0.8,
            'international': 0.6,
            'commonwealth': 0.7,
            'civil_law': 0.5,
            'supranational': 0.9
        }
    
    def _initialize_database(self):
        """Initialize SQLite database for case storage"""
        conn = sqlite3.connect(self.database_path)
        cursor = conn.cursor()
        
        # Create cases table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS cases (
                case_id TEXT PRIMARY KEY,
                case_name TEXT,
                court TEXT,
                jurisdiction TEXT,
                date_decided TEXT,
                case_type TEXT,
                legal_areas TEXT,
                key_facts TEXT,
                holding TEXT,
                reasoning TEXT,
                citation TEXT,
                precedential_status TEXT,
                judges TEXT,
                outcome TEXT,
                url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create similarity_cache table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS similarity_cache (
                cache_id TEXT PRIMARY KEY,
                case1_id TEXT,
                case2_id TEXT,
                similarity_score REAL,
                similarity_metrics TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (case1_id) REFERENCES cases (case_id),
                FOREIGN KEY (case2_id) REFERENCES cases (case_id)
            )
        ''')
        
        conn.commit()
        conn.close()
        logger.info("Database initialized successfully")
    
    async def add_case_to_database(self, case_data: Dict[str, Any]) -> bool:
        """Add a case to the database"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            # Prepare data for insertion
            insert_data = {
                'case_id': case_data['case_id'],
                'case_name': case_data.get('case_name', ''),
                'court': case_data.get('court', ''),
                'jurisdiction': case_data.get('jurisdiction', ''),
                'date_decided': case_data.get('date_decided', ''),
                'case_type': case_data.get('case_type', ''),
                'legal_areas': json.dumps(case_data.get('legal_areas', [])),
                'key_facts': case_data.get('key_facts', ''),
                'holding': case_data.get('holding', ''),
                'reasoning': case_data.get('reasoning', ''),
                'citation': case_data.get('citation', ''),
                'precedential_status': case_data.get('precedential_status', ''),
                'judges': json.dumps(case_data.get('judges', [])),
                'outcome': case_data.get('outcome', ''),
                'url': case_data.get('url', '')
            }
            
            cursor.execute('''
                INSERT OR REPLACE INTO cases 
                (case_id, case_name, court, jurisdiction, date_decided, case_type, 
                 legal_areas, key_facts, holding, reasoning, citation, precedential_status, 
                 judges, outcome, url)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', tuple(insert_data.values()))
            
            conn.commit()
            conn.close()
            
            logger.info(f"Case {case_data['case_id']} added to database")
            return True
            
        except Exception as e:
            logger.error(f"Error adding case to database: {e}")
            return False
    
    async def load_cases_from_database(self) -> List[Dict[str, Any]]:
        """Load all cases from database"""
        try:
            conn = sqlite3.connect(self.database_path)
            cursor = conn.cursor()
            
            cursor.execute('SELECT * FROM cases')
            rows = cursor.fetchall()
            
            # Get column names
            column_names = [description[0] for description in cursor.description]
            
            cases = []
            for row in rows:
                case = dict(zip(column_names, row))
                
                # Parse JSON fields
                case['legal_areas'] = json.loads(case['legal_areas']) if case['legal_areas'] else []
                case['judges'] = json.loads(case['judges']) if case['judges'] else []
                
                # Parse date
                if case['date_decided']:
                    try:
                        case['date_decided'] = datetime.fromisoformat(case['date_decided'])
                    except:
                        case['date_decided'] = None
                
                cases.append(case)
            
            conn.close()
            logger.info(f"Loaded {len(cases)} cases from database")
            return cases
            
        except Exception as e:
            logger.error(f"Error loading cases from database: {e}")
            return []
    
    async def match_precedents(self, current_case: Dict[str, Any], 
                             max_results: int = 20) -> List[PrecedentMatch]:
        """Find relevant precedents for current case"""
        logger.info(f"Matching precedents for case: {current_case.get('case_name', 'Unknown')}")
        
        # Load all cases from database
        database_cases = await self.load_cases_from_database()
        
        if not database_cases:
            logger.warning("No cases found in database")
            return []
        
        # Create vectors for all cases
        all_cases = database_cases + [current_case]
        case_vectors = self.vectorizer.create_legal_vectors(all_cases)
        
        # Calculate similarities
        similarities = await self._calculate_comprehensive_similarity(
            current_case, database_cases, case_vectors
        )
        
        # Create precedent matches
        precedent_matches = []
        for i, similarity in enumerate(similarities):
            if similarity.overall_similarity >= self.similarity_threshold:
                match = await self._create_precedent_match(
                    database_cases[i], similarity, current_case
                )
                if match:
                    precedent_matches.append(match)
        
        # Sort by applicability score
        precedent_matches.sort(key=lambda x: x.applicability_score, reverse=True)
        
        logger.info(f"Found {len(precedent_matches)} relevant precedents")
        return precedent_matches[:max_results]
    
    async def _calculate_comprehensive_similarity(self, current_case: Dict[str, Any],
                                                database_cases: List[Dict[str, Any]],
                                                case_vectors: Dict[str, np.ndarray]) -> List[SimilarityMetrics]:
        """Calculate comprehensive similarity metrics"""
        similarities = []
        
        # Get current case vector
        current_case_id = current_case['case_id']
        current_vector = case_vectors[current_case_id]['combined']
        
        # Calculate similarity with each database case
        for db_case in database_cases:
            try:
                db_case_id = db_case['case_id']
                db_vector = case_vectors[db_case_id]['combined']
                
                # Text similarity (cosine similarity of combined vectors)
                text_similarity = cosine_similarity([current_vector], [db_vector])[0][0]
                
                # Fact pattern similarity
                fact_similarity = self._calculate_fact_pattern_similarity(current_case, db_case)
                
                # Legal issue similarity
                issue_similarity = self._calculate_legal_issue_similarity(current_case, db_case)
                
                # Jurisdiction similarity
                jurisdiction_similarity = self._calculate_jurisdiction_similarity(current_case, db_case)
                
                # Temporal similarity
                temporal_similarity = self._calculate_temporal_similarity(current_case, db_case)
                
                # Citation similarity (common citations and legal authorities)
                citation_similarity = self._calculate_citation_similarity(current_case, db_case)
                
                # Overall similarity (weighted combination)
                overall_similarity = self._calculate_overall_similarity(
                    text_similarity, fact_similarity, issue_similarity, 
                    jurisdiction_similarity, temporal_similarity, citation_similarity
                )
                
                similarity_metrics = SimilarityMetrics(
                    text_similarity=text_similarity,
                    fact_pattern_similarity=fact_similarity,
                    legal_issue_similarity=issue_similarity,
                    jurisdiction_similarity=jurisdiction_similarity,
                    temporal_similarity=temporal_similarity,
                    citation_similarity=citation_similarity,
                    overall_similarity=overall_similarity
                )
                
                similarities.append(similarity_metrics)
                
            except Exception as e:
                logger.error(f"Error calculating similarity for case {db_case['case_id']}: {e}")
                similarities.append(SimilarityMetrics(0, 0, 0, 0, 0, 0, 0))
        
        return similarities
    
    def _calculate_fact_pattern_similarity(self, case1: Dict[str, Any], case2: Dict[str, Any]) -> float:
        """Calculate similarity of fact patterns between cases"""
        facts1 = case1.get('key_facts', '').lower()
        facts2 = case2.get('key_facts', '').lower()
        
        # Extract common legal fact patterns
        fact_patterns = [
            'contract', 'agreement', 'breach', 'damages', 'injury',
            'negligence', 'intent', 'fraud', 'misrepresentation',
            'employment', 'discrimination', 'termination',
            'property', 'ownership', 'title', 'lease',
            'intellectual property', 'patent', 'copyright'
        ]
        
        # Count matching patterns
        patterns1 = set()
        patterns2 = set()
        
        for pattern in fact_patterns:
            if pattern in facts1:
                patterns1.add(pattern)
            if pattern in facts2:
                patterns2.add(pattern)
        
        if not patterns1 and not patterns2:
            return 0.5  # Neutral
        
        intersection = len(patterns1.intersection(patterns2))
        union = len(patterns1.union(patterns2))
        
        return intersection / union if union > 0 else 0.0
    
    def _calculate_legal_issue_similarity(self, case1: Dict[str, Any], case2: Dict[str, Any]) -> float:
        """Calculate similarity of legal issues between cases"""
        legal_areas1 = set(area.lower() for area in case1.get('legal_areas', []))
        legal_areas2 = set(area.lower() for area in case2.get('legal_areas', []))
        
        # Check for exact matches
        exact_matches = len(legal_areas1.intersection(legal_areas2))
        
        # Check for related areas (simplified)
        related_areas = self._get_related_legal_areas()
        related_matches = 0
        
        for area1 in legal_areas1:
            for area2 in legal_areas2:
                if area1 in related_areas.get(area2, []) or area2 in related_areas.get(area1, []):
                    related_matches += 1
        
        # Calculate similarity
        total_areas = len(legal_areas1.union(legal_areas2))
        if total_areas == 0:
            return 0.0
        
        similarity = (exact_matches + 0.5 * related_matches) / total_areas
        return min(similarity, 1.0)
    
    def _get_related_legal_areas(self) -> Dict[str, List[str]]:
        """Define related legal areas"""
        return {
            'contract': ['commercial', 'business'],
            'tort': ['personal_injury', 'negligence'],
            'criminal': ['constitutional', 'procedure'],
            'family': ['domestic', 'custody'],
            'property': ['real_estate', 'landlord_tenant'],
            'intellectual_property': ['patent', 'copyright', 'trademark'],
            'employment': ['labor', 'workplace'],
            'tax': ['revenue', 'irs']
        }
    
    def _calculate_jurisdiction_similarity(self, case1: Dict[str, Any], case2: Dict[str, Any]) -> float:
        """Calculate jurisdiction similarity with weight"""
        jurisdiction1 = case1.get('jurisdiction', '').lower()
        jurisdiction2 = case2.get('jurisdiction', '').lower()
        
        # Direct match
        if jurisdiction1 == jurisdiction2:
            return 1.0
        
        # Federal vs State
        if jurisdiction1 == 'federal' and jurisdiction2 == 'state':
            return 0.8
        if jurisdiction1 == 'state' and jurisdiction2 == 'federal':
            return 0.8
        
        # Same jurisdiction type
        if self._get_jurisdiction_type(jurisdiction1) == self._get_jurisdiction_type(jurisdiction2):
            return 0.6
        
        # International/supranational similarities
        international_similarities = {
            'supranational': ['european_union', 'european_court'],
            'commonwealth': ['united_kingdom', 'australia', 'canada']
        }
        
        for group, jurisdictions in international_similarities.items():
            if jurisdiction1 in jurisdictions and jurisdiction2 in jurisdictions:
                return 0.7
        
        return 0.3  # Low similarity for different jurisdictions
    
    def _get_jurisdiction_type(self, jurisdiction: str) -> str:
        """Determine jurisdiction type"""
        jurisdiction = jurisdiction.lower()
        
        if 'federal' in jurisdiction:
            return 'federal'
        elif 'state' in jurisdiction:
            return 'state'
        elif 'international' in jurisdiction:
            return 'international'
        elif 'supranational' in jurisdiction:
            return 'supranational'
        elif jurisdiction in ['european_union', 'european_court']:
            return 'supranational'
        elif jurisdiction in ['united_kingdom', 'australia', 'canada', 'india']:
            return 'commonwealth'
        else:
            return 'other'
    
    def _calculate_temporal_similarity(self, case1: Dict[str, Any], case2: Dict[str, Any]) -> float:
        """Calculate temporal similarity between cases"""
        date1 = case1.get('date_decided')
        date2 = case2.get('date_decided')
        
        if not date1 or not date2:
            return 0.5  # Neutral for missing dates
        
        # Calculate date difference in years
        if isinstance(date1, str):
            date1 = datetime.fromisoformat(date1)
        if isinstance(date2, str):
            date2 = datetime.fromisoformat(date2)
        
        years_diff = abs((date1 - date2).days) / 365.25
        
        # Exponential decay based on time difference
        similarity = np.exp(-years_diff / 10)  # 10-year half-life
        
        return max(similarity, 0.1)  # Minimum 0.1 similarity
    
    def _calculate_citation_similarity(self, case1: Dict[str, Any], case2: Dict[str, Any]) -> float:
        """Calculate citation similarity between cases"""
        # Extract citations (simplified)
        reasoning1 = case1.get('reasoning', '').lower()
        reasoning2 = case2.get('reasoning', '').lower()
        
        # Look for case citations
        citation_patterns = [
            r'\b\d+\s+u\.s\.\s+\d+',  # US Supreme Court
            r'\b\d+\s+f\.\d+\s+\d+',  # Federal circuit
            r'\b\d+\s+s\.ct\.\s+\d+'  # Supreme Court reporter
        ]
        
        citations1 = set()
        citations2 = set()
        
        for pattern in citation_patterns:
            citations1.update(re.findall(pattern, reasoning1))
            citations2.update(re.findall(pattern, reasoning2))
        
        if not citations1 and not citations2:
            return 0.5  # Neutral
        
        intersection = len(citations1.intersection(citations2))
        union = len(citations1.union(citations2))
        
        return intersection / union if union > 0 else 0.0
    
    def _calculate_overall_similarity(self, text_sim: float, fact_sim: float, issue_sim: float,
                                    jurisdiction_sim: float, temporal_sim: float, citation_sim: float) -> float:
        """Calculate weighted overall similarity score"""
        weights = {
            'text': 0.25,
            'fact': 0.25,
            'issue': 0.20,
            'jurisdiction': 0.15,
            'temporal': 0.10,
            'citation': 0.05
        }
        
        overall = (
            weights['text'] * text_sim +
            weights['fact'] * fact_sim +
            weights['issue'] * issue_sim +
            weights['jurisdiction'] * jurisdiction_sim +
            weights['temporal'] * temporal_sim +
            weights['citation'] * citation_sim
        )
        
        return min(overall, 1.0)
    
    async def _create_precedent_match(self, database_case: Dict[str, Any],
                                    similarity: SimilarityMetrics,
                                    current_case: Dict[str, Any]) -> Optional[PrecedentMatch]:
        """Create a precedent match object"""
        try:
            # Determine relevance level
            relevance_level = self._determine_relevance_level(similarity.overall_similarity)
            
            # Determine strength level
            strength_level = self._determine_strength_level(database_case)
            
            # Generate match explanation
            match_explanation = self._generate_match_explanation(database_case, similarity, current_case)
            
            # Identify distinguishing and supporting factors
            distinguishing_factors = self._identify_distinguishing_factors(database_case, current_case, similarity)
            supporting_factors = self._identify_supporting_factors(database_case, similarity)
            
            # Calculate applicability score
            applicability_score = self._calculate_applicability_score(similarity, relevance_level, strength_level)
            
            # Risk assessment
            risk_assessment = self._perform_risk_assessment(database_case, similarity, current_case)
            
            # Create CaseMetadata object
            case_metadata = CaseMetadata(
                case_id=database_case['case_id'],
                case_name=database_case['case_name'],
                court=database_case['court'],
                jurisdiction=database_case['jurisdiction'],
                date_decided=database_case['date_decided'],
                case_type=database_case['case_type'],
                legal_areas=database_case['legal_areas'],
                key_facts=database_case['key_facts'],
                holding=database_case['holding'],
                reasoning=database_case['reasoning'],
                citation=database_case['citation'],
                precedential_status=database_case['precedential_status'],
                judges=database_case['judges'],
                outcome=database_case['outcome'],
                url=database_case.get('url')
            )
            
            return PrecedentMatch(
                matched_case=case_metadata,
                similarity_metrics=similarity,
                relevance_level=relevance_level,
                strength_level=strength_level,
                match_explanation=match_explanation,
                distinguishing_factors=distinguishing_factors,
                supporting_factors=supporting_factors,
                applicability_score=applicability_score,
                risk_assessment=risk_assessment
            )
            
        except Exception as e:
            logger.error(f"Error creating precedent match: {e}")
            return None
    
    def _determine_relevance_level(self, similarity_score: float) -> PrecedentRelevance:
        """Determine relevance level based on similarity score"""
        if similarity_score >= 0.9:
            return PrecedentRelevance.DIRECT
        elif similarity_score >= 0.8:
            return PrecedentRelevance.CLOSE
        elif similarity_score >= 0.7:
            return PrecedentRelevance.RELATED
        elif similarity_score >= 0.6:
            return PrecedentRelevance.ANALOGOUS
        else:
            return PrecedentRelevance.DISTANT
    
    def _determine_strength_level(self, case: Dict[str, Any]) -> PrecedentStrength:
        """Determine precedential strength level"""
        precedential_status = case.get('precedential_status', '').lower()
        jurisdiction = case.get('jurisdiction', '').lower()
        court = case.get('court', '').lower()
        
        # Binding precedents
        if 'binding' in precedential_status or 'controlling' in precedential_status:
            return PrecedentStrength.BINDING
        
        # High court decisions
        if any(court_term in court for court_term in ['supreme', 'appellate', 'circuit']):
            return PrecedentStrength.BINDING
        
        # Persuasive precedents
        if 'persuasive' in precedential_status:
            return PrecedentStrength.PERSUASIVE
        
        # State court decisions
        if jurisdiction == 'state':
            return PrecedentStrength.PERSUASIVE
        
        # Questioned or overruled
        if 'question' in precedential_status or 'overruled' in precedential_status:
            return PrecedentStrength.OVERRULED
        
        # Default to persuasive
        return PrecedentStrength.PERSUASIVE
    
    def _generate_match_explanation(self, database_case: Dict[str, Any],
                                  similarity: SimilarityMetrics,
                                  current_case: Dict[str, Any]) -> str:
        """Generate human-readable explanation of match"""
        explanations = []
        
        # Text similarity explanation
        if similarity.text_similarity >= 0.8:
            explanations.append("Highly similar legal reasoning and language")
        elif similarity.text_similarity >= 0.6:
            explanations.append("Similar legal principles and analysis")
        
        # Fact pattern explanation
        if similarity.fact_pattern_similarity >= 0.7:
            explanations.append("Similar fact patterns and circumstances")
        elif similarity.fact_pattern_similarity >= 0.5:
            explanations.append("Some overlapping fact patterns")
        
        # Legal issue explanation
        if similarity.legal_issue_similarity >= 0.8:
            explanations.append("Identical legal issues")
        elif similarity.legal_issue_similarity >= 0.6:
            explanations.append("Related legal questions")
        
        # Jurisdiction explanation
        if similarity.jurisdiction_similarity == 1.0:
            explanations.append(f"Same jurisdiction ({database_case.get('jurisdiction', 'Unknown')})")
        elif similarity.jurisdiction_similarity >= 0.8:
            explanations.append(f"Compatible jurisdiction ({database_case.get('jurisdiction', 'Unknown')})")
        
        # Temporal explanation
        if similarity.temporal_similarity >= 0.8:
            explanations.append("Recent decision with current relevance")
        elif similarity.temporal_similarity >= 0.5:
            explanations.append("Established precedent with enduring relevance")
        
        return ". ".join(explanations) if explanations else "Some similarities identified"
    
    def _identify_distinguishing_factors(self, precedent_case: Dict[str, Any],
                                       current_case: Dict[str, Any],
                                       similarity: SimilarityMetrics) -> List[str]:
        """Identify factors that distinguish current case from precedent"""
        distinguishing_factors = []
        
        # Jurisdiction differences
        if similarity.jurisdiction_similarity < 1.0:
            jurisdiction1 = precedent_case.get('jurisdiction', 'Unknown')
            jurisdiction2 = current_case.get('jurisdiction', 'Unknown')
            distinguishing_factors.append(f"Different jurisdictions: {jurisdiction1} vs {jurisdiction2}")
        
        # Temporal differences
        if similarity.temporal_similarity < 0.5:
            date1 = precedent_case.get('date_decided')
            date2 = current_case.get('date_decided')
            if date1 and date2:
                years_diff = abs((date1 - date2).days) / 365.25
                distinguishing_factors.append(f"Significant temporal gap: {years_diff:.1f} years")
        
        # Legal issue differences
        if similarity.legal_issue_similarity < 0.7:
            distinguishing_factors.append("Different primary legal issues")
        
        # Fact pattern differences
        if similarity.fact_pattern_similarity < 0.7:
            distinguishing_factors.append("Different fact patterns")
        
        # Outcome differences (if relevant)
        outcome1 = precedent_case.get('outcome', '').lower()
        outcome2 = current_case.get('outcome', '').lower()
        if outcome1 and outcome2 and outcome1 != outcome2:
            distinguishing_factors.append("Different case outcomes")
        
        return distinguishing_factors
    
    def _identify_supporting_factors(self, precedent_case: Dict[str, Any],
                                   similarity: SimilarityMetrics) -> List[str]:
        """Identify factors that support using precedent"""
        supporting_factors = []
        
        # High similarity scores
        if similarity.overall_similarity >= 0.8:
            supporting_factors.append("Strong overall similarity")
        
        # Text similarity
        if similarity.text_similarity >= 0.8:
            supporting_factors.append("Nearly identical legal reasoning")
        
        # Fact pattern similarity
        if similarity.fact_pattern_similarity >= 0.8:
            supporting_factors.append("Very similar fact patterns")
        
        # Jurisdiction match
        if similarity.jurisdiction_similarity == 1.0:
            supporting_factors.append("Same jurisdiction - binding authority")
        
        # Recent date
        if similarity.temporal_similarity >= 0.7:
            supporting_factors.append("Recent decision with current application")
        
        # Binding precedential status
        if precedent_case.get('precedential_status', '').lower() in ['binding', 'controlling']:
            supporting_factors.append("Binding precedential authority")
        
        # High court
        court = precedent_case.get('court', '').lower()
        if any(term in court for term in ['supreme', 'appellate', 'circuit']):
            supporting_factors.append("Higher court decision")
        
        return supporting_factors
    
    def _calculate_applicability_score(self, similarity: SimilarityMetrics,
                                     relevance: PrecedentRelevance,
                                     strength: PrecedentStrength) -> float:
        """Calculate overall applicability score"""
        # Base score from similarity
        base_score = similarity.overall_similarity
        
        # Relevance multiplier
        relevance_multipliers = {
            PrecedentRelevance.DIRECT: 1.0,
            PrecedentRelevance.CLOSE: 0.95,
            PrecedentRelevance.RELATED: 0.85,
            PrecedentRelevance.ANALOGOUS: 0.70,
            PrecedentRelevance.DISTANT: 0.50
        }
        
        # Strength multiplier
        strength_multipliers = {
            PrecedentStrength.BINDING: 1.0,
            PrecedentStrength.PERSUASIVE: 0.8,
            PrecedentStrength.SUPPORTING: 0.7,
            PrecedentStrength.DISTINGUISHABLE: 0.3,
            PrecedentStrength.OVERRULED: 0.0,
            PrecedentStrength.QUESTIONED: 0.2
        }
        
        applicability = base_score * relevance_multipliers[relevance] * strength_multipliers[strength]
        return min(applicability, 1.0)
    
    def _perform_risk_assessment(self, precedent_case: Dict[str, Any],
                               similarity: SimilarityMetrics,
                               current_case: Dict[str, Any]) -> Dict[str, Any]:
        """Assess risks of using precedent"""
        risk_assessment = {
            'overall_risk': 'low',
            'risk_factors': [],
            'mitigation_strategies': []
        }
        
        risk_factors = []
        
        # Jurisdiction mismatch risk
        if similarity.jurisdiction_similarity < 1.0:
            risk_factors.append("Jurisdiction mismatch")
        
        # Temporal risk
        if similarity.temporal_similarity < 0.3:
            risk_factors.append("Outdated precedent")
        
        # Distinguishability risk
        if similarity.legal_issue_similarity < 0.6 or similarity.fact_pattern_similarity < 0.6:
            risk_factors.append("Potentially distinguishable facts")
        
        # Overruled precedent risk
        if precedent_case.get('precedential_status', '').lower() in ['overruled', 'question']:
            risk_factors.append("Precedential status questionable")
        
        # Lower court risk
        court = precedent_case.get('court', '').lower()
        if not any(term in court for term in ['supreme', 'appellate', 'circuit']):
            risk_factors.append("Lower court precedent")
        
        # Assess overall risk
        if len(risk_factors) >= 3:
            risk_assessment['overall_risk'] = 'high'
        elif len(risk_factors) >= 1:
            risk_assessment['overall_risk'] = 'medium'
        
        risk_assessment['risk_factors'] = risk_factors
        
        # Mitigation strategies
        mitigation_strategies = []
        if 'Jurisdiction mismatch' in risk_factors:
            mitigation_strategies.append("Analyze if jurisdiction differences are material")
        if 'Outdated precedent' in risk_factors:
            mitigation_strategies.append("Research if precedent still represents current law")
        if 'Potentially distinguishable facts' in risk_factors:
            mitigation_strategies.append("Clearly distinguish facts in argument")
        if 'Lower court precedent' in risk_factors:
            mitigation_strategies.append("Seek stronger precedential support")
        
        risk_assessment['mitigation_strategies'] = mitigation_strategies
        
        return risk_assessment
    
    async def batch_match_precedents(self, current_cases: List[Dict[str, Any]]) -> Dict[str, List[PrecedentMatch]]:
        """Match precedents for multiple current cases"""
        logger.info(f"Batch matching precedents for {len(current_cases)} cases")
        
        results = {}
        
        # Process cases in parallel
        tasks = []
        for case in current_cases:
            task = asyncio.create_task(self.match_precedents(case))
            tasks.append((case['case_id'], task))
        
        # Wait for all tasks to complete
        for case_id, task in tasks:
            try:
                results[case_id] = await task
            except Exception as e:
                logger.error(f"Error matching precedents for case {case_id}: {e}")
                results[case_id] = []
        
        logger.info(f"Batch matching completed for {len(results)} cases")
        return results
    
    async def import_legal_database(self, database_source: str) -> bool:
        """Import legal cases from external database or API"""
        logger.info(f"Importing legal database from: {database_source}")
        
        try:
            # This would integrate with legal databases like Westlaw, LexisNexis, etc.
            # Placeholder implementation
            sample_cases = [
                {
                    'case_id': 'sample_001',
                    'case_name': 'Smith v. Jones',
                    'court': 'Supreme Court',
                    'jurisdiction': 'federal',
                    'date_decided': '2020-01-15',
                    'case_type': 'civil',
                    'legal_areas': ['contract', 'tort'],
                    'key_facts': 'Contract dispute involving breach of service agreement',
                    'holding': 'Court held that breach of contract requires proof of damages',
                    'reasoning': 'The court analyzed the contract terms and determined...',
                    'citation': '123 U.S. 456 (2020)',
                    'precedential_status': 'binding',
                    'judges': ['Chief Justice Roberts', 'Justice Thomas'],
                    'outcome': 'plaintiff',
                    'url': 'https://example.com/case/123'
                },
                {
                    'case_id': 'sample_002',
                    'case_name': 'State v. Williams',
                    'court': 'Appellate Court',
                    'jurisdiction': 'state',
                    'date_decided': '2019-06-20',
                    'case_type': 'criminal',
                    'legal_areas': ['criminal', 'constitutional'],
                    'key_facts': 'Criminal case involving search and seizure',
                    'holding': 'Court found search violated Fourth Amendment',
                    'reasoning': 'The warrantless search exceeded constitutional bounds...',
                    'citation': '456 F.3d 789 (2019)',
                    'precedential_status': 'binding',
                    'judges': ['Judge Smith', 'Judge Brown'],
                    'outcome': 'defendant',
                    'url': 'https://example.com/case/456'
                }
            ]
            
            # Add cases to database
            success_count = 0
            for case in sample_cases:
                if await self.add_case_to_database(case):
                    success_count += 1
            
            logger.info(f"Successfully imported {success_count} cases")
            return success_count > 0
            
        except Exception as e:
            logger.error(f"Error importing legal database: {e}")
            return False
    
    def generate_precedent_report(self, matches: List[PrecedentMatch]) -> Dict[str, Any]:
        """Generate comprehensive precedent matching report"""
        if not matches:
            return {"error": "No precedent matches found"}
        
        # Summary statistics
        total_matches = len(matches)
        relevance_distribution = {}
        strength_distribution = {}
        average_applicability = np.mean([match.applicability_score for match in matches])
        
        for match in matches:
            # Count relevance levels
            relevance = match.relevance_level.value
            relevance_distribution[relevance] = relevance_distribution.get(relevance, 0) + 1
            
            # Count strength levels
            strength = match.strength_level.value
            strength_distribution[strength] = strength_distribution.get(strength, 0) + 1
        
        # Top matches
        top_matches = sorted(matches, key=lambda x: x.applicability_score, reverse=True)[:5]
        
        # Risk summary
        risk_summary = {'high': 0, 'medium': 0, 'low': 0}
        for match in matches:
            risk_level = match.risk_assessment.get('overall_risk', 'low')
            risk_summary[risk_level] += 1
        
        report = {
            "matching_summary": {
                "total_matches": total_matches,
                "average_applicability_score": float(average_applicability),
                "relevance_distribution": relevance_distribution,
                "strength_distribution": strength_distribution,
                "risk_distribution": risk_summary
            },
            "top_matches": [asdict(match) for match in top_matches],
            "all_matches": [asdict(match) for match in matches],
            "recommendations": self._generate_precedent_recommendations(matches),
            "generated_at": datetime.now().isoformat()
        }
        
        return report
    
    def _generate_precedent_recommendations(self, matches: List[PrecedentMatch]) -> List[str]:
        """Generate recommendations based on precedent analysis"""
        recommendations = []
        
        if not matches:
            return ["Consider researching additional jurisdictions", "Expand search criteria"]
        
        # Analyze top matches
        top_match = max(matches, key=lambda x: x.applicability_score)
        
        if top_match.relevance_level in [PrecedentRelevance.DIRECT, PrecedentRelevance.CLOSE]:
            recommendations.append(f"Strong precedent found: {top_match.matched_case.case_name}")
        
        if top_match.strength_level == PrecedentStrength.BINDING:
            recommendations.append("Binding authority available - prioritize in argument")
        
        # Check for gaps
        high_risk_count = sum(1 for match in matches if match.risk_assessment.get('overall_risk') == 'high')
        if high_risk_count > len(matches) * 0.5:
            recommendations.append("High proportion of high-risk precedents - consider additional research")
        
        low_relevance_count = sum(1 for match in matches if match.relevance_level == PrecedentRelevance.DISTANT)
        if low_relevance_count > len(matches) * 0.3:
            recommendations.append("Many low-relevance matches - refine search criteria")
        
        # Specific recommendations
        distinguishing_cases = [match for match in matches if match.distinguishing_factors]
        if distinguishing_cases:
            recommendations.append("Address distinguishing factors in legal argument")
        
        return recommendations

# Example usage and testing
async def main():
    """Main function for testing precedent matching"""
    
    # Initialize precedent matcher
    matcher = PrecedentMatcher("test_precedents.db")
    
    # Import sample database
    await matcher.import_legal_database("sample")
    
    # Define current case
    current_case = {
        'case_id': 'current_001',
        'case_name': 'Doe v. ABC Corp',
        'court': 'District Court',
        'jurisdiction': 'federal',
        'date_decided': '2024-01-01',
        'case_type': 'civil',
        'legal_areas': ['contract', 'employment'],
        'key_facts': 'Employment contract dispute involving breach of non-compete clause',
        'holding': 'Pending decision',
        'reasoning': 'Case involves interpretation of employment contract terms...',
        'citation': 'Pending',
        'precedential_status': 'pending',
        'judges': ['Judge Smith'],
        'outcome': 'pending',
        'url': None
    }
    
    # Match precedents
    matches = await matcher.match_precedents(current_case, max_results=10)
    
    # Generate report
    report = matcher.generate_precedent_report(matches)
    
    print("Precedent Matching Report:")
    print(json.dumps(report, indent=2, default=str))
    
    return matches, report

if __name__ == "__main__":
    asyncio.run(main())