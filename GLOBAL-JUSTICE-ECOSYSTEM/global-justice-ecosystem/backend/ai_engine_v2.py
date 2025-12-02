"""
Custom AI Engine v2.0 for Global Justice Ecosystem
Phase 1A: Foundation - Legal Dataset Collection, Model Selection & Fine-tuning
Phase 1B: Legal Specialization - Evidence Analysis, Precedent Matching, Document Summarization, Multilingual Processing

This module implements a custom AI engine specifically designed for global justice systems,
replacing external API dependencies with specialized legal AI capabilities.
"""

import asyncio
import json
import logging
import os
import pickle
import re
import time
import warnings
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Optional, Tuple, Union, Any
import hashlib

# Core ML/AI Libraries
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
from sklearn.decomposition import LatentDirichletAllocation

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.stem import WordNetLemmatizer, PorterStemmer
from nltk.tag import pos_tag
from textblob import TextBlob
import transformers
from transformers import (
    AutoTokenizer, AutoModel, AutoModelForCausalLM,
    TrainingArguments, Trainer, DataCollatorForLanguageModeling,
    BitsAndBytesConfig, pipeline, TextClassificationPipeline,
    pipeline as hf_pipeline
)
from transformers.trainer_callback import TrainerCallback
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
import torch.nn.functional as F

# Legal & Research Libraries
import requests
from bs4 import BeautifulSoup
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import openalex
import weasyprint
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet

# Database & Storage
import psycopg2
import redis
from pymongo import MongoClient
from sqlalchemy import create_engine
import boto3
from azure.storage.blob import BlobServiceClient
from google.cloud import storage as gcs

# Performance & Monitoring
import psutil
import GPUtil
from prometheus_client import Counter, Histogram, Gauge
import mlflow
import wandb
import tensorboard

# Import Phase 1B: Legal Specialization modules
# Add these to your system path or copy the files to this directory
try:
    from evidence_analyzer import EvidenceAnalyzer, EvidenceType, SummaryLevel
    from precedent_matcher import PrecedentMatcher, PrecedentStrength
    from legal_summarizer import LegalSummarizer, DocumentType, SummaryFormat
    from multilingual_processor import MultilingualLegalProcessor, LegalLanguage
    PHASE_1B_AVAILABLE = True
    logger.info("✅ Phase 1B: Legal Specialization modules loaded successfully")
except ImportError as e:
    logger.warning(f"⚠️ Phase 1B modules not available: {e}")
    PHASE_1B_AVAILABLE = False

# Import Phase 1C: Advanced Features modules
# Add these to your system path or copy the files to this directory
try:
    from judgment_generator import JudgmentGenerator, JudgmentType, ConclusionType
    from risk_assessor import RiskAssessmentEngine, RiskLevel, OutcomeType
    import sys
    import os
    
    # Add parent directory to path to import legal_database_integration and real_time_legal_research
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    parent_dir = os.path.dirname(backend_dir)
    if parent_dir not in sys.path:
        sys.path.append(parent_dir)
    
    from legal_database_integration import LegalDatabaseManager, DatabaseType, Jurisdiction
    from real_time_legal_research import RealTimeLegalResearcher, ResearchType, ResearchPriority
    PHASE_1C_AVAILABLE = True
    logger.info("✅ Phase 1C: Advanced Features modules loaded successfully")
except ImportError as e:
    logger.warning(f"⚠️ Phase 1C modules not available: {e}")
    PHASE_1C_AVAILABLE = False

# Suppress warnings for cleaner output
warnings.filterwarnings('ignore')
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Prometheus Metrics
legal_requests = Counter('legal_ai_requests_total', 'Total legal AI requests', ['operation'])
legal_latency = Histogram('legal_ai_latency_seconds', 'Legal AI operation latency', ['operation'])
model_accuracy = Gauge('legal_ai_model_accuracy', 'Current model accuracy score', ['model_type'])

@dataclass
class LegalDocument:
    """Represents a legal document with metadata."""
    id: str
    title: str
    content: str
    document_type: str  # case, statute, regulation, precedent, etc.
    jurisdiction: str  # US, EU, UK, etc.
    date: datetime
    citation: Optional[str] = None
    court: Optional[str] = None
    parties: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    embedding: Optional[np.ndarray] = None

@dataclass
class ModelConfig:
    """Configuration for custom legal AI model."""
    model_name: str
    base_model_path: str
    max_length: int
    learning_rate: float
    batch_size: int
    num_epochs: int
    gradient_accumulation_steps: int
    warmup_steps: int
    save_steps: int
    eval_steps: int
    logging_steps: int

