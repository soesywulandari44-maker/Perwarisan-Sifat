import { DominanceMode, GenotypeOption, LabTrial, OrganismSpec } from '../types/learning';

/**
 * Mengonversi tipe genotipe abstrak ('AA' | 'Aa' | 'aa') ke simbol alel nyata organisme.
 */
export function formatGenotype(
  type: GenotypeOption,
  domSym: string,
  recSym: string
): string {
  if (type === 'AA') return `${domSym}${domSym}`;
  if (type === 'Aa') return `${domSym}${recSym}`;
  return `${recSym}${recSym}`;
}

/**
 * Menghasilkan 2 gamet dari genotipe induk sesuai Hukum Mendel I (Segregasi).
 */
export function getGametes(
  type: GenotypeOption,
  domSym: string,
  recSym: string
): [string, string] {
  if (type === 'AA') return [domSym, domSym];
  if (type === 'Aa') return [domSym, recSym];
  return [recSym, recSym];
}

/**
 * Menggabungkan dua gamet dengan aturan penulisan genetika: huruf kapital di depan.
 */
export function combineGametes(
  g1: string,
  g2: string,
  domSym: string,
  recSym: string
): string {
  if (g1 === domSym && g2 === domSym) return `${domSym}${domSym}`;
  if (g1 === recSym && g2 === recSym) return `${recSym}${recSym}`;
  return `${domSym}${recSym}`;
}

/**
 * Menentukan kategori genotipe ('AA' | 'Aa' | 'aa') dari string genotipe.
 */
export function classifyGenotype(
  genotype: string,
  domSym: string,
  recSym: string
): GenotypeOption {
  if (genotype === `${domSym}${domSym}`) return 'AA';
  if (genotype === `${recSym}${recSym}`) return 'aa';
  return 'Aa';
}

/**
 * Menghitung matriks Tabel Punnett 2x2 beserta distribusi teoretis genotipe & fenotipe.
 */
export function computePunnettMatrix(
  organism: OrganismSpec,
  p1: GenotypeOption,
  p2: GenotypeOption,
  dominanceMode: DominanceMode
) {
  const dom = organism.dominantSymbol;
  const rec = organism.recessiveSymbol;

  const g1 = getGametes(p1, dom, rec); // kolom (atas)
  const g2 = getGametes(p2, dom, rec); // baris (kiri)

  const cells: Array<{
    row: number;
    col: number;
    gameteTop: string;
    gameteLeft: string;
    genotype: string;
    type: GenotypeOption;
    phenotype: string;
    color: string;
  }> = [];

  const genoCounts: Record<string, number> = {
    [`${dom}${dom}`]: 0,
    [`${dom}${rec}`]: 0,
    [`${rec}${rec}`]: 0,
  };

  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const genotype = combineGametes(g1[c], g2[r], dom, rec);
      const type = classifyGenotype(genotype, dom, rec);
      genoCounts[genotype] = (genoCounts[genotype] || 0) + 1;

      let phenotype = organism.dominantPhenotype;
      let color = organism.dominantColor;
      if (type === 'aa') {
        phenotype = organism.recessivePhenotype;
        color = organism.recessiveColor;
      } else if (type === 'Aa' && dominanceMode === 'incomplete') {
        phenotype = organism.intermediatePhenotype;
        color = organism.intermediateColor;
      }

      cells.push({
        row: r,
        col: c,
        gameteTop: g1[c],
        gameteLeft: g2[r],
        genotype,
        type,
        phenotype,
        color,
      });
    }
  }

  // Hitung persentase fenotipe teoretis
  const phenoMap = new Map<string, { label: string; count: number; color: string }>();
  for (const cell of cells) {
    const existing = phenoMap.get(cell.phenotype);
    if (existing) {
      existing.count += 1;
    } else {
      phenoMap.set(cell.phenotype, {
        label: cell.phenotype,
        count: 1,
        color: cell.color,
      });
    }
  }

  const theoreticalPhenotypes = Array.from(phenoMap.values()).map((p) => ({
    label: p.label,
    percentage: (p.count / 4) * 100,
    color: p.color,
  }));

  return {
    gametesTop: g1,
    gametesLeft: g2,
    cells,
    genoCounts,
    theoreticalPhenotypes,
  };
}

