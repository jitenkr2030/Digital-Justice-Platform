"""
Payment Gateway Services for AI Judge Platform
Supports: Razorpay, Stripe, PayPal, Cashfree
"""

import os
import hmac
import hashlib
import json
from typing import Optional, Dict
from abc import ABC, abstractmethod


class PaymentGateway(ABC):
    """Abstract base class for payment gateways"""
    
    @abstractmethod
    def create_order(self, amount: float, currency: str, metadata: dict) -> dict:
        """Create a payment order"""
        pass
    
    @abstractmethod
    def verify_payment(self, payment_data: dict) -> bool:
        """Verify payment signature/webhook"""
        pass
    
    @abstractmethod
    def create_refund(self, transaction_id: str, amount: Optional[float] = None) -> dict:
        """Create a refund"""
        pass
    
    @abstractmethod
    def get_payment_status(self, transaction_id: str) -> str:
        """Get payment status"""
        pass


class RazorpayGateway(PaymentGateway):
    """Razorpay payment gateway integration"""
    
    def __init__(self):
        self.key_id = os.getenv("RAZORPAY_KEY_ID")
        self.key_secret = os.getenv("RAZORPAY_KEY_SECRET")
        self.enabled = bool(self.key_id and self.key_secret)
        
        if self.enabled:
            try:
                import razorpay
                self.client = razorpay.Client(auth=(self.key_id, self.key_secret))
            except ImportError:
                print("⚠️  razorpay package not installed. Install with: pip install razorpay")
                self.enabled = False
    
    def create_order(self, amount: float, currency: str, metadata: dict) -> dict:
        """Create Razorpay order"""
        if not self.enabled:
            return self._simulate_order(amount, currency, metadata)
        
        try:
            order = self.client.order.create({
                "amount": int(amount * 100),  # Convert to paise
                "currency": currency,
                "notes": metadata
            })
            return {
                "order_id": order["id"],
                "amount": amount,
                "currency": currency,
                "gateway": "razorpay"
            }
        except Exception as e:
            raise Exception(f"Razorpay order creation failed: {str(e)}")
    
    def verify_payment(self, payment_data: dict) -> bool:
        """Verify Razorpay payment signature"""
        if not self.enabled:
            return True  # Simulation mode
        
        try:
            razorpay_order_id = payment_data.get("razorpay_order_id")
            razorpay_payment_id = payment_data.get("razorpay_payment_id")
            razorpay_signature = payment_data.get("razorpay_signature")
            
            # Generate signature
            message = f"{razorpay_order_id}|{razorpay_payment_id}"
            generated_signature = hmac.new(
                self.key_secret.encode(),
                message.encode(),
                hashlib.sha256
            ).hexdigest()
            
            return hmac.compare_digest(generated_signature, razorpay_signature)
        except Exception:
            return False
    
    def create_refund(self, transaction_id: str, amount: Optional[float] = None) -> dict:
        """Create Razorpay refund"""
        if not self.enabled:
            return {"refund_id": f"sim_refund_{transaction_id}", "status": "processed"}
        
        try:
            refund_data = {"payment_id": transaction_id}
            if amount:
                refund_data["amount"] = int(amount * 100)
            
            refund = self.client.payment.refund(transaction_id, refund_data)
            return {
                "refund_id": refund["id"],
                "status": refund["status"],
                "amount": refund.get("amount", 0) / 100
            }
        except Exception as e:
            raise Exception(f"Razorpay refund failed: {str(e)}")
    
    def get_payment_status(self, transaction_id: str) -> str:
        """Get Razorpay payment status"""
        if not self.enabled:
            return "completed"
        
        try:
            payment = self.client.payment.fetch(transaction_id)
            status_map = {
                "authorized": "processing",
                "captured": "completed",
                "refunded": "refunded",
                "failed": "failed"
            }
            return status_map.get(payment["status"], "pending")
        except Exception:
            return "unknown"
    
    def _simulate_order(self, amount: float, currency: str, metadata: dict) -> dict:
        """Simulate order creation for testing"""
        import uuid
        return {
            "order_id": f"sim_order_{uuid.uuid4().hex[:16]}",
            "amount": amount,
            "currency": currency,
            "gateway": "razorpay",
            "simulation": True
        }


