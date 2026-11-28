import { Ingredient, MeasurementMode } from '../types/recipe';

const FRACTIONS: Array<[number, string]> = [
  [0.125, '⅛'],
  [0.25, '¼'],
  [0.333, '⅓'],
  [0.375, '⅜'],
  [0.5, '½'],
  [0.625, '⅝'],
  [0.667, '⅔'],
  [0.75, '¾'],
  [0.875, '⅞'],
];

export function formatCookingQuantity(value: number, preferFraction = true): string {
  if (!Number.isFinite(value) || value <= 0) return '0';

  if (!preferFraction) {
    if (value >= 100) return Math.round(value).toString();
    if (value >= 10) return Number(value.toFixed(1)).toString();
    return Number(value.toFixed(2)).toString();
  }

  const whole = Math.floor(value);
  const remainder = value - whole;

  if (remainder < 0.06) {
    return whole === 0 ? Number(value.toFixed(2)).toString() : whole.toString();
  }
  if (remainder > 0.94) {
    return (whole + 1).toString();
  }

  for (const [dec, symbol] of FRACTIONS) {
    if (Math.abs(remainder - dec) <= 0.055) {
      return whole > 0 ? `${whole} ${symbol}` : symbol;
    }
  }

  if (value >= 10) return Number(value.toFixed(1)).toString();
  return Number(value.toFixed(2)).toString();
}

export interface FormattedIngredient {
  amountText: string;
  unitText: string;
  conversionNote?: string;
}

const ML_PER_CUP = 240;
const ML_PER_TBSP = 15;
const ML_PER_TSP = 5;
const ML_PER_FL_OZ = 29.5735;
const GRAMS_PER_OZ = 28.3495;

function toGrams(ingredient: Ingredient, qty: number): number | null {
  switch (ingredient.unit) {
    case 'g':
      return qty;
    case 'kg':
      return qty * 1000;
    case 'oz':
      return qty * GRAMS_PER_OZ;
    case 'cup':
      return ingredient.gramsPerCup ? qty * ingredient.gramsPerCup : null;
    case 'tbsp':
      if (ingredient.gramsPerTbsp) return qty * ingredient.gramsPerTbsp;
      if (ingredient.gramsPerCup) return qty * (ingredient.gramsPerCup / 16);
      return null;
    case 'tsp':
      if (ingredient.gramsPerTbsp) return qty * (ingredient.gramsPerTbsp / 3);
      if (ingredient.gramsPerCup) return qty * (ingredient.gramsPerCup / 48);
      return null;
    case 'ml':
      return ingredient.isLiquid ? qty : null;
    case 'l':
      return ingredient.isLiquid ? qty * 1000 : null;
    case 'unit':
      return ingredient.gramsPerUnit ? qty * ingredient.gramsPerUnit : null;
  }
}

function toMillilitres(ingredient: Ingredient, qty: number): number | null {
  if (!ingredient.isLiquid) return null;
  switch (ingredient.unit) {
    case 'ml':
      return qty;
    case 'l':
      return qty * 1000;
    case 'cup':
      return qty * ML_PER_CUP;
    case 'tbsp':
      return qty * ML_PER_TBSP;
    case 'tsp':
      return qty * ML_PER_TSP;
    case 'oz':
      return qty * ML_PER_FL_OZ;
    case 'g':
      return qty;
    case 'kg':
      return qty * 1000;
    default:
      return null;
  }
}

