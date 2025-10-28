/**
 * Resistance Model using Fuzzy Logic
 * Models community resistance to new information and memes
 */

import { FuzzyLogic, FuzzyVariable, FuzzyRule } from './fuzzyLogic';

export interface CommunityState {
  existingBeliefStrength: number; // [0-1] - How strongly held current beliefs are
  socialReinforcement: number; // [0-1] - Level of echo chamber effect
  trustInSource: number; // [0-1] - Trust in information source
  messageAlignment: number; // [0-1] - Alignment with existing beliefs
  exposureFrequency: number; // [0-1] - How often exposed to similar messages
}

export class ResistanceModel {
  private fuzzySystem: FuzzyLogic;

  constructor() {
    this.fuzzySystem = new FuzzyLogic();
    this.initializeFuzzySystem();
  }

  /**
   * Initialize the fuzzy logic system for resistance modeling
   */
  private initializeFuzzySystem(): void {
    // Input variables
    
    // 1. Existing Belief Strength
    const beliefStrength: FuzzyVariable = {
      name: 'belief_strength',
      range: [0, 1],
      sets: [
        {
          name: 'weak',
          membershipFunction: FuzzyLogic.trapezoidal(0, 0, 0.2, 0.4),
        },
        {
          name: 'moderate',
          membershipFunction: FuzzyLogic.triangular(0.3, 0.5, 0.7),
        },
        {
          name: 'strong',
          membershipFunction: FuzzyLogic.trapezoidal(0.6, 0.8, 1, 1),
        },
      ],
    };
    this.fuzzySystem.addInputVariable(beliefStrength);

    // 2. Social Reinforcement
    const socialReinforcement: FuzzyVariable = {
      name: 'social_reinforcement',
      range: [0, 1],
      sets: [
        {
          name: 'low',
          membershipFunction: FuzzyLogic.trapezoidal(0, 0, 0.2, 0.4),
        },
        {
          name: 'medium',
          membershipFunction: FuzzyLogic.triangular(0.3, 0.5, 0.7),
        },
        {
          name: 'high',
          membershipFunction: FuzzyLogic.trapezoidal(0.6, 0.8, 1, 1),
        },
      ],
    };
    this.fuzzySystem.addInputVariable(socialReinforcement);

    // 3. Trust in Source
    const trustInSource: FuzzyVariable = {
      name: 'trust_in_source',
      range: [0, 1],
      sets: [
        {
          name: 'low',
          membershipFunction: FuzzyLogic.trapezoidal(0, 0, 0.2, 0.4),
        },
        {
          name: 'medium',
          membershipFunction: FuzzyLogic.triangular(0.3, 0.5, 0.7),
        },
        {
          name: 'high',
          membershipFunction: FuzzyLogic.trapezoidal(0.6, 0.8, 1, 1),
        },
      ],
    };
    this.fuzzySystem.addInputVariable(trustInSource);

    // 4. Message Alignment
    const messageAlignment: FuzzyVariable = {
      name: 'message_alignment',
      range: [0, 1],
      sets: [
        {
          name: 'opposed',
          membershipFunction: FuzzyLogic.trapezoidal(0, 0, 0.2, 0.4),
        },
        {
          name: 'neutral',
          membershipFunction: FuzzyLogic.triangular(0.3, 0.5, 0.7),
        },
        {
          name: 'aligned',
          membershipFunction: FuzzyLogic.trapezoidal(0.6, 0.8, 1, 1),
        },
      ],
    };
    this.fuzzySystem.addInputVariable(messageAlignment);

    // 5. Exposure Frequency
    const exposureFrequency: FuzzyVariable = {
      name: 'exposure_frequency',
      range: [0, 1],
      sets: [
        {
          name: 'rare',
          membershipFunction: FuzzyLogic.trapezoidal(0, 0, 0.2, 0.4),
        },
        {
          name: 'occasional',
          membershipFunction: FuzzyLogic.triangular(0.3, 0.5, 0.7),
        },
        {
          name: 'frequent',
          membershipFunction: FuzzyLogic.trapezoidal(0.6, 0.8, 1, 1),
        },
      ],
    };
    this.fuzzySystem.addInputVariable(exposureFrequency);

    // Output variable: Resistance Level
    const resistance: FuzzyVariable = {
      name: 'resistance',
      range: [0, 1],
      sets: [
        {
          name: 'very_low',
          membershipFunction: FuzzyLogic.trapezoidal(0, 0, 0.1, 0.25),
        },
        {
          name: 'low',
          membershipFunction: FuzzyLogic.triangular(0.15, 0.3, 0.45),
        },
        {
          name: 'medium',
          membershipFunction: FuzzyLogic.triangular(0.35, 0.5, 0.65),
        },
        {
          name: 'high',
          membershipFunction: FuzzyLogic.triangular(0.55, 0.7, 0.85),
        },
        {
          name: 'very_high',
          membershipFunction: FuzzyLogic.trapezoidal(0.75, 0.9, 1, 1),
        },
      ],
    };
    this.fuzzySystem.addOutputVariable(resistance);

    // Define fuzzy rules
    this.defineResistanceRules();
  }