/**
 * Menjalankan simulasi stokastik Hukum Mendel I sebanyak N individu.
 * Setiap keturunan memilih 1 gamet acak dari P1 (p=0.5) dan 1 gamet acak dari P2 (p=0.5).
 */
export function runStochasticSimulation(
  organism: OrganismSpec,
  p1: GenotypeOption,
  p2: GenotypeOption,
  dominanceMode: DominanceMode,
  sampleSize: number
): {
  individuals: Array<{ genotype: string; type: GenotypeOption; phenotype: string; color: string }>;
  trial: LabTrial;
} {
  const dom = organism.dominantSymbol;
  const rec = organism.recessiveSymbol;
  const matrix = computePunnettMatrix(organism, p1, p2, dominanceMode);

  const simGenoCounts: Record<string, number> = {
    [`${dom}${dom}`]: 0,
    [`${dom}${rec}`]: 0,
    [`${rec}${rec}`]: 0,
  };

  const simPhenoCounts = new Map<string, { label: string; count: number; color: string }>();
  for (const tp of matrix.theoreticalPhenotypes) {
    simPhenoCounts.set(tp.label, { label: tp.label, count: 0, color: tp.color });
  }

  const individuals: Array<{
    genotype: string;
    type: GenotypeOption;
    phenotype: string;
    color: string;
  }> = [];

  for (let i = 0; i < sampleSize; i++) {
    const a1 = matrix.gametesTop[Math.random() < 0.5 ? 0 : 1];
    const a2 = matrix.gametesLeft[Math.random() < 0.5 ? 0 : 1];
    const genotype = combineGametes(a1, a2, dom, rec);
    const type = classifyGenotype(genotype, dom, rec);

    let phenotype = organism.dominantPhenotype;
    let color = organism.dominantColor;
    if (type === 'aa') {
      phenotype = organism.recessivePhenotype;
      color = organism.recessiveColor;
    } else if (type === 'Aa' && dominanceMode === 'incomplete') {
      phenotype = organism.intermediatePhenotype;
      color = organism.intermediateColor;
    }

    simGenoCounts[genotype] = (simGenoCounts[genotype] || 0) + 1;
    const phenoEntry = simPhenoCounts.get(phenotype);
    if (phenoEntry) {
      phenoEntry.count += 1;
    } else {
      simPhenoCounts.set(phenotype, { label: phenotype, count: 1, color });
    }

    individuals.push({ genotype, type, phenotype, color });
  }

  const simulatedPhenotypes = Array.from(simPhenoCounts.values()).map((p) => ({
    label: p.label,
    count: p.count,
    percentage: Number(((p.count / sampleSize) * 100).toFixed(1)),
    color: p.color,
  }));

  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const trial: LabTrial = {
    id: `trial_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: timeStr,
    organismId: organism.id,
    organismName: organism.name,
    traitName: organism.traitName,
    dominanceMode,
    parent1: formatGenotype(p1, dom, rec),
    parent2: formatGenotype(p2, dom, rec),
    sampleSize,
    theoreticalGenotypes: matrix.genoCounts,
    theoreticalPhenotypes: matrix.theoreticalPhenotypes,
    simulatedGenotypes: simGenoCounts,
    simulatedPhenotypes,
  };

  return { individuals, trial };
}

/**
 * Menghitung GCD untuk menyederhanakan rasio bulat.
 */
export function simplifyRatio(counts: number[]): string {
  const nonZero = counts.filter((c) => c > 0);
  if (nonZero.length === 0) return '0';
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = nonZero.reduce((acc, val) => gcd(acc, val));
  return counts.map((c) => Math.round(c / divisor)).join(' : ');
}
