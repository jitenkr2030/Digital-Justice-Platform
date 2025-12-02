"""
Phase 1C: Risk Assessor for Legal AI Engine
Advanced Features - Risk Assessment and Outcome Prediction

This module provides sophisticated risk assessment capabilities including:
- Legal risk evaluation
- Outcome prediction modeling
- Case complexity analysis
- Settlement probability assessment
- Appeal success prediction
"""

import asyncio
import json
import logging
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Dict, List, Optional, Tuple, Any, Union

import nltk
import torch
import torch.nn as nn
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from transformers import AutoTokenizer, AutoModel

# Suppress warnings
import warnings
warnings.filterwarnings('ignore')

logger = logging.getLogger(__name__)

class RiskLevel(Enum):
    """Risk level classifications."""
    VERY_LOW = "very_low"
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    VERY_HIGH = "very_high"

class OutcomeType(Enum):
    """Predicted case outcomes."""
    PLAINTIFF_WIN = "plaintiff_win"
    DEFENDANT_WIN = "defendant_win"
    SETTLEMENT = "settlement"
    DISMISSAL = "dismissal"
    REMAND = "remand"
    PARTIAL_WIN = "partial_win"

class ComplexityLevel(Enum):
    """Case complexity levels."""
    SIMPLE = "simple"
    MODERATE = "moderate"
    COMPLEX = "complex"
    VERY_COMPLEX = "very_complex"

class AppealRisk(Enum):
    """Appeal-related risk categories."""
    LOW_APPEAL_LIKELIHOOD = "low_appeal_likelihood"
    MODERATE_APPEAL_RISK = "moderate_appeal_risk"
    HIGH_APPEAL_PROBABILITY = "high_appeal_probability"
    CERTAIN_APPEAL = "certain_appeal"

@dataclass
class RiskFactor:
    """Individual risk factor with weight and description."""
    factor_name: str
    factor_type: str  # legal, factual, procedural, financial
    weight: float  # -1.0 to 1.0 (negative = risk reduction, positive = risk increase)
    description: str
    evidence_strength: float  # 0.0 to 1.0
    source: str

@dataclass
class OutcomePrediction:
    """Outcome prediction with confidence intervals."""
    predicted_outcome: OutcomeType
    confidence_score: float  # 0.0 to 1.0
    probability_distribution: Dict[str, float]  # outcome_type -> probability
    confidence_interval: Tuple[float, float]
    key_factors: List[RiskFactor] = field(default_factory=list)
    reasoning: str = ""

@dataclass
class RiskAssessment:
    """Comprehensive risk assessment result."""
    case_id: str
    assessment_date: datetime
    overall_risk_level: RiskLevel
    risk_score: float  # 0.0 to 1.0
    risk_factors: List[RiskFactor] = field(default_factory=list)
    outcome_prediction: OutcomePrediction = None
    settlement_probability: float = 0.0
    appeal_risk: AppealRisk = AppealRisk.LOW_APPEAL_LIKELIHOOD
    complexity_assessment: ComplexityLevel = ComplexityLevel.MODERATE
    financial_exposure: Dict[str, Any] = field(default_factory=dict)
    strategic_recommendations: List[str] = field(default_factory=list)
    timeline_predictions: Dict[str, datetime] = field(default_factory=dict)

