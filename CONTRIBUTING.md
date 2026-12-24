# Contributing

This is a living repository that accompanies the survey **Deepfakes in the Foundation-Model Era: A Survey of Forensics, Generation and Distribution Across Social Media Lifecycle**. The field moves faster than any single review, so contributions are welcome.

## Adding a paper

Open a pull request that adds a bullet to the relevant section of [`README.md`](README.md), using this exact format:

```markdown
• [Year] **Title** *First Author et al.* [[paper](link)]
```

Please also:

1. **Place it in the right section.** Sections mirror the survey's structure (generation taxonomy → detection families → lifecycle → datasets → governance).
2. **Keep entries in reverse-chronological order** within each subsection.
3. **State which assumptions it touches** in the PR description, if the work is a detection method or a benchmark. Note that the labels mean different things by context: for a *generation* method, whether `A1`, `A2`, and `A5b` **hold** for its outputs; for a *detector*, whether it **depends on** the assumption or **mitigates** its failure, which requires both a design mechanism and an evaluation; for a *benchmark*, whether each factor is **controlled**, **uncontrolled**, or absent. Use the `A1`–`A5b` labels defined in [the README](README.md#-the-five-forensic-assumptions):

   | | Assumption |
   |---|---|
   | `A1` | A manipulated region leaves a boundary |
   | `A2` | A generator leaves a stable fingerprint |
   | `A3` | Test videos resemble the training data |
   | `A4` | Forensic signals survive processing |
   | `A5a` | Signal-level evidence from one modality is sufficient |
   | `A5b` | Audio and video are manipulated independently |

4. **Prefer a stable link**: DOI, arXiv abstract page, or the official proceedings page. Avoid links to personal mirrors or PDFs that may move.

## Adding a dataset

Datasets go in the [Datasets & Benchmarks](README.md#5-datasets--benchmarks) section. Include size, modality (I / A / V / AV), task, and which factors the benchmark controls or leaves uncontrolled.

## Where the content comes from

The README is kept in sync with the final version of the paper:

- The **paper list** covers every one of the 255 references cited by the paper, grouped using the paper's own table structure (Table 2 for generation families, Table 3 for detection families, Table 6 for benchmarks).
- The **tables** in the README reproduce Tables 5, 7, and 10. The benchmark tags follow Table 6.
- The **figures** in `docs/images/` are exported at high resolution from the final paper: Figures 3a–3d from their source PDFs, the others from the compiled PDF.

If you change a table or figure in the paper, regenerate the corresponding part here rather than editing the rendered output.

## Reporting problems

Open an issue for:

- Broken or redirected links
- Missing categories or works we should have covered
- Errors in how a method or benchmark is characterized
- Suggestions for better organization

## Website

The project page lives in [`docs/`](docs/) and is served by GitHub Pages. It is plain HTML, CSS, and JavaScript with no build step. Edit the files and open `docs/index.html` in a browser to preview.

Figures in `docs/images/` are exported from the paper. If a figure changes in the paper, regenerate the corresponding PNG rather than editing the image by hand.

## Scope

The survey is **video-centric**. Image-only and audio-only work is included where it directly informs audio-video analysis. Contributions well outside that scope may be declined with thanks, so please open an issue first if you are unsure.
