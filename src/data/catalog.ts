import l10261 from './base/02_LIMPO_BLOCO2_DIR-ADMIN_L10261.json';
import l8429 from './base/02_LIMPO_BLOCO2_DIR-ADMIN_L8429.json';
import cc from './base/02_LIMPO_BLOCO2_DIR-CIVIL_CC.json';
import lindb from './base/02_LIMPO_BLOCO2_DIR-CIVIL_LINDB.json';
import cf88 from './base/02_LIMPO_BLOCO2_DIR-CONST_CF88.json';
import cp from './base/02_LIMPO_BLOCO2_DIR-PENAL_CP.json';
import cpc from './base/02_LIMPO_BLOCO2_DIR-PROCCIVIL_CPC.json';
import l9099 from './base/02_LIMPO_BLOCO2_DIR-PROCPENAL-E-CIVIL_L9099.json';
import cpp from './base/02_LIMPO_BLOCO2_DIR-PROCPENAL_CPP.json';
import l11608 from './base/02_LIMPO_BLOCO2_LEG-ESP_L11608-TAXA.json';
import l6830 from './base/02_LIMPO_BLOCO2_LEG-ESP_L6830.json';
import res354 from './base/02_LIMPO_BLOCO2_LEG-ESP_RES354-CNJ.json';
import nscgj from './base/NSCGJ-TOMO-I-EDITAL-2026.json';
import l13146 from './base/02_LIMPO_BLOCO3_ATUALIDADES_L13146.json';
import matPort from './base/02_MATRIZ_BLOCO1_PORTUGUES.json';
import matAtual from './base/02_MATRIZ_BLOCO3_ATUALIDADES-2026.json';
import matInfo from './base/02_MATRIZ_BLOCO3_INFORMATICA.json';
import matRlm from './base/02_MATRIZ_BLOCO3_MAT-RLM.json';

import lote00 from '../../lotes_importacao/LOTE_00_AMOSTRA_INICIAL.json';
import lote01 from '../../lotes_importacao/LOTE_01_BASE_INICIAL_TJSP_2026.json';
import lote02 from '../../lotes_importacao/LOTE_02_BLOCO1_PORTUGUES.json';
import lote03 from '../../lotes_importacao/LOTE_03_BLOCO2_NSCGJ.json';
import lote04 from '../../lotes_importacao/LOTE_04_BLOCO2_CPC.json';
import lote05 from '../../lotes_importacao/LOTE_05_BLOCO2_CPP.json';
import lote06 from '../../lotes_importacao/LOTE_06_BLOCO2_PENAL.json';
import lote07 from '../../lotes_importacao/LOTE_07_BLOCO2_CONSTITUCIONAL.json';
import lote08 from '../../lotes_importacao/LOTE_08_BLOCO2_ADMINISTRATIVO.json';
import lote09 from '../../lotes_importacao/LOTE_09_BLOCO2_CIVIL.json';
import lote10 from '../../lotes_importacao/LOTE_10_BLOCO2_LEG_ESPECIAL.json';
import lote11 from '../../lotes_importacao/LOTE_11_BLOCO3_ATUAL_PCD.json';
import lote12 from '../../lotes_importacao/LOTE_12_BLOCO3_MAT_RLM.json';
import lote13 from '../../lotes_importacao/LOTE_13_BLOCO3_INFORMATICA.json';

export type BlocoId = 'Bloco I' | 'Bloco II' | 'Bloco III';
export type RoutineBlockId = 'I' | 'II' | 'III';

export const BRAND_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDS2V8nmoUXiaKKyRGzyPwgMyMGDgEL0KAhj6ohp7GxoKk0DCaUJqE_1TWlGfLZPVn5QhF-iHfjgA5ofargOy-c5TUtcv60AhspflG5pTN1jN10Ies3RdhXtfRPELxcUMtaaQ-KFoPwqgylm0We4VB1IhetLz1PquWyie7KhLj9CFEE0PAd2E5n8S4SPyc4VUCOXsUUIfTaJiVV5LFz1SDMFaB2WQwI4oKTorficnTTNyLVYU3evWE1rqw';

export const ROUTINE_BLOCKS = [
  { id: 'I' as const, label: 'I: 45m', title: 'Bloco I • Língua Portuguesa', minutes: 45 },
  { id: 'II' as const, label: 'II: 90m', title: 'Bloco II • Direito e Normas', minutes: 90 },
  { id: 'III' as const, label: 'III: 45m', title: 'Bloco III • Exatas e Informática', minutes: 45 },
];