export function formatIngredient(
  ingredient: Ingredient,
  scaleFactor: number,
  mode: MeasurementMode
): FormattedIngredient {
  const scaledQty = ingredient.quantity * scaleFactor;

  if (mode === 'original') {
    if (ingredient.unit === 'unit') {
      return {
        amountText: formatCookingQuantity(scaledQty, true),
        unitText: ingredient.unitLabel || '',
      };
    }
    return {
      amountText: formatCookingQuantity(
        scaledQty,
        ingredient.unit === 'cup' || ingredient.unit === 'tbsp' || ingredient.unit === 'tsp'
      ),
      unitText: ingredient.unit,
    };
  }

  if (mode === 'metric') {
    if (ingredient.isLiquid) {
      const ml = toMillilitres(ingredient, scaledQty);
      if (ml !== null) {
        if (ml >= 1000) {
          return {
            amountText: formatCookingQuantity(ml / 1000, false),
            unitText: 'L',
          };
        }
        const roundedMl = ml >= 50 ? Math.round(ml / 5) * 5 : Math.round(ml);
        return {
          amountText: roundedMl.toString(),
          unitText: 'ml',
        };
      }
    }

    const grams = toGrams(ingredient, scaledQty);
    if (grams !== null) {
      if (ingredient.unit === 'unit') {
        return {
          amountText: formatCookingQuantity(scaledQty, true),
          unitText: ingredient.unitLabel || '',
          conversionNote: `approx. ${Math.round(grams)} g`,
        };
      }
      if (grams >= 1000) {
        return {
          amountText: formatCookingQuantity(grams / 1000, false),
          unitText: 'kg',
        };
      }
      const roundedG = grams >= 100 ? Math.round(grams / 5) * 5 : Math.round(grams);
      return {
        amountText: Math.max(1, roundedG).toString(),
        unitText: 'g',
      };
    }

    return {
      amountText: formatCookingQuantity(scaledQty, true),
      unitText: ingredient.unit === 'unit' ? ingredient.unitLabel || '' : ingredient.unit,
    };
  }

  if (mode === 'cups') {
    if (ingredient.isLiquid) {
      const ml = toMillilitres(ingredient, scaledQty);
      if (ml !== null) {
        if (ml >= 58) {
          return {
            amountText: formatCookingQuantity(ml / ML_PER_CUP, true),
            unitText: ml / ML_PER_CUP > 1.05 ? 'cups' : 'cup',
          };
        }
        if (ml >= 12) {
          return {
            amountText: formatCookingQuantity(ml / ML_PER_TBSP, true),
            unitText: 'tbsp',
          };
        }
        return {
          amountText: formatCookingQuantity(ml / ML_PER_TSP, true),
          unitText: 'tsp',
        };
      }
    }

    const grams = toGrams(ingredient, scaledQty);
    if (grams !== null && (ingredient.gramsPerCup || ingredient.gramsPerTbsp)) {
      if (ingredient.unit === 'unit') {
        return {
          amountText: formatCookingQuantity(scaledQty, true),
          unitText: ingredient.unitLabel || '',
        };
      }
      const gPerCup = ingredient.gramsPerCup || (ingredient.gramsPerTbsp! * 16);
      const cups = grams / gPerCup;
      if (cups >= 0.24) {
        return {
          amountText: formatCookingQuantity(cups, true),
          unitText: cups > 1.05 ? 'cups' : 'cup',
        };
      }
      const gPerTbsp = ingredient.gramsPerTbsp || (gPerCup / 16);
      const tbsp = grams / gPerTbsp;
      if (tbsp >= 0.9) {
        return {
          amountText: formatCookingQuantity(tbsp, true),
          unitText: 'tbsp',
        };
      }
      return {
        amountText: formatCookingQuantity(tbsp * 3, true),
        unitText: 'tsp',
      };
    }

    return {
      amountText: formatCookingQuantity(scaledQty, true),
      unitText: ingredient.unit === 'unit' ? ingredient.unitLabel || '' : ingredient.unit,
    };
  }

  // mode === 'oz'
  if (ingredient.isLiquid) {
    const ml = toMillilitres(ingredient, scaledQty);
    if (ml !== null) {
      const flOz = ml / ML_PER_FL_OZ;
      return {
        amountText: formatCookingQuantity(flOz, false),
        unitText: 'fl oz',
      };
    }
  }

  const grams = toGrams(ingredient, scaledQty);
  if (grams !== null) {
    if (ingredient.unit === 'unit') {
      return {
        amountText: formatCookingQuantity(scaledQty, true),
        unitText: ingredient.unitLabel || '',
        conversionNote: `approx. ${(grams / GRAMS_PER_OZ).toFixed(1)} oz`,
      };
    }
    return {
      amountText: formatCookingQuantity(grams / GRAMS_PER_OZ, false),
      unitText: 'oz',
    };
  }

  return {
    amountText: formatCookingQuantity(scaledQty, true),
    unitText: ingredient.unit === 'unit' ? ingredient.unitLabel || '' : ingredient.unit,
  };
}
