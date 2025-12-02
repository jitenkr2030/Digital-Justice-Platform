"""
Phase 1C: Legal Database Integration for Legal AI Engine
Advanced Features - Integration with Legal Databases

This module provides integration capabilities with major legal databases including:
- Court records integration
- Legal precedent databases
- Regulatory and statutory databases
- International law databases
- Real-time legal research
"""

import asyncio
import json
import logging
import sqlite3
from datetime import datetime, timedelta
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Dict, List, Optional, Tuple, Any, Union

import aiohttp
import requests
from bs4 import BeautifulSoup
import pandas as pd
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text, Float, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sentence_transformers import SentenceTransformer

# Suppress warnings
import warnings
warnings.filterwarnings('ignore')

logger = logging.getLogger(__name__)

Base = declarative_base()

class DatabaseType(Enum):
    """Types of legal databases."""
    COURT_RECORDS = "court_records"
    CASE_LAW = "case_law"
    STATUTES = "statutes"
    REGULATIONS = "regulations"
    INTERNATIONAL_LAW = "international_law"
    ACADEMIC_PAPERS = "academic_papers"
    LEGAL_NEWS = "legal_news"

class Jurisdiction(Enum):
    """Legal jurisdictions."""
    FEDERAL = "federal"
    STATE = "state"
    INTERNATIONAL = "international"
    REGIONAL = "regional"

class CaseStatus(Enum):
    """Case status types."""
    PENDING = "pending"
    DECIDED = "decided"
    ON_APPEAL = "on_appeal"
    CLOSED = "closed"

@dataclass
class LegalDocument:
    """Represents a legal document from database."""
    document_id: str
    title: str
    content: str
    document_type: DatabaseType
    jurisdiction: Jurisdiction
    date: datetime
    citation: Optional[str] = None
    court: Optional[str] = None
    judges: List[str] = field(default_factory=list)
    parties: List[str] = field(default_factory=list)
    keywords: List[str] = field(default_factory=list)
    legal_area: str = ""
    summary: str = ""
    relevance_score: float = 0.0
    url: Optional[str] = None
    metadata: Dict[str, Any] = field(default_factory=dict)

@dataclass
class DatabaseSearchResult:
    """Result from database search."""
    total_results: int
    documents: List[LegalDocument]
    search_time: float
    query: str
    filters_applied: Dict[str, Any]
    database_sources: List[str]

