# Diagnóstico Técnico de Integração — ΛMΛRO | PΛRΛCΛ • NORMA (TJSP Edital nº 01/2026)

**Candidata:** Cristina Amaro Begosso (41ª Circunscrição Judiciária — Ribeirão Preto / 6ª RAJ)  
**Concurso:** Oficial de Justiça do TJSP — Edital nº 01/2026 (DJE 19/10/2026)  
**Escopo:** Auditoria técnica de integração entre a base canônica do edital, os lotes de importação, os componentes de estudo e a interface web.

---

## 1. Resumo Executivo

A auditoria identificou que o repositório possui **dois conjuntos de artefatos desconectados** antes da unificação:

1. **Acervo Canônico do Edital (`src/data/base/` e `lotes_importacao/`):** 18 arquivos JSON estruturados totalizando **1.966 KB** e **975 itens únicos indexáveis** (**937 artigos normativos** + **38 tópicos de matrizes programáticas**), sem duplicidade de chaves (`0` colisões de ID), acompanhados de 2 lotes iniciais (`LOTE_00` e `LOTE_01`) com **4 materiais visuais** e **5 questões objetivas VUNESP (A–E)** com 100% de integridade referencial.
2. **Camada de Aplicação React (`src/`):** Interface fiel ao design system Stitch (`#193C35` / `#285B48` / `#F7F6F1`), porém operando com uma amostra hardcoded de apenas 4 artigos do CPC e 5 questões de 3 alternativas (A–C), enquanto dois componentes `.jsx` (`QuestionCard.jsx` e `VisualMaterialView.jsx`) permaneciam isolados e sem integração visual ou estrutural.

---

## 2. Inventário Completo da Base do Edital (`src/data/base/`)

| # | Arquivo | ID Principal | Bloco | Disciplina | Tipo | Itens | Tamanho |
|---:|---|---|---|---|---|---:|---:|
| 1 | `02_MATRIZ_BLOCO1_PORTUGUES.json` | `MATRIZ_BLOCO1_PORTUGUES` | Bloco I | Língua Portuguesa | `matriz_nao_normativa` | 13 tópicos | 19 KB |
| 2 | `02_LIMPO_BLOCO2_DIR-ADMIN_L10261.json` | `LEI_SP_10261_1968` | Bloco II | Direito Administrativo (Estatuto SP) | `norma_legal` | 11 artigos | 28 KB |
| 3 | `02_LIMPO_BLOCO2_DIR-ADMIN_L8429.json` | `LEI_8429_1992` | Bloco II | Direito Administrativo (Improbidade) | `norma_legal` | 2 artigos | 12 KB |
| 4 | `02_LIMPO_BLOCO2_DIR-CIVIL_CC.json` | `LEI_10406_2002` | Bloco II | Direito Civil (Código Civil) | `norma_legal` | 189 artigos | 214 KB |
| 5 | `02_LIMPO_BLOCO2_DIR-CIVIL_LINDB.json` | `DL_4657_1942` | Bloco II | Direito Civil (LINDB) | `norma_legal` | 30 artigos | 52 KB |
| 6 | `02_LIMPO_BLOCO2_DIR-CONST_CF88.json` | `CF_1988` | Bloco II | Direito Constitucional (CF/88) | `norma_legal` | 35 artigos | 120 KB |
| 7 | `02_LIMPO_BLOCO2_DIR-PENAL_CP.json` | `DL_2848_1940` | Bloco II | Direito Penal (Código Penal) | `norma_legal` | 95 artigos | 200 KB |
| 8 | `02_LIMPO_BLOCO2_DIR-PROCCIVIL_CPC.json` | `LEI_13105_2015` | Bloco II | Direito Processual Civil (CPC) | `norma_legal` | 232 artigos | 501 KB |
| 9 | `02_LIMPO_BLOCO2_DIR-PROCPENAL_CPP.json` | `DL_3689_1941` | Bloco II | Direito Processual Penal (CPP) | `norma_legal` | 153 artigos | 269 KB |
| 10 | `02_LIMPO_BLOCO2_DIR-PROCPENAL-E-CIVIL_L9099.json` | `LEI_9099_1995` | Bloco II | Juizados Especiais (Lei 9.099/95) | `norma_legal` | 12 artigos | 21 KB |
| 11 | `02_LIMPO_BLOCO2_LEG-ESP_L11608-TAXA.json` | `LEI_SP_11608_2003` | Bloco II | Legislação Especial (Taxa Judiciária SP) | `norma_legal` | 12 artigos | 32 KB |
| 12 | `02_LIMPO_BLOCO2_LEG-ESP_L6830.json` | `LEI_6830_1980` | Bloco II | Legislação Especial (Execução Fiscal) | `norma_legal` | 6 artigos | 19 KB |
| 13 | `02_LIMPO_BLOCO2_LEG-ESP_RES354-CNJ.json` | `RES_CNJ_354_2020` | Bloco II | Legislação Especial (Res. CNJ 354/2020) | `norma_legal` | 4 artigos | 7 KB |
| 14 | `NSCGJ-TOMO-I-EDITAL-2026.json` | `NSCGJ_TOMO_I` | Bloco II | Legislação Especial (NSCGJ - Tomo I) | `norma_legal` | 129 artigos | 368 KB |
| 15 | `02_LIMPO_BLOCO3_ATUALIDADES_L13146.json` | `LEI_13146_2015` | Bloco III | Atualidades e Pessoa com Deficiência | `norma_legal` | 27 artigos | 71 KB |
| 16 | `02_MATRIZ_BLOCO3_ATUALIDADES-2026.json` | `MATRIZ_BLOCO3_ATUALIDADES_2026` | Bloco III | Atualidades | `matriz_nao_normativa` | 5 tópicos | 7 KB |
| 17 | `02_MATRIZ_BLOCO3_INFORMATICA.json` | `MATRIZ_BLOCO3_INFORMATICA` | Bloco III | Informática | `matriz_nao_normativa` | 6 tópicos | 9 KB |
| 18 | `02_MATRIZ_BLOCO3_MAT-RLM.json` | `MATRIZ_BLOCO3_MAT_RLM` | Bloco III | Matemática e Raciocínio Lógico | `matriz_nao_normativa` | 14 tópicos | 15 KB |
| **Total** | **18 arquivos** | — | **Blocos I, II e III** | — | **14 normas + 4 matrizes** | **937 arts + 38 tóp. (975)** | **1.966 KB** |

