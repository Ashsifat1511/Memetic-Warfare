/**
 * Fact Checker using First-Order Logic
 * Implements claim verification and contradiction detection
 */

import { FOLEngine, Atom, Clause } from './folEngine';

export interface Claim {
  id: string;
  statement: string;
  atom: Atom;
  sources: string[];
  timestamp: number;
}

export interface Evidence {
  id: string;
  description: string;
  atoms: Atom[];
  reliability: number; // [0-1]
  timestamp: number;
}

export interface VerificationResult {
  claim: Claim;
  verdict: 'TRUE' | 'FALSE' | 'UNVERIFIABLE' | 'CONTRADICTORY';
  confidence: number; // [0-1]
  supportingEvidence: Evidence[];
  contradictingEvidence: Evidence[];
  explanation: string;
}

export class FactChecker {
  private folEngine: FOLEngine;
  private claims: Map<string, Claim>;
  private evidence: Map<string, Evidence>;

  constructor() {
    this.folEngine = new FOLEngine();
    this.claims = new Map();
    this.evidence = new Map();
    this.initializeCommonKnowledge();
  }

  /**
   * Initialize common knowledge and inference rules
   */
  private initializeCommonKnowledge(): void {
    // Add basic logical rules
    
    // Transitivity: if A implies B and B implies C, then A implies C
    // implies(A, B) ∧ implies(B, C) → implies(A, C)
    const transitivityRule: Clause = {
      head: FOLEngine.atom('implies', FOLEngine.variable('A'), FOLEngine.variable('C')),
      body: [
        FOLEngine.atom('implies', FOLEngine.variable('A'), FOLEngine.variable('B')),
        FOLEngine.atom('implies', FOLEngine.variable('B'), FOLEngine.variable('C')),
      ],
    };
    this.folEngine.addRule(transitivityRule);

    // Contradiction: if both P and not(P) exist, it's contradictory
    // claim(P) ∧ claim(not(P)) → contradictory(P)
    const contradictionRule: Clause = {
      head: FOLEngine.atom('contradictory', FOLEngine.variable('P')),
      body: [
        FOLEngine.atom('claim', FOLEngine.variable('P')),
        FOLEngine.atom('claim', FOLEngine.variable('NotP')),
        FOLEngine.atom('negation', FOLEngine.variable('NotP'), FOLEngine.variable('P')),
      ],
    };
    this.folEngine.addRule(contradictionRule);

    // Support: if evidence E supports claim C and E is reliable, then C is supported
    // supports(E, C) ∧ reliable(E) → supported(C)
    const supportRule: Clause = {
      head: FOLEngine.atom('supported', FOLEngine.variable('C')),
      body: [
        FOLEngine.atom('supports', FOLEngine.variable('E'), FOLEngine.variable('C')),
        FOLEngine.atom('reliable', FOLEngine.variable('E')),
      ],
    };
    this.folEngine.addRule(supportRule);
  }

  /**
   * Add a claim to verify
   */
  addClaim(claim: Claim): void {
    this.claims.set(claim.id, claim);
    
    // Add claim to FOL knowledge base
    this.folEngine.addFact(FOLEngine.atom('claim', claim.id));
    this.folEngine.addFact(claim.atom);
  }

  /**
   * Add evidence
   */
  addEvidence(evidence: Evidence): void {
    this.evidence.set(evidence.id, evidence);
    
    // Add evidence to FOL knowledge base
    evidence.atoms.forEach((atom) => {
      this.folEngine.addFact(atom);
    });
    
    // Mark as reliable if reliability is high
    if (evidence.reliability > 0.7) {
      this.folEngine.addFact(FOLEngine.atom('reliable', evidence.id));
    }
  }

  /**
   * Link evidence to a claim
   */
  linkEvidenceToClaim(evidenceId: string, claimId: string, supports: boolean): void {
    if (supports) {
      this.folEngine.addFact(FOLEngine.atom('supports', evidenceId, claimId));
    } else {
      this.folEngine.addFact(FOLEngine.atom('contradicts', evidenceId, claimId));
    }
  }

  /**
   * Verify a claim
   */
  verifyClaim(claimId: string): VerificationResult {
    const claim = this.claims.get(claimId);
    if (!claim) {
      throw new Error(`Claim ${claimId} not found`);
    }

    // Find supporting evidence
    const supportingEvidence: Evidence[] = [];
    const contradictingEvidence: Evidence[] = [];

    this.evidence.forEach((ev) => {
      // Check if evidence supports the claim
      const supportsQuery = FOLEngine.atom('supports', ev.id, claimId);
      const supportsResult = this.folEngine.query(supportsQuery);
      
      if (supportsResult.success) {
        supportingEvidence.push(ev);
      }

      // Check if evidence contradicts the claim
      const contradictsQuery = FOLEngine.atom('contradicts', ev.id, claimId);
      const contradictsResult = this.folEngine.query(contradictsQuery);
      
      if (contradictsResult.success) {
        contradictingEvidence.push(ev);
      }
    });

    // Check if claim is directly provable
    const provable = this.folEngine.backwardChain(claim.atom);

    // Check for contradictions
    const contradictionQuery = FOLEngine.atom('contradictory', claimId);
    const hasContradiction = this.folEngine.query(contradictionQuery).success;

    // Determine verdict
    let verdict: 'TRUE' | 'FALSE' | 'UNVERIFIABLE' | 'CONTRADICTORY';
    let confidence: number;
    let explanation: string;

    if (hasContradiction || contradictingEvidence.length > 0) {
      verdict = 'CONTRADICTORY';
      confidence = Math.min(
        1,
        contradictingEvidence.reduce((sum, ev) => sum + ev.reliability, 0) / contradictingEvidence.length
      );
      explanation = `Claim contradicted by ${contradictingEvidence.length} piece(s) of evidence.`;
    } else if (provable || supportingEvidence.length > 0) {
      verdict = 'TRUE';
      confidence = supportingEvidence.length > 0
        ? supportingEvidence.reduce((sum, ev) => sum + ev.reliability, 0) / supportingEvidence.length
        : 0.5;
      explanation = provable
        ? 'Claim is logically provable from known facts.'
        : `Claim supported by ${supportingEvidence.length} piece(s) of evidence.`;
    } else if (this.hasCounterEvidence(claim)) {
      verdict = 'FALSE';
      confidence = 0.7;
      explanation = 'Claim contradicts known facts.';
    } else {
      verdict = 'UNVERIFIABLE';
      confidence = 0;
      explanation = 'Insufficient evidence to verify or disprove claim.';
    }

    return {
      claim,
      verdict,
      confidence,
      supportingEvidence,
      contradictingEvidence,
      explanation,
    };
  }

