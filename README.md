<h1 align="center">Deepfakes in the Foundation-Model Era</h1>
<h3 align="center">A Survey of Forensics, Generation and Distribution Across Social Media Lifecycle</h3>

<p align="center">
  <b>Shaina Raza</b><sup>1</sup> · <b>Jessee Ho</b><sup>1</sup> · <b>Ahmed Y. Radwan</b><sup>1</sup> · <b>Mohamed Hafez</b><sup>1</sup> · <b>Siddharth Arora</b><sup>2</sup><br>
  <sup>1</sup>Vector Institute &nbsp; <sup>2</sup>University of Oxford
</p>

<p align="center">
  <a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7761419"><img src="https://img.shields.io/badge/SSRN-7761419-b31b1b" alt="SSRN preprint"></a>
  <a href="https://vectorinstitute.github.io/deepfakes-survey-2026/"><img src="https://img.shields.io/badge/Website-project%20page-2E3D4F" alt="Project website"></a>
  <a href="https://vectorinstitute.github.io/deepfakes-survey-2026/map.html"><img src="https://img.shields.io/badge/Paper%20map-explore-4b35a3" alt="Paper map"></a>
  <a href="#papers"><img src="https://img.shields.io/badge/Corpus-242%20works-blue" alt="Corpus: 242 works"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow" alt="MIT license"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="Pull requests welcome"></a>
</p>

<div align="center">
  <img src="docs/images/figure7-lifecycle.png" alt="Forensic evidence across four lifecycle stages: creation, platform processing, circulation, and review and response, with the assumptions that may fail at each stage" width="95%"/>
</div>

---

Deepfake detection is usually measured on curated benchmarks, yet most synthetic video reaches an audience through social media platforms that compress, resize, re-encode, crop, and repost it. This survey reviews 242 works across the full lifecycle, from generation and detection to distribution, provenance, and remediation, and asks:

> **Does the evidence a detector depends on still exist when a decision has to be made?**

## Contents

