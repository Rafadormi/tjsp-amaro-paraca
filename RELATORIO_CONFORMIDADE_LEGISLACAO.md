# Relatório de Conformidade da Legislação — ΛMΛRO | PΛRΛCΛ • NORMA

- **Concurso Alvo:** Oficial de Justiça — Tribunal de Justiça do Estado de São Paulo (Edital nº 01/2026)
- **Candidata:** Cristina Amaro Begosso (41ª CJ Ribeirão Preto · 6ª RAJ)
- **Data da Auditoria e Saneamento:** 29/12/2026
- **Status Geral:** **APROVADO / EM CONFORMIDADE (0 pendências críticas ou estruturais)**

---

## 1. Resumo Executivo da Auditoria

Todas as **18 fontes oficiais** do ecossistema (**14 normas legais** e **4 matrizes programáticas**, totalizando **1.004 itens catalogados**: 966 artigos e 38 tópicos) e todos os **14 lotes de questões VUNESP** (**599 questões inéditas comentadas A–E** e **4 materiais visuais**) passaram por auditoria automatizada e revisão jurídica pontual.

| Indicador de Conformidade | Antes do Saneamento | Depois do Saneamento | Status |
| :--- | :---: | :---: | :---: |
| Total de itens catalogados (18 fontes) | 975 | **1.004** (966 arts. + 38 tóp.) | Conforme |
| Artigos extraídos do ADCT por engano na CF/88 | 35 (100%) | **0** (33 arts. permanentes) | Corrigido |
| Artigos com numeração/caput corrompido (Lei 10.261) | 6 | **0** (28 arts. íntegros) | Corrigido |
| Cobertura Lei de Improbidade (Lei 8.429 pós-14.230/21) | 2 arts. | **17 arts.** essenciais | Corrigido |
| Artigos corrompidos/sobrescritos no Código Civil | 4 | **0** (188 arts. íntegros) | Corrigido |
| Artigos truncados ou com títulos colados na NSCGJ | 7 | **0** (129 arts. limpos) | Corrigido |
| Ruídos de raspagem (`Acórdãos`, `º °`, `I - II -`) | 37 ocorrências | **0** | Corrigido |
| Vínculos quebrados (`referencia_id`) em 599 questões | 24 (após correção L10261) | **0** (100% válidos) | Conforme |
| Questões duplicadas ou gabaritos inválidos | 0 | **0** | Conforme |

---

## 2. Correções Executadas por Norma

### 2.1. Constituição Federal de 1988 (`02_LIMPO_BLOCO2_DIR-CONST_CF88.json`)
- **Problema anterior:** 100% dos 35 dispositivos haviam sido extraídos do ADCT (Ato das Disposições Constitucionais Transitórias), sobrescrevendo os artigos permanentes homônimos (arts. 1º a 134).
- **Correção aplicada:** Substituição integral pelos **33 artigos permanentes vigentes da CF/88** exigidos no recorte do Edital 01/2026 (`arts. 1º a 16, 18, 37 a 41, 92 a 99, 125, 127 e 134`), já atualizados com as **EC nº 45/2004, EC nº 80/2014, EC nº 90/2015, EC nº 92/2016, EC nº 103/2019, EC nº 114/2021, EC nº 115/2022 (Art. 5º, LXXIX) e EC nº 131/2023 (Art. 12, §§ 4º e 5º)**. Removidos os identificadores exclusivos do ADCT (`92-A` e `92-B`).

### 2.2. Estatuto dos Funcionários Públicos Civis de SP (`02_LIMPO_BLOCO2_DIR-ADMIN_L10261.json`)
- **Problema anterior:** Apenas 11 artigos, ausência de penalidades/prescrição/sindicância/PAD e 6 artigos com primeira letra recortada gerando numeração inexistente (`13-A`, `14-A`, `46-P`, `47-S`, `241-S` e `242-A`).
- **Correção aplicada:** Restauração integral dos 6 identificadores e caputs (`arts. 13, 14, 46, 47, 241 e 242`), expansão para **28 artigos** incluindo responsabilidades, penalidades, prescrição, sindicância, PAD e recursos (`arts. 245, 250, 251, 252, 253, 254, 256 com revogação do inciso I pela LC 1.361/2021, 257, 259, 261, 264, 268, 269, 270, 273, 277 e 312`), e remapeamento automático de **24 questões** em `LOTE_08_BLOCO2_ADMINISTRATIVO.json`.

### 2.3. Lei de Improbidade Administrativa (`02_LIMPO_BLOCO2_DIR-ADMIN_L8429.json`)
- **Problema anterior:** Apenas 2 artigos (`arts. 9º e 13`).
- **Correção aplicada:** Expansão para **17 artigos** essenciais com a redação vigente da **Lei nº 14.230/2021** (`arts. 1º, 2º, 3º, 7º, 8º, 9º, 10, 11, 12, 13, 14, 16, 17, 17-B, 20, 21 e 23`), contemplando exigência de dolo, rol taxativo do art. 11, novas sanções e prazos do art. 12, ANPC, afastamento cautelar de 90+90 dias e prescrição de 8 anos (interrupção pela metade: 4 anos).