class LegalDatasetCollector:
    """
    Collects legal datasets from multiple sources for training the custom AI engine.
    Includes public datasets, court records, and legal databases.
    """
    
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.data_dir = Path(config.get('data_dir', 'legal_data'))
        self.data_dir.mkdir(exist_ok=True)
        
        # Create subdirectories
        (self.data_dir / 'raw').mkdir(exist_ok=True)
        (self.data_dir / 'processed').mkdir(exist_ok=True)
        (self.data_dir / 'embeddings').mkdir(exist_ok=True)
        (self.data_dir / 'models').mkdir(exist_ok=True)
        
        # Download required NLTK data
        self._download_nltk_data()
        
        # Initialize collection sources
        self.collection_sources = {
            'court_records': self._collect_court_records,
            'statutes': self._collect_statutes,
            'regulations': self._collect_regulations,
            'case_law': self._collect_case_law,
            'legal_precedents': self._collect_precedents,
            'international_law': self._collect_international_law,
            'academic_papers': self._collect_academic_papers,
            'legal_encyclopedias': self._collect_encyclopedias
        }
        
        logger.info("LegalDatasetCollector initialized with %d collection sources", 
                   len(self.collection_sources))
    
    def _download_nltk_data(self):
        """Download required NLTK data for text processing."""
        try:
            nltk.download('punkt', quiet=True)
            nltk.download('stopwords', quiet=True)
            nltk.download('wordnet', quiet=True)
            nltk.download('averaged_perceptron_tagger', quiet=True)
            nltk.download('punkt_tab', quiet=True)
            logger.info("NLTK data downloaded successfully")
        except Exception as e:
            logger.warning(f"Failed to download some NLTK data: {e}")
    
    def _collect_court_records(self) -> List[LegalDocument]:
        """Collect court records from public sources."""
        documents = []
        
        # US Federal Courts
        court_sources = [
            {
                'url': 'https://www.uscourts.gov/courts-appeals',
                'name': 'US Court of Appeals',
                'selector': '.case-study'
            },
            {
                'url': 'https://www.supremecourt.gov/opinions/opinions.aspx',
                'name': 'Supreme Court',
                'selector': '.opinion'
            }
        ]
        
        for source in court_sources:
            try:
                logger.info(f"Collecting court records from {source['name']}")
                
                # Configure Selenium for headless browsing
                chrome_options = Options()
                chrome_options.add_argument("--headless")
                chrome_options.add_argument("--no-sandbox")
                chrome_options.add_argument("--disable-dev-shm-usage")
                chrome_options.add_argument("--disable-gpu")
                chrome_options.add_argument("--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
                
                driver = webdriver.Chrome(options=chrome_options)
                driver.get(source['url'])
                
                # Wait for content to load
                WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.CSS_SELECTOR, source['selector']))
                )
                
                # Extract case documents
                case_elements = driver.find_elements(By.CSS_SELECTOR, source['selector'])
                
                for i, case_element in enumerate(case_elements[:100]):  # Limit to 100 per source
                    try:
                        title = case_element.find_element(By.CSS_SELECTOR, 'h2, h3').text
                        content = case_element.text
                        
                        if title and content:
                            doc = LegalDocument(
                                id=f"{source['name'].lower().replace(' ', '_')}_{i}",
                                title=title,
                                content=content,
                                document_type="court_record",
                                jurisdiction="US",
                                date=datetime.now(),
                                court=source['name']
                            )
                            documents.append(doc)
                    except Exception as e:
                        logger.warning(f"Failed to process case element: {e}")
                        continue
                
                driver.quit()
                logger.info(f"Collected {len(documents)} documents from {source['name']}")
                
            except Exception as e:
                logger.error(f"Failed to collect from {source['name']}: {e}")
        
        return documents
    
    def _collect_statutes(self) -> List[LegalDocument]:
        """Collect statutes and legislation."""
        documents = []
        
        # US Code and state statutes
        statute_sources = [
            {
                'url': 'https://uscode.house.gov/',
                'name': 'US Code',
                'type': 'federal_statute'
            },
            {
                'url': 'https://www.congress.gov/',
                'name': 'Congressional Bills',
                'type': 'bill'
            }
        ]
        
        for source in statute_sources:
            try:
                logger.info(f"Collecting statutes from {source['name']}")
                
                response = requests.get(source['url'], timeout=30)
                if response.status_code == 200:
                    soup = BeautifulSoup(response.content, 'html.parser')
                    
                    # Extract statute content
                    for i, section in enumerate(soup.find_all(['section', 'div', 'p'])[:50]):
                        text = section.get_text().strip()
                        if len(text) > 500:  # Only include substantial content
                            doc = LegalDocument(
                                id=f"{source['type']}_{i}",
                                title=section.find(['h1', 'h2', 'h3']).text if section.find(['h1', 'h2', 'h3']) else f"Statute {i}",
                                content=text,
                                document_type=source['type'],
                                jurisdiction="US",
                                date=datetime.now()
                            )
                            documents.append(doc)
                
                logger.info(f"Collected {len(documents)} statutes from {source['name']}")
                
            except Exception as e:
                logger.error(f"Failed to collect statutes from {source['name']}: {e}")
        
        return documents
    
    def _collect_regulations(self) -> List[LegalDocument]:
        """Collect government regulations."""
        documents = []
        
        # Federal Register and CFR
        regulation_sources = [
            {
                'url': 'https://www.federalregister.gov/',
                'name': 'Federal Register',
                'type': 'regulation'
            },
            {
                'url': 'https://www.ecfr.gov/',
                'name': 'Code of Federal Regulations',
                'type': 'regulation'
            }
        ]
        
        for source in regulation_sources:
            try:
                logger.info(f"Collecting regulations from {source['name']}")
                
                response = requests.get(source['url'], timeout=30)
                if response.status_code == 200:
                    soup = BeautifulSoup(response.content, 'html.parser')
                    
                    # Extract regulation content
                    for i, reg_element in enumerate(soup.find_all(['div', 'section', 'p'])[:50]):
                        text = reg_element.get_text().strip()
                        if len(text) > 500:
                            doc = LegalDocument(
                                id=f"{source['type']}_{i}",
                                title=reg_element.find(['h1', 'h2', 'h3']).text if reg_element.find(['h1', 'h2', 'h3']) else f"Regulation {i}",
                                content=text,
                                document_type=source['type'],
                                jurisdiction="US",
                                date=datetime.now()
                            )
                            documents.append(doc)
                
                logger.info(f"Collected {len(documents)} regulations from {source['name']}")
                
            except Exception as e:
                logger.error(f"Failed to collect regulations from {source['name']}: {e}")
        
        return documents
    
    def _collect_case_law(self) -> List[LegalDocument]:
        """Collect case law from legal databases."""
        documents = []
        
        # OpenAlex for academic legal papers
        try:
            openalex_api = openalex.Api()
            
            # Search for legal papers
            search_query = "legal AND (court OR judge OR case OR law)"
            
            for i in range(10):  # Limit API calls
                try:
                    results = openalex_api.get_works(
                        filter="concepts.id:C27789",  # Legal concepts
                        search=search_query,
                        per_page=10,
                        page=i+1
                    )
                    
                    for work in results.results:
                        doc = LegalDocument(
                            id=work.id,
                            title=work.title,
                            content=work.abstract if work.abstract else "",
                            document_type="case_law",
                            jurisdiction="International",
                            date=datetime.fromisoformat(work.published_date),
                            citation=work.cited_by_count
                        )
                        documents.append(doc)
                        
                except Exception as e:
                    logger.warning(f"OpenAlex API request failed: {e}")
                    break
                    
        except Exception as e:
            logger.error(f"Failed to access OpenAlex API: {e}")
        
        # FindLaw case collection simulation
        sample_cases = [
            {
                "title": "Marbury v. Madison (1803)",
                "content": "This case established the principle of judicial review, giving the Supreme Court the power to declare laws unconstitutional.",
                "citation": "5 U.S. (1 Cranch) 137 (1803)"
            },
            {
                "title": "Brown v. Board of Education (1954)",
                "content": "The Supreme Court ruled that segregation in public schools was unconstitutional, leading to desegregation.",
                "citation": "347 U.S. 483 (1954)"
            },
            {
                "title": "Miranda v. Arizona (1966)",
                "content": "Established the requirement that police inform suspects of their rights before questioning.",
                "citation": "384 U.S. 436 (1966)"
            }
        ]
        
        for case in sample_cases:
            doc = LegalDocument(
                id=f"landmark_case_{len(documents)}",
                title=case["title"],
                content=case["content"],
                document_type="landmark_case",
                jurisdiction="US",
                date=datetime.now(),
                citation=case["citation"]
            )
            documents.append(doc)
        
        return documents
    
    def _collect_precedents(self) -> List[LegalDocument]:
        """Collect legal precedents and judgments."""
        documents = []
        
        # Sample precedent collection
        precedent_sources = [
            {
                "title": "Constitutional Interpretation Precedent",
                "content": "Courts use various methods to interpret the Constitution, including originalism, textualism, and living constitution theory.",
                "tags": ["constitutional", "interpretation", "precedent"]
            },
            {
                "title": "Due Process Precedent",
                "content": "The Fifth and Fourteenth Amendments guarantee due process of law, requiring fair legal procedures.",
                "tags": ["due process", "constitutional", "procedural"]
            },
            {
                "title": "Equal Protection Precedent",
                "content": "The Fourteenth Amendment's Equal Protection Clause requires states to treat similarly situated individuals alike.",
                "tags": ["equal protection", "constitutional", "discrimination"]
            }
        ]
        
        for precedent in precedent_sources:
            doc = LegalDocument(
                id=f"precedent_{len(documents)}",
                title=precedent["title"],
                content=precedent["content"],
                document_type="precedent",
                jurisdiction="US",
                date=datetime.now(),
                tags=precedent.get("tags", [])
            )
            documents.append(doc)
        
        return documents
    
    def _collect_international_law(self) -> List[LegalDocument]:
        """Collect international law documents."""
        documents = []
        
        # UN Charter and international treaties
        international_sources = [
            {
                "title": "UN Charter",
                "content": "The Charter of the United Nations establishes the purposes, principles, and structure of the organization.",
                "jurisdiction": "International",
                "type": "treaty"
            },
            {
                "title": "Universal Declaration of Human Rights",
                "content": "Adopted by the UN General Assembly, this declaration sets out fundamental human rights to be universally protected.",
                "jurisdiction": "International",
                "type": "declaration"
            },
            {
                "title": "Geneva Conventions",
                "content": "Treaties that establish standards of international law for humanitarian treatment in war.",
                "jurisdiction": "International",
                "type": "treaty"
            }
        ]
        
        for source in international_sources:
            doc = LegalDocument(
                id=f"international_{len(documents)}",
                title=source["title"],
                content=source["content"],
                document_type=source["type"],
                jurisdiction=source["jurisdiction"],
                date=datetime.now()
            )
            documents.append(doc)
        
        return documents
    
    def _collect_academic_papers(self) -> List[LegalDocument]:
        """Collect academic legal papers."""
        documents = []
        
        # Sample academic paper collection
        papers = [
            {
                "title": "The Evolution of Due Process",
                "content": "This paper examines the historical development of due process protections in the American legal system.",
                "authors": ["Dr. Sarah Johnson", "Prof. Michael Brown"],
                "journal": "Constitutional Law Review"
            },
            {
                "title": "AI and Legal Decision Making",
                "content": "An analysis of how artificial intelligence is being used and should be used in legal decision-making processes.",
                "authors": ["Prof. David Chen", "Dr. Maria Rodriguez"],
                "journal": "Legal Technology Journal"
            },
            {
                "title": "International Human Rights Law",
                "content": "A comprehensive review of the development and application of international human rights law.",
                "authors": ["Prof. Emma Wilson"],
                "journal": "International Law Quarterly"
            }
        ]
        
        for paper in papers:
            doc = LegalDocument(
                id=f"academic_{len(documents)}",
                title=paper["title"],
                content=paper["content"],
                document_type="academic_paper",
                jurisdiction="International",
                date=datetime.now()
            )
            documents.append(doc)
        
        return documents
    
    def _collect_encyclopedias(self) -> List[LegalDocument]:
        """Collect legal encyclopedia content."""
        documents = []
        
        # Sample encyclopedia entries
        entries = [
            {
                "title": "Contract Law",
                "content": "Contract law governs agreements between parties, requiring offer, acceptance, consideration, and mutual consent.",
                "tags": ["contract", "agreement", "consideration"]
            },
            {
                "title": "Tort Law",
                "content": "Tort law provides remedies for civil wrongs, covering negligence, intentional torts, and strict liability.",
                "tags": ["tort", "negligence", "liability"]
            },
            {
                "title": "Criminal Law",
                "content": "Criminal law defines crimes and establishes punishment for criminal offenses against society.",
                "tags": ["criminal", "punishment", "offense"]
            }
        ]
        
        for entry in entries:
            doc = LegalDocument(
                id=f"encyclopedia_{len(documents)}",
                title=entry["title"],
                content=entry["content"],
                document_type="encyclopedia_entry",
                jurisdiction="US",
                date=datetime.now(),
                tags=entry.get("tags", [])
            )
            documents.append(doc)
        
        return documents
    
    async def collect_all_datasets(self) -> Dict[str, List[LegalDocument]]:
        """Collect all legal datasets from configured sources."""
        logger.info("Starting comprehensive legal dataset collection")
        
        all_documents = {}
        
        # Collect from all sources
        for source_name, collector_func in self.collection_sources.items():
            try:
                logger.info(f"Collecting from {source_name}")
                start_time = time.time()
                
                documents = collector_func()
                all_documents[source_name] = documents
                
                elapsed = time.time() - start_time
                logger.info(f"Collected {len(documents)} documents from {source_name} in {elapsed:.2f}s")
                
                # Save to disk
                await self._save_documents(source_name, documents)
                
            except Exception as e:
                logger.error(f"Failed to collect from {source_name}: {e}")
                all_documents[source_name] = []
        
        # Generate summary statistics
        total_docs = sum(len(docs) for docs in all_documents.values())
        logger.info(f"Dataset collection complete: {total_docs} total documents")
        
        # Save collection summary
        await self._save_collection_summary(all_documents)
        
        return all_documents
    
    async def _save_documents(self, source_name: str, documents: List[LegalDocument]):
        """Save collected documents to disk."""
        documents_path = self.data_dir / 'raw' / f'{source_name}.json'
        
        # Convert to JSON-serializable format
        docs_data = []
        for doc in documents:
            doc_dict = {
                'id': doc.id,
                'title': doc.title,
                'content': doc.content,
                'document_type': doc.document_type,
                'jurisdiction': doc.jurisdiction,
                'date': doc.date.isoformat(),
                'citation': doc.citation,
                'court': doc.court,
                'parties': doc.parties,
                'tags': doc.tags
            }
            docs_data.append(doc_dict)
        
        with open(documents_path, 'w', encoding='utf-8') as f:
            json.dump(docs_data, f, indent=2, ensure_ascii=False)
        
        logger.info(f"Saved {len(documents)} documents to {documents_path}")
    
    async def _save_collection_summary(self, all_documents: Dict[str, List[LegalDocument]]):
        """Save summary of collection process."""
        summary = {
            'collection_date': datetime.now().isoformat(),
            'total_documents': sum(len(docs) for docs in all_documents.values()),
            'sources': {
                source: {
                    'count': len(docs),
                    'document_types': list(set(doc.document_type for doc in docs)),
                    'jurisdictions': list(set(doc.jurisdiction for doc in docs))
                }
                for source, docs in all_documents.items()
            }
        }
        
        summary_path = self.data_dir / 'collection_summary.json'
        with open(summary_path, 'w') as f:
            json.dump(summary, f, indent=2)
        
        logger.info(f"Collection summary saved to {summary_path}")