  /**
   * Check if claim has counter-evidence
   */
  private hasCounterEvidence(claim: Claim): boolean {
    // Try to find negation of claim in knowledge base
    const negatedAtom = this.negateAtom(claim.atom);
    return this.folEngine.backwardChain(negatedAtom);
  }

  /**
   * Create negation of an atom (simplified)
   */
  private negateAtom(atom: Atom): Atom {
    return FOLEngine.atom('not_' + atom.predicate, ...atom.terms);
  }

  /**
   * Detect contradictions in knowledge base
   */
  detectContradictions(): Array<{ claim1: Claim; claim2: Claim; explanation: string }> {
    const contradictions: Array<{ claim1: Claim; claim2: Claim; explanation: string }> = [];

    const claimList = Array.from(this.claims.values());
    
    for (let i = 0; i < claimList.length; i++) {
      for (let j = i + 1; j < claimList.length; j++) {
        const claim1 = claimList[i];
        const claim2 = claimList[j];

        // Check if claims contradict using FOL
        if (this.claimsContradict(claim1, claim2)) {
          contradictions.push({
            claim1,
            claim2,
            explanation: `Claims "${claim1.statement}" and "${claim2.statement}" are contradictory.`,
          });
        }
      }
    }

    return contradictions;
  }

  /**
   * Check if two claims contradict each other
   */
  private claimsContradict(claim1: Claim, claim2: Claim): boolean {
    // Check if claim2's atom is negation of claim1's atom
    const negatedAtom1 = this.negateAtom(claim1.atom);
    
    // Simplified contradiction check
    if (claim2.atom.predicate === negatedAtom1.predicate) {
      // Check if terms match
      const sub = this.folEngine.unifyAtoms(claim2.atom, negatedAtom1);
      if (sub) return true;
    }

    // Check through evidence
    const result1 = this.verifyClaim(claim1.id);
    const result2 = this.verifyClaim(claim2.id);

    if (result1.verdict === 'TRUE' && result2.verdict === 'FALSE') return true;
    if (result1.verdict === 'FALSE' && result2.verdict === 'TRUE') return true;

    return false;
  }

  /**
   * Get credibility score for a claim
   */
  getCredibilityScore(claimId: string): number {
    const result = this.verifyClaim(claimId);
    
    switch (result.verdict) {
      case 'TRUE':
        return result.confidence;
      case 'FALSE':
        return 1 - result.confidence;
      case 'CONTRADICTORY':
        return 0;
      case 'UNVERIFIABLE':
        return 0.5;
      default:
        return 0.5;
    }
  }

  /**
   * Batch verify multiple claims
   */
  batchVerify(claimIds: string[]): VerificationResult[] {
    return claimIds.map((id) => this.verifyClaim(id));
  }

  /**
   * Get most reliable claims
   */
  getMostReliableClaims(count: number = 5): Claim[] {
    const claimScores = Array.from(this.claims.values()).map((claim) => ({
      claim,
      score: this.getCredibilityScore(claim.id),
    }));

    claimScores.sort((a, b) => b.score - a.score);
    
    return claimScores.slice(0, count).map((item) => item.claim);
  }

  /**
   * Get most dubious claims
   */
  getMostDubiousClaims(count: number = 5): Claim[] {
    const claimScores = Array.from(this.claims.values()).map((claim) => ({
      claim,
      score: this.getCredibilityScore(claim.id),
    }));

    claimScores.sort((a, b) => a.score - b.score);
    
    return claimScores.slice(0, count).map((item) => item.claim);
  }

  /**
   * Clear all claims and evidence
   */
  clear(): void {
    this.claims.clear();
    this.evidence.clear();
    this.folEngine.clear();
    this.initializeCommonKnowledge();
  }

  /**
   * Get FOL engine (for advanced usage)
   */
  getFOLEngine(): FOLEngine {
    return this.folEngine;
  }

  /**
   * Create a simple claim from a statement
   */
  static createClaim(
    id: string,
    statement: string,
    predicate: string,
    ...terms: string[]
  ): Claim {
    return {
      id,
      statement,
      atom: FOLEngine.atom(predicate, ...terms),
      sources: [],
      timestamp: Date.now(),
    };
  }

  /**
   * Create evidence from description
   */
  static createEvidence(
    id: string,
    description: string,
    reliability: number,
    atoms: Atom[]
  ): Evidence {
    return {
      id,
      description,
      atoms,
      reliability,
      timestamp: Date.now(),
    };
  }
}