---

## 3. Inventário dos Lotes e Integridade Relacional (`referencia_id`)

Todos os objetos de `lotes_importacao/` foram validados contra o índice consolidado dos 975 identificadores da base:

| Lote | Materiais Visuais (`referencia_id`) | Questões Objetivas (`referencia_id`) | Status de Vínculo |
|---|---|---|---|
| `LOTE_00_AMOSTRA_INICIAL.json` | `MAT_CPC_252_SLIDES` (`LEI_13105_2015_252`) | `Q_VUNESP_CPC_252_01` (`LEI_13105_2015_252`)<br>`Q_VUNESP_PORT_12_01` (`BLOCO1_PORT_12`) | 100% válido |
| `LOTE_01_BASE_INICIAL_TJSP_2026.json` | `MAT_NSCGJ_1000_SLIDES` (`NSCGJ_1000`)<br>`MAT_CPC_212_A4` (`LEI_13105_2015_212`)<br>`MAT_PORT_09_SLIDES` (`BLOCO1_PORT_09`) | `Q_VUNESP_NSCGJ_1000_01` (`NSCGJ_1000`)<br>`Q_VUNESP_CPC_212_01` (`LEI_13105_2015_212`)<br>`Q_VUNESP_PORT_09_01` (`BLOCO1_PORT_09`) | 100% válido |

**Cobertura Inicial por Eixo:**
- **Bloco I (Português):** 2 tópicos cobertos (`BLOCO1_PORT_09`, `BLOCO1_PORT_12`) de 13 tópicos (`15,4%`).
- **Bloco II (Conhecimentos Específicos):** 3 artigos cobertos (`LEI_13105_2015_252`, `LEI_13105_2015_212`, `NSCGJ_1000`) de 910 artigos do Bloco II (`0,3%`).
- **Bloco III (Conhecimentos Gerais):** 0 itens cobertos nos lotes iniciais de 52 itens (`0%`), pronto para abastecimento via importação de novos lotes JSON.

---

## 4. Diagnóstico Técnico de Gaps e Divergências no Código

### 4.1. Colisão de Módulos e Duplicidade (`QuestionCard.tsx` vs. `QuestionCard.jsx`)
- Existência simultânea de `QuestionCard.tsx` (padrão Stitch, 3 alternativas A–C, ferramenta de riscar com tesoura) e `QuestionCard.jsx` (exportação `default`, padrão VUNESP completo A–E, comentários individuais, Esquema/Pegadinha/Macete, flag de chute e classificação de erro).
- **Risco:** Resolução ambígua de imports sem extensão em bundlers e divergência funcional/visual caso os dois coexistam.
- **Solução aplicada na integração:** Consolidação de todas as funcionalidades pedagógicas do modelo `.jsx` dentro de `QuestionCard.tsx` com a identidade visual Stitch, eliminando o arquivo duplicado `.jsx`.