export interface DispositivoItem {
  tipo: string;
  rotulo: string;
  texto: string;
  vinculado_a?: string | null;
}

export interface NormativeCatalogItem {
  kind: 'norma_legal';
  referencia_id: string;
  sourceId: string;
  bloco: BlocoId;
  disciplina: string;
  professor: string;
  rotulo: string;
  artigo: string;
  hierarquia: string;
  recorte?: string;
  caput: string;
  dispositivos: DispositivoItem[];
  texto_integral_linhas: string[];
  searchText: string;
}

export interface MatrixCatalogItem {
  kind: 'matriz_nao_normativa';
  referencia_id: string;
  sourceId: string;
  bloco: BlocoId;
  disciplina: string;
  professor: string;
  rotulo: string;
  item_edital: string;
  titulo_topico: string;
  subtopicos: string[];
  peso_estrategico_vunesp: string;
  formato_visual_recomendado: string;
  foco_vunesp: string;
  pegadinhas_classicas: string[];
  checklist_dominio: string[];
  searchText: string;
}

export type CatalogItem = NormativeCatalogItem | MatrixCatalogItem;

export interface CatalogSource {
  id: string;
  shortTitle: string;
  titulo: string;
  bloco: BlocoId;
  disciplina: string;
  tipo_base: 'norma_legal' | 'matriz_nao_normativa';
  professor_titular: string;
  totalItems: number;
  questoes_prova?: number;
  regras_eliminatorias?: string[];
  items: CatalogItem[];
}

export interface VisualSlideCard {
  frente: string;
  verso: string;
}

export interface VisualSlide {
  slide?: number;
  tipo?: string;
  titulo: string;
  corpo?: string;
  cards?: VisualSlideCard[];
}

export interface VisualA4Section {
  titulo: string;
  corpo: string;
}

export interface VisualMaterial {
  id: string;
  referencia_id: string;
  bloco: string;
  disciplina: string;
  professor?: string;
  titulo: string;
  formato: 'carrossel_slides' | 'folha_a4';
  conteudo: VisualSlide[] | VisualA4Section[];
  loteId?: string;
}

export interface VunespQuestion {
  id: string;
  referencia_id: string;
  bloco: string;
  disciplina: string;
  professor: string;
  fonte_tipo?: string;
  enunciado: string;
  alternativas: Record<string, string>;
  gabarito: string;
  comentarios_alternativas: Record<string, string>;
  esquema: string;
  pegadinha_vunesp: string;
  macete: string;
  loteId?: string;
}

export interface ImportedBatchSummary {
  lote_id: string;
  descricao?: string;
  importedAt: string;
  totalQuestions: number;
  totalMaterials: number;
  unlinkedRefs: string[];
}

export const MOTIVOS_ERRO = [
  { value: 'troca_prazo', label: 'Troca de prazo / contagem' },
  { value: 'excecao_legal', label: 'Exceção ("salvo/exceto/vedado")' },
  { value: 'competencia', label: 'Inversão de competência (Juiz/SADM/Escrivão)' },
  { value: 'interpretacao', label: 'Interpretação / leitura do enunciado' },
  { value: 'desatencao', label: 'Desatenção / pressa' },
  { value: 'regra_gramatical', label: 'Regra gramatical / sintática' },
] as const;

export type MotivoErro = (typeof MOTIVOS_ERRO)[number]['value'];

function normalizeBloco(raw: string | undefined): BlocoId {
  if (!raw) return 'Bloco II';
  if (raw.startsWith('Bloco I') && !raw.startsWith('Bloco II') && !raw.startsWith('Bloco III')) {
    return 'Bloco I';
  }
  if (raw.startsWith('Bloco III')) return 'Bloco III';
  return 'Bloco II';
}

interface RawNormFile {
  norma_id: string;
  titulo: string;
  bloco: string;
  disciplina?: string;
  professor_titular: string;
  artigos: Array<{
    artigo_id: string;
    norma_id: string;
    bloco: string;
    disciplina: string;
    professor: string;
    artigo: string;
    rotulo: string;
    hierarquia?: string;
    capitulo_secao?: string;
    capitulo?: string;
    secao?: string;
    subsecao?: string;
    recorte?: string;
    caput: string;
    dispositivos?: DispositivoItem[];
    texto_integral_linhas?: string[];
  }>;
}

