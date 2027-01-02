// The words around each neural-network lab: the idea in plain English, what to try, the key code (numpy, verified by
// tests/nn_snippets.test.ts), honest notes about what is simplified, and a three-question check.

export type NnId = "feedforward" | "convolutional" | "recurrent" | "autoencoder" | "gan" | "transformer";

export interface QuizQ { q: string; options: string[]; answer: number; why: string }

export interface NnTopic {
  id: NnId;
  title: string;
  short: string;
  /** The "used for" line on the overview panel. */
  usedFor: string;
  accent: string;
  tagline: string;
  idea: string[];
  tryIt: string[];
  glossary: Record<string, string>;
  code: { title: string; python: string };
  honest: string[];
  quiz: QuizQ[];
  sources: { label: string; url: string }[];
}

export const NN_TOPICS: NnTopic[] = [
  {
    id: "feedforward", title: "Feedforward network", short: "Feedforward", usedFor: "tables", accent: "#8b5cf6",
    tagline: "Numbers go in one side, an answer comes out the other, and nothing loops back.",
    idea: [
      "Every neuron takes a weighted sum of the layer before it, adds a bias, and passes the result through an activation function. The signal moves in one direction only: input layer, hidden layers, output layer.",
      "Training means nudging every weight a tiny step in the direction that makes the error smaller. Backpropagation is just the chain rule used to work out which way each weight should move.",
      "Below, the network is learning to colour a 2D plane. Each dot is a data point; the background shows what the network currently believes at every position. Watch the boundary bend as it learns.",
    ],
    tryIt: [
      "Pick Circle with one hidden layer of 1 neuron. It cannot work. Now add neurons until it does.",
      "Pick XOR. A straight line cannot solve it, so what is the smallest network that can?",
      "Raise the learning rate until the loss curve starts to bounce around instead of falling.",
      "Pick Spiral and give it 3 layers of 8 neurons. Hard problems need more depth.",
    ],
    glossary: {
      neuron: "A tiny function: a weighted sum of its inputs plus a bias, passed through an activation.",
      activation: "A bend added after the sum (tanh, ReLU, sigmoid). Without it, stacked layers collapse into one straight line.",
      loss: "One number saying how wrong the network is right now. Training pushes it down.",
      "learning rate": "How big a step each weight takes. Too small is slow; too big overshoots and bounces.",
      backpropagation: "The chain rule applied layer by layer to find how much each weight contributed to the error.",
    },
    code: {
      title: "A two-layer network that learns XOR, in plain numpy",
      python: `import numpy as np

rng = np.random.default_rng(1)                    # try seed 0: it gets stuck, which is how real training goes sometimes
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([[0], [1], [1], [0]], dtype=float)

W1, b1 = rng.normal(0, 1, (2, 4)), np.zeros(4)   # input -> hidden
W2, b2 = rng.normal(0, 1, (4, 1)), np.zeros(1)   # hidden -> output
sigmoid = lambda z: 1 / (1 + np.exp(-z))

for step in range(5000):
    h = np.tanh(X @ W1 + b1)            # forward: hidden layer
    p = sigmoid(h @ W2 + b2)            # forward: prediction
    d2 = p - y                          # sigmoid + cross-entropy: the gradient is just (p - y)
    d1 = (d2 @ W2.T) * (1 - h ** 2)     # push it back through tanh
    W2 -= 0.5 * h.T @ d2 / 4; b2 -= 0.5 * d2.mean(0)
    W1 -= 0.5 * X.T @ d1 / 4; b1 -= 0.5 * d1.mean(0)

print(np.round(p.ravel(), 2))
assert ((p > 0.5) == (y > 0.5)).all()`,
    },
    honest: [
      "Real problems are rarely two numbers wide. The 2D plane is a teaching trick: it lets you see the boundary, which you cannot do in 1,000 dimensions.",
      "The lab trains with the Adam optimiser on small random batches, which is what most real code uses. The plain-numpy snippet uses simpler full-batch gradient descent.",
      "The data is made up, and it is the same 160 points every time, so the network can memorise them. Real projects hold some data back to check for that.",
    ],
    quiz: [
      { q: "Why does a network need an activation function like tanh or ReLU?", options: ["It makes training faster", "Without it, stacked layers behave like a single straight-line model", "It stores the weights", "It picks the learning rate"], answer: 1, why: "A weighted sum of weighted sums is still just a weighted sum. The bend from the activation is what lets depth add power." },
      { q: "A loss curve that jumps up and down wildly usually means...", options: ["The data is perfect", "The network is too small", "The learning rate is too high", "There are too few layers"], answer: 2, why: "Big steps overshoot the bottom of the valley. Lower the learning rate and the curve smooths out." },
      { q: "What does backpropagation compute?", options: ["The next input", "How much each weight contributed to the error", "The best activation", "The number of layers"], answer: 1, why: "It applies the chain rule backwards from the loss, giving every weight its own gradient to follow." },
    ],
    sources: [
      { label: "TensorFlow Playground (Smilkov & Carter)", url: "https://playground.tensorflow.org" },
      { label: "3Blue1Brown: But what is a neural network?", url: "https://3blue1brown.com/lessons/neural-networks" },
    ],
  },
  {
    id: "convolutional", title: "Convolutional network", short: "Convolutional", usedFor: "images", accent: "#0ea5e9",
    tagline: "Slide a small window over a picture and ask the same question everywhere: is there an edge here?",
    idea: [
      "A convolution slides a small grid of numbers (a kernel) across the image. At each position it multiplies the kernel with the pixels underneath and adds them up. The result is one number per position: a feature map.",
      "The same kernel is reused everywhere, so the network needs very few weights and can spot a pattern wherever it appears. Early layers learn edges, later layers combine them into corners, textures and objects.",
      "ReLU keeps only the positive responses, and pooling keeps the strongest response in each patch so a small shift of the picture does not change the answer much.",
    ],
    tryIt: [
      "Choose the Plus picture and the vertical-edges kernel. Where does the feature map light up?",
      "Press play and watch the window slide. Click a pixel in the picture to change it and see the numbers update.",
      "Edit the kernel numbers yourself: try making every number 1 (what is it doing?).",
      "Turn on stride 2 and see why the output gets smaller. Turn on padding and watch the size come back.",
    ],
    glossary: {
      kernel: "A small grid of weights (here 3 x 3) that slides over the image. Learning a CNN means learning these numbers.",
      "feature map": "The grid of outputs you get from one kernel: how strongly the pattern appears at each position.",
      stride: "How many pixels the window moves each time. Stride 2 skips every other position.",
      padding: "Extra empty pixels around the border so the window can be centred on the edge pixels too.",
      pooling: "Shrinking a feature map by keeping only the largest value in each small patch.",
    },
    code: {
      title: "Convolution from scratch",
      python: `import numpy as np

def conv2d(img, k):
    kh, kw = k.shape
    out = np.zeros((img.shape[0] - kh + 1, img.shape[1] - kw + 1))
    for y in range(out.shape[0]):
        for x in range(out.shape[1]):
            out[y, x] = (img[y:y + kh, x:x + kw] * k).sum()   # multiply, then add up
    return out

img = np.zeros((6, 6)); img[:, 3:] = 1            # dark on the left, light on the right
vertical = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
out = conv2d(img, vertical)
print(out)
assert out.max() == 4 and out.shape == (4, 4)`,
    },
    honest: [
      "Deep learning libraries do cross-correlation (no kernel flip) and call it convolution. The lab does the same, as they do.",
      "You are choosing the kernels by hand here. A real CNN learns hundreds of them from data, and the learned ones are rarely as neat as these.",
      "Real networks stack many conv layers with several channels each. The lab shows one layer, one kernel, one channel so you can see every number.",
    ],
    quiz: [
      { q: "Why does a CNN reuse the same kernel at every position?", options: ["To save memory only", "A pattern like an edge looks the same wherever it appears, so one detector can find it anywhere", "Because the image is small", "To make training random"], answer: 1, why: "Weight sharing is the key idea: far fewer weights, and the network finds a pattern wherever it shows up." },
      { q: "An 8 x 8 image, a 3 x 3 kernel, stride 1, no padding. How big is the output?", options: ["8 x 8", "7 x 7", "6 x 6", "3 x 3"], answer: 2, why: "floor((8 + 0 - 3) / 1) + 1 = 6. The window cannot be centred on the border pixels without padding." },
      { q: "What does max pooling do?", options: ["Adds noise", "Keeps the strongest response in each small patch", "Doubles the image size", "Learns a new kernel"], answer: 1, why: "It shrinks the map and makes the result less sensitive to tiny shifts of the pattern." },
    ],
    sources: [
      { label: "CNN Explainer (Wang et al., Georgia Tech)", url: "https://poloclub.github.io/cnn-explainer/" },
      { label: "Stanford CS231n: Convolutional Networks", url: "https://cs231n.github.io/convolutional-networks/" },
    ],
  },
  {
    id: "recurrent", title: "Recurrent network", short: "Recurrent", usedFor: "sequences", accent: "#f59e0b",
    tagline: "Read one step at a time and carry a memory forward.",
    idea: [
      "A recurrent network reads a sequence one item at a time. At every step it mixes the new input with a hidden state, a vector of numbers that carries what it has seen so far, and writes a new hidden state.",
      "The same weights are used at every step. That is why it can handle sequences of any length, and also why remembering something from long ago is hard.",
      "Here, a tiny network reads a short text one character at a time and tries to guess the next character. After \"hel\" the next letter is \"l\", but after \"hell\" it is \"o\". The letters themselves are not enough, so only the hidden state can tell them apart.",
    ],
    tryIt: [
      "Press Train and watch the loss fall. Before training the guesses are random.",
      "Step through \"hello hello\" and watch the memory bars change. Which bars flip when it reaches the second l?",
      "Switch to \"abc abd\": after \"ab\" it must remember whether it is in the first or second half.",
      "Stop training early and compare how confident the guesses are.",
    ],
    glossary: {
      "hidden state": "The network's memory: a vector of numbers, rewritten at every step from the old state and the new input.",
      "one-hot": "A way to feed a letter in: a list of zeros with a single 1 marking which letter it is.",
      softmax: "Turns the network's raw scores into probabilities that add up to 1.",
      BPTT: "Backpropagation through time: the chain rule run backwards over every step of the sequence.",
      "vanishing gradient": "When the learning signal shrinks as it travels back through many steps, so old information is never learned.",
    },
    code: {
      title: "One step of a recurrent cell, in numpy",
      python: `import numpy as np

rng = np.random.default_rng(0)
H, V = 8, 3                                           # hidden size, number of letters
Wxh, Whh, Why = rng.normal(0, .3, (H, V)), rng.normal(0, .3, (H, H)), rng.normal(0, .3, (V, H))

def step(x_idx, h):
    x = np.eye(V)[x_idx]                              # one-hot input
    h = np.tanh(Wxh @ x + Whh @ h)                    # new memory = f(input, old memory)
    y = Why @ h                                       # scores for each possible next letter
    p = np.exp(y - y.max()); p /= p.sum()             # softmax
    return h, p

h = np.zeros(H)
for ch in [0, 1, 2, 1]:
    h, p = step(ch, h)
    print(ch, np.round(p, 2))
assert abs(p.sum() - 1) < 1e-9`,
    },
    honest: [
      "This is a vanilla RNN trained on one tiny, repeating text. It memorises that text; it is not learning English.",
      "Real systems use LSTMs, GRUs or (most often now) transformers, because plain RNNs struggle to remember things from far back.",
      "Training here uses short windows and the Adagrad optimiser with gradient clipping, like Karpathy's classic min-char-rnn.",
    ],
    quiz: [
      { q: "What is the hidden state?", options: ["The training data", "A vector of numbers carrying what the network has read so far", "The learning rate", "The list of all letters"], answer: 1, why: "It is rewritten at every step from the previous state and the new input, which is how the network remembers." },
      { q: "Why can't the network tell \"hel|l\" from \"hell|o\" from the current letter alone?", options: ["It can", "Both end in the letter l, so it needs memory of how many l's came before", "The letters are random", "The weights are too small"], answer: 1, why: "The input is the same letter in both places. Only the history, held in the hidden state, differs." },
      { q: "What is the main weakness of plain recurrent networks?", options: ["They cannot read text", "They forget things from far back (vanishing gradients)", "They need images", "They have no weights"], answer: 1, why: "The learning signal fades over many steps. LSTMs and GRUs add gates to help, and transformers sidestep the problem." },
    ],
    sources: [
      { label: "Karpathy: The Unreasonable Effectiveness of Recurrent Neural Networks", url: "https://karpathy.github.io/2015/05/21/rnn-effectiveness/" },
      { label: "Karpathy: min-char-rnn (gist)", url: "https://gist.github.com/karpathy/d4dee566867f8291f086" },
    ],
  },
  {
    id: "autoencoder", title: "Autoencoder", short: "Autoencoder", usedFor: "compress and rebuild", accent: "#10b981",
    tagline: "Squeeze a picture through a tiny bottleneck, then rebuild it. Whatever survives is what matters.",
    idea: [
      "An autoencoder has two halves. The encoder squeezes the input down to a short list of numbers called the code. The decoder tries to rebuild the original from only that code.",
      "It is trained to make the rebuilt picture match the original, with no labels needed. Because the code is much smaller than the picture, the network has to keep the most useful information and throw the rest away.",
      "Here, 72 little pictures (8 shapes in 9 positions each) go through a code of 1, 2, 4 or 8 numbers. A bigger code rebuilds more detail; a tiny one blurs shapes together.",
    ],
    tryIt: [
      "Train with a code of 1 number, then 8. Compare the rebuilt pictures and the error.",
      "With a code of 2, click anywhere on the code map to decode a point you never trained on.",
      "Pick a picture and watch its code bars change as you move to a different shape.",
      "Press Train longer: does the error keep falling, or flatten out?",
    ],
    glossary: {
      encoder: "The first half: compresses the input into the code.",
      decoder: "The second half: rebuilds the input from the code alone.",
      bottleneck: "The narrow middle layer. Its size sets how much information can get through.",
      "latent code": "The short list of numbers at the bottleneck: the network's own summary of the input.",
      MSE: "Mean squared error: the average of (rebuilt pixel - real pixel) squared. Lower is better.",
    },
    code: {
      title: "A linear autoencoder in numpy",
      python: `import numpy as np

rng = np.random.default_rng(1)
X = rng.random((100, 2)) @ rng.random((2, 16))       # 100 "pictures" of 16 pixels that secretly have only 2 degrees of freedom
We = rng.normal(0, .1, (16, 2))                      # encoder: 16 pixels -> 2-number code
Wd = rng.normal(0, .1, (2, 16))                      # decoder: 2-number code -> 16 pixels

for step in range(3000):
    Z = X @ We                                       # encode
    R = Z @ Wd                                       # decode
    err = R - X                                      # how far is the rebuild from the original?
    gWd = Z.T @ err / len(X)
    gWe = X.T @ (err @ Wd.T) / len(X)
    Wd -= 0.1 * gWd; We -= 0.1 * gWe

mse = ((X @ We @ Wd - X) ** 2).mean()
print(round(mse, 5))
assert mse < 0.01`,
    },
    honest: [
      "The pictures are tiny hand-drawn shapes, so a handful of code numbers is enough. Photographs need far larger codes and convolutional layers.",
      "This autoencoder is plain (not variational). Its code map has gaps: decoding a point between shapes can give a smudge, which is exactly what variational autoencoders were invented to fix.",
      "Training uses the Adam optimiser on random batches of the 72 pictures.",
    ],
    quiz: [
      { q: "What forces an autoencoder to learn something useful?", options: ["Labels", "The narrow bottleneck: it cannot just copy the input", "More layers", "A large learning rate"], answer: 1, why: "If the code were as big as the picture the network could simply copy it. The squeeze makes it keep what matters." },
      { q: "What happens when you make the code smaller?", options: ["Rebuilds get sharper", "More information is lost, so the rebuilt pictures get blurrier", "Nothing", "Training becomes impossible"], answer: 1, why: "Fewer numbers can describe fewer differences between pictures, so more detail is lost." },
      { q: "Which part is used on its own to create new pictures from a code?", options: ["The encoder", "The decoder", "The loss", "The dataset"], answer: 1, why: "The decoder turns any code into a picture. That is the step generative models build on." },
    ],
    sources: [
      { label: "IBM: What is an autoencoder?", url: "https://www.ibm.com/think/topics/autoencoder" },
      { label: "Lilian Weng: From Autoencoder to Beta-VAE", url: "https://lilianweng.github.io/posts/2018-08-12-vae/" },
    ],
  },
  {
    id: "gan", title: "Generative adversarial network", short: "GAN", usedFor: "create images", accent: "#f43f5e",
    tagline: "A forger and a detective, each making the other better.",
    idea: [
      "A GAN is two networks in a contest. The generator turns random noise into fake samples. The discriminator looks at a sample and says how likely it is to be real.",
      "They take turns. The discriminator learns to spot fakes; then the generator learns to fool it. When it works, the fakes become hard to tell from the real thing.",
      "To keep it visible, this one makes single numbers instead of pictures. The green bars are the real data, the rose bars are what the generator makes, and the line is the discriminator's opinion at every value.",
    ],
    tryIt: [
      "Press Train and watch the rose bars crawl toward the green ones.",
      "Switch to Two humps. Does the generator find both, or only one? (This is called mode collapse.)",
      "Watch the discriminator line: where it dips, it thinks the data is fake.",
      "Reset and try again: GANs are famously unpredictable from one run to the next.",
    ],
    glossary: {
      generator: "The forger: turns random noise into a fake sample.",
      discriminator: "The detective: outputs the probability that a sample is real.",
      noise: "Random numbers fed to the generator. Different noise gives different fakes.",
      "mode collapse": "When the generator learns to make only a few kinds of sample and ignores the rest of the real data.",
      adversarial: "Two networks with opposite goals, training against each other.",
    },
    code: {
      title: "A tiny GAN with a linear generator, in numpy",
      python: `import numpy as np

rng = np.random.default_rng(0)
a, b = 1.0, 0.0                       # generator  G(z) = a*z + b
w, c = np.zeros(2), 0.0               # discriminator  D(x) = sigmoid(w . [x, x^2] + c)
sig = lambda t: 1 / (1 + np.exp(-t))

for step in range(6000):
    real = rng.normal(3, 0.8, 64)
    z = rng.normal(size=64); fake = a * z + b
    for x, label in ((real, 1), (fake, 0)):           # discriminator step: real -> 1, fake -> 0
        f = np.stack([x, x ** 2], 1); p = sig(f @ w + c)
        w -= 0.01 * (f.T @ (p - label)) / 64; c -= 0.01 * (p - label).mean()
    f = np.stack([fake, fake ** 2], 1); p = sig(f @ w + c)   # generator step: make D(fake) closer to 1
    dfake = (p - 1) * (w[0] + 2 * w[1] * fake)               # gradient of -log D(fake) w.r.t. the fake sample
    a -= 0.01 * (dfake * z).mean(); b -= 0.01 * dfake.mean()

print(round(b, 2), round(abs(a), 2))
assert abs(b - 3) < 0.7`,
    },
    honest: [
      "Real image GANs generate millions of pixels with huge convolutional networks. A single number makes the tug-of-war visible but is far simpler.",
      "GAN training is unstable by nature. Expect the bars to wobble, overshoot and sometimes fail. That is not a bug in the lab.",
      "Most image generators today use diffusion models, often with an autoencoder or a transformer inside. GANs are still the clearest way to understand the idea of generating by competition.",
    ],
    quiz: [
      { q: "What is the generator trying to do?", options: ["Classify real data", "Make samples the discriminator thinks are real", "Compress the data", "Label the noise"], answer: 1, why: "Its only goal is to fool the discriminator. The discriminator's opinion is its training signal." },
      { q: "What is mode collapse?", options: ["The discriminator wins forever", "The generator makes only a few kinds of output and ignores the rest of the real data", "Training finishes early", "The noise is too large"], answer: 1, why: "If one fake always fools the discriminator, the generator has no reason to explore other kinds of sample." },
      { q: "Why are GANs hard to train?", options: ["They need labels", "Two networks chase a moving target, so the training can oscillate or fail", "They have no loss", "They cannot use noise"], answer: 1, why: "Each network's goal keeps changing as the other improves. There is no steady error curve that simply falls." },
    ],
    sources: [
      { label: "GAN Lab (Kahng et al., Georgia Tech and Google)", url: "https://poloclub.github.io/ganlab/" },
      { label: "Goodfellow et al.: Generative Adversarial Nets", url: "https://arxiv.org/abs/1406.2661" },
    ],
  },
  {
    id: "transformer", title: "Transformer", short: "Transformer", usedFor: "language", accent: "#d946ef",
    tagline: "Every word looks at every other word and decides which ones matter.",
    idea: [
      "A transformer reads a whole sentence at once. For each word it asks: which other words should I pay attention to in order to understand myself?",
      "It does this with three vectors per word: a query (what I am looking for), a key (what I offer) and a value (what I will pass on). A word's attention on another is the dot product of its query with that word's key, scaled and turned into percentages with softmax.",
      "Each row of the heat map below adds up to 100%. Here two heads do two jobs: one links a pronoun to its noun, the other looks one word back. Real models learn dozens of heads like this on their own.",
    ],
    tryIt: [
      "Hover or tap \"it\" in Head 1. Which word does it look at most? Why is that the right answer here?",
      "Switch to Head 2: every word looks one step back.",
      "Turn on the causal mask: words can no longer see the future, which is how a chat model writes one word at a time.",
      "Drag the temperature: low makes attention sharp, high makes it spread evenly.",
    ],
    glossary: {
      attention: "A weighted average of other words' values, with weights decided by how well queries match keys.",
      query: "A vector saying what this word is looking for.",
      key: "A vector saying what this word offers to be found by.",
      value: "The information a word passes along when other words attend to it.",
      softmax: "Turns a row of scores into positive weights that add up to 1.",
      "causal mask": "Blocks attention to later words, so a word can only use what came before it.",
      head: "One attention pattern. Several heads run side by side, each free to learn a different job.",
    },
    code: {
      title: "Scaled dot-product attention in numpy",
      python: `import numpy as np

def attention(Q, K, V):
    scores = Q @ K.T / np.sqrt(K.shape[1])                       # how well does each query match each key?
    w = np.exp(scores - scores.max(1, keepdims=True))
    w /= w.sum(1, keepdims=True)                                 # softmax: each row sums to 1
    return w @ V, w                                              # blend the values by those weights

rng = np.random.default_rng(0)
X = rng.normal(size=(5, 8))                                      # 5 words, 8 numbers each
Wq, Wk, Wv = (rng.normal(size=(8, 4)) for _ in range(3))
out, w = attention(X @ Wq, X @ Wk, X @ Wv)
print(np.round(w, 2))
assert np.allclose(w.sum(1), 1) and out.shape == (5, 4)`,
    },
    honest: [
      "The word vectors and the query and key matrices in the lab are hand-built so the two heads do recognisable jobs. A trained model learns its own, with hundreds of dimensions, and real heads are rarely this tidy.",
      "A full transformer also has positional information, residual connections, normalisation and feed-forward layers, stacked many times. The lab shows only the attention step.",
      "The attention arithmetic is exact: the same formula as in every transformer. Only the numbers going into it are simplified.",
    ],
    quiz: [
      { q: "What do the numbers in one row of the attention map add up to?", options: ["The word's length", "1 (they are percentages of the word's attention)", "The number of heads", "0"], answer: 1, why: "Softmax turns the scores into a distribution: each word spreads exactly 100% of its attention." },
      { q: "What does the causal mask do?", options: ["Hides the words from the user", "Stops a word from attending to later words", "Doubles the heads", "Deletes the keys"], answer: 1, why: "In a text-generating model the future words do not exist yet, so each word may only look at the ones before it." },
      { q: "In the query / key / value idea, what is a key?", options: ["What a word is looking for", "What a word offers to be matched against", "The final answer", "The word's spelling"], answer: 1, why: "A query is matched against every key. The better the match, the more of that word's value is passed on." },
    ],
    sources: [
      { label: "Jay Alammar: The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/" },
      { label: "Vaswani et al.: Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" },
    ],
  },
];

export const nnTopic = (id: string) => NN_TOPICS.find((t) => t.id === id);
export const nnIndex = (id: string) => NN_TOPICS.findIndex((t) => t.id === id);