### 4.2. Assimetria de Esquema entre `02_LIMPO_*`, `NSCGJ-TOMO-I-EDITAL-2026.json` e `02_MATRIZ_*`
1. **Raiz de `NSCGJ-TOMO-I-EDITAL-2026.json`:**
   - Campo `bloco` na raiz usa descrição estendida (`"Bloco II — Conhecimentos Específicos (Item 7: Legislação Especial)"`), enquanto os demais arquivos usam `"Bloco I"`, `"Bloco II"` ou `"Bloco III"`.
   - Campo `disciplina` ausente na raiz (presente apenas dentro de cada item em `artigos[]` como `"Legislação Especial (NSCGJ - Tomo I)"`).
   - Hierarquia do artigo usa `capitulo`, `area`, `secao`, `subsecao`, `capitulo_secao` e `recorte` em vez do campo único `hierarquia`.
2. **Matrizes Programáticas (`02_MATRIZ_*`):**
   - Utilizam `matriz_id`, `tipo_base: "matriz_nao_normativa"`, `topicos[]` e chave `topico_id` (em vez de `artigo_id`), contendo `subtopicos`, `peso_estrategico_vunesp`, `formato_visual_recomendado`, `foco_vunesp`, `pegadinhas_classicas` e `checklist_dominio`.
3. **Dispositivos Normativos (`dispositivos[]`):**
   - Podem conter `tipo` igual a `"paragrafo"`, `"inciso"` ou `"alinea"`, além de `vinculado_a` e `texto_integral_linhas`.

### 4.3. Estúdio Visual Desconectado (`VisualMaterialView.jsx` vs. `VisualStudioPanel.tsx`)
- `VisualMaterialView.jsx` implementava os dois formatos oficiais dos lotes (`carrossel_slides` com cartões `cards[]` no slide final e `folha_a4` com impressão via `window.print()`), mas utilizava tokens Tailwind genéricos (`slate` / `indigo`) e não estava conectado à interface principal.
- **Solução aplicada na integração:** Unificação dentro de `VisualStudioPanel.tsx` preservando o visual Stitch (`forest-deep`, `paper-ground`, `sage-border`), flip 3D interativo para flashcards do slide e folha A4 preparada para impressão (`@media print`).

### 4.4. Lacuna de Importação de Lotes e Caderno de Erros
- Não havia parser/importador em runtime para novos arquivos `.json` gerados pelo NotebookLM, nem persistência do Caderno de Erros com classificação de motivo (`troca_prazo`, `excecao_legal`, `interpretacao`, `desatencao`, `regra_gramatical`) e agendamento de revisão (`1d / 3d / 7d / 15d`).

---

## 5. Arquitetura Unificada Pós-Integração

1. **Camada de Dados e Normalização (`src/data/catalog.ts`):**
   - Importa estaticamente os 18 arquivos JSON da base e os 2 lotes iniciais.
   - Normaliza `artigo_id` e `topico_id` em um catálogo tipado único (`CatalogItem`) indexado por `referencia_id`.
   - Mantém índice reverso de cobertura (`questionsByRef` e `materialsByRef`) mesclando lotes nativos + lotes importados em `localStorage`.
2. **Workspace de Estudo (`Estudo`):**
   - Seletor em 3 níveis: **Bloco (I / II / III)** → **Norma ou Matriz (18 fontes)** → **Dispositivo/Tópico (975 itens)** com busca instantânea por código, número de artigo ou palavra-chave e filtro rápido *"Com conteúdo"*.
   - **Questões VUNESP A–E:** Suporte a 5 alternativas, ferramenta de riscar (`Scissors`), flag de chute/dúvida, seleção de motivo de erro, justificativa alternativa por alternativa e blocos **Esquema**, **Atenção / Pegadinha VUNESP** e **Macete**.
   - **Lei Seca / Matriz:** Renderização completa de caput + parágrafos/incisos/alíneas ou checklist estratégico + pegadinhas da matriz.
   - **Estúdio Visual:** Carrossel de Slides (com modo flip 3D nos flashcards) e Ficha A4 imprimível.
3. **Caderno de Erros, Banco VUNESP e Importador JSON:**
   - **VUNESP:** Filtro por Bloco, Disciplina, Status e **Caderno de Erros** (itens errados ou marcados como chute, com ciclo de revisão espaçada).
   - **Telemetria & Lotes:** Indicadores reais por Bloco (I, II, III), cobertura do edital sobre os 975 itens, importador de novos lotes JSON com relatório de validação de `referencia_id` e exportação/restauração de backup completo.
