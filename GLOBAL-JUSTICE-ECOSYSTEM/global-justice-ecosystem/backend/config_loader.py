"""
Secure Configuration Loader for Global Justice Ecosystem
Phase 1A: Foundation - Environment Configuration Management

This module provides secure environment configuration management with validation,
encryption, and clear error messages for missing required keys.
"""

import os
import json
import logging
from pathlib import Path
from typing import Dict, Any, Optional, List
from dataclasses import dataclass, asdict
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
import base64
import getpass
import hashlib

logger = logging.getLogger(__name__)

@dataclass
class APIConfiguration:
    """Configuration for API keys and external services."""
    openai_api_key: Optional[str] = None
    anthropic_api_key: Optional[str] = None
    huggingface_api_key: Optional[str] = None
    
    # Blockchain configurations
    ethereum_rpc_url: Optional[str] = None
    ethereum_private_key: Optional[str] = None
    polygon_rpc_url: Optional[str] = None
    polygon_private_key: Optional[str] = None
    stellar_horizon_url: Optional[str] = None
    stellar_secret_key: Optional[str] = None
    hyperledger_fabric_config: Optional[str] = None
    
    # Database configurations
    postgresql_host: Optional[str] = None
    postgresql_port: Optional[int] = None
    postgresql_database: Optional[str] = None
    postgresql_user: Optional[str] = None
    postgresql_password: Optional[str] = None
    
    # Redis configuration
    redis_host: Optional[str] = None
    redis_port: Optional[int] = None
    redis_password: Optional[str] = None
    redis_db: Optional[int] = None
    
    # Authentication & Security
    jwt_secret_key: Optional[str] = None
    jwt_algorithm: Optional[str] = "HS256"
    jwt_expiration_minutes: Optional[int] = 60
    encryption_key: Optional[str] = None
    
    # Custom AI Engine Configuration
    mlflow_tracking_uri: Optional[str] = None
    wandb_api_key: Optional[str] = None
    wandb_project_name: Optional[str] = "LegalAI-Custom"
    
    # Performance & Monitoring
    prometheus_metrics_port: Optional[int] = 9090
    grafana_url: Optional[str] = None
    
    # Custom AI Model Configuration
    legal_model_cache_dir: Optional[str] = "./legal_models"
    max_model_memory_gb: Optional[int] = 16
    batch_processing_size: Optional[int] = 4
    
    # External Legal Data Sources
    openalex_api_key: Optional[str] = None
    westlaw_api_key: Optional[str] = None
    lexisnexis_api_key: Optional[str] = None
    
    # Cloud Storage (Optional)
    aws_access_key_id: Optional[str] = None
    aws_secret_access_key: Optional[str] = None
    aws_s3_bucket: Optional[str] = None
    azure_storage_account: Optional[str] = None
    azure_storage_key: Optional[str] = None
    gcp_service_account_key: Optional[str] = None
    gcp_bucket_name: Optional[str] = None

@dataclass
class EnvironmentMode:
    """Configuration for different environment modes."""
    name: str
    required_keys: List[str]
    optional_keys: List[str]
    description: str

