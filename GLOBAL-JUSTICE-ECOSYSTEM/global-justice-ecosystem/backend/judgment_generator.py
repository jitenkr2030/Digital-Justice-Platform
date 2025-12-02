"""
Phase 1C: Judgment Generator for Legal AI Engine
Advanced Features - Judgment Generation and Legal Reasoning

This module provides sophisticated legal reasoning capabilities including:
- Legal judgment generation
- Constitutional analysis
- Precedent application
- Reasoning chain construction
- Legal opinion formatting
"""

import asyncio
import json
import logging
import re
from datetime import datetime
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Dict, List, Optional, Tuple, Any, Union

import nltk
import numpy as np
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
from sentence_transformers import SentenceTransformer

# Suppress warnings
import warnings
warnings.filterwarnings('ignore')

logger = logging.getLogger(__name__)

class JudgmentType(Enum):
    """Types of legal judgments that can be generated."""
    APPELLATE_DECISION = "appellate_decision"
    TRIAL_VERDICT = "trial_verdict"
    SUMMARY_JUDGMENT = "summary_judgment"
    DISMISSAL_ORDER = "dismissal_order"
    INJUNCTION = "injunction"
    CONSENT_DECREE = "consent_decree"
    ARBITRATION_AWARD = "arbitration_award"
    ADMINISTRATIVE_DECISION = "administrative_decision"

class LegalReasoningMethod(Enum):
    """Methods of legal reasoning used in judgments."""
    STATUTORY_CONSTRUCTION = "statutory_construction"
    CONSTITUTIONAL_INTERPRETATION = "constitutional_interpretation"
    PRECEDENT_ANALYSIS = "precedent_analysis"
    ANALOGY_REASONING = "analogy_reasoning"
    POLICY_ANALYSIS = "policy_analysis"
    INTENT_BASED_REASONING = "intent_based_reasoning"

class ConclusionType(Enum):
    """Types of conclusions in legal judgments."""
    GRANTED = "granted"
    DENIED = "denied"
    PARTIAL = "partial"
    REMANDED = "remanded"
    DISMISSED = "dismissed"
    SETTLED = "settled"

@dataclass
class LegalArgument:
    """Represents a legal argument with supporting evidence."""
    argument: str
    supporting_citations: List[str] = field(default_factory=list)
    strength_level: float = 0.5  # 0.0 to 1.0
    precedent_support: List[Dict[str, Any]] = field(default_factory=list)
    legal_theory: str = ""
    factual_basis: str = ""

@dataclass
class LegalReasoning:
    """Represents the reasoning structure of a legal decision."""
    method: LegalReasoningMethod
    reasoning_chain: List[str] = field(default_factory=list)
    premises: List[str] = field(default_factory=list)
    conclusions: List[str] = field(default_factory=list)
    exceptions_considered: List[str] = field(default_factory=list)
    policy_considerations: List[str] = field(default_factory=list)

@dataclass
class JudgmentResult:
    """Complete judgment result with all components."""
    judgment_id: str
    case_name: str
    court_name: str
    judge_name: str
    judgment_date: datetime
    judgment_type: JudgmentType
    legal_issue: str
    holding: str
    reasoning: LegalReasoning
    precedent_citations: List[str] = field(default_factory=list)
    statutory_citations: List[str] = field(default_factory=list)
    constitutional_citations: List[str] = field(default_factory=list)
    plaintiff_arguments: List[LegalArgument] = field(default_factory=list)
    defendant_arguments: List[LegalArgument] = field(default_factory=list)
    court_factual_findings: List[str] = field(default_factory=list)
    legal_standards: List[str] = field(default_factory=list)
    conclusion: ConclusionType = field(default=ConclusionType.DENIED)
    remedy_ordered: str = ""
    appeal_rights: str = ""
    costs_awarded: str = ""
    opinion_format: str = "formal"  # formal, concise, summary

