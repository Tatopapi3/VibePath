// TypeScript cheat sheet. Types vanish at runtime, so every row is parse-checked by the TypeScript compiler instead of run.
import type { CheatSheet } from "./types";

export const typescriptSheet: CheatSheet = {
  "slug": "typescript",
  "title": "TypeScript",
  "language": "typescript",
  "emoji": "🔷",
  "intro": "TypeScript is JavaScript with labels that describe what kind of value each thing is. Those labels let your editor catch many mistakes before the code ever runs.",
  "tutorIntro": [
    "Hi! TypeScript is JavaScript plus types: little labels that say what shape each value has. This sheet is a map, so you do not need to memorise it.",
    "Types are erased when your code runs, so these examples cannot be run on their own. The test of an example is whether the TypeScript compiler accepts it, and the notes tell you what each one does.",
    "Read one section at a time, copy a row into the practice area, and change it. When the editor draws a red line under something, that is TypeScript helping you, not scolding you."
  ],
  "runner": "none",
  "sections": [
    {
      "id": "what-is-ts",
      "title": "What TypeScript adds",
      "blurb": "The big idea: describe your data and let the computer check it.",
      "level": "beginner",
      "tutor": [
        "Plain JavaScript lets you pass anything anywhere and finds out at runtime. TypeScript adds a type for every value and checks the whole program first. The code you run is still just JavaScript.",
        "The first row is the whole idea: after the name comes a colon and a type. If you later try to put a string into a number variable, the editor underlines it immediately.",
        "A common misunderstanding: TypeScript does not make your program faster or check data from the internet at runtime. It only checks what you wrote, before it runs."
      ],
      "tryIt": {
        "code": "let count: number = 5;\ncount = \"five\";",
        "task": "Spot the line TypeScript would underline, then fix it so count stays a number."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "let age: number = 30;",
              "desc": "Add a type after the name with a colon",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let name: string = \"Kai\";",
              "desc": "Text values are strings",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let done: boolean = false;",
              "desc": "true or false values are booleans",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let score = 10; // TypeScript guesses: number",
              "desc": "Often TypeScript works the type out for you",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "score = \"ten\"; // Error: Type 'string' is not assignable to type 'number'.",
              "desc": "The compiler stops a mismatched assignment",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function double(n: number): number {\n  return n * 2;\n}",
              "desc": "Types for inputs and for the result",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "// Run in a terminal: npx tsc file.ts",
              "desc": "The compiler turns .ts files into plain .js",
              "noRun": "a terminal command, not code"
            },
            {
              "code": "// Run in a terminal: npx tsc --noEmit",
              "desc": "Check types without producing any files",
              "noRun": "a terminal command, not code"
            }
          ]
        }
      ]
    },
    {
      "id": "basic-types",
      "title": "Basic types",
      "blurb": "The building-block types you will use on every line.",
      "level": "beginner",
      "tutor": [
        "These are the everyday types: number, string, boolean, plus the special ones for 'nothing yet' (undefined and null). Arrays add [] after the type.",
        "Prefer unknown over any. any switches the checking off, which defeats the point of TypeScript. unknown says 'I do not know yet' and makes you check before you use it.",
        "Look at the union row near the bottom (string | null). It says 'either text or nothing', which is how you describe a value that might be missing."
      ],
      "tryIt": {
        "code": "let price: number = 9.99;\nlet label: string = \"Total\";\nlet tags: string[] = [\"sale\"];",
        "task": "Add a boolean called inStock and a number array called sizes."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "let n: number = 3.14;",
              "desc": "One type for whole numbers and decimals",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let big: bigint = 10n;",
              "desc": "bigint holds very large whole numbers",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let s: string = `Hi ${\"Kai\"}`;",
              "desc": "Strings, including template literals",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let flag: boolean = true;",
              "desc": "True or false",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let nothing: undefined = undefined;",
              "desc": "The type of a value that is not set",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let empty: null = null;",
              "desc": "The type of an intentional empty value",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let anything: any = 5;",
              "desc": "any: turns type checking off (avoid)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let mystery: unknown = JSON.parse(\"1\");",
              "desc": "unknown: safe version of any",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function fail(msg: string): never {\n  throw new Error(msg);\n}",
              "desc": "never: a function that never returns normally",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function log(msg: string): void {\n  console.log(msg);\n}",
              "desc": "void: a function that returns nothing",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let ids: number[] = [1, 2, 3];",
              "desc": "An array of numbers",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let names: Array<string> = [\"a\", \"b\"];",
              "desc": "Same thing, written with a generic",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let maybe: string | null = null;",
              "desc": "A union: text or nothing",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const el = document.querySelector(\"h1\") as HTMLElement;",
              "desc": "as: tell TypeScript you know better",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let sym: symbol = Symbol(\"id\");",
              "desc": "symbol: a guaranteed-unique value",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "functions",
      "title": "Functions",
      "blurb": "Describe what goes in and what comes out.",
      "level": "beginner",
      "tutor": [
        "Every parameter gets a type, and you can add a return type after the closing bracket. With both written down, anyone calling your function knows exactly what to pass and what comes back.",
        "A question mark makes a parameter optional, and an equals sign gives it a default. Optional parameters must come last, and a common mistake is forgetting that the value may then be undefined inside.",
        "Look at how a function can itself be a type: the row with (a: number) => number is the shape of a callback."
      ],
      "tryIt": {
        "code": "function area(w: number, h: number): number {\n  return w * h;\n}",
        "task": "Add an optional third parameter 'unit' of type string and return it in a message."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "function add(a: number, b: number): number {\n  return a + b;\n}",
              "desc": "Typed inputs and a typed result",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const greet = (name: string): string => `Hi ${name}`;",
              "desc": "Arrow function with types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function hello(name?: string) {\n  return name ?? \"friend\";\n}",
              "desc": "? makes a parameter optional",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function power(base: number, exp: number = 2) {\n  return base ** exp;\n}",
              "desc": "Default value (type is guessed)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function sum(...nums: number[]): number {\n  return nums.reduce((a, b) => a + b, 0);\n}",
              "desc": "Rest parameters are an array type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let op: (a: number, b: number) => number;",
              "desc": "A variable that must hold a certain function shape",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Callback = (err: Error | null, data?: string) => void;",
              "desc": "Name a function type to reuse it",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function run(fn: () => void) {\n  fn();\n}",
              "desc": "Accept a callback as a parameter",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function pair<T>(a: T, b: T): [T, T] {\n  return [a, b];\n}",
              "desc": "A generic function (see Generics)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function parse(x: string): number;\nfunction parse(x: number): string;\nfunction parse(x: any): any {\n  return x;\n}",
              "desc": "Overloads: several ways to call one function",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "async function load(): Promise<string> {\n  return \"data\";\n}",
              "desc": "Async functions return a Promise of something",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const nums = [1, 2, 3].map((n): number => n * 2);",
              "desc": "Types also work inside callbacks",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "objects",
      "title": "Objects, interfaces and type aliases",
      "blurb": "Describe the shape of an object once and reuse it everywhere.",
      "level": "beginner",
      "tutor": [
        "An interface or a type alias is a name for a shape: 'a User has a name that is text and an age that is a number'. Then every function that takes a User is checked against that shape.",
        "Interfaces and type aliases overlap a lot. For objects, either works: interfaces can be extended and merged, and type aliases can also name unions. Pick one style and stay consistent.",
        "Try adding a required property to an interface and see every place that builds a User light up. That is TypeScript finding the bugs for you."
      ],
      "tryIt": {
        "code": "interface Pet {\n  name: string;\n  age: number;\n}\nconst rex: Pet = { name: \"Rex\", age: 3 };",
        "task": "Add an optional 'species' property, then give rex a species."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "interface User {\n  name: string;\n  age: number;\n}",
              "desc": "An interface names the shape of an object",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const ada: User = { name: \"Ada\", age: 36 };",
              "desc": "An object must match its interface",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Point = { x: number; y: number };",
              "desc": "A type alias names a shape too",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Profile {\n  email?: string;\n}",
              "desc": "? marks a property as optional",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Config {\n  readonly id: string;\n}",
              "desc": "readonly: set once, never changed",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Admin extends User {\n  role: string;\n}",
              "desc": "Build one interface on another",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Employee = User & { company: string };",
              "desc": "& combines two types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Dict {\n  [key: string]: number;\n}",
              "desc": "Index signature: any number of keys",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const point: Point = { x: 1, y: 2 };\nconst { x, y } = point;",
              "desc": "Destructuring keeps the types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Counter {\n  count: number;\n  increment(): void;\n}",
              "desc": "Describe methods inside a shape",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function show(user: User): string {\n  return `${user.name} (${user.age})`;\n}",
              "desc": "Use the shape as an input type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Keys = keyof User; // \"name\" | \"age\"",
              "desc": "keyof gives the property names as a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const frozen = { a: 1 } as const;",
              "desc": "as const: freeze literal values and make them readonly",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const settings = { theme: \"dark\" } satisfies Record<string, string>;",
              "desc": "satisfies: check a shape without widening",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "unions",
      "title": "Unions, literals and narrowing",
      "blurb": "Values that can be one of several things, and how to tell which.",
      "level": "medium",
      "tutor": [
        "A union says a value is one of several types, written with a vertical bar. Before you use it you have to find out which one it is. That checking step is called narrowing.",
        "TypeScript follows your if statements: after typeof x === 'string' it knows x is text inside that block. Forgetting the check is the classic error: Property does not exist on type string | number.",
        "The discriminated union row is the most useful pattern here: give each variant a literal 'kind' and a switch will check you handled every case."
      ],
      "tryIt": {
        "code": "type Status = \"idle\" | \"loading\" | \"done\";\nlet s: Status = \"idle\";",
        "task": "Try assigning \"finished\" to s and read the error, then add \"error\" to the union so it is allowed."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "let id: string | number = \"A12\";",
              "desc": "A union: text or a number",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Status = \"idle\" | \"loading\" | \"done\";",
              "desc": "Literal types: only these exact values",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let s: Status = \"idle\";",
              "desc": "Only a listed value is accepted",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function len(x: string | number) {\n  if (typeof x === \"string\") {\n    return x.length;\n  }\n  return x;\n}",
              "desc": "typeof narrows a union",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function f(x?: string) {\n  if (x) {\n    return x.toUpperCase();\n  }\n}",
              "desc": "A truthy check removes undefined",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function g(x: Date | string) {\n  if (x instanceof Date) {\n    return x.getTime();\n  }\n}",
              "desc": "instanceof narrows to a class",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Fish = { swim(): void };\ntype Bird = { fly(): void };\nfunction move(a: Fish | Bird) {\n  if (\"swim\" in a) a.swim();\n}",
              "desc": "in checks for a property",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Shape =\n  | { kind: \"circle\"; r: number }\n  | { kind: \"square\"; side: number };",
              "desc": "Discriminated union: a shared literal tag",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function area(s: Shape) {\n  switch (s.kind) {\n    case \"circle\":\n      return Math.PI * s.r ** 2;\n    case \"square\":\n      return s.side ** 2;\n  }\n}",
              "desc": "switch on the tag; each case knows its shape",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function isString(x: unknown): x is string {\n  return typeof x === \"string\";\n}",
              "desc": "A type guard: your own narrowing check",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function assertNever(x: never): never {\n  throw new Error(\"Unexpected: \" + x);\n}",
              "desc": "Make sure every union case is handled",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let el = document.getElementById(\"x\")!;",
              "desc": "! says: trust me, this is not null",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const len = maybe?.length ?? 0;",
              "desc": "Optional chaining and a default",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Nullable<T> = T | null;",
              "desc": "A reusable union",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "arrays-tuples-enums",
      "title": "Arrays, tuples and enums",
      "blurb": "Fixed-shape lists and named sets of values.",
      "level": "medium",
      "tutor": [
        "A tuple is an array with a fixed length and a known type at every position, like [string, number] for a name and age. An enum names a small set of choices.",
        "Most modern code uses a union of string literals instead of an enum because it needs no extra runtime code. You will still see enums in many projects, so it helps to recognise them.",
        "Try changing a tuple row so the second item is the wrong type and watch the editor complain."
      ],
      "tryIt": {
        "code": "let pair: [string, number] = [\"Ada\", 36];",
        "task": "Swap the two values so the types are wrong, read the error, then put them back."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "let pair: [string, number] = [\"Ada\", 36];",
              "desc": "Tuple: fixed length, fixed types by position",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let rgb: [number, number, number] = [255, 0, 0];",
              "desc": "Three numbers in a known order",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let named: [name: string, age: number] = [\"Bo\", 5];",
              "desc": "Label tuple positions for readability",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let opt: [string, number?] = [\"Ada\"];",
              "desc": "Optional tuple element",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const [first, ...rest]: number[] = [1, 2, 3];",
              "desc": "Destructure with a rest array",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const grid: number[][] = [[1, 2], [3, 4]];",
              "desc": "An array of arrays",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const ro: readonly number[] = [1, 2, 3];",
              "desc": "A read-only array",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const point = [1, 2] as const;",
              "desc": "as const makes a read-only tuple of literals",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "enum Direction {\n  Up,\n  Down,\n}",
              "desc": "Enum: named constants (numbered from 0)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "enum Color {\n  Red = \"RED\",\n  Blue = \"BLUE\",\n}",
              "desc": "String enum with explicit values",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let d: Direction = Direction.Up;",
              "desc": "Use an enum member",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Dir = \"up\" | \"down\";",
              "desc": "Often a union of literals is simpler than an enum",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const dirs = [\"up\", \"down\"] as const;\ntype D = typeof dirs[number];",
              "desc": "Build a union type from an array of values",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "generics",
      "title": "Generics",
      "blurb": "Write one function or type that works for many types.",
      "level": "medium",
      "tutor": [
        "A generic is a placeholder type, written in angle brackets, that gets filled in when you use it. It lets one function work on numbers, strings or users while still keeping everything checked.",
        "Read T as 'whatever type comes in'. Array<number> is already a generic you have used. The most common mistake is making things too generic and ending up using any again.",
        "Compare the identity row with a version using any: with the generic, the return type matches the input type exactly."
      ],
      "tryIt": {
        "code": "function identity<T>(x: T): T {\n  return x;\n}\nconst n = identity(5);",
        "task": "Hover over n in your editor: which type did TypeScript pick? Then call identity with a string."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "function identity<T>(x: T): T {\n  return x;\n}",
              "desc": "T: a placeholder for whatever type comes in",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const n = identity<number>(5);",
              "desc": "Choose the type yourself",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const s = identity(\"hi\"); // T is guessed as string",
              "desc": "Or let TypeScript work it out",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function first<T>(arr: T[]): T | undefined {\n  return arr[0];\n}",
              "desc": "Works for an array of anything",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Box<T> {\n  value: T;\n}",
              "desc": "A generic interface",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const b: Box<string> = { value: \"hi\" };",
              "desc": "Fill in the placeholder when you use it",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Pair<A, B> = { a: A; b: B };",
              "desc": "Several placeholders",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function longest<T extends { length: number }>(a: T, b: T): T {\n  return a.length >= b.length ? a : b;\n}",
              "desc": "extends: limit what T can be",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function pick<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}",
              "desc": "K must be a real key of T",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Stack<T> {\n  private items: T[] = [];\n  push(x: T) {\n    this.items.push(x);\n  }\n}",
              "desc": "A generic class",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function wrap<T = string>(x: T) {\n  return { x };\n}",
              "desc": "A default for the placeholder",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const p: Promise<number> = Promise.resolve(1);",
              "desc": "Promise is generic too",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const m = new Map<string, number>();",
              "desc": "Tell collections what they hold",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "utility-types",
      "title": "Utility types",
      "blurb": "Built-in helpers that reshape a type for you.",
      "level": "medium",
      "tutor": [
        "Utility types transform one type into another so you do not have to copy it. Partial makes every property optional, Pick keeps some properties, Omit drops some, and Record builds a lookup object.",
        "These are shortcuts you will meet constantly in real projects. Read each one as a sentence: 'Partial of User' means a User where nothing is required.",
        "Pick one row and write out by hand what the resulting type looks like. If you can do that, you understand it."
      ],
      "tryIt": {
        "code": "interface User {\n  name: string;\n  age: number;\n}\ntype Preview = Pick<User, \"name\">;",
        "task": "Change Pick to Omit so the new type keeps only age."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "type P = Partial<User>;",
              "desc": "Every property becomes optional",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type R = Required<User>;",
              "desc": "Every property becomes required",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type RO = Readonly<User>;",
              "desc": "Every property becomes read-only",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type N = Pick<User, \"name\">;",
              "desc": "Keep only the listed properties",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type NoAge = Omit<User, \"age\">;",
              "desc": "Remove the listed properties",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Scores = Record<string, number>;",
              "desc": "An object with string keys and number values",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Roles = Record<\"admin\" | \"user\", boolean>;",
              "desc": "Record with exact keys",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Ret = ReturnType<typeof setTimeout>;",
              "desc": "The type a function returns",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Args = Parameters<typeof Math.max>;",
              "desc": "The input types of a function as a tuple",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Resolved = Awaited<Promise<string>>;",
              "desc": "Unwrap a Promise to its value type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type NotNull = NonNullable<string | null>;",
              "desc": "Remove null and undefined from a union",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type OnlyStr = Exclude<string | number, number>;",
              "desc": "Remove members from a union",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Keep = Extract<\"a\" | \"b\", \"a\">;",
              "desc": "Keep only members that match",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Opt<T> = { [K in keyof T]?: T[K] };",
              "desc": "A mapped type: build a new shape from keys",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Getter<T> = T extends string ? \"text\" : \"other\";",
              "desc": "A conditional type: choose a type by a test",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "classes",
      "title": "Classes",
      "blurb": "Properties, access rules and contracts on classes.",
      "level": "medium",
      "tutor": [
        "TypeScript classes are JavaScript classes with extra labels: which properties exist, who may touch them (public, private, protected) and which contract they promise to follow (implements).",
        "private is checked only by the compiler, while JavaScript's #name is private at runtime too. A handy shortcut puts the access word in the constructor parameter so you do not write each property twice.",
        "Try making a property private and then reading it from outside. The error message is a great one to learn to read."
      ],
      "tryIt": {
        "code": "class Dog {\n  constructor(public name: string) {}\n}\nconst d = new Dog(\"Rex\");",
        "task": "Make name private and try to read d.name. What does the error say?"
      },
      "tables": [
        {
          "rows": [
            {
              "code": "class Dog {\n  name: string;\n  constructor(name: string) {\n    this.name = name;\n  }\n}",
              "desc": "Declare properties with types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class User {\n  constructor(public name: string, private age: number) {}\n}",
              "desc": "Shortcut: create and assign properties in one go",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Account {\n  private balance = 0;\n  deposit(n: number) {\n    this.balance += n;\n  }\n}",
              "desc": "private: only usable inside the class",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Base {\n  protected id = 1;\n}\nclass Child extends Base {\n  show() {\n    return this.id;\n  }\n}",
              "desc": "protected: this class and its children",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Cfg {\n  readonly name = \"app\";\n}",
              "desc": "readonly: set once",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Speaks {\n  speak(): string;\n}\nclass Cat implements Speaks {\n  speak() {\n    return \"meow\";\n  }\n}",
              "desc": "implements: promise to follow an interface",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "abstract class Shape {\n  abstract area(): number;\n}",
              "desc": "abstract: a base that cannot be created directly",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Counter {\n  static count = 0;\n}",
              "desc": "static members belong to the class",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Temp {\n  #secret = 1;\n}",
              "desc": "#private is private at runtime too",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Point {\n  constructor(public x = 0, public y = 0) {}\n}",
              "desc": "Defaults in the constructor shortcut",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Box<T> {\n  constructor(public value: T) {}\n}",
              "desc": "A generic class",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "// Animal already has speak(): string\nclass Pig extends Animal {\n  override speak(): string {\n    return \"oink\";\n  }\n}",
              "desc": "override: say you mean to replace a method",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "modules",
      "title": "Modules and declaration files",
      "blurb": "Share types between files and describe code written in plain JavaScript.",
      "level": "hard",
      "tutor": [
        "Types travel between files the same way values do, with export and import. You can import a type on its own so it disappears completely from the compiled output.",
        "Most packages ship with types, or you install them from @types. A .d.ts file is a file that holds only descriptions of code, with no running code at all.",
        "If an import says it cannot find a declaration file, install the matching @types package. That one fix solves a very large share of beginner TypeScript problems."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "export interface User {\n  name: string;\n}",
              "desc": "Export a type to use in other files",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "import type { User } from \"./types\";",
              "desc": "Import only a type (erased when compiled)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "import { type User, createUser } from \"./user\";",
              "desc": "Mix a type and a value in one import",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "export type { User };",
              "desc": "Re-export a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "declare const VERSION: string;",
              "desc": "Describe a global that exists at runtime",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "declare function track(event: string): void;",
              "desc": "Describe a function defined elsewhere",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "declare module \"*.svg\" {\n  const src: string;\n  export default src;\n}",
              "desc": "Describe files like images that you import",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "declare global {\n  interface Window {\n    appName: string;\n  }\n}",
              "desc": "Add your own property to a global type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "// Run in a terminal: npm install --save-dev @types/node",
              "desc": "Install types for a package that has none",
              "noRun": "a terminal command, not code"
            },
            {
              "code": "/// <reference types=\"node\" />",
              "desc": "Pull in a set of types at the top of a file",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "export {};",
              "desc": "Mark a file as a module so its names stay private",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "import data from \"./data.json\";",
              "desc": "Import JSON (needs resolveJsonModule)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "compiler-errors",
      "title": "Reading compiler errors",
      "blurb": "What the most common messages mean and how to fix them.",
      "level": "hard",
      "tutor": [
        "TypeScript's errors look long but they follow one pattern: what it found, what it expected, and where. Read the last line first, because it usually names the exact mismatch.",
        "Every row here is a small mistake with the error written as a comment. Learn to recognise the shape of each message. The fix is usually one of three things: change the value, change the type, or add a check.",
        "When an error is huge, scroll to the bottom. The innermost line is the real cause, and the lines above just explain how TypeScript got there."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "const n: number = \"5\";\n// Error: Type 'string' is not assignable to type 'number'.",
              "desc": "Wrong type given: fix the value or the type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const user = { name: \"Ada\" };\nuser.age;\n// Error: Property 'age' does not exist on type '{ name: string; }'.",
              "desc": "Reading a property that is not in the type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function f(a: number) {}\nf();\n// Error: Expected 1 arguments, but got 0.",
              "desc": "Called with the wrong number of inputs",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let x: string | undefined;\nx.length;\n// Error: 'x' is possibly 'undefined'.",
              "desc": "You must check for undefined first",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function g(n) {}\n// Error: Parameter 'n' implicitly has an 'any' type.",
              "desc": "A parameter needs a type under strict mode",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "import { x } from \"./nope\";\n// Error: Cannot find module './nope'.",
              "desc": "A wrong path or a missing file",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const o: { a: number } = { a: 1, b: 2 };\n// Error: Object literal may only specify known properties.",
              "desc": "An extra property in an object literal",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const c = 1;\nc = 2;\n// Error: Cannot assign to 'c' because it is a constant.",
              "desc": "const cannot be reassigned",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let v: \"a\" | \"b\" = \"c\";\n// Error: Type '\"c\"' is not assignable to type '\"a\" | \"b\"'.",
              "desc": "Value is not one of the allowed literals",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const el = document.querySelector(\"a\");\nel.href;\n// Error: 'el' is possibly 'null'.",
              "desc": "Find results can be null: check first",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class A {\n  private p = 1;\n}\nnew A().p;\n// Error: Property 'p' is private.",
              "desc": "Touching a private member from outside",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function h(): number {\n  // Error: A function whose declared type is not 'void' must return a value.\n}",
              "desc": "A declared return type with no return",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "tsconfig",
      "title": "tsconfig essentials",
      "blurb": "The settings file that tells the compiler how strict to be.",
      "level": "hard",
      "tutor": [
        "tsconfig.json sits at the root of your project and tells the compiler which files to read and how picky to be. Create one with npx tsc --init and you get a commented starting point.",
        "Turn on strict. It is a single switch that enables the whole family of safety checks, and projects that start strict stay much easier to maintain. Turning it on later is painful.",
        "These rows are settings, not code. Read the comment next to each one: it says what the switch does in plain words."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "// Run in a terminal: npx tsc --init",
              "desc": "Create a starter tsconfig.json",
              "noRun": "a terminal command, not code"
            },
            {
              "code": "// tsconfig.json\n// { \"compilerOptions\": { \"strict\": true } }",
              "desc": "strict: turn on all the main safety checks",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"target\": \"ES2022\"  -> which JavaScript version to produce",
              "desc": "target: how modern the output JavaScript is",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"module\": \"ESNext\"  -> use import/export in the output",
              "desc": "module: the module system of the output",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"moduleResolution\": \"bundler\"  -> how imports are found",
              "desc": "moduleResolution: how import paths are resolved",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"outDir\": \"dist\"  -> where compiled files go",
              "desc": "outDir: where the output files are written",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"rootDir\": \"src\"  -> where your source lives",
              "desc": "rootDir: the folder of your source files",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"noUncheckedIndexedAccess\": true  -> arr[0] may be undefined",
              "desc": "A safer way to read array items",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"skipLibCheck\": true  -> do not type-check .d.ts files",
              "desc": "Faster builds, fewer errors from libraries",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"paths\": { \"@/*\": [\"./src/*\"] }  -> import aliases",
              "desc": "Shorter import paths like @/utils",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"include\": [\"src\"]  -> which files to compile",
              "desc": "include: choose the files to compile",
              "noRun": "a settings file, not code"
            },
            {
              "code": "// \"jsx\": \"preserve\"  -> keep JSX for another tool",
              "desc": "jsx: how to treat React JSX files",
              "noRun": "a settings file, not code"
            }
          ]
        }
      ]
    }
  ]
};