  /**
   * Define fuzzy rules for resistance calculation
   */
  private defineResistanceRules(): void {
    const rules: FuzzyRule[] = [
      // Rule 1: Strong beliefs + high echo chamber = very high resistance
      {
        antecedents: [
          { variable: 'belief_strength', set: 'strong' },
          { variable: 'social_reinforcement', set: 'high' },
        ],
        consequent: { variable: 'resistance', set: 'very_high' },
        weight: 1.0,
      },

      // Rule 2: Weak beliefs + low trust = high resistance
      {
        antecedents: [
          { variable: 'belief_strength', set: 'weak' },
          { variable: 'trust_in_source', set: 'low' },
        ],
        consequent: { variable: 'resistance', set: 'high' },
        weight: 0.9,
      },

      // Rule 3: High trust + aligned message = very low resistance
      {
        antecedents: [
          { variable: 'trust_in_source', set: 'high' },
          { variable: 'message_alignment', set: 'aligned' },
        ],
        consequent: { variable: 'resistance', set: 'very_low' },
        weight: 1.0,
      },

      // Rule 4: Opposed message + strong beliefs = very high resistance (confirmation bias)
      {
        antecedents: [
          { variable: 'message_alignment', set: 'opposed' },
          { variable: 'belief_strength', set: 'strong' },
        ],
        consequent: { variable: 'resistance', set: 'very_high' },
        weight: 1.0,
      },

      // Rule 5: Frequent exposure + medium trust = low resistance (familiarity effect)
      {
        antecedents: [
          { variable: 'exposure_frequency', set: 'frequent' },
          { variable: 'trust_in_source', set: 'medium' },
        ],
        consequent: { variable: 'resistance', set: 'low' },
        weight: 0.7,
      },

      // Rule 6: Moderate beliefs + neutral alignment = medium resistance
      {
        antecedents: [
          { variable: 'belief_strength', set: 'moderate' },
          { variable: 'message_alignment', set: 'neutral' },
        ],
        consequent: { variable: 'resistance', set: 'medium' },
        weight: 0.8,
      },

      // Rule 7: High social reinforcement + opposed message = very high resistance (echo chamber)
      {
        antecedents: [
          { variable: 'social_reinforcement', set: 'high' },
          { variable: 'message_alignment', set: 'opposed' },
        ],
        consequent: { variable: 'resistance', set: 'very_high' },
        weight: 0.95,
      },

      // Rule 8: Low social reinforcement + weak beliefs = low resistance
      {
        antecedents: [
          { variable: 'social_reinforcement', set: 'low' },
          { variable: 'belief_strength', set: 'weak' },
        ],
        consequent: { variable: 'resistance', set: 'low' },
        weight: 0.8,
      },

      // Rule 9: High trust + frequent exposure = very low resistance (social proof)
      {
        antecedents: [
          { variable: 'trust_in_source', set: 'high' },
          { variable: 'exposure_frequency', set: 'frequent' },
        ],
        consequent: { variable: 'resistance', set: 'very_low' },
        weight: 0.85,
      },

      // Rule 10: Opposed message + low trust = very high resistance
      {
        antecedents: [
          { variable: 'message_alignment', set: 'opposed' },
          { variable: 'trust_in_source', set: 'low' },
        ],
        consequent: { variable: 'resistance', set: 'very_high' },
        weight: 0.9,
      },

      // Rule 11: Aligned message + frequent exposure = very low resistance
      {
        antecedents: [
          { variable: 'message_alignment', set: 'aligned' },
          { variable: 'exposure_frequency', set: 'frequent' },
        ],
        consequent: { variable: 'resistance', set: 'very_low' },
        weight: 0.85,
      },

      // Rule 12: Neutral alignment + medium social reinforcement = medium resistance
      {
        antecedents: [
          { variable: 'message_alignment', set: 'neutral' },
          { variable: 'social_reinforcement', set: 'medium' },
        ],
        consequent: { variable: 'resistance', set: 'medium' },
        weight: 0.75,
      },
    ];

    rules.forEach((rule) => this.fuzzySystem.addRule(rule));
  }