- [Key findings](#key-findings)
- [The five forensic assumptions](#the-five-forensic-assumptions)
- [Repository](#repository)
- [Papers](#papers)
  - [1. Foundations & Forensic Context](#1-foundations--forensic-context)
  - [2. Generation: Taxonomy of Generative Deepfakes](#2-generation-taxonomy-of-generative-deepfakes)
  - [3. Detection, Localization & Attribution](#3-detection-localization--attribution)
  - [4. The Social Media Lifecycle](#4-the-social-media-lifecycle)
  - [5. Datasets & Benchmarks](#5-datasets--benchmarks)
  - [6. Related Surveys](#6-related-surveys)
- [Contributing](#contributing)
- [Citation](#citation)
- [License](#license)
- [Acknowledgements](#acknowledgements)

## Key findings

From the 63 detectors and 35 benchmarks coded in the survey (§7):

- **Few detectors handle both new data and processing.** 44 address distribution shift (`A3`), six address signal loss after processing (`A4`), and only five do both.
- **Most boundary-based detectors still depend on a boundary.** `A1` applies to 23 detectors, and 19 of them depend on it.
- **Generalization is often tested on the same pair.** 18 of the 44 detectors that address distribution shift train on FaceForensics++ and test on Celeb-DF.
- **Foundation-model outputs are often untested.** 23 of the 63 detectors were explicitly tested on them.
- **Platform tests are narrow.** Both video-upload studies cover only Facebook and YouTube, and none of the propagation studies reports how far a deepfake spreads before detection.
- **Benchmarks rarely control processing.** Four of the 35 label it, only one labels jointly generated audio and video, and none controls all six factors.

## The five forensic assumptions

Detectors rely on assumptions about the evidence available to them. The survey groups these into five, and tracks where each one holds and where it fails.

| | Assumption | What it buys a detector | When it fails |
|:---:|---|---|---|
| **A1** | A manipulated region leaves a **boundary** | Compositing seams; texture, resolution, colour and compression differences at the edit border | Fully synthetic video: every pixel is generated, so there is nothing to composite against |
| **A2** | A generator leaves a **stable fingerprint** | Upsampling and frequency-domain traces that support detection or attribution | Patterns change across models, versions, fine-tuning methods, and post-processing |
| **A3** | Test videos **resemble the training data** | Discriminative power on the manipulation types seen during training | Deployment brings new generators, manipulation methods, identities, scenes, or recording conditions |
| **A4** | Forensic signals **survive processing** | Low-level evidence that is still measurable at decision time | Social-media video is resized, filtered, compressed, or re-encoded several times |
| **A5a** | Signal-level evidence from **one modality is sufficient** | Pixels, textures, frequencies, frame-level motion, or acoustic features within a single stream | Realistic media can require semantic reasoning or a second modality; a video-only detector misses a cloned voice |
| **A5b** | Audio and video are **manipulated independently** | Mismatch between speech and mouth motion | Joint generation violates it by design; it holds only partly when audio guides lip movement |

<div align="center">
  <img src="docs/images/figure5-assumptions.png" alt="Six panels showing how assumptions A1, A2, A3, A4, A5a, and A5b can fail" width="80%"/>
</div>

## Repository

```
deepfakes-survey-2026/
├── README.md        the paper list
├── data/            final A1–A5 codes for 63 detectors and 35 benchmarks, with the codebook
├── docs/            the project website and paper map
├── CONTRIBUTING.md  how to add a paper or dataset
└── CITATION.cff     how to cite (GitHub's "Cite this repository" button)
```

The coding rules and agreement are in [`data/README.md`](data/README.md).

## Papers

The works cited in the survey, grouped as in the paper's tables, newest first. The review synthesizes 242 works; the other cited works, such as prior surveys, provide context.

> `code` links go to official repositories from the authors. `data` links go to the official download or request page. Some datasets need an access form.

### 1. Foundations & Forensic Context

Section 2 of the survey: the five-stage attack pipeline, the generative paradigms behind it, and the A1–A5 framework.

<details>
<summary><strong>Generative modelling foundations</strong> &nbsp;<sub>14 entries</sub></summary>

> The paradigms behind deepfake video, and the traces each one leaves.

**2024**

- [2024] **Autoregressive Image Generation without Vector Quantization** *Tianhong Li et al.* [[paper](https://arxiv.org/abs/2406.11838)] [[code](https://github.com/LTH14/mar)]
- [2024] **FLUX** *Black Forest Labs* [[paper](https://github.com/black-forest-labs/flux)]
- [2024] **Movie Gen: A Cast of Media Foundation Models** *Adam Polyak et al.* [[paper](https://arxiv.org/abs/2410.13720)]
- [2024] **Scaling rectified flow transformers for high-resolution image synthesis** *Patrick Esser et al.* [[paper](https://arxiv.org/abs/2403.03206)]
- [2024] **Sora: Creating Video from Text** *OpenAI* [[paper](https://openai.com/index/sora/)]
- [2024] **VideoPoet: A Large Language Model for Zero-Shot Video Generation** *Dan Kondratyuk et al.* [[paper](https://arxiv.org/abs/2312.14125)]

**2023**

- [2023] **3D Gaussian splatting for real-time radiance field rendering** *Bernhard Kerbl et al.* [[paper](https://doi.org/10.1145/3592433)] [[code](https://github.com/graphdeco-inria/gaussian-splatting)]
- [2023] **Align Your Latents: High-Resolution Video Synthesis with Latent Diffusion Models** *Andreas Blattmann et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.02161)]
- [2023] **CogVideo: Large-Scale Pretraining for Text-to-Video Generation via Transformers** *Wenyi Hong et al.* [[paper](https://arxiv.org/abs/2205.15868)] [[code](https://github.com/zai-org/CogVideo)]

**2022**

- [2022] **High-Resolution Image Synthesis with Latent Diffusion Models** *Robin Rombach et al.* [[paper](https://arxiv.org/abs/2112.10752)] [[code](https://github.com/CompVis/latent-diffusion)]
- [2022] **StyleGAN-V: A Continuous Video Generator with the Price, Image Quality and Perks of StyleGAN2** *Ivan Skorokhodov et al.* [[paper](https://doi.org/10.1109/cvpr52688.2022.00361)] [[code](https://github.com/universome/stylegan-v)]
- [2022] **Video Diffusion Models** *Jonathan Ho et al.* [[paper](https://arxiv.org/abs/2204.03458)]

**2019**

- [2019] **A style-based generator architecture for generative adversarial networks** *Tero Karras et al.* [[paper](https://doi.org/10.1109/cvpr.2019.00453)] [[code](https://github.com/NVlabs/stylegan)]

**2018**

- [2018] **MoCoGAN: Decomposing Motion and Content for Video Generation** *Sergey Tulyakov et al.* [[paper](https://doi.org/10.1109/cvpr.2018.00165)] [[code](https://github.com/sergeytulyakov/mocogan)]

</details>

<details>
<summary><strong>Preprocessing and representation</strong> &nbsp;<sub>2 entries</sub></summary>

**2020**

- [2020] **wav2vec 2.0: A framework for self-supervised learning of speech representations** *Alexei Baevski et al.* [[paper](https://arxiv.org/abs/2006.11477)] [[code](https://github.com/facebookresearch/fairseq)]

**2016**

- [2016] **Joint face detection and alignment using multitask cascaded convolutional networks** *Kaipeng Zhang et al.* [[paper](https://doi.org/10.1109/lsp.2016.2603342)] [[code](https://github.com/kpzhang93/MTCNN_face_detection_alignment)]

</details>

<details>
<summary><strong>Forensic signals</strong> &nbsp;<sub>3 entries</sub></summary>

**2019**

- [2019] **Attributing Fake Images to GANs: Learning and Analyzing GAN Fingerprints** *Ning Yu et al.* [[paper](https://doi.org/10.1109/iccv.2019.00765)] [[code](https://github.com/ningyu1991/GANFingerprints)]

**2012**

- [2012] **An overview on video forensics** *Simone Milani et al.* [[paper](https://doi.org/10.1017/ATSIP.2012.2)]

**2009**

- [2009] **Image forgery detection** *Hany Farid* [[paper](https://doi.org/10.1109/MSP.2008.931079)]

</details>

---

### 2. Generation: Taxonomy of Generative Deepfakes

Section 3, organized by manipulation target, because the target determines what forensic evidence remains available. Groups follow Table 2.

<details>
<summary><strong>Face swapping</strong> &nbsp;<sub>14 entries</sub></summary>

> `A1` holds: a generated face is composited into a real frame, so a blending seam may be localizable; the generator family decides what else is recoverable (`A2`).

**2025**

- [2025] **DiffFace: Diffusion-based face swapping with facial guidance** *Kihong Kim et al.* [[paper](https://doi.org/10.1016/j.patcog.2025.111451)] [[code](https://github.com/hxngiee/DiffFace)]
- [2025] **DreamID: High-Fidelity and Fast Diffusion-based Face Swapping via Triplet ID Group Learning** *Fulong Ye et al.* [[paper](https://doi.org/10.1145/3757377.3763963)]
- [2025] **DynamicFace: High-Quality and Consistent Face Swapping for Image and Video using Composable 3D Facial Priors** *Runqi Wang et al.* [[paper](https://doi.org/10.1109/iccv51701.2025.01248)]
- [2025] **Realistic and Efficient Face Swapping: A Unified Approach with Diffusion Models** *Sanoojan Baliah et al.* [[paper](https://arxiv.org/abs/2409.07269)] [[code](https://github.com/Sanoojan/REFace)]

**2024**

- [2024] **Deepfake for the Good: Generating Avatars through Face-Swapping with Implicit Deepfake Generation** *Georgii Stanishevskii et al.* [[paper](https://arxiv.org/abs/2402.06390)] [[code](https://github.com/quereste/deepfake-for-the-good)]

**2023**

- [2023] **DiffSwap: High-Fidelity and Controllable Face Swapping via 3D-Aware Masked Diffusion** *Wenliang Zhao et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.00828)] [[code](https://github.com/wl-zhao/DiffSwap)]
- [2023] **FaceDancer: Pose- and Occlusion-Aware High Fidelity Face Swapping** *Felix Rosberg et al.* [[paper](https://doi.org/10.1109/wacv56688.2023.00345)] [[code](https://github.com/felixrosberg/FaceDancer)]

**2022**

- [2022] **inswapper: Face Swapping Model** *InsightFace* [[paper](https://github.com/deepinsight/insightface)]

**2021**

- [2021] **HifiFace: 3D shape and semantic prior guided high fidelity face swapping** *Yuhan Wang et al.* [[paper](https://arxiv.org/abs/2106.09965)]

**2020**

- [2020] **Advancing high fidelity identity swapping for forgery detection** *Lingzhi Li et al.* [[paper](https://doi.org/10.1109/cvpr42600.2020.00512)]
- [2020] **DeepFaceLab: Integrated, flexible and extensible face-swapping framework** *Ivan Perov et al.* [[paper](https://arxiv.org/abs/2005.05535)] [[code](https://github.com/iperov/DeepFaceLab)]
- [2020] **SimSwap: An Efficient Framework for High Fidelity Face Swapping** *Renwang Chen et al.* [[paper](https://arxiv.org/abs/2106.06340)] [[code](https://github.com/neuralchen/SimSwap)]

**2019**

- [2019] **FSGAN: Subject Agnostic Face Swapping and Reenactment** *Yuval Nirkin et al.* [[paper](https://doi.org/10.1109/iccv.2019.00728)] [[code](https://github.com/YuvalNirkin/fsgan)]

**2017**

- [2017] **Faceswap: Deepfakes Software for All** *Deepfakes Contributors* [[paper](https://github.com/deepfakes/faceswap)]

</details>

<details>
<summary><strong>Facial reenactment</strong> &nbsp;<sub>8 entries</sub></summary>

> `A1` depends on the rendering method. Face2Face composites a face into real footage, while warping-based methods such as FOMM leave motion inconsistencies rather than seams.

**2025**

- [2025] **DiffusionAct: Controllable diffusion autoencoder for one-shot face reenactment** *Stella Bounareli et al.* [[paper](https://doi.org/10.1109/fg61629.2025.11099159)]

**2024**

- [2024] **EMOPortraits: Emotion-enhanced multimodal one-shot head avatars** *Nikita Drobyshev et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.00812)] [[code](https://github.com/neeek2303/EMOPortraits)]
- [2024] **LivePortrait: Efficient portrait animation with stitching and retargeting control** *Jianzhu Guo et al.* [[paper](https://arxiv.org/abs/2407.03168)] [[code](https://github.com/KlingAIResearch/LivePortrait)]

**2022**

- [2022] **Depth-aware generative adversarial network for talking head video generation** *Fa-Ting Hong et al.* [[paper](https://doi.org/10.1109/cvpr52688.2022.00339)] [[code](https://github.com/harlanhong/CVPR2022-DaGAN)]
- [2022] **Thin-Plate Spline Motion Model for Image Animation** *Jian Zhao et al.* [[paper](https://doi.org/10.1109/cvpr52688.2022.00364)] [[code](https://github.com/yoyo-nb/Thin-Plate-Spline-Motion-Model)]

**2020**

- [2020] **Neural Voice Puppetry: Audio-Driven Facial Reenactment** *Justus Thies et al.* [[paper](https://doi.org/10.1007/978-3-030-58517-4_42)]

**2019**

- [2019] **First order motion model for image animation** *Aliaksandr Siarohin et al.* [[paper](https://arxiv.org/abs/2003.00196)] [[code](https://github.com/AliaksandrSiarohin/first-order-model)]

**2016**

- [2016] **Face2Face: Real-Time Face Capture and Reenactment of RGB Videos** *Justus Thies et al.* [[paper](https://doi.org/10.1109/cvpr.2016.262)]

</details>

<details>
<summary><strong>Talking-head synthesis</strong> &nbsp;<sub>14 entries</sub></summary>

> When the full portrait is generated, `A1` may no longer apply. Generator traces (`A2`), temporal inconsistencies, and speech–face mismatches remain, but audio-guided motion weakens the last of these (`A5b`).

**2025**

- [2025] **EchoMimic: Lifelike audio-driven portrait animations through editable landmark conditions** *Zhiyuan Chen et al.* [[paper](https://doi.org/10.1609/aaai.v39i3.32241)] [[code](https://github.com/antgroup/echomimic)]
- [2025] **Hallo3: Highly dynamic and realistic portrait image animation with video diffusion transformer** *Jiahao Cui et al.* [[paper](https://doi.org/10.1109/cvpr52734.2025.01964)] [[code](https://github.com/fudan-generative-vision/hallo3)]

**2024**

- [2024] **AniPortrait: Audio-Driven Synthesis of Photorealistic Portrait Animation** *Huawei Wei et al.* [[paper](https://arxiv.org/abs/2403.17694)] [[code](https://github.com/Zejun-Yang/AniPortrait)]
- [2024] **EMO: Emote portrait alive generating expressive portrait videos with Audio2Video diffusion model under weak conditions** *Linrui Tian et al.* [[paper](https://doi.org/10.1007/978-3-031-73010-8_15)]
- [2024] **GaussianTalker: Real-time talking head synthesis with 3D Gaussian splatting** *Kyusun Cho et al.* [[paper](https://doi.org/10.1145/3664647.3681627)] [[code](https://github.com/cvlab-kaist/GaussianTalker)]
- [2024] **Hallo: Hierarchical audio-driven visual synthesis for portrait image animation** *Mingwang Xu et al.* [[paper](https://arxiv.org/abs/2406.08801)] [[code](https://github.com/fudan-generative-vision/hallo)]
- [2024] **V-Express: Conditional dropout for progressive training of portrait video generation** *Cong Wang et al.* [[paper](https://arxiv.org/abs/2406.02511)] [[code](https://github.com/tencent-ailab/V-Express)]
- [2024] **VASA-1: Lifelike audio-driven talking faces generated in real time** *Sicheng Xu et al.* [[paper](https://arxiv.org/abs/2404.10667)]

**2023**

- [2023] **Efficient Region-Aware Neural Radiance Fields for High-Fidelity Talking Portrait Synthesis** *Jiahe Li et al.* [[paper](https://doi.org/10.1109/iccv51070.2023.00696)] [[code](https://github.com/Fictionarry/ER-NeRF)]
- [2023] **GeneFace++: Generalized and Stable Real-Time Audio-Driven 3D Talking Face Generation** *Zhenhui Ye et al.* [[paper](https://arxiv.org/abs/2305.00787)] [[code](https://github.com/yerfor/GeneFacePlusPlus)]
- [2023] **SadTalker: Learning realistic 3D motion coefficients for stylized audio-driven single image talking face animation** *Wenxuan Zhang et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.00836)] [[code](https://github.com/OpenTalker/SadTalker)]

**2021**

- [2021] **AD-NeRF: Audio driven neural radiance fields for talking head synthesis** *Yudong Guo et al.* [[paper](https://doi.org/10.1109/iccv48922.2021.00573)] [[code](https://github.com/YudongGuo/AD-NeRF)]
- [2021] **Audio2Head: Audio-driven One-shot Talking-head Generation with Natural Head Motion** *Suzhen Wang et al.* [[paper](https://doi.org/10.24963/ijcai.2021/152)] [[code](https://github.com/wangsuzhen/Audio2Head)]

**2020**

- [2020] **MakeItTalk: Speaker-Aware Talking-Head Animation** *Yang Zhou et al.* [[paper](https://arxiv.org/abs/2004.12992)] [[code](https://github.com/yzhou359/MakeItTalk)]

</details>

<details>
<summary><strong>Lip-sync manipulation</strong> &nbsp;<sub>3 entries</sub></summary>

> `A1` may hold around the mouth, but compression can erase such a small trace (`A4`). Because the audio guides lip motion, synchrony alone cannot establish authenticity (`A5b`).

**2024**

- [2024] **Diff2Lip: Audio Conditioned Diffusion Models for Lip-Synchronization** *Soumik Mukhopadhyay et al.* [[paper](https://arxiv.org/abs/2308.09716)] [[code](https://github.com/soumik-kanad/diff2lip)]

**2022**

- [2022] **VideoReTalking: Audio-based lip synchronization for talking head video editing in the wild** *Kun Cheng et al.* [[paper](https://doi.org/10.1145/3550469.3555399)] [[code](https://github.com/OpenTalker/video-retalking)]

**2020**

- [2020] **A lip sync expert is all you need for speech to lip generation in the wild** *KR Prajwal et al.* [[paper](https://doi.org/10.1145/3394171.3413532)] [[code](https://github.com/Rudrabha/Wav2Lip)]

</details>

<details>
<summary><strong>Pose and gesture transfer</strong> &nbsp;<sub>3 entries</sub></summary>

> `A1` holds only when the generated person is composited into an authentic scene.

**2024**

- [2024] **Animate Anyone: Consistent and Controllable Image-to-Video Synthesis for Character Animation** *Li Hu* [[paper](https://doi.org/10.1109/cvpr52733.2024.00779)]
- [2024] **MagicAnimate: Temporally consistent human image animation using diffusion model** *Zhongcong Xu et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.00147)] [[code](https://github.com/magic-research/magic-animate)]

**2019**

- [2019] **Everybody dance now** *Caroline Chan et al.* [[paper](https://arxiv.org/abs/1808.07371)] [[code](https://github.com/carolineec/EverybodyDanceNow)]

</details>

<details>
<summary><strong>Full-body puppetry and attribute editing</strong> &nbsp;<sub>3 entries</sub></summary>

> As the edit expands from a local seam to full-frame synthesis, `A1` progressively weakens and may disappear entirely.

**2025**

- [2025] **UniAnimate: Taming unified video diffusion models for consistent human image animation** *Xiang Wang et al.* [[paper](https://doi.org/10.1007/s11432-024-4592-3)] [[code](https://github.com/ali-vilab/UniAnimate)]

**2024**

- [2024] **Champ: Controllable and consistent human image animation with 3D parametric guidance** *Shenhao Zhu et al.* [[paper](https://doi.org/10.1007/978-3-031-73001-6_9)] [[code](https://github.com/fudan-generative-vision/champ)]
- [2024] **DisCo: Disentangled control for realistic human dance generation** *Tan Wang et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.00891)] [[code](https://github.com/Wangt-CN/DisCo)]

</details>

<details>
<summary><strong>Voice cloning</strong> &nbsp;<sub>7 entries</sub></summary>

> `A2` is load-bearing: detection assumes each model family leaves a stable acoustic fingerprint.

**2026**

- [2026] **IndexTTS2: A Breakthrough in Emotionally Expressive and Duration-Controlled Auto-Regressive Zero-Shot Text-to-Speech** *Siyi Zhou et al.* [[paper](https://doi.org/10.1609/aaai.v40i41.40820)] [[code](https://github.com/index-tts/index-tts)]

**2025**

- [2025] **IndexTTS: An Industrial-Level Controllable and Efficient Zero-Shot Text-To-Speech System** *Wei Deng et al.* [[paper](https://arxiv.org/abs/2502.05512)] [[code](https://github.com/index-tts/index-tts)]

**2024**

- [2024] **CosyVoice 2: Scalable Streaming Speech Synthesis with Large Language Models** *Zhihao Du et al.* [[paper](https://arxiv.org/abs/2412.10117)] [[code](https://github.com/QwenAudio/CosyVoice)]
- [2024] **NaturalSpeech 2: Latent diffusion models are natural and zero-shot speech and singing synthesizers** *Kai Shen et al.* [[paper](https://arxiv.org/abs/2304.09116)]

**2023**

- [2023] **Neural codec language models are zero-shot text to speech synthesizers** *Chengyi Wang et al.* [[paper](https://arxiv.org/abs/2301.02111)]

**2022**

- [2022] **YourTTS: Towards zero-shot multi-speaker TTS and zero-shot voice conversion for everyone** *Edresson Casanova et al.* [[paper](https://arxiv.org/abs/2112.02418)] [[code](https://github.com/Edresson/YourTTS)]

**2018**

- [2018] **Transfer Learning from Speaker Verification to Multispeaker Text-to-Speech Synthesis** *Ye Jia et al.* [[paper](https://arxiv.org/abs/1806.04558)]

</details>

<details>
<summary><strong>Voice conversion and speech editing</strong> &nbsp;<sub>5 entries</sub></summary>

> Shows the limits of `A5a`: when only the audio changes, a visual detector has no direct evidence of the edit.

**2024**

- [2024] **SpeechX: Neural codec language model as a versatile speech transformer** *Xiaofei Wang et al.* [[paper](https://doi.org/10.1109/taslp.2024.3419418)]

**2023**

- [2023] **FreeVC: Towards high-quality text-free one-shot voice conversion** *Jingyi Li et al.* [[paper](https://doi.org/10.1109/icassp49357.2023.10095191)] [[code](https://github.com/OlaWod/FreeVC)]
- [2023] **Voicebox: Text-guided multilingual universal speech generation at scale** *Matthew Le et al.* [[paper](https://arxiv.org/abs/2306.15687)]

**2021**

- [2021] **Speech resynthesis from discrete disentangled self-supervised representations** *Adam Polyak et al.* [[paper](https://arxiv.org/abs/2104.00355)] [[code](https://github.com/facebookresearch/speech-resynthesis)]

**2019**

- [2019] **AutoVC: Zero-shot voice style transfer with only autoencoder loss** *Kaizhi Qian et al.* [[paper](https://arxiv.org/abs/1905.05879)] [[code](https://github.com/auspicious3000/autovc)]

</details>

<details>
<summary><strong>Text-to-video generation</strong> &nbsp;<sub>11 entries</sub></summary>

> No compositing boundary separates original and synthetic regions, so `A1` does not hold.

**2026**

- [2026] **Generate videos with Veo 3.1 in Gemini API** *Google* [[paper](https://web.archive.org/web/20260605163853/https://ai.google.dev/gemini-api/docs/video)]

**2025**

- [2025] **Kling-Omni Technical Report** *Kling Team et al.* [[paper](https://arxiv.org/abs/2512.16776)]
- [2025] **Wan: Open and advanced large-scale video generative models** *Team Wan et al.* [[paper](https://arxiv.org/abs/2503.20314)] [[code](https://github.com/Wan-Video/Wan2.1)]

**2024**

- [2024] **AnimateDiff: Animate your personalized text-to-image diffusion models without specific tuning** *Yuwei Guo et al.* [[paper](https://arxiv.org/abs/2307.04725)] [[code](https://github.com/guoyww/AnimateDiff)]
- [2024] **CogVideoX: Text-to-video diffusion models with an expert transformer** *Zhuoyi Yang et al.* [[paper](https://arxiv.org/abs/2408.06072)] [[code](https://github.com/zai-org/CogVideo)]
- [2024] **Gen-3 Alpha** *Runway* [[paper](https://runwayml.com/research/introducing-gen-3-alpha)]
- [2024] **HunyuanVideo: A systematic framework for large video generative models** *Weijie Kong et al.* [[paper](https://arxiv.org/abs/2412.03603)] [[code](https://github.com/Tencent-Hunyuan/HunyuanVideo)]
- [2024] **LTX-Video: Realtime video latent diffusion** *Yoav HaCohen et al.* [[paper](https://arxiv.org/abs/2501.00103)] [[code](https://github.com/Lightricks/LTX-Video)]
- [2024] **Lumiere: A space-time diffusion model for video generation** *Omer Bar-Tal et al.* [[paper](https://doi.org/10.1145/3680528.3687614)]
- [2024] **Movie Gen: A Cast of Media Foundation Models** *Adam Polyak et al.* [[paper](https://arxiv.org/abs/2410.13720)]
- [2024] **Open-Sora: Democratizing Efficient Video Production for All** *HPC-AI Tech* [[paper](https://github.com/hpcaitech/Open-Sora)]

</details>

<details>
<summary><strong>Image-to-video generation</strong> &nbsp;<sub>3 entries</sub></summary>

> Conditioning on an image does not itself create an edit boundary (`A1`) in a fully generated frame, and traces may come from either the image or the animation process.

**2025**

- [2025] **Wan: Open and advanced large-scale video generative models** *Team Wan et al.* [[paper](https://arxiv.org/abs/2503.20314)] [[code](https://github.com/Wan-Video/Wan2.1)]

**2024**

- [2024] **Emu Video: Factorizing Text-to-Video Generation by Explicit Image Conditioning** *Rohit Girdhar et al.* [[paper](https://arxiv.org/abs/2311.10709)]

**2023**

- [2023] **Stable Video Diffusion: Scaling latent video diffusion models to large datasets** *Andreas Blattmann et al.* [[paper](https://arxiv.org/abs/2311.15127)] [[code](https://github.com/Stability-AI/generative-models)]

</details>

<details>
<summary><strong>Video-to-video editing</strong> &nbsp;<sub>4 entries</sub></summary>

> `A1` holds for local edits and fails for global transformations, where boundaries are diffuse.

**2025**

- [2025] **VACE: All-in-one video creation and editing** *Zeyinzi Jiang et al.* [[paper](https://doi.org/10.1109/iccv51701.2025.01597)] [[code](https://github.com/ali-vilab/VACE)]

**2024**

- [2024] **InstructVid2Vid: Controllable video editing with natural language instructions** *Bosheng Qin et al.* [[paper](https://doi.org/10.1109/icme57554.2024.10687529)]
- [2024] **Pika 2.0** *Pika Labs* [[paper](https://pika.art/)]

**2023**

- [2023] **ProPainter: Improving propagation and transformer for video inpainting** *Shangchen Zhou et al.* [[paper](https://doi.org/10.1109/iccv51070.2023.00961)] [[code](https://github.com/sczhou/ProPainter)]

</details>

<details>
<summary><strong>Joint and conditioned audio-video generation</strong> &nbsp;<sub>5 entries</sub></summary>

> `A5b` fails when one model generates both streams, and holds only partly when one stream guides the other. `A1` does not hold for fully generated clips.

**2026**

- [2026] **JavisDiT: Joint Audio-Video Diffusion Transformer with Hierarchical Spatio-Temporal Prior Synchronization** *Kai Liu et al.* [[paper](https://arxiv.org/abs/2503.23377)] [[code](https://github.com/JavisVerse/JavisDiT)]

**2025**

- [2025] **Ovi: Twin Backbone Cross-Modal Fusion for Audio-Video Generation** *Chetwin Low et al.* [[paper](https://arxiv.org/abs/2510.01284)] [[code](https://github.com/character-ai/Ovi)]
- [2025] **UniVerse-1: Unified Audio-Video Generation via Stitching of Experts** *Duomin Wang et al.* [[paper](https://arxiv.org/abs/2509.06155)] [[code](https://github.com/Dorniwang/UniVerse-1-code)]

**2023**

- [2023] **MM-Diffusion: Learning Multi-Modal Diffusion Models for Joint Audio and Video Generation** *Ludan Ruan et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.00985)] [[code](https://github.com/researchmm/MM-Diffusion)]

**2021**

- [2021] **Neural Dubber: Dubbing for Videos According to Scripts** *Chenxu Hu et al.* [[paper](https://proceedings.neurips.cc/paper/2021/hash/8a9c8ac001d3ef9e4ce39b1177295e03-Abstract.html)]

</details>

<details>
<summary><strong>Hybrid and multi-stage pipelines</strong> &nbsp;<sub>2 entries</sub></summary>

**2024**

- [2024] **InstantID: Zero-shot identity-preserving generation in seconds** *Qixun Wang et al.* [[paper](https://arxiv.org/abs/2401.07519)] [[code](https://github.com/instantX-research/InstantID)]

**2023**

- [2023] **IP-Adapter: Text compatible image prompt adapter for text-to-image diffusion models** *Hu Ye et al.* [[paper](https://arxiv.org/abs/2308.06721)] [[code](https://github.com/tencent-ailab/IP-Adapter)]

</details>

---

### 3. Detection, Localization & Attribution

Section 4. Groups follow the methodological families of Table 3; the last two follow §4.4 and §4.6.

<details>
<summary><strong>Signal-driven forensics</strong> &nbsp;<sub>11 entries</sub></summary>

> Depends on `A1`, `A2`, `A4`, and, for audio-visual cues, `A5b`.

**2026**

- [2026] **Audio Has No Pulse: Detecting Lip-Sync Deepfakes via Broken Physio-Acoustic Coupling** *Sardor Mamarasulov et al.* [[paper](https://doi.org/10.1109/access.2026.3742533)]
- [2026] **Do You See What I Say? Generalizable Deepfake Detection Based on Visual Speech Recognition** *Shukesh Reddy et al.* [[paper](https://doi.org/10.1109/tbiom.2026.3719691)]

**2025**

- [2025] **AVENUE: A novel deepfake detection method based on temporal convolutional network and rPPG information** *Lokendra Birla et al.* [[paper](https://doi.org/10.1145/3702232)]

**2024**

- [2024] **AEROBLADE: Training-free detection of latent diffusion images using autoencoder reconstruction error** *Jonas Ricker et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.00872)] [[code](https://github.com/jonasricker/aeroblade)]

**2023**

- [2023] **On the Detection of Synthetic Images Generated by Diffusion Models** *Riccardo Corvi et al.* [[paper](https://doi.org/10.1109/icassp49357.2023.10095167)] [[code](https://github.com/grip-unina/DMimageDetection)]
- [2023] **Self-supervised video forensics by audio-visual anomaly detection** *Chao Feng et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.01011)] [[code](https://github.com/cfeng16/audio-visual-forensics)]

**2021**

- [2021] **ID-Reveal: Identity-aware DeepFake video detection** *Davide Cozzolino et al.* [[paper](https://doi.org/10.1109/iccv48922.2021.01483)] [[code](https://github.com/grip-unina/id-reveal)]
- [2021] **Lips don't lie: A generalisable and robust approach to face forgery detection** *Alexandros Haliassos et al.* [[paper](https://doi.org/10.1109/cvpr46437.2021.00500)] [[code](https://github.com/ahaliassos/LipForensics)]

**2020**

- [2020] **Face X-ray for more general face forgery detection** *Lingzhi Li et al.* [[paper](https://doi.org/10.1109/cvpr42600.2020.00505)]
- [2020] **Watch your up-convolution: CNN based generative deep neural networks are failing to reproduce spectral distributions** *Ricard Durall et al.* [[paper](https://doi.org/10.1109/cvpr42600.2020.00791)] [[code](https://github.com/cc-hpc-itwm/UpConv)]

**2018**

- [2018] **In Ictu Oculi: Exposing AI Created Fake Videos by Detecting Eye Blinking** *Yuezun Li et al.* [[paper](https://doi.org/10.1109/wifs.2018.8630787)] [[code](https://github.com/yuezunli/WIFS2018_In_Ictu_Oculi)]

</details>

<details>
<summary><strong>Acoustic and speech-forensic detection</strong> &nbsp;<sub>8 entries</sub></summary>

> Depends on stable generator traces that survive later processing (`A2`, `A4`). Equal error rates rise sharply on speech collected online (`A3`).

**2026**

- [2026] **Audio Deepfake Detection in the Age of Advanced Text-to-Speech models** *Robin Singh et al.* [[paper](https://arxiv.org/abs/2601.20510)]
- [2026] **GLAD: Global-Local Adaptive Detector for Robust Speech Deepfake Detection** *Zelin Zhao et al.* [[paper](https://arxiv.org/abs/2609.35411)]
- [2026] **PDetective: Beyond Shallow Artifacts in Partial Deepfake Speech Detection** *Junhao Wang et al.* [[paper](https://doi.org/10.1145/3767308.3835715)]

**2025**

- [2025] **Multi-level SSL feature gating for audio deepfake detection** *Hoan My Tran et al.* [[paper](https://doi.org/10.1145/3746027.3754568)] [[code](https://github.com/hoanmyTran/dissimilarity_deepfake_detection)]

**2024**

- [2024] **Audio deepfake detection with self-supervised XLS-R and SLS classifier** *Qishan Zhang et al.* [[paper](https://doi.org/10.1145/3664647.3681345)] [[code](https://github.com/QiShanZhang/SLSforASVspoof-2021-DF)]

**2022**

- [2022] **AASIST: Audio anti-spoofing using integrated spectro-temporal graph attention networks** *Jee-weon Jung et al.* [[paper](https://doi.org/10.1109/icassp43922.2022.9747766)] [[code](https://github.com/clovaai/aasist)]
- [2022] **Does audio deepfake detection generalize?** *Nicolas M Müller et al.* [[paper](https://arxiv.org/abs/2203.16263)]

**2021**

- [2021] **End-to-end anti-spoofing with RawNet2** *Hemlata Tak et al.* [[paper](https://doi.org/10.1109/icassp39728.2021.9414234)] [[code](https://github.com/eurecom-asp/rawnet2-antispoofing)]

</details>

<details>
<summary><strong>CNN-based detection</strong> &nbsp;<sub>11 entries</sub></summary>

> `A3` dominant: performance stays sensitive to differences between training and deployment distributions.

**2024**

- [2024] **LAA-Net: Localized artifact attention network for quality-agnostic and generalizable deepfake detection** *Dat Nguyen et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.01647)] [[code](https://github.com/10Ring/LAA-Net)]

**2023**

- [2023] **SeeABLE: Soft discrepancies and bounded contrastive learning for exposing deepfakes** *Nicolas Larue et al.* [[paper](https://doi.org/10.1109/iccv51070.2023.01921)] [[code](https://github.com/anonymous-author-sub/seeable)]
- [2023] **UCF: Uncovering common features for generalizable deepfake detection** *Zhiyuan Yan et al.* [[paper](https://doi.org/10.1109/iccv51070.2023.02048)] [[code](https://github.com/SCLBD/DeepfakeBench)]

**2022**

- [2022] **Detecting deepfakes with self-blended images** *Kaede Shiohara et al.* [[paper](https://doi.org/10.1109/cvpr52688.2022.01816)] [[code](https://github.com/mapooon/SelfBlendedImages)]
- [2022] **End-to-end reconstruction-classification learning for face forgery detection** *Junyi Cao et al.* [[paper](https://doi.org/10.1109/cvpr52688.2022.00408)] [[code](https://github.com/VISION-SJTU/RECCE)]

**2021**

- [2021] **Learning self-consistency for deepfake detection** *Tianchen Zhao et al.* [[paper](https://doi.org/10.1109/iccv48922.2021.01475)]
- [2021] **Multi-attentional deepfake detection** *Hanqing Zhao et al.* [[paper](https://doi.org/10.1109/cvpr46437.2021.00222)] [[code](https://github.com/yoctta/multiple-attention)]
- [2021] **Spatial-phase shallow learning: rethinking face forgery detection in frequency domain** *Honggu Liu et al.* [[paper](https://doi.org/10.1109/cvpr46437.2021.00083)]

**2020**

- [2020] **Thinking in frequency: Face forgery detection by mining frequency-aware clues** *Yuyang Qian et al.* [[paper](https://doi.org/10.1007/978-3-030-58610-2_6)]

**2019**

- [2019] **FaceForensics++: Learning to detect manipulated facial images** *Andreas Rossler et al.* [[paper](https://doi.org/10.1109/iccv.2019.00009)] [[code](https://github.com/ondyari/FaceForensics)]
- [2019] **Use of a capsule network to detect fake images and videos** *Huy H Nguyen et al.* [[paper](https://arxiv.org/abs/1910.12467)] [[code](https://github.com/nii-yamagishilab/Capsule-Forensics-v2)]

</details>

<details>
<summary><strong>Transformer & temporal</strong> &nbsp;<sub>8 entries</sub></summary>

> Broader evidence than frame-level CNNs, but distribution shift to unseen forgery types remains (`A3`).

**2026**

- [2026] **MoE-FFD: Mixture of experts for generalized and parameter-efficient face forgery detection** *Chenqi Kong et al.* [[paper](https://doi.org/10.1109/tdsc.2025.3604443)] [[code](https://github.com/LoveSiameseCat/MoE-FFD)]

**2025**

- [2025] **DeepFake-Adapter: Dual-level adapter for DeepFake detection** *Rui Shao et al.* [[paper](https://doi.org/10.1007/s11263-024-02274-6)] [[code](https://github.com/rshaojimmy/DeepFake-Adapter)]
- [2025] **Detecting AI-generated video via frame consistency** *Long Ma et al.* [[paper](https://doi.org/10.1109/icme59968.2025.11210049)] [[code](https://github.com/LongMa-2025/DeCoF)]

**2024**

- [2024] **Fake it till you make it: Curricular dynamic forgery augmentations towards general deepfake detection** *Yuzhen Lin et al.* [[paper](https://doi.org/10.1007/978-3-031-73016-0_7)]
- [2024] **Forgery-aware adaptive transformer for generalizable synthetic image detection** *Huan Liu et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.01024)] [[code](https://github.com/Michel-liu/FatFormer)]

**2023**

- [2023] **AltFreezing for more general video face forgery detection** *Zhendong Wang et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.00402)] [[code](https://github.com/ZhendongWang6/AltFreezing)]
- [2023] **TALL: Thumbnail layout for deepfake video detection** *Yuting Xu et al.* [[paper](https://doi.org/10.1109/iccv51070.2023.02071)] [[code](https://github.com/rainy-xu/TALL4Deepfake)]

**2022**

- [2022] **UIA-ViT: Unsupervised inconsistency-aware method based on vision transformer for face forgery detection** *Wanyi Zhuang et al.* [[paper](https://doi.org/10.1007/978-3-031-20065-6_23)] [[code](https://github.com/wany0824/UIA-ViT)]

</details>

<details>
<summary><strong>Foundation-model-adapted</strong> &nbsp;<sub>10 entries</sub></summary>

> Broader pre-training reduces rather than eliminates sensitivity to unseen deployment distributions (`A3`).

**2026**

- [2026] **Deepfake detection that generalizes across benchmarks** *Andrii Yermakov et al.* [[paper](https://doi.org/10.1109/wacv61042.2026.00082)] [[code](https://github.com/yermandy/GenD)]
- [2026] **MARS: Multiscale Appearance-Residual Streams for Video Forgery Detection** *Ahmed Y. Radwan et al.* [[paper](https://arxiv.org/abs/2611.12508)] [[code](https://github.com/VectorInstitute/mars)]
- [2026] **Unleashing Vision-Language Semantics for Deepfake Video Detection** *Jiawen Zhu et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.04003)] [[code](https://github.com/mala-lab/VLAForge)]

**2025**

- [2025] **Forensics Adapter: Adapting CLIP for generalizable face forgery detection** *Xinjie Cui et al.* [[paper](https://doi.org/10.1109/cvpr52734.2025.01789)] [[code](https://github.com/OUC-VAS/ForensicsAdapter)]
- [2025] **FSFM: A generalizable face security foundation model via self-supervised facial representation learning** *Gaojian Wang et al.* [[paper](https://doi.org/10.1109/cvpr52734.2025.02269)] [[code](https://github.com/wolo-wolo/FSFM-CVPR25)]
- [2025] **Towards a universal synthetic video detector: From face or background manipulations to fully AI-generated content** *Rohit Kundu et al.* [[paper](https://doi.org/10.1109/cvpr52734.2025.02612)]

**2024**

- [2024] **CLIPping the deception: Adapting vision-language models for universal deepfake detection** *Sohail Ahmed Khan et al.* [[paper](https://doi.org/10.1145/3652583.3658035)] [[code](https://github.com/sohailahmedkhan/CLIPping-the-Deception)]
- [2024] **Transcending forgery specificity with latent space augmentation for generalizable deepfake detection** *Zhiyuan Yan et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.00858)] [[code](https://github.com/SCLBD/DeepfakeBench)]

**2023**

- [2023] **MARLIN: Masked autoencoder for facial video representation learning** *Zhixi Cai et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.00150)] [[code](https://github.com/ControlNet/MARLIN)]
- [2023] **Towards Universal Fake Image Detectors that Generalize Across Generative Models** *Utkarsh Ojha et al.* [[paper](https://doi.org/10.1109/cvpr52729.2023.02345)] [[code](https://github.com/WisconsinAIVision/UniversalFakeDetect)]

</details>

<details>
<summary><strong>Multimodal detection</strong> &nbsp;<sub>12 entries</sub></summary>

> Cross-modal mismatch is informative only when audio and video are manipulated independently. Joint generation weakens it (`A5b`).

**2026**

- [2026] **ExposeAnyone: Personalized Audio-to-Expression Diffusion Models are Robust Zero-Shot Face Forgery Detectors** *Kaede Shiohara et al.* [[paper](https://doi.org/10.1109/cvprf71909.2026.00355)] [[project](https://mapooon.github.io/ExposeAnyonePage/)]
- [2026] **Generalizing Video DeepFake Detection by Self-generated Audio-visual Pseudo-fakes** *Zihe Wei et al.* [[paper](https://doi.org/10.1145/3767308.3835941)] [[code](https://github.com/OUC-VAS/AVPF)]
- [2026] **Inconsistency-aware Multimodal Schrödinger Bridge for Deepfake Localization** *Jiayu Xiong et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.00815)]
- [2026] **Investigating Self-supervised Representations for Audio-visual Deepfake Detection** *Dragos-Alexandru Boldisor et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.04009)] [[project](https://bit-ml.github.io/ssr-dfd)]
- [2026] **Leave No Stone Unturned: Uncovering Holistic Audio-Visual Intrinsic Coherence for Deepfake Detection** *Jielun Peng et al.* [[paper](https://doi.org/10.1109/cvprf71909.2026.00639)] [[code](https://github.com/tuffy-studio/HAVIC)]
- [2026] **Mining Forgery Traces from Reconstruction Error: A Weakly Supervised Framework for Multimodal Deepfake Temporal Localization** *Midou Guo et al.* [[paper](https://doi.org/10.1145/3767308.3835391)]
- [2026] **X-AVDT: Audio-Visual Cross-Attention for Robust Deepfake Detection** *Youngseo Kim et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.00414)] [[project](https://youngseo0526.github.io/X-AVDT/)]

**2024**

- [2024] **DiMoDif: Discourse modality-information differentiation for audio-visual deepfake detection and localization** *Christos Koutlis et al.* [[paper](https://arxiv.org/abs/2411.10193)] [[code](https://github.com/mever-team/dimodif)]
- [2024] **Lips are lying: Spotting the temporal inconsistency between audio and visual in lip-syncing DeepFakes** *Weifeng Liu et al.* [[paper](https://arxiv.org/abs/2401.15668)] [[code](https://github.com/AaronComo/LipFD)]
- [2024] **On learning multi-modal forgery representation for diffusion generated video detection** *Xiufeng Song et al.* [[paper](https://arxiv.org/abs/2410.23623)] [[code](https://github.com/SparkleXFantasy/MM-Det)]

**2023**

- [2023] **UMMAFormer: A universal multimodal-adaptive transformer framework for temporal forgery localization** *Rui Zhang et al.* [[paper](https://doi.org/10.1145/3581783.3613767)] [[code](https://github.com/ymhzyj/UMMAFormer)]

**2016**

- [2016] **Out of time: automated lip sync in the wild** *Joon Son Chung et al.* [[paper](https://doi.org/10.1007/978-3-319-54427-4_19)] [[code](https://github.com/joonson/syncnet_python)]

</details>

<details>
<summary><strong>State-space models</strong> &nbsp;<sub>1 entry</sub></summary>

> Full-frame statistical and temporal regularities in place of a compositing seam (`A2`–`A4`).

**2026**

- [2026] **DeMamba: AI-generated video detection on million-scale GenVideo benchmark** *Haoxing Chen et al.* [[paper](https://doi.org/10.1007/s11432-024-4894-0)] [[code](https://github.com/chenhaoxing/DeMamba)]

</details>

<details>
<summary><strong>Reasoning-based & agentic</strong> &nbsp;<sub>8 entries</sub></summary>

> Adds semantic and contextual evidence beyond a single signal-level modality (`A5a`). Combining tools helps only when their evidence is independent.

**2026**

- [2026] **Skyra: AI-Generated Video Detection via Grounded Artifact Reasoning** *Yifei Li et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.00421)] [[code](https://github.com/JoeLeelyf/Skyra)]
- [2026] **Veritas: Generalizable deepfake detection via pattern-aware reasoning** *Hao Tan et al.* [[paper](https://arxiv.org/abs/2508.21048)] [[code](https://github.com/EricTan7/Veritas)]

**2025**

- [2025] **Agent4FaceForgery: Multi-Agent LLM Framework for Realistic Face Forgery Detection** *Yingxin Lai et al.* [[paper](https://arxiv.org/abs/2509.12546)]
- [2025] **FakeShield: Explainable image forgery detection and localization via multi-modal large language models** *Zhipei Xu et al.* [[paper](https://arxiv.org/abs/2410.02761)] [[code](https://github.com/zhipeixu/FakeShield)]
- [2025] **From Evidence to Verdict: An Agent-Based Forensic Framework for AI-Generated Image Detection** *Mengfei Liang et al.* [[paper](https://arxiv.org/abs/2511.00181)]
- [2025] **Unlocking the capabilities of large vision-language models for generalizable and explainable deepfake detection** *Peipeng Yu et al.* [[paper](https://arxiv.org/abs/2503.14853)] [[code](https://github.com/botianzhe/LVLM-DFD)]

**2024**

- [2024] **Can ChatGPT Detect DeepFakes? A Study of Using Multimodal Large Language Models for Media Forensics** *Shan Jia et al.* [[paper](https://doi.org/10.1109/cvprw63382.2024.00436)] [[data](https://github.com/shanface33/GPT4MF_UB)]
- [2024] **Common sense reasoning for deepfake detection** *Yue Zhang et al.* [[paper](https://doi.org/10.1007/978-3-031-73223-2_22)] [[data](https://github.com/Reality-Defender/Research-DD-VQA)]

</details>

<details>
<summary><strong>Generalization & adaptation</strong> &nbsp;<sub>3 entries</sub></summary>

> `A3` cannot be removed, only broadened: these strategies cannot guarantee coverage of future generators.

**2026**

- [2026] **Opposite Effects of Compression Augmentation Under Quality Shift and Manipulation Shift in Deepfake Video Detection** *G. Dubey et al.* [[paper](https://doi.org/10.1109/access.2026.3745566)]

**2023**

- [2023] **Generalization of forgery detection with meta deepfake detection model** *Van-Nhan Tran et al.* [[paper](https://doi.org/10.1109/access.2022.3232290)]

**2021**

- [2021] **CoReD: Generalizing fake media detection with continual representation using distillation** *Minha Kim et al.* [[paper](https://doi.org/10.1145/3474085.3475535)] [[code](https://github.com/alsgkals2/CoReD)]

</details>

<details>
<summary><strong>Adversarial robustness & evasion</strong> &nbsp;<sub>5 entries</sub></summary>

> Evasion can deliberately suppress generator fingerprints (`A2`) or shift inputs outside the detector's training distribution (`A3`).

**2026**

- [2026] **Exploiting Cross-Modal Coherence Shortcuts: Adversarial Attacks on Audio-Visual Deepfake Detection** *Jiawei Liang et al.* [[paper](https://doi.org/10.1145/3767308.3836519)]

**2025**

- [2025] **GANFR: GAN fingerprint removal network for image anti-forensics** *Yihong Lu et al.* [[paper](https://doi.org/10.1016/j.knosys.2025.114134)]
- [2025] **Image-based prompt injection: Hijacking multimodal LLMs through visually embedded adversarial instructions** *Neha Nagaraja et al.* [[paper](https://doi.org/10.1109/fllm67465.2025.11391218)]

**2022**

- [2022] **Evading generated-image detectors: A deep dithering approach** *Hao Xie et al.* [[paper](https://doi.org/10.1016/j.sigpro.2022.108558)]

**2020**

- [2020] **Evading Deepfake-Image Detectors with White- and Black-Box Attacks** *Nicholas Carlini et al.* [[paper](https://doi.org/10.1109/cvprw50498.2020.00337)]

</details>

---

### 4. The Social Media Lifecycle

Section 5: what happens to forensic evidence after content enters social media.

<details>
<summary><strong>Distribution I: Platform Upload and Forensic Transformation</strong> &nbsp;<sub>5 entries</sub></summary>

> `A1`, `A2`, `A4`: transcoding, resizing, and re-encoding suppress generation traces and add platform artifacts of their own.

**2026**

- [2026] **Why Does Deepfake Detection Fail in the Real World? A Comprehensive Study and Dataset** *Yuzhou Yang et al.* [[paper](https://arxiv.org/abs/2611.35896)]

**2025**

- [2025] **Bridging the Gap: A Framework for Real-World Video Deepfake Detection via Social Network Compression Emulation** *Andrea Montibeller et al.* [[paper](https://doi.org/10.1145/3746265.3759670)]
- [2025] **Through the Lens: Benchmarking Deepfake Detectors Against Moiré-Induced Distortions** *Razaib Tariq et al.* [[paper](https://doi.org/10.52202/085713-2740)]
- [2025] **TrueFake: A Real World Case Dataset of Last Generation Fake Images also Shared on Social Networks** *Stefano Dell'Anna et al.* [[paper](https://doi.org/10.1109/ijcnn64981.2025.11228911)] [[code](https://github.com/MMLab-unitn/TrueFake-IJCNN25)]

**2021**

- [2021] **Detection of Manipulated Face Videos over Social Networks: A Large-Scale Study** *Federico Marcon et al.* [[paper](https://doi.org/10.3390/jimaging7100193)]

</details>

<details>
<summary><strong>Distribution II: Algorithmic Propagation and Cross-Platform Reposting</strong> &nbsp;<sub>4 entries</sub></summary>

> Reposts may differ from the training data (`A3`), but sharing patterns add context beyond a single modality (`A5a`).

**2026**

- [2026] **Multimodal Spatiotemporal Forecasting of Deepfake Propagation on Social Media** *Seoyoon Jeong et al.* [[paper](https://scholarx.skku.edu/item/21ee6990-5834-4c15-a785-d08b50eaf3eb)]

**2025**

- [2025] **Characterizing AI-Generated Misinformation on Social Media** *Chiara Drolsbach et al.* [[paper](https://arxiv.org/abs/2505.10266)]
- [2025] **Deepfakes in the 2025 Canadian Election: Prevalence, Partisanship, and Platform Dynamics** *Victor Livernoche et al.* [[paper](https://arxiv.org/abs/2512.13915)]

**2024**

- [2024] **The spread of synthetic media on X** *Giulio Corsi et al.* [[paper](https://doi.org/10.37016/mr-2020-140)]

</details>

<details>
<summary><strong>Provenance, Watermarking, and Content Authenticity</strong> &nbsp;<sub>17 entries</sub></summary>

> Watermarks must survive processing (`A4`), and recovery may need a generator-specific decoder, a dependence analogous to `A2`. Signed records depend on trust in the signer and access to the manifest.

**2026**

- [2026] **Content Credentials: C2PA Technical Specification, Version 2.3** *Coalition for Content Provenance and Authenticity* [[spec](https://spec.c2pa.org/specifications/specifications/2.3/specs/C2PA_Specification.html)]
- [2026] **LAVA: Layered Audio-Visual Anti-tampering Watermarking for Robust Deepfake Detection and Localization** *Bokang Zeng et al.* [[paper](https://doi.org/10.1145/3767308.3836262)]

**2025**

- [2025] **SynthID-Image: Image Watermarking at Internet Scale** *Sven Gowal et al.* [[paper](https://arxiv.org/abs/2510.09263)]
- [2025] **VideoMarkBench: Benchmarking Robustness of Video Watermarking** *Zhengyuan Jiang et al.* [[paper](https://arxiv.org/abs/2505.21620)] [[code](https://github.com/zhengyuan-jiang/VideoMarkBench)]
- [2025] **VideoShield: Regulating Diffusion-based Video Generation Models via Watermarking** *Runyi Hu et al.* [[paper](https://arxiv.org/abs/2501.14195)] [[code](https://github.com/hurunyi/VideoShield)]

**2024**

- [2024] **AudioMarkBench: Benchmarking robustness of audio watermarking** *Hongbin Liu et al.* [[paper](https://arxiv.org/abs/2406.06979)] [[code](https://github.com/mileskuo42/AudioMarkBench)]
- [2024] **Gaussian Shading: Provable performance-lossless image watermarking for diffusion models** *Zijin Yang et al.* [[paper](https://doi.org/10.1109/cvpr52733.2024.01156)] [[code](https://github.com/bsmhmmlf/Gaussian-Shading)]
- [2024] **Invisible image watermarks are provably removable using generative AI** *Xuandong Zhao et al.* [[paper](https://arxiv.org/abs/2306.01953)] [[code](https://github.com/XuandongZhao/WatermarkAttacker)]
- [2024] **Proactive detection of voice cloning with localized watermarking** *Robin San Roman et al.* [[paper](https://arxiv.org/abs/2401.17264)] [[code](https://github.com/facebookresearch/audioseal)]
- [2024] **Robustness of AI-image detectors: Fundamental limits and practical attacks** *Mehrdad Saberi et al.* [[paper](https://arxiv.org/abs/2310.00076)] [[code](https://github.com/mehrdadsaberi/watermark_robustness)]
- [2024] **Video Seal: Open and efficient video watermarking** *Pierre Fernandez et al.* [[paper](https://arxiv.org/abs/2412.09492)] [[code](https://github.com/facebookresearch/videoseal)]
- [2024] **WAVES: Benchmarking the robustness of image watermarks** *Bang An et al.* [[paper](https://arxiv.org/abs/2401.08573)] [[code](https://github.com/umd-huang-lab/WAVES)]

**2023**

- [2023] **Evading watermark based detection of AI-generated content** *Zhengyuan Jiang et al.* [[paper](https://doi.org/10.1145/3576915.3623189)] [[code](https://github.com/zhengyuan-jiang/WEvade)]
- [2023] **The Stable Signature: Rooting watermarks in latent diffusion models** *Pierre Fernandez et al.* [[paper](https://doi.org/10.1109/iccv51070.2023.02053)] [[code](https://github.com/facebookresearch/stable_signature)]
- [2023] **Tree-Rings Watermarks: Invisible fingerprints for diffusion images** *Yuxin Wen et al.* [[paper](https://doi.org/10.52202/075280-2529)] [[code](https://github.com/YuxinWenRick/tree-ring-watermark)]
- [2023] **WavMark: Watermarking for audio generation** *Guangyu Chen et al.* [[paper](https://arxiv.org/abs/2308.12770)] [[code](https://github.com/wavmark/wavmark)]

**2021**

- [2021] **Artificial fingerprinting for generative models: Rooting deepfake attribution in training data** *Ning Yu et al.* [[paper](https://doi.org/10.1109/iccv48922.2021.01418)] [[code](https://github.com/ningyu1991/ArtificialGANFingerprints)]

</details>

<details>
<summary><strong>Platform Governance and Remediation</strong> &nbsp;<sub>18 entries</sub></summary>

> Disclosure and takedown rules, platform labels, and human review, including calibration and abstention for routing items to reviewers.

**2026**

- [2026] **Drowning in AI Slop: How Social Media Platforms (Do Not) Label AI and Deepfake Content under EU Law** *Bram Rijsbosch et al.* [[paper](https://arxiv.org/abs/2609.38571)]
- [2026] **Protecting Victims Act: Legislation to Protect Victims and Keep Kids Safe from Predators** *Department of Justice Canada* [[spec](https://www.justice.gc.ca/eng/csj-sjc/pl/c16/index.html)]

**2025**

- [2025] **Adoption of Watermarking for Generative AI Systems in Practice and Implications under the New EU AI Act** *Bram Rijsbosch et al.* [[paper](https://arxiv.org/abs/2503.18156)]
- [2025] **Community notes reduce engagement with and diffusion of false information online** *Isaac Slaughter et al.* [[paper](https://doi.org/10.1073/pnas.2503413122)]
- [2025] **Data (Use and Access) Act 2025** *Parliament of the United Kingdom* [[spec](https://www.legislation.gov.uk/ukpga/2025/18/section/138)]
- [2025] **Deepfakes on Demand: The Rise of Accessible Non-Consensual Deepfake Image Generators** *Will Hawkins et al.* [[paper](https://doi.org/10.1145/3715275.3732107)]
- [2025] **Labeling AI-generated media online** *Chloe Wittenberg et al.* [[paper](https://doi.org/10.1093/pnasnexus/pgaf170)]
- [2025] **Tools to Address Known Exploitation by Immobilizing Technological Deepfakes on Websites and Networks Act (TAKE IT DOWN Act)** *United States Congress* [[spec](https://www.congress.gov/bill/119th-congress/senate-bill/146)]

**2024**

- [2024] **90 Days Until National Assembly Elections: Election Campaigns Using Deepfake Restricted** *National Election Commission of the Republic of Korea* [[spec](https://www.nec.go.kr/site/eng/ex/bbs/View.do?bcIdx=226657&cbIdx=1270)]
- [2024] **Criminal Code Amendment (Deepfake Sexual Material) Act 2024** *Parliament of Australia* [[spec](https://www.aph.gov.au/Parliamentary_Business/Bills_Legislation/Bills_Search_Results/Result?bId=r7205)]
- [2024] **Human performance in detecting deepfakes: A systematic review and meta-analysis of 56 papers** *Alexander Diel et al.* [[paper](https://doi.org/10.1016/j.chbr.2024.100538)]
- [2024] **Regulation (EU) 2024/1689 Laying Down Harmonised Rules on Artificial Intelligence (Artificial Intelligence Act)** *European Parliament and Council of the European Union* [[spec](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)]

**2023**

- [2023] **Warning: Humans cannot reliably detect speech deepfakes** *Kimberly T. Mai et al.* [[paper](https://doi.org/10.1371/journal.pone.0285333)]

**2022**

- [2022] **Deepfake detection by human crowds, machines, and machine-informed crowds** *Matthew Groh et al.* [[paper](https://doi.org/10.1073/pnas.2110013119)]
- [2022] **Provisions on the Administration of Deep Synthesis Internet Information Services** *Cyberspace Administration of China et al.* [[paper](http://www.cac.gov.cn/2022-12/11/c_1672221949318230.htm)]
- [2022] **Regulation (EU) 2022/2065 on a Single Market for Digital Services (Digital Services Act)** *European Parliament and Council of the European Union* [[spec](https://eur-lex.europa.eu/eli/reg/2022/2065/oj)]

**2017**

- [2017] **On calibration of modern neural networks** *Chuan Guo et al.* [[paper](https://arxiv.org/abs/1706.04599)]
- [2017] **Selective classification for deep neural networks** *Yonatan Geifman et al.* [[paper](https://arxiv.org/abs/1705.08500)]

</details>

---

### 5. Datasets & Benchmarks

Section 6 and Table 6. Tags show which factors a benchmark *controls* (labels and varies by design) and which vary *uncontrolled* (without labels). Factors that are not listed do not vary.

<details>
<summary><strong>Video and visual benchmarks</strong> &nbsp;<sub>14 entries</sub></summary>

**2026**

- [2026] **Beyond Static Artifacts: A Forensic Benchmark for Video Deepfake Reasoning in Vision Language Models** *Zheyuan Gu et al.* [[paper](https://doi.org/10.1109/cvprf71909.2026.00824)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1` · uncontrolled `A2` · 33,000 question–answer pairs · V · Forensic reasoning and spatiotemporal grounding</sub>
- [2026] **CoCoVideo: The High-Quality Commercial-Model-Based Contrastive Benchmark for AI-Generated Video Detection** *Huidong Feng et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.01060)] [[data](https://github.com/DonoToT/CoCoVideo)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>uncontrolled `A2` · 13,000 real / 13,000 generated · V · Contrastive detection of generated video</sub>
- [2026] **DecepTIV: A Large-Scale Benchmark for Robust Detection of T2V and I2V Synthetic Videos** *Sotirios Stamnas et al.* [[paper](https://doi.org/10.1109/tifs.2026.3765849)] [[data](https://github.com/sotossta/DecepTIV)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2–A4` · 3,000 real / 40,620 generated · V · Synthetic video detection and robustness</sub>
- [2026] **DeepfakeImpact: A Two-Stage Benchmark with Real-World Impact in Deepfake Detection** *Chaoyu Gong et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.03307)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1–A3` · uncontrolled `A4` · 12 datasets / 17,653 SMI-critical samples · V · Detection and social impact evaluation</sub>
- [2026] **DeMamba: AI-generated video detection on million-scale GenVideo benchmark** *Haoxing Chen et al.* [[paper](https://doi.org/10.1007/s11432-024-4894-0)] [[code](https://github.com/chenhaoxing/DeMamba)] [[data](https://modelscope.cn/collections/Gen-Video-7de46cd6846f4e)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2, A3` · 1.21M real / 1.08M fake · V · Binary detection</sub>
- [2026] **Stop My Dancing! Understanding, Detecting and Attributing Motion-Aware Deepfake Videos** *Fazhong Liu et al.* [[paper](https://doi.org/10.1145/3830454.3832634)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2, A3` · uncontrolled `A4` · 1,363 real / 30,122 generated clips · V · Motion-aware detection and attribution</sub>
- [2026] **TalkingHeadBench: A multi-modal benchmark & analysis of talking-head DeepFake detection** *Xinqi Xiong et al.* [[paper](https://doi.org/10.1109/wacv61042.2026.00403)] [[data](https://huggingface.co/datasets/luchaoqi/TalkingHeadBench)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2, A3` · 2,312 real / 2,994 fake · AV · Binary detection</sub>
- [2026] **Your One-Stop Solution for AI-Generated Video Detection** *Long Ma et al.* [[paper](https://arxiv.org/abs/2601.11035)] [[data](https://huggingface.co/datasets/AIGVDBench/AIGVDBench)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2, A3` · 20K real / 422K fake · V · Detection; cross-generator generalisation</sub>

**2024**

- [2024] **DF40: Toward next-generation deepfake detection** *Zhiyuan Yan et al.* [[paper](https://arxiv.org/abs/2406.13495)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1–A3` · >1M fake images / >0.1M fake videos · I/V · Detection; manipulation classification</sub>

**2021**

- [2021] **ForgeryNet: A versatile benchmark for comprehensive forgery analysis** *Yinan He et al.* [[paper](https://doi.org/10.1109/cvpr46437.2021.00434)] [[data](https://yinanhe.github.io/projects/forgerynet.html)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1–A3` · uncontrolled `A4` · 2.9M images / 221K videos · I/V · Detection; classification; spatial/temporal localisation</sub>

**2020**

- [2020] **Celeb-DF: A large-scale challenging dataset for DeepFake forensics** *Yuezun Li et al.* [[paper](https://doi.org/10.1109/cvpr42600.2020.00327)] [[data](https://github.com/yuezunli/celeb-deepfakeforensics)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>no factor varies · 590 real / 5,639 fake · V · Binary detection</sub>
- [2020] **The DeepFake detection challenge (DFDC) dataset** *Brian Dolhansky et al.* [[paper](https://arxiv.org/abs/2006.07397)] [[data](https://ai.meta.com/datasets/dfdc/)] [[Kaggle](https://www.kaggle.com/c/deepfake-detection-challenge/data)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A3` · uncontrolled `A2, A4, A5a` · 23,654 real / 104,500 fake · AV · Binary detection</sub>
- [2020] **WildDeepfake: A challenging real-world dataset for deepfake detection** *Bojia Zi et al.* [[paper](https://arxiv.org/abs/2101.01456)] [[data](https://huggingface.co/datasets/xingjunm/WildDeepfake)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>uncontrolled `A2–A4` · 3,805 real / 3,509 fake · V · Binary detection</sub>

**2019**

- [2019] **FaceForensics++: Learning to detect manipulated facial images** *Andreas Rossler et al.* [[paper](https://doi.org/10.1109/iccv.2019.00009)] [[data](https://github.com/ondyari/FaceForensics)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1, A4` · uncontrolled `A2` · 1,000 real / 4,000 fake · V · Detection; classification; spatial localisation</sub>

</details>

<details>
<summary><strong>Audio benchmarks</strong> &nbsp;<sub>6 entries</sub></summary>

**2026**

- [2026] **AT-ADD: All-Type Audio Deepfake Detection Challenge Summary** *Yuankun Xie et al.* [[paper](https://doi.org/10.1145/3767308.3836628)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2–A4` · 146,346 / 229,373 evaluation clips by track · A · Speech and general audio deepfake detection</sub>

**2025**

- [2025] **The Codecfake dataset and countermeasures for the universally detection of deepfake audio** *Yuankun Xie et al.* [[paper](https://doi.org/10.1109/taslpro.2025.3525966)] [[data](https://github.com/xieyuankun/Codecfake)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2, A3` · 132,277 real / 925,939 fake · A · Binary detection</sub>

**2024**

- [2024] **ASVspoof 5: Crowdsourced speech data, deepfakes, and adversarial attacks at scale** *Xin Wang et al.* [[paper](https://arxiv.org/abs/2408.08739)] [[data](https://zenodo.org/records/14498691)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2–A4` · coded as a series · A · Spoof detection; speaker verification</sub>

**2023**

- [2023] **ASVspoof 2021: Towards spoofed and deepfake speech detection in the wild** *Xuechen Liu et al.* [[paper](https://arxiv.org/abs/2210.02437)] [[data](https://www.asvspoof.org/index2021.html)] [[Zenodo](https://zenodo.org/records/4835108)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2–A4` · coded as a series · A · Spoof detection; speaker verification</sub>

**2021**

- [2021] **WaveFake: A data set to facilitate audio deepfake detection** *Joel Frank et al.* [[paper](https://arxiv.org/abs/2111.02813)] [[data](https://zenodo.org/record/5642694)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2` · uncontrolled `A3` · 117,985 clips; ~196 h · A · Binary detection</sub>

**2020**

- [2020] **ASVspoof 2019: A large-scale public database of synthesized, converted and replayed speech** *Xin Wang et al.* [[paper](https://doi.org/10.1016/j.csl.2020.101114)] [[data](https://datashare.ed.ac.uk/handle/10283/3336)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2–A4` · coded as a series · A · Spoof detection; speaker verification</sub>

</details>

<details>
<summary><strong>Audio–visual and multimodal benchmarks</strong> &nbsp;<sub>13 entries</sub></summary>

**2026**

- [2026] **AVFakeBench: A Comprehensive Audio-Video Forgery Detection Benchmark for AV-LMMs** *Shuhan Xia et al.* [[paper](https://openaccess.thecvf.com/content/CVPR2026/html/Xia_AVFakeBench_A_Comprehensive_Audio-Video_Forgery_Detection_Benchmark_for_AV-LMMs_CVPR_2026_paper.html)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1, A5a` · uncontrolled `A2, A3` · 1,000 real / 2,000 fake; 12K QA pairs · AV · Detection; forgery classification; explanation</sub>
- [2026] **Beyond face swapping: A diffusion-based digital human benchmark for multimodal deepfake detection** *Jiaxin Liu et al.* [[paper](https://doi.org/10.1109/icassp55912.2026.11462517)] [[data](https://huggingface.co/datasets/cambrain/DigiFakeAV)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A3` · uncontrolled `A2, A4, A5a` · 10K real / 50K fake · AV · Binary detection</sub>
- [2026] **Mega-MMDF and DeepfakeBench-MM: Benchmarking Multimodal Deepfake Detection Across Diverse Forgery Pipelines** *Kangran Zhao et al.* [[paper](https://arxiv.org/abs/2510.22622)] [[data](https://huggingface.co/datasets/SCLBD/Mega-MMDF)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1, A2, A5a, A5b` · uncontrolled `A3` · 22 forgery pipelines · AV · Detection; production pipeline labels</sub>
- [2026] **MOZAIC: An Audio-Video Deepfake Benchmark for Telling What Is Fake** *Shaina Raza et al.* [[paper](https://arxiv.org/abs/2611.31301)] [[data](https://huggingface.co/datasets/vector-institute/Mozaic)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1–A3, A5a` · 137,745 clips · AV · Separate audio and video labels; manipulation type; identity verification; explanation</sub>
- [2026] **The DeepSpeak dataset** *Sarah Barrington et al.* [[paper](https://arxiv.org/abs/2408.05366)] [[data v2](https://huggingface.co/datasets/faridlab/deepspeak_v2)] [[data v1](https://huggingface.co/datasets/faridlab/deepspeak_v1)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1, A3` · uncontrolled `A2, A5a` · 16,043 real / 14,005 fake; >100 h · AV · Binary detection</sub>
- [2026] **VMD-FACT: A New Video Dataset and MLLM-based method for Detecting Realistic AI-Generated Video Misinformation** *Yongkang Zhang et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.01987)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>uncontrolled `A1–A3, A5a` · 9,049 claim–video pairs · AV + text · Video misinformation detection and attribution</sub>
- [2026] **Why Does Deepfake Detection Fail in the Real World? A Comprehensive Study and Dataset** *Yuzhou Yang et al.* [[paper](https://arxiv.org/abs/2611.35896)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1` · uncontrolled `A2–A4` · >50,000 source clips · I/V · Detection under real-world distribution shifts</sub>

**2025**

- [2025] **AV-Deepfake1M++: A large-scale audio-visual deepfake benchmark with real-world perturbations** *Zhixi Cai et al.* [[paper](https://doi.org/10.1145/3746027.3761979)] [[data](https://huggingface.co/datasets/ControlNet/AV-Deepfake1M-PlusPlus)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1–A3, A5a` · uncontrolled `A4` · 1.15M / 2.05M videos · AV · Detection; temporal localisation</sub>
- [2025] **MAVOS-DD: Multilingual audio-video open-set deepfake detection benchmark** *Florinel-Alin Croitoru et al.* [[paper](https://arxiv.org/abs/2505.11109)] [[data](https://huggingface.co/datasets/unibuc-cs/MAVOS-DD)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1–A3` · uncontrolled `A4` · 25,195 real / 35,169 fake; 252.5 h · AV · Detection; open-set generalisation</sub>

**2024**

- [2024] **AV-Deepfake1M: A large-scale LLM-driven audio-visual deepfake dataset** *Zhixi Cai et al.* [[paper](https://doi.org/10.1145/3664647.3680795)] [[data](https://huggingface.co/datasets/ControlNet/AV-Deepfake1M)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1–A3, A5a` · uncontrolled `A4` · 1.15M / 2.05M videos · AV · Detection; temporal localisation</sub>
- [2024] **Lips are lying: Spotting the temporal inconsistency between audio and visual in lip-syncing DeepFakes** *Weifeng Liu et al.* [[paper](https://arxiv.org/abs/2401.15668)] [[data](https://github.com/AaronComo/LipFD)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>uncontrolled `A2–A4` · Up to 340K AV samples · AV · Lip-sync detection</sub>

**2022**

- [2022] **Do you really mean that? Content driven audio-visual deepfake dataset and multimodal method for temporal forgery localization** *Zhixi Cai et al.* [[paper](https://doi.org/10.1109/dicta56598.2022.10034605)] [[data](https://huggingface.co/datasets/ControlNet/LAV-DF)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1, A3, A5a` · 36,431 real / 99,873 fake · AV · Detection; temporal localisation</sub>

**2021**

- [2021] **FakeAVCeleb: A novel audio-video multimodal deepfake dataset** *Hasam Khalid et al.* [[paper](https://arxiv.org/abs/2108.05080)] [[data](https://github.com/DASH-Lab/FakeAVCeleb)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A5a` · uncontrolled `A2, A3` · 500 real / 19,500 fake · AV · Binary detection</sub>

</details>

<details>
<summary><strong>Fully synthetic and real-world multimodal benchmarks</strong> &nbsp;<sub>5 entries</sub></summary>

**2026**

- [2026] **DDL: A Large-Scale Dataset for Deepfake Detection and Localization in Diversified Real-World Scenarios** *Changtao Miao et al.* [[paper](https://doi.org/10.1145/3767308.3838639)] [[data](https://github.com/inclusionConf/DDL)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1, A3, A5a` · uncontrolled `A2, A4, A5b` · 1.41M forged examples · I/AV · Detection and localization</sub>
- [2026] **Omni-Fake: benchmarking unified multimodal social media deepfake detection** *Tianxiao Li et al.* [[paper](https://arxiv.org/abs/2605.01638)] [[data](https://huggingface.co/datasets/Zlatan-Ye/OmniFake-SET)] [[OOD set](https://huggingface.co/datasets/Zlatan-Ye/OmniFake-OOD)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1, A3` · uncontrolled `A2` · >1M ID / >200K OOD · I/A/V/AV · Detection; localisation; explanation</sub>
- [2026] **TriDF: Evaluating Perception, Detection, and Hallucination for Interpretable DeepFake Detection** *Jian-Yu Jiang-Lin et al.* [[paper](https://doi.org/10.1109/cvpr54509.2026.01594)] [[project](https://j1anglin.github.io/TriDF/)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A1` · uncontrolled `A2, A3` · About 5,000 real–fake pairs · I/A/V · Perception, detection and hallucination evaluation</sub>

**2025**

- [2025] **Deepfake-Eval-2024: A multi-modal in-the-wild benchmark of deepfakes circulated in 2024** *Nuria Alina Chandra et al.* [[paper](https://arxiv.org/abs/2503.02857)] [[data](https://huggingface.co/datasets/nuriachandra/Deepfake-Eval-2024)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>uncontrolled `A1–A5b` · 2,036 V / 1,820 A / 1,975 I · I/A/V · Binary detection</sub>
- [2025] **MVAD: A Benchmark Dataset for Multimodal AI-Generated Video-Audio Detection** *Yunfeng Diao et al.* [[paper](https://arxiv.org/abs/2512.00336)] [[data](https://huggingface.co/datasets/mengxuebobo/MVAD)]<br/>&nbsp;&nbsp;&nbsp;&nbsp;<sub>controls `A2, A3, A5a` · uncontrolled `A5b` · 120K · AV · Binary detection</sub>

</details>

---

### 6. Related Surveys

The prior reviews compared in Table 1.

<details>
<summary><strong>Prior deepfake surveys</strong> &nbsp;<sub>16 entries</sub></summary>

**2027**

- [2027] **A comprehensive survey on deepfake generation, attack vectors, and detection across visual, audio, audiovisual, and textual modalities** *Swaraj Priyadarsini et al.* [[paper](https://doi.org/10.1016/j.neucom.2026.135918)]
- [2027] **Deepfake detection in the era of generative AI: a comprehensive survey of visual deepfake detection, generalization, and emerging trends** *Shivani Tufchi et al.* [[paper](https://doi.org/10.1007/s13735-026-00432-9)]

**2026**

- [2026] **A comprehensive review of deepfake detection techniques: From traditional machine learning to advanced deep learning architectures** *Ahmad Raza et al.* [[paper](https://doi.org/10.3390/ai7020068)]
- [2026] **DeepFake detection in the AIGC era: A survey, benchmarks, and future perspectives** *Shichuang Xie et al.* [[paper](https://doi.org/10.1016/j.inffus.2025.103740)]
- [2026] **Deepfake generation and detection: A benchmark and survey** *Gan Pei et al.* [[paper](https://doi.org/10.1145/3801962)]
- [2026] **Deepfake media generation and detection in the generative AI era: A survey and outlook** *Florinel Alin Croitoru et al.* [[paper](https://doi.org/10.1145/3833867)]
- [2026] **Deepfakes and Synthetic Media: Generation, Detection, and Governance** *Alexandros Gazis et al.* [[paper](https://arxiv.org/abs/2609.25017)]
- [2026] **Detecting AI-Generated Video: A Vision-Language Dual-View Survey** *Dylan Xinming Hou et al.* [[paper](https://doi.org/10.18653/v1/2026.findings-acl.1613)]
- [2026] **Understanding Audiovisual Deepfake Detection: Techniques, Challenges, Human Factors, and Perceptual Insights** *Ammarah Hashmi et al.* [[paper](https://doi.org/10.1109/mci.2026.3656145)]

**2025**

- [2025] **A survey on proactive deepfake defense: Disruption and watermarking** *Hong-Hanh Nguyen-Le et al.* [[paper](https://doi.org/10.1145/3771296)]
- [2025] **Survey on AI-generated media detection: From non-MLLM to MLLM** *Yueying Zou et al.* [[paper](https://arxiv.org/abs/2502.05240)]

**2024**

- [2024] **Deepfake detection: A comprehensive survey from the reliability perspective** *Tianyi Wang et al.* [[paper](https://doi.org/10.1145/3699710)]
- [2024] **Passive deepfake detection across multi-modalities: A comprehensive survey** *Hong-Hanh Nguyen-Le et al.* [[paper](https://arxiv.org/abs/2411.17911)]

**2022**

- [2022] **DeepFake detection for human face images and videos: A survey** *Asad Malik et al.* [[paper](https://doi.org/10.1109/access.2022.3151186)]

**2021**

- [2021] **The creation and detection of deepfakes: A survey** *Yisroel Mirsky et al.* [[paper](https://arxiv.org/abs/2004.11138)]

**2020**

- [2020] **Deepfakes and beyond: A survey of face manipulation and fake detection** *Ruben Tolosana et al.* [[paper](https://doi.org/10.1016/j.inffus.2020.06.014)]

</details>

## Contributing

To add a paper or dataset, or to correct an entry or an A1–A5 code, open a pull request or an [issue](https://github.com/VectorInstitute/deepfakes-survey-2026/issues). The entry format is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Citation

If you find this survey useful in your research, please cite:

```bibtex
@article{raza2027deepfakes,
  title     = {Deepfakes in the Foundation-Model Era: A Survey of
               Forensics, Generation and Distribution Across
               Social Media Lifecycle},
  author    = {Raza, Shaina and Ho, Jessee and Radwan, Ahmed Y.
               and Hafez, Mohamed and Arora, Siddharth},
  journal   = {SSRN Electronic Journal},
  year      = {2027},
  doi       = {10.2139/ssrn.7761419},
  url       = {https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7761419}
}
```

Questions about the survey: shaina.raza@vectorinstitute.ai

## License

MIT License. See [LICENSE](LICENSE) for details.

## Acknowledgements

Resources used in preparing this research were provided, in part, by the Province of Ontario and the Government of Canada through CIFAR, as well as companies sponsoring the [Vector Institute](http://www.vectorinstitute.ai/#partners). This research was funded by the European Union’s Horizon Europe research and innovation programme under the AIXPERT project (Grant Agreement No. 101214389), which aims to develop an agentic, multi-layered, GenAI-powered framework for creating explainable, accountable, and transparent AI systems.
