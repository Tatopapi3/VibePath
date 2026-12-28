// TypeScript cheat sheet. Every row is parsed by the TypeScript compiler (tests/cheatsheets.test.ts); new rows were also type-checked in strict mode.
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
      "id": "guards",
      "title": "Type guards and exhaustive checks",
      "level": "medium",
      "blurb": "Prove to TypeScript which kind of value you have, and make the compiler catch forgotten cases.",
      "tutor": [
        "A union like string | number means a value could be either. Before you use it, TypeScript needs proof of which one it is. That proof is called narrowing, and a type guard is any check TypeScript understands: typeof, in, instanceof, or a function you write yourself with a x is T return type.",
        "The best trick in this section is the exhaustive check. Handle every case of a union, then pass the leftover value to a function that only accepts never. The day someone adds a new case and forgets to handle it, the compiler stops them.",
        "unknown is the safe cousin of any. Both can hold anything, but unknown forces you to check first. Use unknown for data you do not control, like JSON from a server, and any almost never."
      ],
      "tryIt": {
        "code": "function describe(x: string | number | boolean) {\n  if (typeof x === \"string\") return \"text\";\n  if (typeof x === \"number\") return \"number\";\n  return \"boolean\";\n}",
        "task": "Add a Date to the union (x: string | number | boolean | Date) and watch where TypeScript now complains. Then add an instanceof check to fix it."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "function show(x: string | number) {\n  if (typeof x === \"string\") return x.toUpperCase();\n  return x.toFixed(1);\n}",
              "desc": "typeof narrows to string or number",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const text = Array.isArray(x) ? x.join(\", \") : x;",
              "desc": "Array.isArray narrows to an array",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Fish = { swim(): void };\ntype Bird = { fly(): void };\nfunction move(p: Fish | Bird) {\n  if (\"swim\" in p) p.swim();\n  else p.fly();\n}",
              "desc": "in narrows by which property exists",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const ms = s instanceof Date ? s.getTime() : Date.parse(s);",
              "desc": "instanceof narrows to a class",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function isString(x: unknown): x is string {\n  return typeof x === \"string\";\n}",
              "desc": "A type predicate teaches TypeScript your own check",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const mixed: (string | number)[] = [\"a\", 1];\nconst onlyStrings = mixed.filter((x): x is string => typeof x === \"string\");",
              "desc": "filter with a predicate gives a narrowed array",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function assertDefined<T>(v: T | undefined): asserts v is T {\n  if (v === undefined) throw new Error(\"missing\");\n}",
              "desc": "An assertion function throws, or narrows what follows",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function len(v: string | null | undefined) {\n  if (v == null) return 0;\n  return v.trim().length;\n}",
              "desc": "== null catches both null and undefined",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Shape =\n  | { kind: \"circle\"; r: number }\n  | { kind: \"square\"; side: number };\nfunction area(s: Shape) {\n  return s.kind === \"circle\" ? Math.PI * s.r ** 2 : s.side ** 2;\n}",
              "desc": "A discriminated union: one field tells the cases apart",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function assertNever(x: never): never {\n  throw new Error(\"unhandled: \" + JSON.stringify(x));\n}",
              "desc": "A helper that only accepts values that cannot exist",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function area(s: Shape): number {\n  switch (s.kind) {\n    case \"circle\": return Math.PI * s.r ** 2;\n    case \"square\": return s.side ** 2;\n    default: return assertNever(s);\n  }\n}",
              "desc": "Exhaustive switch: a new case becomes a compile error",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let a: any = \"x\";\na.toFixed(); // compiles, then crashes when it runs",
              "desc": "any switches the checking off",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let u: unknown = \"hello\";\nu.toUpperCase();\n// Error: 'u' is of type 'unknown'.",
              "desc": "unknown makes you check before you use",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "let u: unknown = \"hello\";\nif (typeof u === \"string\") u.toUpperCase();",
              "desc": "After a check, unknown becomes a real type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function fail(msg: string): never {\n  throw new Error(msg);\n}",
              "desc": "never: a function that never returns normally",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function isUser(x: unknown): x is { name: string } {\n  return typeof x === \"object\" && x !== null && \"name\" in x;\n}",
              "desc": "Check an unknown value's shape before trusting it",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const el = document.getElementById(\"app\")!;",
              "desc": "! says: trust me, this is not null",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const input = document.querySelector(\"input\") as HTMLInputElement;",
              "desc": "as tells TypeScript what you know",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const id = raw as unknown as number;",
              "desc": "A double assertion forces a type: use only as a last resort",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const n = user?.name?.length ?? 0;",
              "desc": "Optional chaining plus a fallback",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "const-satisfies",
      "title": "as const, satisfies and branded types",
      "level": "medium",
      "blurb": "Keep exact values, check shapes without losing detail, and stop mix-ups between similar types.",
      "tutor": [
        "TypeScript normally widens a value: the text \"north\" becomes the type string. as const tells it to keep the exact value instead, so \"north\" stays \"north\" and an object becomes read-only. This is how you turn a list of values into a type.",
        "satisfies is a gentler check than a type annotation. It makes sure a value fits a type, but keeps the more precise type TypeScript worked out, so you still get the helpful autocompletion.",
        "Branded types solve mix-ups: a UserId and an OrderId are both strings, but passing one where the other is expected is a bug. A brand makes the compiler treat them as different. It costs nothing at runtime."
      ],
      "tryIt": {
        "code": "const sizes = [\"S\", \"M\", \"L\"] as const;\ntype Size = (typeof sizes)[number];\nconst pick: Size = \"M\";",
        "task": "Add \"XL\" to the array. Then try to set pick to \"XXL\" and read the error. What does the union Size contain now?"
      },
      "tables": [
        {
          "rows": [
            {
              "code": "const dirs = [\"north\", \"south\"] as const;\ntype Dir = (typeof dirs)[number];",
              "desc": "as const freezes the exact values; read them as a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const config = { mode: \"dark\", retries: 3 } as const;",
              "desc": "as const keeps exact literals and makes everything read-only",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const lock = { a: 1 } as const;\nlock.a = 2;\n// Error: Cannot assign to 'a' because it is a read-only property.",
              "desc": "A frozen object cannot be changed",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Colors = \"red\" | \"green\";\nconst palette = {\n  red: [255, 0, 0],\n  green: \"#00ff00\",\n} satisfies Record<Colors, string | number[]>;",
              "desc": "satisfies checks a value against a type without widening it",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const reds = palette.red.map((n) => n / 255);",
              "desc": "Thanks to satisfies, red is still known to be an array",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const pair = [1, \"a\"] as const;",
              "desc": "A readonly tuple with the exact type of each slot",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function first<const T extends readonly string[]>(xs: T): T[0] {\n  return xs[0];\n}",
              "desc": "A const type parameter keeps literal types for the caller",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const Level = { Low: \"low\", High: \"high\" } as const;\ntype Level = (typeof Level)[keyof typeof Level];",
              "desc": "A const object plus a type often replaces an enum",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type LevelKey = keyof typeof Level;",
              "desc": "The names of an object's keys, as a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type UserId = string & { readonly __brand: \"UserId\" };",
              "desc": "A brand makes two kinds of string incompatible on purpose",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const asUserId = (s: string) => s as UserId;",
              "desc": "One place where a plain string becomes a UserId",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "getUser(\"42\");\n// Error: Argument of type 'string' is not assignable to parameter of type 'UserId'.",
              "desc": "Passing a plain string where a brand is required fails",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "declare const brand: unique symbol;\ntype Brand<T, B> = T & { [brand]: B };",
              "desc": "A reusable brand helper",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Status = \"idle\" | \"loading\" | \"done\";",
              "desc": "Union of literals: the lightweight alternative to enum",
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
            },
            {
              "code": "type Fn = (a: number, b: string) => boolean;\ntype Args = Parameters<Fn>;",
              "desc": "Parameters: a function's inputs as a tuple",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Point {\n  constructor(public x: number, public y: number) {}\n}\ntype Args = ConstructorParameters<typeof Point>;",
              "desc": "ConstructorParameters: what new needs",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type P = InstanceType<typeof Point>;",
              "desc": "InstanceType: what new returns",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "declare function createStore<T>(initial: T, fallback: NoInfer<T>): T;",
              "desc": "NoInfer stops one argument from deciding T",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type A = Capitalize<\"hello\">;",
              "desc": "Capitalize makes the first letter upper case (type level)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type B = Uppercase<\"id\"> | Lowercase<\"ID\">;",
              "desc": "Uppercase and Lowercase work on string types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Small = Partial<Pick<User, \"name\" | \"age\">>;",
              "desc": "Combine utilities: pick two keys, then make them optional",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Frozen = Readonly<Record<string, number>>;",
              "desc": "A dictionary that cannot be changed",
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
      "id": "overloads-abstract",
      "title": "Overloads, abstract classes and merging",
      "level": "medium",
      "blurb": "Describe functions that behave differently per input, and build class hierarchies safely.",
      "tutor": [
        "Some functions return different things depending on what you give them. Overloads let you write each promise on its own line, then one real implementation underneath. Callers see only the promises.",
        "An abstract class is a half-finished plan: it can have real methods and also methods that every subclass must supply. You cannot create an object from it directly. override and implements are the compiler's way of catching typos in your promises.",
        "Declaration merging is a TypeScript speciality: two interfaces with the same name combine into one. That is how libraries let you add your own fields to global types like Window."
      ],
      "tryIt": {
        "code": "abstract class Animal {\n  abstract speak(): string;\n}\nclass Dog extends Animal {\n  speak() { return \"woof\"; }\n}",
        "task": "Add a Cat class that extends Animal but forget the speak method. Read the compiler error, then fix it."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "function pad(x: string): string;\nfunction pad(x: number): number;\nfunction pad(x: string | number) {\n  return typeof x === \"string\" ? x.padStart(3) : x + 100;\n}",
              "desc": "Overloads: different return types for different inputs",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function on(event: \"click\", cb: (e: MouseEvent) => void): void;\nfunction on(event: \"key\", cb: (e: KeyboardEvent) => void): void;\nfunction on(event: string, cb: (e: any) => void) {}",
              "desc": "Overloads tie a callback's type to the first argument",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function greet(this: { name: string }) {\n  return \"Hi \" + this.name;\n}",
              "desc": "A this parameter types the hidden this",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Fn = { (x: number): string; label: string };",
              "desc": "A callable type that also has a property",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Ctor<T> = new (...args: any[]) => T;",
              "desc": "The type of a constructor function",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "abstract class Shape {\n  abstract area(): number;\n  describe() {\n    return `area ${this.area()}`;\n  }\n}",
              "desc": "An abstract class: a plan other classes must finish",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Sq extends Shape {\n  constructor(private side: number) {\n    super();\n  }\n  area() {\n    return this.side ** 2;\n  }\n}",
              "desc": "A concrete class fills in the abstract parts",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "new Shape();\n// Error: Cannot create an instance of an abstract class.",
              "desc": "You cannot create an object from an abstract class",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Dog extends Animal {\n  override speak() {\n    return \"woof\";\n  }\n}",
              "desc": "override catches a typo in the method name",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Temp {\n  private _c = 0;\n  get f() { return this._c * 1.8 + 32; }\n  set f(v: number) { this._c = (v - 32) / 1.8; }\n}",
              "desc": "A getter and setter pair",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Id {\n  static #count = 0;\n  static next() { return ++Id.#count; }\n}",
              "desc": "A private static field",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "class Pt {\n  constructor(public readonly x: number, public readonly y: number) {}\n}",
              "desc": "Parameter properties declare and assign in one go",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Settings {\n  theme: string;\n}\ninterface Settings {\n  fontSize: number;\n}",
              "desc": "Declaration merging: same-named interfaces combine",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "declare global {\n  interface Window {\n    appVersion: string;\n  }\n}",
              "desc": "Add a property to a global type from a module",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "namespace Geo {\n  export const pi = 3.14;\n}",
              "desc": "A namespace groups names (older style; prefer modules)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "interface Pet {\n  name: string;\n  speak(): string;\n}\nclass Cat implements Pet {\n  name = \"Tom\";\n  speak() { return \"meow\"; }\n}",
              "desc": "implements checks a class against an interface",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "advanced-types",
      "title": "Advanced types: keyof, mapped and conditional",
      "level": "hard",
      "blurb": "Build new types out of old ones, the way utility types like Partial are made.",
      "tutor": [
        "Everything here works on types, not values. Think of a type as something you can compute with: keyof gets the key names, indexed access reads one property's type, and a mapped type loops over every key to make a new shape.",
        "A conditional type is an if-else for types: T extends string ? A : B. With infer you can capture a piece of a type, such as the element type of an array or what a function returns. This is how ReturnType and Awaited are written.",
        "You will rarely write these every day, but you will read them in library code and in error messages. If a type looks scary, split it into its parts and read each row on its own. Start with keyof and mapped types: they unlock the rest."
      ],
      "tryIt": {
        "code": "type User = { id: number; name: string; email: string };\ntype Flags<T> = { [K in keyof T]: boolean };\ntype UserFlags = Flags<User>;",
        "task": "Change Flags so every value becomes a string instead of a boolean. Then add a ? after the closing bracket's key to make every key optional."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "type K = keyof { a: 1; b: 2 };",
              "desc": "keyof: the key names as a union (\"a\" | \"b\")",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const user = { id: 1, name: \"Ada\" };\ntype User = typeof user;",
              "desc": "typeof turns a value into a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Name = User[\"name\"];",
              "desc": "Indexed access: the type stored at a key",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Vals = User[keyof User];",
              "desc": "All the value types at once",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}",
              "desc": "A key that is guaranteed to exist on the object",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Optional<T> = { [K in keyof T]?: T[K] };",
              "desc": "A mapped type loops over keys: this makes all optional",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Mutable<T> = { -readonly [K in keyof T]: T[K] };",
              "desc": "-readonly removes readonly from every key",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type AllRequired<T> = { [K in keyof T]-?: T[K] };",
              "desc": "-? removes optional from every key",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Getters<T> = {\n  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];\n};",
              "desc": "Rename keys while mapping (as)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type OnlyStrings<T> = {\n  [K in keyof T as T[K] extends string ? K : never]: T[K];\n};",
              "desc": "Keep only the keys whose value is a string",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type IsString<T> = T extends string ? true : false;",
              "desc": "A conditional type: a question about a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type ElementOf<T> = T extends (infer E)[] ? E : never;",
              "desc": "infer captures a piece of a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Ret<T> = T extends (...args: any[]) => infer R ? R : never;",
              "desc": "How ReturnType is built: infer the return type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type ToArray<T> = T extends unknown ? T[] : never;\ntype R = ToArray<string | number>;",
              "desc": "Conditionals spread over a union: string[] | number[]",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Handler = `on${Capitalize<\"click\" | \"hover\">}`;",
              "desc": "Template literal types build string types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Route = `/${string}`;\nconst r: Route = \"/home\";",
              "desc": "A string type with a required shape",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Dot<A extends string, B extends string> = `${A}.${B}`;",
              "desc": "Join two string types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> };",
              "desc": "A recursive mapped type reaches nested objects",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Diff<T, U> = T extends U ? never : T;",
              "desc": "Exclude is just a conditional type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Concat<A extends unknown[], B extends unknown[]> = [...A, ...B];",
              "desc": "Join two tuple types",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never;",
              "desc": "Pull the last item type out of a tuple",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Dict = { [key: string]: number };",
              "desc": "An index signature allows any string key",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Entries<T> = { [K in keyof T]: [K, T[K]] }[keyof T];",
              "desc": "Turn an object type into its [key, value] pairs",
              "noRun": "types only exist at compile time, so there is nothing to run"
            }
          ]
        }
      ]
    },
    {
      "id": "react-browser",
      "title": "TypeScript with React and the browser",
      "level": "hard",
      "blurb": "Type components, hooks, events, the DOM and data from a server.",
      "tutor": [
        "In a React app, TypeScript earns its keep on props, state and events. Describe a component's props with a type, and the editor will warn you the moment you forget one. For state, say what it may hold: useState<User | null>(null).",
        "Event handlers have long type names like React.ChangeEvent<HTMLInputElement>, but you rarely type them by hand: hover over the handler in your editor and copy the type it suggests. The DOM works the same way: querySelector<HTMLInputElement> tells it what to expect.",
        "Data from a server is the one place TypeScript cannot know the truth. res.json() gives you any. Either assert a type if you trust the server, or write a small guard function that checks the shape first. The guard row shows how."
      ],
      "tryIt": {
        "code": "type Props = { name: string; age?: number };\nfunction Welcome({ name, age }: Props) {\n  return `${name} is ${age ?? \"?\"}`;\n}",
        "task": "Add a required boolean prop called vip. Then call Welcome without it and read the error."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "import { useState, useRef } from \"react\";",
              "desc": "Hooks come from the react package",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type ButtonProps = {\n  label: string;\n  onClick: () => void;\n  disabled?: boolean;\n};",
              "desc": "Describe a component's props with a type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function Button({ label, onClick, disabled = false }: ButtonProps) {\n  return React.createElement(\"button\", { onClick, disabled }, label);\n}",
              "desc": "Use the props type on the function's input",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type CardProps = { title: string; children: React.ReactNode };",
              "desc": "children is typed as React.ReactNode",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const [user, setUser] = useState<User | null>(null);",
              "desc": "Tell useState what it may hold",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const [items, setItems] = useState<string[]>([]);",
              "desc": "An empty array needs a type or it becomes never[]",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const inputRef = useRef<HTMLInputElement>(null);",
              "desc": "A ref to a DOM element starts as null",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function onChange(e: React.ChangeEvent<HTMLInputElement>) {\n  console.log(e.target.value);\n}",
              "desc": "Type an input's change event",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {\n  e.preventDefault();\n};",
              "desc": "Type a form's submit event",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const onClick = (e: React.MouseEvent<HTMLButtonElement>) => console.log(e.clientX);",
              "desc": "Type a mouse click",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Props = React.ComponentPropsWithoutRef<\"button\"> & { variant: \"primary\" | \"ghost\" };",
              "desc": "Reuse every prop of a native element and add your own",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const Hello: React.FC<{ name: string }> = ({ name }) => React.createElement(\"p\", null, name);",
              "desc": "React.FC works, but plain functions are the usual style",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function List<T>({ items, render }: { items: T[]; render: (item: T) => React.ReactNode }) {\n  return React.createElement(\"ul\", null, items.map(render));\n}",
              "desc": "A generic component keeps the item type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const Ctx = createContext<{ user: string } | null>(null);",
              "desc": "A typed context starts empty (null)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function useUser() {\n  const v = useContext(Ctx);\n  if (!v) throw new Error(\"Wrap the app in a provider\");\n  return v;\n}",
              "desc": "A hook that guarantees the context exists",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Action = { type: \"inc\" } | { type: \"set\"; value: number };\nfunction reducer(state: number, a: Action): number {\n  return a.type === \"inc\" ? state + 1 : a.value;\n}",
              "desc": "A reducer's actions as a discriminated union",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type Todo = { id: number; title: string };\nasync function load() {\n  const res = await fetch(\"/todos/1\");\n  return (await res.json()) as Todo;\n}",
              "desc": "Type what fetch returns (trusting the server)",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "function isTodo(x: unknown): x is Todo {\n  return typeof x === \"object\" && x !== null && \"id\" in x && \"title\" in x;\n}",
              "desc": "A guard that checks the data really matches",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const input = document.querySelector<HTMLInputElement>(\"#email\");\nif (input) input.value = \"\";",
              "desc": "Tell querySelector which element to expect",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const el = document.getElementById(\"app\");\nif (!(el instanceof HTMLDivElement)) throw new Error(\"no app div\");",
              "desc": "instanceof checks the element's real type",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "document.addEventListener(\"keydown\", (e) => console.log(e.key));",
              "desc": "The event type follows the event name automatically",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "const params = new URLSearchParams(location.search);\nconst page = Number(params.get(\"page\") ?? \"1\");",
              "desc": "get returns string | null, so give it a fallback",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };",
              "desc": "A result type: success or failure, never both",
              "noRun": "types only exist at compile time, so there is nothing to run"
            },
            {
              "code": "import type { ReactNode } from \"react\";",
              "desc": "import type brings in a type only, with no runtime code",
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
            },
            {
              "code": "// \"exactOptionalPropertyTypes\": true  -> { a?: string } means \"missing\", not \"undefined\"",
              "desc": "Optional means absent, not undefined",
              "noRun": "a setting for tsconfig.json, not code"
            },
            {
              "code": "// \"noImplicitOverride\": true  -> you must write override when overriding",
              "desc": "Force override on overridden methods",
              "noRun": "a setting for tsconfig.json, not code"
            },
            {
              "code": "// \"noImplicitReturns\": true  -> every code path must return a value",
              "desc": "Catch functions that forget to return",
              "noRun": "a setting for tsconfig.json, not code"
            },
            {
              "code": "// \"noFallthroughCasesInSwitch\": true  -> a case must break or return",
              "desc": "Catch a forgotten break",
              "noRun": "a setting for tsconfig.json, not code"
            },
            {
              "code": "// \"verbatimModuleSyntax\": true  -> import type must be written out",
              "desc": "Keep type-only imports honest",
              "noRun": "a setting for tsconfig.json, not code"
            },
            {
              "code": "// \"isolatedModules\": true  -> each file must compile on its own",
              "desc": "Needed by many bundlers",
              "noRun": "a setting for tsconfig.json, not code"
            },
            {
              "code": "// \"strictNullChecks\": true  -> null and undefined are their own types",
              "desc": "The heart of strict mode",
              "noRun": "a setting for tsconfig.json, not code"
            }
          ]
        }
      ]
    }
  ]
};