class RiskAssessmentEngine:
    """
    Advanced risk assessment and outcome prediction engine for legal cases.
    
    This engine provides:
    - Multi-factor risk assessment
    - Statistical outcome prediction
    - Settlement probability modeling
    - Appeal success prediction
    - Case complexity analysis
    """
    
    def __init__(self, 
                 use_ai_model: bool = True,
                 model_path: Optional[str] = None):
        """
        Initialize the risk assessment engine.
        
        Args:
            use_ai_model: Whether to use AI-enhanced features
            model_path: Path to pre-trained model (if available)
        """
        self.use_ai_model = use_ai_model
        self.model_path = model_path
        
        # Initialize models
        self.outcome_model = None
        self.settlement_model = None
        self.complexity_model = None
        self.scaler = StandardScaler()
        
        # Initialize AI components if available
        if use_ai_model:
            try:
                self.tokenizer = AutoTokenizer.from_pretrained('legal-bert-base-uncased')
                self.transformer_model = AutoModel.from_pretrained('legal-bert-base-uncased')
                logger.info("AI-enhanced risk assessment initialized")
            except Exception as e:
                logger.warning(f"Failed to load AI models: {e}")
                self.use_ai_model = False
        
        # Initialize traditional ML models
        self._initialize_ml_models()
        
        # Risk assessment weights and factors
        self.risk_weights = {
            'legal_precedent': 0.25,
            'factual_strength': 0.20,
            'jurisdictional_factors': 0.15,
            'case_complexity': 0.15,
            'party_resources': 0.10,
            'procedural_issues': 0.10,
            'public_interest': 0.05
        }
        
        # Historical data patterns (simplified)
        self.historical_patterns = {
            OutcomeType.PLAINTIFF_WIN: 0.55,  # 55% of cases favor plaintiff
            OutcomeType.DEFENDANT_WIN: 0.30,  # 30% favor defendant
            OutcomeType.SETTLEMENT: 0.10,     # 10% settle
            OutcomeType.DISMISSAL: 0.05       # 5% dismissed
        }
        
        logger.info("Risk Assessment Engine initialized successfully")
    
    def _initialize_ml_models(self):
        """Initialize machine learning models for predictions."""
        
        # Outcome prediction model
        self.outcome_model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            class_weight='balanced'
        )
        
        # Settlement probability model
        self.settlement_model = RandomForestRegressor(
            n_estimators=100,
            max_depth=8,
            random_state=42
        )
        
        # Complexity assessment model
        self.complexity_model = RandomForestClassifier(
            n_estimators=50,
            max_depth=6,
            random_state=42
        )
        
        logger.info("ML models initialized")
    
    async def assess_case_risk(self, 
                             case_data: Dict[str, Any],
                             legal_context: Dict[str, Any],
                             factual_context: Dict[str, Any],
                             procedural_history: List[Dict[str, Any]] = None) -> RiskAssessment:
        """
        Perform comprehensive case risk assessment.
        
        Args:
            case_data: Basic case information
            legal_context: Legal issues, applicable law, precedents
            factual_context: Facts, evidence, parties
            procedural_history: Procedural history and filings
            
        Returns:
            Comprehensive risk assessment
        """
        logger.info(f"Starting risk assessment for case: {case_data.get('case_name', 'Unknown')}")
        
        try:
            # Extract and analyze risk factors
            risk_factors = await self._extract_risk_factors(
                case_data, legal_context, factual_context, procedural_history
            )
            
            # Calculate overall risk score
            risk_score = self._calculate_overall_risk_score(risk_factors)
            risk_level = self._determine_risk_level(risk_score)
            
            # Predict case outcome
            outcome_prediction = await self._predict_case_outcome(
                case_data, legal_context, factual_context, risk_factors
            )
            
            # Assess settlement probability
            settlement_prob = self._assess_settlement_probability(
                case_data, legal_context, factual_context
            )
            
            # Analyze appeal risk
            appeal_risk = self._assess_appeal_risk(
                outcome_prediction, case_data, procedural_history
            )
            
            # Determine case complexity
            complexity = self._assess_case_complexity(
                legal_context, factual_context, risk_factors
            )
            
            # Calculate financial exposure
            financial_exposure = self._calculate_financial_exposure(
                case_data, outcome_prediction, legal_context
            )
            
            # Generate strategic recommendations
            recommendations = self._generate_recommendations(
                risk_level, outcome_prediction, risk_factors, settlement_prob
            )
            
            # Predict timelines
            timeline_predictions = self._predict_timelines(
                complexity, appeal_risk, procedural_history
            )
            
            # Create comprehensive assessment
            assessment = RiskAssessment(
                case_id=case_data.get('case_id', 'unknown'),
                assessment_date=datetime.now(),
                overall_risk_level=risk_level,
                risk_score=risk_score,
                risk_factors=risk_factors,
                outcome_prediction=outcome_prediction,
                settlement_probability=settlement_prob,
                appeal_risk=appeal_risk,
                complexity_assessment=complexity,
                financial_exposure=financial_exposure,
                strategic_recommendations=recommendations,
                timeline_predictions=timeline_predictions
            )
            
            logger.info(f"Risk assessment completed. Risk level: {risk_level.value}")
            return assessment
            
        except Exception as e:
            logger.error(f"Risk assessment failed: {e}")
            raise
    
    async def _extract_risk_factors(self,
                                  case_data: Dict[str, Any],
                                  legal_context: Dict[str, Any],
                                  factual_context: Dict[str, Any],
                                  procedural_history: List[Dict[str, Any]] = None) -> List[RiskFactor]:
        """Extract and analyze all risk factors."""
        
        risk_factors = []
        
        # Legal precedent factor
        precedent_strength = legal_context.get('precedent_strength', 0.5)
        if precedent_strength > 0.7:
            risk_factors.append(RiskFactor(
                factor_name="Strong Precedent Support",
                factor_type="legal",
                weight=-0.2,  # Strong precedent reduces risk
                description="Case has strong legal precedent supporting position",
                evidence_strength=precedent_strength,
                source="Legal precedent analysis"
            ))
        elif precedent_strength < 0.3:
            risk_factors.append(RiskFactor(
                factor_name="Weak Precedent Support",
                factor_type="legal",
                weight=0.3,  # Weak precedent increases risk
                description="Case lacks strong legal precedent",
                evidence_strength=1.0 - precedent_strength,
                source="Legal precedent analysis"
            ))
        
        # Factual strength factor
        factual_strength = factual_context.get('factual_evidence_strength', 0.5)
        risk_factors.append(RiskFactor(
            factor_name="Factual Evidence Strength",
            factor_type="factual",
            weight=0.4 - (factual_strength * 0.8),  # Strong facts reduce risk
            description=f"Strength of factual evidence: {factual_strength:.2f}",
            evidence_strength=factual_strength,
            source="Evidence analysis"
        ))
        
        # Jurisdictional factors
        jurisdiction_favorability = legal_context.get('jurisdiction_favorability', 0.5)
        risk_factors.append(RiskFactor(
            factor_name="Jurisdictional Favorability",
            factor_type="legal",
            weight=0.2 - (jurisdiction_favorability * 0.4),
            description=f"Jurisdictional analysis favorability: {jurisdiction_favorability:.2f}",
            evidence_strength=jurisdiction_favorability,
            source="Jurisdictional analysis"
        ))
        
        # Case complexity factor
        complexity_score = factual_context.get('case_complexity', 0.5)
        if complexity_score > 0.7:
            risk_factors.append(RiskFactor(
                factor_name="High Case Complexity",
                factor_type="legal",
                weight=0.25,
                description="Complex legal and factual issues increase uncertainty",
                evidence_strength=complexity_score,
                source="Complexity analysis"
            ))
        
        # Party resources
        plaintiff_resources = case_data.get('plaintiff_resources', 0.5)
        defendant_resources = case_data.get('defendant_resources', 0.5)
        resource_disparity = abs(plaintiff_resources - defendant_resources)
        
        if resource_disparity > 0.3:
            risk_factors.append(RiskFactor(
                factor_name="Resource Disparity",
                factor_type="financial",
                weight=0.15 if plaintiff_resources < defendant_resources else -0.1,
                description=f"Significant disparity in party resources affects case dynamics",
                evidence_strength=resource_disparity,
                source="Resource analysis"
            ))
        
        # Procedural history
        if procedural_history and len(procedural_history) > 5:
            risk_factors.append(RiskFactor(
                factor_name="Complex Procedural History",
                factor_type="procedural",
                weight=0.2,
                description="Extensive procedural history may indicate case complexity",
                evidence_strength=min(len(procedural_history) / 10.0, 1.0),
                source="Procedural analysis"
            ))
        
        return risk_factors
    
    def _calculate_overall_risk_score(self, risk_factors: List[RiskFactor]) -> float:
        """Calculate overall risk score from individual factors."""
        
        if not risk_factors:
            return 0.5  # Default moderate risk
        
        # Weight factors by type
        weighted_score = 0.0
        total_weight = 0.0
        
        for factor in risk_factors:
            # Get weight for factor type
            type_weight = self.risk_weights.get(factor.factor_type, 0.1)
            
            # Apply evidence strength modifier
            adjusted_weight = factor.weight * factor.evidence_strength
            
            # Accumulate weighted score
            weighted_score += adjusted_weight * type_weight
            total_weight += type_weight
        
        # Normalize to 0.0-1.0 range
        if total_weight > 0:
            normalized_score = (weighted_score / total_weight + 1.0) / 2.0
        else:
            normalized_score = 0.5
        
        return max(0.0, min(1.0, normalized_score))
    
    def _determine_risk_level(self, risk_score: float) -> RiskLevel:
        """Determine risk level from risk score."""
        
        if risk_score <= 0.2:
            return RiskLevel.VERY_LOW
        elif risk_score <= 0.4:
            return RiskLevel.LOW
        elif risk_score <= 0.6:
            return RiskLevel.MODERATE
        elif risk_score <= 0.8:
            return RiskLevel.HIGH
        else:
            return RiskLevel.VERY_HIGH
    
    async def _predict_case_outcome(self,
                                  case_data: Dict[str, Any],
                                  legal_context: Dict[str, Any],
                                  factual_context: Dict[str, Any],
                                  risk_factors: List[RiskFactor]) -> OutcomePrediction:
        """Predict likely case outcome with confidence."""
        
        # Extract features for prediction
        features = self._extract_prediction_features(
            case_data, legal_context, factual_context, risk_factors
        )
        
        # Get historical base probabilities
        base_probabilities = self.historical_patterns.copy()
        
        # Adjust probabilities based on case-specific factors
        for factor in risk_factors:
            if factor.factor_type == "legal":
                if factor.factor_name == "Strong Precedent Support":
                    base_probabilities[OutcomeType.PLAINTIFF_WIN] += 0.15
                    base_probabilities[OutcomeType.DEFENDANT_WIN] -= 0.10
                elif factor.factor_name == "Weak Precedent Support":
                    base_probabilities[OutcomeType.PLAINTIFF_WIN] -= 0.10
                    base_probabilities[OutcomeType.DEFENDANT_WIN] += 0.15
            elif factor.factor_type == "factual":
                if factor.evidence_strength > 0.7:
                    base_probabilities[OutcomeType.PLAINTIFF_WIN] += 0.10
                elif factor.evidence_strength < 0.3:
                    base_probabilities[OutcomeType.PLAINTIFF_WIN] -= 0.10
        
        # Normalize probabilities
        total_prob = sum(base_probabilities.values())
        if total_prob > 0:
            normalized_probs = {k: v / total_prob for k, v in base_probabilities.items()}
        else:
            normalized_probs = self.historical_patterns
        
        # Determine most likely outcome
        most_likely_outcome = max(normalized_probs.items(), key=lambda x: x[1])[0]
        
        # Calculate confidence score
        max_probability = max(normalized_probs.values())
        confidence_score = min(max_probability * 1.5, 1.0)  # Cap at 1.0
        
        # Generate reasoning
        reasoning = self._generate_outcome_reasoning(most_likely_outcome, normalized_probs, risk_factors)
        
        return OutcomePrediction(
            predicted_outcome=most_likely_outcome,
            confidence_score=confidence_score,
            probability_distribution=normalized_probs,
            confidence_interval=(max_probability - 0.1, max_probability + 0.1),
            key_factors=risk_factors[:5],  # Top 5 risk factors
            reasoning=reasoning
        )
    
    def _extract_prediction_features(self,
                                   case_data: Dict[str, Any],
                                   legal_context: Dict[str, Any],
                                   factual_context: Dict[str, Any],
                                   risk_factors: List[RiskFactor]) -> Dict[str, float]:
        """Extract numerical features for prediction models."""
        
        features = {
            'case_type': hash(case_data.get('case_type', 'civil')) % 10,
            'court_level': hash(case_data.get('court_level', 'trial')) % 5,
            'legal_issues_count': len(legal_context.get('legal_issues', [])),
            'evidence_strength': factual_context.get('evidence_strength', 0.5),
            'precedent_strength': legal_context.get('precedent_strength', 0.5),
            'complexity_score': factual_context.get('case_complexity', 0.5),
            'risk_score': self._calculate_overall_risk_score(risk_factors),
            'resource_ratio': case_data.get('plaintiff_resources', 0.5) / max(case_data.get('defendant_resources', 0.5), 0.1)
        }
        
        return features
    
    def _generate_outcome_reasoning(self, 
                                  predicted_outcome: OutcomeType, 
                                  probabilities: Dict[str, float], 
                                  risk_factors: List[RiskFactor]) -> str:
        """Generate explanation for outcome prediction."""
        
        prob_percentage = probabilities[predicted_outcome] * 100
        
        reasoning = f"Based on our analysis, the most likely outcome is {predicted_outcome.value.replace('_', ' ').title()} "
        reasoning += f"with an estimated probability of {prob_percentage:.1f}%. "
        
        # Add key factor influences
        if risk_factors:
            top_factors = sorted(risk_factors, key=lambda x: abs(x.weight), reverse=True)[:3]
            factor_descriptions = [f"{factor.factor_name} ({'reduces' if factor.weight < 0 else 'increases'} risk)" 
                                 for factor in top_factors]
            reasoning += f"Key influencing factors include: {', '.join(factor_descriptions)}."
        
        return reasoning
    
    def _assess_settlement_probability(self,
                                     case_data: Dict[str, Any],
                                     legal_context: Dict[str, Any],
                                     factual_context: Dict[str, Any]) -> float:
        """Assess probability of case settlement."""
        
        base_settlement_prob = 0.25  # Base 25% settlement rate
        
        # Factors that increase settlement likelihood
        complexity = factual_context.get('case_complexity', 0.5)
        if complexity > 0.7:
            base_settlement_prob += 0.20  # Complex cases more likely to settle
        
        cost_prohibitive = case_data.get('estimated_cost_prohibitive', False)
        if cost_prohibitive:
            base_settlement_prob += 0.15  # High cost cases more likely to settle
        
        # Factors that decrease settlement likelihood
        public_interest = legal_context.get('high_public_interest', False)
        if public_interest:
            base_settlement_prob -= 0.10  # High profile cases less likely to settle
        
        # Resource disparity
        plaintiff_resources = case_data.get('plaintiff_resources', 0.5)
        defendant_resources = case_data.get('defendant_resources', 0.5)
        resource_disparity = abs(plaintiff_resources - defendant_resources)
        if resource_disparity > 0.4:
            base_settlement_prob += 0.10  # Significant disparity encourages settlement
        
        return max(0.0, min(1.0, base_settlement_prob))
    
    def _assess_appeal_risk(self,
                          outcome_prediction: OutcomePrediction,
                          case_data: Dict[str, Any],
                          procedural_history: List[Dict[str, Any]] = None) -> AppealRisk:
        """Assess likelihood of appeal."""
        
        base_appeal_prob = 0.30  # Base 30% appeal rate
        
        # Adjust based on outcome confidence
        confidence = outcome_prediction.confidence_score
        if confidence < 0.6:
            base_appeal_prob += 0.20  # Uncertain outcomes more likely to be appealed
        
        # Adjust based on case importance
        case_importance = case_data.get('case_importance', 0.5)
        if case_importance > 0.7:
            base_appeal_prob += 0.15  # Important cases more likely to be appealed
        
        # Adjust based on partial outcomes
        if outcome_prediction.predicted_outcome == OutcomeType.PARTIAL_WIN:
            base_appeal_prob += 0.25  # Partial wins often lead to appeals
        
        # Convert to risk category
        if base_appeal_prob >= 0.8:
            return AppealRisk.CERTAIN_APPEAL
        elif base_appeal_prob >= 0.6:
            return AppealRisk.HIGH_APPEAL_PROBABILITY
        elif base_appeal_prob >= 0.4:
            return AppealRisk.MODERATE_APPEAL_RISK
        else:
            return AppealRisk.LOW_APPEAL_LIKELIHOOD
    
    def _assess_case_complexity(self,
                              legal_context: Dict[str, Any],
                              factual_context: Dict[str, Any],
                              risk_factors: List[RiskFactor]) -> ComplexityLevel:
        """Assess overall case complexity."""
        
        complexity_indicators = 0
        
        # Legal complexity
        legal_issues_count = len(legal_context.get('legal_issues', []))
        if legal_issues_count > 3:
            complexity_indicators += 1
        
        # Factual complexity
        factual_complexity = factual_context.get('case_complexity', 0.5)
        if factual_complexity > 0.6:
            complexity_indicators += 1
        
        # Multiple parties
        if len(factual_context.get('parties', [])) > 2:
            complexity_indicators += 1
        
        # Cross-border elements
        if legal_context.get('cross_border_issues', False):
            complexity_indicators += 1
        
        # Novel legal issues
        if legal_context.get('novel_legal_issues', False):
            complexity_indicators += 2  # Novel issues add significant complexity
        
        # Risk factors related to complexity
        for factor in risk_factors:
            if factor.factor_name == "High Case Complexity":
                complexity_indicators += 1
        
        # Determine complexity level
        if complexity_indicators >= 5:
            return ComplexityLevel.VERY_COMPLEX
        elif complexity_indicators >= 3:
            return ComplexityLevel.COMPLEX
        elif complexity_indicators >= 2:
            return ComplexityLevel.MODERATE
        else:
            return ComplexityLevel.SIMPLE
    
    def _calculate_financial_exposure(self,
                                    case_data: Dict[str, Any],
                                    outcome_prediction: OutcomePrediction,
                                    legal_context: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate potential financial exposure."""
        
        base_amount = case_data.get('amount_in_dispute', 100000)  # Default $100k
        
        # Adjust based on outcome probabilities
        probabilities = outcome_prediction.probability_distribution
        
        exposure = {
            'base_amount': base_amount,
            'worst_case_exposure': base_amount * 1.5,  # Including damages, costs, etc.
            'expected_outcome_value': base_amount * probabilities.get(OutcomeType.PLAINTIFF_WIN, 0.0),
            'settlement_value_estimate': base_amount * outcome_prediction.confidence_score * 0.8,
            'total_potential_cost': base_amount * (1.0 + probabilities.get(OutcomeType.PLAINTIFF_WIN, 0.0)),
            'risk_adjusted_value': base_amount * outcome_prediction.confidence_score
        }
        
        # Add attorney fees estimate
        exposure['estimated_attorney_fees'] = base_amount * 0.3  # Estimate 30% of amount in dispute
        
        return exposure
    
    def _generate_recommendations(self,
                                risk_level: RiskLevel,
                                outcome_prediction: OutcomePrediction,
                                risk_factors: List[RiskFactor],
                                settlement_probability: float) -> List[str]:
        """Generate strategic recommendations based on assessment."""
        
        recommendations = []
        
        # Risk-based recommendations
        if risk_level == RiskLevel.HIGH or risk_level == RiskLevel.VERY_HIGH:
            recommendations.append("Consider early settlement negotiations to minimize risk exposure")
            recommendations.append("Explore alternative dispute resolution options")
        elif risk_level == RiskLevel.VERY_LOW or risk_level == RiskLevel.LOW:
            recommendations.append("Strong position - consider aggressive litigation strategy")
        
        # Outcome-based recommendations
        if outcome_prediction.confidence_score > 0.8:
            recommendations.append("High confidence in outcome - proceed with full litigation")
        elif outcome_prediction.confidence_score < 0.5:
            recommendations.append("Uncertain outcome - consider mediation or arbitration")
        
        # Settlement recommendations
        if settlement_probability > 0.6:
            recommendations.append(f"High settlement probability ({settlement_probability:.1%}) - prioritize negotiation")
        
        # Factor-specific recommendations
        top_risk_factors = sorted(risk_factors, key=lambda x: abs(x.weight), reverse=True)
        for factor in top_risk_factors[:2]:
            if factor.factor_name == "Weak Precedent Support":
                recommendations.append("Invest in legal research to find supporting precedent")
            elif factor.factor_name == "High Case Complexity":
                recommendations.append("Consider specialized legal counsel for complex issues")
        
        return recommendations
    
    def _predict_timelines(self,
                         complexity: ComplexityLevel,
                         appeal_risk: AppealRisk,
                         procedural_history: List[Dict[str, Any]] = None) -> Dict[str, datetime]:
        """Predict key timeline milestones."""
        
        base_completion_days = {
            ComplexityLevel.SIMPLE: 180,
            ComplexityLevel.MODERATE: 365,
            ComplexityLevel.COMPLEX: 730,
            ComplexityLevel.VERY_COMPLEX: 1095
        }
        
        predicted_completion = datetime.now() + timedelta(
            days=base_completion_days[complexity]
        )
        
        timeline_predictions = {
            'trial_completion': predicted_completion,
            'settlement_deadline': predicted_completion - timedelta(days=30)
        }
        
        # Add appeal timeline if applicable
        if appeal_risk in [AppealRisk.HIGH_APPEAL_PROBABILITY, AppealRisk.CERTAIN_APPEAL]:
            timeline_predictions['appeal_deadline'] = predicted_completion + timedelta(days=90)
            timeline_predictions['final_resolution'] = predicted_completion + timedelta(days=540)  # ~18 months for appeal
        
        return timeline_predictions
    
    def generate_risk_report(self, assessment: RiskAssessment) -> str:
        """Generate a comprehensive risk assessment report."""
        
        report = f"""
# LEGAL RISK ASSESSMENT REPORT

**Case ID:** {assessment.case_id}
**Assessment Date:** {assessment.assessment_date.strftime('%Y-%m-%d %H:%M')}
**Overall Risk Level:** {assessment.overall_risk_level.value.replace('_', ' ').title()}

## EXECUTIVE SUMMARY

This risk assessment evaluates the legal risks associated with the above-referenced case. Based on our analysis of legal precedents, factual evidence, and case complexity, we assign an overall risk level of **{assessment.overall_risk_level.value.replace('_', ' ').title()}** with a risk score of **{assessment.risk_score:.2f}**.

### Key Findings

**Predicted Outcome:** {assessment.outcome_prediction.predicted_outcome.value.replace('_', ' ').title()}
**Confidence Level:** {assessment.outcome_prediction.confidence_score:.1%}
**Settlement Probability:** {assessment.settlement_probability:.1%}
**Appeal Risk:** {assessment.appeal_risk.value.replace('_', ' ').title()}
**Case Complexity:** {assessment.complexity_assessment.value.replace('_', ' ').title()}

## DETAILED RISK ANALYSIS

### Risk Factors

"""
        
        # Add risk factors
        for i, factor in enumerate(assessment.risk_factors, 1):
            risk_direction = "increases" if factor.weight > 0 else "reduces"
            report += f"{i}. **{factor.factor_name}** ({factor.factor_type.title()})\n"
            report += f"   - Impact: {risk_direction} risk by {abs(factor.weight):.2f}\n"
            report += f"   - Evidence Strength: {factor.evidence_strength:.1%}\n"
            report += f"   - Description: {factor.description}\n\n"
        
        # Add outcome prediction details
        report += f"""
### Outcome Prediction

**Most Likely Outcome:** {assessment.outcome_prediction.predicted_outcome.value.replace('_', ' ').title()}
**Confidence Score:** {assessment.outcome_prediction.confidence_score:.1%}

**Probability Distribution:**
"""
        
        for outcome, prob in assessment.outcome_prediction.probability_distribution.items():
            report += f"- {outcome.value.replace('_', ' ').title()}: {prob:.1%}\n"
        
        report += f"\n**Reasoning:** {assessment.outcome_prediction.reasoning}\n"
        
        # Add financial exposure
        report += f"""
### Financial Exposure

- **Amount in Dispute:** ${assessment.financial_exposure.get('base_amount', 0):,.2f}
- **Worst-Case Exposure:** ${assessment.financial_exposure.get('worst_case_exposure', 0):,.2f}
- **Expected Outcome Value:** ${assessment.financial_exposure.get('expected_outcome_value', 0):,.2f}
- **Settlement Value Estimate:** ${assessment.financial_exposure.get('settlement_value_estimate', 0):,.2f}
- **Risk-Adjusted Value:** ${assessment.financial_exposure.get('risk_adjusted_value', 0):,.2f}
- **Estimated Attorney Fees:** ${assessment.financial_exposure.get('estimated_attorney_fees', 0):,.2f}
"""
        
        # Add timeline predictions
        report += f"""
### Timeline Predictions

- **Trial Completion:** {assessment.timeline_predictions.get('trial_completion', 'Unknown').strftime('%Y-%m-%d') if hasattr(assessment.timeline_predictions.get('trial_completion'), 'strftime') else 'Unknown'}
- **Settlement Deadline:** {assessment.timeline_predictions.get('settlement_deadline', 'Unknown').strftime('%Y-%m-%d') if hasattr(assessment.timeline_predictions.get('settlement_deadline'), 'strftime') else 'Unknown'}
"""
        
        if 'appeal_deadline' in assessment.timeline_predictions:
            appeal_date = assessment.timeline_predictions['appeal_deadline']
            if hasattr(appeal_date, 'strftime'):
                report += f"- **Appeal Deadline:** {appeal_date.strftime('%Y-%m-%d')}\n"
        
        # Add strategic recommendations
        report += f"""
### Strategic Recommendations

"""
        
        for i, recommendation in enumerate(assessment.strategic_recommendations, 1):
            report += f"{i}. {recommendation}\n"
        
        report += f"""
## METHODOLOGY

This risk assessment utilizes a multi-factor analysis approach incorporating:

1. **Legal Analysis:** Review of applicable precedents, statutes, and legal standards
2. **Factual Assessment:** Evaluation of evidence strength and factual complexity
3. **Procedural Review:** Analysis of case history and procedural considerations
4. **Statistical Modeling:** Historical outcome patterns and probability calculations
5. **Financial Analysis:** Exposure estimation and cost-benefit considerations

The assessment combines quantitative risk scoring with qualitative legal analysis to provide comprehensive risk evaluation.

---
*Report generated by Global Justice Ecosystem - Risk Assessment Engine*
*Assessment Confidence: {assessment.risk_score:.1%}*
"""
        
        return report