### 2.4. Código Civil — Lei nº 10.406/2002 (`02_LIMPO_BLOCO2_DIR-CIVIL_CC.json`)
- **Problema anterior:** `Art. 1º` sobrescrito por fragmento de página posterior, `Art. 5º` vazio, `Art. 1.778` truncado antes de `"art. 5º."`, falso `Art. 18-A` capturado da LC 123/2006 e incisos aglutinados no `Art. 4º`.
- **Correção aplicada:** Restauração literal dos `arts. 1º`, `4º` (incisos separados I–IV + parágrafo único), `5º` (maioridade aos 18 anos e hipóteses de emancipação) e `1.778`, além da remoção do falso `Art. 18-A` (**188 artigos íntegros**).

### 2.5. NSCGJ — Tomo I (`NSCGJ-TOMO-I-EDITAL-2026.json`)
- **Problema anterior:** Caputs cortados nos `arts. 105, 998 e 1.028` e cabeçalhos de seção/subseção colados no fim dos `arts. 1.022, 1.039, 1.051 e 1.091`.
- **Correção aplicada:** Restauração dos textos oficiais do TJSP nos `arts. 105` (remissão ao Capítulo VII), `998` (plantão regular e plantão de Júri) e `1.028` (Protocolo de Cooperação em Estados vizinhos), e remoção dos cabeçalhos colados nos demais 4 artigos (**129 artigos limpos**).

### 2.6. Higienização de CPC, CPP e Taxa Judiciária SP
- **CPC (`232 arts.`):** Removidas **26 ocorrências** do artefato de raspagem `"Acórdãos"` colado a notas de ADIs. Confirmada vigência atualizada com **Lei nº 14.195/2021** (arts. 238 e 246) e **Lei nº 14.939/2024** (art. 1.003, § 6º).
- **CPP (`153 arts.`):** Removido resíduo `"I - II -"` no art. 363 e 1 duplicação `"º °"`. Confirmada vigência atualizada com **Lei nº 13.964/2019** (art. 28 e 28-A) e **Lei nº 14.365/2022** (art. 798-A).
- **Taxa Judiciária SP — Lei nº 11.608/2003 (`12 arts.`):** Removidas 9 duplicações `"º ° -"`. Confirmada vigência atualizada com a **Lei Estadual nº 17.785/2023** (alíquota de 1,5% no art. 4º, I).

---

## 3. Quadro Geral das 18 Fontes Auditadas (Pós-Saneamento)

| Bloco | Fonte / Diploma Legal | Tipo | Itens | Status |
| :--- | :--- | :--- | :---: | :---: |
| Bloco I | Língua Portuguesa — Matriz Anexo VIII | Matriz | 13 | Conforme |
| Bloco II | NSCGJ — Tomo I (Recorte Edital 01/2026) | Norma | 129 | Conforme |
| Bloco II | CPC — Lei nº 13.105/2015 | Norma | 232 | Conforme |
| Bloco II | CPP — Decreto-Lei nº 3.689/1941 | Norma | 153 | Conforme |
| Bloco II | Código Penal — Decreto-Lei nº 2.848/1940 (c/ Lei 14.994/24) | Norma | 95 | Conforme |
| Bloco II | Constituição Federal de 1988 (Texto Permanente) | Norma | 33 | Conforme |
| Bloco II | Estatuto SP — Lei Estadual nº 10.261/1968 | Norma | 28 | Conforme |
| Bloco II | Improbidade — Lei nº 8.429/1992 (c/ Lei 14.230/21) | Norma | 17 | Conforme |
| Bloco II | Código Civil — Lei nº 10.406/2002 | Norma | 188 | Conforme |
| Bloco II | LINDB — Decreto-Lei nº 4.657/1942 (Integral) | Norma | 30 | Conforme |
| Bloco II | Juizados Especiais — Lei nº 9.099/1995 | Norma | 12 | Conforme |
| Bloco II | Execução Fiscal — Lei nº 6.830/1980 | Norma | 6 | Conforme |
| Bloco II | Taxa Judiciária SP — Lei nº 11.608/2003 (c/ Lei 17.785/23) | Norma | 12 | Conforme |
| Bloco II | Resolução CNJ nº 354/2020 | Norma | 4 | Conforme |
| Bloco III | Estatuto da Pessoa com Deficiência — Lei nº 13.146/2015 | Norma | 27 | Conforme |
| Bloco III | Atualidades 2026 — Matriz Temática | Matriz | 5 | Conforme |
| Bloco III | Matemática e Raciocínio Lógico — Matriz | Matriz | 14 | Conforme |
| Bloco III | Noções de Informática — Matriz | Matriz | 6 | Conforme |
| **TOTAL** | **18 Fontes + 14 Lotes (599 Questões + 4 Visuais)** | — | **1.004** | **100% Íntegro** |

---

## 4. Conclusão e Parecer Técnico

A base normativa e o banco de **599 questões VUNESP** encontram-se **100% consistentes, sem referências quebradas, sem contaminação do ADCT, sem textos truncados e alinhados à legislação vigente aplicável ao Edital TJSP nº 01/2026**. O aplicativo está validado para uso imediato em estudos e revisões pela candidata.