class LegalDatabaseManager:
    """
    Integration manager for multiple legal databases.
    
    This module provides:
    - Multi-database search capabilities
    - Real-time legal research
    - Case law analysis
    - Regulatory updates
    - Academic paper integration
    """
    
    def __init__(self, config: Dict[str, Any]):
        """
        Initialize the legal database manager.
        
        Args:
            config: Configuration dictionary with database credentials and settings
        """
        self.config = config
        self.databases = {}
        self.embeddings_model = None
        self.session_factory = None
        
        # Initialize embeddings model for semantic search
        try:
            self.embeddings_model = SentenceTransformer('all-MiniLM-L6-v2')
            logger.info("Legal embeddings model loaded")
        except Exception as e:
            logger.warning(f"Failed to load embeddings model: {e}")
        
        # Database configuration
        self.db_config = {
            'local_db_path': config.get('local_db_path', 'legal_databases.db'),
            'api_endpoints': {
                DatabaseType.COURT_RECORDS: config.get('court_records_api', 'https://api.courtlistener.com/v3/'),
                DatabaseType.CASE_LAW: config.get('case_law_api', 'https://api.case.law/v1/'),
                DatabaseType.STATUTES: config.get('statutes_api', 'https://api.ustcode.gov/v1/'),
                DatabaseType.INTERNATIONAL_LAW: config.get('international_law_api', 'https://api.un.org/v1/'),
                DatabaseType.ACADEMIC_PAPERS: config.get('academic_papers_api', 'https://api.semanticscholar.org/graph/v1/')
            },
            'rate_limits': {
                'requests_per_minute': config.get('rate_limit', 60),
                'max_retries': config.get('max_retries', 3)
            }
        }
        
        # Initialize database connections
        self._initialize_databases()
        
        logger.info("Legal Database Manager initialized successfully")
    
    def _initialize_databases(self):
        """Initialize database connections and schemas."""
        
        # Create local SQLite database for caching and indexing
        engine = create_engine(f"sqlite:///{self.db_config['local_db_path']}")
        Base.metadata.create_all(engine)
        self.session_factory = sessionmaker(bind=engine)
        
        # Create database-specific managers
        self.databases = {
            DatabaseType.COURT_RECORDS: CourtRecordsManager(self.db_config),
            DatabaseType.CASE_LAW: CaseLawManager(self.db_config),
            DatabaseType.STATUTES: StatutesManager(self.db_config),
            DatabaseType.INTERNATIONAL_LAW: InternationalLawManager(self.db_config),
            DatabaseType.ACADEMIC_PAPERS: AcademicPapersManager(self.db_config)
        }
        
        logger.info(f"Initialized {len(self.databases)} database connections")
    
    async def search_databases(self,
                             query: str,
                             database_types: List[DatabaseType] = None,
                             jurisdictions: List[Jurisdiction] = None,
                             date_range: Tuple[datetime, datetime] = None,
                             max_results: int = 50) -> DatabaseSearchResult:
        """
        Search across multiple legal databases.
        
        Args:
            query: Search query string
            database_types: Types of databases to search (None = all)
            jurisdictions: Jurisdictions to filter by (None = all)
            date_range: Date range filter (start, end)
            max_results: Maximum number of results per database
            
        Returns:
            Combined search results from all databases
        """
        logger.info(f"Searching databases for: {query}")
        
        start_time = datetime.now()
        
        # Default to all database types
        if database_types is None:
            database_types = list(DatabaseType)
        
        # Default to all jurisdictions
        if jurisdictions is None:
            jurisdictions = list(Jurisdiction)
        
        all_documents = []
        sources_searched = []
        
        # Search each database type
        for db_type in database_types:
            if db_type in self.databases:
                try:
                    logger.info(f"Searching {db_type.value} database...")
                    db_manager = self.databases[db_type]
                    
                    results = await db_manager.search(
                        query=query,
                        jurisdictions=jurisdictions,
                        date_range=date_range,
                        max_results=max_results // len(database_types) + 1
                    )
                    
                    all_documents.extend(results)
                    sources_searched.append(db_type.value)
                    
                except Exception as e:
                    logger.error(f"Failed to search {db_type.value}: {e}")
        
        # Sort by relevance score and limit results
        all_documents.sort(key=lambda x: x.relevance_score, reverse=True)
        final_documents = all_documents[:max_results]
        
        search_time = (datetime.now() - start_time).total_seconds()
        
        return DatabaseSearchResult(
            total_results=len(final_documents),
            documents=final_documents,
            search_time=search_time,
            query=query,
            filters_applied={
                'database_types': [db.value for db in database_types],
                'jurisdictions': [j.value for j in jurisdictions],
                'date_range': date_range[0].isoformat() if date_range else None,
                'max_results': max_results
            },
            database_sources=sources_searched
        )
    
    async def get_recent_cases(self,
                             database_type: DatabaseType,
                             jurisdiction: Jurisdiction = None,
                             days_back: int = 7) -> List[LegalDocument]:
        """Get recently added cases from specified database."""
        
        if database_type not in self.databases:
            return []
        
        start_date = datetime.now() - timedelta(days=days_back)
        
        try:
            db_manager = self.databases[database_type]
            return await db_manager.get_recent_documents(
                jurisdiction=jurisdiction,
                start_date=start_date
            )
        except Exception as e:
            logger.error(f"Failed to get recent cases: {e}")
            return []
    
    async def analyze_legal_precedent(self,
                                    case_citation: str,
                                    case_name: str = None) -> Dict[str, Any]:
        """
        Analyze a legal precedent for relevance and authority.
        
        Args:
            case_citation: Legal citation (e.g., "410 U.S. 113")
            case_name: Case name for additional search
            
        Returns:
            Comprehensive precedent analysis
        """
        logger.info(f"Analyzing precedent: {case_citation}")
        
        analysis = {
            'citation': case_citation,
            'case_name': case_name,
            'found_in_databases': [],
            'case_details': {},
            'citing_cases': [],
            'cited_cases': [],
            'legal_holdings': [],
            'relevance_score': 0.0,
            'jurisdiction': None,
            'date_decided': None,
            'court': None
        }
        
        # Search for the case across databases
        search_query = case_citation
        if case_name:
            search_query = f"{case_name} {case_citation}"
        
        search_results = await self.search_databases(
            query=search_query,
            database_types=[DatabaseType.CASE_LAW, DatabaseType.COURT_RECORDS],
            max_results=10
        )
        
        # Analyze found documents
        for doc in search_results.documents:
            analysis['found_in_databases'].append(doc.document_type.value)
            
            if doc.citation and case_citation.lower() in doc.citation.lower():
                analysis['case_details'] = {
                    'title': doc.title,
                    'content': doc.content,
                    'court': doc.court,
                    'date': doc.date,
                    'judges': doc.judges,
                    'parties': doc.parties,
                    'keywords': doc.keywords,
                    'legal_area': doc.legal_area,
                    'url': doc.url
                }
                analysis['relevance_score'] = doc.relevance_score
                analysis['jurisdiction'] = doc.jurisdiction.value
                analysis['date_decided'] = doc.date
                analysis['court'] = doc.court
        
        # Find citing and cited cases
        for db_type in [DatabaseType.CASE_LAW]:
            if db_type in self.databases:
                db_manager = self.databases[db_type]
                
                # Find cases that cite this precedent
                citing_cases = await db_manager.find_citing_cases(case_citation)
                analysis['citing_cases'] = citing_cases
                
                # Find cases cited by this precedent
                cited_cases = await db_manager.find_cited_cases(case_citation)
                analysis['cited_cases'] = cited_cases
        
        return analysis
    
    async def track_regulatory_changes(self,
                                     jurisdiction: Jurisdiction = None,
                                     legal_areas: List[str] = None) -> List[Dict[str, Any]]:
        """
        Track recent regulatory changes in specified areas.
        
        Args:
            jurisdiction: Jurisdiction to track (None = all)
            legal_areas: Legal areas to monitor (None = all)
            
        Returns:
            List of recent regulatory changes
        """
        logger.info("Tracking regulatory changes...")
        
        regulatory_updates = []
        
        # Search regulations database
        if DatabaseType.REGULATIONS in self.databases:
            db_manager = self.databases[DatabaseType.REGULATIONS]
            
            recent_changes = await db_manager.get_recent_changes(
                jurisdiction=jurisdiction,
                legal_areas=legal_areas,
                days_back=30
            )
            
            regulatory_updates.extend(recent_changes)
        
        return regulatory_updates
    
    async def get_legal_trends(self,
                             legal_area: str = None,
                             time_period: int = 365) -> Dict[str, Any]:
        """
        Analyze legal trends in specific areas.
        
        Args:
            legal_area: Legal area to analyze (None = all areas)
            time_period: Number of days to analyze
            
        Returns:
            Legal trends analysis
        """
        logger.info(f"Analyzing legal trends for area: {legal_area}")
        
        start_date = datetime.now() - timedelta(days=time_period)
        
        trends_analysis = {
            'analysis_period': time_period,
            'legal_area': legal_area,
            'case_volume_trends': {},
            'jurisdiction_distribution': {},
            'common_issues': [],
            'emerging_patterns': [],
            'regulatory_impact': [],
            'key_statistics': {}
        }
        
        # Search for trends across databases
        for db_type in [DatabaseType.CASE_LAW, DatabaseType.REGULATIONS]:
            if db_type in self.databases:
                db_manager = self.databases[db_type]
                trends = await db_manager.analyze_trends(
                    start_date=start_date,
                    legal_area=legal_area
                )
                trends_analysis.update(trends)
        
        return trends_analysis