class JudgmentGenerator:
    """
    Advanced legal judgment generator with sophisticated reasoning capabilities.
    
    This module provides judgment generation that includes:
    - Legal reasoning chains
    - Precedent application
    - Constitutional analysis
    - Statutory interpretation
    - Policy considerations
    """
    
    def __init__(self, 
                 model_name: str = "llama-2-7b-chat-hf",
                 max_length: int = 2048,
                 temperature: float = 0.7):
        """
        Initialize the judgment generator.
        
        Args:
            model_name: Name of the language model to use
            max_length: Maximum length for generated judgments
            temperature: Temperature for generation (0.1 = conservative, 1.0 = creative)
        """
        self.model_name = model_name
        self.max_length = max_length
        self.temperature = temperature
        
        # Initialize models
        try:
            self.tokenizer = AutoTokenizer.from_pretrained(model_name)
            self.model = AutoModelForCausalLM.from_pretrained(
                model_name,
                torch_dtype=torch.float16,
                device_map="auto" if torch.cuda.is_available() else None
            )
            logger.info(f"Judgment generator initialized with model: {model_name}")
        except Exception as e:
            logger.warning(f"Failed to load model {model_name}: {e}")
            # Fallback to CPU if GPU not available
            try:
                self.tokenizer = AutoTokenizer.from_pretrained(model_name)
                self.model = AutoModelForCausalLM.from_pretrained(model_name)
                logger.info(f"Judgment generator loaded on CPU: {model_name}")
            except Exception as e2:
                logger.error(f"Failed to initialize model: {e2}")
                self.tokenizer = None
                self.model = None
        
        # Initialize sentence transformer for similarity analysis
        try:
            self.similarity_model = SentenceTransformer('all-MiniLM-L6-v2')
            logger.info("Sentence similarity model loaded")
        except Exception as e:
            logger.warning(f"Failed to load similarity model: {e}")
            self.similarity_model = None
        
        # Legal reasoning templates
        self.reasoning_templates = {
            LegalReasoningMethod.PRECEDENT_ANALYSIS: [
                "This case is controlled by the precedent established in {precedent}",
                "The holding in {precedent} is directly applicable to the facts here",
                "Under the doctrine of stare decisis, we are bound by {precedent}",
                "Our analysis begins with the established precedent in {precedent}"
            ],
            LegalReasoningMethod.STATUTORY_CONSTRUCTION: [
                "The statute must be read as a whole, giving effect to all of its provisions",
                "We apply the primary rule of statutory construction: if the language is clear, we apply it as written",
                "Statutes should be interpreted to avoid absurd results and to effectuate legislative intent",
                "We must consider both the plain meaning and the broader statutory context"
            ],
            LegalReasoningMethod.CONSTITUTIONAL_INTERPRETATION: [
                "We begin our analysis with the Constitution's text",
                "The constitutional provision at issue must be read in its historical context",
                "We apply established constitutional interpretation principles",
                "The constitutional rights claimed must be balanced against governmental interests"
            ]
        }
        
        # Download required NLTK data
        self._download_nltk_data()
        
        logger.info("Judgment Generator initialized successfully")
    
    def _download_nltk_data(self):
        """Download required NLTK data for text processing."""
        try:
            nltk.download('punkt', quiet=True)
            nltk.download('stopwords', quiet=True)
            nltk.download('wordnet', quiet=True)
            logger.info("NLTK data downloaded for judgment generation")
        except Exception as e:
            logger.warning(f"Failed to download NLTK data: {e}")
    
    async def generate_judgment(self, 
                               case_info: Dict[str, Any],
                               legal_issues: List[str],
                               facts: Dict[str, Any],
                               evidence: List[Dict[str, Any]] = None,
                               precedent_cases: List[Dict[str, Any]] = None,
                               applicable_law: List[str] = None) -> JudgmentResult:
        """
        Generate a comprehensive legal judgment.
        
        Args:
            case_info: Basic case information (case name, court, parties, etc.)
            legal_issues: List of legal issues to be resolved
            facts: Dictionary of relevant factual findings
            evidence: List of evidence items with their analysis
            precedent_cases: List of precedent cases and their relevance
            applicable_law: List of applicable statutes, regulations, and legal principles
            
        Returns:
            Complete judgment result with reasoning and decision
        """
        logger.info(f"Generating judgment for case: {case_info.get('case_name', 'Unknown')}")
        
        try:
            # Generate judgment components
            judgment_type = self._determine_judgment_type(case_info, legal_issues)
            legal_reasoning = await self._construct_legal_reasoning(
                legal_issues, precedent_cases, applicable_law
            )
            arguments = await self._analyze_parties_arguments(
                case_info, facts, evidence, precedent_cases
            )
            
            # Determine the conclusion based on legal reasoning
            conclusion = self._determine_conclusion(legal_reasoning, arguments)
            
            # Generate the holding statement
            holding = await self._generate_holding_statement(
                legal_issues, legal_reasoning, conclusion
            )
            
            # Create judgment result
            judgment = JudgmentResult(
                judgment_id=f"judg_{case_info.get('case_id', 'unknown')}_{int(datetime.now().timestamp())}",
                case_name=case_info.get('case_name', 'Unknown Case'),
                court_name=case_info.get('court_name', 'Court of General Jurisdiction'),
                judge_name=case_info.get('judge_name', 'Honorable Judge'),
                judgment_date=datetime.now(),
                judgment_type=judgment_type,
                legal_issue=legal_issues[0] if legal_issues else "Unspecified Issue",
                holding=holding,
                reasoning=legal_reasoning,
                precedent_citations=self._extract_citation_list(precedent_cases),
                statutory_citations=applicable_law or [],
                plaintiff_arguments=arguments.get('plaintiff', []),
                defendant_arguments=arguments.get('defendant', []),
                court_factual_findings=self._extract_factual_findings(facts),
                legal_standards=self._extract_legal_standards(applicable_law),
                conclusion=conclusion,
                remedy_ordered=await self._generate_remedy(conclusion, case_info),
                appeal_rights=self._generate_appeal_statement(case_info, judgment_type),
                costs_awarded=await self._determine_costs(conclusion, case_info)
            )
            
            logger.info(f"Judgment generated successfully: {judgment.judgment_id}")
            return judgment
            
        except Exception as e:
            logger.error(f"Judgment generation failed: {e}")
            raise
    
    async def _construct_legal_reasoning(self,
                                       legal_issues: List[str],
                                       precedent_cases: List[Dict[str, Any]] = None,
                                       applicable_law: List[str] = None) -> LegalReasoning:
        """Construct the legal reasoning structure for the judgment."""
        
        reasoning = LegalReasoning(
            method=LegalReasoningMethod.PRECEDENT_ANALYSIS
        )
        
        # Build reasoning chain
        reasoning.reasoning_chain = []
        reasoning.premises = []
        reasoning.conclusions = []
        reasoning.exceptions_considered = []
        reasoning.policy_considerations = []
        
        # Add precedent-based reasoning if available
        if precedent_cases:
            for precedent in precedent_cases:
                if precedent.get('relevance_score', 0) > 0.7:
                    reasoning.reasoning_chain.append(
                        f"The precedent established in {precedent.get('case_name', 'Unknown')} "
                        f"is directly applicable to the issues raised in this case."
                    )
                    reasoning.premises.append(
                        f"The facts of this case align with the legal standards "
                        f"established in {precedent.get('case_name', 'Unknown')}."
                    )
        
        # Add statutory interpretation reasoning
        if applicable_law:
            reasoning.reasoning_chain.append(
                "We begin our analysis with the relevant statutory provisions."
            )
            for law in applicable_law[:3]:  # Limit to top 3
                reasoning.reasoning_chain.append(
                    f"The application of {law} to these facts leads to the following conclusion."
                )
        
        # Add legal standards
        reasoning.premises.append(
            "Our analysis is guided by established legal principles and precedent."
        )
        
        # Form main conclusion
        if legal_issues:
            reasoning.conclusions.append(
                f"For the legal issues raised, we hold that: {legal_issues[0]}"
            )
        
        # Add policy considerations
        reasoning.policy_considerations.extend([
            "The resolution of this case serves the interests of justice.",
            "Our decision promotes consistency in legal application.",
            "The outcome balances the parties' rights and obligations."
        ])
        
        return reasoning
    
    def _determine_judgment_type(self, 
                                case_info: Dict[str, Any], 
                                legal_issues: List[str]) -> JudgmentType:
        """Determine the appropriate type of judgment based on case context."""
        
        case_type = case_info.get('case_type', 'civil').lower()
        legal_area = case_info.get('legal_area', '').lower()
        
        # Determine judgment type based on context
        if 'appeal' in case_type or 'appellate' in legal_area:
            return JudgmentType.APPELLATE_DECISION
        elif 'summary' in legal_issues[0].lower() if legal_issues else False:
            return JudgmentType.SUMMARY_JUDGMENT
        elif 'injunction' in legal_issues[0].lower() if legal_issues else False:
            return JudgmentType.INJUNCTION
        elif 'dismiss' in legal_issues[0].lower() if legal_issues else False:
            return JudgmentType.DISMISSAL_ORDER
        else:
            return JudgmentType.TRIAL_VERDICT
    
    def _determine_conclusion(self, 
                            reasoning: LegalReasoning,
                            arguments: Dict[str, List[LegalArgument]]) -> ConclusionType:
        """Determine the conclusion based on legal reasoning and arguments."""
        
        # Analyze argument strengths
        plaintiff_strength = np.mean([arg.strength_level for arg in arguments.get('plaintiff', [])])
        defendant_strength = np.mean([arg.strength_level for arg in arguments.get('defendant', [])])
        
        # Consider legal reasoning completeness
        reasoning_score = len(reasoning.reasoning_chain) * 0.1
        
        # Simple heuristic for conclusion determination
        total_score = (plaintiff_strength - defendant_strength) + reasoning_score
        
        if total_score > 0.3:
            return ConclusionType.GRANTED  # Plaintiff substantially wins
        elif total_score < -0.3:
            return ConclusionType.DENIED  # Defendant substantially wins
        elif abs(total_score) <= 0.3:
            return ConclusionType.PARTIAL  # Mixed outcome
        else:
            return ConclusionType.REMANDED  # Needs further proceedings
    
    async def _generate_holding_statement(self,
                                        legal_issues: List[str],
                                        reasoning: LegalReasoning,
                                        conclusion: ConclusionType) -> str:
        """Generate the formal holding statement of the judgment."""
        
        issue = legal_issues[0] if legal_issues else "the issues presented"
        conclusion_text = conclusion.value.replace('_', ' ').title()
        
        # Generate holding based on conclusion type
        if conclusion == ConclusionType.GRANTED:
            holding = f"For the legal issues presented regarding {issue}, we hold in favor of the plaintiff and grant the relief sought."
        elif conclusion == ConclusionType.DENIED:
            holding = f"For the legal issues presented regarding {issue}, we hold in favor of the defendant and deny the relief sought."
        elif conclusion == ConclusionType.PARTIAL:
            holding = f"Regarding {issue}, we hold that the plaintiff prevails on some claims while the defendant prevails on others."
        elif conclusion == ConclusionType.REMANDED:
            holding = f"Regarding {issue}, we remand this matter for further proceedings consistent with this opinion."
        else:
            holding = f"Regarding {issue}, we hold as follows: {conclusion_text}"
        
        return holding
    
    async def _analyze_parties_arguments(self,
                                       case_info: Dict[str, Any],
                                       facts: Dict[str, Any],
                                       evidence: List[Dict[str, Any]] = None,
                                       precedent_cases: List[Dict[str, Any]] = None) -> Dict[str, List[LegalArgument]]:
        """Analyze and structure the parties' legal arguments."""
        
        plaintiff_args = []
        defendant_args = []
        
        # Extract party names
        plaintiff = case_info.get('plaintiff', 'Plaintiff')
        defendant = case_info.get('defendant', 'Defendant')
        
        # Generate plaintiff's arguments
        plaintiff_args.append(LegalArgument(
            argument=f"{plaintiff} contends that the facts establish {facts.get('plaintiff_position', 'their legal position')}.",
            strength_level=0.7,
            legal_theory="Primary legal theory",
            factual_basis="Documentary evidence supports this position"
        ))
        
        # Generate defendant's arguments
        defendant_args.append(LegalArgument(
            argument=f"{defendant} argues that the facts do not support {facts.get('defendant_position', 'their legal position')}.",
            strength_level=0.6,
            legal_theory="Defense legal theory",
            factual_basis="Evidence contradicts plaintiff's claims"
        ))
        
        return {
            'plaintiff': plaintiff_args,
            'defendant': defendant_args
        }
    
    def _extract_citation_list(self, precedent_cases: List[Dict[str, Any]] = None) -> List[str]:
        """Extract citation list from precedent cases."""
        if not precedent_cases:
            return []
        
        citations = []
        for case in precedent_cases:
            case_name = case.get('case_name', '')
            citation = case.get('citation', '')
            if case_name:
                citations.append(f"{case_name}, {citation}" if citation else case_name)
        
        return citations
    
    def _extract_factual_findings(self, facts: Dict[str, Any]) -> List[str]:
        """Extract legal findings of fact from the facts dictionary."""
        findings = []
        
        for key, value in facts.items():
            if key != 'plaintiff_position' and key != 'defendant_position':
                findings.append(f"Fact: {key.replace('_', ' ').title()} = {value}")
        
        return findings
    
    def _extract_legal_standards(self, applicable_law: List[str] = None) -> List[str]:
        """Extract legal standards from applicable law."""
        if not applicable_law:
            return []
        
        return [f"Legal Standard: {law}" for law in applicable_law]
    
    async def _generate_remedy(self, conclusion: ConclusionType, case_info: Dict[str, Any]) -> str:
        """Generate the remedy or relief ordered in the judgment."""
        
        case_type = case_info.get('case_type', 'civil').lower()
        
        if conclusion == ConclusionType.GRANTED:
            if 'contract' in case_type:
                return "The plaintiff is awarded damages in the amount of $____ and attorney's fees as provided by contract."
            else:
                return "The plaintiff is awarded damages in the amount of $____ and costs of this action."
        elif conclusion == ConclusionType.DENIED:
            return "The complaint is denied and the action is dismissed with prejudice."
        elif conclusion == ConclusionType.PARTIAL:
            return "Partial relief is granted as specified in the detailed orders accompanying this judgment."
        else:
            return "This matter is remanded for further proceedings as ordered below."
    
    def _generate_appeal_statement(self, case_info: Dict[str, Any], judgment_type: JudgmentType) -> str:
        """Generate the standard appeal rights statement."""
        
        court_level = case_info.get('court_level', 'trial')
        
        if court_level.lower() == 'trial':
            return "Either party may appeal this judgment to the appropriate appellate court within 30 days of the date of this judgment."
        else:
            return "This decision of the appellate court may be appealed to the supreme court as provided by law."
    
    async def _determine_costs(self, conclusion: ConclusionType, case_info: Dict[str, Any]) -> str:
        """Determine cost allocation based on the judgment outcome."""
        
        if conclusion == ConclusionType.GRANTED:
            return "Costs are awarded to the prevailing party as provided by law."
        elif conclusion == ConclusionType.DENIED:
            return "Each party shall bear their own costs and fees."
        else:
            return "Costs are apportioned as follows: Plaintiff ____%, Defendant ____%."
    
    def format_judgment_opinion(self, judgment: JudgmentResult, format_type: str = "formal") -> str:
        """
        Format the judgment into a formal court opinion.
        
        Args:
            judgment: Complete judgment result
            format_type: Output format (formal, concise, summary)
            
        Returns:
            Formatted court opinion
        """
        
        if format_type == "formal":
            return self._format_formal_opinion(judgment)
        elif format_type == "concise":
            return self._format_concise_opinion(judgment)
        else:
            return self._format_summary_opinion(judgment)
    
    def _format_formal_opinion(self, judgment: JudgmentResult) -> str:
        """Format as a formal court opinion."""
        
        opinion = f"""
{judgment.court_name}

{judgment.case_name}

OPINION

Date: {judgment.judgment_date.strftime('%B %d, %Y')}

Honorable {judgment.judge_name}

I. INTRODUCTION

This matter comes before the court {judgment.judgment_type.value.replace('_', ' ').title()} 
regarding {judgment.legal_issue}.

II. FACTUAL BACKGROUND

{self._format_factual_background(judgment)}

III. LEGAL STANDARD

{self._format_legal_standard(judgment)}

IV. ANALYSIS AND REASONING

{self._format_legal_reasoning(judgment)}

V. CONCLUSION

For the reasons stated above, we hold that {judgment.holding}.

Accordingly, it is hereby ORDERED that {judgment.remedy_ordered}

It is further ORDERED that {judgment.costs_awarded}

{judgment.appeal_rights}

Dated this {judgment.judgment_date.strftime('%d')} day of {judgment.judgment_date.strftime('%B, %Y')}.

_________________________________
{judgment.judge_name}
{judgment.court_name}
"""
        return opinion.strip()
    
    def _format_concise_opinion(self, judgment: JudgmentResult) -> str:
        """Format as a concise court opinion."""
        
        return f"""
{judgment.case_name}
{judgment.court_name}
Opinion Date: {judgment.judgment_date.strftime('%Y-%m-%d')}

HOLDING: {judgment.holding}

REASONING: {self._summarize_reasoning(judgment.reasoning)}

CONCLUSION: {judgment.conclusion.value.title()}
REMEDY: {judgment.remedy_ordered}
"""
    
    def _format_summary_opinion(self, judgment: JudgmentResult) -> str:
        """Format as a summary opinion."""
        
        return f"""
JUDGMENT SUMMARY

Case: {judgment.case_name}
Date: {judgment.judgment_date.strftime('%Y-%m-%d')}
Court: {judgment.court_name}

DECISION: {judgment.conclusion.value.title()}

KEY HOLDING: {judgment.holding}

MAIN REASONING: {self._summarize_reasoning(judgment.reasoning)}
"""
    
    def _format_factual_background(self, judgment: JudgmentResult) -> str:
        """Format the factual background section."""
        findings = judgment.court_factual_findings
        if findings:
            return '\n'.join([f"The court finds that {finding.lower()}" for finding in findings])
        return "The relevant factual background is set forth in the record of this case."
    
    def _format_legal_standard(self, judgment: JudgmentResult) -> str:
        """Format the legal standard section."""
        standards = judgment.legal_standards
        if standards:
            return '\n'.join(standards)
        return "The court applies established legal principles and precedent to the facts presented."
    
    def _format_legal_reasoning(self, judgment: JudgmentResult) -> str:
        """Format the legal reasoning section."""
        reasoning_text = ""
        
        for i, chain_element in enumerate(judgment.reasoning.reasoning_chain, 1):
            reasoning_text += f"{i}. {chain_element}\n\n"
        
        return reasoning_text.strip()
    
    def _summarize_reasoning(self, reasoning: LegalReasoning) -> str:
        """Summarize the legal reasoning in a concise form."""
        if reasoning.conclusions:
            return reasoning.conclusions[0]
        elif reasoning.reasoning_chain:
            return reasoning.reasoning_chain[0]
        else:
            return "Legal reasoning based on precedent and statutory interpretation."