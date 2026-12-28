import type { CheatSheet } from "./types";

// SQL cheat sheet. Every query here runs against `fixture` (SQLite) in tests/cheatsheets.test.ts, and each
// `out` is what that run really returned. Edit the queries, then re-run the test to see the new results.
export const sqlSheet: CheatSheet = {
  "slug": "sql",
  "title": "SQL",
  "language": "sql",
  "emoji": "🗄️",
  "intro": "SQL is the language databases speak. You use it to ask questions about data stored in tables, like \"which customers ordered a mug?\", and to add, change or remove that data.",
  "tutorIntro": [
    "Hi! This sheet is a map of SQL, the language for asking questions of data in tables. You do not need to memorise it. Read a row, picture what it does, and come back whenever you forget a word.",
    "Every row has code on the left and what it does on the right. All the examples use one small shop database (customers, orders, products, employees), and every example was really run, so the results are real.",
    "Go top to bottom: the sections get harder as you go. I will walk you through each one, and you can ask me about any row."
  ],
  "runner": "sql",
  "fixture": "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, age INTEGER, email TEXT);\nINSERT INTO customers VALUES\n  (1, 'Ana', 'Boston', 31, 'ana@example.com'),\n  (2, 'Ben', 'Austin', 27, NULL),\n  (3, 'Cleo', 'Boston', 45, 'cleo@example.com'),\n  (4, 'Dev', 'Denver', 38, 'dev@example.com'),\n  (5, 'Eli', 'Austin', 22, NULL),\n  (6, 'Fay', 'Boston', 29, 'fay@example.com'),\n  (7, 'Gus', 'Denver', 52, 'gus@example.com'),\n  (8, 'Hana', NULL, 34, 'hana@example.com'),\n  (9, 'Ivy', 'Austin', 41, 'ivy@example.com'),\n  (10, 'Jo', 'Seattle', 26, NULL);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);\nINSERT INTO products VALUES\n  (1, 'Notebook', 'paper', 4.5),\n  (2, 'Pen', 'paper', 1.25),\n  (3, 'Backpack', 'bags', 39.0),\n  (4, 'Lamp', 'home', 24.0),\n  (5, 'Mug', 'home', 9.5),\n  (6, 'Stapler', 'paper', 12.0),\n  (7, 'Poster', 'home', 6.0);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, product TEXT, qty INTEGER, price REAL, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, 'Notebook', 3, 4.5, '2025-01-05'),\n  (2, 1, 'Lamp', 1, 24.0, '2025-01-20'),\n  (3, 2, 'Pen', 10, 1.25, '2025-02-02'),\n  (4, 3, 'Backpack', 1, 39.0, '2025-02-14'),\n  (5, 3, 'Mug', 2, 9.5, '2025-03-01'),\n  (6, 4, 'Notebook', 5, 4.5, '2025-03-09'),\n  (7, 6, 'Mug', 1, 9.5, '2025-03-15'),\n  (8, 6, 'Stapler', 1, 12.0, '2025-04-01'),\n  (9, 7, 'Lamp', 2, 24.0, '2025-04-11'),\n  (10, 9, 'Pen', 4, 1.25, '2025-04-20'),\n  (11, 1, 'Mug', 1, 9.5, '2025-05-03'),\n  (12, 3, 'Notebook', 2, 4.5, '2025-05-19');\nCREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER, dept TEXT, salary INTEGER);\nINSERT INTO employees VALUES\n  (1, 'Rosa', NULL, 'exec', 150),\n  (2, 'Sam', 1, 'eng', 120),\n  (3, 'Tia', 1, 'ops', 95),\n  (4, 'Uma', 2, 'eng', 105),\n  (5, 'Vic', 2, 'eng', 98),\n  (6, 'Wes', 3, 'ops', 70),\n  (7, 'Xia', 3, 'ops', 72),\n  (8, 'Yan', 2, 'eng', 105);\nCREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance INTEGER);\nINSERT INTO accounts VALUES (1, 'Ana', 100), (2, 'Ben', 50);\n",
  "sections": [
    {
      "id": "select-basics",
      "title": "SELECT basics",
      "blurb": "Choose which columns to look at.",
      "level": "beginner",
      "tutor": [
        "SELECT is how you read data. After SELECT you list the columns you want, and after FROM you name the table. SELECT * means \"all columns\".",
        "Read each row left to right: the code, then what it does. AS gives a column a nicer name in the results, and DISTINCT removes repeated values.",
        "Common mistake: forgetting the FROM. SELECT name alone has no table to read from. Try it on the sheet's practice line: change the column names and see what changes."
      ],
      "tryIt": {
        "code": "SELECT name, city FROM customers LIMIT 3",
        "task": "Swap city for age, then add one more column of your choice."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT * FROM products",
              "desc": "Every column and every row of a table",
              "run": {
                "out": "[[1,\"Notebook\",\"paper\",4.5],[2,\"Pen\",\"paper\",1.25],[3,\"Backpack\",\"bags\",39.0],[4,\"Lamp\",\"home\",24.0],[5,\"Mug\",\"home\",9.5],[6,\"Stapler\",\"paper\",12.0],[7,\"Poster\",\"home\",6.0]]"
              }
            },
            {
              "code": "SELECT name, city FROM customers LIMIT 3",
              "desc": "Pick columns; LIMIT stops after 3 rows",
              "run": {
                "out": "[[\"Ana\",\"Boston\"],[\"Ben\",\"Austin\"],[\"Cleo\",\"Boston\"]]"
              }
            },
            {
              "code": "SELECT name AS customer, age AS years FROM customers LIMIT 3",
              "desc": "Rename columns in the results with AS",
              "run": {
                "out": "[[\"Ana\",31],[\"Ben\",27],[\"Cleo\",45]]"
              }
            },
            {
              "code": "SELECT DISTINCT city FROM customers ORDER BY city",
              "desc": "Each different value once",
              "run": {
                "out": "[[null],[\"Austin\"],[\"Boston\"],[\"Denver\"],[\"Seattle\"]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FROM customers",
              "desc": "How many rows are in the table",
              "run": {
                "out": "[[10]]"
              }
            },
            {
              "code": "SELECT name, price * 2 AS double_price FROM products LIMIT 3",
              "desc": "Do math on a column",
              "run": {
                "out": "[[\"Notebook\",9.0],[\"Pen\",2.5],[\"Backpack\",78.0]]"
              }
            },
            {
              "code": "SELECT 'Hello' AS greeting, 6 * 7 AS answer",
              "desc": "SELECT can work without any table",
              "run": {
                "out": "[[\"Hello\",42]]"
              }
            },
            {
              "code": "SELECT name || ' from ' || city FROM customers LIMIT 2",
              "desc": "Glue text together with ||",
              "run": {
                "out": "[[\"Ana from Boston\"],[\"Ben from Austin\"]]"
              }
            },
            {
              "code": "-- this line is a comment\nSELECT 1 + 1",
              "desc": "Anything after -- is ignored by the database",
              "run": {
                "out": "[[2]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "filtering",
      "title": "Filtering with WHERE",
      "blurb": "Keep only the rows that match a test.",
      "level": "beginner",
      "tutor": [
        "WHERE is a filter: only rows where the test is true come back. You can combine tests with AND, OR and NOT, and use parentheses to be clear about the order.",
        "Handy shortcuts: IN checks a list, BETWEEN checks a range (both ends included), and LIKE matches patterns where % means any text and _ means one character.",
        "The big gotcha is NULL, which means \"unknown\". Nothing equals NULL, not even NULL, so email = NULL never matches. Use IS NULL instead. Also, a test on a NULL value is never true, so those rows drop out of NOT tests too.",
        "Heads up: in SQLite LIKE ignores upper and lower case. In PostgreSQL it does not (use ILIKE there)."
      ],
      "tryIt": {
        "code": "SELECT name, age FROM customers WHERE age >= 40",
        "task": "Change it to find customers under 30 who live in Austin."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT name FROM customers WHERE city = 'Boston'",
              "desc": "Rows where the text matches exactly",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Fay\"]]"
              }
            },
            {
              "code": "SELECT name, age FROM customers WHERE age >= 40",
              "desc": "Compare numbers: = <> < > <= >=",
              "run": {
                "out": "[[\"Cleo\",45],[\"Gus\",52],[\"Ivy\",41]]"
              }
            },
            {
              "code": "SELECT name, age FROM customers WHERE city = 'Austin' AND age < 30",
              "desc": "AND: both tests must be true",
              "run": {
                "out": "[[\"Ben\",27],[\"Eli\",22]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE city = 'Denver' OR age > 50",
              "desc": "OR: either test can be true",
              "run": {
                "out": "[[\"Dev\"],[\"Gus\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers\nWHERE (city = 'Boston' OR city = 'Austin') AND age > 30\nORDER BY name",
              "desc": "Parentheses control the order",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Ivy\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE city IN ('Boston', 'Denver')",
              "desc": "IN: matches any value in a list",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Dev\"],[\"Fay\"],[\"Gus\"]]"
              }
            },
            {
              "code": "SELECT name, age FROM customers WHERE age BETWEEN 25 AND 35",
              "desc": "BETWEEN includes both ends",
              "run": {
                "out": "[[\"Ana\",31],[\"Ben\",27],[\"Fay\",29],[\"Hana\",34],[\"Jo\",26]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE name LIKE '%a'",
              "desc": "LIKE: % means any text (ends with a)",
              "run": {
                "out": "[[\"Ana\"],[\"Hana\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE name LIKE '_e%'",
              "desc": "_ means exactly one character",
              "run": {
                "out": "[[\"Ben\"],[\"Dev\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE email IS NULL",
              "desc": "Find missing values with IS NULL",
              "run": {
                "out": "[[\"Ben\"],[\"Eli\"],[\"Jo\"]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FROM customers WHERE email IS NOT NULL",
              "desc": "IS NOT NULL: the value is there",
              "run": {
                "out": "[[7]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE email = NULL",
              "desc": "Gotcha: = NULL never matches anything",
              "run": {
                "out": "[]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE NOT city = 'Boston'",
              "desc": "NOT flips a test (NULL cities drop out too)",
              "run": {
                "out": "[[\"Ben\"],[\"Dev\"],[\"Eli\"],[\"Gus\"],[\"Ivy\"],[\"Jo\"]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "sorting-limiting",
      "title": "Sorting and limiting",
      "blurb": "Put rows in order and take just a few.",
      "level": "beginner",
      "tutor": [
        "Without ORDER BY, the database may return rows in any order, so always add it when order matters. ASC is smallest first (the default) and DESC is biggest first.",
        "LIMIT says how many rows to return and OFFSET says how many to skip first. LIMIT 10 OFFSET 20 is page 3 of a list with 10 per page. You can also sort by several columns: the second one breaks ties.",
        "Common mistake: putting ORDER BY before WHERE. The order is always SELECT, FROM, WHERE, ORDER BY, LIMIT. Try sorting customers by age, youngest first, then flip it."
      ],
      "tryIt": {
        "code": "SELECT name, age FROM customers ORDER BY age DESC LIMIT 3",
        "task": "Show the 3 youngest customers instead."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT name, age FROM customers ORDER BY age",
              "desc": "Smallest first (ASC is the default)",
              "run": {
                "out": "[[\"Eli\",22],[\"Jo\",26],[\"Ben\",27],[\"Fay\",29],[\"Ana\",31],[\"Hana\",34],[\"Dev\",38],[\"Ivy\",41],[\"Cleo\",45],[\"Gus\",52]]"
              }
            },
            {
              "code": "SELECT name, age FROM customers ORDER BY age DESC LIMIT 3",
              "desc": "Biggest first, then keep only 3",
              "run": {
                "out": "[[\"Gus\",52],[\"Cleo\",45],[\"Ivy\",41]]"
              }
            },
            {
              "code": "SELECT name, city, age FROM customers ORDER BY city, age DESC",
              "desc": "Sort by one column, then break ties",
              "run": {
                "out": "[[\"Hana\",null,34],[\"Ivy\",\"Austin\",41],[\"Ben\",\"Austin\",27],[\"Eli\",\"Austin\",22],[\"Cleo\",\"Boston\",45],[\"Ana\",\"Boston\",31],[\"Fay\",\"Boston\",29],[\"Gus\",\"Denver\",52],[\"Dev\",\"Denver\",38],[\"Jo\",\"Seattle\",26]]"
              }
            },
            {
              "code": "SELECT id, name FROM customers ORDER BY id LIMIT 3 OFFSET 3",
              "desc": "Skip 3 rows, take 3: page two",
              "run": {
                "out": "[[4,\"Dev\"],[5,\"Eli\"],[6,\"Fay\"]]"
              }
            },
            {
              "code": "SELECT name, price FROM products ORDER BY price DESC LIMIT 1",
              "desc": "The single most expensive product",
              "run": {
                "out": "[[\"Backpack\",39.0]]"
              }
            },
            {
              "code": "SELECT name FROM products ORDER BY price DESC LIMIT 1 OFFSET 1",
              "desc": "The second most expensive product",
              "run": {
                "out": "[[\"Lamp\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers ORDER BY LENGTH(name), name",
              "desc": "Sort by a calculated value",
              "run": {
                "out": "[[\"Jo\"],[\"Ana\"],[\"Ben\"],[\"Dev\"],[\"Eli\"],[\"Fay\"],[\"Gus\"],[\"Ivy\"],[\"Cleo\"],[\"Hana\"]]"
              }
            },
            {
              "code": "SELECT name, city FROM customers ORDER BY city NULLS LAST, name LIMIT 4",
              "desc": "Push NULLs to the end",
              "run": {
                "out": "[[\"Ben\",\"Austin\"],[\"Eli\",\"Austin\"],[\"Ivy\",\"Austin\"],[\"Ana\",\"Boston\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers ORDER BY RANDOM() LIMIT 1",
              "desc": "A random row (different every time)",
              "noRun": "gives a different answer every run"
            }
          ]
        }
      ]
    },
    {
      "id": "functions",
      "title": "Handy functions",
      "blurb": "Built-in helpers for text, numbers, dates and missing values.",
      "level": "beginner",
      "tutor": [
        "Functions take a value in and give a new value back. Put them in SELECT to reshape what you see, or in WHERE to filter on the result.",
        "CASE is SQL's if/else, and COALESCE picks the first value that is not NULL. Both are great for tidying messy data.",
        "Function names differ between databases: SUBSTR is SUBSTRING in PostgreSQL, and dates use strftime in SQLite but to_char or date_trunc in PostgreSQL. The ideas are the same everywhere. Try wrapping a column in UPPER and see what happens."
      ],
      "tryIt": {
        "code": "SELECT UPPER(name), LENGTH(name) FROM customers LIMIT 3",
        "task": "Show each name in lowercase together with its first letter (use SUBSTR)."
      },
      "tables": [
        {
          "title": "Text",
          "rows": [
            {
              "code": "SELECT UPPER(name), LOWER(city) FROM customers WHERE id = 1",
              "desc": "Change the case of text",
              "run": {
                "out": "[[\"ANA\",\"boston\"]]"
              }
            },
            {
              "code": "SELECT LENGTH('database')",
              "desc": "How many characters",
              "run": {
                "out": "[[8]]"
              }
            },
            {
              "code": "SELECT SUBSTR('database', 1, 4)",
              "desc": "Part of a string: start at 1, take 4",
              "run": {
                "out": "[[\"data\"]]"
              }
            },
            {
              "code": "SELECT REPLACE('a-b-c', '-', '/')",
              "desc": "Swap one piece of text for another",
              "run": {
                "out": "[[\"a/b/c\"]]"
              }
            },
            {
              "code": "SELECT TRIM('  hi  ')",
              "desc": "Remove spaces from both ends",
              "run": {
                "out": "[[\"hi\"]]"
              }
            },
            {
              "code": "SELECT INSTR('hello world', 'world')",
              "desc": "Where does the text start? (1-based)",
              "run": {
                "out": "[[7]]"
              }
            },
            {
              "code": "SELECT printf('%s bought %d items', 'Ana', 3)",
              "desc": "Build text from placeholders (printf)",
              "run": {
                "out": "[[\"Ana bought 3 items\"]]"
              }
            },
            {
              "code": "SELECT printf('%05.1f|%-6s|', 3.14159, 'ab')",
              "desc": "Pad and format numbers and text",
              "run": {
                "out": "[[\"003.1|ab    |\"]]"
              }
            },
            {
              "code": "SELECT SUBSTR('database', -4)",
              "desc": "A negative start counts from the end",
              "run": {
                "out": "[[\"base\"]]"
              }
            },
            {
              "code": "SELECT IIF(5 > 3, 'yes', 'no')",
              "desc": "A short if / else in one expression",
              "run": {
                "out": "[[\"yes\"]]"
              }
            },
            {
              "code": "SELECT ROUND(2.5), ROUND(-2.5), ROUND(3.456, 1)",
              "desc": "ROUND halves away from zero",
              "run": {
                "out": "[[3.0,-3.0,3.5]]"
              }
            },
            {
              "code": "SELECT 'Ana' LIKE 'ana', 'Ana' GLOB 'ana', 'Ana' GLOB 'A*'",
              "desc": "LIKE ignores case, GLOB does not",
              "run": {
                "out": "[[1,0,1]]"
              }
            },
            {
              "code": "SELECT unicode('A'), char(72, 105)",
              "desc": "Letter code in, text out",
              "run": {
                "out": "[[65,\"Hi\"]]"
              }
            },
            {
              "code": "SELECT LTRIM('xxhixx', 'x'), RTRIM('xxhixx', 'x')",
              "desc": "Trim chosen characters from one side",
              "run": {
                "out": "[[\"hixx\",\"xxhi\"]]"
              }
            },
            {
              "code": "SELECT UPPER(SUBSTR('mARY', 1, 1)) || LOWER(SUBSTR('mARY', 2))",
              "desc": "Capitalise a name",
              "run": {
                "out": "[[\"Mary\"]]"
              }
            },
            {
              "code": "SELECT SUBSTR(email, INSTR(email, '@') + 1) FROM customers WHERE id = 1",
              "desc": "Cut out the part after the @",
              "run": {
                "out": "[[\"example.com\"]]"
              }
            },
            {
              "code": "SELECT * FROM (VALUES (1, 'a'), (2, 'b'))",
              "desc": "Write a tiny table right inside a query",
              "run": {
                "out": "[[1,\"a\"],[2,\"b\"]]"
              }
            }
          ]
        },
        {
          "title": "Numbers and types",
          "rows": [
            {
              "code": "SELECT ROUND(3.14159, 2), ABS(-5)",
              "desc": "Round to 2 decimals; drop the minus sign",
              "run": {
                "out": "[[3.14,5]]"
              }
            },
            {
              "code": "SELECT 17 / 5, 17 % 5, 17 / 5.0",
              "desc": "Whole-number divide, remainder, decimal divide",
              "run": {
                "out": "[[3,2,3.4]]"
              }
            },
            {
              "code": "SELECT MAX(3, 9, 5), MIN(3, 9, 5)",
              "desc": "Biggest/smallest of values (PostgreSQL: GREATEST)",
              "run": {
                "out": "[[9,3]]"
              }
            },
            {
              "code": "SELECT CAST('42' AS INTEGER) + 1, CAST(7 AS TEXT) || '!'",
              "desc": "Convert between types with CAST",
              "run": {
                "out": "[[43,\"7!\"]]"
              }
            }
          ]
        },
        {
          "title": "Decisions and missing values",
          "rows": [
            {
              "code": "SELECT name,\n  CASE WHEN age < 30 THEN 'young'\n       WHEN age < 45 THEN 'mid'\n       ELSE 'senior' END AS band\nFROM customers WHERE id <= 3",
              "desc": "CASE is SQL's if / else if / else",
              "run": {
                "out": "[[\"Ana\",\"mid\"],[\"Ben\",\"young\"],[\"Cleo\",\"senior\"]]"
              }
            },
            {
              "code": "SELECT name, COALESCE(email, 'no email') FROM customers WHERE id IN (2, 3)",
              "desc": "First value that is not NULL",
              "run": {
                "out": "[[\"Ben\",\"no email\"],[\"Cleo\",\"cleo@example.com\"]]"
              }
            },
            {
              "code": "SELECT 10 / NULLIF(0, 0)",
              "desc": "NULLIF turns a value into NULL (avoids divide by 0)",
              "run": {
                "out": "[[null]]"
              }
            }
          ]
        },
        {
          "title": "Dates",
          "rows": [
            {
              "code": "SELECT date('2025-01-31', '+1 day')",
              "desc": "Add to a date",
              "run": {
                "out": "[[\"2025-02-01\"]]"
              }
            },
            {
              "code": "SELECT strftime('%Y-%m', '2025-03-09')",
              "desc": "Format a date as year-month",
              "run": {
                "out": "[[\"2025-03\"]]"
              }
            },
            {
              "code": "SELECT julianday('2025-03-01') - julianday('2025-02-01')",
              "desc": "Days between two dates",
              "run": {
                "out": "[[28.0]]"
              }
            },
            {
              "code": "SELECT date('now')",
              "desc": "Today's date",
              "noRun": "depends on the day you run it"
            }
          ]
        }
      ]
    },
    {
      "id": "modifying-data",
      "title": "Adding, changing and deleting rows",
      "blurb": "INSERT, UPDATE and DELETE change what is in the table.",
      "level": "beginner",
      "tutor": [
        "SELECT only looks. These three change data: INSERT adds rows, UPDATE changes existing rows, and DELETE removes rows. Each example here is followed by a SELECT so you can see the effect.",
        "The most important habit: UPDATE and DELETE need a WHERE. Without one they hit every row in the table, and there is no undo button unless you used a transaction.",
        "Tip: before you UPDATE or DELETE, write the same WHERE on a SELECT first to see exactly which rows you are about to touch. Try that on the sheet's practice line."
      ],
      "tryIt": {
        "code": "UPDATE customers SET city = 'Miami' WHERE id = 2;\nSELECT name, city FROM customers WHERE id = 2",
        "task": "Change Ben's age to 30 and select it back to check."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "INSERT INTO customers (id, name, city, age) VALUES (11, 'Kit', 'Miami', 24);\nSELECT name, city FROM customers WHERE id = 11",
              "desc": "Add one row",
              "run": {
                "out": "[[\"Kit\",\"Miami\"]]"
              }
            },
            {
              "code": "INSERT INTO products (name, category, price)\nVALUES ('Eraser', 'paper', 0.75), ('Tape', 'paper', 2.5);\nSELECT COUNT(*) FROM products",
              "desc": "Add several rows at once",
              "run": {
                "out": "[[9]]"
              }
            },
            {
              "code": "UPDATE customers SET city = 'Miami' WHERE id = 2;\nSELECT name, city FROM customers WHERE id = 2",
              "desc": "Change a value in one row",
              "run": {
                "out": "[[\"Ben\",\"Miami\"]]"
              }
            },
            {
              "code": "UPDATE products SET price = price * 1.1, category = 'office'\nWHERE name = 'Stapler';\nSELECT name, category, ROUND(price, 2) FROM products WHERE name = 'Stapler'",
              "desc": "Change several columns at once",
              "run": {
                "out": "[[\"Stapler\",\"office\",13.2]]"
              }
            },
            {
              "code": "DELETE FROM customers WHERE id = 10;\nSELECT COUNT(*) FROM customers",
              "desc": "Remove rows that match",
              "run": {
                "out": "[[9]]"
              }
            },
            {
              "code": "DELETE FROM orders WHERE ordered_on < '2025-03-01';\nSELECT COUNT(*) FROM orders",
              "desc": "Remove rows by a condition",
              "run": {
                "out": "[[8]]"
              }
            },
            {
              "code": "UPDATE customers SET age = 0",
              "desc": "No WHERE changes EVERY row. Careful!",
              "noRun": "a teaching example: it would overwrite every age"
            },
            {
              "code": "INSERT INTO customers\nSELECT id + 100, name, city, age, email FROM customers WHERE city = 'Denver';\nSELECT COUNT(*) FROM customers",
              "desc": "Copy rows from a query into a table",
              "run": {
                "out": "[[12]]"
              }
            },
            {
              "code": "INSERT INTO products (id, name, category, price) VALUES (1, 'Notebook', 'paper', 5.0)\nON CONFLICT (id) DO UPDATE SET price = excluded.price;\nSELECT price FROM products WHERE id = 1",
              "desc": "Upsert: insert, or update if it exists",
              "run": {
                "out": "[[5.0]]"
              }
            },
            {
              "code": "UPDATE customers SET age = age + 1 WHERE id = 1 RETURNING name, age",
              "desc": "RETURNING shows the changed rows",
              "run": {
                "out": "[[\"Ana\",32]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "aggregates",
      "title": "Counting, totals and GROUP BY",
      "blurb": "Squash many rows into one answer, or one answer per group.",
      "level": "medium",
      "tutor": [
        "Aggregate functions take many rows and give one value: COUNT, SUM, AVG, MIN and MAX. Without GROUP BY you get one answer for the whole table.",
        "GROUP BY makes one answer per group, like one count per city. The rule: every column in SELECT must either be in GROUP BY or be inside an aggregate function.",
        "WHERE filters rows before grouping; HAVING filters the groups after. COUNT(*) counts rows but COUNT(email) skips NULLs. Try grouping orders by product and adding up qty."
      ],
      "tryIt": {
        "code": "SELECT product, SUM(qty) AS units FROM orders GROUP BY product ORDER BY units DESC",
        "task": "Count how many orders each customer_id made instead."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT COUNT(*), COUNT(email) FROM customers",
              "desc": "COUNT(*) counts rows, COUNT(col) skips NULLs",
              "run": {
                "out": "[[10,7]]"
              }
            },
            {
              "code": "SELECT SUM(qty), ROUND(AVG(price), 2), MIN(price), MAX(price) FROM orders",
              "desc": "Total, average, smallest, largest",
              "run": {
                "out": "[[33,11.96,1.25,39.0]]"
              }
            },
            {
              "code": "SELECT SUM(qty * price) AS revenue FROM orders",
              "desc": "Add up a calculated value",
              "run": {
                "out": "[[223.5]]"
              }
            },
            {
              "code": "SELECT COUNT(DISTINCT city) FROM customers",
              "desc": "How many different cities",
              "run": {
                "out": "[[4]]"
              }
            },
            {
              "code": "SELECT city, COUNT(*) FROM customers GROUP BY city ORDER BY city",
              "desc": "One count per city (NULL gets its own group)",
              "run": {
                "out": "[[null,1],[\"Austin\",3],[\"Boston\",3],[\"Denver\",2],[\"Seattle\",1]]"
              }
            },
            {
              "code": "SELECT product, SUM(qty) AS units FROM orders\nGROUP BY product\nORDER BY units DESC, product",
              "desc": "Total units per product, best first",
              "run": {
                "out": "[[\"Pen\",14],[\"Notebook\",10],[\"Mug\",4],[\"Lamp\",3],[\"Backpack\",1],[\"Stapler\",1]]"
              }
            },
            {
              "code": "SELECT customer_id, COUNT(*) FROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY customer_id",
              "desc": "HAVING filters groups after counting",
              "run": {
                "out": "[[1,3],[3,3],[6,2]]"
              }
            },
            {
              "code": "SELECT city, ROUND(AVG(age), 1) FROM customers\nWHERE age > 25\nGROUP BY city\nHAVING COUNT(*) > 1\nORDER BY city",
              "desc": "WHERE filters rows, HAVING filters groups",
              "run": {
                "out": "[[\"Austin\",34.0],[\"Boston\",35.0],[\"Denver\",45.0]]"
              }
            },
            {
              "code": "SELECT strftime('%m', ordered_on) AS month, SUM(qty * price) AS revenue\nFROM orders GROUP BY month ORDER BY month",
              "desc": "Revenue per month",
              "run": {
                "out": "[[\"01\",37.5],[\"02\",51.5],[\"03\",51.0],[\"04\",65.0],[\"05\",18.5]]"
              }
            },
            {
              "code": "SELECT MAX(price) - MIN(price) AS spread FROM products",
              "desc": "Math on two aggregates",
              "run": {
                "out": "[[37.75]]"
              }
            },
            {
              "code": "SELECT group_concat(name, ', ') FROM customers WHERE city = 'Boston'",
              "desc": "Join values into one text (PostgreSQL: string_agg)",
              "run": {
                "out": "[[\"Ana, Cleo, Fay\"]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "joins",
      "title": "Joining tables together",
      "blurb": "Combine rows from two or more tables using a shared column.",
      "level": "medium",
      "tutor": [
        "Real data is split across tables: customers in one, orders in another. A JOIN stitches them together using a shared column, here orders.customer_id matching customers.id. The ON part says which columns match.",
        "INNER JOIN (or just JOIN) keeps only rows that match on both sides. LEFT JOIN keeps every row from the left table, filling in NULL when there is no match, which is how you find customers with no orders.",
        "Give tables short aliases (customers c) so you can write c.name instead of customers.name. Common mistake: forgetting the ON, which pairs every row with every other row. Try listing each customer with their order count."
      ],
      "tryIt": {
        "code": "SELECT c.name, o.product FROM customers c JOIN orders o ON o.customer_id = c.id LIMIT 5",
        "task": "Add o.qty to the columns and sort by o.id."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT c.name, o.product, o.qty\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nORDER BY o.id LIMIT 4",
              "desc": "INNER JOIN: only customers that have orders",
              "run": {
                "out": "[[\"Ana\",\"Notebook\",3],[\"Ana\",\"Lamp\",1],[\"Ben\",\"Pen\",10],[\"Cleo\",\"Backpack\",1]]"
              }
            },
            {
              "code": "SELECT c.name, COUNT(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id ORDER BY c.id",
              "desc": "LEFT JOIN keeps customers with zero orders",
              "run": {
                "out": "[[\"Ana\",3],[\"Ben\",1],[\"Cleo\",3],[\"Dev\",1],[\"Eli\",0],[\"Fay\",2],[\"Gus\",1],[\"Hana\",0],[\"Ivy\",1],[\"Jo\",0]]"
              }
            },
            {
              "code": "SELECT c.name FROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL\nORDER BY c.name",
              "desc": "Customers who never ordered",
              "run": {
                "out": "[[\"Eli\"],[\"Hana\"],[\"Jo\"]]"
              }
            },
            {
              "code": "SELECT o.id, p.category FROM orders o\nJOIN products p ON p.name = o.product\nWHERE o.id <= 3 ORDER BY o.id",
              "desc": "Join on any matching columns",
              "run": {
                "out": "[[1,\"paper\"],[2,\"home\"],[3,\"paper\"]]"
              }
            },
            {
              "code": "SELECT c.name, p.category, o.qty\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nJOIN products p ON p.name = o.product\nWHERE p.category = 'home' ORDER BY o.id",
              "desc": "Chain several joins",
              "run": {
                "out": "[[\"Ana\",\"home\",1],[\"Cleo\",\"home\",2],[\"Fay\",\"home\",1],[\"Gus\",\"home\",2],[\"Ana\",\"home\",1]]"
              }
            },
            {
              "code": "SELECT c.city, SUM(o.qty * o.price) AS spent\nFROM customers c JOIN orders o ON o.customer_id = c.id\nGROUP BY c.city ORDER BY spent DESC",
              "desc": "Join, then group: spending per city",
              "run": {
                "out": "[[\"Boston\",135.5],[\"Denver\",70.5],[\"Austin\",17.5]]"
              }
            },
            {
              "code": "SELECT e.name AS employee, m.name AS boss\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.id\nORDER BY e.id",
              "desc": "Self join: a table joined to itself",
              "run": {
                "out": "[[\"Rosa\",null],[\"Sam\",\"Rosa\"],[\"Tia\",\"Rosa\"],[\"Uma\",\"Sam\"],[\"Vic\",\"Sam\"],[\"Wes\",\"Tia\"],[\"Xia\",\"Tia\"],[\"Yan\",\"Sam\"]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FROM customers CROSS JOIN products",
              "desc": "CROSS JOIN pairs every row with every row",
              "run": {
                "out": "[[70]]"
              }
            },
            {
              "code": "SELECT c.name, o.product FROM customers c, orders o\nWHERE c.id = o.customer_id AND o.id = 1",
              "desc": "Old comma style (prefer JOIN ... ON)",
              "run": {
                "out": "[[\"Ana\",\"Notebook\"]]"
              }
            },
            {
              "code": "SELECT p.name, o.id FROM orders o\nRIGHT JOIN products p ON p.name = o.product\nWHERE o.id IS NULL ORDER BY p.name",
              "desc": "RIGHT JOIN keeps every row of the right table",
              "run": {
                "out": "[[\"Poster\",null]]"
              }
            },
            {
              "code": "SELECT c.name, o.id FROM customers c\nFULL OUTER JOIN orders o ON o.customer_id = c.id\nWHERE c.id IS NULL OR o.id IS NULL ORDER BY c.name",
              "desc": "FULL JOIN keeps unmatched rows from both sides",
              "run": {
                "out": "[[\"Eli\",null],[\"Hana\",null],[\"Jo\",null]]"
              }
            },
            {
              "code": "SELECT name, qty FROM customers\nJOIN (SELECT customer_id AS id, qty FROM orders) USING (id)\nWHERE qty >= 5 ORDER BY name",
              "desc": "USING joins on a column with the same name",
              "run": {
                "out": "[[\"Ben\",10],[\"Dev\",5]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FROM (SELECT id, name FROM customers)\nNATURAL JOIN (SELECT id, city FROM customers)",
              "desc": "NATURAL JOIN matches every shared column name",
              "run": {
                "out": "[[10]]"
              }
            },
            {
              "code": "SELECT name FROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)\nORDER BY name",
              "desc": "Anti-join: rows with no match in the other table",
              "run": {
                "out": "[[\"Eli\"],[\"Hana\"],[\"Jo\"]]"
              }
            },
            {
              "code": "SELECT p.category, COUNT(*) AS lines, SUM(o.qty) AS units\nFROM orders o JOIN products p ON p.name = o.product\nGROUP BY p.category ORDER BY p.category",
              "desc": "Join first, then group the result",
              "run": {
                "out": "[[\"bags\",1,1],[\"home\",5,7],[\"paper\",6,25]]"
              }
            },
            {
              "code": "SELECT c.name, COUNT(o.id) AS big_orders FROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id AND o.qty >= 2\nWHERE c.id <= 4 GROUP BY c.id ORDER BY c.id",
              "desc": "A test in ON keeps the LEFT JOIN's unmatched rows",
              "run": {
                "out": "[[\"Ana\",1],[\"Ben\",1],[\"Cleo\",2],[\"Dev\",1]]"
              }
            },
            {
              "code": "SELECT a.name, b.name FROM employees a\nJOIN employees b ON a.dept = b.dept AND a.id < b.id\nWHERE a.dept = 'ops' ORDER BY a.id, b.id",
              "desc": "Self join: every pair inside one group",
              "run": {
                "out": "[[\"Tia\",\"Wes\"],[\"Tia\",\"Xia\"],[\"Wes\",\"Xia\"]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "combining",
      "title": "Combining queries",
      "blurb": "Stack the results of two queries on top of each other.",
      "level": "medium",
      "tutor": [
        "UNION glues two SELECTs together into one list. Both must have the same number of columns, with compatible types, and the column names come from the first query.",
        "UNION removes duplicate rows; UNION ALL keeps them (and is faster). INTERSECT keeps only rows found in both queries, and EXCEPT keeps rows from the first that are not in the second.",
        "ORDER BY goes once at the very end and sorts the combined result. Try finding customers who are in Boston or older than 50."
      ],
      "tryIt": {
        "code": "SELECT name FROM customers WHERE city = 'Boston'\nUNION\nSELECT name FROM customers WHERE age > 50\nORDER BY name",
        "task": "Switch UNION to UNION ALL. Do any rows repeat?"
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT name FROM customers WHERE city = 'Boston'\nUNION\nSELECT name FROM customers WHERE age > 50\nORDER BY name",
              "desc": "UNION: combined list with no repeats",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Fay\"],[\"Gus\"]]"
              }
            },
            {
              "code": "SELECT city FROM customers WHERE id <= 2\nUNION ALL\nSELECT city FROM customers WHERE id = 2",
              "desc": "UNION ALL keeps repeated rows",
              "run": {
                "out": "[[\"Boston\"],[\"Austin\"],[\"Austin\"]]"
              }
            },
            {
              "code": "SELECT customer_id FROM orders\nINTERSECT\nSELECT id FROM customers WHERE city = 'Boston'\nORDER BY 1",
              "desc": "INTERSECT: rows found in both",
              "run": {
                "out": "[[1],[3],[6]]"
              }
            },
            {
              "code": "SELECT id FROM customers\nEXCEPT\nSELECT customer_id FROM orders\nORDER BY 1",
              "desc": "EXCEPT: in the first but not the second",
              "run": {
                "out": "[[5],[8],[10]]"
              }
            },
            {
              "code": "SELECT name, 'customer' AS kind FROM customers WHERE id = 1\nUNION ALL\nSELECT name, 'product' FROM products WHERE id = 1",
              "desc": "Add a label column to tell sources apart",
              "run": {
                "out": "[[\"Ana\",\"customer\"],[\"Notebook\",\"product\"]]"
              }
            },
            {
              "code": "SELECT product FROM orders WHERE qty >= 5\nUNION\nSELECT name FROM products WHERE price > 30\nORDER BY 1",
              "desc": "Mix different tables if columns line up",
              "run": {
                "out": "[[\"Backpack\"],[\"Notebook\"],[\"Pen\"]]"
              }
            },
            {
              "code": "SELECT 'low' AS tier, name FROM products WHERE price < 5\nUNION ALL\nSELECT 'high', name FROM products WHERE price >= 25",
              "desc": "Build one report from two rules",
              "run": {
                "out": "[[\"low\",\"Notebook\"],[\"low\",\"Pen\"],[\"high\",\"Backpack\"]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FROM (\n  SELECT city FROM customers UNION SELECT city FROM customers)",
              "desc": "UNION removes duplicates",
              "run": {
                "out": "[[5]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FROM (\n  SELECT city FROM customers UNION ALL SELECT city FROM customers)",
              "desc": "UNION ALL keeps every row (and is faster)",
              "run": {
                "out": "[[20]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE city = 'Boston'\nEXCEPT\nSELECT name FROM customers WHERE age > 30\nORDER BY name",
              "desc": "EXCEPT: in the first query but not the second",
              "run": {
                "out": "[[\"Fay\"]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "creating-tables",
      "title": "Creating and changing tables",
      "blurb": "Design the shape of your data with types and rules.",
      "level": "medium",
      "tutor": [
        "CREATE TABLE defines the columns and what kind of data each holds. Rules called constraints keep the data clean: PRIMARY KEY is a unique id, NOT NULL forbids blanks, UNIQUE forbids duplicates, DEFAULT fills in a value, and CHECK enforces your own rule.",
        "A FOREIGN KEY says a column must match a row in another table, like an order must belong to a real customer. ALTER TABLE changes a table later and DROP TABLE deletes it for good.",
        "SQLite is relaxed about types, while PostgreSQL has many strict ones (INTEGER, NUMERIC, VARCHAR, BOOLEAN, TIMESTAMP). Mistake to avoid: DROP TABLE has no confirmation. Try creating a small table of your own."
      ],
      "tryIt": {
        "code": "CREATE TABLE pets (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  species TEXT DEFAULT 'dog'\n);\nSELECT COUNT(*) FROM pets",
        "task": "Add an age INTEGER column and a CHECK that age is never negative."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "CREATE TABLE pets (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  species TEXT DEFAULT 'dog',\n  age INTEGER\n);\nSELECT COUNT(*) FROM pets",
              "desc": "A table with a key, NOT NULL and a DEFAULT",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "CREATE TABLE IF NOT EXISTS tags (name TEXT UNIQUE);\nSELECT COUNT(*) FROM tags",
              "desc": "UNIQUE blocks duplicates; IF NOT EXISTS is safe to re-run",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "CREATE TABLE reviews (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES customers(id),\n  stars INTEGER CHECK (stars BETWEEN 1 AND 5)\n);\nSELECT COUNT(*) FROM reviews",
              "desc": "FOREIGN KEY (REFERENCES) and CHECK rules",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "CREATE TABLE enrollments (\n  student_id INTEGER,\n  course_id INTEGER,\n  PRIMARY KEY (student_id, course_id)\n);\nSELECT COUNT(*) FROM enrollments",
              "desc": "A key made of two columns together",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "ALTER TABLE customers ADD COLUMN vip INTEGER DEFAULT 0;\nSELECT name, vip FROM customers WHERE id = 1",
              "desc": "Add a column to an existing table",
              "run": {
                "out": "[[\"Ana\",0]]"
              }
            },
            {
              "code": "ALTER TABLE customers RENAME COLUMN city TO town;\nSELECT town FROM customers WHERE id = 1",
              "desc": "Rename a column",
              "run": {
                "out": "[[\"Boston\"]]"
              }
            },
            {
              "code": "DROP TABLE IF EXISTS orders",
              "desc": "Delete a table and all its rows forever",
              "noRun": "permanently deletes the table"
            },
            {
              "code": "INSERT INTO customers (id, name) VALUES (1, 'Dupe')",
              "desc": "Fails: id 1 already exists (PRIMARY KEY)",
              "noRun": "fails on purpose: it breaks the PRIMARY KEY rule"
            },
            {
              "code": "CREATE VIEW boston_customers AS\nSELECT id, name FROM customers WHERE city = 'Boston';\nSELECT COUNT(*) FROM boston_customers",
              "desc": "A view is a saved query you can SELECT from",
              "run": {
                "out": "[[3]]"
              }
            },
            {
              "code": "SELECT typeof(1), typeof(2.5), typeof('hi'), typeof(NULL)",
              "desc": "SQLite's basic types (PostgreSQL has many more)",
              "run": {
                "out": "[[\"integer\",\"real\",\"text\",\"null\"]]"
              }
            },
            {
              "code": "PRAGMA table_info(products)",
              "desc": "List a table's columns (PostgreSQL: \\d products)",
              "run": {
                "out": "[[0,\"id\",\"INTEGER\",0,null,1],[1,\"name\",\"TEXT\",0,null,0],[2,\"category\",\"TEXT\",0,null,0],[3,\"price\",\"REAL\",0,null,0]]"
              }
            },
            {
              "code": "PRAGMA foreign_keys = ON;\nPRAGMA foreign_keys",
              "desc": "SQLite needs foreign keys switched on each time",
              "run": {
                "out": "[[1]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "views-constraints",
      "title": "Views, constraints and data types",
      "level": "medium",
      "blurb": "Save a query as a view, let the database refuse bad data, and know how values are stored.",
      "tutor": [
        "A view is a saved SELECT with a name. You query it like a table, but it always shows fresh results. Views are perfect for a report you run again and again.",
        "Constraints are rules the database enforces for you: NOT NULL, UNIQUE, CHECK, and FOREIGN KEY with ON DELETE CASCADE. Real data is messy, so letting the database say no is much safer than hoping every app remembers the rules.",
        "Common mistake: expecting a foreign key to protect you in SQLite without turning it on. Run PRAGMA foreign_keys = ON first. (The rows below use INSERT OR IGNORE so the example can show a rejected row without stopping.)",
        "Try it: create a table with a CHECK on a column, insert one good row and one bad row with INSERT OR IGNORE, then count the rows."
      ],
      "tryIt": {
        "code": "CREATE TABLE temps (c INTEGER CHECK (c >= -273));\nINSERT OR IGNORE INTO temps VALUES (-300);\nINSERT INTO temps VALUES (20);\nSELECT COUNT(*) FROM temps",
        "task": "Change the CHECK so only values from 0 to 100 are allowed, then try inserting 150."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "CREATE VIEW order_totals AS\n  SELECT customer_id, SUM(qty * price) AS spent FROM orders GROUP BY customer_id;\nSELECT * FROM order_totals ORDER BY spent DESC LIMIT 2",
              "desc": "A view is a saved query you can SELECT from",
              "run": {
                "out": "[[3,67.0],[7,48.0]]"
              }
            },
            {
              "code": "CREATE VIEW tmp_v AS SELECT 1 AS n;\nDROP VIEW tmp_v;\nSELECT COUNT(*) FROM sqlite_master WHERE type = 'view'",
              "desc": "DROP VIEW removes it (the data is untouched)",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "CREATE TABLE temps (c INTEGER CHECK (c >= -273));\nINSERT OR IGNORE INTO temps VALUES (-300);\nINSERT INTO temps VALUES (20);\nSELECT COUNT(*) FROM temps",
              "desc": "CHECK rejects values that break a rule",
              "run": {
                "out": "[[1]]"
              }
            },
            {
              "code": "CREATE TABLE seats (r INTEGER, n INTEGER, UNIQUE (r, n));\nINSERT INTO seats VALUES (1, 1);\nINSERT OR IGNORE INTO seats VALUES (1, 1);\nSELECT COUNT(*) FROM seats",
              "desc": "UNIQUE on two columns: the pair must be new",
              "run": {
                "out": "[[1]]"
              }
            },
            {
              "code": "PRAGMA foreign_keys = ON;\nCREATE TABLE parent (id INTEGER PRIMARY KEY);\nCREATE TABLE child (id INTEGER PRIMARY KEY, parent_id INTEGER REFERENCES parent(id) ON DELETE CASCADE);\nINSERT INTO parent VALUES (1);\nINSERT INTO child VALUES (1, 1), (2, 1);\nDELETE FROM parent WHERE id = 1;\nSELECT COUNT(*) FROM child",
              "desc": "ON DELETE CASCADE removes the child rows too",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT NOT NULL);\nINSERT OR IGNORE INTO notes (body) VALUES (NULL);\nSELECT COUNT(*) FROM notes",
              "desc": "NOT NULL refuses a missing value",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "ALTER TABLE customers RENAME TO clients;\nSELECT COUNT(*) FROM clients",
              "desc": "Rename a whole table",
              "run": {
                "out": "[[10]]"
              }
            },
            {
              "code": "ALTER TABLE customers DROP COLUMN email;\nSELECT COUNT(*) FROM pragma_table_info('customers')",
              "desc": "Drop a column you no longer need",
              "run": {
                "out": "[[4]]"
              }
            },
            {
              "code": "CREATE TABLE items (id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT);\nINSERT INTO items (label) VALUES ('a'), ('b');\nSELECT last_insert_rowid()",
              "desc": "AUTOINCREMENT ids and the last id handed out",
              "run": {
                "out": "[[2]]"
              }
            },
            {
              "code": "CREATE TABLE lines (qty INTEGER, price REAL, total REAL GENERATED ALWAYS AS (qty * price) STORED);\nINSERT INTO lines (qty, price) VALUES (3, 2.5);\nSELECT total FROM lines",
              "desc": "A generated column is calculated for you",
              "run": {
                "out": "[[7.5]]"
              }
            },
            {
              "code": "CREATE TABLE strict_t (n INTEGER) STRICT;\nSELECT COUNT(*) FROM strict_t",
              "desc": "STRICT tables enforce the column types",
              "run": {
                "out": "[[0]]"
              }
            },
            {
              "code": "CREATE TEMP TABLE scratch AS SELECT * FROM products WHERE price > 10;\nSELECT COUNT(*) FROM scratch",
              "desc": "A temporary table that vanishes when you disconnect",
              "run": {
                "out": "[[3]]"
              }
            },
            {
              "code": "CREATE TABLE products_backup AS SELECT * FROM products;\nSELECT COUNT(*) FROM products_backup",
              "desc": "Copy a table and its rows in one go",
              "run": {
                "out": "[[7]]"
              }
            },
            {
              "code": "REPLACE INTO products (id, name, category, price) VALUES (1, 'Notebook', 'paper', 6.0);\nSELECT price FROM products WHERE id = 1",
              "desc": "REPLACE swaps an existing row for a new one",
              "run": {
                "out": "[[6.0]]"
              }
            },
            {
              "code": "SELECT CAST(3.9 AS INTEGER), CAST('12abc' AS INTEGER), CAST('abc' AS INTEGER)",
              "desc": "CAST cuts decimals and reads leading digits",
              "run": {
                "out": "[[3,12,0]]"
              }
            },
            {
              "code": "SELECT typeof(1/2), typeof(1/2.0), typeof(date('2025-01-01'))",
              "desc": "Integer maths vs decimal maths; dates are text",
              "run": {
                "out": "[[\"integer\",\"real\",\"text\"]]"
              }
            },
            {
              "code": "SELECT '10' < '9', 10 < 9",
              "desc": "Text sorts letter by letter, numbers by value",
              "run": {
                "out": "[[1,0]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "subqueries-ctes",
      "title": "Subqueries and CTEs",
      "blurb": "A query inside a query, and named steps to keep long queries readable.",
      "level": "medium",
      "tutor": [
        "A subquery is a SELECT inside another query in parentheses. It can give one value (like the average age), a list for IN, or a yes/no check with EXISTS.",
        "A CTE starts with WITH and gives a name to a sub-result so you can read the query top to bottom, like steps in a recipe. You can chain several, separated by commas.",
        "NOT IN has a trap: if the list contains even one NULL, it returns nothing. NOT EXISTS is safer. Try to rewrite one subquery of your own as a CTE.",
        "Other databases have ANY, ALL and TRUNCATE; SQLite does not. 'price > ALL (subquery)' is the same as 'price > (SELECT MAX(...))', 'price > ANY (...)' is 'price > (SELECT MIN(...))', and DELETE FROM table (no WHERE) empties a table."
      ],
      "tryIt": {
        "code": "SELECT name FROM customers WHERE age > (SELECT AVG(age) FROM customers) ORDER BY name",
        "task": "Find products priced above the average product price."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT name FROM customers\nWHERE age > (SELECT AVG(age) FROM customers)\nORDER BY name",
              "desc": "Compare with a value another query computes",
              "run": {
                "out": "[[\"Cleo\"],[\"Dev\"],[\"Gus\"],[\"Ivy\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers\nWHERE id IN (SELECT customer_id FROM orders WHERE product = 'Mug')\nORDER BY name",
              "desc": "IN with a list from a subquery",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Fay\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers\nWHERE id NOT IN (SELECT customer_id FROM orders)\nORDER BY name",
              "desc": "NOT IN: the ones not in the list",
              "run": {
                "out": "[[\"Eli\"],[\"Hana\"],[\"Jo\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.qty >= 5\n) ORDER BY name",
              "desc": "EXISTS: is there at least one match?",
              "run": {
                "out": "[[\"Ben\"],[\"Dev\"]]"
              }
            },
            {
              "code": "SELECT name,\n  (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS n\nFROM customers c WHERE id <= 3",
              "desc": "A subquery as a column",
              "run": {
                "out": "[[\"Ana\",3],[\"Ben\",1],[\"Cleo\",3]]"
              }
            },
            {
              "code": "SELECT ROUND(AVG(total), 2) FROM (\n  SELECT customer_id, SUM(qty * price) AS total FROM orders GROUP BY customer_id\n)",
              "desc": "A subquery in FROM acts like a table",
              "run": {
                "out": "[[31.93]]"
              }
            },
            {
              "code": "WITH totals AS (\n  SELECT customer_id, SUM(qty * price) AS spent FROM orders GROUP BY customer_id\n)\nSELECT c.name, t.spent FROM customers c\nJOIN totals t ON t.customer_id = c.id ORDER BY t.spent DESC LIMIT 3",
              "desc": "A CTE names a step (WITH ... AS)",
              "run": {
                "out": "[[\"Cleo\",67.0],[\"Gus\",48.0],[\"Ana\",47.0]]"
              }
            },
            {
              "code": "WITH big AS (SELECT * FROM orders WHERE qty * price > 20),\n     names AS (SELECT id, name FROM customers)\nSELECT n.name, b.product FROM big b\nJOIN names n ON n.id = b.customer_id ORDER BY b.id",
              "desc": "Chain several CTEs with commas",
              "run": {
                "out": "[[\"Ana\",\"Lamp\"],[\"Cleo\",\"Backpack\"],[\"Dev\",\"Notebook\"],[\"Gus\",\"Lamp\"]]"
              }
            },
            {
              "code": "SELECT name, (SELECT MAX(qty) FROM orders o WHERE o.customer_id = c.id) AS biggest\nFROM customers c WHERE id <= 3",
              "desc": "A correlated subquery runs once per outer row",
              "run": {
                "out": "[[\"Ana\",3],[\"Ben\",10],[\"Cleo\",2]]"
              }
            },
            {
              "code": "SELECT name FROM products\nWHERE price > (SELECT MAX(price) FROM products WHERE category = 'paper')\nORDER BY name",
              "desc": "'More than ALL of them' = more than the maximum",
              "run": {
                "out": "[[\"Backpack\"],[\"Lamp\"]]"
              }
            },
            {
              "code": "SELECT name FROM products\nWHERE price > (SELECT MIN(price) FROM products WHERE category = 'paper')\nORDER BY name LIMIT 3",
              "desc": "'More than ANY of them' = more than the minimum",
              "run": {
                "out": "[[\"Backpack\"],[\"Lamp\"],[\"Mug\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers c\nWHERE (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) >= 2\nORDER BY name",
              "desc": "Filter on a count taken from another table",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Fay\"]]"
              }
            },
            {
              "code": "SELECT id FROM orders\nWHERE (customer_id, product) IN (SELECT 1, 'Mug')",
              "desc": "Compare two columns at once with a row value",
              "run": {
                "out": "[[11]]"
              }
            },
            {
              "code": "SELECT name FROM products\nWHERE price >= (SELECT MAX(price) FROM products)",
              "desc": "The most expensive product, no sorting needed",
              "run": {
                "out": "[[\"Backpack\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers c\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.product = 'Mug')\nORDER BY name",
              "desc": "EXISTS stops at the first match (fast and null-safe)",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Fay\"]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "dates-times",
      "title": "Dates and times",
      "level": "medium",
      "blurb": "Dates are stored as text like 2025-03-09. These functions do the maths on them.",
      "tutor": [
        "SQLite has no separate date type: you store dates as text in the form YYYY-MM-DD (or YYYY-MM-DD HH:MM:SS) and use date(), time(), datetime() and strftime() to work with them. That ISO format sorts correctly as plain text, which is why it is the one to use.",
        "date() takes modifiers like '+1 month', '-7 days' or 'start of month' after the date, and you can chain several. strftime() formats a date any way you like: %Y year, %m month, %d day, %w weekday number.",
        "Common mistake: writing 09/03/2025 in a column. It sorts and compares wrongly. Always store ISO dates. Try it: find the last day of a month with 'start of month', '+1 month', '-1 day'."
      ],
      "tryIt": {
        "code": "SELECT date('2025-01-15', '+1 month', 'start of month', '-1 day')",
        "task": "Change the date so it returns the last day of February 2025."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT date('2025-01-15', 'start of month')",
              "desc": "Jump to the first day of the month",
              "run": {
                "out": "[[\"2025-01-01\"]]"
              }
            },
            {
              "code": "SELECT date('2025-01-15', '+1 month', 'start of month', '-1 day')",
              "desc": "Chain modifiers: the last day of the month",
              "run": {
                "out": "[[\"2025-01-31\"]]"
              }
            },
            {
              "code": "SELECT date('2025-03-09', '-7 days')",
              "desc": "Go back a week",
              "run": {
                "out": "[[\"2025-03-02\"]]"
              }
            },
            {
              "code": "SELECT date('2025-03-09', 'weekday 1')",
              "desc": "The next Monday on or after a date",
              "run": {
                "out": "[[\"2025-03-10\"]]"
              }
            },
            {
              "code": "SELECT strftime('%d/%m/%Y', '2025-03-09')",
              "desc": "Format a date any way you like",
              "run": {
                "out": "[[\"09/03/2025\"]]"
              }
            },
            {
              "code": "SELECT strftime('%w', '2025-03-09'), strftime('%j', '2025-03-09')",
              "desc": "Weekday (0 = Sunday) and day of the year",
              "run": {
                "out": "[[\"0\",\"068\"]]"
              }
            },
            {
              "code": "SELECT strftime('%Y', ordered_on) AS year, COUNT(*) FROM orders GROUP BY year",
              "desc": "Group rows by year",
              "run": {
                "out": "[[\"2025\",12]]"
              }
            },
            {
              "code": "SELECT CAST(julianday('2025-12-25') - julianday('2025-03-09') AS INTEGER)",
              "desc": "Days between two dates",
              "run": {
                "out": "[[291]]"
              }
            },
            {
              "code": "SELECT time('2025-03-09 14:30:45', '+90 minutes')",
              "desc": "Add minutes to a time",
              "run": {
                "out": "[[\"16:00:45\"]]"
              }
            },
            {
              "code": "SELECT datetime('2025-03-09 23:30:00', '+1 hour')",
              "desc": "Adding an hour can roll over to the next day",
              "run": {
                "out": "[[\"2025-03-10 00:30:00\"]]"
              }
            },
            {
              "code": "SELECT strftime('%s', '2025-01-02') - strftime('%s', '2025-01-01')",
              "desc": "Seconds between two moments",
              "run": {
                "out": "[[86400]]"
              }
            },
            {
              "code": "SELECT unixepoch('2025-01-01')",
              "desc": "A date as a Unix timestamp",
              "run": {
                "out": "[[1735689600]]"
              }
            },
            {
              "code": "SELECT id FROM orders WHERE ordered_on BETWEEN '2025-02-01' AND '2025-02-28' ORDER BY id",
              "desc": "Filter a date range (ISO text sorts correctly)",
              "run": {
                "out": "[[3],[4]]"
              }
            },
            {
              "code": "SELECT id FROM orders WHERE strftime('%m', ordered_on) = '03' ORDER BY id",
              "desc": "Every order placed in March",
              "run": {
                "out": "[[5],[6],[7]]"
              }
            },
            {
              "code": "SELECT MIN(ordered_on), MAX(ordered_on) FROM orders",
              "desc": "The first and last date in a column",
              "run": {
                "out": "[[\"2025-01-05\",\"2025-05-19\"]]"
              }
            },
            {
              "code": "SELECT customer_id, MAX(ordered_on) AS last_order FROM orders\nGROUP BY customer_id ORDER BY customer_id",
              "desc": "Latest order for each customer",
              "run": {
                "out": "[[1,\"2025-05-03\"],[2,\"2025-02-02\"],[3,\"2025-05-19\"],[4,\"2025-03-09\"],[6,\"2025-04-01\"],[7,\"2025-04-11\"],[9,\"2025-04-20\"]]"
              }
            },
            {
              "code": "SELECT date('now'), datetime('now'), time('now')",
              "desc": "Right now (changes every time you run it)",
              "noRun": "the answer changes with the clock"
            },
            {
              "code": "SELECT * FROM orders WHERE ordered_on >= date('now', '-30 days')",
              "desc": "Orders from the last 30 days",
              "noRun": "depends on today's date"
            }
          ]
        }
      ]
    },
    {
      "id": "nulls-logic",
      "title": "NULLs and conditional logic",
      "level": "medium",
      "blurb": "NULL means 'unknown', and it quietly breaks comparisons. Learn its rules.",
      "tutor": [
        "NULL does not mean zero or empty text. It means 'we do not know'. Because of that, NULL = NULL is not true, it is NULL. Anything you add to or compare with NULL also becomes NULL.",
        "Use IS NULL and IS NOT NULL to test for it, COALESCE to swap it for a default, and CASE to choose between answers. In SQLite, IS and IS DISTINCT FROM also treat NULL as a normal value that can be compared.",
        "Biggest trap: NOT IN (1, NULL) matches nothing at all, because the NULL makes every comparison unknown. Prefer NOT EXISTS. Try the row that shows it."
      ],
      "tryIt": {
        "code": "SELECT name, COALESCE(city, 'unknown') FROM customers WHERE id IN (7, 8)",
        "task": "Use CASE instead of COALESCE to print 'no city' for the missing one."
      },
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT NULL = NULL, NULL IS NULL, 1 IS NULL",
              "desc": "NULL = NULL is unknown, so use IS NULL",
              "run": {
                "out": "[[null,1,0]]"
              }
            },
            {
              "code": "SELECT 1 + NULL, 'a' || NULL",
              "desc": "Anything combined with NULL becomes NULL",
              "run": {
                "out": "[[null,null]]"
              }
            },
            {
              "code": "SELECT 1 WHERE 5 NOT IN (1, NULL)",
              "desc": "NOT IN with a NULL in the list matches nothing",
              "run": {
                "out": "[]"
              }
            },
            {
              "code": "SELECT NULL IS DISTINCT FROM NULL, NULL IS DISTINCT FROM 1, 2 IS NOT DISTINCT FROM 2",
              "desc": "Compare values while treating NULL as a value",
              "run": {
                "out": "[[0,1,1]]"
              }
            },
            {
              "code": "SELECT COUNT(*) - COUNT(email) AS missing FROM customers",
              "desc": "How many NULLs are in a column",
              "run": {
                "out": "[[3]]"
              }
            },
            {
              "code": "SELECT ROUND(AVG(email IS NULL), 2) FROM customers",
              "desc": "A true/false test averages into a fraction",
              "run": {
                "out": "[[0.3]]"
              }
            },
            {
              "code": "SELECT SUM(qty), TOTAL(qty) FROM orders WHERE 1 = 0",
              "desc": "SUM of nothing is NULL, TOTAL gives 0.0",
              "run": {
                "out": "[[null,0.0]]"
              }
            },
            {
              "code": "SELECT name, COALESCE(city, 'unknown') FROM customers WHERE id IN (7, 8) ORDER BY id",
              "desc": "Show a default instead of NULL",
              "run": {
                "out": "[[\"Gus\",\"Denver\"],[\"Hana\",\"unknown\"]]"
              }
            },
            {
              "code": "SELECT COALESCE(NULL, NULL, 'third')",
              "desc": "COALESCE returns the first value that is not NULL",
              "run": {
                "out": "[[\"third\"]]"
              }
            },
            {
              "code": "SELECT IFNULL(NULL, 'fallback')",
              "desc": "IFNULL is COALESCE with exactly two values",
              "run": {
                "out": "[[\"fallback\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE city <> 'Boston' ORDER BY id",
              "desc": "<> skips rows where city is NULL",
              "run": {
                "out": "[[\"Ben\"],[\"Dev\"],[\"Eli\"],[\"Gus\"],[\"Ivy\"],[\"Jo\"]]"
              }
            },
            {
              "code": "SELECT name FROM customers WHERE city IS NOT 'Boston' ORDER BY id",
              "desc": "IS NOT keeps the NULL rows too",
              "run": {
                "out": "[[\"Ben\"],[\"Dev\"],[\"Eli\"],[\"Gus\"],[\"Hana\"],[\"Ivy\"],[\"Jo\"]]"
              }
            },
            {
              "code": "SELECT name, CASE WHEN email IS NULL THEN 'ask for email' ELSE 'ok' END\nFROM customers WHERE id <= 3 ORDER BY id",
              "desc": "CASE picks an answer per row",
              "run": {
                "out": "[[\"Ana\",\"ok\"],[\"Ben\",\"ask for email\"],[\"Cleo\",\"ok\"]]"
              }
            },
            {
              "code": "SELECT CASE city WHEN 'Boston' THEN 'MA' WHEN 'Austin' THEN 'TX' ELSE 'other' END AS state, COUNT(*)\nFROM customers GROUP BY state ORDER BY state",
              "desc": "Turn values into labels, then group by the label",
              "run": {
                "out": "[[\"MA\",3],[\"TX\",3],[\"other\",4]]"
              }
            },
            {
              "code": "SELECT MAX(1, NULL), MIN(1, NULL)",
              "desc": "The multi-argument MAX and MIN return NULL if any input is NULL",
              "run": {
                "out": "[[null,null]]"
              }
            },
            {
              "code": "SELECT NULLIF(5, 5), NULLIF(5, 6)",
              "desc": "NULLIF turns a chosen value into NULL",
              "run": {
                "out": "[[null,5]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "window-functions",
      "title": "Window functions and recursion",
      "blurb": "Calculate across related rows without collapsing them.",
      "level": "hard",
      "tutor": [
        "A window function looks at a set of related rows, the window, but still returns one result per row. That is the difference from GROUP BY, which squashes rows together. The OVER (...) part defines the window.",
        "PARTITION BY splits rows into groups like a GROUP BY would, and ORDER BY inside OVER sets the order within each group. That gives you ranking (ROW_NUMBER, RANK), running totals (SUM OVER), and looking at the previous row (LAG).",
        "RANK leaves gaps after ties while DENSE_RANK does not. A common job: use a CTE with ROW_NUMBER to pick the top row per group. The second table covers recursive CTEs, queries that call themselves to walk a tree or make a series."
      ],
      "tables": [
        {
          "title": "Window functions",
          "rows": [
            {
              "code": "SELECT name, age, ROW_NUMBER() OVER (ORDER BY age DESC) AS n\nFROM customers LIMIT 3",
              "desc": "Number rows in a chosen order",
              "run": {
                "out": "[[\"Gus\",52,1],[\"Cleo\",45,2],[\"Ivy\",41,3]]"
              }
            },
            {
              "code": "SELECT id, qty,\n  RANK() OVER (ORDER BY qty DESC) AS r,\n  DENSE_RANK() OVER (ORDER BY qty DESC) AS d\nFROM orders WHERE id IN (1, 3, 4, 5, 6, 12) ORDER BY id",
              "desc": "RANK skips after ties, DENSE_RANK does not",
              "run": {
                "out": "[[1,3,3,3],[3,10,1,1],[4,1,6,5],[5,2,4,4],[6,5,2,2],[12,2,4,4]]"
              }
            },
            {
              "code": "SELECT name, city, age,\n  ROW_NUMBER() OVER (PARTITION BY city ORDER BY age DESC) AS n\nFROM customers WHERE city IS NOT NULL ORDER BY city, n",
              "desc": "Restart the numbering for each city",
              "run": {
                "out": "[[\"Ivy\",\"Austin\",41,1],[\"Ben\",\"Austin\",27,2],[\"Eli\",\"Austin\",22,3],[\"Cleo\",\"Boston\",45,1],[\"Ana\",\"Boston\",31,2],[\"Fay\",\"Boston\",29,3],[\"Gus\",\"Denver\",52,1],[\"Dev\",\"Denver\",38,2],[\"Jo\",\"Seattle\",26,1]]"
              }
            },
            {
              "code": "WITH ranked AS (\n  SELECT name, city, ROW_NUMBER() OVER (PARTITION BY city ORDER BY age DESC) AS n\n  FROM customers WHERE city IS NOT NULL\n)\nSELECT city, name FROM ranked WHERE n = 1 ORDER BY city",
              "desc": "Top row per group (oldest per city)",
              "run": {
                "out": "[[\"Austin\",\"Ivy\"],[\"Boston\",\"Cleo\"],[\"Denver\",\"Gus\"],[\"Seattle\",\"Jo\"]]"
              }
            },
            {
              "code": "SELECT id, qty, SUM(qty) OVER (ORDER BY id) AS running\nFROM orders WHERE id <= 4",
              "desc": "Running total",
              "run": {
                "out": "[[1,3,3],[2,1,4],[3,10,14],[4,1,15]]"
              }
            },
            {
              "code": "SELECT name, age, ROUND(age - AVG(age) OVER (), 1) AS vs_avg\nFROM customers ORDER BY id LIMIT 3",
              "desc": "OVER () sees all rows: compare each to the average",
              "run": {
                "out": "[[\"Ana\",31,-3.5],[\"Ben\",27,-7.5],[\"Cleo\",45,10.5]]"
              }
            },
            {
              "code": "SELECT id, ordered_on, LAG(ordered_on) OVER (ORDER BY id) AS previous\nFROM orders WHERE id <= 3",
              "desc": "LAG reads the previous row (LEAD: the next)",
              "run": {
                "out": "[[1,\"2025-01-05\",null],[2,\"2025-01-20\",\"2025-01-05\"],[3,\"2025-02-02\",\"2025-01-20\"]]"
              }
            },
            {
              "code": "SELECT name, NTILE(2) OVER (ORDER BY age) AS half\nFROM customers WHERE id <= 4 ORDER BY age",
              "desc": "Split rows into equal buckets",
              "run": {
                "out": "[[\"Ben\",1],[\"Ana\",1],[\"Dev\",2],[\"Cleo\",2]]"
              }
            },
            {
              "code": "SELECT id, qty,\n  SUM(qty) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS last_two\nFROM orders WHERE id <= 4",
              "desc": "A frame: this row plus the one before",
              "run": {
                "out": "[[1,3,3],[2,1,4],[3,10,11],[4,1,11]]"
              }
            },
            {
              "code": "SELECT name, FIRST_VALUE(name) OVER (PARTITION BY city ORDER BY age) AS youngest\nFROM customers WHERE city = 'Boston' ORDER BY name",
              "desc": "Pull a value from the first row of the group",
              "run": {
                "out": "[[\"Ana\",\"Fay\"],[\"Cleo\",\"Fay\"],[\"Fay\",\"Fay\"]]"
              }
            },
            {
              "code": "SELECT id, qty, LEAD(qty) OVER (ORDER BY id) AS next_qty FROM orders WHERE id <= 4",
              "desc": "LEAD looks at the next row",
              "run": {
                "out": "[[1,3,1],[2,1,10],[3,10,1],[4,1,null]]"
              }
            },
            {
              "code": "SELECT id, LAG(qty, 1, 0) OVER (ORDER BY id) AS prev_qty FROM orders WHERE id <= 3",
              "desc": "LAG with a default for the first row",
              "run": {
                "out": "[[1,0],[2,3],[3,1]]"
              }
            },
            {
              "code": "SELECT id, qty, qty - LAG(qty) OVER (ORDER BY id) AS change FROM orders WHERE id <= 4",
              "desc": "Change since the previous row",
              "run": {
                "out": "[[1,3,null],[2,1,-2],[3,10,9],[4,1,-9]]"
              }
            },
            {
              "code": "SELECT name, LAST_VALUE(name) OVER (ORDER BY age\n  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS oldest\nFROM customers WHERE id <= 3 ORDER BY id",
              "desc": "LAST_VALUE needs a full frame to see the end",
              "run": {
                "out": "[[\"Ana\",\"Cleo\"],[\"Ben\",\"Cleo\"],[\"Cleo\",\"Cleo\"]]"
              }
            },
            {
              "code": "SELECT name, NTH_VALUE(name, 2) OVER (ORDER BY age\n  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS second\nFROM customers WHERE id <= 4 ORDER BY id",
              "desc": "The 2nd name in the ordered window",
              "run": {
                "out": "[[\"Ana\",\"Ana\"],[\"Ben\",\"Ana\"],[\"Cleo\",\"Ana\"],[\"Dev\",\"Ana\"]]"
              }
            },
            {
              "code": "SELECT name, ROUND(PERCENT_RANK() OVER (ORDER BY age), 2) AS pr\nFROM customers WHERE id <= 4 ORDER BY age",
              "desc": "Where each row sits from 0 to 1",
              "run": {
                "out": "[[\"Ben\",0.0],[\"Ana\",0.33],[\"Dev\",0.67],[\"Cleo\",1.0]]"
              }
            },
            {
              "code": "SELECT name, ROUND(CUME_DIST() OVER (ORDER BY age), 2) AS cd\nFROM customers WHERE id <= 4 ORDER BY age",
              "desc": "Share of rows at or below this one",
              "run": {
                "out": "[[\"Ben\",0.25],[\"Ana\",0.5],[\"Dev\",0.75],[\"Cleo\",1.0]]"
              }
            },
            {
              "code": "SELECT id, ROUND(AVG(qty) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg\nFROM orders WHERE id <= 5 ORDER BY id",
              "desc": "A moving average over the last 3 rows",
              "run": {
                "out": "[[1,3.0],[2,2.0],[3,4.67],[4,4.0],[5,4.33]]"
              }
            },
            {
              "code": "SELECT customer_id, id, SUM(qty) OVER (PARTITION BY customer_id ORDER BY id) AS running\nFROM orders WHERE customer_id IN (1, 3) ORDER BY customer_id, id",
              "desc": "A running total that restarts per customer",
              "run": {
                "out": "[[1,1,3],[1,2,4],[1,11,5],[3,4,1],[3,5,3],[3,12,5]]"
              }
            },
            {
              "code": "SELECT product, ROUND(100.0 * qty * price / SUM(qty * price) OVER (), 1) AS pct\nFROM orders WHERE id <= 3 ORDER BY id",
              "desc": "Each row's share of the total",
              "run": {
                "out": "[[\"Notebook\",27.0],[\"Lamp\",48.0],[\"Pen\",25.0]]"
              }
            },
            {
              "code": "SELECT id, SUM(qty) OVER w AS running, ROW_NUMBER() OVER w AS n\nFROM orders WHERE id <= 3 WINDOW w AS (ORDER BY id)",
              "desc": "Name a window once and reuse it",
              "run": {
                "out": "[[1,3,1],[2,4,2],[3,14,3]]"
              }
            },
            {
              "code": "SELECT name, dept, salary, RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS dept_rank\nFROM employees ORDER BY dept, dept_rank, name",
              "desc": "Rank people inside their own department",
              "run": {
                "out": "[[\"Sam\",\"eng\",120,1],[\"Uma\",\"eng\",105,2],[\"Yan\",\"eng\",105,2],[\"Vic\",\"eng\",98,4],[\"Rosa\",\"exec\",150,1],[\"Tia\",\"ops\",95,1],[\"Xia\",\"ops\",72,2],[\"Wes\",\"ops\",70,3]]"
              }
            },
            {
              "code": "SELECT dept, name FROM (\n  SELECT dept, name, salary, MAX(salary) OVER (PARTITION BY dept) AS top FROM employees)\nWHERE salary = top ORDER BY dept",
              "desc": "The top earner in every department",
              "run": {
                "out": "[[\"eng\",\"Sam\"],[\"exec\",\"Rosa\"],[\"ops\",\"Tia\"]]"
              }
            },
            {
              "code": "SELECT COUNT(*) OVER () AS total, name FROM customers WHERE id <= 2",
              "desc": "Show the overall count next to each row",
              "run": {
                "out": "[[2,\"Ana\"],[2,\"Ben\"]]"
              }
            }
          ]
        },
        {
          "title": "Recursive queries",
          "rows": [
            {
              "code": "WITH RECURSIVE count_up(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM count_up WHERE n < 5\n)\nSELECT n FROM count_up",
              "desc": "A query that feeds on itself: count 1 to 5",
              "run": {
                "out": "[[1],[2],[3],[4],[5]]"
              }
            },
            {
              "code": "WITH RECURSIVE chain(id, name, depth) AS (\n  SELECT id, name, 0 FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.name, c.depth + 1\n  FROM employees e JOIN chain c ON e.manager_id = c.id\n)\nSELECT name, depth FROM chain ORDER BY depth, name",
              "desc": "Walk an org chart from the boss down",
              "run": {
                "out": "[[\"Rosa\",0],[\"Sam\",1],[\"Tia\",1],[\"Uma\",2],[\"Vic\",2],[\"Wes\",2],[\"Xia\",2],[\"Yan\",2]]"
              }
            },
            {
              "code": "WITH RECURSIVE d(day) AS (\n  SELECT '2025-01-01'\n  UNION ALL\n  SELECT date(day, '+1 day') FROM d WHERE day < '2025-01-05'\n)\nSELECT day FROM d",
              "desc": "Generate a run of dates",
              "run": {
                "out": "[[\"2025-01-01\"],[\"2025-01-02\"],[\"2025-01-03\"],[\"2025-01-04\"],[\"2025-01-05\"]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "indexes-explain",
      "title": "Indexes and performance",
      "blurb": "Make lookups fast and learn to see how a query runs.",
      "level": "hard",
      "tutor": [
        "An index is like the index at the back of a book: instead of reading every page, the database jumps straight to where the value lives. It makes searches (WHERE, JOIN, ORDER BY) fast but slows writes slightly and takes space.",
        "Index the columns you search or join on a lot. A UNIQUE index also enforces no duplicates, and a composite index covers several columns, where the order matters.",
        "To see what the database will do, put EXPLAIN QUERY PLAN in front of a SELECT (PostgreSQL: EXPLAIN ANALYZE). SCAN means it reads every row; SEARCH ... USING INDEX means the index is helping. Mistake: wrapping an indexed column in a function, like LOWER(name), which can stop the index being used."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "CREATE INDEX idx_orders_customer ON orders (customer_id)",
              "desc": "Speed up searches on one column",
              "noRun": "changes how fast, not what you get back"
            },
            {
              "code": "CREATE UNIQUE INDEX idx_customers_email ON customers (email)",
              "desc": "A unique index also blocks duplicates",
              "noRun": "changes how fast, not what you get back"
            },
            {
              "code": "CREATE INDEX idx_orders_cust_date ON orders (customer_id, ordered_on)",
              "desc": "Composite index: column order matters",
              "noRun": "changes how fast, not what you get back"
            },
            {
              "code": "CREATE INDEX idx_big_orders ON orders (price) WHERE price > 20",
              "desc": "Partial index: only some rows",
              "noRun": "changes how fast, not what you get back"
            },
            {
              "code": "CREATE INDEX idx_lower_name ON customers (LOWER(name))",
              "desc": "Index on an expression, for LOWER(name) searches",
              "noRun": "changes how fast, not what you get back"
            },
            {
              "code": "DROP INDEX IF EXISTS idx_orders_customer",
              "desc": "Remove an index you do not need",
              "noRun": "removes an index that does not exist in this sample"
            },
            {
              "code": "CREATE INDEX idx_city ON customers (city);\nSELECT name FROM sqlite_master WHERE type = 'index'",
              "desc": "List indexes (PostgreSQL: query pg_indexes)",
              "run": {
                "out": "[[\"idx_city\"]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FROM orders WHERE customer_id = 3",
              "desc": "A lookup like this is what an index speeds up",
              "run": {
                "out": "[[3]]"
              }
            },
            {
              "code": "ANALYZE",
              "desc": "Refresh the statistics the query planner uses",
              "noRun": "housekeeping: nothing to see in the results"
            },
            {
              "code": "EXPLAIN QUERY PLAN SELECT name FROM customers WHERE id = 3",
              "desc": "Ask how SQLite will run a query (by primary key)",
              "run": {
                "out": "[[2,0,33,\"SEARCH customers USING INTEGER PRIMARY KEY (rowid=?)\"]]"
              }
            },
            {
              "code": "EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 3",
              "desc": "SCAN means it reads every row: slow on big tables",
              "run": {
                "out": "[[2,0,216,\"SCAN orders\"]]"
              }
            },
            {
              "code": "CREATE INDEX idx_o_c ON orders (customer_id);\nEXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 3",
              "desc": "With an index the plan says SEARCH instead of SCAN",
              "run": {
                "out": "[[3,0,61,\"SEARCH orders USING INDEX idx_o_c (customer_id=?)\"]]"
              }
            },
            {
              "code": "CREATE INDEX idx_cover ON orders (customer_id, qty);\nEXPLAIN QUERY PLAN SELECT qty FROM orders WHERE customer_id = 1",
              "desc": "A covering index answers without touching the table",
              "run": {
                "out": "[[2,0,53,\"SEARCH orders USING COVERING INDEX idx_cover (customer_id=?)\"]]"
              }
            },
            {
              "code": "CREATE INDEX idx_x ON orders (product);\nSELECT name FROM pragma_index_list('orders')",
              "desc": "List the indexes on a table",
              "run": {
                "out": "[[\"idx_x\"]]"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "transactions",
      "title": "Transactions",
      "blurb": "Make several changes succeed together or not at all.",
      "level": "hard",
      "tutor": [
        "A transaction groups several statements into one all-or-nothing unit. BEGIN starts it, COMMIT saves everything, and ROLLBACK throws everything away. The classic example is moving money: take it from one account and add it to another, never just one of the two.",
        "Inside a transaction you can see your own changes, but nobody else does until you COMMIT. A SAVEPOINT lets you undo only part of the work and keep the rest.",
        "If something fails halfway, ROLLBACK and the data goes back to how it was. Mistake: leaving a transaction open by forgetting COMMIT or ROLLBACK. PostgreSQL and MySQL use the same ideas, so this works there too."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "BEGIN;\nUPDATE accounts SET balance = balance - 30 WHERE owner = 'Ana';\nUPDATE accounts SET balance = balance + 30 WHERE owner = 'Ben';\nCOMMIT;\nSELECT owner, balance FROM accounts ORDER BY id",
              "desc": "Move money: both updates or neither",
              "run": {
                "out": "[[\"Ana\",70],[\"Ben\",80]]"
              }
            },
            {
              "code": "BEGIN;\nUPDATE customers SET age = 99 WHERE id = 1;\nCOMMIT;\nSELECT age FROM customers WHERE id = 1",
              "desc": "COMMIT makes the change permanent",
              "run": {
                "out": "[[99]]"
              }
            },
            {
              "code": "BEGIN;\nUPDATE customers SET age = 0;\nROLLBACK;\nSELECT MAX(age) FROM customers",
              "desc": "ROLLBACK undoes everything since BEGIN",
              "run": {
                "out": "[[52]]"
              }
            },
            {
              "code": "BEGIN;\nINSERT INTO accounts (owner, balance) VALUES ('Cy', 10);\nSELECT COUNT(*) FROM accounts;\nROLLBACK;\nSELECT COUNT(*) FROM accounts",
              "desc": "You see your change inside; it vanishes after",
              "run": {
                "out": "[[2]]"
              }
            },
            {
              "code": "BEGIN;\nUPDATE accounts SET balance = 0 WHERE id = 1;\nSAVEPOINT oops;\nUPDATE accounts SET balance = 0 WHERE id = 2;\nROLLBACK TO oops;\nCOMMIT;\nSELECT balance FROM accounts ORDER BY id",
              "desc": "SAVEPOINT: undo only part of the work",
              "run": {
                "out": "[[0],[50]]"
              }
            },
            {
              "code": "BEGIN;\nINSERT INTO accounts VALUES (3, 'Cy', 10);\nINSERT INTO accounts VALUES (3, 'Dup', 20);\nROLLBACK",
              "desc": "If a step fails, ROLLBACK keeps data clean",
              "noRun": "the second INSERT fails on purpose (duplicate id)"
            }
          ]
        }
      ]
    },
    {
      "id": "patterns",
      "title": "Real-world query patterns",
      "level": "hard",
      "blurb": "The questions that come up on real jobs and in interviews, and how to answer them.",
      "tutor": [
        "These are the queries people actually get asked to write: second-highest value, find duplicates, top item per group, month-over-month change, percent of total, pivot a table. Each one combines tools from earlier sections.",
        "Do not try to write them in one go. Build them in layers: first a CTE or subquery that gets the raw numbers, then a window function or GROUP BY on top, then the final filter.",
        "Common mistake: using LIMIT 1 to find a 'top per group'. LIMIT cuts the whole result, not each group. Use ROW_NUMBER() OVER (PARTITION BY ...) and keep rows where it equals 1."
      ],
      "tables": [
        {
          "rows": [
            {
              "code": "SELECT MAX(salary) FROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees)",
              "desc": "The second-highest salary",
              "run": {
                "out": "[[120]]"
              }
            },
            {
              "code": "SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 2",
              "desc": "The third-highest distinct salary",
              "run": {
                "out": "[[105]]"
              }
            },
            {
              "code": "WITH t(id, email) AS (VALUES (1, 'a@x'), (2, 'b@x'), (3, 'a@x'))\nSELECT id FROM (\n  SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS n FROM t)\nWHERE n > 1",
              "desc": "Find the duplicate rows to delete",
              "run": {
                "out": "[[3]]"
              }
            },
            {
              "code": "SELECT city, COUNT(*) AS n FROM customers GROUP BY city HAVING n > 1 ORDER BY city",
              "desc": "Which values appear more than once",
              "run": {
                "out": "[[\"Austin\",3],[\"Boston\",3],[\"Denver\",2]]"
              }
            },
            {
              "code": "SELECT customer_id,\n  SUM(CASE WHEN product = 'Mug' THEN qty ELSE 0 END) AS mugs,\n  SUM(CASE WHEN product = 'Pen' THEN qty ELSE 0 END) AS pens\nFROM orders GROUP BY customer_id ORDER BY customer_id",
              "desc": "Pivot: turn values into columns with CASE",
              "run": {
                "out": "[[1,1,0],[2,0,10],[3,2,0],[4,0,0],[6,1,0],[7,0,0],[9,0,4]]"
              }
            },
            {
              "code": "SELECT product, ROUND(100.0 * SUM(qty * price) / (SELECT SUM(qty * price) FROM orders), 1) AS pct\nFROM orders GROUP BY product ORDER BY pct DESC, product LIMIT 3",
              "desc": "Each product's percent of all revenue",
              "run": {
                "out": "[[\"Lamp\",32.2],[\"Notebook\",20.1],[\"Backpack\",17.4]]"
              }
            },
            {
              "code": "WITH m AS (\n  SELECT strftime('%Y-%m', ordered_on) AS month, SUM(qty * price) AS rev\n  FROM orders GROUP BY month)\nSELECT month, rev, rev - LAG(rev) OVER (ORDER BY month) AS change FROM m",
              "desc": "Month-over-month change",
              "run": {
                "out": "[[\"2025-01\",37.5,null],[\"2025-02\",51.5,14.0],[\"2025-03\",51.0,-0.5],[\"2025-04\",65.0,14.0],[\"2025-05\",18.5,-46.5]]"
              }
            },
            {
              "code": "WITH t(n) AS (VALUES (1), (2), (3), (7), (8), (10))\nSELECT MIN(n), MAX(n) FROM (\n  SELECT n, n - ROW_NUMBER() OVER (ORDER BY n) AS grp FROM t)\nGROUP BY grp ORDER BY 1",
              "desc": "Gaps and islands: find runs of consecutive numbers",
              "run": {
                "out": "[[1,3],[7,8],[10,10]]"
              }
            },
            {
              "code": "SELECT customer_id, product FROM (\n  SELECT customer_id, product,\n    ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_on DESC) AS n FROM orders)\nWHERE n = 1 ORDER BY customer_id",
              "desc": "Each customer's most recent order",
              "run": {
                "out": "[[1,\"Mug\"],[2,\"Pen\"],[3,\"Notebook\"],[4,\"Notebook\"],[6,\"Stapler\"],[7,\"Lamp\"],[9,\"Pen\"]]"
              }
            },
            {
              "code": "SELECT c.name FROM customers c\nJOIN orders o ON o.customer_id = c.id\nJOIN products p ON p.name = o.product\nGROUP BY c.id HAVING COUNT(DISTINCT p.category) >= 2 ORDER BY c.name",
              "desc": "Customers who bought from 2+ categories",
              "run": {
                "out": "[[\"Ana\"],[\"Cleo\"],[\"Fay\"]]"
              }
            },
            {
              "code": "SELECT COUNT(*) FILTER (WHERE age >= 40) AS over40, COUNT(*) AS everyone FROM customers",
              "desc": "Count a subset and the whole in one pass",
              "run": {
                "out": "[[3,10]]"
              }
            },
            {
              "code": "SELECT name FROM customers ORDER BY age DESC LIMIT (SELECT COUNT(*) / 2 FROM customers)",
              "desc": "The oldest half (LIMIT can use a subquery)",
              "run": {
                "out": "[[\"Gus\"],[\"Cleo\"],[\"Ivy\"],[\"Dev\"],[\"Hana\"]]"
              }
            },
            {
              "code": "SELECT city, COUNT(*) FROM customers WHERE city IN ('Boston', 'Austin') GROUP BY city\nUNION ALL\nSELECT 'TOTAL', COUNT(*) FROM customers WHERE city IN ('Boston', 'Austin')\nORDER BY 1",
              "desc": "A totals row, ROLLUP-style, with UNION ALL",
              "run": {
                "out": "[[\"Austin\",3],[\"Boston\",3],[\"TOTAL\",6]]"
              }
            },
            {
              "code": "UPDATE orders SET price = p.price FROM products p\nWHERE p.name = orders.product AND orders.id = 1;\nSELECT price FROM orders WHERE id = 1",
              "desc": "UPDATE using values from another table",
              "run": {
                "out": "[[4.5]]"
              }
            },
            {
              "code": "SELECT p.name FROM products p\nLEFT JOIN orders o ON o.product = p.name\nWHERE o.id IS NULL",
              "desc": "Products nobody has ordered",
              "run": {
                "out": "[[\"Poster\"]]"
              }
            },
            {
              "code": "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 12)\nSELECT i, date('2025-01-01', '+' || (i - 1) || ' months') AS month_start FROM n WHERE i <= 3",
              "desc": "Generate a calendar of months to join against",
              "run": {
                "out": "[[1,\"2025-01-01\"],[2,\"2025-02-01\"],[3,\"2025-03-01\"]]"
              }
            }
          ]
        }
      ]
    }
  ]
};
