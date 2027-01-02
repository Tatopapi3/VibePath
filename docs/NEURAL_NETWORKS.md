# Neural networks section (AI Roadmap)

Routes: `/roadmap/neural-networks` (the six-panel overview) and `/roadmap/neural-networks/<id>` for `feedforward`, `convolutional`, `recurrent`, `autoencoder`, `gan`, `transformer`. Linked from the AI Roadmap nav, the poster, a teaser card on `/roadmap`, and journey steps 10 to 15.

## How it is built
| Piece | Where |
|---|---|
| Math, no ML library, seeded random numbers | `lib/nn/{rng,mlp,datasets,conv,rnn,autoencoder,gan,attention}.ts` |
| Words, glossary, key code, quiz, honest notes, sources | `lib/nn/content.ts` |
| The six labs (each lazy-loaded with `next/dynamic`, `ssr: false`) | `components/nn/labs/*` |
| Overview panels + animated SVG art (CSS keyframes, stilled by `prefers-reduced-motion`) | `components/nn/{NnOverview,NnArt}.tsx`, `app/globals.css` (`vp-nn-*`) |
| Page chrome: glossary tooltips, code block, quiz | `components/nn/{LabPage,ui}.tsx` |
| Progress (labs passed): `vp-nn-v1` | `lib/nn/progress.ts` |
| Tutor: `neural` section, `nn-overview` and `nn-lab` guides, per-lab context | `lib/tutor/{sections,pageGuides}.ts` |

Adding a lab: add a topic to `NN_TOPICS` (3 quiz questions, a numpy snippet that asserts its own claim, 2+ honest notes), a component in `components/nn/labs/`, and an entry in `LabPage`'s `labs` map. The tests check the topic shape and run the snippet.

## What the labs really do
- **Feedforward**: an MLP (tanh / ReLU / sigmoid, 1 to 3 hidden layers of 1 to 8 neurons) trained with Adam on random batches of 16; live decision map, network diagram (edge colour = weight sign), loss curve. Backprop is checked against numerical gradients in the tests.
- **Convolutional**: true convolution (cross-correlation) with stride 1 or 2, padding 0 or 1, ReLU, 2 x 2 max pooling; editable kernel and picture; the multiply-and-add for the highlighted position is written out.
- **Recurrent**: vanilla character RNN, backprop through time, Adagrad with gradient clipping. It must use its hidden state to tell "hel|l" from "hell|o"; the test asserts that.
- **Autoencoder**: 64 -> 24 -> code (1, 2, 4 or 8) -> 24 -> 64 on 72 pictures (8 shapes x 9 positions). Error vs. code size is tested (a code of 8 beats a code of 1 by more than 40%), and a "lazy baseline" (always the average picture) is shown.
- **GAN**: 1D generator and discriminator (small MLPs), alternating updates with the non-saturating generator loss. The input gradient through the discriminator is tested numerically. Training is genuinely unstable (that is part of the lesson).
- **Transformer**: exact scaled dot-product attention with optional causal mask and temperature. The two heads' embeddings and Q/K matrices are **hand-built** (head 1 links pronouns, verbs and adjectives to nouns; head 2 uses a rotation positional signal to look one word back). Rows sum to 1 and head behaviour is tested.

## Honest notes (also shown on every lab page)
Teaching-size models on toy data; the 2D plane, 8 x 8 pictures and 1D samples are there so you can *see* the idea. The transformer's matrices are designed, not learned. Real image GANs, CNNs and LLMs are far larger and differ in many details (the page says which).

## Research that shaped the design
Searched while designing (search-result summaries; pages not all read in full):
- TensorFlow Playground (Smilkov and Carter): direct manipulation, live decision boundary, small controls. https://playground.tensorflow.org
- CNN Explainer (Wang et al., Georgia Tech): hover a 3 x 3 kernel, animated sliding window, formula view. https://poloclub.github.io/cnn-explainer/
- GAN Lab (Kahng et al.): generator and discriminator as two actors, layered distributions. https://poloclub.github.io/ganlab/
- Jay Alammar, The Illustrated Transformer: query / key / value framing. https://jalammar.github.io/illustrated-transformer/
- Karpathy, The Unreasonable Effectiveness of Recurrent Neural Networks (and min-char-rnn): hidden state as a vector, BPTT. https://karpathy.github.io/2015/05/21/rnn-effectiveness/
- 3Blue1Brown, Neural networks: neurons, layers, what "learning" means. https://3blue1brown.com/lessons/neural-networks
- Stanford CS231n, convolutional networks notes (output-size formula, pooling). https://cs231n.github.io/convolutional-networks/
- Asimov Institute, The Neural Network Zoo: the family-tree framing behind the six-panel overview. https://www.asimovinstitute.org/neural-network-zoo/
- IBM and Lilian Weng on autoencoders: the bottleneck trade-off. https://www.ibm.com/think/topics/autoencoder , https://lilianweng.github.io/posts/2018-08-12-vae/

Not used: Distill articles (not reached by search), PyTorch tutorials (the snippets are plain numpy on purpose so they run anywhere).

## Tests
`tests/nn.test.ts` (math: gradients, learning, shapes, attention rows, journey data), `tests/nn_snippets.test.ts` (every shown numpy snippet is executed with `python3`; skipped where numpy is not installed), `tests/guides.test.ts` (guide selectors exist), `tests/tutor_sections.test.ts`. Browser: `scripts/e2e/roadmap-visuals-e2e.mjs` (99 checks; results in `roadmap-visuals-results.txt`, screenshots in `docs/screenshots/`).
