// Auto-generated complete Programming & Python curriculum catalog (Java 21 + Python 3 starters & test cases)
import type { AssignmentQuestion, Topic, SubTopic } from '../services/assignmentStore';

export const EXTRA_TOPICS: Topic[] = [
  {
    id: 5,
    assignmentId: 3,
    title: 'Strings',
    description: 'Top 50 Most Asked String Coding Interview Questions (Levels 1-5)',
    orderIndex: 5,
  },
  {
    id: 15,
    assignmentId: 1,
    title: 'Strings',
    description: 'Core String traversal, palindromes, anagrams, and sliding window problems',
    orderIndex: 5,
  },
  {
    id: 1001,
    assignmentId: 10,
    title: 'Python Core & Data Structures',
    description: 'List comprehensions, dictionaries, tuples & Pythonic idioms',
    orderIndex: 1,
  },
  {
    id: 1002,
    assignmentId: 10,
    title: 'Functions, OOP & Generators',
    description: 'Classes, generators, decorators & algorithm design in Python 3',
    orderIndex: 2,
  },
  {
    id: 1003,
    assignmentId: 10,
    title: 'Django & DRF Backend Lab',
    description: 'Slugification, QuerySets, DRF pagination & serializer validation in Python',
    orderIndex: 3,
  },
];

