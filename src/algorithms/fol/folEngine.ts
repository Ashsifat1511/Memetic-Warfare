/**
 * First-Order Logic Engine
 * Implements FOL inference for fact-checking and logical reasoning
 */

export type Term = string | Variable;
export type Predicate = string;

export interface Variable {
  type: 'variable';
  name: string;
}

export interface Constant {
  type: 'constant';
  value: string;
}

export interface Atom {
  predicate: Predicate;
  terms: Term[];
}

export interface Clause {
  head: Atom;
  body: Atom[];
}

export interface Substitution {
  [variable: string]: Term;
}

export class FOLEngine {
  private knowledgeBase: Clause[];
  private facts: Atom[];

  constructor() {
    this.knowledgeBase = [];
    this.facts = [];
  }

  /**
   * Add a fact to the knowledge base
   */
  addFact(fact: Atom): void {
    this.facts.push(fact);
  }

  /**
   * Add a rule to the knowledge base
   */
  addRule(rule: Clause): void {
    this.knowledgeBase.push(rule);
  }

  /**
   * Create a variable
   */
  static variable(name: string): Variable {
    return { type: 'variable', name };
  }

  /**
   * Create an atom (predicate with terms)
   */
  static atom(predicate: string, ...terms: Term[]): Atom {
    return { predicate, terms };
  }

  /**
   * Create a rule (clause)
   */
  static rule(head: Atom, ...body: Atom[]): Clause {
    return { head, body };
  }

  /**
   * Check if a term is a variable
   */
  private isVariable(term: Term): term is Variable {
    return typeof term === 'object' && term.type === 'variable';
  }

  /**
   * Apply substitution to a term
   */
  private applySubstitution(term: Term, substitution: Substitution): Term {
    if (this.isVariable(term)) {
      const substitute = substitution[term.name];
      if (substitute) {
        return this.applySubstitution(substitute, substitution);
      }
    }
    return term;
  }

  /**
   * Apply substitution to an atom
   */
  private applySubstitutionToAtom(atom: Atom, substitution: Substitution): Atom {
    return {
      predicate: atom.predicate,
      terms: atom.terms.map((term) => this.applySubstitution(term, substitution)),
    };
  }

  /**
   * Unification algorithm
   * Attempts to make two terms identical by finding appropriate substitutions
   */
  unify(term1: Term, term2: Term, substitution: Substitution = {}): Substitution | null {
    // Apply existing substitutions
    term1 = this.applySubstitution(term1, substitution);
    term2 = this.applySubstitution(term2, substitution);

    // If terms are identical
    if (this.termsEqual(term1, term2)) {
      return substitution;
    }

    // If term1 is a variable
    if (this.isVariable(term1)) {
      if (this.occursCheck(term1.name, term2, substitution)) {
        return null; // Occurs check failed
      }
      return { ...substitution, [term1.name]: term2 };
    }

    // If term2 is a variable
    if (this.isVariable(term2)) {
      if (this.occursCheck(term2.name, term1, substitution)) {
        return null; // Occurs check failed
      }
      return { ...substitution, [term2.name]: term1 };
    }

    // Terms don't unify
    return null;
  }

  /**
   * Unify two atoms
   */
  unifyAtoms(atom1: Atom, atom2: Atom, substitution: Substitution = {}): Substitution | null {
    // Predicates must match
    if (atom1.predicate !== atom2.predicate) {
      return null;
    }

    // Number of terms must match
    if (atom1.terms.length !== atom2.terms.length) {
      return null;
    }

    // Unify all terms
    let currentSub = { ...substitution };
    for (let i = 0; i < atom1.terms.length; i++) {
      const unified = this.unify(atom1.terms[i], atom2.terms[i], currentSub);
      if (!unified) {
        return null;
      }
      currentSub = unified;
    }

    return currentSub;
  }

  /**
   * Check if two terms are equal
   */
  private termsEqual(term1: Term, term2: Term): boolean {
    if (this.isVariable(term1) && this.isVariable(term2)) {
      return term1.name === term2.name;
    }
    if (!this.isVariable(term1) && !this.isVariable(term2)) {
      return term1 === term2;
    }
    return false;
  }

  /**
   * Occurs check - prevents infinite structures
   */
  private occursCheck(varName: string, term: Term, substitution: Substitution): boolean {
    term = this.applySubstitution(term, substitution);
    
    if (this.isVariable(term)) {
      return term.name === varName;
    }
    
    return false;
  }