class LegalTextProcessor:
    """
    Processes legal text for AI model training and inference.
    Includes tokenization, normalization, and feature extraction.
    """
    
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.max_length = config.get('max_length', 512)
        self.vocab_size = config.get('vocab_size', 32000)
        
        # Initialize text processing components
        self.lemmatizer = WordNetLemmatizer()
        self.stemmer = PorterStemmer()
        
        # Get stopwords
        try:
            self.stop_words = set(stopwords.words('english'))
            # Add legal-specific stopwords
            legal_stopwords = {
                'court', 'judge', 'justice', 'case', 'law', 'legal', 'plaintiff', 
                'defendant', 'attorney', 'counsel', 'evidence', 'trial', 'hearing',
                'ruling', 'decision', 'judgment', 'order', 'decree', 'writ',
                'subsection', 'section', 'paragraph', 'clause', 'article'
            }
            self.stop_words.update(legal_stopwords)
        except:
            # Fallback if NLTK data not available
            self.stop_words = set()
        
        # Initialize TF-IDF vectorizer for legal documents
        self.tfidf_vectorizer = TfidfVectorizer(
            max_features=self.vocab_size,
            stop_words=list(self.stop_words),
            ngram_range=(1, 3),  # Include unigrams, bigrams, trigrams
            min_df=2,  # Minimum document frequency
            max_df=0.95,  # Maximum document frequency
            sublinear_tf=True
        )
        
        # Initialize clustering model
        self.clustering_model = KMeans(
            n_clusters=config.get('num_clusters', 10),
            random_state=42,
            n_init=10
        )
        
        logger.info("LegalTextProcessor initialized")
    
    def clean_text(self, text: str) -> str:
        """Clean and normalize legal text."""
        if not text:
            return ""
        
        # Convert to lowercase
        text = text.lower()
        
        # Remove extra whitespace and newlines
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'\n+', ' ', text)
        
        # Remove special characters but keep legal punctuation
        text = re.sub(r'[^\w\s\.\,\;\:\!\?\-\(\)\[\]\{\}]', ' ', text)
        
        # Remove numbers in citations (e.g., "123 F.3d 456")
        text = re.sub(r'\b\d+\s*[Ff]\.\d+[dD]?\s*\d+\b', 'CITATION_REMOVED', text)
        
        # Normalize legal abbreviations
        legal_abbreviations = {
            'u.s.': 'united states',
            'cf': 'compared to',
            'etc': 'et cetera',
            'i.e.': 'that is',
            'e.g.': 'for example',
            'et al.': 'and others',
            'supra': 'above mentioned',
            'infra': 'below mentioned'
        }
        
        for abbrev, full_form in legal_abbreviations.items():
            text = text.replace(abbrev, full_form)
        
        return text.strip()
    
    def tokenize_legal_text(self, text: str) -> List[str]:
        """Tokenize legal text with legal-specific considerations."""
        # Clean text first
        clean_text = self.clean_text(text)
        
        # Basic tokenization
        tokens = word_tokenize(clean_text)
        
        # Remove short tokens and stopwords
        tokens = [
            token for token in tokens 
            if len(token) > 2 and token.lower() not in self.stop_words
        ]
        
        # Lemmatization for better semantic representation
        tokens = [self.lemmatizer.lemmatize(token) for token in tokens]
        
        return tokens
    
    def extract_legal_features(self, text: str) -> Dict[str, Any]:
        """Extract legal-specific features from text."""
        clean_text = self.clean_text(text)
        tokens = self.tokenize_legal_text(clean_text)
        
        features = {
            'length': len(clean_text),
            'word_count': len(tokens),
            'sentence_count': len(sent_tokenize(clean_text)),
            'avg_word_length': np.mean([len(word) for word in tokens]) if tokens else 0,
            'unique_words': len(set(tokens)),
            'complexity_score': self._calculate_complexity_score(tokens),
            'legal_entities': self._extract_legal_entities(clean_text),
            'citation_indicators': self._count_citation_indicators(clean_text),
            'procedural_indicators': self._count_procedural_indicators(clean_text)
        }
        
        return features
    
    def _calculate_complexity_score(self, tokens: List[str]) -> float:
        """Calculate text complexity based on legal terminology."""
        complex_terms = {
            'jurisprudence', 'precedent', 'affidavit', 'subpoena', 'injunction',
            'arbitration', 'mediation', 'litigation', 'prosecution', 'defamation',
            'tortious', 'negligence', 'covenant', 'estoppel', 'res judicata',
            'stare decisis', 'habeas corpus', 'mens rea', 'actus reus'
        }
        
        complex_count = sum(1 for token in tokens if token in complex_terms)
        return complex_count / len(tokens) if tokens else 0
    
    def _extract_legal_entities(self, text: str) -> List[str]:
        """Extract legal entities from text."""
        entities = []
        
        # Pattern matching for legal entities
        patterns = {
            'case_numbers': r'\b\d{1,2}-\d{4,}\b',
            'citations': r'\b\d+\s*[Ff]\.\d+[dD]?\s*\d+\b',
            'court_names': r'(Supreme Court|District Court|Appellate Court)',
            'legal_sections': r'(Section \d+|Article \d+|Clause \d+)',
            'dates': r'\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}\b'
        }
        
        for entity_type, pattern in patterns.items():
            matches = re.findall(pattern, text, re.IGNORECASE)
            entities.extend([(entity_type, match) for match in matches])
        
        return entities
    
    def _count_citation_indicators(self, text: str) -> int:
        """Count citation indicators in text."""
        citation_words = ['cite', 'cited', 'citation', 'referenced', 'supra', 'infra']
        count = sum(1 for word in citation_words if word.lower() in text.lower())
        return count
    
    def _count_procedural_indicators(self, text: str) -> int:
        """Count procedural indicators in text."""
        procedural_words = [
            'motion', 'objection', 'dismiss', 'appeal', 'remand', 'affirm', 'reverse',
            'trial', 'hearing', 'deposition', 'discovery', 'settlement', 'plea',
            'verdict', 'judgment', 'sentence', 'fine', 'damages', 'injunction'
        ]
        count = sum(1 for word in procedural_words if word.lower() in text.lower())
        return count
    
    def create_legal_embeddings(self, documents: List[LegalDocument]) -> np.ndarray:
        """Create embeddings for legal documents using TF-IDF."""
        if not documents:
            return np.array([])
        
        # Extract text content
        texts = [doc.content for doc in documents]
        
        # Fit TF-IDF vectorizer
        tfidf_matrix = self.tfidf_vectorizer.fit_transform(texts)
        
        # Convert to dense array
        embeddings = tfidf_matrix.toarray()
        
        logger.info(f"Created embeddings for {len(documents)} documents")
        return embeddings
    
    def cluster_documents(self, embeddings: np.ndarray, documents: List[LegalDocument]) -> Dict[int, List[int]]:
        """Cluster documents based on embeddings."""
        if len(embeddings) == 0:
            return {}
        
        # Perform clustering
        cluster_labels = self.clustering_model.fit_predict(embeddings)
        
        # Group documents by cluster
        clusters = {}
        for i, label in enumerate(cluster_labels):
            if label not in clusters:
                clusters[label] = []
            clusters[label].append(i)
        
        logger.info(f"Clustered {len(documents)} documents into {len(clusters)} clusters")
        return clusters

