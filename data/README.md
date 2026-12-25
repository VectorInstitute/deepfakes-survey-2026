# Coded data and codebook

The final, human-verified codes for 63 detectors (Table 3) and 35 benchmarks (Table 6), coded against six forensic assumptions. The rules match Appendix A of the paper.

| File | Contents |
|---|---|
| [`detectors.csv`](detectors.csv) | 63 detectors |
| [`benchmarks.csv`](benchmarks.csv) | 35 benchmarks |
| [`forensic_coding.xlsx`](forensic_coding.xlsx) | Both tables in Excel, with counts |

## Assumptions

| Code | Assumption |
|---|---|
| A1 | A manipulated region leaves a boundary against authentic content |
| A2 | A generator leaves a stable, recoverable fingerprint |
| A3 | Test data resemble the detector's training data |
| A4 | Forensic signals survive post-generation processing |
| A5a | Evidence within a single modality is sufficient |
| A5b | Audio and video are manipulated independently, so a mismatch between them is informative |

## Codes

**Detectors**

- **D** (depends): the detector relies on the assumption.
- **M** (mitigates): the paper describes a named mechanism that targets the failure **and** reports the matching evaluation below.
- **n/a**: the detector's cues do not involve the assumption.

**Benchmarks**

- **C** (controlled): the benchmark labels the factor and varies it by design.
- **U** (uncontrolled): the factor varies without the required labels or protocol.
- **N** (none): the factor does not vary.

## Criteria for M and C

| Code | Detector earns M when tested on | Benchmark earns C when it provides |
|---|---|---|
| A1 | Fully synthetic content with no composited region | Partial and fully synthetic samples, or spatial or temporal localization labels |
| A2 | Generator families unseen in training | Generator labels, at least two families, and a held-out generator protocol |
| A3 | Another dataset or domain with disjoint generators, identities, or sources | An official split disjoint by generator, domain, identity, or language |
| A4 | Compressed, re-encoded, or otherwise perturbed media | Processing labels in the released data |
| A5a | A second modality or semantic evidence, with its contribution reported | Manipulation labels for each modality |
| A5b | Jointly generated audio and video | Jointly generated audio and video, labeled as such |

Applying the criteria:

- A1 applies only when a detector uses boundary, blending, or local-inconsistency cues.
- A general claim of generalization, or augmentation mentioned only as an implementation detail, does not earn M.
- Perturbations used only in the authors' own experiments do not earn C for A4.
- Generator labels without a held-out generator protocol count as U for A2.

## Counts

| Code | Detectors D | M | n/a | Benchmarks C | U | N |
|---|---:|---:|---:|---:|---:|---:|
| A1 | 19 | 4 | 40 | 16 | 2 | 17 |
| A2 | 18 | 41 | 4 | 17 | 16 | 2 |
| A3 | 17 | 44 | 2 | 21 | 10 | 4 |
| A4 | 57 | 6 | 0 | 4 | 12 | 19 |
| A5a | 46 | 17 | 0 | 8 | 5 | 22 |
| A5b | 10 | 0 | 53 | 1 | 3 | 31 |

## Coding and agreement

Each code is based on the primary paper, and on the released data where a benchmark criterion requires labels. Two language models rated the studies, disagreements were resolved against the source papers, and human reviewers verified the final codes.

Agreement between the two ratings, before disagreements were resolved:

| Sample | Matching codes | Agreement | Cohen's κ |
|---|---:|---:|---:|
| Initial: 50 detectors and 22 benchmarks | 381 of 420 | 90.7% | 0.86 detectors, 0.84 benchmarks |
| Added: 14 detectors | 68 of 84 | 81.0% | 0.70 |
| Added: 12 benchmarks | 61 of 66 | 92.4% | 0.88 |

Agreement counts only codes with two ratings. The final set keeps 49 detectors and 23 benchmarks from the initial round. Appendix A of the paper gives the full procedure.

## Fields

| Field | Meaning |
|---|---|
| `citation_key`, `citation_keys` | Keys in the paper's bibliography, separated by semicolons |
| `family` | Sig = signal, CNN = convolutional, GNN = graph, Tr = transformer, SSM = state space, FM = foundation model, MM = multimodal, Ag = reasoning or agentic |
| Detector `task` | B = binary, M = manipulation classification, L = localization, A = attribution |
| Detector `input` | F = face or image, V = video, Au = audio, AV = audio and video |
| `foundation_model_evaluation` | Tested on diffusion or foundation-model outputs: `yes`, `no`, or `partial` when the results do not separate them |
| Benchmark `modality` | I = image, A = audio, V = video, AV = audio and video |
| Benchmark `size` | As reported by the study, in its own units |
| `source_url` | Link to the study |