export const EXTRA_SUBTOPICS: SubTopic[] = [
  {
    id: 8,
    topicId: 1,
    assignmentId: 3,
    sectionNumber: 8,
    title: 'Type Casting, Precision & Operators',
    description: 'ASCII codes, type casting, floating precision, time conversions & bitwise operators',
    questionCount: 10,
    solvedCount: 0,
    totalMarks: 100,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 7,
    topicId: 5,
    assignmentId: 3,
    sectionNumber: 7,
    title: 'Most Asked String Questions',
    description: 'Top 50 Most Asked Java & Python String Interview Questions (Levels 1-5)',
    questionCount: 50,
    solvedCount: 0,
    totalMarks: 715,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 101,
    topicId: 1001,
    assignmentId: 10,
    sectionNumber: 1,
    title: 'Pythonic Data Structures',
    description: 'Comprehensions, dictionaries & tuple unpacking',
    questionCount: 4,
    solvedCount: 0,
    totalMarks: 45,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 102,
    topicId: 1002,
    assignmentId: 10,
    sectionNumber: 2,
    title: 'OOP & Generators',
    description: 'Stateful classes, generators & Counter sorting',
    questionCount: 3,
    solvedCount: 0,
    totalMarks: 40,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 103,
    topicId: 1003,
    assignmentId: 10,
    sectionNumber: 3,
    title: 'Django Views & DRF Serializers',
    description: 'URL slugs, REST pagination & serializer field validation',
    questionCount: 3,
    solvedCount: 0,
    totalMarks: 40,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
];

export const FULL_PROGRAMMING_AND_PYTHON_QUESTIONS: AssignmentQuestion[] = [
  {
    "id": 101,
    "subTopicId": 1,
    "title": "Add 2 Integers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Write a program to read two integers m and n from standard input and print their sum.",
    "inputFormat": "First line contains integer m. Second line contains integer n.",
    "outputFormat": "Print the sum of m and n.",
    "constraints": "-10^9 <= m, n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        int m = scanner.nextInt();\n        int n = scanner.nextInt();\n        System.out.println(m + n);\n    }\n}",
    "starterCodePython": "m = int(input().strip())\nn = int(input().strip())\nprint(m + n)",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n10\n",
        "expectedOutput": "15"
      },
      {
        "id": 2,
        "inputData": "20\n30\n",
        "expectedOutput": "50"
      },
      {
        "id": 3,
        "inputData": "-15\n35\n",
        "expectedOutput": "20",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "0\n0\n",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": true,
    "bookmarked": false
  },
  {
    "id": 102,
    "subTopicId": 1,
    "title": "Adding Three Integers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Write a program to read three integers a, b, and c and print their total sum.",
    "inputFormat": "Three space-separated or newline-separated integers a, b, c.",
    "outputFormat": "Print the sum of the three integers.",
    "constraints": "-10^6 <= a, b, c <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        int a = scanner.nextInt();\n        int b = scanner.nextInt();\n        int c = scanner.nextInt();\n        System.out.println(a + b + c);\n    }\n}",
    "starterCodePython": "import sys\nnums = list(map(int, sys.stdin.read().split()))\nprint(sum(nums[:3]))",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "1\n2\n3\n",
        "expectedOutput": "6"
      },
      {
        "id": 2,
        "inputData": "10\n20\n30\n",
        "expectedOutput": "60"
      },
      {
        "id": 3,
        "inputData": "100\n-50\n25\n",
        "expectedOutput": "75",
        "isHidden": true
      }
    ],
    "solved": true,
    "bookmarked": false
  },
  {
    "id": 103,
    "subTopicId": 1,
    "title": "Product of Three",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Read three integers a, b, and c and print their product (a * b * c).",
    "inputFormat": "Integers a, b, c on separate lines.",
    "outputFormat": "Print a * b * c.",
    "constraints": "1 <= a, b, c <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\nx, y, z = map(int, sys.stdin.read().split()[:3])\nprint(x * y * z)",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "2\n3\n4\n",
        "expectedOutput": "24"
      },
      {
        "id": 2,
        "inputData": "5\n5\n5\n",
        "expectedOutput": "125"
      },
      {
        "id": 3,
        "inputData": "-2\n3\n-4\n",
        "expectedOutput": "24",
        "isHidden": true
      }
    ],
    "solved": true,
    "bookmarked": false
  },
  {
    "id": 104,
    "subTopicId": 1,
    "title": "Sum Combinations",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Read three integers a, b, and c and print the sum of every pair, in the order a+b, a+c, b+c.",
    "inputFormat": "Integers a, b, c on separate lines.",
    "outputFormat": "Three sums (a+b, a+c, b+c), one per line.",
    "constraints": "1 <= a, b, c <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\na, b, c = map(int, sys.stdin.read().split()[:3])\nprint(a + b)\nprint(a + c)\nprint(b + c)",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "1\n2\n3\n",
        "expectedOutput": "3\n4\n5"
      },
      {
        "id": 2,
        "inputData": "10\n20\n30\n",
        "expectedOutput": "30\n40\n50"
      },
      {
        "id": 3,
        "inputData": "5\n7\n9\n",
        "expectedOutput": "12\n14\n16",
        "isHidden": true
      }
    ],
    "solved": true,
    "bookmarked": false
  },
  {
    "id": 105,
    "subTopicId": 1,
    "title": "Dollar to Rupee",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Convert a whole number of US dollars d to Indian rupees using a fixed rate of 1 dollar = 90 rupees.",
    "inputFormat": "Single integer d.",
    "outputFormat": "Print d * 90.",
    "constraints": "1 <= d <= 100000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "d = int(input().strip())\nprint(d * 90)",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "1\n",
        "expectedOutput": "90"
      },
      {
        "id": 2,
        "inputData": "25\n",
        "expectedOutput": "2250"
      },
      {
        "id": 3,
        "inputData": "10\n",
        "expectedOutput": "900",
        "isHidden": true
      }
    ],
    "solved": true,
    "bookmarked": false
  },
  {
    "id": 106,
    "subTopicId": 1,
    "title": "Rectangle Perimeter",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the perimeter of a rectangle: 2 * (length + width).",
    "inputFormat": "Length and width on separate lines.",
    "outputFormat": "Print perimeter.",
    "constraints": "1 <= length, width <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\nl, b = map(int, sys.stdin.read().split()[:2])\nprint(2 * (l + b))",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "2\n4\n",
        "expectedOutput": "12"
      },
      {
        "id": 2,
        "inputData": "10\n20\n",
        "expectedOutput": "60"
      },
      {
        "id": 3,
        "inputData": "7\n3\n",
        "expectedOutput": "20",
        "isHidden": true
      }
    ],
    "solved": true,
    "bookmarked": false
  },
  {
    "id": 107,
    "subTopicId": 1,
    "title": "Celsius to Fahrenheit",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given temperature C in Celsius (integer), convert it to Fahrenheit rounded to 2 decimal places using formula F = (C * 9 / 5) + 32.",
    "inputFormat": "Single integer C.",
    "outputFormat": "Print Fahrenheit formatted to 2 decimal places (e.g. 98.60).",
    "constraints": "-100 <= C <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "c = float(input().strip())\nf = (c * 9.0 / 5.0) + 32.0\nprint(f\"{f:.2f}\")",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "0",
        "expectedOutput": "32.00"
      },
      {
        "id": 2,
        "inputData": "37",
        "expectedOutput": "98.60"
      },
      {
        "id": 3,
        "inputData": "100",
        "expectedOutput": "212.00"
      },
      {
        "id": 4,
        "inputData": "-40",
        "expectedOutput": "-40.00",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 108,
    "subTopicId": 1,
    "title": "Simple Interest Calculator",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given principal P, rate of interest R, and time T in years, calculate Simple Interest = (P * R * T) / 100 and print the integer result.",
    "inputFormat": "Three space-separated integers P, R, T.",
    "outputFormat": "Print (P * R * T) / 100 as an integer.",
    "constraints": "1 <= P <= 10^7, 1 <= R <= 100, 1 <= T <= 50",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "1000 5 2",
        "expectedOutput": "100"
      },
      {
        "id": 2,
        "inputData": "5000 8 3",
        "expectedOutput": "1200"
      },
      {
        "id": 3,
        "inputData": "2500 4 4",
        "expectedOutput": "400",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "10000 10 1",
        "expectedOutput": "1000",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 109,
    "subTopicId": 1,
    "title": "Swap Two Numbers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Read two space-separated integers a and b, swap them without using extra libraries, and print the swapped values separated by a space.",
    "inputFormat": "Two space-separated integers a and b.",
    "outputFormat": "Print swapped integers b and a separated by a space.",
    "constraints": "-10^9 <= a, b <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "5 10",
        "expectedOutput": "10 5"
      },
      {
        "id": 2,
        "inputData": "-3 8",
        "expectedOutput": "8 -3"
      },
      {
        "id": 3,
        "inputData": "0 99",
        "expectedOutput": "99 0",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "7 7",
        "expectedOutput": "7 7",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 110,
    "subTopicId": 1,
    "title": "Quotient and Remainder",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given two positive integers dividend and divisor, compute and print the integer quotient and remainder separated by a space.",
    "inputFormat": "Two space-separated integers dividend and divisor.",
    "outputFormat": "Print quotient and remainder separated by a space.",
    "constraints": "1 <= divisor <= 10^6, 0 <= dividend <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "17 5",
        "expectedOutput": "3 2"
      },
      {
        "id": 2,
        "inputData": "20 4",
        "expectedOutput": "5 0"
      },
      {
        "id": 3,
        "inputData": "7 10",
        "expectedOutput": "0 7",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "100 9",
        "expectedOutput": "11 1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2101,
    "subTopicId": 1,
    "title": "Square Perimeter",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the perimeter of a square: 4 * side.",
    "inputFormat": "Single integer side.",
    "outputFormat": "Print the perimeter of the square.",
    "constraints": "1 <= side <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n",
        "expectedOutput": "20"
      },
      {
        "id": 2,
        "inputData": "12\n",
        "expectedOutput": "48"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "4",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "1000\n",
        "expectedOutput": "4000",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 201,
    "subTopicId": 2,
    "title": "Check Even or Odd",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an integer n, print \"Even\" if it is even, or \"Odd\" if it is odd.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print \"Even\" or \"Odd\".",
    "constraints": "-10^9 <= n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        int n = scanner.nextInt();\n        System.out.println(n % 2 == 0 ? \"Even\" : \"Odd\");\n    }\n}",
    "starterCodePython": "n = int(input().strip())\nprint(\"Even\" if n % 2 == 0 else \"Odd\")",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "8\n",
        "expectedOutput": "Even"
      },
      {
        "id": 2,
        "inputData": "7\n",
        "expectedOutput": "Odd"
      },
      {
        "id": 3,
        "inputData": "0\n",
        "expectedOutput": "Even",
        "isHidden": true
      }
    ],
    "solved": true,
    "bookmarked": false
  },
  {
    "id": 202,
    "subTopicId": 2,
    "title": "Max of Two Numbers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given two integers a and b, print the maximum of the two.",
    "inputFormat": "Two integers a and b.",
    "outputFormat": "Print the larger number.",
    "constraints": "-10^6 <= a, b <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\na, b = map(int, sys.stdin.read().split()[:2])\nprint(max(a, b))",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "10\n20\n",
        "expectedOutput": "20"
      },
      {
        "id": 2,
        "inputData": "-3\n-8\n",
        "expectedOutput": "-3"
      },
      {
        "id": 3,
        "inputData": "15\n42\n",
        "expectedOutput": "42",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 203,
    "subTopicId": 2,
    "title": "Voting Eligibility",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a person's age, print \"Eligible\" if age >= 18, otherwise print \"Not Eligible\".",
    "inputFormat": "An integer age.",
    "outputFormat": "\"Eligible\" or \"Not Eligible\".",
    "constraints": "1 <= age <= 120",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "age = int(input().strip())\nprint(\"Eligible\" if age >= 18 else \"Not Eligible\")",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "18\n",
        "expectedOutput": "Eligible"
      },
      {
        "id": 2,
        "inputData": "16\n",
        "expectedOutput": "Not Eligible"
      },
      {
        "id": 3,
        "inputData": "65\n",
        "expectedOutput": "Eligible",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 204,
    "subTopicId": 2,
    "title": "Largest of Three Numbers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given three integers a, b, and c, find and print the largest using conditional statements.",
    "inputFormat": "Three space-separated integers a, b, c.",
    "outputFormat": "Print the maximum integer.",
    "constraints": "-10^6 <= a, b, c <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n9\n2\n",
        "expectedOutput": "9"
      },
      {
        "id": 2,
        "inputData": "7\n7\n3\n",
        "expectedOutput": "7"
      },
      {
        "id": 3,
        "inputData": "-5\n-2\n-9\n",
        "expectedOutput": "-2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 205,
    "subTopicId": 2,
    "title": "Leap Year Checker",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a year Y, check if it is a leap year. Print \"Leap Year\" or \"Not Leap Year\".",
    "inputFormat": "Single integer year Y.",
    "outputFormat": "\"Leap Year\" or \"Not Leap Year\".",
    "constraints": "1 <= Y <= 9999",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "2024",
        "expectedOutput": "Leap Year"
      },
      {
        "id": 2,
        "inputData": "1900",
        "expectedOutput": "Not Leap Year"
      },
      {
        "id": 3,
        "inputData": "2000",
        "expectedOutput": "Leap Year",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "2023",
        "expectedOutput": "Not Leap Year",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 206,
    "subTopicId": 2,
    "title": "Positive Negative or Zero",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an integer N, print \"Positive\" if N > 0, \"Negative\" if N < 0, or \"Zero\" if N == 0.",
    "inputFormat": "Single integer N.",
    "outputFormat": "\"Positive\", \"Negative\", or \"Zero\".",
    "constraints": "-10^9 <= N <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "10\n",
        "expectedOutput": "Positive"
      },
      {
        "id": 2,
        "inputData": "-5\n",
        "expectedOutput": "Negative"
      },
      {
        "id": 3,
        "inputData": "0\n",
        "expectedOutput": "Zero",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 207,
    "subTopicId": 2,
    "title": "Grade Calculator",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given percentage marks (0-100), print grade: >=90 \"A\", >=75 \"B\", >=60 \"C\", >=40 \"D\", else \"F\".",
    "inputFormat": "Single integer score.",
    "outputFormat": "Single grade letter.",
    "constraints": "0 <= score <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "92",
        "expectedOutput": "A"
      },
      {
        "id": 2,
        "inputData": "75",
        "expectedOutput": "B"
      },
      {
        "id": 3,
        "inputData": "64",
        "expectedOutput": "C",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "35",
        "expectedOutput": "F",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 208,
    "subTopicId": 2,
    "title": "Divisible by 5 and 11",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an integer N, print \"Yes\" if N is divisible by both 5 and 11, otherwise print \"No\".",
    "inputFormat": "Single integer N.",
    "outputFormat": "\"Yes\" or \"No\".",
    "constraints": "-10^9 <= N <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "55",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "25",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "110",
        "expectedOutput": "Yes",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "0",
        "expectedOutput": "Yes",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 209,
    "subTopicId": 2,
    "title": "Valid Triangle by Angles",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given three angles A, B, C, print \"Valid\" if all angles > 0 and A + B + C == 180, else print \"Invalid\".",
    "inputFormat": "Three space-separated integers A, B, C.",
    "outputFormat": "\"Valid\" or \"Invalid\".",
    "constraints": "-180 <= A, B, C <= 360",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "60 60 60",
        "expectedOutput": "Valid"
      },
      {
        "id": 2,
        "inputData": "90 45 45",
        "expectedOutput": "Valid"
      },
      {
        "id": 3,
        "inputData": "100 50 50",
        "expectedOutput": "Invalid",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "0 90 90",
        "expectedOutput": "Invalid",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 210,
    "subTopicId": 2,
    "title": "Profit or Loss Calculator",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given Cost Price (CP) and Selling Price (SP), print \"Profit <amount>\", \"Loss <amount>\", or \"No Profit No Loss\".",
    "inputFormat": "Two space-separated integers CP and SP.",
    "outputFormat": "Outcome string.",
    "constraints": "1 <= CP, SP <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "100 150",
        "expectedOutput": "Profit 50"
      },
      {
        "id": 2,
        "inputData": "200 120",
        "expectedOutput": "Loss 80"
      },
      {
        "id": 3,
        "inputData": "500 500",
        "expectedOutput": "No Profit No Loss",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2102,
    "subTopicId": 2,
    "title": "Multiple of 5, 3, and 7",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether integer n is a multiple of all three numbers: 5, 3, and 7. Print Yes or No.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print Yes or No.",
    "constraints": "1 <= n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "105\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "15\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "210\n",
        "expectedOutput": "Yes",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "35\n",
        "expectedOutput": "No",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2103,
    "subTopicId": 2,
    "title": "Two Digit Number",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether n has exactly two digits, ignoring any negative sign. Print Yes or No.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print Yes or No.",
    "constraints": "-10^9 <= n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "45\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "7\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "-99\n",
        "expectedOutput": "Yes",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "100\n",
        "expectedOutput": "No",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2104,
    "subTopicId": 2,
    "title": "Three Digit Number",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether n has exactly three digits, ignoring any negative sign. Print Yes or No.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print Yes or No.",
    "constraints": "-10^9 <= n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "123\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "45\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "-999\n",
        "expectedOutput": "Yes",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "1000\n",
        "expectedOutput": "No",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2105,
    "subTopicId": 2,
    "title": "Three Digit Number and a Multiple of 10",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether n is a three digit number that is also divisible by 10. Print Yes or No.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print Yes or No.",
    "constraints": "1 <= n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "250\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "255\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "100\n",
        "expectedOutput": "Yes",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "90\n",
        "expectedOutput": "No",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2106,
    "subTopicId": 2,
    "title": "Number Ends with Zero",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether the last digit of non-negative integer n is 0. Print Yes or No.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print Yes or No.",
    "constraints": "0 <= n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "40\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "45\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "0\n",
        "expectedOutput": "Yes",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "1000\n",
        "expectedOutput": "Yes",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2107,
    "subTopicId": 2,
    "title": "Uppercase ASCII Check",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether a given character is an uppercase English letter (ASCII 65 to 90). Print Yes or No.",
    "inputFormat": "A single printable non-space character c.",
    "outputFormat": "Print Yes or No.",
    "constraints": "c is a printable non-space ASCII character",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "A\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "b\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "Z\n",
        "expectedOutput": "Yes",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "5\n",
        "expectedOutput": "No",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2108,
    "subTopicId": 2,
    "title": "Lowercase ASCII Value",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the integer ASCII value of a given lowercase letter.",
    "inputFormat": "A single lowercase letter (a to z).",
    "outputFormat": "Print its integer ASCII value.",
    "constraints": "a to z",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "a\n",
        "expectedOutput": "97"
      },
      {
        "id": 2,
        "inputData": "z\n",
        "expectedOutput": "122"
      },
      {
        "id": 3,
        "inputData": "m\n",
        "expectedOutput": "109",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "e\n",
        "expectedOutput": "101",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2109,
    "subTopicId": 2,
    "title": "Equivalent ASCII Character",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the ASCII character that corresponds to a given integer ASCII value n.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print the equivalent character.",
    "constraints": "33 <= n <= 126",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "65\n",
        "expectedOutput": "A"
      },
      {
        "id": 2,
        "inputData": "97\n",
        "expectedOutput": "a"
      },
      {
        "id": 3,
        "inputData": "48\n",
        "expectedOutput": "0",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "64\n",
        "expectedOutput": "@",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2110,
    "subTopicId": 2,
    "title": "ASCII Value of Character",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the integer ASCII value of any given printable non-space character c.",
    "inputFormat": "A single character c.",
    "outputFormat": "Print its integer ASCII value.",
    "constraints": "c is a printable non-space ASCII character",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "A\n",
        "expectedOutput": "65"
      },
      {
        "id": 2,
        "inputData": "@\n",
        "expectedOutput": "64"
      },
      {
        "id": 3,
        "inputData": "0\n",
        "expectedOutput": "48",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "z\n",
        "expectedOutput": "122",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2111,
    "subTopicId": 2,
    "title": "Number ASCII Check",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "If the character is a numeric digit ('0' to '9'), print its ASCII value. Otherwise print No.",
    "inputFormat": "A single character c.",
    "outputFormat": "Print its ASCII value or No.",
    "constraints": "c is a printable non-space ASCII character",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n",
        "expectedOutput": "53"
      },
      {
        "id": 2,
        "inputData": "x\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "0\n",
        "expectedOutput": "48",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "9\n",
        "expectedOutput": "57",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2112,
    "subTopicId": 2,
    "title": "Multiplication or Addition",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the product of two integers a and b if their product is at most 1000. Otherwise print their sum.",
    "inputFormat": "Two integers a and b on separate lines.",
    "outputFormat": "Print product if (a * b) <= 1000, otherwise print sum (a + b).",
    "constraints": "1 <= a, b <= 10000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "20\n30\n",
        "expectedOutput": "600"
      },
      {
        "id": 2,
        "inputData": "40\n30\n",
        "expectedOutput": "70"
      },
      {
        "id": 3,
        "inputData": "10\n100\n",
        "expectedOutput": "1000",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "50\n25\n",
        "expectedOutput": "75",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2113,
    "subTopicId": 2,
    "title": "Absolute Value",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the absolute value |n| of integer n.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print |n|.",
    "constraints": "-10^9 <= n <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "-7\n",
        "expectedOutput": "7"
      },
      {
        "id": 2,
        "inputData": "12\n",
        "expectedOutput": "12"
      },
      {
        "id": 3,
        "inputData": "0\n",
        "expectedOutput": "0",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "-1000000000\n",
        "expectedOutput": "1000000000",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2114,
    "subTopicId": 2,
    "title": "Smallest Number of Three",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the smallest of three integers a, b, and c.",
    "inputFormat": "Integers a, b, c on separate lines.",
    "outputFormat": "Print the smallest value.",
    "constraints": "-10^9 <= a, b, c <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n9\n2\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "-1\n-4\n0\n",
        "expectedOutput": "-4"
      },
      {
        "id": 3,
        "inputData": "7\n7\n7\n",
        "expectedOutput": "7",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "-10\n-20\n-5\n",
        "expectedOutput": "-20",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2115,
    "subTopicId": 2,
    "title": "Smallest Number of Two",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the smaller of two integers a and b.",
    "inputFormat": "Integers a and b on separate lines.",
    "outputFormat": "Print the smaller value.",
    "constraints": "-10^9 <= a, b <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Conditionals",
    "testCases": [
      {
        "id": 1,
        "inputData": "10\n20\n",
        "expectedOutput": "10"
      },
      {
        "id": 2,
        "inputData": "-3\n-8\n",
        "expectedOutput": "-8"
      },
      {
        "id": 3,
        "inputData": "5\n5\n",
        "expectedOutput": "5",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "0\n-1\n",
        "expectedOutput": "-1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 301,
    "subTopicId": 3,
    "title": "Print 1 to N",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a positive integer N, print all numbers from 1 to N on separate lines.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Print 1 to N, each on a new line.",
    "constraints": "1 <= N <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n = int(input().strip())\nfor i in range(1, n + 1):\n    print(i)",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n",
        "expectedOutput": "1\n2\n3"
      },
      {
        "id": 2,
        "inputData": "5\n",
        "expectedOutput": "1\n2\n3\n4\n5"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 302,
    "subTopicId": 3,
    "title": "Factorial of a Number",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given an integer n (0 <= n <= 12), calculate and print n! (factorial of n).",
    "inputFormat": "Integer n.",
    "outputFormat": "Factorial value.",
    "constraints": "0 <= n <= 12",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n = int(input().strip())\nf = 1\nfor i in range(2, n + 1):\n    f *= i\nprint(f)",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n",
        "expectedOutput": "120"
      },
      {
        "id": 2,
        "inputData": "0\n",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "4\n",
        "expectedOutput": "24",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 303,
    "subTopicId": 3,
    "title": "Sum of First N Natural Numbers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Calculate the sum of first N natural numbers (1 + 2 + ... + N).",
    "inputFormat": "Single integer N.",
    "outputFormat": "Sum of numbers.",
    "constraints": "1 <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n = int(input().strip())\nprint(n * (n + 1) // 2)",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "10\n",
        "expectedOutput": "55"
      },
      {
        "id": 2,
        "inputData": "100\n",
        "expectedOutput": "5050"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 304,
    "subTopicId": 3,
    "title": "Reverse a Number",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an integer N >= 0, reverse its digits and print the resulting integer.",
    "inputFormat": "Single non-negative integer N.",
    "outputFormat": "Reversed integer (no leading zeros).",
    "constraints": "0 <= N <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "1234",
        "expectedOutput": "4321"
      },
      {
        "id": 2,
        "inputData": "1200",
        "expectedOutput": "21"
      },
      {
        "id": 3,
        "inputData": "5",
        "expectedOutput": "5",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "0",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 305,
    "subTopicId": 3,
    "title": "Count Digits in an Integer",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an integer N, count and print the total number of digits in N.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Digit count.",
    "constraints": "-10^9 <= N <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "12345\n",
        "expectedOutput": "5"
      },
      {
        "id": 2,
        "inputData": "7\n",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "0\n",
        "expectedOutput": "1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 306,
    "subTopicId": 3,
    "title": "Check Prime Number",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given an integer N, print \"Prime\" if it is prime, otherwise print \"Not Prime\".",
    "inputFormat": "Single integer N.",
    "outputFormat": "\"Prime\" or \"Not Prime\".",
    "constraints": "1 <= N <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "7",
        "expectedOutput": "Prime"
      },
      {
        "id": 2,
        "inputData": "12",
        "expectedOutput": "Not Prime"
      },
      {
        "id": 3,
        "inputData": "1",
        "expectedOutput": "Not Prime",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "2",
        "expectedOutput": "Prime",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 307,
    "subTopicId": 3,
    "title": "Fibonacci Series First N Terms",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given integer N >= 1, print the first N Fibonacci numbers starting from 0 1 separated by spaces.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated Fibonacci sequence.",
    "constraints": "1 <= N <= 30",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "5",
        "expectedOutput": "0 1 1 2 3"
      },
      {
        "id": 2,
        "inputData": "1",
        "expectedOutput": "0"
      },
      {
        "id": 3,
        "inputData": "7",
        "expectedOutput": "0 1 1 2 3 5 8",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 308,
    "subTopicId": 3,
    "title": "Armstrong Number Checker",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given a non-negative integer N, check whether it is an Armstrong number (sum of each digit raised to total digits equals N). Print \"Armstrong\" or \"Not Armstrong\".",
    "inputFormat": "Single integer N.",
    "outputFormat": "\"Armstrong\" or \"Not Armstrong\".",
    "constraints": "0 <= N <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "153",
        "expectedOutput": "Armstrong"
      },
      {
        "id": 2,
        "inputData": "123",
        "expectedOutput": "Not Armstrong"
      },
      {
        "id": 3,
        "inputData": "9474",
        "expectedOutput": "Armstrong",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "0",
        "expectedOutput": "Armstrong",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 309,
    "subTopicId": 3,
    "title": "GCD of Two Numbers",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given two positive integers a and b, find and print their Greatest Common Divisor (GCD).",
    "inputFormat": "Two space-separated integers a and b.",
    "outputFormat": "Single integer GCD.",
    "constraints": "1 <= a, b <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "12 18",
        "expectedOutput": "6"
      },
      {
        "id": 2,
        "inputData": "17 13",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "100 25",
        "expectedOutput": "25",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 310,
    "subTopicId": 3,
    "title": "Digital Root (Sum Digits Until Single Digit)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Repeatedly sum all digits of non-negative integer N until a single-digit number remains, then print it.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Single-digit integer.",
    "constraints": "0 <= N <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "9875",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "38",
        "expectedOutput": "2"
      },
      {
        "id": 3,
        "inputData": "0",
        "expectedOutput": "0",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "99",
        "expectedOutput": "9",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2116,
    "subTopicId": 3,
    "title": "First N Numbers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first N natural numbers separated by spaces.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated numbers from 1 to N.",
    "constraints": "1 <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n",
        "expectedOutput": "1 2 3 4 5"
      },
      {
        "id": 2,
        "inputData": "3\n",
        "expectedOutput": "1 2 3"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "7\n",
        "expectedOutput": "1 2 3 4 5 6 7",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2117,
    "subTopicId": 3,
    "title": "First N Evens",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first N positive even numbers separated by spaces.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated first N positive even numbers.",
    "constraints": "1 <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n",
        "expectedOutput": "2 4 6 8 10"
      },
      {
        "id": 2,
        "inputData": "3\n",
        "expectedOutput": "2 4 6"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "2",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "4\n",
        "expectedOutput": "2 4 6 8",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2118,
    "subTopicId": 3,
    "title": "First N Odds",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first N positive odd numbers separated by spaces.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated first N positive odd numbers.",
    "constraints": "1 <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n",
        "expectedOutput": "1 3 5 7 9"
      },
      {
        "id": 2,
        "inputData": "3\n",
        "expectedOutput": "1 3 5"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "4\n",
        "expectedOutput": "1 3 5 7",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2119,
    "subTopicId": 3,
    "title": "Multiples of Two & Three",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print all numbers from 1 to N that are divisible by both 2 and 3.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated multiples of 2 and 3 from 1 to N.",
    "constraints": "6 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "20\n",
        "expectedOutput": "6 12 18"
      },
      {
        "id": 2,
        "inputData": "30\n",
        "expectedOutput": "6 12 18 24 30"
      },
      {
        "id": 3,
        "inputData": "6\n",
        "expectedOutput": "6",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "12\n",
        "expectedOutput": "6 12",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2120,
    "subTopicId": 3,
    "title": "Multiples of Two, Five, Seven",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print all numbers from 1 to N that are divisible by 2, 5, and 7.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated multiples of 2, 5, and 7 from 1 to N.",
    "constraints": "70 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "140\n",
        "expectedOutput": "70 140"
      },
      {
        "id": 2,
        "inputData": "210\n",
        "expectedOutput": "70 140 210"
      },
      {
        "id": 3,
        "inputData": "70\n",
        "expectedOutput": "70",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "285\n",
        "expectedOutput": "70 140 210 280",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2121,
    "subTopicId": 3,
    "title": "Multiples of Three, Five, Seven",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print all numbers from 1 to N that are divisible by 3, 5, and 7.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated multiples of 3, 5, and 7 from 1 to N.",
    "constraints": "105 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "210\n",
        "expectedOutput": "105 210"
      },
      {
        "id": 2,
        "inputData": "320\n",
        "expectedOutput": "105 210 315"
      },
      {
        "id": 3,
        "inputData": "105\n",
        "expectedOutput": "105",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "420\n",
        "expectedOutput": "105 210 315 420",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2122,
    "subTopicId": 3,
    "title": "Sum of Digits",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the sum of all digits of a positive integer num. Use long in Java to handle up to 10^10.",
    "inputFormat": "Single positive integer num.",
    "outputFormat": "Print the sum of digits.",
    "constraints": "0 < num <= 10^10",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "987654\n",
        "expectedOutput": "39"
      },
      {
        "id": 2,
        "inputData": "123456789\n",
        "expectedOutput": "45"
      },
      {
        "id": 3,
        "inputData": "10000000000\n",
        "expectedOutput": "1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "9\n",
        "expectedOutput": "9",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2123,
    "subTopicId": 3,
    "title": "Factors",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print all positive factors of n in ascending order.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Space-separated factors of n.",
    "constraints": "1 <= n <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "20\n",
        "expectedOutput": "1 2 4 5 10 20"
      },
      {
        "id": 2,
        "inputData": "15\n",
        "expectedOutput": "1 3 5 15"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "12\n",
        "expectedOutput": "1 2 3 4 6 12",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2124,
    "subTopicId": 3,
    "title": "Count Factors",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count the total number of positive factors of n.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print total count of factors.",
    "constraints": "1 <= n <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "20\n",
        "expectedOutput": "6"
      },
      {
        "id": 2,
        "inputData": "15\n",
        "expectedOutput": "4"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "36\n",
        "expectedOutput": "9",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2125,
    "subTopicId": 3,
    "title": "Prime Check",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether n is a prime number. Note that 1 is not prime. Print Yes or No.",
    "inputFormat": "Single integer n.",
    "outputFormat": "Print Yes or No.",
    "constraints": "1 <= n <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "11\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "15\n",
        "expectedOutput": "No"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "No",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "2\n",
        "expectedOutput": "Yes",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2126,
    "subTopicId": 3,
    "title": "Prime Numbers Up to N",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print all prime numbers from 2 to N separated by spaces.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated primes from 2 to N.",
    "constraints": "2 <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "20\n",
        "expectedOutput": "2 3 5 7 11 13 17 19"
      },
      {
        "id": 2,
        "inputData": "10\n",
        "expectedOutput": "2 3 5 7"
      },
      {
        "id": 3,
        "inputData": "2\n",
        "expectedOutput": "2",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "3\n",
        "expectedOutput": "2 3",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2127,
    "subTopicId": 3,
    "title": "Prime Numbers Between N1 and N2",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print all prime numbers from N1 to N2, inclusive. Print -1 if there are none.",
    "inputFormat": "Integers N1 and N2 on separate lines.",
    "outputFormat": "Space-separated primes or -1.",
    "constraints": "1 <= N1 <= N2 <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "10\n30\n",
        "expectedOutput": "11 13 17 19 23 29"
      },
      {
        "id": 2,
        "inputData": "24\n28\n",
        "expectedOutput": "-1"
      },
      {
        "id": 3,
        "inputData": "1\n5\n",
        "expectedOutput": "2 3 5",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "14\n16\n",
        "expectedOutput": "-1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2128,
    "subTopicId": 3,
    "title": "First N Prime Numbers",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print the first N prime numbers separated by spaces.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Space-separated first N prime numbers.",
    "constraints": "1 <= N <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n",
        "expectedOutput": "2 3 5 7 11"
      },
      {
        "id": 2,
        "inputData": "8\n",
        "expectedOutput": "2 3 5 7 11 13 17 19"
      },
      {
        "id": 3,
        "inputData": "1\n",
        "expectedOutput": "2",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "3\n",
        "expectedOutput": "2 3 5",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2129,
    "subTopicId": 3,
    "title": "Highest Common Factor (HCF)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Find the largest number that divides both N and M (HCF).",
    "inputFormat": "Integers N and M on separate lines.",
    "outputFormat": "Print the HCF of N and M.",
    "constraints": "1 <= N, M <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "12\n18\n",
        "expectedOutput": "6"
      },
      {
        "id": 2,
        "inputData": "17\n5\n",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "100\n25\n",
        "expectedOutput": "25",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "9\n9\n",
        "expectedOutput": "9",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2130,
    "subTopicId": 3,
    "title": "Common Factors of N and M",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print every positive factor shared by both N and M, in ascending order.",
    "inputFormat": "Integers N and M on separate lines.",
    "outputFormat": "Space-separated common factors.",
    "constraints": "1 <= N, M <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "12\n18\n",
        "expectedOutput": "1 2 3 6"
      },
      {
        "id": 2,
        "inputData": "20\n30\n",
        "expectedOutput": "1 2 5 10"
      },
      {
        "id": 3,
        "inputData": "7\n13\n",
        "expectedOutput": "1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "8\n12\n",
        "expectedOutput": "1 2 4",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2131,
    "subTopicId": 3,
    "title": "Common Multiples",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print the first K positive common multiples of N and M separated by spaces.",
    "inputFormat": "Integers N, M, and K on separate lines.",
    "outputFormat": "Space-separated first K common multiples.",
    "constraints": "1 <= N, M <= 1000; 1 <= K <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n6\n3\n",
        "expectedOutput": "12 24 36"
      },
      {
        "id": 2,
        "inputData": "3\n5\n4\n",
        "expectedOutput": "15 30 45 60"
      },
      {
        "id": 3,
        "inputData": "6\n6\n2\n",
        "expectedOutput": "6 12",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "2\n4\n5\n",
        "expectedOutput": "4 8 12 16 20",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2132,
    "subTopicId": 3,
    "title": "Lowest Common Factor (LCF)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Find the smallest common factor of N and M that is greater than 1. Print -1 if there is none.",
    "inputFormat": "Integers N and M on separate lines.",
    "outputFormat": "Print LCF (> 1) or -1.",
    "constraints": "1 <= N, M <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "12\n18\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "7\n9\n",
        "expectedOutput": "-1"
      },
      {
        "id": 3,
        "inputData": "15\n25\n",
        "expectedOutput": "5",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "1\n10\n",
        "expectedOutput": "-1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2133,
    "subTopicId": 3,
    "title": "LCF Excluding 1, 2",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Find the smallest common factor of N and M that is greater than 2. Print -1 if there is none.",
    "inputFormat": "Integers N and M on separate lines.",
    "outputFormat": "Print smallest common factor (> 2) or -1.",
    "constraints": "1 <= N, M <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Loops",
    "testCases": [
      {
        "id": 1,
        "inputData": "12\n18\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "8\n12\n",
        "expectedOutput": "4"
      },
      {
        "id": 3,
        "inputData": "6\n10\n",
        "expectedOutput": "-1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "14\n21\n",
        "expectedOutput": "7",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 401,
    "subTopicId": 4,
    "title": "Array Sum",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an array of size n, compute the sum of all elements in the array.",
    "inputFormat": "Line 1: n. Line 2: n space-separated integers.",
    "outputFormat": "Print total sum.",
    "constraints": "1 <= n <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n = int(input().strip())\narr = list(map(int, input().split()))\nprint(sum(arr[:n]))",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 2 3 4\n",
        "expectedOutput": "10"
      },
      {
        "id": 2,
        "inputData": "3\n10 20 30\n",
        "expectedOutput": "60"
      },
      {
        "id": 3,
        "inputData": "5\n-5 5 -10 10 0\n",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 402,
    "subTopicId": 4,
    "title": "Find Maximum in Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find and print the maximum integer in an array of size n.",
    "inputFormat": "Line 1: n. Line 2: n integers.",
    "outputFormat": "Max integer.",
    "constraints": "1 <= n <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n = int(input().strip())\narr = list(map(int, input().split()))\nprint(max(arr[:n]))",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 1 9 4 7\n",
        "expectedOutput": "9"
      },
      {
        "id": 2,
        "inputData": "3\n-10 -50 -5\n",
        "expectedOutput": "-5"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 403,
    "subTopicId": 4,
    "title": "Search Element in Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an array of size n and a key k, print the 0-based index of k if found, else print -1.",
    "inputFormat": "Line 1: n. Line 2: n integers. Line 3: target k.",
    "outputFormat": "Index of k or -1.",
    "constraints": "1 <= n <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n = int(input().strip())\narr = list(map(int, input().split()))\nk = int(input().strip())\nprint(arr.index(k) if k in arr else -1)",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n10 20 30 40 50\n30\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "4\n1 2 3 4\n99\n",
        "expectedOutput": "-1"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 404,
    "subTopicId": 4,
    "title": "Reverse an Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an array of N integers, reverse it in-place and print the elements separated by spaces.",
    "inputFormat": "Line 1: N. Line 2: N space-separated integers.",
    "outputFormat": "Space-separated reversed integers.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5",
        "expectedOutput": "5 4 3 2 1"
      },
      {
        "id": 2,
        "inputData": "1\n42",
        "expectedOutput": "42"
      },
      {
        "id": 3,
        "inputData": "4\n10 20 30 40",
        "expectedOutput": "40 30 20 10",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 405,
    "subTopicId": 4,
    "title": "Count Even and Odd Elements",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count the number of even and odd integers in an array and print them on one line as `<even> <odd>`.",
    "inputFormat": "Line 1: N. Line 2: N space-separated integers.",
    "outputFormat": "Two integers: evenCount oddCount.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5",
        "expectedOutput": "2 3"
      },
      {
        "id": 2,
        "inputData": "4\n2 4 6 8",
        "expectedOutput": "4 0"
      },
      {
        "id": 3,
        "inputData": "3\n-3 -2 0",
        "expectedOutput": "2 1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 406,
    "subTopicId": 4,
    "title": "Second Largest Distinct Element",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Find the second largest distinct element in an array without sorting. If all elements are equal, print -1.",
    "inputFormat": "Line 1: N. Line 2: N integers.",
    "outputFormat": "Second largest distinct integer or -1.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n10 20 4 45 99",
        "expectedOutput": "45"
      },
      {
        "id": 2,
        "inputData": "4\n5 5 5 5",
        "expectedOutput": "-1"
      },
      {
        "id": 3,
        "inputData": "4\n-1 -2 -3 -4",
        "expectedOutput": "-2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 407,
    "subTopicId": 4,
    "title": "Check Whether Array Is Sorted",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an array of N integers, print \"Sorted\" if it is sorted in non-decreasing order, else print \"Not Sorted\".",
    "inputFormat": "Line 1: N. Line 2: N integers.",
    "outputFormat": "\"Sorted\" or \"Not Sorted\".",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 2 4 5",
        "expectedOutput": "Sorted"
      },
      {
        "id": 2,
        "inputData": "4\n1 4 2 3",
        "expectedOutput": "Not Sorted"
      },
      {
        "id": 3,
        "inputData": "1\n9",
        "expectedOutput": "Sorted",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 408,
    "subTopicId": 4,
    "title": "Left Rotate Array by K Positions",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given an array of N integers and an integer K, left-rotate the array by K positions and print space-separated values.",
    "inputFormat": "Line 1: N. Line 2: N integers. Line 3: K.",
    "outputFormat": "Space-separated rotated array.",
    "constraints": "1 <= N <= 10^5, 0 <= K <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n2",
        "expectedOutput": "3 4 5 1 2"
      },
      {
        "id": 2,
        "inputData": "4\n10 20 30 40\n5",
        "expectedOutput": "20 30 40 10"
      },
      {
        "id": 3,
        "inputData": "3\n7 8 9\n0",
        "expectedOutput": "7 8 9",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 409,
    "subTopicId": 4,
    "title": "Move All Zeros to End",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Move all zero elements to the end of the array while maintaining relative order of non-zero elements.",
    "inputFormat": "Line 1: N. Line 2: N integers.",
    "outputFormat": "Space-separated modified array.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n0 1 0 3 12",
        "expectedOutput": "1 3 12 0 0"
      },
      {
        "id": 2,
        "inputData": "3\n0 0 0",
        "expectedOutput": "0 0 0"
      },
      {
        "id": 3,
        "inputData": "4\n4 5 6 7",
        "expectedOutput": "4 5 6 7",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 410,
    "subTopicId": 4,
    "title": "Find Missing Number in 1 to N",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given N (size of sequence 1..N) and N-1 distinct integers in [1, N], find the missing integer.",
    "inputFormat": "Line 1: N. Line 2: N-1 space-separated integers.",
    "outputFormat": "Print the missing integer.",
    "constraints": "2 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 4 5",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "3\n2 3",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "2\n1",
        "expectedOutput": "2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 501,
    "subTopicId": 5,
    "title": "Maximum Subarray Sum",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and print its sum (Kadane's Algorithm).",
    "inputFormat": "Line 1: n. Line 2: n space-separated integers.",
    "outputFormat": "Print the maximum subarray sum.",
    "constraints": "1 <= n <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n-2 1 -3 4 -1\n",
        "expectedOutput": "4"
      },
      {
        "id": 2,
        "inputData": "4\n1 2 3 4\n",
        "expectedOutput": "10"
      },
      {
        "id": 3,
        "inputData": "3\n-5 -2 -9\n",
        "expectedOutput": "-2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 502,
    "subTopicId": 5,
    "title": "Maximum Sum Subarray of Size K",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an array of N integers and an integer K, find the maximum sum of any contiguous subarray of size K.",
    "inputFormat": "Line 1: N. Line 2: N integers. Line 3: K.",
    "outputFormat": "Maximum window sum.",
    "constraints": "1 <= K <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n2 1 5 1 3 2\n3",
        "expectedOutput": "9"
      },
      {
        "id": 2,
        "inputData": "4\n1 9 -1 -2\n2",
        "expectedOutput": "8"
      },
      {
        "id": 3,
        "inputData": "3\n5 5 5\n3",
        "expectedOutput": "15",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 503,
    "subTopicId": 5,
    "title": "Count Subarrays With Sum Equals K",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given an integer array of size N and target integer K, print the total number of continuous subarrays whose sum equals K.",
    "inputFormat": "Line 1: N. Line 2: N integers. Line 3: K.",
    "outputFormat": "Total count of subarrays.",
    "constraints": "1 <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n1 1 1\n2",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n3",
        "expectedOutput": "2"
      },
      {
        "id": 3,
        "inputData": "4\n1 -1 1 -1\n0",
        "expectedOutput": "4",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 504,
    "subTopicId": 5,
    "title": "Longest Subarray With Zero Sum",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Find the length of the longest contiguous subarray whose sum of elements is 0.",
    "inputFormat": "Line 1: N. Line 2: N integers.",
    "outputFormat": "Length of longest 0-sum subarray.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "8\n15 -2 2 -8 1 7 10 23",
        "expectedOutput": "5"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3",
        "expectedOutput": "0"
      },
      {
        "id": 3,
        "inputData": "4\n0 0 0 0",
        "expectedOutput": "4",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 505,
    "subTopicId": 5,
    "title": "Minimum Size Subarray Sum >= Target",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given positive integers and target S, find the minimal length of a contiguous subarray whose sum >= S. Print 0 if impossible.",
    "inputFormat": "Line 1: N. Line 2: N positive integers. Line 3: S.",
    "outputFormat": "Minimal subarray length or 0.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n2 3 1 2 4 3\n7",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "3\n1 4 4\n4",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "4\n1 1 1 1\n10",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 506,
    "subTopicId": 5,
    "title": "Equilibrium Index of an Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the first 0-based index i where sum of elements left of i equals sum of elements right of i. Print -1 if none.",
    "inputFormat": "Line 1: N. Line 2: N integers.",
    "outputFormat": "First equilibrium index or -1.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 7 3 6 5 6",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3",
        "expectedOutput": "-1"
      },
      {
        "id": 3,
        "inputData": "3\n2 1 -1",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 507,
    "subTopicId": 5,
    "title": "Maximum Product Subarray",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given an integer array nums, find the contiguous subarray that has the largest product and print the product.",
    "inputFormat": "Line 1: N. Line 2: N integers.",
    "outputFormat": "Maximum product.",
    "constraints": "1 <= N <= 2*10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n2 3 -2 4",
        "expectedOutput": "6"
      },
      {
        "id": 2,
        "inputData": "3\n-2 0 -1",
        "expectedOutput": "0"
      },
      {
        "id": 3,
        "inputData": "3\n-2 3 -4",
        "expectedOutput": "24",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 508,
    "subTopicId": 5,
    "title": "Subarray With Given Positive Sum Bounds",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given non-negative integer array and target S, print 1-based start and end indices `L R` of the first subarray with sum == S, or `-1`.",
    "inputFormat": "Line 1: N. Line 2: N integers. Line 3: S.",
    "outputFormat": "`L R` (1-based) or `-1`.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 7 5\n12",
        "expectedOutput": "2 4"
      },
      {
        "id": 2,
        "inputData": "4\n1 4 20 3\n30",
        "expectedOutput": "-1"
      },
      {
        "id": 3,
        "inputData": "3\n5 10 2\n5",
        "expectedOutput": "1 1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 509,
    "subTopicId": 5,
    "title": "Product of Array Except Self",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given an array of N integers, print an array where each element at index i is the product of all elements except arr[i].",
    "inputFormat": "Line 1: N. Line 2: N integers.",
    "outputFormat": "Space-separated N integers.",
    "constraints": "2 <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 2 3 4",
        "expectedOutput": "24 12 8 6"
      },
      {
        "id": 2,
        "inputData": "5\n-1 1 0 -3 3",
        "expectedOutput": "0 0 9 0 0"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 510,
    "subTopicId": 5,
    "title": "Longest Subarray With Equal 0s and 1s",
    "questionType": "CODING",
    "difficulty": "HARD",
    "marks": 20,
    "description": "Given a binary array consisting only of 0s and 1s, find the maximum length of a contiguous subarray with equal numbers of 0s and 1s.",
    "inputFormat": "Line 1: N. Line 2: N binary integers (0 or 1).",
    "outputFormat": "Maximum subarray length.",
    "constraints": "1 <= N <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Arrays,Subarray",
    "testCases": [
      {
        "id": 1,
        "inputData": "2\n0 1",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "6\n0 1 0 0 1 0",
        "expectedOutput": "4"
      },
      {
        "id": 3,
        "inputData": "4\n1 1 1 1",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 601,
    "subTopicId": 6,
    "title": "Matrix Diagonal Sum",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a square matrix of size N x N, calculate the sum of primary and secondary diagonal elements without counting the center element twice.",
    "inputFormat": "Line 1: N. Next N lines: N space-separated integers each.",
    "outputFormat": "Print total diagonal sum.",
    "constraints": "1 <= N <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n1 2 3\n4 5 6\n7 8 9",
        "expectedOutput": "25"
      },
      {
        "id": 2,
        "inputData": "2\n1 1\n1 1",
        "expectedOutput": "4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 602,
    "subTopicId": 6,
    "title": "Row-Wise Sum of Matrix",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an R x C matrix, print the sum of each row separated by spaces on a single line.",
    "inputFormat": "Line 1: R C. Next R lines: C integers.",
    "outputFormat": "Space-separated row sums.",
    "constraints": "1 <= R, C <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "2 3\n1 2 3\n4 5 6",
        "expectedOutput": "6 15"
      },
      {
        "id": 2,
        "inputData": "3 2\n10 20\n30 40\n50 60",
        "expectedOutput": "30 70 110"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 603,
    "subTopicId": 6,
    "title": "Transpose of a Matrix",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an R x C matrix, print its transpose (C x R matrix), each row on a new line.",
    "inputFormat": "Line 1: R C. Next R lines: C integers.",
    "outputFormat": "Transposed C rows.",
    "constraints": "1 <= R, C <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "2 3\n1 2 3\n4 5 6",
        "expectedOutput": "1 4\n2 5\n3 6"
      },
      {
        "id": 2,
        "inputData": "2 2\n1 2\n3 4",
        "expectedOutput": "1 3\n2 4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 604,
    "subTopicId": 6,
    "title": "Search Element in Sorted 2D Matrix",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given an R x C matrix where rows and columns are sorted in ascending order, and target K, print \"Found\" or \"Not Found\".",
    "inputFormat": "Line 1: R C. Next R lines: C integers. Last line: K.",
    "outputFormat": "\"Found\" or \"Not Found\".",
    "constraints": "1 <= R, C <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3 3\n1 4 7\n2 5 8\n3 6 9\n5",
        "expectedOutput": "Found"
      },
      {
        "id": 2,
        "inputData": "2 2\n1 3\n4 7\n6",
        "expectedOutput": "Not Found"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 605,
    "subTopicId": 6,
    "title": "Rotate Square Matrix 90 Degrees Clockwise",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given an N x N matrix, rotate it 90 degrees clockwise and print the rotated matrix.",
    "inputFormat": "Line 1: N. Next N lines: N integers.",
    "outputFormat": "Rotated N x N matrix.",
    "constraints": "1 <= N <= 50",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n1 2 3\n4 5 6\n7 8 9",
        "expectedOutput": "7 4 1\n8 5 2\n9 6 3"
      },
      {
        "id": 2,
        "inputData": "2\n1 2\n3 4",
        "expectedOutput": "3 1\n4 2"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 606,
    "subTopicId": 6,
    "title": "Spiral Order Matrix Traversal",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given an R x C matrix, print all elements in clockwise spiral order separated by spaces.",
    "inputFormat": "Line 1: R C. Next R lines: C integers.",
    "outputFormat": "Space-separated elements in spiral order.",
    "constraints": "1 <= R, C <= 50",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3 3\n1 2 3\n4 5 6\n7 8 9",
        "expectedOutput": "1 2 3 6 9 8 7 4 5"
      },
      {
        "id": 2,
        "inputData": "2 3\n1 2 3\n4 5 6",
        "expectedOutput": "1 2 3 6 5 4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 607,
    "subTopicId": 6,
    "title": "Boundary Elements Sum of Matrix",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Calculate and print the sum of all boundary (outer border) elements of an R x C matrix.",
    "inputFormat": "Line 1: R C. Next R lines: C integers.",
    "outputFormat": "Integer sum of boundary elements.",
    "constraints": "1 <= R, C <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3 3\n1 2 3\n4 5 6\n7 8 9",
        "expectedOutput": "40"
      },
      {
        "id": 2,
        "inputData": "2 2\n1 2\n3 4",
        "expectedOutput": "10"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 608,
    "subTopicId": 6,
    "title": "Check Identity Matrix",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given an N x N matrix, print \"Yes\" if it is an identity matrix (1s on main diagonal, 0s elsewhere), else print \"No\".",
    "inputFormat": "Line 1: N. Next N lines: N integers.",
    "outputFormat": "\"Yes\" or \"No\".",
    "constraints": "1 <= N <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n1 0 0\n0 1 0\n0 0 1",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "2\n1 0\n1 1",
        "expectedOutput": "No"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 609,
    "subTopicId": 6,
    "title": "Maximum Element in Each Row",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the largest element in each row of an R x C matrix and print them space-separated.",
    "inputFormat": "Line 1: R C. Next R lines: C integers.",
    "outputFormat": "Space-separated row maximums.",
    "constraints": "1 <= R, C <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3 3\n1 9 2\n4 5 6\n8 3 7",
        "expectedOutput": "9 6 8"
      },
      {
        "id": 2,
        "inputData": "2 2\n-5 -2\n-10 -1",
        "expectedOutput": "-2 -1"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 610,
    "subTopicId": 6,
    "title": "Set Matrix Zeros",
    "questionType": "CODING",
    "difficulty": "HARD",
    "marks": 20,
    "description": "Given an R x C matrix, if an element is 0, set its entire row and column to 0 and print the updated matrix.",
    "inputFormat": "Line 1: R C. Next R lines: C integers.",
    "outputFormat": "Modified R x C matrix.",
    "constraints": "1 <= R, C <= 50",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Matrix",
    "testCases": [
      {
        "id": 1,
        "inputData": "3 3\n1 1 1\n1 0 1\n1 1 1",
        "expectedOutput": "1 0 1\n0 0 0\n1 0 1"
      },
      {
        "id": 2,
        "inputData": "2 3\n0 1 2\n3 4 5",
        "expectedOutput": "0 0 0\n0 4 5"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 901,
    "subTopicId": 7,
    "title": "Reverse a String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a string, reverse its characters and print the reversed string. Solve without built-in reverse().",
    "inputFormat": "Single line string S.",
    "outputFormat": "Print the reversed string.",
    "constraints": "1 <= |S| <= 10^4\nConcept: String traversal, two pointers.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine();\n        StringBuilder rev = new StringBuilder();\n        for (int i = s.length() - 1; i >= 0; i--) rev.append(s.charAt(i));\n        System.out.println(rev.toString());\n    }\n}",
    "starterCodePython": "s = input()\nprint(s[::-1])",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "hello",
        "expectedOutput": "olleh"
      },
      {
        "id": 2,
        "inputData": "Java",
        "expectedOutput": "avaJ"
      },
      {
        "id": 3,
        "inputData": "a",
        "expectedOutput": "a",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "level",
        "expectedOutput": "level",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 902,
    "subTopicId": 7,
    "title": "Check Whether a String Is a Palindrome",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether the given string is a case-sensitive palindrome (spaces included). Print \"Palindrome\" or \"Not Palindrome\".",
    "inputFormat": "Single line string S.",
    "outputFormat": "\"Palindrome\" or \"Not Palindrome\".",
    "constraints": "1 <= |S| <= 10^4\nConcept: Two pointers, character comparison.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "madam",
        "expectedOutput": "Palindrome"
      },
      {
        "id": 2,
        "inputData": "Java",
        "expectedOutput": "Not Palindrome"
      },
      {
        "id": 3,
        "inputData": "abba",
        "expectedOutput": "Palindrome",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "a",
        "expectedOutput": "Palindrome",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 903,
    "subTopicId": 7,
    "title": "Count Vowels and Consonants",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count total vowels (a, e, i, o, u, case-insensitive) and English consonants, ignoring digits, spaces, and symbols.",
    "inputFormat": "Single line string S.",
    "outputFormat": "Line 1: Vowels = <v>\nLine 2: Consonants = <c>",
    "constraints": "1 <= |S| <= 10^4\nConcept: ASCII range check.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Hello World",
        "expectedOutput": "Vowels = 3\nConsonants = 7"
      },
      {
        "id": 2,
        "inputData": "AEIOU",
        "expectedOutput": "Vowels = 5\nConsonants = 0"
      },
      {
        "id": 3,
        "inputData": "Java17!",
        "expectedOutput": "Vowels = 2\nConsonants = 2",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "12345",
        "expectedOutput": "Vowels = 0\nConsonants = 0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 904,
    "subTopicId": 7,
    "title": "Count Uppercase, Lowercase, Digits and Special Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count uppercase letters, lowercase letters, digits (0-9), and special characters (excluding spaces? No, count non-alphanumeric characters as specified).",
    "inputFormat": "Single line string S.",
    "outputFormat": "4 lines:\nUppercase = <u>\nLowercase = <l>\nDigits = <d>\nSpecial = <s>",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java@2026!",
        "expectedOutput": "Uppercase = 1\nLowercase = 3\nDigits = 4\nSpecial = 2"
      },
      {
        "id": 2,
        "inputData": "HELLO",
        "expectedOutput": "Uppercase = 5\nLowercase = 0\nDigits = 0\nSpecial = 0"
      },
      {
        "id": 3,
        "inputData": "a1#",
        "expectedOutput": "Uppercase = 0\nLowercase = 1\nDigits = 1\nSpecial = 1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 905,
    "subTopicId": 7,
    "title": "Find String Length Without Using length()",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find and print the length of a given string without calling length() / len().",
    "inputFormat": "Single line string S.",
    "outputFormat": "Integer length of S.",
    "constraints": "0 <= |S| <= 10^4\nConcept: Iteration / toCharArray().",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "programming",
        "expectedOutput": "11"
      },
      {
        "id": 2,
        "inputData": "Java",
        "expectedOutput": "4"
      },
      {
        "id": 3,
        "inputData": "a",
        "expectedOutput": "1",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "hello world",
        "expectedOutput": "11",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 906,
    "subTopicId": 7,
    "title": "Remove Spaces From a String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all space characters (' ') from a given string and print the result.",
    "inputFormat": "Single line string S.",
    "outputFormat": "String with spaces removed.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "hello world",
        "expectedOutput": "helloworld"
      },
      {
        "id": 2,
        "inputData": "a b c d",
        "expectedOutput": "abcd"
      },
      {
        "id": 3,
        "inputData": "Java",
        "expectedOutput": "Java",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 907,
    "subTopicId": 7,
    "title": "Remove All White Spaces",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all whitespace characters (spaces and tabs) from a multi-token line without using built-in replaceAll().",
    "inputFormat": "Single line string S.",
    "outputFormat": "String with all whitespace removed.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "  hello   world  ",
        "expectedOutput": "helloworld"
      },
      {
        "id": 2,
        "inputData": "Java\tProgramming",
        "expectedOutput": "JavaProgramming"
      },
      {
        "id": 3,
        "inputData": "abc",
        "expectedOutput": "abc",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 908,
    "subTopicId": 7,
    "title": "Toggle the Case of Every Character",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Convert every uppercase character to lowercase and every lowercase character to uppercase without changing non-letters.",
    "inputFormat": "Single line string S.",
    "outputFormat": "Case-toggled string.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "HeLLo",
        "expectedOutput": "hEllO"
      },
      {
        "id": 2,
        "inputData": "Java17",
        "expectedOutput": "jAVA17"
      },
      {
        "id": 3,
        "inputData": "abc",
        "expectedOutput": "ABC",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "XYZ",
        "expectedOutput": "xyz",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 909,
    "subTopicId": 7,
    "title": "Convert Lowercase to Uppercase Without toUpperCase()",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Convert all lowercase letters ('a'..'z') in a string to uppercase using ASCII arithmetic (ch - 32).",
    "inputFormat": "Single line string S.",
    "outputFormat": "Uppercase string.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "hello",
        "expectedOutput": "HELLO"
      },
      {
        "id": 2,
        "inputData": "Java17!",
        "expectedOutput": "JAVA17!"
      },
      {
        "id": 3,
        "inputData": "code",
        "expectedOutput": "CODE",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 910,
    "subTopicId": 7,
    "title": "Convert Uppercase to Lowercase Without toLowerCase()",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Convert all uppercase letters ('A'..'Z') in a string to lowercase using ASCII arithmetic (ch + 32).",
    "inputFormat": "Single line string S.",
    "outputFormat": "Lowercase string.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "HELLO",
        "expectedOutput": "hello"
      },
      {
        "id": 2,
        "inputData": "JaVa17!",
        "expectedOutput": "java17!"
      },
      {
        "id": 3,
        "inputData": "CODE",
        "expectedOutput": "code",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 911,
    "subTopicId": 7,
    "title": "Find the Frequency of Each Character",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Count frequency of each character in order of first appearance (case-sensitive) and print as `<char>: <count>` per line.",
    "inputFormat": "Single word/string S.",
    "outputFormat": "One `<char>: <count>` line per distinct character.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "banana",
        "expectedOutput": "b: 1\na: 3\nn: 2"
      },
      {
        "id": 2,
        "inputData": "aabcc",
        "expectedOutput": "a: 2\nb: 1\nc: 2"
      },
      {
        "id": 3,
        "inputData": "a",
        "expectedOutput": "a: 1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 912,
    "subTopicId": 7,
    "title": "Find the First Non-Repeating Character",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Find and print the first character that occurs only once in the string. If none, print \"None\".",
    "inputFormat": "Single string S.",
    "outputFormat": "First non-repeating character or \"None\".",
    "constraints": "1 <= |S| <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "swiss",
        "expectedOutput": "w"
      },
      {
        "id": 2,
        "inputData": "aabbcc",
        "expectedOutput": "None"
      },
      {
        "id": 3,
        "inputData": "leetcode",
        "expectedOutput": "l",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "x",
        "expectedOutput": "x",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 913,
    "subTopicId": 7,
    "title": "Find the First Repeating Character",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Find and print the first character that repeats (lowest index of second occurrence or first char with count > 1—specifically first char with earliest repeat appearance). Print \"None\" if all unique.",
    "inputFormat": "Single string S.",
    "outputFormat": "First repeating character or \"None\".",
    "constraints": "1 <= |S| <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abca",
        "expectedOutput": "a"
      },
      {
        "id": 2,
        "inputData": "hello",
        "expectedOutput": "l"
      },
      {
        "id": 3,
        "inputData": "abcd",
        "expectedOutput": "None",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "abba",
        "expectedOutput": "b",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 914,
    "subTopicId": 7,
    "title": "Remove Duplicate Characters From a String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove duplicate characters from a string while preserving order of first occurrence.",
    "inputFormat": "Single line string S.",
    "outputFormat": "Deduplicated string.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "programming",
        "expectedOutput": "progamin"
      },
      {
        "id": 2,
        "inputData": "aabbcc",
        "expectedOutput": "abc"
      },
      {
        "id": 3,
        "inputData": "hello",
        "expectedOutput": "helo",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 915,
    "subTopicId": 7,
    "title": "Check Whether Two Strings Are Anagrams",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given two words S1 and S2 on separate lines (case-insensitive), print \"Anagram\" if one is a rearrangement of the other, else \"Not Anagram\".",
    "inputFormat": "Line 1: S1\nLine 2: S2",
    "outputFormat": "\"Anagram\" or \"Not Anagram\".",
    "constraints": "1 <= |S1|, |S2| <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "listen\nsilent",
        "expectedOutput": "Anagram"
      },
      {
        "id": 2,
        "inputData": "hello\nworld",
        "expectedOutput": "Not Anagram"
      },
      {
        "id": 3,
        "inputData": "Dormitory\nDirtyRoom",
        "expectedOutput": "Anagram",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 916,
    "subTopicId": 7,
    "title": "Check Whether One String Is a Rotation of Another",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given two strings S1 and S2, print \"Rotation\" if S2 is a circular rotation of S1, else print \"Not Rotation\".",
    "inputFormat": "Line 1: S1\nLine 2: S2",
    "outputFormat": "\"Rotation\" or \"Not Rotation\".",
    "constraints": "1 <= |S1|, |S2| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abcd\ncdab",
        "expectedOutput": "Rotation"
      },
      {
        "id": 2,
        "inputData": "abcd\nacbd",
        "expectedOutput": "Not Rotation"
      },
      {
        "id": 3,
        "inputData": "abc\nabc",
        "expectedOutput": "Rotation",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 917,
    "subTopicId": 7,
    "title": "Count the Number of Words in a Sentence",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count the number of space-delimited words in a sentence, handling multiple spaces safely.",
    "inputFormat": "Single line sentence S.",
    "outputFormat": "Integer word count.",
    "constraints": "0 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java is fun",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "  Hello   World  ",
        "expectedOutput": "2"
      },
      {
        "id": 3,
        "inputData": "Programming",
        "expectedOutput": "1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 918,
    "subTopicId": 7,
    "title": "Find the Longest Word in a Sentence",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a sentence, find and print the longest word (if tie, print the first longest word).",
    "inputFormat": "Single line sentence S.",
    "outputFormat": "Longest word.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java is very powerful",
        "expectedOutput": "powerful"
      },
      {
        "id": 2,
        "inputData": "I love coding",
        "expectedOutput": "coding"
      },
      {
        "id": 3,
        "inputData": "cat dog",
        "expectedOutput": "cat",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 919,
    "subTopicId": 7,
    "title": "Reverse Each Word in a Sentence",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Reverse each individual word in a sentence while keeping original word order intact.",
    "inputFormat": "Single line sentence S.",
    "outputFormat": "Sentence with each word reversed.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Hello World",
        "expectedOutput": "olleH dlroW"
      },
      {
        "id": 2,
        "inputData": "Java Coding Lab",
        "expectedOutput": "avaJ gnidoC baL"
      },
      {
        "id": 3,
        "inputData": "abc",
        "expectedOutput": "cba",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 920,
    "subTopicId": 7,
    "title": "Reverse the Order of Words in a Sentence",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given a sentence, reverse the order of words without reversing characters inside words.",
    "inputFormat": "Single line sentence S.",
    "outputFormat": "Words in reversed order.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "I love Java",
        "expectedOutput": "Java love I"
      },
      {
        "id": 2,
        "inputData": "  Hello   World  ",
        "expectedOutput": "World Hello"
      },
      {
        "id": 3,
        "inputData": "coding",
        "expectedOutput": "coding",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 921,
    "subTopicId": 7,
    "title": "Check Whether a String Contains Only Digits",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check if all characters in non-empty string S are ASCII digits (0-9). Print \"Digits Only\" or \"Contains Non-Digits\".",
    "inputFormat": "Single line string S.",
    "outputFormat": "\"Digits Only\" or \"Contains Non-Digits\".",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "123456",
        "expectedOutput": "Digits Only"
      },
      {
        "id": 2,
        "inputData": "12a45",
        "expectedOutput": "Contains Non-Digits"
      },
      {
        "id": 3,
        "inputData": "0",
        "expectedOutput": "Digits Only",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "12 34",
        "expectedOutput": "Contains Non-Digits",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 922,
    "subTopicId": 7,
    "title": "Check Whether a String Contains Only Alphabets",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check if all characters in S are English alphabets (A-Z, a-z). Print \"Alphabets Only\" or \"Contains Non-Alphabets\".",
    "inputFormat": "Single line string S.",
    "outputFormat": "\"Alphabets Only\" or \"Contains Non-Alphabets\".",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "JavaCode",
        "expectedOutput": "Alphabets Only"
      },
      {
        "id": 2,
        "inputData": "Java17",
        "expectedOutput": "Contains Non-Alphabets"
      },
      {
        "id": 3,
        "inputData": "Hello World",
        "expectedOutput": "Contains Non-Alphabets",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 923,
    "subTopicId": 7,
    "title": "Replace a Character Without Using replace()",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a string S, a target character oldChar, and replacement character newChar, replace every occurrence manually.",
    "inputFormat": "Line 1: S\nLine 2: oldChar newChar",
    "outputFormat": "Modified string.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "banana\na o",
        "expectedOutput": "bonono"
      },
      {
        "id": 2,
        "inputData": "hello\nl x",
        "expectedOutput": "hexxo"
      },
      {
        "id": 3,
        "inputData": "java\nz x",
        "expectedOutput": "java",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 924,
    "subTopicId": 7,
    "title": "Remove a Particular Character From a String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given string S and character ch, print the string after removing all occurrences of ch.",
    "inputFormat": "Line 1: S\nLine 2: ch",
    "outputFormat": "Result string.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "programming\nm",
        "expectedOutput": "prograing"
      },
      {
        "id": 2,
        "inputData": "banana\na",
        "expectedOutput": "bnn"
      },
      {
        "id": 3,
        "inputData": "hello\nz",
        "expectedOutput": "hello",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 925,
    "subTopicId": 7,
    "title": "Find All Occurrences of a Substring",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given text S and pattern P, print all 0-based starting indices (space-separated) where P appears in S (allow overlaps). Print \"None\" if not found.",
    "inputFormat": "Line 1: S\nLine 2: P",
    "outputFormat": "Space-separated 0-based indices or \"None\".",
    "constraints": "1 <= |P| <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "ababa\naba",
        "expectedOutput": "0 2"
      },
      {
        "id": 2,
        "inputData": "hello\nll",
        "expectedOutput": "2"
      },
      {
        "id": 3,
        "inputData": "abcdef\nxyz",
        "expectedOutput": "None",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 926,
    "subTopicId": 7,
    "title": "Check Whether a Substring Exists",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given text S and pattern P, print \"Found\" if P is a substring of S, else print \"Not Found\".",
    "inputFormat": "Line 1: S\nLine 2: P",
    "outputFormat": "\"Found\" or \"Not Found\".",
    "constraints": "1 <= |P|, |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java Full Stack\nStack",
        "expectedOutput": "Found"
      },
      {
        "id": 2,
        "inputData": "programming\npython",
        "expectedOutput": "Not Found"
      },
      {
        "id": 3,
        "inputData": "hello\nhello",
        "expectedOutput": "Found",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 927,
    "subTopicId": 7,
    "title": "Find the Longest Common Prefix",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given N strings, find the longest common prefix among all of them. Print \"None\" if empty.",
    "inputFormat": "Line 1: N\nLine 2: N space-separated strings.",
    "outputFormat": "Longest common prefix or \"None\".",
    "constraints": "1 <= N <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\nflower flow flight",
        "expectedOutput": "fl"
      },
      {
        "id": 2,
        "inputData": "3\ndog racecar car",
        "expectedOutput": "None"
      },
      {
        "id": 3,
        "inputData": "2\ninternet internal",
        "expectedOutput": "inter",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 928,
    "subTopicId": 7,
    "title": "Compare Two Strings Without Using equals()",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Compare two strings character by character without calling equals(). Print \"Equal\" or \"Not Equal\".",
    "inputFormat": "Line 1: S1\nLine 2: S2",
    "outputFormat": "\"Equal\" or \"Not Equal\".",
    "constraints": "0 <= |S1|, |S2| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java\nJava",
        "expectedOutput": "Equal"
      },
      {
        "id": 2,
        "inputData": "Java\njava",
        "expectedOutput": "Not Equal"
      },
      {
        "id": 3,
        "inputData": "abc\nab",
        "expectedOutput": "Not Equal",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 929,
    "subTopicId": 7,
    "title": "Find the Shortest and Longest Word",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given a sentence, print the shortest word on line 1 and the longest word on line 2 (first match breaks ties).",
    "inputFormat": "Single line sentence S.",
    "outputFormat": "Line 1: Shortest = <word>\nLine 2: Longest = <word>",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java is a programming language",
        "expectedOutput": "Shortest = a\nLongest = programming"
      },
      {
        "id": 2,
        "inputData": "hello world",
        "expectedOutput": "Shortest = hello\nLongest = hello"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 930,
    "subTopicId": 7,
    "title": "Sort Characters in a String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Sort all characters in string S in ascending ASCII/alphabetical order and print the result.",
    "inputFormat": "Single string S.",
    "outputFormat": "Sorted string.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "dcba",
        "expectedOutput": "abcd"
      },
      {
        "id": 2,
        "inputData": "java",
        "expectedOutput": "aajv"
      },
      {
        "id": 3,
        "inputData": "programming",
        "expectedOutput": "aggimmnoprr",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 931,
    "subTopicId": 7,
    "title": "Find the Maximum Occurring Character",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Find the character with highest frequency in S (first occurring character breaks ties) and print `<char> <count>`.",
    "inputFormat": "Single string S.",
    "outputFormat": "<char> <count>",
    "constraints": "1 <= |S| <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "sample",
        "expectedOutput": "s 1"
      },
      {
        "id": 2,
        "inputData": "aabbbcc",
        "expectedOutput": "b 3"
      },
      {
        "id": 3,
        "inputData": "test",
        "expectedOutput": "t 2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 932,
    "subTopicId": 7,
    "title": "Check Whether a String Is a Pangram",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "A pangram contains every English alphabet letter a-z at least once (case-insensitive). Print \"Pangram\" or \"Not Pangram\".",
    "inputFormat": "Single line string S.",
    "outputFormat": "\"Pangram\" or \"Not Pangram\".",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "The quick brown fox jumps over the lazy dog",
        "expectedOutput": "Pangram"
      },
      {
        "id": 2,
        "inputData": "Hello Java World",
        "expectedOutput": "Not Pangram"
      },
      {
        "id": 3,
        "inputData": "Pack my box with five dozen liquor jugs",
        "expectedOutput": "Pangram",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 933,
    "subTopicId": 7,
    "title": "Check Whether a String Is a Valid Shuffle of Two Strings",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given S1, S2, and Result on separate lines, print \"Valid Shuffle\" if Result interleaves all chars of S1 and S2 preserving their relative orders, else \"Invalid Shuffle\".",
    "inputFormat": "Line 1: S1\nLine 2: S2\nLine 3: Result",
    "outputFormat": "\"Valid Shuffle\" or \"Invalid Shuffle\".",
    "constraints": "1 <= |S1|, |S2| <= 500",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "ab\ncd\nacbd",
        "expectedOutput": "Valid Shuffle"
      },
      {
        "id": 2,
        "inputData": "ab\ncd\nbaad",
        "expectedOutput": "Invalid Shuffle"
      },
      {
        "id": 3,
        "inputData": "xy\n12\nx12y",
        "expectedOutput": "Valid Shuffle",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 934,
    "subTopicId": 7,
    "title": "Longest Substring Without Repeating Characters",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given string S, find the length of the longest substring without repeating characters.",
    "inputFormat": "Single string S.",
    "outputFormat": "Integer length.",
    "constraints": "0 <= |S| <= 10^5\nConcept: Sliding window + HashSet.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abcabcbb",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "bbbbb",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "pwwkew",
        "expectedOutput": "3",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "abcdef",
        "expectedOutput": "6",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 935,
    "subTopicId": 7,
    "title": "Longest Palindromic Substring",
    "questionType": "CODING",
    "difficulty": "HARD",
    "marks": 20,
    "description": "Given string S, find and print the longest palindromic substring (first match if ties exist).",
    "inputFormat": "Single string S.",
    "outputFormat": "Longest palindromic substring.",
    "constraints": "1 <= |S| <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "babad",
        "expectedOutput": "bab"
      },
      {
        "id": 2,
        "inputData": "cbbd",
        "expectedOutput": "bb"
      },
      {
        "id": 3,
        "inputData": "racecar",
        "expectedOutput": "racecar",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "a",
        "expectedOutput": "a",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 936,
    "subTopicId": 7,
    "title": "Count All Palindromic Substrings",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given string S, count how many substrings of S are palindromes (every single character counts as length-1 palindrome).",
    "inputFormat": "Single string S.",
    "outputFormat": "Total palindromic substrings count.",
    "constraints": "1 <= |S| <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abc",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "aaa",
        "expectedOutput": "6"
      },
      {
        "id": 3,
        "inputData": "aba",
        "expectedOutput": "4",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 937,
    "subTopicId": 7,
    "title": "String Compression",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Perform basic Run-Length Encoding using counts of repeated characters (e.g., aabcccccaaa -> a2b1c5a3). Only return the compressed string if it is strictly shorter than S, otherwise print S.",
    "inputFormat": "Single string S.",
    "outputFormat": "Compressed string or original S.",
    "constraints": "1 <= |S| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "aabcccccaaa",
        "expectedOutput": "a2b1c5a3"
      },
      {
        "id": 2,
        "inputData": "abc",
        "expectedOutput": "abc"
      },
      {
        "id": 3,
        "inputData": "aaabbb",
        "expectedOutput": "a3b3",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 938,
    "subTopicId": 7,
    "title": "Implement atoi() – String to Integer",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Parse a string to a 32-bit signed integer (trim spaces, read +/-, read digits, clamp to [-2147483648, 2147483647], return 0 if invalid start).",
    "inputFormat": "Single line string S.",
    "outputFormat": "32-bit signed integer.",
    "constraints": "0 <= |S| <= 200",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "42",
        "expectedOutput": "42"
      },
      {
        "id": 2,
        "inputData": "   -42",
        "expectedOutput": "-42"
      },
      {
        "id": 3,
        "inputData": "4193 with words",
        "expectedOutput": "4193",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "words and 987",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 939,
    "subTopicId": 7,
    "title": "Add Two Numbers Represented as Strings",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given two non-negative integers num1 and num2 represented as strings (can exceed 64-bit), compute their sum as a string.",
    "inputFormat": "Line 1: num1\nLine 2: num2",
    "outputFormat": "Sum string.",
    "constraints": "1 <= |num1|, |num2| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "11\n123",
        "expectedOutput": "134"
      },
      {
        "id": 2,
        "inputData": "456\n77",
        "expectedOutput": "533"
      },
      {
        "id": 3,
        "inputData": "0\n0",
        "expectedOutput": "0",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "999999999999999999\n1",
        "expectedOutput": "1000000000000000000",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 940,
    "subTopicId": 7,
    "title": "Multiply Two Numbers Represented as Strings",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given two non-negative integers num1 and num2 represented as strings, multiply them manually without BigInteger and print product.",
    "inputFormat": "Line 1: num1\nLine 2: num2",
    "outputFormat": "Product string.",
    "constraints": "1 <= |num1|, |num2| <= 200",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "2\n3",
        "expectedOutput": "6"
      },
      {
        "id": 2,
        "inputData": "123\n456",
        "expectedOutput": "56088"
      },
      {
        "id": 3,
        "inputData": "999\n0",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 941,
    "subTopicId": 7,
    "title": "Minimum Characters to Add at the Front to Make a Palindrome",
    "questionType": "CODING",
    "difficulty": "HARD",
    "marks": 25,
    "description": "Find the minimum number of characters needed to insert at the beginning of string S to convert it into a palindrome.",
    "inputFormat": "Single string S.",
    "outputFormat": "Minimum characters count.",
    "constraints": "1 <= |S| <= 10^5\nConcept: KMP LPS array.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abc",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "aacecaaa",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "madam",
        "expectedOutput": "0",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "abba",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 942,
    "subTopicId": 7,
    "title": "Check Whether Brackets Are Balanced",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given a bracket string containing (), {}, [], print \"Balanced\" if properly nested and balanced, else \"Not Balanced\".",
    "inputFormat": "Single bracket string S.",
    "outputFormat": "\"Balanced\" or \"Not Balanced\".",
    "constraints": "1 <= |S| <= 10^4\nConcept: Stack.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "{[()]}",
        "expectedOutput": "Balanced"
      },
      {
        "id": 2,
        "inputData": "([)]",
        "expectedOutput": "Not Balanced"
      },
      {
        "id": 3,
        "inputData": "((()))",
        "expectedOutput": "Balanced",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "(()",
        "expectedOutput": "Not Balanced",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 943,
    "subTopicId": 7,
    "title": "Remove Adjacent Duplicate Characters Repeatedly",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Repeatedly remove adjacent equal character pairs until no adjacent duplicates remain. Print \"Empty\" if final string is empty.",
    "inputFormat": "Single string S.",
    "outputFormat": "Final reduced string or \"Empty\".",
    "constraints": "1 <= |S| <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abbaca",
        "expectedOutput": "ca"
      },
      {
        "id": 2,
        "inputData": "azxxzy",
        "expectedOutput": "ay"
      },
      {
        "id": 3,
        "inputData": "abba",
        "expectedOutput": "Empty",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 944,
    "subTopicId": 7,
    "title": "Minimum Window Substring",
    "questionType": "CODING",
    "difficulty": "HARD",
    "marks": 25,
    "description": "Given strings S and T, find the minimum window substring in S that contains all characters of T (with multiplicities). Print \"None\" if impossible.",
    "inputFormat": "Line 1: S\nLine 2: T",
    "outputFormat": "Smallest window substring or \"None\".",
    "constraints": "1 <= |S|, |T| <= 10^5\nConcept: Sliding window.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "ADOBECODEBANC\nABC",
        "expectedOutput": "BANC"
      },
      {
        "id": 2,
        "inputData": "a\na",
        "expectedOutput": "a"
      },
      {
        "id": 3,
        "inputData": "a\naa",
        "expectedOutput": "None",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 945,
    "subTopicId": 7,
    "title": "Group Anagrams",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given N words, group anagrams together. Print groups separated by lines, sorted alphabetically inside each group and groups sorted by first element.",
    "inputFormat": "Line 1: N\nLine 2: N space-separated words.",
    "outputFormat": "One anagram group per line.",
    "constraints": "1 <= N <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\neat tea tan ate nat bat",
        "expectedOutput": "ate eat tea\nbat\nnat tan"
      },
      {
        "id": 2,
        "inputData": "1\na",
        "expectedOutput": "a"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 946,
    "subTopicId": 7,
    "title": "Isomorphic Strings",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Two strings S and T are isomorphic if characters in S can be 1-to-1 mapped to get T. Print \"Isomorphic\" or \"Not Isomorphic\".",
    "inputFormat": "Line 1: S\nLine 2: T",
    "outputFormat": "\"Isomorphic\" or \"Not Isomorphic\".",
    "constraints": "1 <= |S| == |T| <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "egg\nadd",
        "expectedOutput": "Isomorphic"
      },
      {
        "id": 2,
        "inputData": "foo\nbar",
        "expectedOutput": "Not Isomorphic"
      },
      {
        "id": 3,
        "inputData": "paper\ntitle",
        "expectedOutput": "Isomorphic",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 947,
    "subTopicId": 7,
    "title": "Word Pattern",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given pattern letters P and space-separated sentence S, check for bijection between each char in P and word in S. Print \"Match\" or \"No Match\".",
    "inputFormat": "Line 1: P\nLine 2: S",
    "outputFormat": "\"Match\" or \"No Match\".",
    "constraints": "1 <= |P| <= 300",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abba\ndog cat cat dog",
        "expectedOutput": "Match"
      },
      {
        "id": 2,
        "inputData": "abba\ndog cat cat fish",
        "expectedOutput": "No Match"
      },
      {
        "id": 3,
        "inputData": "aaaa\ndog cat cat dog",
        "expectedOutput": "No Match",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 948,
    "subTopicId": 7,
    "title": "Edit Distance Between Two Strings",
    "questionType": "CODING",
    "difficulty": "HARD",
    "marks": 25,
    "description": "Compute the minimum number of operations (insert, delete, replace a char) to convert string S1 into S2.",
    "inputFormat": "Line 1: S1\nLine 2: S2",
    "outputFormat": "Minimum edit distance integer.",
    "constraints": "0 <= |S1|, |S2| <= 500\nConcept: Dynamic Programming.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "horse\nros",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "intention\nexecution",
        "expectedOutput": "5"
      },
      {
        "id": 3,
        "inputData": "abc\nabc",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 949,
    "subTopicId": 7,
    "title": "Longest Common Subsequence",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given two strings S1 and S2, print the length of their Longest Common Subsequence (LCS).",
    "inputFormat": "Line 1: S1\nLine 2: S2",
    "outputFormat": "Length of LCS.",
    "constraints": "1 <= |S1|, |S2| <= 1000\nConcept: Dynamic Programming.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "abcde\nace",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "abc\ndef",
        "expectedOutput": "0"
      },
      {
        "id": 3,
        "inputData": "abc\nabc",
        "expectedOutput": "3",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 950,
    "subTopicId": 7,
    "title": "Decode an Encoded String",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 20,
    "description": "Given encoded string formatted as k[encoded_string], decode and print it (supports nested brackets).",
    "inputFormat": "Single encoded string S.",
    "outputFormat": "Decoded string.",
    "constraints": "1 <= |S| <= 1000\nConcept: Stack.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Strings,Interview",
    "testCases": [
      {
        "id": 1,
        "inputData": "3[a]2[bc]",
        "expectedOutput": "aaabcbc"
      },
      {
        "id": 2,
        "inputData": "3[a2[c]]",
        "expectedOutput": "accaccacc"
      },
      {
        "id": 3,
        "inputData": "2[abc]3[cd]ef",
        "expectedOutput": "abcabccdcdcdef",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 111,
    "subTopicId": 8,
    "title": "ASCII Value of a Character",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Read a single character from standard input and print its integer ASCII code value.",
    "inputFormat": "A single non-whitespace character ch.",
    "outputFormat": "Print the integer ASCII code of ch.",
    "constraints": "Printable ASCII character (33 <= ASCII <= 126)",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        char ch = sc.next().charAt(0);\n        // Print integer ASCII value using type casting\n    }\n}",
    "starterCodePython": "ch = input().strip()[0]\n# Print ASCII code using ord(ch)\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "A",
        "expectedOutput": "65"
      },
      {
        "id": 2,
        "inputData": "a",
        "expectedOutput": "97"
      },
      {
        "id": 3,
        "inputData": "0",
        "expectedOutput": "48",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "$",
        "expectedOutput": "36",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 112,
    "subTopicId": 8,
    "title": "Swap Two Numbers Using XOR (No Temp Variable)",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given two integers a and b, swap their values using bitwise XOR (or arithmetic without a third variable) and print b followed by a separated by a space.",
    "inputFormat": "Two space-separated integers a and b.",
    "outputFormat": "Print swapped integers on one line separated by a space.",
    "constraints": "-10^9 <= a, b <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        // Swap using XOR (a = a ^ b; ...)\n    }\n}",
    "starterCodePython": "a, b = map(int, input().split())\n# Swap using XOR without extra variable\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "5 12",
        "expectedOutput": "12 5"
      },
      {
        "id": 2,
        "inputData": "-4 9",
        "expectedOutput": "9 -4"
      },
      {
        "id": 3,
        "inputData": "0 100",
        "expectedOutput": "100 0",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "42 42",
        "expectedOutput": "42 42",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 113,
    "subTopicId": 8,
    "title": "Area and Circumference of a Circle",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given radius R (double), calculate and print the Area (pi * R * R) on the first line and Circumference (2 * pi * R) on the second line, each formatted to 2 decimal places (use Math.PI / math.pi).",
    "inputFormat": "A single number R representing radius.",
    "outputFormat": "Line 1: Area (2 decimals). Line 2: Circumference (2 decimals).",
    "constraints": "0 < R <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double r = sc.nextDouble();\n        // Print area and circumference with %.2f\n    }\n}",
    "starterCodePython": "import math\nr = float(input().strip())\n# Print area and circumference formatted to 2 decimal places\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "5",
        "expectedOutput": "78.54\n31.42"
      },
      {
        "id": 2,
        "inputData": "1",
        "expectedOutput": "3.14\n6.28"
      },
      {
        "id": 3,
        "inputData": "10",
        "expectedOutput": "314.16\n62.83",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "2.5",
        "expectedOutput": "19.63\n15.71",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 114,
    "subTopicId": 8,
    "title": "Convert Seconds to HH:MM:SS",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a non-negative integer totalSeconds, convert it into hours, minutes, and seconds printed in zero-padded HH:MM:SS format.",
    "inputFormat": "Single integer totalSeconds.",
    "outputFormat": "Time formatted as HH:MM:SS.",
    "constraints": "0 <= totalSeconds <= 359999",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int total = sc.nextInt();\n        // Compute hours, minutes, seconds and format %02d:%02d:%02d\n    }\n}",
    "starterCodePython": "total = int(input().strip())\n# Compute hh, mm, ss using // and %\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "3665",
        "expectedOutput": "01:01:05"
      },
      {
        "id": 2,
        "inputData": "60",
        "expectedOutput": "00:01:00"
      },
      {
        "id": 3,
        "inputData": "0",
        "expectedOutput": "00:00:00",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "86399",
        "expectedOutput": "23:59:59",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 115,
    "subTopicId": 8,
    "title": "Convert Days to Years, Weeks and Days",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given total days N, convert N into complete years (365 days), remaining complete weeks (7 days), and remaining days. Print three integers separated by spaces.",
    "inputFormat": "Single integer N.",
    "outputFormat": "Three integers: years weeks days.",
    "constraints": "0 <= N <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Extract years (n/365), weeks, remaining days\n    }\n}",
    "starterCodePython": "n = int(input().strip())\n# Extract years (365 days), weeks (7 days), and remaining days\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "400",
        "expectedOutput": "1 5 0"
      },
      {
        "id": 2,
        "inputData": "373",
        "expectedOutput": "1 1 1"
      },
      {
        "id": 3,
        "inputData": "10",
        "expectedOutput": "0 1 3",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "730",
        "expectedOutput": "2 0 0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 116,
    "subTopicId": 8,
    "title": "Exact Floating Average (Type Casting)",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given three integers a, b, and c, compute their exact floating-point arithmetic average (preventing integer division truncation) formatted to 2 decimal places.",
    "inputFormat": "Three space-separated integers a, b, c.",
    "outputFormat": "Exact average rounded to 2 decimal places.",
    "constraints": "-10^6 <= a, b, c <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        // Use double type casting so decimal precision is preserved\n    }\n}",
    "starterCodePython": "a, b, c = map(int, input().split())\n# Print average with 2 decimal places\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "10 20 31",
        "expectedOutput": "20.33"
      },
      {
        "id": 2,
        "inputData": "5 5 6",
        "expectedOutput": "5.33"
      },
      {
        "id": 3,
        "inputData": "-3 0 4",
        "expectedOutput": "0.33",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "10 20 30",
        "expectedOutput": "20.00",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 117,
    "subTopicId": 8,
    "title": "Compound Interest Calculator",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given principal P, annual interest rate R (percentage), and time T in years, calculate and print the Compound Interest (Amount - P, where Amount = P * (1 + R/100)^T) formatted to 2 decimal places.",
    "inputFormat": "Three numbers P, R, and T separated by spaces.",
    "outputFormat": "Compound Interest formatted to 2 decimal places.",
    "constraints": "1 <= P <= 10^7, 0 <= R <= 100, 1 <= T <= 30",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double p = sc.nextDouble(), r = sc.nextDouble(), t = sc.nextDouble();\n        // Compute P * Math.pow(1 + r / 100.0, t) - p\n    }\n}",
    "starterCodePython": "p, r, t = map(float, input().split())\n# Compute p * ((1 + r / 100.0) ** t) - p\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "1000 10 2",
        "expectedOutput": "210.00"
      },
      {
        "id": 2,
        "inputData": "5000 8 3",
        "expectedOutput": "1298.56"
      },
      {
        "id": 3,
        "inputData": "10000 5 1",
        "expectedOutput": "500.00",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "2000 12 2",
        "expectedOutput": "508.80",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 118,
    "subTopicId": 8,
    "title": "Sum of First and Last Digit",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a positive integer N, find and print the sum of its first and last digits using integer operations.",
    "inputFormat": "Single positive integer N (use 64-bit long in Java if needed).",
    "outputFormat": "Print sum of first and last digit.",
    "constraints": "1 <= N <= 10^15",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        // Last digit = n % 10; divide n by 10 until single digit for first digit\n    }\n}",
    "starterCodePython": "n = int(input().strip())\n# Find first and last digit sum\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "1234",
        "expectedOutput": "5"
      },
      {
        "id": 2,
        "inputData": "98",
        "expectedOutput": "17"
      },
      {
        "id": 3,
        "inputData": "7",
        "expectedOutput": "14",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "900000000005",
        "expectedOutput": "14",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 119,
    "subTopicId": 8,
    "title": "Power of Two Using Bitwise Operator",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given an integer N, check whether N is a power of 2 using bitwise AND (N > 0 && (N & (N - 1)) == 0). Print \"Power of 2\" or \"Not Power of 2\".",
    "inputFormat": "Single integer N.",
    "outputFormat": "\"Power of 2\" or \"Not Power of 2\".",
    "constraints": "-10^9 <= N <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        // Check (n > 0) && ((n & (n - 1)) == 0)\n    }\n}",
    "starterCodePython": "n = int(input().strip())\n# Check bitwise power of 2\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "16",
        "expectedOutput": "Power of 2"
      },
      {
        "id": 2,
        "inputData": "18",
        "expectedOutput": "Not Power of 2"
      },
      {
        "id": 3,
        "inputData": "1",
        "expectedOutput": "Power of 2",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "0",
        "expectedOutput": "Not Power of 2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 120,
    "subTopicId": 8,
    "title": "Euclidean Distance Between Two Points",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given coordinates (x1, y1) and (x2, y2) of two 2D points, compute and print the Euclidean distance sqrt((x2 - x1)^2 + (y2 - y1)^2) rounded to 2 decimal places.",
    "inputFormat": "Four numbers x1 y1 x2 y2 separated by spaces.",
    "outputFormat": "Distance rounded to 2 decimal places.",
    "constraints": "-10^4 <= x1, y1, x2, y2 <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double x1 = sc.nextDouble(), y1 = sc.nextDouble();\n        double x2 = sc.nextDouble(), y2 = sc.nextDouble();\n        // Print Math.hypot(x2 - x1, y2 - y1) with %.2f\n    }\n}",
    "starterCodePython": "import math\nx1, y1, x2, y2 = map(float, input().split())\n# Print math.hypot(x2 - x1, y2 - y1) formatted to 2 decimal places\n",
    "tags": "Programming,Java,Python,Data Types",
    "testCases": [
      {
        "id": 1,
        "inputData": "0 0 3 4",
        "expectedOutput": "5.00"
      },
      {
        "id": 2,
        "inputData": "1 2 4 6",
        "expectedOutput": "5.00"
      },
      {
        "id": 3,
        "inputData": "-2 -3 4 5",
        "expectedOutput": "10.00",
        "isHidden": true
      },
      {
        "id": 4,
        "inputData": "1 1 2 2",
        "expectedOutput": "1.41",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 951,
    "subTopicId": 101,
    "title": "Python List Comprehension Squares Filter",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Read N space-separated integers and print the squares of even numbers only (preserving order, space-separated, or 'None').",
    "inputFormat": "Single line of space-separated integers.",
    "outputFormat": "Space-separated squares or None.",
    "constraints": "1 <= N <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "nums = list(map(int, input().split()))\nres = [str(x * x) for x in nums if x % 2 == 0]\nprint(\" \".join(res) if res else \"None\")",
    "tags": "Python,Data Structures",
    "testCases": [
      {
        "id": 1,
        "inputData": "1 2 3 4 5 6",
        "expectedOutput": "4 16 36"
      },
      {
        "id": 2,
        "inputData": "1 3 5",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 952,
    "subTopicId": 101,
    "title": "Dictionary Word Frequency Counter",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given a sentence, count occurrences of each lowercased word and print `<word>:<count>` lines sorted alphabetically.",
    "inputFormat": "Single line sentence.",
    "outputFormat": "Alphabetically sorted `word:count` lines.",
    "constraints": "1 <= words <= 500",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "from collections import Counter\nwords = input().lower().split()\nfor k, v in sorted(Counter(words).items()):\n    print(f\"{k}:{v}\")",
    "tags": "Python,Dictionaries",
    "testCases": [
      {
        "id": 1,
        "inputData": "Django Python django code python",
        "expectedOutput": "code:1\ndjango:2\npython:2"
      },
      {
        "id": 2,
        "inputData": "hello world",
        "expectedOutput": "hello:1\nworld:1"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 953,
    "subTopicId": 101,
    "title": "Merge Two Dictionaries Summing Values",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given two dictionaries as `key=val` pairs on two lines, merge them by summing values for common keys and print sorted `key:total` lines.",
    "inputFormat": "Line 1: k1=v1 k2=v2\nLine 2: k2=v3 k3=v4",
    "outputFormat": "Sorted `key:total` lines.",
    "constraints": "Keys are strings, values integers.",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "merged = {}\nfor _ in range(2):\n    for item in input().split():\n        k, v = item.split(\"=\")\n        merged[k] = merged.get(k, 0) + int(v)\nfor k in sorted(merged):\n    print(f\"{k}:{merged[k]}\")",
    "tags": "Python,Dictionaries",
    "testCases": [
      {
        "id": 1,
        "inputData": "a=10 b=20\nb=5 c=15",
        "expectedOutput": "a:10\nb:25\nc:15"
      },
      {
        "id": 2,
        "inputData": "x=1\ny=2",
        "expectedOutput": "x:1\ny:2"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 954,
    "subTopicId": 101,
    "title": "Tuple Unpacking & Top Scorer Finder",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given N student `<name> <score>` rows, find and print the student name with highest score (first match breaks ties).",
    "inputFormat": "Line 1: N. Next N lines: name score.",
    "outputFormat": "Top student name.",
    "constraints": "1 <= N <= 500",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n = int(input())\nrecords = []\nfor _ in range(n):\n    name, score = input().split()\n    records.append((name, int(score)))\nprint(max(records, key=lambda r: r[1])[0])",
    "tags": "Python,Tuples",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\nAarav 88\nMeera 95\nRahul 91",
        "expectedOutput": "Meera"
      },
      {
        "id": 2,
        "inputData": "2\nSam 70\nRiya 70",
        "expectedOutput": "Sam"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 955,
    "subTopicId": 102,
    "title": "Python Fibonacci Generator Sequence",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Write a Python generator function yielding the first N Fibonacci numbers (starting 0, 1) and print them space-separated.",
    "inputFormat": "Single integer N.",
    "outputFormat": "First N Fibonacci numbers separated by spaces.",
    "constraints": "1 <= N <= 30",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "def fib_gen(n):\n    a, b = 0, 1\n    for _ in range(n):\n        yield a\n        a, b = b, a + b\n\nn = int(input().strip())\nprint(\" \".join(map(str, fib_gen(n))))",
    "tags": "Python,Generators",
    "testCases": [
      {
        "id": 1,
        "inputData": "6",
        "expectedOutput": "0 1 1 2 3 5"
      },
      {
        "id": 2,
        "inputData": "1",
        "expectedOutput": "0"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 956,
    "subTopicId": 102,
    "title": "BankAccount OOP Transaction Processor",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Implement a BankAccount class starting at 0 balance handling N commands: `DEPOSIT x` or `WITHDRAW x` (ignore withdrawal if balance insufficient). Print final balance.",
    "inputFormat": "Line 1: N. Next N lines: COMMAND AMOUNT.",
    "outputFormat": "Final integer balance.",
    "constraints": "1 <= N <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "class BankAccount:\n    def __init__(self):\n        self.balance = 0\n    def deposit(self, amt):\n        self.balance += amt\n    def withdraw(self, amt):\n        if amt <= self.balance:\n            self.balance -= amt\n\nacc = BankAccount()\nfor _ in range(int(input())):\n    cmd, val = input().split()\n    if cmd == \"DEPOSIT\": acc.deposit(int(val))\n    elif cmd == \"WITHDRAW\": acc.withdraw(int(val))\nprint(acc.balance)",
    "tags": "Python,OOP",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\nDEPOSIT 500\nWITHDRAW 200\nWITHDRAW 400",
        "expectedOutput": "300"
      },
      {
        "id": 2,
        "inputData": "2\nDEPOSIT 100\nWITHDRAW 50",
        "expectedOutput": "50"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 957,
    "subTopicId": 102,
    "title": "Frequency Top-K Frequent Elements",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Given N integers and K, print the K most frequent integers sorted by frequency descending (value ascending on ties).",
    "inputFormat": "Line 1: N K\nLine 2: N integers.",
    "outputFormat": "K space-separated integers.",
    "constraints": "1 <= K <= N <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "from collections import Counter\nn, k = map(int, input().split())\narr = list(map(int, input().split()))\ncnt = Counter(arr)\nordered = sorted(cnt.keys(), key=lambda x: (-cnt[x], x))\nprint(\" \".join(map(str, ordered[:k])))",
    "tags": "Python,Algorithms",
    "testCases": [
      {
        "id": 1,
        "inputData": "6 2\n1 1 1 2 2 3",
        "expectedOutput": "1 2"
      },
      {
        "id": 2,
        "inputData": "4 2\n4 4 3 3",
        "expectedOutput": "3 4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 958,
    "subTopicId": 103,
    "title": "Django URL Slugify Helper",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Convert a Django blog post title to a clean URL slug: lowercase, strip leading/trailing spaces, replace non-alphanumeric sequences with `-` without leading/trailing hyphens.",
    "inputFormat": "Single line post title.",
    "outputFormat": "Clean URL slug string.",
    "constraints": "1 <= |title| <= 500",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import re\ns = input().strip().lower()\nprint(re.sub(r'[^a-z0-9]+', '-', s).strip('-'))",
    "tags": "Python,Django",
    "testCases": [
      {
        "id": 1,
        "inputData": "Mastering Django REST APIs!",
        "expectedOutput": "mastering-django-rest-apis"
      },
      {
        "id": 2,
        "inputData": "  Python 3.12   Tips & Tricks ",
        "expectedOutput": "python-3-12-tips-tricks"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 959,
    "subTopicId": 103,
    "title": "DRF Paginated JSON Slice Calculator",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Simulate Django REST Framework pagination: given total items N (numbered 1..N), `page_size` S, and requested `page` P (1-based), print items on that page space-separated or `EMPTY` if out of range.",
    "inputFormat": "Three space-separated integers: N S P.",
    "outputFormat": "Space-separated item numbers or EMPTY.",
    "constraints": "1 <= N <= 10^4, 1 <= S, P <= 10^3",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "n, size, page = map(int, input().split())\nstart = (page - 1) * size + 1\nend = min(n, page * size)\nif start > n or page < 1:\n    print(\"EMPTY\")\nelse:\n    print(\" \".join(str(i) for i in range(start, end + 1)))",
    "tags": "Python,Django,DRF",
    "testCases": [
      {
        "id": 1,
        "inputData": "10 3 2",
        "expectedOutput": "4 5 6"
      },
      {
        "id": 2,
        "inputData": "10 4 3",
        "expectedOutput": "9 10"
      },
      {
        "id": 3,
        "inputData": "5 3 3",
        "expectedOutput": "EMPTY"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 960,
    "subTopicId": 103,
    "title": "Django Model Email & Password Serializer Check",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 15,
    "description": "Simulate DRF Serializer validation: print `VALID` if email contains `@` and `.` after `@`, and password has length >= 8 containing at least 1 digit; else print `INVALID`.",
    "inputFormat": "Line 1: email\nLine 2: password",
    "outputFormat": "VALID or INVALID.",
    "constraints": "1 <= |email|, |password| <= 200",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "email = input().strip()\npwd = input().strip()\nhas_at = \"@\" in email and \".\" in email.split(\"@\")[-1]\nvalid_pwd = len(pwd) >= 8 and any(c.isdigit() for c in pwd)\nprint(\"VALID\" if has_at and valid_pwd else \"INVALID\")",
    "tags": "Python,Django,Validation",
    "testCases": [
      {
        "id": 1,
        "inputData": "aarav@skillx.com\nPython2026",
        "expectedOutput": "VALID"
      },
      {
        "id": 2,
        "inputData": "bad-email.com\nPython2026",
        "expectedOutput": "INVALID"
      },
      {
        "id": 3,
        "inputData": "a@b.co\nshort",
        "expectedOutput": "INVALID"
      }
    ],
    "solved": false,
    "bookmarked": false
  }
];