class SecureConfigLoader:
    """
    Secure configuration loader with encryption and validation.
    Handles sensitive API keys and configuration securely.
    """
    
    def __init__(self, config_dir: str = ".", encryption_key: Optional[str] = None):
        self.config_dir = Path(config_dir)
        self.config_dir.mkdir(exist_ok=True)
        
        self.encryption_key = encryption_key or self._generate_or_load_encryption_key()
        self.cipher_suite = Fernet(self.encryption_key)
        
        # Define environment modes
        self.environment_modes = {
            'development': EnvironmentMode(
                name='Development',
                required_keys=[
                    'postgresql_host', 'postgresql_user', 'postgresql_password',
                    'redis_host', 'jwt_secret_key', 'legal_model_cache_dir'
                ],
                optional_keys=[
                    'openai_api_key', 'anthropic_api_key', 'ethereum_rpc_url',
                    'mlflow_tracking_uri', 'wandb_api_key'
                ],
                description='Development environment with minimal external dependencies'
            ),
            'production': EnvironmentMode(
                name='Production',
                required_keys=[
                    'postgresql_host', 'postgresql_database', 'postgresql_user', 'postgresql_password',
                    'redis_host', 'redis_password', 'jwt_secret_key', 'encryption_key',
                    'ethereum_rpc_url', 'polygon_rpc_url', 'stellar_horizon_url',
                    'legal_model_cache_dir', 'mlflow_tracking_uri'
                ],
                optional_keys=[
                    'openai_api_key', 'anthropic_api_key', 'huggingface_api_key',
                    'wandb_api_key', 'aws_access_key_id', 'gcp_service_account_key'
                ],
                description='Production environment with full security and monitoring'
            ),
            'custom_ai': EnvironmentMode(
                name='Custom AI Training',
                required_keys=[
                    'huggingface_api_key', 'mlflow_tracking_uri',
                    'legal_model_cache_dir', 'max_model_memory_gb',
                    'postgresql_host', 'redis_host'
                ],
                optional_keys=[
                    'wandb_api_key', 'aws_access_key_id',
                    'openalex_api_key', 'gcp_service_account_key'
                ],
                description='Custom AI model training environment'
            ),
            'blockchain': EnvironmentMode(
                name='Blockchain Integration',
                required_keys=[
                    'ethereum_rpc_url', 'ethereum_private_key',
                    'polygon_rpc_url', 'polygon_private_key',
                    'stellar_horizon_url', 'stellar_secret_key',
                    'hyperledger_fabric_config'
                ],
                optional_keys=[
                    'jwt_secret_key', 'postgresql_host', 'redis_host'
                ],
                description='Blockchain-only environment for smart contract testing'
            ),
            'minimal': EnvironmentMode(
                name='Minimal Setup',
                required_keys=[
                    'postgresql_host', 'postgresql_user', 'postgresql_password',
                    'redis_host', 'jwt_secret_key'
                ],
                optional_keys=[
                    'legal_model_cache_dir', 'mlflow_tracking_uri'
                ],
                description='Minimal setup for basic functionality'
            )
        }
        
        logger.info(f"SecureConfigLoader initialized with encryption key")
    
    def _generate_or_load_encryption_key(self) -> bytes:
        """Generate or load encryption key from file."""
        key_file = self.config_dir / ".encryption_key"
        
        if key_file.exists():
            try:
                with open(key_file, 'rb') as f:
                    return f.read()
            except Exception as e:
                logger.warning(f"Failed to load encryption key: {e}")
        
        # Generate new key
        key = Fernet.generate_key()
        
        try:
            with open(key_file, 'wb') as f:
                f.write(key)
            # Set restrictive permissions
            os.chmod(key_file, 0o600)
            logger.info("Generated new encryption key")
        except Exception as e:
            logger.warning(f"Failed to save encryption key: {e}")
        
        return key
    
    def encrypt_sensitive_data(self, data: str) -> str:
        """Encrypt sensitive configuration data."""
        try:
            encrypted_data = self.cipher_suite.encrypt(data.encode())
            return base64.urlsafe_b64encode(encrypted_data).decode()
        except Exception as e:
            logger.error(f"Failed to encrypt data: {e}")
            raise
    
    def decrypt_sensitive_data(self, encrypted_data: str) -> str:
        """Decrypt sensitive configuration data."""
        try:
            encrypted_bytes = base64.urlsafe_b64decode(encrypted_data.encode())
            decrypted_data = self.cipher_suite.decrypt(encrypted_bytes)
            return decrypted_data.decode()
        except Exception as e:
            logger.error(f"Failed to decrypt data: {e}")
            raise
    
    def validate_environment_mode(self, mode: str) -> bool:
        """Validate that environment mode exists."""
        return mode in self.environment_modes
    
    def get_missing_keys(self, mode: str, config_data: Dict[str, Any]) -> List[str]:
        """Get list of missing required keys for the specified mode."""
        if not self.validate_environment_mode(mode):
            raise ValueError(f"Invalid environment mode: {mode}")
        
        env_mode = self.environment_modes[mode]
        missing_keys = []
        
        for key in env_mode.required_keys:
            value = config_data.get(key) or os.getenv(key.upper())
            if not value or value.strip() == "":
                missing_keys.append(key)
        
        return missing_keys
    
    def validate_configuration(self, mode: str, config_data: Dict[str, Any]) -> Dict[str, Any]:
        """Validate configuration and return validation results."""
        if not self.validate_environment_mode(mode):
            raise ValueError(f"Invalid environment mode: {mode}")
        
        env_mode = self.environment_modes[mode]
        missing_keys = self.get_missing_keys(mode, config_data)
        
        validation_result = {
            'is_valid': len(missing_keys) == 0,
            'missing_required_keys': missing_keys,
            'environment_mode': env_mode.name,
            'description': env_mode.description,
            'warnings': []
        }
        
        # Add validation warnings
        if mode == 'production':
            if not config_data.get('encryption_key'):
                validation_result['warnings'].append("No encryption key provided for production")
            
            if config_data.get('max_model_memory_gb', 0) < 8:
                validation_result['warnings'].append("Insufficient memory for production AI model training")
        
        if mode == 'custom_ai':
            if not config_data.get('huggingface_api_key'):
                validation_result['warnings'].append("No Hugging Face API key - model downloads may fail")
        
        return validation_result
    
    def load_configuration(self, env_file: Optional[str] = None, 
                         mode: str = 'development') -> APIConfiguration:
        """Load configuration from environment variables or file."""
        if not self.validate_environment_mode(mode):
            raise ValueError(f"Invalid environment mode: {mode}")
        
        # Load from .env file if provided
        config_data = {}
        if env_file:
            config_data = self._load_env_file(env_file)
        
        # Override with environment variables
        for key, value in os.environ.items():
            config_key = key.lower()
            if config_key in asdict(APIConfiguration()).keys():
                config_data[config_key] = value
        
        # Validate configuration
        validation_result = self.validate_configuration(mode, config_data)
        
        if not validation_result['is_valid']:
            error_message = self._generate_missing_keys_error(mode, validation_result)
            logger.error(error_message)
            raise ValueError(error_message)
        
        # Log warnings
        for warning in validation_result.get('warnings', []):
            logger.warning(warning)
        
        # Convert to APIConfiguration dataclass
        api_config = APIConfiguration()
        for key, value in config_data.items():
            if hasattr(api_config, key):
                setattr(api_config, key, value)
        
        logger.info(f"Configuration loaded for {env_mode.name} mode")
        return api_config
    
    def _load_env_file(self, env_file: str) -> Dict[str, Any]:
        """Load configuration from .env file."""
        config_data = {}
        env_path = Path(env_file)
        
        if not env_path.exists():
            logger.warning(f"Environment file not found: {env_file}")
            return config_data
        
        try:
            with open(env_path, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#'):
                        if '=' in line:
                            key, value = line.split('=', 1)
                            # Remove quotes if present
                            value = value.strip('"').strip("'")
                            config_data[key.lower()] = value
            
            logger.info(f"Loaded {len(config_data)} configuration variables from {env_file}")
            
        except Exception as e:
            logger.error(f"Failed to load environment file {env_file}: {e}")
        
        return config_data
    
    def _generate_missing_keys_error(self, mode: str, validation_result: Dict[str, Any]) -> str:
        """Generate comprehensive error message for missing keys."""
        env_mode = self.environment_modes[mode]
        missing_keys = validation_result['missing_required_keys']
        
        error_message = f"""
Configuration Error for {env_mode.name} Mode
=============================================

The following required configuration keys are missing:

"""
        
        for key in missing_keys:
            error_message += f"❌ {key.upper()}\n"
        
        error_message += f"""
Required for {env_mode.name} Mode:
-----------------------------------
"""
        
        for key in env_mode.required_keys:
            status = "✅ Found" if key not in missing_keys else "❌ Missing"
            error_message += f"{status} {key.upper()}\n"
        
        error_message += f"""
Optional Keys for {env_mode.name} Mode:
----------------------------------------
"""
        
        for key in env_mode.optional_keys:
            status = "✅ Found" if key in os.environ else "⚪ Not set"
            error_message += f"{status} {key.upper()}\n"
        
        error_message += f"""
Instructions to Fix:
--------------------

1. Create a .env file with the missing keys, or
2. Set environment variables with the missing keys, or
3. Use the create_env_example() method to generate a template

Example .env file format:
{env_file}:

# API Keys
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Database Configuration
POSTGRESQL_HOST=localhost
POSTGRESQL_USER=your_db_user
POSTGRESQL_PASSWORD=your_db_password

# Security
JWT_SECRET_KEY=your_jwt_secret_key_here

# Blockchain (Production mode)
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your_project_id
ETHEREUM_PRIVATE_KEY=your_ethereum_private_key

# Custom AI Configuration
HUGGINGFACE_API_KEY=your_huggingface_token
MLFLOW_TRACKING_URI=sqlite:///mlflow.db
"""
        
        return error_message
    
    def create_env_example(self, mode: str, output_file: str = ".env.example"):
        """Create a comprehensive .env.example file for the specified mode."""
        if not self.validate_environment_mode(mode):
            raise ValueError(f"Invalid environment mode: {mode}")
        
        env_mode = self.environment_modes[mode]
        
        example_content = f"""# Global Justice Ecosystem - Environment Configuration
# Environment Mode: {env_mode.name}
# {env_mode.description}

# ==============================================
# REQUIRED CONFIGURATION KEYS FOR {env_mode.name.upper()}
# ==============================================

"""
        
        # Add required keys
        for key in env_mode.required_keys:
            example_value = self._get_example_value(key)
            example_content += f"{key.upper()}={example_value}\n"
        
        example_content += f"""

# ==============================================
# OPTIONAL CONFIGURATION KEYS FOR {env_mode.name.upper()}
# ==============================================

"""
        
        # Add optional keys
        for key in env_mode.optional_keys:
            example_value = self._get_example_value(key)
            example_content += f"{key.upper()}={example_value}\n"
        
        example_content += f"""

# ==============================================
# SECURITY NOTES
# ==============================================
# 
# ⚠️  IMPORTANT SECURITY GUIDELINES:
# 
# 1. NEVER commit this file to version control
# 2. Keep private keys secure and encrypted
# 3. Use strong, unique secrets for each environment
# 4. Regularly rotate API keys and secrets
# 5. Use environment-specific configurations
# 
# 🔒 PRIVACY & COMPLIANCE:
# 
# - This system processes sensitive legal data
# - Ensure compliance with GDPR, HIPAA, attorney-client privilege
# - Use encrypted storage for all sensitive data
# - Implement proper access controls and audit logging
# 
# 📋 DEPLOYMENT CHECKLIST:
# 
# - [ ] All required keys are configured
# - [ ] Database connections are tested
# - [ ] API keys are valid and have proper permissions
# - [ ] Blockchain network connections are working
# - [ ] Security keys are strong and encrypted
# - [ ] Monitoring and logging are configured
# - [ ] Backup and recovery procedures are in place
# 
# For detailed setup instructions, see the official documentation.
# Report generated on: {self._get_current_timestamp()}

"""
        
        # Write to file
        try:
            output_path = Path(output_file)
            with open(output_path, 'w') as f:
                f.write(example_content)
            
            logger.info(f"Environment example file created: {output_file}")
            return str(output_path)
            
        except Exception as e:
            logger.error(f"Failed to create environment example file: {e}")
            raise
    
    def _get_example_value(self, key: str) -> str:
        """Get example value for configuration key."""
        example_values = {
            'openai_api_key': 'sk-1234567890abcdef1234567890abcdef',
            'anthropic_api_key': 'sk-ant-1234567890abcdef1234567890abcdef',
            'huggingface_api_key': 'hf_1234567890abcdef1234567890abcdef',
            'postgresql_host': 'localhost',
            'postgresql_port': '5432',
            'postgresql_database': 'global_justice_ecosystem',
            'postgresql_user': 'your_db_user',
            'postgresql_password': 'your_secure_db_password',
            'redis_host': 'localhost',
            'redis_port': '6379',
            'redis_password': 'your_redis_password',
            'redis_db': '0',
            'jwt_secret_key': 'your-super-secure-jwt-secret-key-minimum-32-characters',
            'encryption_key': 'generated-automatically-by-system',
            'ethereum_rpc_url': 'https://mainnet.infura.io/v3/your_project_id',
            'ethereum_private_key': '0x1234567890abcdef1234567890abcdef12345678',
            'polygon_rpc_url': 'https://polygon-rpc.com',
            'polygon_private_key': '0x1234567890abcdef1234567890abcdef12345678',
            'stellar_horizon_url': 'https://horizon.stellar.org',
            'stellar_secret_key': 'S1234567890abcdef1234567890abcdef1234567890abcdef',
            'hyperledger_fabric_config': './fabric-config/connection-profile.yaml',
            'mlflow_tracking_uri': 'sqlite:///mlflow.db',
            'wandb_api_key': 'your_wandb_api_key',
            'legal_model_cache_dir': './legal_models',
            'max_model_memory_gb': '16',
            'batch_processing_size': '4',
            'prometheus_metrics_port': '9090',
            'aws_access_key_id': 'AKIA1234567890ABCDEF',
            'aws_secret_access_key': 'your_aws_secret_key',
            'aws_s3_bucket': 'global-justice-ecosystem-data',
            'azure_storage_account': 'your_storage_account',
            'azure_storage_key': 'your_storage_key',
            'gcp_service_account_key': './gcp-service-account.json',
            'gcp_bucket_name': 'global-justice-ecosystem-bucket',
            'openalex_api_key': 'your_openalex_api_key',
            'westlaw_api_key': 'your_westlaw_api_key',
            'lexisnexis_api_key': 'your_lexisnexis_api_key'
        }
        
        return example_values.get(key, 'set-your-value-here')
    
    def _get_current_timestamp(self) -> str:
        """Get current timestamp for documentation."""
        from datetime import datetime
        return datetime.now().strftime('%Y-%m-%d %H:%M:%S UTC')
    
    def generate_security_audit(self) -> Dict[str, Any]:
        """Generate security audit report for current configuration."""
        audit_report = {
            'timestamp': self._get_current_timestamp(),
            'configuration_status': {},
            'security_recommendations': [],
            'encryption_status': {
                'encryption_enabled': True,
                'key_management': 'automatic',
                'key_rotation': 'not_configured'
            },
            'compliance_check': {
                'gdpr_compliant': False,
                'hipaa_compliant': False,
                'attorney_client_privilege': False
            }
        }
        
        # Check configuration status
        for mode_name, env_mode in self.environment_modes.items():
            required_count = len(env_mode.required_keys)
            optional_count = len(env_mode.optional_keys)
            
            audit_report['configuration_status'][mode_name] = {
                'mode_name': env_mode.name,
                'required_keys': required_count,
                'optional_keys': optional_count,
                'description': env_mode.description
            }
        
        # Security recommendations
        audit_report['security_recommendations'] = [
            "Enable encryption for all sensitive data at rest and in transit",
            "Implement regular key rotation policies",
            "Use strong, unique passwords for all database and API credentials",
            "Enable comprehensive audit logging for all legal data access",
            "Implement multi-factor authentication for administrative access",
            "Regularly backup configuration data and test recovery procedures",
            "Use hardware security modules (HSMs) for production key management",
            "Implement network segmentation and access controls",
            "Regular security assessments and penetration testing",
            "Ensure compliance with legal data protection requirements"
        ]
        
        return audit_report
    
    def backup_configuration(self, backup_file: str, config: APIConfiguration):
        """Backup current configuration to encrypted file."""
        try:
            # Convert to dictionary
            config_dict = asdict(config)
            
            # Encrypt the configuration
            config_json = json.dumps(config_dict, indent=2)
            encrypted_config = self.encrypt_sensitive_data(config_json)
            
            # Save to backup file
            backup_data = {
                'timestamp': self._get_current_timestamp(),
                'encrypted_configuration': encrypted_config,
                'encryption_method': 'Fernet',
                'backup_version': '1.0'
            }
            
            backup_path = Path(backup_file)
            with open(backup_path, 'w') as f:
                json.dump(backup_data, f, indent=2)
            
            logger.info(f"Configuration backup created: {backup_file}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to backup configuration: {e}")
            return False
    
    def restore_configuration(self, backup_file: str) -> APIConfiguration:
        """Restore configuration from encrypted backup file."""
        try:
            backup_path = Path(backup_file)
            with open(backup_path, 'r') as f:
                backup_data = json.load(f)
            
            # Decrypt configuration
            encrypted_config = backup_data['encrypted_configuration']
            config_json = self.decrypt_sensitive_data(encrypted_config)
            config_dict = json.loads(config_json)
            
            # Convert back to APIConfiguration
            config = APIConfiguration()
            for key, value in config_dict.items():
                if hasattr(config, key):
                    setattr(config, key, value)
            
            logger.info(f"Configuration restored from backup: {backup_file}")
            return config
            
        except Exception as e:
            logger.error(f"Failed to restore configuration: {e}")
            raise

# Convenience functions
def load_config(mode: str = 'development', env_file: Optional[str] = None) -> APIConfiguration:
    """Convenience function to load configuration."""
    loader = SecureConfigLoader()
    return loader.load_configuration(env_file, mode)

def create_env_template(mode: str, output_file: str = ".env.example") -> str:
    """Convenience function to create environment template."""
    loader = SecureConfigLoader()
    return loader.create_env_example(mode, output_file)

# Example usage and testing
if __name__ == "__main__":
    # Initialize loader
    loader = SecureConfigLoader()
    
    print("🔧 Global Justice Ecosystem - Secure Configuration Manager")
    print("=" * 60)
    
    # Create environment templates for all modes
    modes = ['development', 'production', 'custom_ai', 'blockchain', 'minimal']
    
    for mode in modes:
        print(f"\n📝 Creating {mode.upper()} environment template...")
        try:
            env_file = f".env.example.{mode}"
            loader.create_env_example(mode, env_file)
            print(f"✅ Created: {env_file}")
        except Exception as e:
            print(f"❌ Failed to create {mode} template: {e}")
    
    # Generate security audit
    print("\n🔒 Generating security audit...")
    audit = loader.generate_security_audit()
    
    with open('security_audit.json', 'w') as f:
        json.dump(audit, f, indent=2)
    print("✅ Security audit saved to: security_audit.json")
    
    # Test configuration loading
    print("\n🧪 Testing configuration loading...")
    try:
        # Try to load development config (should fail with missing keys)
        config = loader.load_configuration(mode='development')
        print("✅ Configuration loaded successfully")
    except ValueError as e:
        print("❌ Configuration validation failed (expected for clean environment):")
        print(str(e)[:500] + "..." if len(str(e)) > 500 else str(e))
    
    print("\n🎉 Configuration setup complete!")
    print("\nNext steps:")
    print("1. Copy .env.example.development to .env")
    print("2. Fill in your API keys and database credentials")
    print("3. Run the custom legal AI engine with: python ai_engine_v2.py")