  /**
   * Forward chaining inference
   * Derives new facts from existing facts and rules
   */
  forwardChain(): Atom[] {
    const derivedFacts: Atom[] = [...this.facts];
    let newFactsAdded = true;

    while (newFactsAdded) {
      newFactsAdded = false;

      for (const rule of this.knowledgeBase) {
        // Try to satisfy all body atoms
        const substitutions = this.findSubstitutions(rule.body, derivedFacts);

        for (const sub of substitutions) {
          const newFact = this.applySubstitutionToAtom(rule.head, sub);
          
          // Check if this fact is new
          if (!this.factExists(newFact, derivedFacts)) {
            derivedFacts.push(newFact);
            newFactsAdded = true;
          }
        }
      }
    }

    return derivedFacts;
  }

  /**
   * Find all substitutions that satisfy a list of goals
   */
  private findSubstitutions(goals: Atom[], facts: Atom[]): Substitution[] {
    if (goals.length === 0) {
      return [{}];
    }

    const [firstGoal, ...restGoals] = goals;
    const results: Substitution[] = [];

    for (const fact of facts) {
      const sub = this.unifyAtoms(firstGoal, fact);
      if (sub) {
        // Apply substitution to remaining goals
        const substitutedGoals = restGoals.map((goal) =>
          this.applySubstitutionToAtom(goal, sub)
        );
        
        // Recursively find substitutions for remaining goals
        const restSubs = this.findSubstitutions(substitutedGoals, facts);
        
        for (const restSub of restSubs) {
          results.push({ ...sub, ...restSub });
        }
      }
    }

    return results;
  }

  /**
   * Backward chaining inference
   * Tries to prove a goal by working backwards from it
   */
  backwardChain(goal: Atom, depth: number = 10): boolean {
    if (depth <= 0) return false;

    // Check if goal is a fact
    if (this.factExists(goal, this.facts)) {
      return true;
    }

    // Try to prove using rules
    for (const rule of this.knowledgeBase) {
      const sub = this.unifyAtoms(goal, rule.head);
      if (sub) {
        // Try to prove all body atoms
        const allBodyProven = rule.body.every((bodyAtom) => {
          const substitutedAtom = this.applySubstitutionToAtom(bodyAtom, sub);
          return this.backwardChain(substitutedAtom, depth - 1);
        });

        if (allBodyProven) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Query the knowledge base
   */
  query(goal: Atom): { success: boolean; substitutions: Substitution[] } {
    const allFacts = this.forwardChain();
    const substitutions: Substitution[] = [];

    for (const fact of allFacts) {
      const sub = this.unifyAtoms(goal, fact);
      if (sub) {
        substitutions.push(sub);
      }
    }

    return {
      success: substitutions.length > 0,
      substitutions,
    };
  }

  /**
   * Check if a fact exists in a list of facts
   */
  private factExists(fact: Atom, facts: Atom[]): boolean {
    return facts.some((f) => this.atomsEqual(f, fact));
  }

  /**
   * Check if two atoms are equal
   */
  private atomsEqual(atom1: Atom, atom2: Atom): boolean {
    if (atom1.predicate !== atom2.predicate) return false;
    if (atom1.terms.length !== atom2.terms.length) return false;
    
    return atom1.terms.every((term, i) => this.termsEqual(term, atom2.terms[i]));
  }

  /**
   * Get all facts
   */
  getFacts(): Atom[] {
    return [...this.facts];
  }

  /**
   * Get all rules
   */
  getRules(): Clause[] {
    return [...this.knowledgeBase];
  }

  /**
   * Clear knowledge base
   */
  clear(): void {
    this.knowledgeBase = [];
    this.facts = [];
  }

  /**
   * Atom to string representation
   */
  static atomToString(atom: Atom): string {
    const termsStr = atom.terms
      .map((term) => {
        if (typeof term === 'object' && term.type === 'variable') {
          return term.name;
        }
        return term;
      })
      .join(', ');
    
    return `${atom.predicate}(${termsStr})`;
  }

  /**
   * Clause to string representation
   */
  static clauseToString(clause: Clause): string {
    const headStr = FOLEngine.atomToString(clause.head);
    if (clause.body.length === 0) {
      return headStr;
    }
    const bodyStr = clause.body.map((atom) => FOLEngine.atomToString(atom)).join(', ');
    return `${headStr} :- ${bodyStr}`;
  }

  /**
   * Print knowledge base
   */
  printKnowledgeBase(): string {
    const factsStr = this.facts.map((fact) => FOLEngine.atomToString(fact)).join('\n');
    const rulesStr = this.knowledgeBase.map((rule) => FOLEngine.clauseToString(rule)).join('\n');
    
    return `Facts:\n${factsStr}\n\nRules:\n${rulesStr}`;
  }
}
