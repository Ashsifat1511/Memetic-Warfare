/**
 * Fuzzy Logic Implementation
 * Fuzzy inference system for modeling uncertainty
 */

export type MembershipFunction = (value: number) => number;

export interface FuzzySet {
  name: string;
  membershipFunction: MembershipFunction;
}

export interface FuzzyVariable {
  name: string;
  range: [number, number];
  sets: FuzzySet[];
}

export interface FuzzyRule {
  antecedents: Array<{ variable: string; set: string }>; // IF conditions
  consequent: { variable: string; set: string }; // THEN result
  weight: number; // Rule strength [0-1]
}

export class FuzzyLogic {
  private inputVariables: Map<string, FuzzyVariable>;
  private outputVariables: Map<string, FuzzyVariable>;
  private rules: FuzzyRule[];

  constructor() {
    this.inputVariables = new Map();
    this.outputVariables = new Map();
    this.rules = [];
  }

  /**
   * Add an input variable
   */
  addInputVariable(variable: FuzzyVariable): void {
    this.inputVariables.set(variable.name, variable);
  }

  /**
   * Add an output variable
   */
  addOutputVariable(variable: FuzzyVariable): void {
    this.outputVariables.set(variable.name, variable);
  }

  /**
   * Add a fuzzy rule
   */
  addRule(rule: FuzzyRule): void {
    this.rules.push(rule);
  }

  /**
   * Triangular membership function
   */
  static triangular(a: number, b: number, c: number): MembershipFunction {
    return (x: number): number => {
      if (x <= a || x >= c) return 0;
      if (x === b) return 1;
      if (x < b) return (x - a) / (b - a);
      return (c - x) / (c - b);
    };
  }

  /**
   * Trapezoidal membership function
   */
  static trapezoidal(a: number, b: number, c: number, d: number): MembershipFunction {
    return (x: number): number => {
      if (x <= a || x >= d) return 0;
      if (x >= b && x <= c) return 1;
      if (x < b) return (x - a) / (b - a);
      return (d - x) / (d - c);
    };
  }

  /**
   * Gaussian membership function
   */
  static gaussian(mean: number, sigma: number): MembershipFunction {
    return (x: number): number => {
      return Math.exp(-Math.pow(x - mean, 2) / (2 * sigma * sigma));
    };
  }

  /**
   * Sigmoid membership function
   */
  static sigmoid(a: number, c: number): MembershipFunction {
    return (x: number): number => {
      return 1 / (1 + Math.exp(-a * (x - c)));
    };
  }

  /**
   * Fuzzification: Convert crisp input to fuzzy values
   */
  fuzzify(variableName: string, crispValue: number): Map<string, number> {
    const variable = this.inputVariables.get(variableName);
    if (!variable) {
      throw new Error(`Variable ${variableName} not found`);
    }

    const fuzzyValues = new Map<string, number>();
    
    variable.sets.forEach((set) => {
      const membershipDegree = set.membershipFunction(crispValue);
      fuzzyValues.set(set.name, membershipDegree);
    });

    return fuzzyValues;
  }

  /**
   * Evaluate fuzzy rules
   */
  evaluateRules(inputs: Map<string, number>): Map<string, Map<string, number>> {
    const outputActivations = new Map<string, Map<string, number>>();

    this.rules.forEach((rule) => {
      // Calculate rule activation (minimum of antecedents - AND operation)
      let activation = 1.0;
      
      rule.antecedents.forEach((antecedent) => {
        const inputValue = inputs.get(antecedent.variable);
        if (inputValue === undefined) return;
        
        const variable = this.inputVariables.get(antecedent.variable);
        if (!variable) return;
        
        const set = variable.sets.find((s) => s.name === antecedent.set);
        if (!set) return;
        
        const membershipDegree = set.membershipFunction(inputValue);
        activation = Math.min(activation, membershipDegree);
      });

      // Apply rule weight
      activation *= rule.weight;

      // Store activation for consequent
      const outputVar = rule.consequent.variable;
      const outputSet = rule.consequent.set;
      
      if (!outputActivations.has(outputVar)) {
        outputActivations.set(outputVar, new Map());
      }
      
      const currentActivation = outputActivations.get(outputVar)!.get(outputSet) || 0;
      outputActivations.get(outputVar)!.set(outputSet, Math.max(currentActivation, activation));
    });

    return outputActivations;
  }

  /**
   * Defuzzification using centroid method
   */
  defuzzify(outputVariable: string, activations: Map<string, number>): number {
    const variable = this.outputVariables.get(outputVariable);
    if (!variable) {
      throw new Error(`Output variable ${outputVariable} not found`);
    }

    const [min, max] = variable.range;
    const steps = 100;
    const stepSize = (max - min) / steps;

    let numerator = 0;
    let denominator = 0;

    // Calculate centroid
    for (let i = 0; i <= steps; i++) {
      const x = min + i * stepSize;
      let maxMembership = 0;

      // For each fuzzy set, get the minimum of its membership and activation
      variable.sets.forEach((set) => {
        const activation = activations.get(set.name) || 0;
        const membership = Math.min(set.membershipFunction(x), activation);
        maxMembership = Math.max(maxMembership, membership);
      });

      numerator += x * maxMembership;
      denominator += maxMembership;
    }

    if (denominator === 0) {
      // Return middle of range if no activation
      return (min + max) / 2;
    }

    return numerator / denominator;
  }

  /**
   * Inference: Complete fuzzy inference process
   */
  inference(inputs: Map<string, number>): Map<string, number> {
    // Fuzzify all inputs
    const fuzzifiedInputs = new Map<string, number>();
    inputs.forEach((value, variableName) => {
      fuzzifiedInputs.set(variableName, value);
    });

    // Evaluate rules
    const activations = this.evaluateRules(fuzzifiedInputs);

    // Defuzzify all outputs
    const outputs = new Map<string, number>();
    activations.forEach((setActivations, variableName) => {
      const crispOutput = this.defuzzify(variableName, setActivations);
      outputs.set(variableName, crispOutput);
    });

    return outputs;
  }

  /**
   * Get all rules
   */
  getRules(): FuzzyRule[] {
    return [...this.rules];
  }

  /**
   * Clear all rules
   */
  clearRules(): void {
    this.rules = [];
  }

  /**
   * Get input variable
   */
  getInputVariable(name: string): FuzzyVariable | undefined {
    return this.inputVariables.get(name);
  }

  /**
   * Get output variable
   */
  getOutputVariable(name: string): FuzzyVariable | undefined {
    return this.outputVariables.get(name);
  }
}