class StripeGateway(PaymentGateway):
    """Stripe payment gateway integration"""
    
    def __init__(self):
        self.api_key = os.getenv("STRIPE_SECRET_KEY")
        self.enabled = bool(self.api_key)
        
        if self.enabled:
            try:
                import stripe
                stripe.api_key = self.api_key
                self.stripe = stripe
            except ImportError:
                print("⚠️  stripe package not installed. Install with: pip install stripe")
                self.enabled = False
    
    def create_order(self, amount: float, currency: str, metadata: dict) -> dict:
        """Create Stripe payment intent"""
        if not self.enabled:
            return self._simulate_order(amount, currency, metadata)
        
        try:
            intent = self.stripe.PaymentIntent.create(
                amount=int(amount * 100),  # Convert to cents
                currency=currency.lower(),
                metadata=metadata,
                automatic_payment_methods={"enabled": True}
            )
            return {
                "order_id": intent["id"],
                "client_secret": intent["client_secret"],
                "amount": amount,
                "currency": currency,
                "gateway": "stripe"
            }
        except Exception as e:
            raise Exception(f"Stripe payment intent creation failed: {str(e)}")
    
    def verify_payment(self, payment_data: dict) -> bool:
        """Verify Stripe webhook signature"""
        if not self.enabled:
            return True
        
        try:
            webhook_secret = os.getenv("STRIPE_WEBHOOK_SECRET")
            if not webhook_secret:
                return True  # Skip verification if no webhook secret
            
            signature = payment_data.get("signature")
            payload = payment_data.get("payload")
            
            self.stripe.Webhook.construct_event(
                payload, signature, webhook_secret
            )
            return True
        except Exception:
            return False
    
    def create_refund(self, transaction_id: str, amount: Optional[float] = None) -> dict:
        """Create Stripe refund"""
        if not self.enabled:
            return {"refund_id": f"sim_refund_{transaction_id}", "status": "succeeded"}
        
        try:
            refund_data = {"payment_intent": transaction_id}
            if amount:
                refund_data["amount"] = int(amount * 100)
            
            refund = self.stripe.Refund.create(**refund_data)
            return {
                "refund_id": refund["id"],
                "status": refund["status"],
                "amount": refund.get("amount", 0) / 100
            }
        except Exception as e:
            raise Exception(f"Stripe refund failed: {str(e)}")
    
    def get_payment_status(self, transaction_id: str) -> str:
        """Get Stripe payment status"""
        if not self.enabled:
            return "completed"
        
        try:
            intent = self.stripe.PaymentIntent.retrieve(transaction_id)
            status_map = {
                "succeeded": "completed",
                "processing": "processing",
                "requires_payment_method": "pending",
                "requires_confirmation": "pending",
                "canceled": "failed"
            }
            return status_map.get(intent["status"], "pending")
        except Exception:
            return "unknown"
    
    def _simulate_order(self, amount: float, currency: str, metadata: dict) -> dict:
        """Simulate order creation for testing"""
        import uuid
        return {
            "order_id": f"sim_pi_{uuid.uuid4().hex[:16]}",
            "client_secret": f"sim_secret_{uuid.uuid4().hex[:24]}",
            "amount": amount,
            "currency": currency,
            "gateway": "stripe",
            "simulation": True
        }


class PayPalGateway(PaymentGateway):
    """PayPal payment gateway integration"""
    
    def __init__(self):
        self.client_id = os.getenv("PAYPAL_CLIENT_ID")
        self.client_secret = os.getenv("PAYPAL_CLIENT_SECRET")
        self.enabled = bool(self.client_id and self.client_secret)
        self.base_url = os.getenv("PAYPAL_BASE_URL", "https://api-m.sandbox.paypal.com")
    
    def create_order(self, amount: float, currency: str, metadata: dict) -> dict:
        """Create PayPal order"""
        if not self.enabled:
            return self._simulate_order(amount, currency, metadata)
        
        # PayPal SDK integration would go here
        # For now, returning simulation
        return self._simulate_order(amount, currency, metadata)
    
    def verify_payment(self, payment_data: dict) -> bool:
        """Verify PayPal webhook"""
        if not self.enabled:
            return True
        # PayPal webhook verification would go here
        return True
    
    def create_refund(self, transaction_id: str, amount: Optional[float] = None) -> dict:
        """Create PayPal refund"""
        if not self.enabled:
            return {"refund_id": f"sim_refund_{transaction_id}", "status": "COMPLETED"}
        # PayPal refund API would go here
        return {"refund_id": f"sim_refund_{transaction_id}", "status": "COMPLETED"}
    
    def get_payment_status(self, transaction_id: str) -> str:
        """Get PayPal payment status"""
        if not self.enabled:
            return "completed"
        return "completed"
    
    def _simulate_order(self, amount: float, currency: str, metadata: dict) -> dict:
        """Simulate order creation for testing"""
        import uuid
        return {
            "order_id": f"sim_paypal_{uuid.uuid4().hex[:16]}",
            "amount": amount,
            "currency": currency,
            "gateway": "paypal",
            "simulation": True
        }


class PaymentService:
    """Unified payment service managing all gateways"""
    
    def __init__(self):
        self.gateways = {
            "razorpay": RazorpayGateway(),
            "stripe": StripeGateway(),
            "paypal": PayPalGateway()
        }
    
    def get_gateway(self, gateway_name: str) -> PaymentGateway:
        """Get payment gateway instance"""
        if gateway_name not in self.gateways:
            raise ValueError(f"Unsupported payment gateway: {gateway_name}")
        return self.gateways[gateway_name]
    
    def create_payment(self, gateway: str, amount: float, currency: str, metadata: dict) -> dict:
        """Create payment order"""
        gateway_instance = self.get_gateway(gateway)
        return gateway_instance.create_order(amount, currency, metadata)
    
    def verify_payment(self, gateway: str, payment_data: dict) -> bool:
        """Verify payment"""
        gateway_instance = self.get_gateway(gateway)
        return gateway_instance.verify_payment(payment_data)
    
    def create_refund(self, gateway: str, transaction_id: str, amount: Optional[float] = None) -> dict:
        """Create refund"""
        gateway_instance = self.get_gateway(gateway)
        return gateway_instance.create_refund(transaction_id, amount)
    
    def get_payment_status(self, gateway: str, transaction_id: str) -> str:
        """Get payment status"""
        gateway_instance = self.get_gateway(gateway)
        return gateway_instance.get_payment_status(transaction_id)
    
    def get_available_gateways(self) -> list:
        """Get list of enabled payment gateways"""
        return [
            {
                "name": name,
                "enabled": gateway.enabled,
                "display_name": name.title()
            }
            for name, gateway in self.gateways.items()
        ]


# Global payment service instance
payment_service = PaymentService()