interface RawMatrixFile {
  matriz_id: string;
  tipo_base: 'matriz_nao_normativa';
  titulo: string;
  bloco: string;
  disciplina: string;
  professor_titular: string;
  questoes_prova?: number;
  regras_eliminatorias?: string[];
  topicos: Array<{
    topico_id: string;
    matriz_id: string;
    bloco: string;
    disciplina: string;
    professor: string;
    item_edital: string;
    titulo_topico: string;
    subtopicos: string[];
    peso_estrategico_vunesp: string;
    formato_visual_recomendado: string;
    foco_vunesp: string;
    pegadinhas_classicas: string[];
    checklist_dominio: string[];
  }>;
}

function buildNormSource(raw: RawNormFile, shortTitle: string): CatalogSource {
  const bloco = normalizeBloco(raw.bloco);
  const disciplina =
    raw.disciplina || raw.artigos[0]?.disciplina || 'Legislação Especial';

  const items: NormativeCatalogItem[] = raw.artigos.map((art) => {
    const hierarquia =
      art.hierarquia ||
      [art.capitulo_secao, art.secao, art.subsecao].filter(Boolean).join(' • ') ||
      disciplina;
    const caput = art.caput || '';
    const dispositivos = Array.isArray(art.dispositivos) ? art.dispositivos : [];
    const texto_integral_linhas = Array.isArray(art.texto_integral_linhas)
      ? art.texto_integral_linhas
      : [caput];

    const searchText = [
      art.artigo_id,
      art.rotulo,
      art.artigo,
      hierarquia,
      caput,
      ...dispositivos.map((d) => `${d.rotulo} ${d.texto}`),
    ]
      .join(' ')
      .toLowerCase();

    return {
      kind: 'norma_legal',
      referencia_id: art.artigo_id,
      sourceId: raw.norma_id,
      bloco: normalizeBloco(art.bloco || raw.bloco),
      disciplina: art.disciplina || disciplina,
      professor: art.professor || raw.professor_titular,
      rotulo: art.rotulo,
      artigo: art.artigo,
      hierarquia,
      recorte: art.recorte,
      caput,
      dispositivos,
      texto_integral_linhas,
      searchText,
    };
  });

  return {
    id: raw.norma_id,
    shortTitle,
    titulo: raw.titulo,
    bloco,
    disciplina,
    tipo_base: 'norma_legal',
    professor_titular: raw.professor_titular,
    totalItems: items.length,
    items,
  };
}

function buildMatrixSource(raw: RawMatrixFile, shortTitle: string): CatalogSource {
  const bloco = normalizeBloco(raw.bloco);
  const items: MatrixCatalogItem[] = raw.topicos.map((top) => {
    const rotulo = `Item ${top.item_edital}`;
    const searchText = [
      top.topico_id,
      rotulo,
      top.titulo_topico,
      ...(top.subtopicos || []),
      top.foco_vunesp || '',
    ]
      .join(' ')
      .toLowerCase();

    return {
      kind: 'matriz_nao_normativa',
      referencia_id: top.topico_id,
      sourceId: raw.matriz_id,
      bloco: normalizeBloco(top.bloco || raw.bloco),
      disciplina: top.disciplina || raw.disciplina,
      professor: top.professor || raw.professor_titular,
      rotulo,
      item_edital: top.item_edital,
      titulo_topico: top.titulo_topico,
      subtopicos: top.subtopicos || [],
      peso_estrategico_vunesp: top.peso_estrategico_vunesp || 'medio',
      formato_visual_recomendado: top.formato_visual_recomendado || 'carrossel_slides',
      foco_vunesp: top.foco_vunesp || '',
      pegadinhas_classicas: top.pegadinhas_classicas || [],
      checklist_dominio: top.checklist_dominio || [],
      searchText,
    };
  });

  return {
    id: raw.matriz_id,
    shortTitle,
    titulo: raw.titulo,
    bloco,
    disciplina: raw.disciplina,
    tipo_base: 'matriz_nao_normativa',
    professor_titular: raw.professor_titular,
    totalItems: items.length,
    questoes_prova: raw.questoes_prova,
    regras_eliminatorias: raw.regras_eliminatorias,
    items,
  };
}

