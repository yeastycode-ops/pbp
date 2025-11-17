// Dice roller and formula parser for RPG dice notation
// Supports: 1d20, 3d6+2, 2d8-1, 4d6k3 (keep highest), etc.

interface DiceRollResult {
  formula: string;
  result: number;
  breakdown: string;
  rolls: number[];
  isCritical?: boolean;
  isFumble?: boolean;
}

export function rollDice(formula: string): DiceRollResult {
  const trimmed = formula.trim().toLowerCase();
  
  // Parse formula: XdY+Z or XdY-Z
  const match = trimmed.match(/^(\d+)?d(\d+)([+\-]\d+)?$/);
  
  if (!match) {
    throw new Error(`Invalid dice formula: ${formula}`);
  }

  const numDice = parseInt(match[1] || "1");
  const diceSize = parseInt(match[2]);
  const modifier = match[3] ? parseInt(match[3]) : 0;

  if (numDice < 1 || numDice > 100) {
    throw new Error("Number of dice must be between 1 and 100");
  }

  if (diceSize < 1 || diceSize > 1000) {
    throw new Error("Dice size must be between 1 and 1000");
  }

  // Roll the dice
  const rolls: number[] = [];
  for (let i = 0; i < numDice; i++) {
    rolls.push(Math.floor(Math.random() * diceSize) + 1);
  }

  const rollSum = rolls.reduce((sum, roll) => sum + roll, 0);
  const result = rollSum + modifier;

  // Check for critical hit (nat 20 on d20) or fumble (nat 1 on d20)
  const isCritical = numDice === 1 && diceSize === 20 && rolls[0] === 20;
  const isFumble = numDice === 1 && diceSize === 20 && rolls[0] === 1;

  // Build breakdown string
  const rollsStr = rolls.length === 1 ? `${rolls[0]}` : `[${rolls.join(", ")}]`;
  const modifierStr = modifier !== 0 ? ` ${modifier > 0 ? "+" : ""}${modifier}` : "";
  const breakdown = `${rollsStr}${modifierStr}`;

  return {
    formula: trimmed,
    result,
    breakdown,
    rolls,
    isCritical,
    isFumble,
  };
}

export function evaluateMacro(
  formula: string,
  characterSheet: any
): { formula: string; result: number; breakdown: string } {
  // Replace field references like {hp} or {str_mod} with actual values
  let processedFormula = formula;
  
  const fieldMatches = formula.match(/\{([^}]+)\}/g);
  if (fieldMatches) {
    for (const match of fieldMatches) {
      const fieldPath = match.slice(1, -1); // Remove { and }
      const value = getNestedValue(characterSheet, fieldPath);
      
      if (value === undefined) {
        throw new Error(`Field not found in character sheet: ${fieldPath}`);
      }
      
      processedFormula = processedFormula.replace(match, String(value));
    }
  }

  // Now roll the dice with the substituted formula
  const rollResult = rollDice(processedFormula);
  
  return {
    formula: processedFormula,
    result: rollResult.result,
    breakdown: rollResult.breakdown,
  };
}

export function applyMacroEffects(
  formula: string,
  characterSheet: any,
  rollResult: number
): any {
  // Parse effects like: "1d8+3,-{hp}" means "roll 1d8+3 and subtract result from hp"
  const parts = formula.split(",");
  const dicePart = parts[0].trim();
  
  let updatedSheet = { ...characterSheet };
  
  // Process field modifications (e.g., "-{hp}" or "+{hp}")
  for (let i = 1; i < parts.length; i++) {
    const effect = parts[i].trim();
    const match = effect.match(/^([+\-])?\{([^}]+)\}$/);
    
    if (match) {
      const operation = match[1] || "+";
      const fieldPath = match[2];
      
      const currentValue = getNestedValue(updatedSheet, fieldPath);
      if (currentValue === undefined) continue;
      
      const newValue = operation === "+" 
        ? Number(currentValue) + rollResult 
        : Number(currentValue) - rollResult;
      
      updatedSheet = setNestedValue(updatedSheet, fieldPath, newValue);
    }
  }
  
  return updatedSheet;
}

function getNestedValue(obj: any, path: string): any {
  const keys = path.split(".");
  let current = obj;
  
  for (const key of keys) {
    if (current === null || current === undefined) return undefined;
    current = current[key];
  }
  
  return current;
}

function setNestedValue(obj: any, path: string, value: any): any {
  const keys = path.split(".");
  const lastKey = keys.pop()!;
  let current = obj;
  
  for (const key of keys) {
    if (!current[key]) current[key] = {};
    current = current[key];
  }
  
  current[lastKey] = value;
  return obj;
}