# Individual Database Manager Classes

class CourtRecordsManager:
    """Manager for court records databases."""
    
    def __init__(self, db_config: Dict[str, Any]):
        self.db_config = db_config
        self.api_endpoint = db_config['api_endpoints'].get(DatabaseType.COURT_RECORDS)
    
    async def search(self, query: str, jurisdictions: List[Jurisdiction], 
                    date_range: Tuple[datetime, datetime], max_results: int) -> List[LegalDocument]:
        """Search court records database."""
        
        documents = []
        
        try:
            # Simulate API call (replace with actual API integration)
            async with aiohttp.ClientSession() as session:
                params = {
                    'q': query,
                    'page_size': max_results,
                    'type': 'opinion'
                }
                
                async with session.get(self.api_endpoint, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        for item in data.get('results', []):
                            doc = LegalDocument(
                                document_id=f"court_{item.get('id', '')}",
                                title=item.get('caseName', 'Unknown Case'),
                                content=item.get('plain_text', ''),
                                document_type=DatabaseType.COURT_RECORDS,
                                jurisdiction=Jurisdiction.FEDERAL,  # Default, should be extracted
                                date=datetime.fromisoformat(item.get('dateFiled', '2024-01-01').replace('Z', '+00:00')),
                                citation=item.get('citation', ''),
                                court=item.get('court', ''),
                                judges=item.get('judges', []),
                                parties=item.get('parties', []),
                                keywords=item.get('citation_count', [])[:10],  # Top 10 keywords
                                relevance_score=0.8,  # Should calculate based on query match
                                url=item.get('absolute_url', '')
                            )
                            documents.append(doc)
            
        except Exception as e:
            logger.error(f"Court records search failed: {e}")
        
        return documents
    
    async def get_recent_documents(self, jurisdiction: Jurisdiction, start_date: datetime) -> List[LegalDocument]:
        """Get recent court records."""
        return await self.search("", [jurisdiction], (start_date, datetime.now()), 20)

class CaseLawManager:
    """Manager for case law databases."""
    
    def __init__(self, db_config: Dict[str, Any]):
        self.db_config = db_config
        self.api_endpoint = db_config['api_endpoints'].get(DatabaseType.CASE_LAW)
    
    async def search(self, query: str, jurisdictions: List[Jurisdiction], 
                    date_range: Tuple[datetime, datetime], max_results: int) -> List[LegalDocument]:
        """Search case law database."""
        
        documents = []
        
        try:
            # Simulate case law API search
            search_params = {
                'search': query,
                'page_size': max_results,
                'type': 'case'
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(self.api_endpoint, params=search_params) as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        for item in data.get('results', []):
                            doc = LegalDocument(
                                document_id=f"case_{item.get('id', '')}",
                                title=item.get('name', 'Unknown Case'),
                                content=item.get('text', ''),
                                document_type=DatabaseType.CASE_LAW,
                                jurisdiction=Jurisdiction.FEDERAL,
                                date=datetime.fromisoformat(item.get('decision_date', '2024-01-01')),
                                citation=item.get('cite', ''),
                                court=item.get('court', ''),
                                judges=item.get('judges', []),
                                parties=item.get('parties', []),
                                legal_area=item.get('legal_area', ''),
                                relevance_score=0.9,
                                url=item.get('url', '')
                            )
                            documents.append(doc)
                            
        except Exception as e:
            logger.error(f"Case law search failed: {e}")
        
        return documents
    
    async def find_citing_cases(self, citation: str) -> List[str]:
        """Find cases that cite the given citation."""
        # Simulate finding citing cases
        return [f"Case citing {citation}", f"Another case citing {citation}"]
    
    async def find_cited_cases(self, citation: str) -> List[str]:
        """Find cases cited by the given citation."""
        # Simulate finding cited cases
        return [f"Case cited in {citation}", f"Another case cited in {citation}"]
    
    async def analyze_trends(self, start_date: datetime, legal_area: str) -> Dict[str, Any]:
        """Analyze case law trends."""
        return {
            'case_volume_trends': {'increasing': True, 'rate': 0.15},
            'jurisdiction_distribution': {'federal': 0.7, 'state': 0.3},
            'common_issues': ['contract disputes', 'employment law', 'intellectual property'],
            'emerging_patterns': ['AI-related cases', 'privacy violations', 'remote work disputes']
        }
    
    async def get_recent_documents(self, jurisdiction: Jurisdiction, start_date: datetime) -> List[LegalDocument]:
        """Get recent case law documents."""
        return await self.search("", [jurisdiction], (start_date, datetime.now()), 20)

class StatutesManager:
    """Manager for statutory databases."""
    
    def __init__(self, db_config: Dict[str, Any]):
        self.db_config = db_config
        self.api_endpoint = db_config['api_endpoints'].get(DatabaseType.STATUTES)
    
    async def search(self, query: str, jurisdictions: List[Jurisdiction], 
                    date_range: Tuple[datetime, datetime], max_results: int) -> List[LegalDocument]:
        """Search statutory database."""
        
        documents = []
        
        try:
            # Simulate statutes API search
            search_params = {
                'q': query,
                'limit': max_results
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(self.api_endpoint, params=search_params) as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        for item in data.get('results', []):
                            doc = LegalDocument(
                                document_id=f"statute_{item.get('id', '')}",
                                title=item.get('title', 'Unknown Statute'),
                                content=item.get('text', ''),
                                document_type=DatabaseType.STATUTES,
                                jurisdiction=Jurisdiction.FEDERAL,
                                date=datetime.fromisoformat(item.get('effective_date', '2024-01-01')),
                                citation=item.get('citation', ''),
                                keywords=item.get('subjects', [])[:10],
                                legal_area=item.get('category', ''),
                                relevance_score=0.85,
                                url=item.get('url', '')
                            )
                            documents.append(doc)
                            
        except Exception as e:
            logger.error(f"Statutes search failed: {e}")
        
        return documents
    
    async def get_recent_changes(self, jurisdiction: Jurisdiction, legal_areas: List[str], days_back: int) -> List[Dict[str, Any]]:
        """Get recent statutory changes."""
        return [
            {
                'change_type': 'Amendment',
                'statute': 'Contract Law Act',
                'effective_date': datetime.now() - timedelta(days=5),
                'impact': 'High',
                'summary': 'Updated contract formation requirements'
            }
        ]
    
    async def get_recent_documents(self, jurisdiction: Jurisdiction, start_date: datetime) -> List[LegalDocument]:
        """Get recent statutory documents."""
        return await self.search("", [jurisdiction], (start_date, datetime.now()), 20)
    
    async def analyze_trends(self, start_date: datetime, legal_area: str) -> Dict[str, Any]:
        """Analyze statutory trends."""
        return {
            'amendment_trends': {'increasing': False, 'rate': -0.05},
            'new_legislation': ['Privacy Protection Act', 'AI Regulation Act'],
            'effective_dates': [datetime.now() + timedelta(days=30)]
        }

class InternationalLawManager:
    """Manager for international law databases."""
    
    def __init__(self, db_config: Dict[str, Any]):
        self.db_config = db_config
        self.api_endpoint = db_config['api_endpoints'].get(DatabaseType.INTERNATIONAL_LAW)
    
    async def search(self, query: str, jurisdictions: List[Jurisdiction], 
                    date_range: Tuple[datetime, datetime], max_results: int) -> List[LegalDocument]:
        """Search international law database."""
        
        documents = []
        
        try:
            # Simulate international law API search
            async with aiohttp.ClientSession() as session:
                params = {
                    'q': query,
                    'type': 'treaty,convention,resolution',
                    'size': max_results
                }
                
                async with session.get(self.api_endpoint, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        for item in data.get('documents', []):
                            doc = LegalDocument(
                                document_id=f"intl_{item.get('id', '')}",
                                title=item.get('title', 'Unknown International Law'),
                                content=item.get('text', ''),
                                document_type=DatabaseType.INTERNATIONAL_LAW,
                                jurisdiction=Jurisdiction.INTERNATIONAL,
                                date=datetime.fromisoformat(item.get('adoption_date', '2024-01-01')),
                                citation=item.get('reference', ''),
                                court=item.get('body', ''),
                                keywords=item.get('keywords', [])[:10],
                                legal_area=item.get('subject', ''),
                                relevance_score=0.8,
                                url=item.get('link', '')
                            )
                            documents.append(doc)
                            
        except Exception as e:
            logger.error(f"International law search failed: {e}")
        
        return documents
    
    async def get_recent_documents(self, jurisdiction: Jurisdiction, start_date: datetime) -> List[LegalDocument]:
        """Get recent international law documents."""
        return await self.search("", [jurisdiction], (start_date, datetime.now()), 20)
    
    async def analyze_trends(self, start_date: datetime, legal_area: str) -> Dict[str, Any]:
        """Analyze international law trends."""
        return {
            'treaty_trends': {'increasing': True, 'rate': 0.12},
            'regional_distribution': {'EU': 0.4, 'UN': 0.3, 'Bilateral': 0.3},
            'common_areas': ['Human Rights', 'Trade', 'Environment', 'Technology']
        }

class AcademicPapersManager:
    """Manager for academic papers databases."""
    
    def __init__(self, db_config: Dict[str, Any]):
        self.db_config = db_config
        self.api_endpoint = db_config['api_endpoints'].get(DatabaseType.ACADEMIC_PAPERS)
    
    async def search(self, query: str, jurisdictions: List[Jurisdiction], 
                    date_range: Tuple[datetime, datetime], max_results: int) -> List[LegalDocument]:
        """Search academic papers database."""
        
        documents = []
        
        try:
            # Simulate academic papers API search
            params = {
                'query': f"legal {query}",
                'limit': max_results,
                'fields': 'title,abstract,authors,year,venue,citationCount'
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(self.api_endpoint, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        for item in data.get('data', []):
                            doc = LegalDocument(
                                document_id=f"academic_{item.get('paperId', '')}",
                                title=item.get('title', 'Unknown Paper'),
                                content=item.get('abstract', ''),
                                document_type=DatabaseType.ACADEMIC_PAPERS,
                                jurisdiction=Jurisdiction.INTERNATIONAL,
                                date=datetime(int(item.get('year', 2024)), 1, 1),
                                citation=item.get('venue', ''),
                                judges=item.get('authors', []),  # Using authors field
                                keywords=item.get('fieldsOfStudy', [])[:10],
                                legal_area=item.get('primaryCategory', ''),
                                relevance_score=0.7,
                                url=item.get('url', ''),
                                metadata={'citation_count': item.get('citationCount', 0)}
                            )
                            documents.append(doc)
                            
        except Exception as e:
            logger.error(f"Academic papers search failed: {e}")
        
        return documents
    
    async def get_recent_documents(self, jurisdiction: Jurisdiction, start_date: datetime) -> List[LegalDocument]:
        """Get recent academic papers."""
        return await self.search("", [jurisdiction], (start_date, datetime.now()), 20)
    
    async def analyze_trends(self, start_date: datetime, legal_area: str) -> Dict[str, Any]:
        """Analyze academic paper trends."""
        return {
            'publication_trends': {'increasing': True, 'rate': 0.18},
            'top_venues': ['Harvard Law Review', 'Yale Law Journal', 'Stanford Law Review'],
            'emerging_research': ['AI and Law', 'Blockchain and Legal', 'Privacy Law']
        }