export const CATALOG_SOURCES: CatalogSource[] = [
  // Bloco I
  buildMatrixSource(matPort as unknown as RawMatrixFile, 'Português (Matriz)'),
  // Bloco II — Prioridade estratégica (NSCGJ, CPC, CPP, Penal, Constitucional, Admin, Civil, Leg. Especial)
  buildNormSource(nscgj as unknown as RawNormFile, 'NSCGJ Tomo I'),
  buildNormSource(cpc as unknown as RawNormFile, 'CPC (Lei 13.105/15)'),
  buildNormSource(cpp as unknown as RawNormFile, 'CPP (DL 3.689/41)'),
  buildNormSource(cp as unknown as RawNormFile, 'Código Penal'),
  buildNormSource(cf88 as unknown as RawNormFile, 'Constituição Federal'),
  buildNormSource(l10261 as unknown as RawNormFile, 'Estatuto SP (L. 10.261)'),
  buildNormSource(l8429 as unknown as RawNormFile, 'Improbidade (L. 8.429)'),
  buildNormSource(cc as unknown as RawNormFile, 'Código Civil'),
  buildNormSource(lindb as unknown as RawNormFile, 'LINDB (DL 4.657/42)'),
  buildNormSource(l9099 as unknown as RawNormFile, 'Juizados (L. 9.099/95)'),
  buildNormSource(l6830 as unknown as RawNormFile, 'Exec. Fiscal (L. 6.830)'),
  buildNormSource(l11608 as unknown as RawNormFile, 'Taxa Judiciária SP'),
  buildNormSource(res354 as unknown as RawNormFile, 'Res. CNJ 354/2020'),
  // Bloco III
  buildNormSource(l13146 as unknown as RawNormFile, 'Est. Pessoa c/ Defic.'),
  buildMatrixSource(matAtual as unknown as RawMatrixFile, 'Atualidades 2026'),
  buildMatrixSource(matRlm as unknown as RawMatrixFile, 'Mat. e RLM (Matriz)'),
  buildMatrixSource(matInfo as unknown as RawMatrixFile, 'Informática (Matriz)'),
];

export const ALL_CATALOG_ITEMS: CatalogItem[] = CATALOG_SOURCES.flatMap((s) => s.items);

export const CATALOG_ITEM_MAP: Record<string, CatalogItem> = Object.fromEntries(
  ALL_CATALOG_ITEMS.map((item) => [item.referencia_id, item])
);

export const CATALOG_SOURCE_MAP: Record<string, CatalogSource> = Object.fromEntries(
  CATALOG_SOURCES.map((source) => [source.id, source])
);

interface RawBatchFile {
  lote_id?: string;
  descricao?: string;
  materiais_visuais?: VisualMaterial[];
  questoes_objetivas?: VunespQuestion[];
}

function tagBatch(raw: RawBatchFile, fallbackId: string): {
  loteId: string;
  descricao?: string;
  questions: VunespQuestion[];
  materials: VisualMaterial[];
} {
  const loteId = raw.lote_id || fallbackId;
  const questions = (raw.questoes_objetivas || []).map((q) => ({
    ...q,
    bloco: q.bloco || 'Bloco II',
    professor: q.professor || 'Equipe ΛMΛRO | PΛRΛCΛ',
    comentarios_alternativas: q.comentarios_alternativas || {},
    esquema: q.esquema || '',
    pegadinha_vunesp: q.pegadinha_vunesp || '',
    macete: q.macete || '',
    loteId,
  }));
  const materials = (raw.materiais_visuais || []).map((m) => ({ ...m, loteId }));
  return { loteId, descricao: raw.descricao, questions, materials };
}

const NATIVE_BATCH_INPUTS: Array<{ raw: RawBatchFile; fallbackId: string }> = [
  { raw: lote00 as unknown as RawBatchFile, fallbackId: 'LOTE_00_AMOSTRA_INICIAL' },
  { raw: lote01 as unknown as RawBatchFile, fallbackId: 'LOTE_01_BASE_INICIAL_TJSP_2026' },
  { raw: lote02 as unknown as RawBatchFile, fallbackId: 'LOTE_02_BLOCO1_PORTUGUES' },
  { raw: lote03 as unknown as RawBatchFile, fallbackId: 'LOTE_03_BLOCO2_NSCGJ' },
  { raw: lote04 as unknown as RawBatchFile, fallbackId: 'LOTE_04_BLOCO2_CPC' },
  { raw: lote05 as unknown as RawBatchFile, fallbackId: 'LOTE_05_BLOCO2_CPP' },
  { raw: lote06 as unknown as RawBatchFile, fallbackId: 'LOTE_06_BLOCO2_PENAL' },
  { raw: lote07 as unknown as RawBatchFile, fallbackId: 'LOTE_07_BLOCO2_CONSTITUCIONAL' },
  { raw: lote08 as unknown as RawBatchFile, fallbackId: 'LOTE_08_BLOCO2_ADMINISTRATIVO' },
  { raw: lote09 as unknown as RawBatchFile, fallbackId: 'LOTE_09_BLOCO2_CIVIL' },
  { raw: lote10 as unknown as RawBatchFile, fallbackId: 'LOTE_10_BLOCO2_LEG_ESPECIAL' },
  { raw: lote11 as unknown as RawBatchFile, fallbackId: 'LOTE_11_BLOCO3_ATUAL_PCD' },
  { raw: lote12 as unknown as RawBatchFile, fallbackId: 'LOTE_12_BLOCO3_MAT_RLM' },
  { raw: lote13 as unknown as RawBatchFile, fallbackId: 'LOTE_13_BLOCO3_INFORMATICA' },
];

