// Common crystal hydrates with the molar masses of the hydrate and of the anhydrous salt,
// g/mol (standard atomic weights, rounded to 0.01; the same basis as reagents.ts).
export const HYDRATES: { ru: string; en: string; formula: string; anhydrous: string; Mh: number; Ma: number }[] = [
    { ru: "Меди сульфат 5-водный", en: "Copper sulfate pentahydrate", formula: "CuSO₄·5H₂O", anhydrous: "CuSO₄", Mh: 249.69, Ma: 159.61 },
    { ru: "Магния сульфат 7-водный", en: "Magnesium sulfate heptahydrate", formula: "MgSO₄·7H₂O", anhydrous: "MgSO₄", Mh: 246.47, Ma: 120.37 },
    { ru: "Железа сульфат 7-водный", en: "Iron(II) sulfate heptahydrate", formula: "FeSO₄·7H₂O", anhydrous: "FeSO₄", Mh: 278.01, Ma: 151.91 },
    { ru: "Натрия тиосульфат 5-водный", en: "Sodium thiosulfate pentahydrate", formula: "Na₂S₂O₃·5H₂O", anhydrous: "Na₂S₂O₃", Mh: 248.18, Ma: 158.11 },
    { ru: "Натрия гидрофосфат 12-водный", en: "Disodium hydrogen phosphate dodecahydrate", formula: "Na₂HPO₄·12H₂O", anhydrous: "Na₂HPO₄", Mh: 358.14, Ma: 141.96 },
    { ru: "Натрия карбонат 10-водный", en: "Sodium carbonate decahydrate", formula: "Na₂CO₃·10H₂O", anhydrous: "Na₂CO₃", Mh: 286.14, Ma: 105.99 },
    { ru: "Кальция хлорид 6-водный", en: "Calcium chloride hexahydrate", formula: "CaCl₂·6H₂O", anhydrous: "CaCl₂", Mh: 219.08, Ma: 110.98 },
];