  /**
   * Calculate resistance level for a community state
   */
  calculateResistance(state: CommunityState): number {
    const inputs = new Map<string, number>();
    inputs.set('belief_strength', state.existingBeliefStrength);
    inputs.set('social_reinforcement', state.socialReinforcement);
    inputs.set('trust_in_source', state.trustInSource);
    inputs.set('message_alignment', state.messageAlignment);
    inputs.set('exposure_frequency', state.exposureFrequency);

    const outputs = this.fuzzySystem.inference(inputs);
    return outputs.get('resistance') || 0.5;
  }

  /**
   * Calculate susceptibility (inverse of resistance)
   */
  calculateSusceptibility(state: CommunityState): number {
    return 1 - this.calculateResistance(state);
  }

  /**
   * Analyze resistance factors
   */
  analyzeResistance(state: CommunityState): {
    resistance: number;
    susceptibility: number;
    dominantFactors: string[];
    recommendation: string;
  } {
    const resistance = this.calculateResistance(state);
    const susceptibility = 1 - resistance;

    // Identify dominant factors
    const factors: Array<{ name: string; impact: number }> = [
      { name: 'Strong existing beliefs', impact: state.existingBeliefStrength },
      { name: 'Echo chamber effect', impact: state.socialReinforcement },
      { name: 'Source trustworthiness', impact: 1 - state.trustInSource },
      { name: 'Message opposition', impact: 1 - state.messageAlignment },
      { name: 'Low exposure', impact: 1 - state.exposureFrequency },
    ];

    factors.sort((a, b) => b.impact - a.impact);
    const dominantFactors = factors.slice(0, 3).map((f) => f.name);

    // Generate recommendation
    let recommendation = '';
    if (resistance > 0.7) {
      recommendation = 'Very high resistance. Consider: building trust, aligning messaging, or increasing exposure frequency.';
    } else if (resistance > 0.5) {
      recommendation = 'Moderate resistance. Gradual influence possible with persistent, aligned messaging.';
    } else if (resistance > 0.3) {
      recommendation = 'Low resistance. Good opportunity for influence with proper framing.';
    } else {
      recommendation = 'Very low resistance. High probability of successful influence.';
    }

    return {
      resistance,
      susceptibility,
      dominantFactors,
      recommendation,
    };
  }

  /**
   * Simulate resistance over time with repeated exposure
   */
  simulateExposureEffect(
    initialState: CommunityState,
    exposureCount: number
  ): Array<{ exposure: number; resistance: number }> {
    const results: Array<{ exposure: number; resistance: number }> = [];
    let currentState = { ...initialState };

    for (let i = 0; i <= exposureCount; i++) {
      const resistance = this.calculateResistance(currentState);
      results.push({ exposure: i, resistance });

      // Update state for next exposure
      // Increase exposure frequency
      currentState.exposureFrequency = Math.min(1, currentState.exposureFrequency + 0.1);
      
      // If aligned, slightly weaken existing opposed beliefs
      if (currentState.messageAlignment > 0.5) {
        currentState.existingBeliefStrength = Math.max(0, currentState.existingBeliefStrength - 0.05);
      }
      
      // Build trust with repeated exposure from same source
      currentState.trustInSource = Math.min(1, currentState.trustInSource + 0.03);
    }

    return results;
  }

  /**
   * Get the fuzzy system (for debugging/visualization)
   */
  getFuzzySystem(): FuzzyLogic {
    return this.fuzzySystem;
  }
}