const taggedNativeBatches = NATIVE_BATCH_INPUTS.map(({ raw, fallbackId }) =>
  tagBatch(raw, fallbackId)
);

export const NATIVE_QUESTIONS: VunespQuestion[] = taggedNativeBatches.flatMap(
  (b) => b.questions
);

export const NATIVE_MATERIALS: VisualMaterial[] = taggedNativeBatches.flatMap(
  (b) => b.materials
);

export const NATIVE_BATCH_SUMMARIES: ImportedBatchSummary[] = taggedNativeBatches.map(
  (b) => ({
    lote_id: b.loteId,
    descricao: b.descricao,
    importedAt: 'Base nativa do projeto',
    totalQuestions: b.questions.length,
    totalMaterials: b.materials.length,
    unlinkedRefs: [],
  })
);

export function parseAndValidateBatchJson(rawText: string): {
  ok: true;
  loteId: string;
  descricao?: string;
  questions: VunespQuestion[];
  materials: VisualMaterial[];
  unlinkedRefs: string[];
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawText) as RawBatchFile;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'O arquivo JSON não contém um objeto válido na raiz.' };
    }
    const questionsRaw = Array.isArray(parsed.questoes_objetivas) ? parsed.questoes_objetivas : [];
    const materialsRaw = Array.isArray(parsed.materiais_visuais) ? parsed.materiais_visuais : [];

    if (questionsRaw.length === 0 && materialsRaw.length === 0) {
      return {
        ok: false,
        error: 'O JSON precisa conter ao menos um array "questoes_objetivas" ou "materiais_visuais" preenchido.',
      };
    }

    const loteId = parsed.lote_id?.trim() || `LOTE_IMPORTADO_${Date.now()}`;
    const validQuestions: VunespQuestion[] = [];
    const validMaterials: VisualMaterial[] = [];
    const unlinkedSet = new Set<string>();

    for (const q of questionsRaw) {
      if (!q.id || !q.referencia_id || !q.enunciado || !q.alternativas || !q.gabarito) {
        return {
          ok: false,
          error: `Questão inválida (${q?.id || 'sem id'}): campos obrigatórios id, referencia_id, enunciado, alternativas e gabarito devem estar presentes.`,
        };
      }
      if (!CATALOG_ITEM_MAP[q.referencia_id]) {
        unlinkedSet.add(q.referencia_id);
      }
      validQuestions.push({
        ...q,
        comentarios_alternativas: q.comentarios_alternativas || {},
        esquema: q.esquema || '',
        pegadinha_vunesp: q.pegadinha_vunesp || '',
        macete: q.macete || '',
        loteId,
      });
    }

    for (const m of materialsRaw) {
      if (!m.id || !m.referencia_id || !m.titulo || !m.formato || !Array.isArray(m.conteudo)) {
        return {
          ok: false,
          error: `Material visual inválido (${m?.id || 'sem id'}): campos id, referencia_id, titulo, formato e conteudo[] são obrigatórios.`,
        };
      }
      if (!CATALOG_ITEM_MAP[m.referencia_id]) {
        unlinkedSet.add(m.referencia_id);
      }
      validMaterials.push({ ...m, loteId });
    }

    return {
      ok: true,
      loteId,
      descricao: parsed.descricao,
      questions: validQuestions,
      materials: validMaterials,
      unlinkedRefs: Array.from(unlinkedSet),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `Erro de leitura JSON: ${err.message}` : 'Erro ao interpretar arquivo JSON.',
    };
  }
}
