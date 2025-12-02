/**
 * JUSTICELEDGER Blockchain Service
 * Hyperledger Fabric integration for all justice modules
 */

const { Gateway, Wallets, Network, Contract } = require('fabric-network');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class BlockchainService {
  constructor() {
    this.gateway = null;
    this.network = null;
    this.contract = null;
    this.connectionProfile = null;
    this.wallet = null;
    this.identity = null;
    this.isConnected = false;
  }

  /**
   * Initialize connection to Hyperledger Fabric network
   */
  async initialize() {
    try {
      // Load connection profile
      const connectionProfile = require('/workspace/justice-ledger/blockchain/connection.json');
      this.connectionProfile = connectionProfile;

      // Create wallet
      this.wallet = await Wallets.newFileSystemWallet('/workspace/justice-ledger/blockchain/wallet');

      // Check if user identity exists, if not create it
      const identity = await this.wallet.get('admin');
      if (!identity) {
        await this.enrollAdmin();
      }

      // Connect to gateway
      this.gateway = new Gateway();
      await this.gateway.connect(this.connectionProfile, {
        wallet: this.wallet,
        identity: 'admin',
        discovery: { enabled: true, asLocalhost: true }
      });

      // Get network and contract
      this.network = await this.gateway.getNetwork('justicechannel');
      this.contract = this.network.getContract('justicecontract');
      
      this.isConnected = true;
      console.log('🔗 Blockchain service initialized successfully');

    } catch (error) {
      console.error('❌ Blockchain initialization failed:', error);
      throw error;
    }
  }

  /**
   * Enroll admin user
   */
  async enrollAdmin() {
    try {
      const { CAClient } = require('fabric-ca-client');
      const { Admin } = require('fabric-network');
      
      const caClient = new CAClient(
        this.connectionProfile.certificateAuthorities['ca.org1.example.com'].url,
        { enable: true, trustedRoots: [], verify: false },
        this.connectionProfile.certificateAuthorities['ca.org1.example.com'].caName
      );

      // Enroll admin user
      const enrollment = await caClient.enroll({
        enrollmentID: 'admin',
        enrollmentSecret: 'adminpw'
      });

      const x509Identity = {
        credentials: {
          certificate: enrollment.certificate,
          privateKey: enrollment.key.toBytes(),
        },
        mspId: 'Org1MSP',
        type: 'X.509',
      };

      await this.wallet.put('admin', x509Identity);
      console.log('✅ Admin user enrolled and imported into wallet');

    } catch (error) {
      console.error('❌ Admin enrollment failed:', error);
      throw error;
    }
  }

  /**
   * Create evidence token on blockchain
   */
  async createEvidenceToken(evidenceData) {
    try {
      if (!this.isConnected) await this.initialize();

      const evidencePayload = JSON.stringify({
        ...evidenceData,
        operation: 'CREATE_EVIDENCE_TOKEN',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'CreateEvidenceToken',
        evidencePayload
      );

      const txId = result.toString().trim();
      console.log(`🔗 Evidence token created: ${txId}`);
      
      return txId;

    } catch (error) {
      console.error('❌ Create evidence token failed:', error);
      throw error;
    }
  }

  /**
   * Verify evidence token integrity
   */
  async verifyEvidenceToken(tokenId) {
    try {
      if (!this.isConnected) await this.initialize();

      const result = await this.contract.evaluateTransaction(
        'VerifyEvidenceToken',
        tokenId
      );

      return result.toString() === 'true';

    } catch (error) {
      console.error('❌ Verify evidence token failed:', error);
      return false;
    }
  }

  /**
   * Update chain of custody
   */
  async updateCustodyChain(custodyData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...custodyData,
        operation: 'UPDATE_CUSTODY_CHAIN',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'UpdateCustodyChain',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Update custody chain failed:', error);
      throw error;
    }
  }

  /**
   * Generate court admission certificate
   */
  async generateCourtCertificate(certificateData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...certificateData,
        operation: 'GENERATE_COURT_CERTIFICATE',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'GenerateCourtCertificate',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Generate court certificate failed:', error);
      throw error;
    }
  }

  /**
   * Create FIR token
   */
  async createFIRToken(firData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...firData,
        operation: 'CREATE_FIR_TOKEN',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'CreateFIRToken',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Create FIR token failed:', error);
      throw error;
    }
  }

  /**
   * Update case status on blockchain
   */
  async updateCaseStatus(caseId, status, updates) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        caseId,
        status,
        updates,
        operation: 'UPDATE_CASE_STATUS',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'UpdateCaseStatus',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Update case status failed:', error);
      throw error;
    }
  }

  /**
   * Create forensic report token
   */
  async createForensicToken(forensicData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...forensicData,
        operation: 'CREATE_FORENSIC_TOKEN',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'CreateForensicToken',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Create forensic token failed:', error);
      throw error;
    }
  }

  /**
   * Generate judicial order token
   */
  async createJudicialOrderToken(orderData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...orderData,
        operation: 'CREATE_JUDICIAL_ORDER_TOKEN',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'CreateJudicialOrderToken',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Create judicial order token failed:', error);
      throw error;
    }
  }

  /**
   * Record warrant issuance
   */
  async recordWarrantIssuance(warrantData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...warrantData,
        operation: 'RECORD_WARRANT_ISSUANCE',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'RecordWarrantIssuance',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Record warrant issuance failed:', error);
      throw error;
    }
  }

  /**
   * Update prison transfer record
   */
  async updatePrisonTransfer(transferData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...transferData,
        operation: 'UPDATE_PRISON_TRANSFER',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'UpdatePrisonTransfer',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Update prison transfer failed:', error);
      throw error;
    }
  }

  /**
   * Record criminal identity verification
   */
  async recordIdentityVerification(identityData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...identityData,
        operation: 'RECORD_IDENTITY_VERIFICATION',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'RecordIdentityVerification',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Record identity verification failed:', error);
      throw error;
    }
  }

  /**
   * Create legal recommendation record
   */
  async createLegalRecommendation(recommendationData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...recommendationData,
        operation: 'CREATE_LEGAL_RECOMMENDATION',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'CreateLegalRecommendation',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Create legal recommendation failed:', error);
      throw error;
    }
  }

  /**
   * Record fraud detection alert
   */
  async recordFraudDetection(fraudData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...fraudData,
        operation: 'RECORD_FRAUD_DETECTION',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'RecordFraudDetection',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Record fraud detection failed:', error);
      throw error;
    }
  }

  /**
   * Process evidence exchange request
   */
  async processEvidenceExchange(exchangeData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...exchangeData,
        operation: 'PROCESS_EVIDENCE_EXCHANGE',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'ProcessEvidenceExchange',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Process evidence exchange failed:', error);
      throw error;
    }
  }

  /**
   * Record AI copilot suggestions
   */
  async recordAICopilotData(aiData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...aiData,
        operation: 'RECORD_AI_COPILOT_DATA',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'RecordAICopilotData',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Record AI copilot data failed:', error);
      throw error;
    }
  }

  /**
   * Update court scheduling
   */
  async updateCourtScheduling(scheduleData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...scheduleData,
        operation: 'UPDATE_COURT_SCHEDULING',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'UpdateCourtScheduling',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Update court scheduling failed:', error);
      throw error;
    }
  }

  /**
   * Record document intelligence processing
   */
  async recordDocumentIntelligence(docData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...docData,
        operation: 'RECORD_DOCUMENT_INTELLIGENCE',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'RecordDocumentIntelligence',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Record document intelligence failed:', error);
      throw error;
    }
  }

  /**
   * Record integrity watch alert
   */
  async recordIntegrityAlert(alertData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...alertData,
        operation: 'RECORD_INTEGRITY_ALERT',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'RecordIntegrityAlert',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Record integrity alert failed:', error);
      throw error;
    }
  }

  /**
   * Update justice analytics
   */
  async updateJusticeAnalytics(analyticsData) {
    try {
      if (!this.isConnected) await this.initialize();

      const payload = JSON.stringify({
        ...analyticsData,
        operation: 'UPDATE_JUSTICE_ANALYTICS',
        timestamp: new Date().toISOString()
      });

      const result = await this.contract.submitTransaction(
        'UpdateJusticeAnalytics',
        payload
      );

      return result.toString().trim();

    } catch (error) {
      console.error('❌ Update justice analytics failed:', error);
      throw error;
    }
  }

  /**
   * Get blockchain network status
   */
  async getNetworkStatus() {
    try {
      if (!this.isConnected) await this.initialize();

      const result = await this.contract.evaluateTransaction('GetNetworkStatus');
      
      return JSON.parse(result.toString());

    } catch (error) {
      console.error('❌ Get network status failed:', error);
      throw error;
    }
  }

  /**
   * Query transaction history
   */
  async getTransactionHistory(transactionId) {
    try {
      if (!this.isConnected) await this.initialize();

      const result = await this.contract.evaluateTransaction(
        'GetTransactionHistory',
        transactionId
      );

      return JSON.parse(result.toString());

    } catch (error) {
      console.error('❌ Get transaction history failed:', error);
      throw error;
    }
  }

  /**
   * Sign data with digital signature
   */
  async signData(data) {
    try {
      const privateKey = fs.readFileSync('/workspace/justice-ledger/blockchain/private-key.pem');
      const sign = crypto.createSign('RSA-SHA256');
      sign.update(JSON.stringify(data));
      sign.end();
      
      return sign.sign(privateKey, 'base64');

    } catch (error) {
      console.error('❌ Sign data failed:', error);
      throw error;
    }
  }

  /**
   * Verify digital signature
   */
  verifySignature(data, signature, publicKey) {
    try {
      const verify = crypto.createVerify('RSA-SHA256');
      verify.update(JSON.stringify(data));
      verify.end();
      
      return verify.verify(publicKey, signature, 'base64');

    } catch (error) {
      console.error('❌ Verify signature failed:', error);
      return false;
    }
  }

  /**
   * Disconnect from blockchain network
   */
  async disconnect() {
    try {
      if (this.gateway) {
        await this.gateway.disconnect();
        this.isConnected = false;
        console.log('🔌 Blockchain disconnected');
      }
    } catch (error) {
      console.error('❌ Disconnect failed:', error);
    }
  }
}

module.exports = new BlockchainService();