class CustomLegalModel:
    """
    Custom AI model for legal applications using transformer architecture.
    Supports multiple model sizes and fine-tuning strategies.
    """
    
    def __init__(self, model_config: ModelConfig):
        self.config = model_config
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        # Load tokenizer
        self.tokenizer = AutoTokenizer.from_pretrained(model_config.base_model_path)
        if self.tokenizer.pad_token is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token
        
        # Load model
        self.model = self._load_model()
        
        # Training state
        self.training_history = []
        self.current_metrics = {}
        
        logger.info(f"CustomLegalModel initialized on {self.device}")
    
    def _load_model(self) -> nn.Module:
        """Load the base model for fine-tuning."""
        try:
            # Load model with configuration
            model = AutoModelForCausalLM.from_pretrained(
                self.config.base_model_path,
                torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
                device_map="auto" if torch.cuda.is_available() else None,
                trust_remote_code=True
            )
            
            # Resize token embeddings if needed
            if len(self.tokenizer) > model.config.vocab_size:
                model.resize_token_embeddings(len(self.tokenizer))
            
            # Add classification head for legal tasks
            model = self._add_classification_head(model)
            
            logger.info(f"Model loaded from {self.config.base_model_path}")
            return model.to(self.device)
            
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            raise
    
    def _add_classification_head(self, model: nn.Module) -> nn.Module:
        """Add classification head for legal document classification."""
        # Get hidden size from config
        hidden_size = model.config.hidden_size
        
        # Add classification head
        class LegalClassifier(nn.Module):
            def __init__(self, base_model, hidden_size, num_classes=10):
                super().__init__()
                self.base_model = base_model
                self.classifier = nn.Sequential(
                    nn.Dropout(0.3),
                    nn.Linear(hidden_size, hidden_size // 2),
                    nn.ReLU(),
                    nn.Dropout(0.3),
                    nn.Linear(hidden_size // 2, num_classes)
                )
            
            def forward(self, input_ids, attention_mask=None, **kwargs):
                outputs = self.base_model(input_ids=input_ids, attention_mask=attention_mask, **kwargs)
                # Use the last hidden state
                hidden_states = outputs.last_hidden_state[:, 0, :]  # CLS token
                logits = self.classifier(hidden_states)
                return logits
        
        # Wrap model with classification head
        model_with_head = LegalClassifier(
            model, 
            hidden_size, 
            num_classes=len(self.config.get('legal_categories', ['case', 'statute', 'regulation']))
        )
        
        return model_with_head
    
    def prepare_legal_dataset(self, documents: List[LegalDocument], 
                            processor: LegalTextProcessor) -> torch.utils.data.Dataset:
        """Prepare legal dataset for training."""
        
        class LegalDataset(Dataset):
            def __init__(self, documents, tokenizer, max_length, processor):
                self.documents = documents
                self.tokenizer = tokenizer
                self.max_length = max_length
                self.processor = processor
                self.legal_categories = {
                    'case': 0,
                    'statute': 1, 
                    'regulation': 2,
                    'precedent': 3,
                    'academic_paper': 4,
                    'encyclopedia_entry': 5,
                    'court_record': 6,
                    'landmark_case': 7,
                    'international_law': 8,
                    'other': 9
                }
            
            def __len__(self):
                return len(self.documents)
            
            def __getitem__(self, idx):
                doc = self.documents[idx]
                
                # Process text
                clean_text = self.processor.clean_text(doc.content)
                
                # Tokenize
                encoding = self.tokenizer(
                    clean_text,
                    truncation=True,
                    padding='max_length',
                    max_length=self.max_length,
                    return_tensors='pt'
                )
                
                # Get category label
                category = doc.document_type.lower()
                if category not in self.legal_categories:
                    category = 'other'
                
                label = self.legal_categories[category]
                
                return {
                    'input_ids': encoding['input_ids'].flatten(),
                    'attention_mask': encoding['attention_mask'].flatten(),
                    'labels': torch.tensor(label, dtype=torch.long),
                    'text': clean_text
                }
        
        return LegalDataset(documents, self.tokenizer, self.config.max_length, processor)
    
    def train_legal_model(self, train_dataset: torch.utils.data.Dataset,
                         eval_dataset: torch.utils.data.Dataset = None) -> Dict[str, Any]:
        """Train the legal AI model."""
        
        logger.info("Starting legal model training...")
        
        # Training arguments
        training_args = TrainingArguments(
            output_dir=str(Path(self.config.base_model_path).parent / 'legal_model_output'),
            num_train_epochs=self.config.num_epochs,
            per_device_train_batch_size=self.config.batch_size,
            per_device_eval_batch_size=self.config.batch_size,
            gradient_accumulation_steps=self.config.gradient_accumulation_steps,
            warmup_steps=self.config.warmup_steps,
            learning_rate=self.config.learning_rate,
            fp16=torch.cuda.is_available(),
            logging_steps=self.config.logging_steps,
            evaluation_strategy='steps' if eval_dataset else 'no',
            eval_steps=self.config.eval_steps,
            save_steps=self.config.save_steps,
            load_best_model_at_end=True if eval_dataset else False,
            metric_for_best_model='eval_loss',
            greater_is_better=False,
            save_total_limit=3,
            dataloader_num_workers=0,
            remove_unused_columns=False,
            dataloader_pin_memory=False
        )
        
        # Data collator
        data_collator = DataCollatorForLanguageModeling(
            tokenizer=self.tokenizer,
            mlm=False
        )
        
        # Custom callback for logging
        class LegalTrainerCallback(TrainerCallback):
            def on_log(self, args, state, control, logs=None, **kwargs):
                if logs:
                    logger.info(f"Step {state.global_step}: {logs}")
                    # Update metrics
                    if 'eval_loss' in logs:
                        model_accuracy.labels(model_type='legal_classifier').set(1 - logs['eval_loss'])
        
        # Initialize trainer
        trainer = Trainer(
            model=self.model,
            args=training_args,
            train_dataset=train_dataset,
            eval_dataset=eval_dataset,
            data_collator=data_collator,
            callbacks=[LegalTrainerCallback()]
        )
        
        # Start training
        try:
            trainer.train()
            
            # Save the model
            trainer.save_model()
            
            # Update training history
            self.training_history.extend(trainer.state.log_history)
            
            logger.info("Legal model training completed successfully")
            
            # Evaluate if evaluation dataset provided
            if eval_dataset:
                eval_results = trainer.evaluate()
                self.current_metrics.update(eval_results)
                logger.info(f"Evaluation results: {eval_results}")
            
            return self.current_metrics
            
        except Exception as e:
            logger.error(f"Training failed: {e}")
            raise
    
    def classify_legal_document(self, text: str) -> Dict[str, Any]:
        """Classify a legal document using the trained model."""
        try:
            # Preprocess text
            processor = LegalTextProcessor({'max_length': 512})
            clean_text = processor.clean_text(text)
            
            # Tokenize
            encoding = self.tokenizer(
                clean_text,
                truncation=True,
                padding='max_length',
                max_length=self.config.max_length,
                return_tensors='pt'
            )
            
            # Move to device
            input_ids = encoding['input_ids'].to(self.device)
            attention_mask = encoding['attention_mask'].to(self.device)
            
            # Get predictions
            with torch.no_grad():
                logits = self.model(input_ids=input_ids, attention_mask=attention_mask)
                probabilities = F.softmax(logits, dim=-1)
                predicted_class = torch.argmax(probabilities, dim=-1).item()
            
            # Map back to category names
            categories = [
                'case', 'statute', 'regulation', 'precedent', 'academic_paper',
                'encyclopedia_entry', 'court_record', 'landmark_case', 
                'international_law', 'other'
            ]
            
            result = {
                'predicted_category': categories[predicted_class],
                'confidence': probabilities[0][predicted_class].item(),
                'all_probabilities': {
                    cat: prob.item() 
                    for cat, prob in zip(categories, probabilities[0])
                },
                'processed_features': processor.extract_legal_features(text)
            }
            
            return result
            
        except Exception as e:
            logger.error(f"Document classification failed: {e}")
            return {
                'predicted_category': 'error',
                'confidence': 0.0,
                'error': str(e)
            }
    
    def analyze_legal_content(self, text: str) -> Dict[str, Any]:
        """Analyze legal content for insights and patterns."""
        try:
            # Extract features
            processor = LegalTextProcessor({'max_length': 512})
            features = processor.extract_legal_features(text)
            
            # Classification
            classification = self.classify_legal_document(text)
            
            # Sentiment analysis
            blob = TextBlob(processor.clean_text(text))
            sentiment = {
                'polarity': blob.sentiment.polarity,
                'subjectivity': blob.sentiment.subjectivity
            }
            
            # Complexity assessment
            complexity_score = features['complexity_score']
            complexity_level = (
                'High' if complexity_score > 0.1 else
                'Medium' if complexity_score > 0.05 else
                'Low'
            )
            
            # Generate insights
            insights = self._generate_legal_insights(features, classification, sentiment)
            
            analysis_result = {
                'document_type': classification['predicted_category'],
                'confidence': classification['confidence'],
                'complexity_score': complexity_score,
                'complexity_level': complexity_level,
                'sentiment': sentiment,
                'features': features,
                'insights': insights,
                'legal_entities': features['legal_entities'],
                'recommendations': self._generate_recommendations(features, sentiment)
            }
            
            return analysis_result
            
        except Exception as e:
            logger.error(f"Legal content analysis failed: {e}")
            return {
                'error': str(e),
                'document_type': 'unknown',
                'confidence': 0.0
            }
    
    def _generate_legal_insights(self, features: Dict[str, Any], 
                               classification: Dict[str, Any], 
                               sentiment: Dict[str, float]) -> List[str]:
        """Generate legal insights from analysis results."""
        insights = []
        
        # Document type insights
        doc_type = classification.get('predicted_category', 'unknown')
        if doc_type == 'case':
            insights.append("This appears to be a court case with detailed legal reasoning.")
        elif doc_type == 'statute':
            insights.append("This document contains legislative language with binding authority.")
        elif doc_type == 'regulation':
            insights.append("This regulatory document establishes compliance requirements.")
        
        # Complexity insights
        complexity = features.get('complexity_score', 0)
        if complexity > 0.1:
            insights.append("High complexity legal terminology detected - requires expert interpretation.")
        elif complexity < 0.05:
            insights.append("Standard legal language complexity - accessible to legal professionals.")
        
        # Sentiment insights
        polarity = sentiment.get('polarity', 0)
        if polarity < -0.1:
            insights.append("Adversarial or contentious tone detected in the document.")
        elif polarity > 0.1:
            insights.append("Positive or constructive tone identified.")
        
        # Procedural insights
        procedural_count = features.get('procedural_indicators', 0)
        if procedural_count > 5:
            insights.append("High procedural complexity - multiple legal procedures referenced.")
        
        return insights
    
    def _generate_recommendations(self, features: Dict[str, Any], 
                                sentiment: Dict[str, float]) -> List[str]:
        """Generate legal recommendations based on analysis."""
        recommendations = []
        
        # Complexity-based recommendations
        complexity = features.get('complexity_score', 0)
        if complexity > 0.15:
            recommendations.append("Consider consultation with specialized legal counsel due to high complexity.")
            recommendations.append("Additional legal research may be needed for full comprehension.")
        
        # Citation-based recommendations
        citation_count = len(features.get('legal_entities', []))
        if citation_count > 5:
            recommendations.append("Multiple citations detected - verify all referenced cases and statutes.")
        
        # Procedural recommendations
        procedural_count = features.get('procedural_indicators', 0)
        if procedural_count > 3:
            recommendations.append("Follow proper procedural requirements and timelines carefully.")
        
        # Tone-based recommendations
        sentiment_polarity = sentiment.get('polarity', 0)
        if sentiment_polarity < -0.2:
            recommendations.append("Consider mediation or negotiation to address adversarial elements.")
        
        return recommendations
    
    def save_model(self, save_path: str):
        """Save the trained model and tokenizer."""
        try:
            # Save model
            model_path = Path(save_path) / 'legal_model'
            self.model.save_pretrained(str(model_path))
            
            # Save tokenizer
            self.tokenizer.save_pretrained(str(model_path))
            
            # Save configuration
            config_path = Path(save_path) / 'model_config.json'
            with open(config_path, 'w') as f:
                json.dump({
                    'model_config': self.config.__dict__,
                    'training_history': self.training_history,
                    'current_metrics': self.current_metrics,
                    'device': str(self.device),
                    'training_date': datetime.now().isoformat()
                }, f, indent=2)
            
            logger.info(f"Model saved to {save_path}")
            
        except Exception as e:
            logger.error(f"Failed to save model: {e}")
            raise
    
    @classmethod
    def load_model(cls, model_path: str, config: ModelConfig) -> 'CustomLegalModel':
        """Load a pre-trained legal model."""
        try:
            model_config = ModelConfig(**config)
            instance = cls(model_config)
            
            # Load weights
            model_dir = Path(model_path) / 'legal_model'
            instance.model = instance.model.__class__.from_pretrained(str(model_dir))
            instance.model = instance.model.to(instance.device)
            
            # Load training history
            config_path = Path(model_path) / 'model_config.json'
            if config_path.exists():
                with open(config_path) as f:
                    config_data = json.load(f)
                    instance.training_history = config_data.get('training_history', [])
                    instance.current_metrics = config_data.get('current_metrics', {})
            
            logger.info(f"Model loaded from {model_path}")
            return instance
            
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            raise

class LegalAIModelSelector:
    """
    Selects the best base model for legal AI fine-tuning based on
    architecture, performance, and legal-specific capabilities.
    """
    
    def __init__(self):
        self.model_options = {
            'llama3.1_70b': {
                'path': 'meta-llama/Llama-3.1-70B-Instruct',
                'parameters': '70B',
                'context_length': '128k',
                'languages': ['multilingual'],
                'specialization': 'general_instruct',
                'license': 'custom',
                'legal_score': 9.5,
                'performance_score': 9.0,
                'memory_requirement': '140GB'
            },
            'llama3.1_8b': {
                'path': 'meta-llama/Llama-3.1-8B-Instruct',
                'parameters': '8B',
                'context_length': '128k',
                'languages': ['multilingual'],
                'specialization': 'general_instruct',
                'license': 'custom',
                'legal_score': 9.0,
                'performance_score': 8.5,
                'memory_requirement': '16GB'
            },
            'mistral_large': {
                'path': 'mistralai/Mixtral-8x7B-Instruct-v0.1',
                'parameters': '56B',
                'context_length': '32k',
                'languages': ['multilingual'],
                'specialization': 'mixture_of_experts',
                'license': 'apache2',
                'legal_score': 8.5,
                'performance_score': 8.8,
                'memory_requirement': '112GB'
            },
            'mistral_base': {
                'path': 'mistralai/Mixtral-8x7B-v0.1',
                'parameters': '56B',
                'context_length': '32k',
                'languages': ['multilingual'],
                'specialization': 'mixture_of_experts',
                'license': 'apache2',
                'legal_score': 8.0,
                'performance_score': 8.2,
                'memory_requirement': '112GB'
            },
            'legal_bert_base': {
                'path': 'nlpaueb/legal-bert-base-uncased',
                'parameters': '110M',
                'context_length': '512',
                'languages': ['english'],
                'specialization': 'legal_domain',
                'license': 'apache2',
                'legal_score': 8.8,
                'performance_score': 7.5,
                'memory_requirement': '500MB'
            },
            'legal_bert_large': {
                'path': 'nlpaueb/legal-bert-large-uncased',
                'parameters': '340M',
                'context_length': '512',
                'languages': ['english'],
                'specialization': 'legal_domain',
                'license': 'apache2',
                'legal_score': 9.2,
                'performance_score': 8.0,
                'memory_requirement': '1.5GB'
            },
            'case_bert': {
                'path': 'law-ai/CaseHOLD-bert-base-uncased',
                'parameters': '110M',
                'context_length': '512',
                'languages': ['english'],
                'specialization': 'case_law',
                'license': 'apache2',
                'legal_score': 9.0,
                'performance_score': 7.8,
                'memory_requirement': '500MB'
            }
        }
        
        logger.info(f"LegalAIModelSelector initialized with {len(self.model_options)} model options")
    
    def recommend_model(self, requirements: Dict[str, Any]) -> Tuple[str, Dict[str, Any]]:
        """
        Recommend the best model based on requirements.
        
        Args:
            requirements: Dictionary with keys like:
                - max_memory: Maximum available memory (GB)
                - priority: 'legal_accuracy', 'performance', 'efficiency', or 'deployment'
                - specialization: 'general', 'legal_only', 'case_law'
                - context_length: Required context length
                - languages: Required language support
        
        Returns:
            Tuple of (model_name, model_info)
        """
        max_memory = requirements.get('max_memory', 32)
        priority = requirements.get('priority', 'legal_accuracy')
        specialization = requirements.get('specialization', 'general')
        required_context = requirements.get('context_length', 512)
        required_languages = requirements.get('languages', ['english'])
        
        # Filter models by memory constraint
        valid_models = {}
        for model_name, info in self.model_options.items():
            # Extract memory requirement (handle different formats)
            memory_str = info['memory_requirement']
            if 'GB' in memory_str:
                required_memory = float(memory_str.replace('GB', '').strip())
            elif 'MB' in memory_str:
                required_memory = float(memory_str.replace('MB', '').strip()) / 1024
            else:
                required_memory = max_memory  # Fallback
            
            # Check memory constraint
            if required_memory <= max_memory:
                # Check context length requirement
                context_requirement = int(info['context_length'].replace('k', '').replace('K', '')) * 1000
                if context_requirement >= required_context:
                    valid_models[model_name] = info
        
        if not valid_models:
            logger.warning("No models meet the memory and context requirements")
            return 'legal_bert_base', self.model_options['legal_bert_base']
        
        # Score models based on priority
        scored_models = []
        for model_name, info in valid_models.items():
            base_score = info['legal_score']
            
            # Adjust score based on priority
            if priority == 'legal_accuracy':
                base_score *= 1.2
            elif priority == 'performance':
                base_score = (info['legal_score'] + info['performance_score']) / 2
            elif priority == 'efficiency':
                # Favor smaller models
                if info['parameters'].endswith('B'):
                    size_factor = 1 / float(info['parameters'].replace('B', ''))
                else:
                    size_factor = 1 / 10  # Favor smaller over larger
                base_score = info['legal_score'] * (1 + size_factor)
            elif priority == 'deployment':
                # Favor models with smaller memory requirements
                memory_factor = max_memory / float(info['memory_requirement'].replace('GB', '').strip())
                base_score = info['legal_score'] * memory_factor
            
            # Adjust for specialization match
            if specialization == 'legal_only' and info['specialization'] == 'legal_domain':
                base_score *= 1.3
            elif specialization == 'case_law' and 'case' in info['specialization']:
                base_score *= 1.2
            
            scored_models.append((model_name, base_score, info))
        
        # Sort by score and return best model
        scored_models.sort(key=lambda x: x[1], reverse=True)
        best_model = scored_models[0]
        
        logger.info(f"Recommended model: {best_model[0]} (score: {best_model[1]:.2f})")
        return best_model[0], best_model[2]
    
    def get_model_info(self, model_name: str) -> Dict[str, Any]:
        """Get detailed information about a specific model."""
        return self.model_options.get(model_name, {})
    
    def compare_models(self, model_names: List[str]) -> pd.DataFrame:
        """Compare multiple models in a DataFrame."""
        comparison_data = []
        
        for model_name in model_names:
            if model_name in self.model_options:
                info = self.model_options[model_name].copy()
                info['model_name'] = model_name
                comparison_data.append(info)
        
        df = pd.DataFrame(comparison_data)
        
        # Sort by legal score
        df = df.sort_values('legal_score', ascending=False)
        
        return df

class CustomLegalAIEngine:
    """
    Main engine for custom legal AI operations.
    Integrates dataset collection, text processing, model training, and inference.
    """
    
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.data_dir = Path(config.get('data_dir', 'legal_data'))
        
        # Initialize Phase 1A components
        self.data_collector = LegalDatasetCollector(config)
        self.text_processor = LegalTextProcessor(config)
        self.model_selector = LegalAIModelSelector()
        self.trained_models = {}
        self.active_model = None
        self.training_metrics = {}
        
        # Initialize Phase 1B: Legal Specialization components
        if PHASE_1B_AVAILABLE:
            self.evidence_analyzer = EvidenceAnalyzer(
                case_context=config.get('default_case_context', ''),
                legal_issues=config.get('default_legal_issues', []),
                validation_sources=config.get('validation_sources', [])
            )
            self.precedent_matcher = PrecedentMatcher(config.get('precedent_db_path', 'legal_precedents.db'))
            self.legal_summarizer = LegalSummarizer()
            self.multilingual_processor = MultilingualLegalProcessor()
            logger.info("✅ Phase 1B: Legal Specialization components initialized")
        else:
            self.evidence_analyzer = None
            self.precedent_matcher = None
            self.legal_summarizer = None
            self.multilingual_processor = None
            logger.warning("⚠️ Phase 1B: Legal Specialization components not available")
        
        # Initialize Phase 1C: Advanced Features components
        if PHASE_1C_AVAILABLE:
            self.judgment_generator = JudgmentGenerator(
                model_name=config.get('judgment_model', 'llama-2-7b-chat-hf'),
                max_length=config.get('judgment_max_length', 2048),
                temperature=config.get('judgment_temperature', 0.7)
            )
            self.risk_assessor = RiskAssessmentEngine(
                use_ai_model=config.get('risk_ai_model', True),
                model_path=config.get('risk_model_path')
            )
            self.legal_database_manager = LegalDatabaseManager(config)
            self.legal_researcher = RealTimeLegalResearcher(config)
            logger.info("✅ Phase 1C: Advanced Features components initialized")
        else:
            self.judgment_generator = None
            self.risk_assessor = None
            self.legal_database_manager = None
            self.legal_researcher = None
            logger.warning("⚠️ Phase 1C: Advanced Features components not available")
        
        # Initialize MLflow for experiment tracking
        try:
            mlflow.set_tracking_uri(config.get('mlflow_uri', 'sqlite:///mlflow.db'))
            mlflow.set_experiment('LegalAI_Experiments')
        except:
            logger.warning("MLflow tracking not available")
        
        # Initialize Weights & Biases for experiment logging
        try:
            if config.get('wandb_api_key'):
                wandb.init(
                    project='LegalAI-Custom',
                    config=config,
                    tags=['legal', 'custom-ai', 'phase1a', 'phase1b']
                )
        except:
            logger.warning("W&B tracking not available")
        
        logger.info("CustomLegalAIEngine initialized successfully")
    
    async def setup_model(self, model_config: Dict[str, Any]) -> CustomLegalModel:
        """Setup a new legal AI model based on requirements."""
        requirements = {
            'max_memory': model_config.get('max_memory', 16),
            'priority': model_config.get('priority', 'legal_accuracy'),
            'specialization': model_config.get('specialization', 'legal_only'),
            'context_length': model_config.get('context_length', 512),
            'languages': model_config.get('languages', ['english'])
        }
        
        # Get model recommendation
        recommended_model, model_info = self.model_selector.recommend_model(requirements)
        
        # Create model config
        config = ModelConfig(
            model_name=recommended_model,
            base_model_path=model_info['path'],
            max_length=model_config.get('max_length', 512),
            learning_rate=model_config.get('learning_rate', 5e-5),
            batch_size=model_config.get('batch_size', 4),
            num_epochs=model_config.get('num_epochs', 3),
            gradient_accumulation_steps=model_config.get('gradient_accumulation_steps', 4),
            warmup_steps=model_config.get('warmup_steps', 100),
            save_steps=model_config.get('save_steps', 500),
            eval_steps=model_config.get('eval_steps', 250),
            logging_steps=model_config.get('logging_steps', 50)
        )
        
        logger.info(f"Setup model: {recommended_model}")
        logger.info(f"Model info: {model_info}")
        
        # Initialize model
        model = CustomLegalModel(config)
        self.active_model = model
        
        return model
    
    async def train_legal_model(self, training_config: Dict[str, Any]) -> Dict[str, Any]:
        """Train the legal AI model with collected datasets."""
        logger.info("Starting legal model training process")
        
        # Collect datasets if not already collected
        datasets = await self.data_collector.collect_all_datasets()
        
        # Flatten all documents
        all_documents = []
        for source_docs in datasets.values():
            all_documents.extend(source_docs)
        
        logger.info(f"Total documents for training: {len(all_documents)}")
        
        # Prepare dataset
        if self.active_model is None:
            raise ValueError("No model is active. Call setup_model() first.")
        
        # Split dataset
        train_docs, eval_docs = train_test_split(
            all_documents, 
            test_size=training_config.get('eval_split', 0.2),
            random_state=42
        )
        
        logger.info(f"Training documents: {len(train_docs)}, Evaluation documents: {len(eval_docs)}")
        
        # Prepare datasets
        train_dataset = self.active_model.prepare_legal_dataset(
            train_docs, self.text_processor
        )
        eval_dataset = self.active_model.prepare_legal_dataset(
            eval_docs, self.text_processor
        )
        
        # Train model
        metrics = self.active_model.train_legal_model(train_dataset, eval_dataset)
        
        # Update training metrics
        self.training_metrics.update(metrics)
        
        # Log to experiment tracking
        try:
            with mlflow.start_run():
                mlflow.log_params(training_config)
                mlflow.log_metrics(metrics)
                mlflow.log_artifact(self.data_dir / 'collection_summary.json', 'dataset_info')
        except:
            logger.warning("Failed to log to MLflow")
        
        # Save model
        model_save_path = self.data_dir / 'models' / 'trained_legal_model'
        self.active_model.save_model(str(model_save_path))
        
        # Update trained models
        self.trained_models['primary'] = self.active_model
        
        logger.info("Legal model training completed successfully")
        return metrics
    
    async def analyze_legal_document(self, text: str) -> Dict[str, Any]:
        """Analyze a legal document using the trained model."""
        if not self.active_model:
            raise ValueError("No active model. Train or load a model first.")
        
        start_time = time.time()
        
        try:
            # Track request
            legal_requests.labels(operation='document_analysis').inc()
            
            # Analyze document
            result = self.active_model.analyze_legal_content(text)
            
            # Track latency
            latency = time.time() - start_time
            legal_latency.labels(operation='document_analysis').observe(latency)
            
            return result
            
        except Exception as e:
            logger.error(f"Document analysis failed: {e}")
            return {
                'error': str(e),
                'document_type': 'unknown',
                'confidence': 0.0
            }
    
    async def classify_legal_document(self, text: str) -> Dict[str, Any]:
        """Classify a legal document into categories."""
        if not self.active_model:
            raise ValueError("No active model. Train or load a model first.")
        
        start_time = time.time()
        
        try:
            legal_requests.labels(operation='document_classification').inc()
            
            result = self.active_model.classify_legal_document(text)
            
            latency = time.time() - start_time
            legal_latency.labels(operation='document_classification').observe(latency)
            
            return result
            
        except Exception as e:
            logger.error(f"Document classification failed: {e}")
            return {
                'predicted_category': 'error',
                'confidence': 0.0,
                'error': str(e)
            }
    
    async def batch_analyze_documents(self, documents: List[str]) -> List[Dict[str, Any]]:
        """Analyze multiple legal documents in batch."""
        if not self.active_model:
            raise ValueError("No active model. Train or load a model first.")
        
        logger.info(f"Starting batch analysis of {len(documents)} documents")
        
        results = []
        for i, text in enumerate(documents):
            try:
                result = await self.analyze_legal_document(text)
                result['document_index'] = i
                results.append(result)
            except Exception as e:
                logger.error(f"Failed to analyze document {i}: {e}")
                results.append({
                    'document_index': i,
                    'error': str(e),
                    'document_type': 'unknown'
                })
        
        logger.info(f"Batch analysis completed: {len(results)} results")
        return results
    
    async def get_model_performance(self) -> Dict[str, Any]:
        """Get current model performance metrics."""
        if not self.active_model:
            return {'error': 'No active model'}
        
        return {
            'training_metrics': self.training_metrics,
            'current_metrics': self.active_model.current_metrics,
            'training_history': self.active_model.training_history,
            'model_config': self.active_model.config.__dict__
        }
    
    async def load_pretrained_model(self, model_path: str) -> CustomLegalModel:
        """Load a pre-trained legal model."""
        try:
            # Load config
            config_path = Path(model_path) / 'model_config.json'
            with open(config_path) as f:
                config_data = json.load(f)
            
            # Create model instance
            model = CustomLegalModel.load_model(model_path, config_data['model_config'])
            
            # Set as active model
            self.active_model = model
            self.trained_models['loaded'] = model
            
            logger.info(f"Pre-trained model loaded from {model_path}")
            return model
            
        except Exception as e:
            logger.error(f"Failed to load pre-trained model: {e}")
            raise
    
    def get_model_comparison(self) -> pd.DataFrame:
        """Get comparison of available base models."""
        model_names = list(self.model_selector.model_options.keys())
        return self.model_selector.compare_models(model_names)
    
    async def export_legal_insights(self, analysis_results: List[Dict[str, Any]], 
                                  output_path: str) -> str:
        """Export legal analysis insights to a formatted report."""
        try:
            # Create comprehensive report
            report_path = Path(output_path)
            report_path.parent.mkdir(parents=True, exist_ok=True)
            
            # Generate report content
            report_content = await self._generate_legal_report(analysis_results)
            
            # Save as text file
            with open(report_path, 'w', encoding='utf-8') as f:
                f.write(report_content)
            
            # Also generate PDF if WeasyPrint is available
            try:
                pdf_path = str(report_path.with_suffix('.pdf'))
                weasyprint.HTML(string=report_content).write_pdf(pdf_path)
                logger.info(f"PDF report saved to {pdf_path}")
            except Exception as e:
                logger.warning(f"Failed to generate PDF: {e}")
            
            logger.info(f"Legal insights report exported to {output_path}")
            return str(output_path)
            
        except Exception as e:
            logger.error(f"Failed to export legal insights: {e}")
            raise
    
    async def _generate_legal_report(self, analysis_results: List[Dict[str, Any]]) -> str:
        """Generate a formatted legal insights report."""
        current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        # Statistics
        total_docs = len(analysis_results)
        doc_types = {}
        confidence_scores = []
        complexity_levels = {}
        
        for result in analysis_results:
            if 'error' not in result:
                doc_type = result.get('document_type', 'unknown')
                confidence = result.get('confidence', 0)
                complexity = result.get('complexity_level', 'Unknown')
                
                doc_types[doc_type] = doc_types.get(doc_type, 0) + 1
                confidence_scores.append(confidence)
                complexity_levels[complexity] = complexity_levels.get(complexity, 0) + 1
        
        avg_confidence = np.mean(confidence_scores) if confidence_scores else 0
        
        # Generate report
        report = f"""
# Legal AI Analysis Report
Generated on: {current_time}

## Executive Summary

This report presents the analysis of {total_docs} legal documents using our custom legal AI engine.

### Key Findings

**Document Distribution:**
"""
        
        for doc_type, count in sorted(doc_types.items(), key=lambda x: x[1], reverse=True):
            percentage = (count / total_docs) * 100
            report += f"- {doc_type.title()}: {count} documents ({percentage:.1f}%)\n"
        
        report += f"""
**Quality Metrics:**
- Average Confidence Score: {avg_confidence:.3f}
- Documents Analyzed Successfully: {len([r for r in analysis_results if 'error' not in r])}

**Complexity Analysis:**
"""
        
        for complexity, count in sorted(complexity_levels.items()):
            percentage = (count / len(analysis_results)) * 100
            report += f"- {complexity} Complexity: {count} documents ({percentage:.1f}%)\n"
        
        report += """
## Detailed Analysis

### Document Processing Details
"""
        
        # Add individual document analysis
        for i, result in enumerate(analysis_results[:10]):  # Limit to first 10 for readability
            if 'error' in result:
                continue
                
            doc_index = result.get('document_index', i)
            doc_type = result.get('document_type', 'unknown')
            confidence = result.get('confidence', 0)
            complexity = result.get('complexity_level', 'Unknown')
            insights = result.get('insights', [])
            recommendations = result.get('recommendations', [])
            
            report += f"""
#### Document {doc_index + 1}
- **Type**: {doc_type.title()}
- **Confidence**: {confidence:.3f}
- **Complexity**: {complexity}

**Key Insights:**
"""
            
            for insight in insights[:3]:  # Limit to 3 insights
                report += f"- {insight}\n"
            
            if recommendations:
                report += "\n**Recommendations:**\n"
                for rec in recommendations[:3]:  # Limit to 3 recommendations
                    report += f"- {rec}\n"
            
            report += "\n"
        
        report += f"""
## Technical Details

### Model Information
- **Engine**: Custom Legal AI v2.0
- **Base Model**: {self.active_model.config.model_name if self.active_model else 'Not loaded'}
- **Training Date**: {datetime.now().strftime('%Y-%m-%d')}
- **Analysis Capability**: Document classification, content analysis, legal insight generation

### Processing Performance
- **Documents Processed**: {total_docs}
- **Processing Method**: Custom transformer-based legal AI
- **Analysis Categories**: 10 legal document types
- **Feature Extraction**: Legal entities, complexity scoring, sentiment analysis

## Conclusion

This analysis demonstrates the capabilities of our custom legal AI engine in processing and understanding legal documents. The system successfully:

1. Classified documents with {avg_confidence:.1%} average confidence
2. Extracted legal insights and patterns
3. Provided actionable recommendations
4. Identified document complexity levels

The custom AI approach provides superior legal domain knowledge compared to general-purpose language models, making it ideal for justice system applications.

---
*Report generated by Global Justice Ecosystem - Custom Legal AI Engine v2.0*
"""
        
        return report

    # =============================================================================
    # Phase 1B: Legal Specialization Methods
    # =============================================================================
    
    async def analyze_evidence(self, evidence_path: str, evidence_type: str = "document",
                             source_info: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Phase 1B: Analyze legal evidence for authenticity, relevance, and credibility.
        
        Args:
            evidence_path: Path to evidence file
            evidence_type: Type of evidence (document, image, audio, etc.)
            source_info: Information about evidence source
            
        Returns:
            Comprehensive evidence analysis results
        """
        if not PHASE_1B_AVAILABLE or not self.evidence_analyzer:
            return {"error": "Evidence analyzer not available"}
        
        try:
            legal_requests.labels(operation='evidence_analysis').inc()
            start_time = time.time()
            
            # Convert evidence type to enum
            evidence_enum = EvidenceType(evidence_type)
            
            # Default source info if not provided
            if source_info is None:
                source_info = {"type": "unknown", "reputation": "medium", "credentials": False}
            
            # Perform evidence analysis
            analysis_result = await self.evidence_analyzer.analyze_evidence(
                evidence_path, evidence_enum, source_info
            )
            
            # Convert to dict for compatibility
            result_dict = {
                "evidence_id": analysis_result.evidence_id,
                "evidence_type": analysis_result.evidence_type.value,
                "authenticity_score": analysis_result.authenticity_analysis.authenticity_score if analysis_result.authenticity_analysis else 0.0,
                "relevance_score": analysis_result.relevance_analysis.relevance_score if analysis_result.relevance_analysis else 0.0,
                "credibility_score": analysis_result.credibility_assessment.credibility_score if analysis_result.credibility_assessment else 0.0,
                "summary": analysis_result.summary,
                "recommendations": analysis_result.recommendations,
                "risk_indicators": analysis_result.risk_indicators,
                "analysis_timestamp": analysis_result.analysis_timestamp.isoformat()
            }
            
            processing_time = time.time() - start_time
            legal_latency.labels(operation='evidence_analysis').observe(processing_time)
            
            logger.info(f"Evidence analysis completed in {processing_time:.2f}s")
            return result_dict
            
        except Exception as e:
            logger.error(f"Evidence analysis failed: {e}")
            return {"error": str(e)}
    
    async def match_precedents(self, current_case: Dict[str, Any], 
                             max_results: int = 20) -> Dict[str, Any]:
        """
        Phase 1B: Match current case with relevant legal precedents.
        
        Args:
            current_case: Dictionary containing current case information
            max_results: Maximum number of precedent matches to return
            
        Returns:
            Precedent matching results with similarity scores
        """
        if not PHASE_1B_AVAILABLE or not self.precedent_matcher:
            return {"error": "Precedent matcher not available"}
        
        try:
            legal_requests.labels(operation='precedent_matching').inc()
            start_time = time.time()
            
            # Match precedents
            matches = await self.precedent_matcher.match_precedents(current_case, max_results)
            
            # Generate report
            report = self.precedent_matcher.generate_precedent_report(matches)
            
            processing_time = time.time() - start_time
            legal_latency.labels(operation='precedent_matching').observe(processing_time)
            
            logger.info(f"Precedent matching completed in {processing_time:.2f}s")
            return report
            
        except Exception as e:
            logger.error(f"Precedent matching failed: {e}")
            return {"error": str(e)}
    
    async def summarize_legal_document(self, document_path: str, document_type: str = "contract",
                                     summary_level: str = "standard", 
                                     summary_format: str = "paragraph") -> Dict[str, Any]:
        """
        Phase 1B: Generate comprehensive summary of legal document.
        
        Args:
            document_path: Path to document file
            document_type: Type of legal document
            summary_level: Level of detail (executive, brief, standard, comprehensive, technical)
            summary_format: Output format (paragraph, bullet_points, structured, narrative)
            
        Returns:
            Comprehensive legal document summary
        """
        if not PHASE_1B_AVAILABLE or not self.legal_summarizer:
            return {"error": "Legal summarizer not available"}
        
        try:
            legal_requests.labels(operation='document_summarization').inc()
            start_time = time.time()
            
            # Convert enums
            doc_type = DocumentType(document_type)
            sum_level = SummaryLevel(summary_level)
            sum_format = SummaryFormat(summary_format)
            
            # Generate summary
            summary = await self.legal_summarizer.summarize_document(
                document_path, doc_type, sum_level, sum_format
            )
            
            # Convert to dict
            summary_dict = {
                "document_id": summary.document_id,
                "document_type": summary.document_type.value,
                "document_title": summary.document_title,
                "summary_level": summary.summary_level.value,
                "executive_summary": summary.executive_summary,
                "key_points": summary.key_points,
                "legal_citations": summary.legal_citations,
                "key_terms": summary.key_terms,
                "parties_involved": summary.parties_involved,
                "legal_issues": summary.legal_issues,
                "outcomes": summary.outcomes,
                "recommendations": summary.recommendations,
                "generated_at": summary.generated_at.isoformat()
            }
            
            processing_time = time.time() - start_time
            legal_latency.labels(operation='document_summarization').observe(processing_time)
            
            logger.info(f"Document summarization completed in {processing_time:.2f}s")
            return summary_dict
            
        except Exception as e:
            logger.error(f"Document summarization failed: {e}")
            return {"error": str(e)}
    
    async def process_multilingual_document(self, document_path: str, 
                                          target_language: str = "en",
                                          preserve_legal_terms: bool = True) -> Dict[str, Any]:
        """
        Phase 1B: Process multilingual legal document with translation and analysis.
        
        Args:
            document_path: Path to document file
            target_language: Target language for translation (default: English)
            preserve_legal_terms: Whether to preserve legal terminology
            
        Returns:
            Multilingual document processing results
        """
        if not PHASE_1B_AVAILABLE or not self.multilingual_processor:
            return {"error": "Multilingual processor not available"}
        
        try:
            legal_requests.labels(operation='multilingual_processing').inc()
            start_time = time.time()
            
            # Convert language enum
            target_lang = LegalLanguage(target_language)
            
            # Process document
            analysis = await self.multilingual_processor.process_document(
                document_path, target_lang, preserve_legal_terms
            )
            
            # Convert to dict
            analysis_dict = {
                "document_id": analysis.document_id,
                "original_language": analysis.original_language.value,
                "target_language": analysis.target_language.value,
                "language_confidence": analysis.language_detection.confidence,
                "translated_content": analysis.translated_content,
                "legal_terminology": [
                    {
                        "original_term": term.original_term,
                        "translated_term": term.translated_term,
                        "confidence": term.confidence,
                        "context": term.context_legal_area
                    }
                    for term in analysis.legal_terminology
                ],
                "cultural_context": analysis.cultural_context,
                "jurisdictional_mapping": analysis.jurisdictional_mapping,
                "quality_metrics": analysis.quality_metrics,
                "warnings": analysis.warnings,
                "analysis_timestamp": datetime.now().isoformat()
            }
            
            processing_time = time.time() - start_time
            legal_latency.labels(operation='multilingual_processing').observe(processing_time)
            
            logger.info(f"Multilingual processing completed in {processing_time:.2f}s")
            return analysis_dict
            
        except Exception as e:
            logger.error(f"Multilingual processing failed: {e}")
            return {"error": str(e)}
    
    async def batch_phase1b_analysis(self, documents: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Phase 1B: Perform batch analysis using all Phase 1B capabilities.
        
        Args:
            documents: List of document configurations for analysis
            
        Returns:
            Comprehensive batch analysis results
        """
        if not PHASE_1B_AVAILABLE:
            return {"error": "Phase 1B capabilities not available"}
        
        try:
            legal_requests.labels(operation='batch_phase1b').inc()
            start_time = time.time()
            
            results = {
                "evidence_analysis": [],
                "precedent_matching": [],
                "document_summarization": [],
                "multilingual_processing": [],
                "summary": {
                    "total_documents": len(documents),
                    "processing_time": 0.0,
                    "capabilities_used": []
                }
            }
            
            for doc_config in documents:
                doc_type = doc_config.get('type', 'unknown')
                
                try:
                    if doc_type == 'evidence':
                        result = await self.analyze_evidence(
                            doc_config['path'],
                            doc_config.get('evidence_type', 'document'),
                            doc_config.get('source_info')
                        )
                        results["evidence_analysis"].append(result)
                        if 'evidence_analysis' not in results["summary"]["capabilities_used"]:
                            results["summary"]["capabilities_used"].append('evidence_analysis')
                    
                    elif doc_type == 'case':
                        result = await self.match_precedents(
                            doc_config['case_data'],
                            doc_config.get('max_results', 20)
                        )
                        results["precedent_matching"].append(result)
                        if 'precedent_matching' not in results["summary"]["capabilities_used"]:
                            results["summary"]["capabilities_used"].append('precedent_matching')
                    
                    elif doc_type == 'document':
                        result = await self.summarize_legal_document(
                            doc_config['path'],
                            doc_config.get('document_type', 'contract'),
                            doc_config.get('summary_level', 'standard'),
                            doc_config.get('summary_format', 'paragraph')
                        )
                        results["document_summarization"].append(result)
                        if 'document_summarization' not in results["summary"]["capabilities_used"]:
                            results["summary"]["capabilities_used"].append('document_summarization')
                    
                    elif doc_type == 'multilingual':
                        result = await self.process_multilingual_document(
                            doc_config['path'],
                            doc_config.get('target_language', 'en'),
                            doc_config.get('preserve_legal_terms', True)
                        )
                        results["multilingual_processing"].append(result)
                        if 'multilingual_processing' not in results["summary"]["capabilities_used"]:
                            results["summary"]["capabilities_used"].append('multilingual_processing')
                
                except Exception as e:
                    logger.error(f"Failed to process document {doc_config.get('path', 'unknown')}: {e}")
                    results["document_summarization"].append({"error": str(e)})
            
            processing_time = time.time() - start_time
            results["summary"]["processing_time"] = processing_time
            
            legal_latency.labels(operation='batch_phase1b').observe(processing_time)
            
            logger.info(f"Batch Phase 1B analysis completed in {processing_time:.2f}s")
            return results
            
        except Exception as e:
            logger.error(f"Batch Phase 1B analysis failed: {e}")
            return {"error": str(e)}
    
    def get_phase1b_capabilities(self) -> Dict[str, bool]:
        """
        Get status of Phase 1B capabilities.
        
        Returns:
            Dictionary indicating availability of each Phase 1B capability
        """
        return {
            "phase1b_available": PHASE_1B_AVAILABLE,
            "evidence_analysis": self.evidence_analyzer is not None,
            "precedent_matching": self.precedent_matcher is not None,
            "document_summarization": self.legal_summarizer is not None,
            "multilingual_processing": self.multilingual_processor is not None
        }

    # =============================================================================
    # Phase 1C: Advanced Features Methods
    # =============================================================================
    
    async def generate_legal_judgment(self,
                                    case_info: Dict[str, Any],
                                    legal_issues: List[str],
                                    facts: Dict[str, Any],
                                    evidence: List[Dict[str, Any]] = None,
                                    precedent_cases: List[Dict[str, Any]] = None,
                                    applicable_law: List[str] = None) -> Dict[str, Any]:
        """
        Phase 1C: Generate comprehensive legal judgment with reasoning.
        
        Args:
            case_info: Basic case information
            legal_issues: List of legal issues to resolve
            facts: Dictionary of factual findings
            evidence: List of evidence items
            precedent_cases: List of precedent cases
            applicable_law: List of applicable statutes and regulations
            
        Returns:
            Complete judgment with legal reasoning
        """
        if not PHASE_1C_AVAILABLE or not self.judgment_generator:
            return {"error": "Judgment generator not available"}
        
        try:
            legal_requests.labels(operation='judgment_generation').inc()
            start_time = time.time()
            
            # Generate judgment
            judgment = await self.judgment_generator.generate_judgment(
                case_info, legal_issues, facts, evidence, precedent_cases, applicable_law
            )
            
            # Format as opinion
            formatted_opinion = self.judgment_generator.format_judgment_opinion(judgment, "formal")
            
            processing_time = time.time() - start_time
            legal_latency.labels(operation='judgment_generation').observe(processing_time)
            
            logger.info(f"Legal judgment generated in {processing_time:.2f}s")
            
            return {
                "judgment_id": judgment.judgment_id,
                "case_name": judgment.case_name,
                "court_name": judgment.court_name,
                "judge_name": judgment.judge_name,
                "judgment_date": judgment.judgment_date.isoformat(),
                "judgment_type": judgment.judgment_type.value,
                "legal_issue": judgment.legal_issue,
                "holding": judgment.holding,
                "conclusion": judgment.conclusion.value,
                "reasoning_summary": judgment.reasoning.reasoning_chain[0] if judgment.reasoning.reasoning_chain else "",
                "precedent_citations": judgment.precedent_citations,
                "statutory_citations": judgment.statutory_citations,
                "remedy_ordered": judgment.remedy_ordered,
                "appeal_rights": judgment.appeal_rights,
                "costs_awarded": judgment.costs_awarded,
                "formatted_opinion": formatted_opinion,
                "processing_time": processing_time
            }
            
        except Exception as e:
            logger.error(f"Judgment generation failed: {e}")
            return {"error": str(e)}
    
    async def assess_legal_risk(self,
                              case_data: Dict[str, Any],
                              legal_context: Dict[str, Any],
                              factual_context: Dict[str, Any],
                              procedural_history: List[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Phase 1C: Assess legal risk and predict case outcomes.
        
        Args:
            case_data: Basic case information
            legal_context: Legal issues, precedents, applicable law
            factual_context: Facts, evidence, parties
            procedural_history: Procedural history and filings
            
        Returns:
            Comprehensive risk assessment
        """
        if not PHASE_1C_AVAILABLE or not self.risk_assessor:
            return {"error": "Risk assessor not available"}
        
        try:
            legal_requests.labels(operation='risk_assessment').inc()
            start_time = time.time()
            
            # Perform risk assessment
            assessment = await self.risk_assessor.assess_case_risk(
                case_data, legal_context, factual_context, procedural_history
            )
            
            # Generate risk report
            risk_report = self.risk_assessor.generate_risk_report(assessment)
            
            processing_time = time.time() - start_time
            legal_latency.labels(operation='risk_assessment').observe(processing_time)
            
            logger.info(f"Risk assessment completed in {processing_time:.2f}s")
            
            return {
                "assessment_id": assessment.case_id,
                "assessment_date": assessment.assessment_date.isoformat(),
                "overall_risk_level": assessment.overall_risk_level.value,
                "risk_score": assessment.risk_score,
                "outcome_prediction": {
                    "predicted_outcome": assessment.outcome_prediction.predicted_outcome.value,
                    "confidence_score": assessment.outcome_prediction.confidence_score,
                    "probability_distribution": assessment.outcome_prediction.probability_distribution
                },
                "settlement_probability": assessment.settlement_probability,
                "appeal_risk": assessment.appeal_risk.value,
                "complexity_assessment": assessment.complexity_assessment.value,
                "financial_exposure": assessment.financial_exposure,
                "strategic_recommendations": assessment.strategic_recommendations,
                "timeline_predictions": {
                    k: v.isoformat() if hasattr(v, 'isoformat') else str(v)
                    for k, v in assessment.timeline_predictions.items()
                },
                "risk_report": risk_report,
                "processing_time": processing_time
            }
            
        except Exception as e:
            logger.error(f"Risk assessment failed: {e}")
            return {"error": str(e)}
    
    async def search_legal_databases(self,
                                   query: str,
                                   database_types: List[str] = None,
                                   jurisdictions: List[str] = None,
                                   date_range: Tuple[str, str] = None,
                                   max_results: int = 50) -> Dict[str, Any]:
        """
        Phase 1C: Search across multiple legal databases.
        
        Args:
            query: Search query string
            database_types: Types of databases to search
            jurisdictions: Jurisdictions to filter by
            date_range: Date range filter (start, end)
            max_results: Maximum number of results
            
        Returns:
            Combined search results from databases
        """
        if not PHASE_1C_AVAILABLE or not self.legal_database_manager:
            return {"error": "Legal database manager not available"}
        
        try:
            legal_requests.labels(operation='database_search').inc()
            start_time = time.time()
            
            # Convert string enums to enum objects
            db_types = []
            if database_types:
                for db_type_str in database_types:
                    try:
                        db_types.append(DatabaseType(db_type_str))
                    except ValueError:
                        logger.warning(f"Unknown database type: {db_type_str}")
            
            jurisdictions_list = []
            if jurisdictions:
                for jurisdiction_str in jurisdictions:
                    try:
                        jurisdictions_list.append(Jurisdiction(jurisdiction_str))
                    except ValueError:
                        logger.warning(f"Unknown jurisdiction: {jurisdiction_str}")
            
            # Parse date range
            parsed_date_range = None
            if date_range and len(date_range) == 2:
                try:
                    from datetime import datetime
                    parsed_date_range = (
                        datetime.fromisoformat(date_range[0]),
                        datetime.fromisoformat(date_range[1])
                    )
                except ValueError:
                    logger.warning("Invalid date range format")
            
            # Perform search
            search_results = await self.legal_database_manager.search_databases(
                query=query,
                database_types=db_types,
                jurisdictions=jurisdictions_list,
                date_range=parsed_date_range,
                max_results=max_results
            )
            
            processing_time = time.time() - start_time
            legal_latency.labels(operation='database_search').observe(processing_time)
            
            logger.info(f"Database search completed in {processing_time:.2f}s")
            
            return {
                "total_results": search_results.total_results,
                "search_time": search_results.search_time,
                "query": search_results.query,
                "filters_applied": search_results.filters_applied,
                "database_sources": search_results.database_sources,
                "documents": [
                    {
                        "document_id": doc.document_id,
                        "title": doc.title,
                        "content": doc.content[:500] + "..." if len(doc.content) > 500 else doc.content,
                        "document_type": doc.document_type.value,
                        "jurisdiction": doc.jurisdiction.value,
                        "date": doc.date.isoformat(),
                        "citation": doc.citation,
                        "court": doc.court,
                        "relevance_score": doc.relevance_score,
                        "url": doc.url
                    }
                    for doc in search_results.documents
                ],
                "processing_time": processing_time
            }
            
        except Exception as e:
            logger.error(f"Database search failed: {e}")
            return {"error": str(e)}
    
    async def start_legal_research_session(self,
                                         client_name: str,
                                         case_name: str,
                                         legal_issue: str,
                                         jurisdiction: str,
                                         research_strategy: str = "",
                                         priority: str = "normal") -> Dict[str, Any]:
        """
        Phase 1C: Start real-time legal research session.
        
        Args:
            client_name: Client name or organization
            case_name: Name of the case
            legal_issue: Main legal issue to research
            jurisdiction: Jurisdiction (federal, state, international)
            research_strategy: Proposed research strategy
            priority: Research priority level
            
        Returns:
            Research session ID and initial information
        """
        if not PHASE_1C_AVAILABLE or not self.legal_researcher:
            return {"error": "Legal researcher not available"}
        
        try:
            # Convert priority string to enum
            try:
                priority_enum = ResearchPriority(priority.lower())
            except ValueError:
                priority_enum = ResearchPriority.NORMAL
            
            # Start research session
            session_id = await self.legal_researcher.start_research_session(
                client_name=client_name,
                case_name=case_name,
                legal_issue=legal_issue,
                jurisdiction=jurisdiction,
                research_strategy=research_strategy,
                priority=priority_enum
            )
            
            logger.info(f"Legal research session started: {session_id}")
            
            return {
                "session_id": session_id,
                "client_name": client_name,
                "case_name": case_name,
                "legal_issue": legal_issue,
                "jurisdiction": jurisdiction,
                "status": "initialized",
                "message": "Research session created successfully"
            }
            
        except Exception as e:
            logger.error(f"Research session creation failed: {e}")
            return {"error": str(e)}
    
    async def execute_research_task(self,
                                  session_id: str,
                                  research_type: str,
                                  query: str,
                                  description: str,
                                  priority: str = "normal") -> Dict[str, Any]:
        """
        Phase 1C: Execute research task within session.
        
        Args:
            session_id: ID of research session
            research_type: Type of research to perform
            query: Search query for research
            description: Description of research task
            priority: Priority level for task
            
        Returns:
            Research task results
        """
        if not PHASE_1C_AVAILABLE or not self.legal_researcher:
            return {"error": "Legal researcher not available"}
        
        try:
            # Convert enums
            try:
                research_type_enum = ResearchType(research_type.lower())
            except ValueError:
                research_type_enum = ResearchType.CASE_LAW_RESEARCH
            
            try:
                priority_enum = ResearchPriority(priority.lower())
            except ValueError:
                priority_enum = ResearchPriority.NORMAL
            
            # Add task to session
            task_id = await self.legal_researcher.add_research_task(
                session_id=session_id,
                research_type=research_type_enum,
                query=query,
                description=description,
                priority=priority_enum
            )
            
            # Execute the task
            results = await self.legal_researcher.execute_research_task(session_id, task_id)
            
            logger.info(f"Research task executed: {task_id}")
            
            return {
                "task_id": task_id,
                "session_id": session_id,
                "research_type": research_type,
                "query": query,
                "results": results,
                "status": "completed"
            }
            
        except Exception as e:
            logger.error(f"Research task execution failed: {e}")
            return {"error": str(e)}
    
    def get_phase1c_capabilities(self) -> Dict[str, bool]:
        """
        Get status of Phase 1C capabilities.
        
        Returns:
            Dictionary indicating availability of each Phase 1C capability
        """
        return {
            "phase1c_available": PHASE_1C_AVAILABLE,
            "judgment_generation": self.judgment_generator is not None,
            "risk_assessment": self.risk_assessor is not None,
            "legal_database_search": self.legal_database_manager is not None,
            "real_time_research": self.legal_researcher is not None
        }

# Main execution function
async def main():
    """Main function for Phase 1A and Phase 1B implementation.
    
    This function demonstrates the complete implementation of both:
    - Phase 1A: Foundation (Legal Dataset Collection, Model Selection, Fine-tuning)
    - Phase 1B: Legal Specialization (Evidence Analysis, Precedent Matching, Document Summarization, Multilingual Processing)
    """
    
    # Configuration
    config = {
        'data_dir': 'legal_data',
        'max_length': 512,
        'batch_size': 4,
        'learning_rate': 5e-5,
        'num_epochs': 3,
        'mlflow_uri': 'sqlite:///mlflow.db'
    }
    
    try:
        # Initialize the custom legal AI engine
        print("🚀 Initializing Custom Legal AI Engine - Phase 1A, 1B & 1C")
        engine = CustomLegalAIEngine(config)
        
        # Check Phase 1B capabilities
        print("\n📋 Checking Phase 1B capabilities...")
        phase1b_status = engine.get_phase1b_capabilities()
        for capability, available in phase1b_status.items():
            status = "✅" if available else "⚠️"
            print(f"{status} {capability}: {'Available' if available else 'Not Available'}")
        
        # Check Phase 1C capabilities
        print("\n🎯 Checking Phase 1C capabilities...")
        phase1c_status = engine.get_phase1c_capabilities()
        for capability, available in phase1c_status.items():
            status = "✅" if available else "⚠️"
            print(f"{status} {capability}: {'Available' if available else 'Not Available'}")
        
        # Phase 1A: Setup and train model
        print("\n🔧 Phase 1A: Setting up legal AI model...")
        model_config = {
            'priority': 'legal_accuracy',
            'specialization': 'legal_only',
            'max_memory': 16,
            'context_length': 512
        }
        await engine.setup_model(model_config)
        
        # Train model
        print("📚 Phase 1A: Training legal AI model...")
        training_config = {
            'eval_split': 0.2,
            'max_epochs': 3
        }
        metrics = await engine.train_legal_model(training_config)
        print(f"✅ Training completed! Metrics: {metrics}")
        
        # Test Phase 1A with sample legal documents
        print("\n🧪 Phase 1A: Testing legal document analysis...")
        test_documents = [
            "The plaintiff moves for summary judgment on the grounds that no genuine issue of material fact exists regarding the defendant's liability for breach of contract.",
            "The Supreme Court held that the defendant's actions constituted a violation of the Fourth Amendment, requiring suppression of the evidence.",
            "The regulation requires all financial institutions to implement enhanced due diligence procedures for high-risk customers.",
            "This academic paper examines the evolution of constitutional interpretation in the Supreme Court's recent decisions."
        ]
        
        for i, doc in enumerate(test_documents):
            print(f"\n--- Analysis {i+1} ---")
            result = await engine.analyze_legal_document(doc)
            print(f"Document Type: {result.get('document_type', 'Unknown')}")
            print(f"Confidence: {result.get('confidence', 0):.3f}")
            print(f"Complexity: {result.get('complexity_level', 'Unknown')}")
            print(f"Insights: {result.get('insights', [])[:2]}")
        
        # Phase 1B: Test specialized capabilities if available
        if phase1b_status['phase1b_available']:
            print("\n🎯 Phase 1B: Testing Legal Specialization Capabilities")
            
            # Create sample files for testing
            sample_contract = """
            EMPLOYMENT AGREEMENT
            
            This Agreement is entered into between ABC Corporation and John Smith.
            
            1. POSITION: Software Developer
            2. SALARY: $100,000 annually
            3. TERMINATION: 30 days notice required
            
            ABC Corporation       John Smith
            ___________________  ___________________
            """
            
            sample_case = {
                'case_id': 'test_case_001',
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
                'outcome': 'pending'
            }
            
            # Save sample files
            with open('legal_data/sample_contract.txt', 'w') as f:
                f.write(sample_contract)
            
            with open('legal_data/sample_case.json', 'w') as f:
                json.dump(sample_case, f)
            
            # Test evidence analysis
            if phase1b_status['evidence_analysis']:
                print("\n🔍 Testing Evidence Analysis...")
                evidence_result = await engine.analyze_evidence(
                    'legal_data/sample_contract.txt',
                    'document',
                    {'type': 'contract', 'reputation': 'good', 'credentials': True}
                )
                print(f"Evidence Analysis: {evidence_result.get('summary', 'N/A')}")
            
            # Test precedent matching
            if phase1b_status['precedent_matching']:
                print("\n⚖️ Testing Precedent Matching...")
                precedent_result = await engine.match_precedents(sample_case, max_results=5)
                print(f"Precedent Matches Found: {len(precedent_result.get('top_matches', []))}")
            
            # Test document summarization
            if phase1b_status['document_summarization']:
                print("\n📄 Testing Document Summarization...")
                summary_result = await engine.summarize_legal_document(
                    'legal_data/sample_contract.txt',
                    'contract',
                    'standard',
                    'structured'
                )
                print(f"Summary: {summary_result.get('executive_summary', 'N/A')[:100]}...")
            
            # Test multilingual processing
            if phase1b_status['multilingual_processing']:
                print("\n🌍 Testing Multilingual Processing...")
                multilingual_result = await engine.process_multilingual_document(
                    'legal_data/sample_contract.txt',
                    'es',  # Spanish
                    True
                )
                print(f"Language Detected: {multilingual_result.get('original_language', 'N/A')}")
        
        # Get performance metrics
        print("\n📊 Model Performance:")
        performance = await engine.get_model_performance()
        print(f"Training Metrics: {performance.get('training_metrics', {})}")
        
        # Export insights report
        print("\n📄 Exporting legal insights report...")
        batch_results = await engine.batch_analyze_documents(test_documents)
        report_path = await engine.export_legal_insights(
            batch_results, 
            'legal_data/phase1b_analysis_report.md'
        )
        print(f"Report saved to: {report_path}")
        
        print("\n🎉 Complete Implementation Finished!")
        print("✅ Phase 1A: Foundation - Legal dataset collection, model selection, fine-tuning")
        if phase1b_status['phase1b_available']:
            print("✅ Phase 1B: Legal Specialization - Evidence analysis, precedent matching, document summarization, multilingual processing")
        else:
            print("⚠️ Phase 1B: Legal Specialization - Not available (modules not found)")
        
        if phase1c_status['phase1c_available']:
            print("✅ Phase 1C: Advanced Features - Judgment generation, risk assessment, legal database integration, real-time research")
        else:
            print("⚠️ Phase 1C: Advanced Features - Not available (modules not found)")
        
        return True
        
        return True
        
    except Exception as e:
        logger.error(f"Phase 1A implementation failed: {e}")
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    asyncio.run(main())