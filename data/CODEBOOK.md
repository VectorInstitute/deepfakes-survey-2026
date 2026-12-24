# Coding scheme for the forensic assumptions

This file gives the rules used to assign the assumption codes in the survey's detector table (49 detectors) and benchmark table (23 benchmarks). It mirrors Appendix A of the paper. The coded data are in `detectors.csv`, `benchmarks.csv` and `A1-A5 coded data.xlsx`.

Each code is based on the primary paper. Released benchmark data were checked where the criteria require labels.

## Assumptions

A5 is divided into two sub-assumptions because single-modality sufficiency and the independence of modalities are separate conditions. A3 and A4 describe a detector's training data and the processing applied to the media after generation. They are not properties of a generation method and are not coded for generation methods.

| Code | Assumption | Coded for |
|---|---|---|
| A1 | A manipulated region leaves a boundary against authentic content | Generation methods, detectors, benchmarks |
| A2 | A generator leaves a stable, recoverable fingerprint | Generation methods, detectors, benchmarks |
| A3 | Test data resemble the detector's training data | Detectors, benchmarks |
| A4 | Forensic signals survive post-generation processing | Detectors, benchmarks |
| A5a | Evidence within a single modality is sufficient | Detectors, benchmarks |
| A5b | Modalities are manipulated independently, so cross-modal mismatch is informative | Generation methods, detectors, benchmarks |

## Detector codes

Each detector receives one code per assumption.

- **n/a** (shown as "--" in the paper): the detector's cues do not involve the assumption. A1 applies only if the paper identifies a boundary, blending, or local-inconsistency cue.
- **M** (mitigates): the paper describes a named mechanism that targets the failure condition **and** reports the corresponding evaluation listed in the table below.
- **D** (depends): either criterion for M is unmet.

A general claim of generalization, or data augmentation mentioned only in the implementation details, does not qualify as a targeted mechanism.

## Benchmark codes

For each assumption a benchmark is coded as:

- **C** (controlled): it labels the factor and deliberately varies it, so the assumption can be tested in isolation (requirements in the table below).
- **U** (uncontrolled): the factor varies without labels, as in most collections of circulated media.
- **N** (none): the factor does not vary.

Control of A4 requires processing labels in the released data. Perturbations used only in the authors' experiments do not qualify. For A2, generator labels without a held-out generator protocol count as uncontrolled.

## Criteria for detector mitigation (M) and benchmark control (C)

A detector earns M only when its design addresses the failure and the study evaluates it under that condition.

| Code | Detector: evaluation under the failure condition | Benchmark: requirements for controlled |
|---|---|---|
| A1 | Tested on fully synthetic content with no composited region | Both partial and fully synthetic samples, or spatial or temporal localization labels |
| A2 | Tested on generator families unseen in training | Generator labels, at least two generator families, and a held-out generator protocol |
| A3 | Cross-dataset or cross-domain test with disjoint generators, identities, or sources | An official split disjoint by generator, domain, identity, or language |
| A4 | Tested after compression, re-encoding, or other stated perturbations | Labeled processing conditions |
| A5a | Uses a second modality or semantic evidence and reports its contribution | Per-modality manipulation labels |
| A5b | Tested on jointly generated audio-video content | Jointly generated audio-video samples, labeled as such |

## Coding and verification procedure

Two independent coding runs were conducted, one with GPT-6.2 Astra (OpenAI) and one with Claude Opus 5.5 (Anthropic). Each model applied the same criteria and recorded supporting passages from the primary papers.

- The initial sample comprised 50 detectors and 22 benchmarks, with six coding decisions per item (432 decisions).
- One model could not access two papers, leaving 12 of the 432 decisions unpaired.
- Before reconciliation, the models agreed on 381 of 420 paired decisions (91%). Inter-model agreement was kappa = 0.86 for detectors and kappa = 0.84 for benchmarks.
- Of the 39 disagreements, 21 were resolved by clarifying when A1 applies, what qualifies as a design component, and when a benchmark controls for A4. Rereading the primary papers resolved two more, and an author adjudicated the remaining 16.

Single-pass assignments and revisions, which the agreement statistics exclude:

- Two detectors were coded in a single pass using the full texts. A third detector, coded only from its abstract, was excluded because the full text was unavailable.
- MVAD was added after the two runs and coded in one pass.
- Five benchmark codes were revised in a single pass through the primary papers and released data: MAVOS-DD A5a, GenVideo A4, WaveFake A3, and Omni-Fake A2 and A4. The reason for each is in the `note` column of `benchmarks.csv`.

Human reviewers verified every final code against the corresponding primary paper and the coding criteria. The final sample comprises 49 detectors and 23 benchmarks.

## Scope of the counts

The sample is a convenience sample chosen during the literature search to cover each method family. Selection followed no predefined rule or random procedure. Counts derived from these codes apply only to this sample.
