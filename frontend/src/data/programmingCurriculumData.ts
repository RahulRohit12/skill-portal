// Complete Programming & Python curriculum catalog (Java 21 + Python 3 starters & test cases)
import type { AssignmentQuestion, Topic, SubTopic } from '../services/assignmentStore';

export const EXTRA_TOPICS: Topic[] = [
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
    "subTopicId": 301,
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
    "subTopicId": 301,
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
    "subTopicId": 301,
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
    "subTopicId": 301,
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
    "subTopicId": 301,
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
    "subTopicId": 301,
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
    "id": 2101,
    "subTopicId": 301,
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
    "subTopicId": 302,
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
    "id": 2102,
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "id": 206,
    "subTopicId": 302,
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
    "id": 2113,
    "subTopicId": 302,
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
    "id": 202,
    "subTopicId": 302,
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
    "id": 204,
    "subTopicId": 302,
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
    "id": 2114,
    "subTopicId": 302,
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
    "subTopicId": 302,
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
    "id": 2116,
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "id": 305,
    "subTopicId": 303,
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
    "id": 2123,
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "subTopicId": 303,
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
    "id": 2201,
    "subTopicId": 304,
    "title": "Print Array Elements",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print all elements of an array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Elements separated by spaces.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "1 2 3 4 5"
      },
      {
        "id": 2,
        "inputData": "4\n-1 0 7 3\n",
        "expectedOutput": "-1 0 7 3"
      },
      {
        "id": 3,
        "inputData": "1\n42\n",
        "expectedOutput": "42",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2202,
    "subTopicId": 304,
    "title": "Array Elements Sum",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the sum of all elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Print the sum.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "15"
      },
      {
        "id": 2,
        "inputData": "3\n10 -2 3\n",
        "expectedOutput": "11"
      },
      {
        "id": 3,
        "inputData": "1\n-9\n",
        "expectedOutput": "-9",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2203,
    "subTopicId": 304,
    "title": "Average of Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the average of the array elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Average formatted to 2 decimal places.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "3.00"
      },
      {
        "id": 2,
        "inputData": "2\n1 2\n",
        "expectedOutput": "1.50"
      },
      {
        "id": 3,
        "inputData": "3\n-1 0 2\n",
        "expectedOutput": "0.33",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2204,
    "subTopicId": 304,
    "title": "Largest Element in an Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the largest element in the array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Largest value.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "9"
      },
      {
        "id": 2,
        "inputData": "3\n-8 -3 -5\n",
        "expectedOutput": "-3"
      },
      {
        "id": 3,
        "inputData": "1\n0\n",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2205,
    "subTopicId": 304,
    "title": "Smallest Element in an Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the smallest element in the array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Smallest value.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "1"
      },
      {
        "id": 2,
        "inputData": "3\n-8 -3 -5\n",
        "expectedOutput": "-8"
      },
      {
        "id": 3,
        "inputData": "1\n12\n",
        "expectedOutput": "12",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2206,
    "subTopicId": 304,
    "title": "Second Largest Number",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the second largest distinct value in the array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Second largest value, or None.",
    "constraints": "2 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "7"
      },
      {
        "id": 2,
        "inputData": "3\n10 10 8\n",
        "expectedOutput": "8"
      },
      {
        "id": 3,
        "inputData": "3\n5 5 5\n",
        "expectedOutput": "None",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2207,
    "subTopicId": 304,
    "title": "Second Smallest Number",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the second smallest distinct value in the array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Second smallest value, or None.",
    "constraints": "2 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "3\n2 2 4\n",
        "expectedOutput": "4"
      },
      {
        "id": 3,
        "inputData": "3\n7 7 7\n",
        "expectedOutput": "None",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2208,
    "subTopicId": 304,
    "title": "Reverse Array Elements",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the array elements in reverse order.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Reversed elements separated by spaces.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "5 4 3 2 1"
      },
      {
        "id": 2,
        "inputData": "4\n-1 0 7 3\n",
        "expectedOutput": "3 7 0 -1"
      },
      {
        "id": 3,
        "inputData": "1\n9\n",
        "expectedOutput": "9",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2209,
    "subTopicId": 304,
    "title": "Even Numbers Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the even elements in their original order.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Even elements separated by spaces, or None.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 2 3 4 5 6\n",
        "expectedOutput": "2 4 6"
      },
      {
        "id": 2,
        "inputData": "3\n1 3 5\n",
        "expectedOutput": "None"
      },
      {
        "id": 3,
        "inputData": "4\n0 -2 5 8\n",
        "expectedOutput": "0 -2 8",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2210,
    "subTopicId": 304,
    "title": "Odd Numbers Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the odd elements in their original order.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Odd elements separated by spaces, or None.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 2 3 4 5 6\n",
        "expectedOutput": "1 3 5"
      },
      {
        "id": 2,
        "inputData": "3\n2 4 6\n",
        "expectedOutput": "None"
      },
      {
        "id": 3,
        "inputData": "4\n-3 0 5 2\n",
        "expectedOutput": "-3 5",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2211,
    "subTopicId": 304,
    "title": "Even Elements Sum",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the sum of the even elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The sum (0 if none).",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 2 3 4 5 6\n",
        "expectedOutput": "12"
      },
      {
        "id": 2,
        "inputData": "3\n1 3 5\n",
        "expectedOutput": "0"
      },
      {
        "id": 3,
        "inputData": "3\n-2 4 1\n",
        "expectedOutput": "2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2212,
    "subTopicId": 304,
    "title": "Odd Elements Sum",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the sum of the odd elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The sum (0 if none).",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 2 3 4 5 6\n",
        "expectedOutput": "9"
      },
      {
        "id": 2,
        "inputData": "2\n2 4\n",
        "expectedOutput": "0"
      },
      {
        "id": 3,
        "inputData": "3\n-3 5 2\n",
        "expectedOutput": "2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2213,
    "subTopicId": 304,
    "title": "Sum Positive Negative",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the sum of positive elements and the sum of negative elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Positive sum on first line, negative sum on second line.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 -2 3 -4 5\n",
        "expectedOutput": "9\n-6"
      },
      {
        "id": 2,
        "inputData": "3\n2 4 6\n",
        "expectedOutput": "12\n0"
      },
      {
        "id": 3,
        "inputData": "2\n-5 -3\n",
        "expectedOutput": "0\n-8",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2214,
    "subTopicId": 304,
    "title": "Even, Odd and Negative Elements in Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Group elements into non-negative even, non-negative odd, and negative integers.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Three lines: evens, odds, negatives. Print None for an empty group.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 2 -3 4 5 -6\n",
        "expectedOutput": "2 4\n1 5\n-3 -6"
      },
      {
        "id": 2,
        "inputData": "3\n2 4 6\n",
        "expectedOutput": "2 4 6\nNone\nNone"
      },
      {
        "id": 3,
        "inputData": "3\n-1 -2 0\n",
        "expectedOutput": "0\nNone\n-1 -2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2215,
    "subTopicId": 304,
    "title": "Print Elements from Start to Middle",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print elements from index 0 to (n-1)/2.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Selected elements separated by spaces.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "1 2 3"
      },
      {
        "id": 2,
        "inputData": "6\n1 2 3 4 5 6\n",
        "expectedOutput": "1 2 3"
      },
      {
        "id": 3,
        "inputData": "1\n7\n",
        "expectedOutput": "7",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2216,
    "subTopicId": 304,
    "title": "Print Elements from Middle to End",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print elements from index n/2 to the end.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Selected elements separated by spaces.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "3 4 5"
      },
      {
        "id": 2,
        "inputData": "6\n1 2 3 4 5 6\n",
        "expectedOutput": "4 5 6"
      },
      {
        "id": 3,
        "inputData": "1\n7\n",
        "expectedOutput": "7",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2217,
    "subTopicId": 304,
    "title": "Print Product of Elements in an Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the product of all elements. Use long.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The product.",
    "constraints": "1 <= n <= 15; -10 <= elements <= 10",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "120"
      },
      {
        "id": 2,
        "inputData": "3\n2 -3 4\n",
        "expectedOutput": "-24"
      },
      {
        "id": 3,
        "inputData": "3\n5 0 9\n",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2218,
    "subTopicId": 304,
    "title": "Index of K Value in Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the 0-based index of the first occurrence of K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "0-based index, or -1.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n10 20 30 40 50\n30\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "4\n1 2 3 4\n9\n",
        "expectedOutput": "-1"
      },
      {
        "id": 3,
        "inputData": "4\n5 5 2 5\n5\n",
        "expectedOutput": "0",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2219,
    "subTopicId": 304,
    "title": "Index of Largest Element",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the 0-based index of the first largest element.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "0-based index.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "1"
      },
      {
        "id": 2,
        "inputData": "4\n2 8 8 1\n",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "3\n-5 -2 -9\n",
        "expectedOutput": "1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2220,
    "subTopicId": 304,
    "title": "Index of Smallest Element",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the 0-based index of the first smallest element.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "0-based index.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "4\n5 1 1 4\n",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "3\n-1 -9 -9\n",
        "expectedOutput": "1",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2221,
    "subTopicId": 304,
    "title": "Count Largest Element Occurrences",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count how often the largest element appears.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Occurrence count.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 9 9\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "4\n4 3 2 1\n",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "3\n-2 -2 -5\n",
        "expectedOutput": "2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2222,
    "subTopicId": 304,
    "title": "Smallest Repeating Element",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Find the smallest value appearing more than once.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The value, or None.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n5 3 2 3 5 1\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "None"
      },
      {
        "id": 3,
        "inputData": "5\n4 4 2 2 1\n",
        "expectedOutput": "2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2223,
    "subTopicId": 304,
    "title": "Largest Repeating Element (Unsorted)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Find the largest value appearing more than once.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The value, or None.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n5 3 2 3 5 1\n",
        "expectedOutput": "5"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "None"
      },
      {
        "id": 3,
        "inputData": "5\n4 4 2 2 9\n",
        "expectedOutput": "4",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2224,
    "subTopicId": 304,
    "title": "Missing Element",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "The array holds n-1 distinct numbers from 1 to n. Find the missing number.",
    "inputFormat": "n, then n-1 integers.",
    "outputFormat": "Missing number.",
    "constraints": "2 <= n <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 4 5\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "4\n2 3 4\n",
        "expectedOutput": "1"
      },
      {
        "id": 3,
        "inputData": "3\n1 2\n",
        "expectedOutput": "3",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2225,
    "subTopicId": 304,
    "title": "Max Pair Sum",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the largest sum of two elements at different indices.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Maximum pair sum.",
    "constraints": "2 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "16"
      },
      {
        "id": 2,
        "inputData": "3\n-8 -3 -5\n",
        "expectedOutput": "-8"
      },
      {
        "id": 3,
        "inputData": "2\n10 20\n",
        "expectedOutput": "30",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2226,
    "subTopicId": 305,
    "title": "Print All Pairs",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print every pair (arr[i], arr[j]) for indices i < j in index order.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One pair per line.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "1 2\n1 3\n2 3"
      },
      {
        "id": 2,
        "inputData": "4\n5 6 7 8\n",
        "expectedOutput": "5 6\n5 7\n5 8\n6 7\n6 8\n7 8"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2227,
    "subTopicId": 305,
    "title": "Pairs with Sum K",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print pairs (i < j) whose sum equals K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One pair per line, or None.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n6\n",
        "expectedOutput": "1 5\n2 4"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n20\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2228,
    "subTopicId": 305,
    "title": "Counting Pairs",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count pairs (i < j) whose sum equals K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "Count of matching pairs.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 5 7 -1\n6\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "4\n1 1 1 1\n2\n",
        "expectedOutput": "6"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2229,
    "subTopicId": 305,
    "title": "Pairs with Product",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print pairs (i < j) whose product equals K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One pair per line, or None.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 6\n12\n",
        "expectedOutput": "2 6\n3 4"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n10\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2230,
    "subTopicId": 305,
    "title": "Pairs with Sum Greater than K",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print pairs (i < j) with sum strictly greater than K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One pair per line, or None.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 2 3 4\n5\n",
        "expectedOutput": "2 4\n3 4"
      },
      {
        "id": 2,
        "inputData": "4\n1 2 3 4\n10\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2231,
    "subTopicId": 305,
    "title": "Pairs with Sum Less than K",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print pairs (i < j) with sum strictly less than K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One pair per line, or None.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 2 3 4\n5\n",
        "expectedOutput": "1 2\n1 3"
      },
      {
        "id": 2,
        "inputData": "4\n1 2 3 4\n3\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2232,
    "subTopicId": 305,
    "title": "Pairs with Sum as Prime Number",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print pairs (i < j) whose sum is a prime number.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One pair per line, or None.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 2 3 4\n",
        "expectedOutput": "1 2\n1 4\n2 3\n3 4"
      },
      {
        "id": 2,
        "inputData": "3\n2 4 6\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2233,
    "subTopicId": 305,
    "title": "Pairs with Difference K",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print pairs (i < j) whose absolute difference equals K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One pair per line, or None.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 5 3 4 2\n3\n",
        "expectedOutput": "1 4\n5 2"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n10\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2234,
    "subTopicId": 305,
    "title": "Pair with Minimum Sum",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first pair (i < j) having the smallest sum.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The pair separated by a space.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "3 1"
      },
      {
        "id": 2,
        "inputData": "4\n-2 4 -5 0\n",
        "expectedOutput": "-2 -5"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2235,
    "subTopicId": 305,
    "title": "Minimum Product of Pairs in an Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the smallest product of any pair (i < j).",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Minimum product.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "4\n-4 2 5 -1\n",
        "expectedOutput": "-20"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2236,
    "subTopicId": 305,
    "title": "Maximum Product Pair",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first pair (i < j) having the largest product.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The pair separated by a space.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 9 1 7 5\n",
        "expectedOutput": "9 7"
      },
      {
        "id": 2,
        "inputData": "4\n-10 -9 1 2\n",
        "expectedOutput": "-10 -9"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2237,
    "subTopicId": 305,
    "title": "Pairs with Prime Number Elements",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print pairs (i < j) where both elements are prime numbers.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One pair per line, or None.",
    "constraints": "2 <= n <= 1000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Array Pairs",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n2 4 3 5\n",
        "expectedOutput": "2 3\n2 5\n3 5"
      },
      {
        "id": 2,
        "inputData": "3\n4 6 8\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2238,
    "subTopicId": 306,
    "title": "First Element Not in Sorting Order",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first element smaller than the element before it.",
    "inputFormat": "n, then n integers (may be unsorted).",
    "outputFormat": "The element, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 3 5 4 7\n",
        "expectedOutput": "4"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2239,
    "subTopicId": 306,
    "title": "Common Repeating Odd Elements in Sorted Arrays (Distinct)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Given two ascending sorted arrays A and B, print each odd value found in both arrays once.",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Space-separated odd values, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 1 3 5 7\n5\n1 3 3 4 7\n",
        "expectedOutput": "1 3 7"
      },
      {
        "id": 2,
        "inputData": "2\n2 4\n2\n2 4\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2240,
    "subTopicId": 306,
    "title": "Repeated Elements in Two Sorted Arrays",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Given two ascending sorted arrays A and B, print each common value once.",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Space-separated values, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 4 6 8\n4\n2 3 6 9\n",
        "expectedOutput": "2 6"
      },
      {
        "id": 2,
        "inputData": "2\n1 3\n2\n2 4\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2241,
    "subTopicId": 306,
    "title": "Largest Repeating Element (Sorted)",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the largest value appearing more than once in an ascending sorted array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The value, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "7\n1 2 2 3 4 4 5\n",
        "expectedOutput": "4"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2242,
    "subTopicId": 306,
    "title": "Smallest Repeating Element (Sorted)",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the smallest value appearing more than once in an ascending sorted array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The value, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "7\n1 2 2 3 4 4 5\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2243,
    "subTopicId": 306,
    "title": "Count Occurrences of All Elements in a Sorted Array",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print each distinct value with its frequency in a sorted array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Value and count, one pair per line.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 1 2 3 3 3\n",
        "expectedOutput": "1 2\n2 1\n3 3"
      },
      {
        "id": 2,
        "inputData": "4\n5 5 5 5\n",
        "expectedOutput": "5 4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2244,
    "subTopicId": 306,
    "title": "Count Occurrences of Integer",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count how often integer K appears in the sorted array.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "Count.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 2 2 3\n2\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "5\n1 2 2 2 3\n5\n",
        "expectedOutput": "0"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2245,
    "subTopicId": 306,
    "title": "Count Unique Elements",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count distinct values in the sorted array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Count of unique values.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 1 2 3 3\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "3\n4 4 4\n",
        "expectedOutput": "1"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2246,
    "subTopicId": 306,
    "title": "Print Non-Repeating Elements",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print values appearing exactly once in the sorted array.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Values separated by spaces, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n1 1 2 3 3 4\n",
        "expectedOutput": "2 4"
      },
      {
        "id": 2,
        "inputData": "4\n2 2 5 5\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2247,
    "subTopicId": 306,
    "title": "Largest Repeating Element (Descending Order)",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "The array is sorted descending. Find the largest value appearing more than once.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "The value, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Sorted Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n9 7 7 4 4 1\n",
        "expectedOutput": "7"
      },
      {
        "id": 2,
        "inputData": "3\n5 4 3\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2248,
    "subTopicId": 307,
    "title": "Array Merger",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Append array B to the end of array A.",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Merged array separated by spaces.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n1 2 3\n2\n4 5\n",
        "expectedOutput": "1 2 3 4 5"
      },
      {
        "id": 2,
        "inputData": "2\n7 1\n3\n3 9 2\n",
        "expectedOutput": "7 1 3 9 2"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2249,
    "subTopicId": 307,
    "title": "Array Merger (Three Arrays)",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Merge arrays A, B, and C in that order.",
    "inputFormat": "Size and elements of A, B, and C.",
    "outputFormat": "Merged array separated by spaces.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "2\n1 2\n2\n3 4\n2\n5 6\n",
        "expectedOutput": "1 2 3 4 5 6"
      },
      {
        "id": 2,
        "inputData": "1\n9\n2\n8 7\n1\n6\n",
        "expectedOutput": "9 8 7 6"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2250,
    "subTopicId": 307,
    "title": "Common Repeating Odd Elements in Sorted Arrays (With Duplicates)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Both arrays are ascending. Print common odd values keeping each matched duplicate.",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Values separated by spaces, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 1 3 3 5\n4\n1 1 3 7\n",
        "expectedOutput": "1 1 3"
      },
      {
        "id": 2,
        "inputData": "2\n2 4\n2\n4 6\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2251,
    "subTopicId": 307,
    "title": "Repeated Even Elements",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print even values found in both unsorted arrays, once each, in A's order.",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Values separated by spaces, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n8 3 2 6\n3\n6 1 8\n",
        "expectedOutput": "8 6"
      },
      {
        "id": 2,
        "inputData": "2\n1 3\n2\n5 7\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2252,
    "subTopicId": 307,
    "title": "Repeated Elements in Two Sorted Arrays (Desc & Asc)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "A is descending and B is ascending. Print distinct common values in ascending order.",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Values in ascending order, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n9 8 7 6 5 4\n5\n4 5 6 7 8\n",
        "expectedOutput": "4 5 6 7 8"
      },
      {
        "id": 2,
        "inputData": "7\n10 8 6 4 2 2 0\n6\n0 1 2 3 4 5\n",
        "expectedOutput": "0 2 4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2253,
    "subTopicId": 307,
    "title": "Repeated Elements in Two Sorted Arrays (Both Descending)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Both A and B are descending. Print common distinct values in descending order in O(n + m).",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Values in descending order, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n9 7 5 3\n4\n8 7 3 1\n",
        "expectedOutput": "7 3"
      },
      {
        "id": 2,
        "inputData": "2\n6 4\n2\n5 3\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2254,
    "subTopicId": 307,
    "title": "Repeated Elements in Two Sorted Arrays (Asc & Desc)",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "A is ascending and B is descending. Print common distinct values in ascending order in O(n + m).",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Values in ascending order, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 3 5 7\n4\n7 6 3 2\n",
        "expectedOutput": "3 7"
      },
      {
        "id": 2,
        "inputData": "2\n1 2\n2\n4 3\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2255,
    "subTopicId": 307,
    "title": "Non-Repeated Elements",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print distinct values present in only one of the arrays: A's first, then B's.",
    "inputFormat": "n, A, m, B.",
    "outputFormat": "Values separated by spaces, or None.",
    "constraints": "1 <= n, m <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Multiple Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 2 3 4\n4\n3 4 5 6\n",
        "expectedOutput": "1 2 5 6"
      },
      {
        "id": 2,
        "inputData": "2\n1 2\n2\n1 2\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2256,
    "subTopicId": 308,
    "title": "Subarray Sum",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print all contiguous subarrays whose sum is K, shortest first then by start index.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One subarray per line, or None.",
    "constraints": "1 <= n <= 2000; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n9\n",
        "expectedOutput": "4 5\n2 3 4"
      },
      {
        "id": 2,
        "inputData": "4\n-1 -2 -3 -4\n-7\n",
        "expectedOutput": "-3 -4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2257,
    "subTopicId": 308,
    "title": "Even Sum Subarrays",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print all contiguous subarrays with an even sum, shortest first then by start index.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One subarray per line, or None.",
    "constraints": "1 <= n <= 20; -100 <= elements <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "2\n4\n1 2 3\n3 4 5\n1 2 3 4\n2 3 4 5"
      },
      {
        "id": 2,
        "inputData": "4\n-1 -2 -3 -4\n",
        "expectedOutput": "-2\n-4\n-1 -2 -3\n-1 -2 -3 -4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2258,
    "subTopicId": 308,
    "title": "Prime Subarrays",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print all contiguous subarrays whose sum is a prime number, shortest first then by start index.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One subarray per line, or None.",
    "constraints": "1 <= n <= 20; -100 <= elements <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "2\n3\n5\n1 2\n2 3\n3 4"
      },
      {
        "id": 2,
        "inputData": "4\n-1 -2 -3 -4\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2259,
    "subTopicId": 308,
    "title": "Odd Size Subarrays",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print all contiguous subarrays of odd length, shortest first then by start index.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One subarray per line.",
    "constraints": "1 <= n <= 20; -100 <= elements <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "1\n2\n3\n4\n5\n1 2 3\n2 3 4\n3 4 5\n1 2 3 4 5"
      },
      {
        "id": 2,
        "inputData": "4\n-1 -2 -3 -4\n",
        "expectedOutput": "-1\n-2\n-3\n-4\n-1 -2 -3\n-2 -3 -4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2260,
    "subTopicId": 308,
    "title": "Even Size Subarrays",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print all contiguous subarrays of even length, shortest first then by start index.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One subarray per line, or None.",
    "constraints": "1 <= n <= 20; -100 <= elements <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n",
        "expectedOutput": "1 2\n2 3\n3 4\n4 5\n1 2 3 4\n2 3 4 5"
      },
      {
        "id": 2,
        "inputData": "4\n-1 -2 -3 -4\n",
        "expectedOutput": "-1 -2\n-2 -3\n-3 -4\n-1 -2 -3 -4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2261,
    "subTopicId": 308,
    "title": "All Possible Subarrays",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print every contiguous subarray, shortest first then by start index.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "One subarray per line.",
    "constraints": "1 <= n <= 20; -100 <= elements <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "1\n2\n3\n1 2\n2 3\n1 2 3"
      },
      {
        "id": 2,
        "inputData": "2\n4 5\n",
        "expectedOutput": "4\n5\n4 5"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2262,
    "subTopicId": 308,
    "title": "All Subarrays of Size K",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print every contiguous subarray of length K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One subarray per line.",
    "constraints": "1 <= K <= n <= 20; -100 <= elements <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "4\n1 2 3 4\n2\n",
        "expectedOutput": "1 2\n2 3\n3 4"
      },
      {
        "id": 2,
        "inputData": "3\n5 6 7\n3\n",
        "expectedOutput": "5 6 7"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2263,
    "subTopicId": 308,
    "title": "Sum of Subarrays of Size K",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the sum of each contiguous subarray of length K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "One sum per line.",
    "constraints": "1 <= K <= n <= 20; -100 <= elements <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n3\n",
        "expectedOutput": "6\n9\n12"
      },
      {
        "id": 2,
        "inputData": "4\n-1 -2 -3 -4\n2\n",
        "expectedOutput": "-3\n-5\n-7"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2264,
    "subTopicId": 308,
    "title": "Longest Subarray with Sum Equal to K",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print the first longest contiguous subarray whose sum is K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "Subarray separated by spaces, or None.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "6\n10 5 2 7 1 9\n15\n",
        "expectedOutput": "5 2 7 1"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n7\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2265,
    "subTopicId": 308,
    "title": "Smallest Subarray with Sum Equal to K",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print the first shortest contiguous subarray whose sum is K.",
    "inputFormat": "n, n integers, then K.",
    "outputFormat": "Subarray separated by spaces, or None.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Subarrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 2 3 4 5\n9\n",
        "expectedOutput": "4 5"
      },
      {
        "id": 2,
        "inputData": "3\n1 -1 5\n5\n",
        "expectedOutput": "5"
      },
      {
        "id": 3,
        "inputData": "3\n1 2 3\n9\n",
        "expectedOutput": "None",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2266,
    "subTopicId": 309,
    "title": "-1 at the Beginning",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Move all -1 values to the front, preserving relative order of the remaining elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Rearranged array.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Rearrange Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n3 -1 5 -1 2\n",
        "expectedOutput": "-1 -1 3 5 2"
      },
      {
        "id": 2,
        "inputData": "3\n1 2 3\n",
        "expectedOutput": "1 2 3"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2267,
    "subTopicId": 309,
    "title": "0 at the Beginning",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Move all zeros to the front, preserving relative order of non-zero elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Rearranged array.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Rearrange Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n4 0 2 0 1\n",
        "expectedOutput": "0 0 4 2 1"
      },
      {
        "id": 2,
        "inputData": "3\n0 0 7\n",
        "expectedOutput": "0 0 7"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2268,
    "subTopicId": 309,
    "title": "Positives First, Negatives Last",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Place positive integers before negative ones while keeping relative order within each group. Input has no zeros.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Rearranged array.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Rearrange Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 -2 3 -4 5\n",
        "expectedOutput": "1 3 5 -2 -4"
      },
      {
        "id": 2,
        "inputData": "3\n-1 -2 6\n",
        "expectedOutput": "6 -1 -2"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2269,
    "subTopicId": 309,
    "title": "-1 at the End",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Move all -1 values to the end, preserving relative order of remaining elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Rearranged array.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Rearrange Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n-1 3 -1 5 2\n",
        "expectedOutput": "3 5 2 -1 -1"
      },
      {
        "id": 2,
        "inputData": "2\n4 5\n",
        "expectedOutput": "4 5"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2270,
    "subTopicId": 309,
    "title": "0 at the End",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Move all zeros to the end, preserving relative order of non-zero elements.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Rearranged array.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Rearrange Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n0 4 0 2 1\n",
        "expectedOutput": "4 2 1 0 0"
      },
      {
        "id": 2,
        "inputData": "3\n7 0 0\n",
        "expectedOutput": "7 0 0"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2271,
    "subTopicId": 309,
    "title": "Negatives First, Positives Last",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Place negative integers before positive ones while keeping relative order within each group. Input has no zeros.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Rearranged array.",
    "constraints": "1 <= n <= 10^5; -10^4 <= elements <= 10^4",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Rearrange Arrays",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\n1 -2 3 -4 5\n",
        "expectedOutput": "-2 -4 1 3 5"
      },
      {
        "id": 2,
        "inputData": "3\n6 -1 -2\n",
        "expectedOutput": "-1 -2 6"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2272,
    "subTopicId": 310,
    "title": "Word Count in String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count the words in a line. Words may be separated by multiple spaces.",
    "inputFormat": "A string.",
    "outputFormat": "Word count.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Hello World!\n",
        "expectedOutput": "2"
      },
      {
        "id": 2,
        "inputData": "Programming is fun\n",
        "expectedOutput": "3"
      },
      {
        "id": 3,
        "inputData": "  hi   there \n",
        "expectedOutput": "2",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2273,
    "subTopicId": 310,
    "title": "String Length Finder",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Find the length of a string, including spaces.",
    "inputFormat": "A string.",
    "outputFormat": "Length.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Hello World\n",
        "expectedOutput": "11"
      },
      {
        "id": 2,
        "inputData": "Java\n",
        "expectedOutput": "4"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2274,
    "subTopicId": 310,
    "title": "Print All Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print each character of the string on its own line.",
    "inputFormat": "A string.",
    "outputFormat": "One character per line.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java\n",
        "expectedOutput": "J\na\nv\na"
      },
      {
        "id": 2,
        "inputData": "ab1\n",
        "expectedOutput": "a\nb\n1"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2275,
    "subTopicId": 310,
    "title": "String Concatenator",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Join two input lines into one string.",
    "inputFormat": "Two lines.",
    "outputFormat": "Concatenated string.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap\nAcademy\n",
        "expectedOutput": "TapAcademy"
      },
      {
        "id": 2,
        "inputData": "Java\n123\n",
        "expectedOutput": "Java123"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2276,
    "subTopicId": 310,
    "title": "Index Character Printer",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print each 0-based index followed by its character.",
    "inputFormat": "A string.",
    "outputFormat": "Index and character per line.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java\n",
        "expectedOutput": "0 J\n1 a\n2 v\n3 a"
      },
      {
        "id": 2,
        "inputData": "Hi\n",
        "expectedOutput": "0 H\n1 i"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2277,
    "subTopicId": 310,
    "title": "Reverse String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Reverse the whole string.",
    "inputFormat": "A string.",
    "outputFormat": "Reversed string.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Academy\n",
        "expectedOutput": "ymedacA"
      },
      {
        "id": 2,
        "inputData": "Hello World\n",
        "expectedOutput": "dlroW olleH"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2278,
    "subTopicId": 310,
    "title": "Palindrome Checker",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether the string reads the same both ways (case-sensitive). Print Yes or No.",
    "inputFormat": "A string.",
    "outputFormat": "Yes or No.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "madam\n",
        "expectedOutput": "Yes"
      },
      {
        "id": 2,
        "inputData": "hello\n",
        "expectedOutput": "No"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2279,
    "subTopicId": 310,
    "title": "Special Character Printer",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print characters that are not letters, digits, or spaces.",
    "inputFormat": "A string.",
    "outputFormat": "Characters separated by spaces, or None.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap@123#!\n",
        "expectedOutput": "@ # !"
      },
      {
        "id": 2,
        "inputData": "Java\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2280,
    "subTopicId": 310,
    "title": "Number Printer",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the numeric digits present in the string.",
    "inputFormat": "A string.",
    "outputFormat": "Digits separated by spaces, or None.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "a1b23\n",
        "expectedOutput": "1 2 3"
      },
      {
        "id": 2,
        "inputData": "abc\n",
        "expectedOutput": "None"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2281,
    "subTopicId": 310,
    "title": "Vowel Count in String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count the vowels (a, e, i, o, u), in either case.",
    "inputFormat": "A string.",
    "outputFormat": "Count.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Programming\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "sky\n",
        "expectedOutput": "0"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2282,
    "subTopicId": 310,
    "title": "Alphanumeric Character Count",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count letters and digits in the string.",
    "inputFormat": "A string.",
    "outputFormat": "Count.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap@123\n",
        "expectedOutput": "6"
      },
      {
        "id": 2,
        "inputData": "!! a1\n",
        "expectedOutput": "2"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2283,
    "subTopicId": 310,
    "title": "Character Count",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count how often a given character appears in the string.",
    "inputFormat": "A string, then a character.",
    "outputFormat": "Count.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "banana\na\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "Hello\nz\n",
        "expectedOutput": "0"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2284,
    "subTopicId": 310,
    "title": "Numeric Character Count",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count the digits in the string.",
    "inputFormat": "A string.",
    "outputFormat": "Count.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "a1b2c3\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "Java\n",
        "expectedOutput": "0"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2285,
    "subTopicId": 310,
    "title": "Count Vowels, Consonants and Special Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count vowels, consonants, and special characters. Spaces count as special characters; digits are ignored.",
    "inputFormat": "A string.",
    "outputFormat": "Three labelled lines.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Hello, World!\n",
        "expectedOutput": "Vowels: 3\nConsonants: 7\nSpecial Characters: 3"
      },
      {
        "id": 2,
        "inputData": "Programming is fun!\n",
        "expectedOutput": "Vowels: 5\nConsonants: 11\nSpecial Characters: 3"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2286,
    "subTopicId": 310,
    "title": "Space Count in String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Count the spaces in the string.",
    "inputFormat": "A string.",
    "outputFormat": "Space count.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Traversal",
    "testCases": [
      {
        "id": 1,
        "inputData": "Hello World\n",
        "expectedOutput": "1"
      },
      {
        "id": 2,
        "inputData": "a  b c\n",
        "expectedOutput": "3"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2287,
    "subTopicId": 311,
    "title": "Insert Asterisks Before 'a'",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Insert * before every lowercase 'a'.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "banana\n",
        "expectedOutput": "b*an*an*a"
      },
      {
        "id": 2,
        "inputData": "Java\n",
        "expectedOutput": "J*av*a"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2288,
    "subTopicId": 311,
    "title": "Remove Vowels",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all vowels (both uppercase and lowercase).",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "TapAcademyBTM\n",
        "expectedOutput": "TpcdmyBTM"
      },
      {
        "id": 2,
        "inputData": "Coding\n",
        "expectedOutput": "Cdng"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2289,
    "subTopicId": 311,
    "title": "Alternate Case Swap",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Change uppercase letters to lowercase and lowercase letters to uppercase.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "STRinG PrOGRam\n",
        "expectedOutput": "strINg pRogrAM"
      },
      {
        "id": 2,
        "inputData": "HeLLo WoRLd\n",
        "expectedOutput": "hEllO wOrlD"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2290,
    "subTopicId": 311,
    "title": "Lowercase to Uppercase Converter",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Convert all lowercase letters to uppercase.",
    "inputFormat": "One line string.",
    "outputFormat": "Uppercase string.",
    "constraints": "1 <= length <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "hello world!\n",
        "expectedOutput": "HELLO WORLD!"
      },
      {
        "id": 2,
        "inputData": "TapACADemy\n",
        "expectedOutput": "TAPACADEMY"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2291,
    "subTopicId": 311,
    "title": "Uppercase to Lowercase Converter",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Convert all uppercase letters to lowercase.",
    "inputFormat": "One line string.",
    "outputFormat": "Lowercase string.",
    "constraints": "1 <= length <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "HELLO WORLD!\n",
        "expectedOutput": "hello world!"
      },
      {
        "id": 2,
        "inputData": "TapACADemy\n",
        "expectedOutput": "tapacademy"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2292,
    "subTopicId": 311,
    "title": "Move Numeric Characters to the End",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Move numeric digits to the end while keeping order.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "TAP123ACADEMY\n",
        "expectedOutput": "TAPACADEMY123"
      },
      {
        "id": 2,
        "inputData": "PROG888RAM\n",
        "expectedOutput": "PROGRAM888"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2293,
    "subTopicId": 311,
    "title": "Move Special Characters to the Beginning",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Move special characters (including spaces) to the front while keeping order.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap@Aca#demy\n",
        "expectedOutput": "@#TapAcademy"
      },
      {
        "id": 2,
        "inputData": "a!b?c\n",
        "expectedOutput": "!?abc"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2294,
    "subTopicId": 311,
    "title": "Move Special Characters to the End",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Move special characters (including spaces) to the end while keeping order.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap@Aca#demy\n",
        "expectedOutput": "TapAcademy@#"
      },
      {
        "id": 2,
        "inputData": "a!b?c\n",
        "expectedOutput": "abc!?"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2295,
    "subTopicId": 311,
    "title": "Insert Asterisks Before Numeric Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Insert * before every numeric digit.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "a1b23\n",
        "expectedOutput": "a*1b*2*3"
      },
      {
        "id": 2,
        "inputData": "Java\n",
        "expectedOutput": "Java"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2296,
    "subTopicId": 311,
    "title": "Insert Asterisks Before Vowels",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Insert * before every vowel.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap\n",
        "expectedOutput": "T*ap"
      },
      {
        "id": 2,
        "inputData": "Coding\n",
        "expectedOutput": "C*od*ing"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2297,
    "subTopicId": 311,
    "title": "Remove Spaces",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all spaces from the string.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap Academy BTM\n",
        "expectedOutput": "TapAcademyBTM"
      },
      {
        "id": 2,
        "inputData": "  a b  \n",
        "expectedOutput": "ab"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2298,
    "subTopicId": 311,
    "title": "Remove Lowercase Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all lowercase letters.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "TapAcademyBTM\n",
        "expectedOutput": "TABTM"
      },
      {
        "id": 2,
        "inputData": "Java123\n",
        "expectedOutput": "J123"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2299,
    "subTopicId": 311,
    "title": "Remove Consonants",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all consonants from the string.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "TapAcademy\n",
        "expectedOutput": "aAae"
      },
      {
        "id": 2,
        "inputData": "Coding1\n",
        "expectedOutput": "oi1"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2300,
    "subTopicId": 311,
    "title": "Remove Numeric Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all digits from the string.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "TAP123ACADEMY\n",
        "expectedOutput": "TAPACADEMY"
      },
      {
        "id": 2,
        "inputData": "a1b2\n",
        "expectedOutput": "ab"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2301,
    "subTopicId": 311,
    "title": "Remove Special Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Keep only letters and digits.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Hello, World!\n",
        "expectedOutput": "HelloWorld"
      },
      {
        "id": 2,
        "inputData": "a@1#b\n",
        "expectedOutput": "a1b"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2302,
    "subTopicId": 311,
    "title": "Remove Alphanumeric",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all letters and digits, leaving only special characters (including spaces).",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "a@1#b\n",
        "expectedOutput": "@#"
      },
      {
        "id": 2,
        "inputData": "Hello, World!\n",
        "expectedOutput": ", !"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2303,
    "subTopicId": 311,
    "title": "String to ASCII Converter",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the ASCII value of each character separated by spaces.",
    "inputFormat": "One line string.",
    "outputFormat": "Space-separated ASCII integers.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "abc\n",
        "expectedOutput": "97 98 99"
      },
      {
        "id": 2,
        "inputData": "A1\n",
        "expectedOutput": "65 49"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2304,
    "subTopicId": 311,
    "title": "Sum of Digits and Concatenate",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove all digits from the string and append the sum of those digits at the end.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "a1b2c3\n",
        "expectedOutput": "abc6"
      },
      {
        "id": 2,
        "inputData": "Tap45\n",
        "expectedOutput": "Tap9"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2305,
    "subTopicId": 311,
    "title": "String Sort",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Sort characters of the string by ASCII value.",
    "inputFormat": "One line string.",
    "outputFormat": "Sorted string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "hello\n",
        "expectedOutput": "ehllo"
      },
      {
        "id": 2,
        "inputData": "bDaC\n",
        "expectedOutput": "CDab"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2306,
    "subTopicId": 311,
    "title": "Remove Duplicate Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Keep only the first occurrence of each character.",
    "inputFormat": "One line string.",
    "outputFormat": "Resulting string.",
    "constraints": "1 <= length <= 10000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "hello world\n",
        "expectedOutput": "helo wrd"
      },
      {
        "id": 2,
        "inputData": "Programming is fun!\n",
        "expectedOutput": "Progamin sfu!"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2307,
    "subTopicId": 311,
    "title": "Trim Whitespaces",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove leading and trailing spaces only.",
    "inputFormat": "One line string.",
    "outputFormat": "Trimmed string.",
    "constraints": "1 <= length <= 1000; printable ASCII",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,String Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "   Hello World   \n",
        "expectedOutput": "Hello World"
      },
      {
        "id": 2,
        "inputData": "  Java\n",
        "expectedOutput": "Java"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2308,
    "subTopicId": 312,
    "title": "Count String Occurrences",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Count occurrences of str2 in str1, including overlapping occurrences.",
    "inputFormat": "str1, then str2 on separate lines.",
    "outputFormat": "Occurrence count.",
    "constraints": "lowercase; 1 <= |str2| <= |str1| <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Substrings",
    "testCases": [
      {
        "id": 1,
        "inputData": "abababa\naba\n",
        "expectedOutput": "3"
      },
      {
        "id": 2,
        "inputData": "tapacademytapacademy\ntap\n",
        "expectedOutput": "2"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2309,
    "subTopicId": 312,
    "title": "Largest Palindromic Substring",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print the first longest palindromic substring.",
    "inputFormat": "A lowercase string.",
    "outputFormat": "Longest palindromic substring.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Substrings",
    "testCases": [
      {
        "id": 1,
        "inputData": "babad\n",
        "expectedOutput": "bab"
      },
      {
        "id": 2,
        "inputData": "tapa\n",
        "expectedOutput": "apa"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2310,
    "subTopicId": 312,
    "title": "Palindromic Substrings of Length 4",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print every palindromic substring of length 4. Print nothing if none exist.",
    "inputFormat": "A string.",
    "outputFormat": "One substring per line.",
    "constraints": "4 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Substrings",
    "testCases": [
      {
        "id": 1,
        "inputData": "abcbxyzzyy\n",
        "expectedOutput": "yzzy"
      },
      {
        "id": 2,
        "inputData": "mississippi\n",
        "expectedOutput": "issi\nissi\nippi"
      },
      {
        "id": 3,
        "inputData": "abcd\n",
        "expectedOutput": "",
        "isHidden": true
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2311,
    "subTopicId": 312,
    "title": "Print Palindromic Substrings",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print all palindromic substrings, shortest first then by start index.",
    "inputFormat": "A lowercase string.",
    "outputFormat": "One per line.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Substrings",
    "testCases": [
      {
        "id": 1,
        "inputData": "abccba\n",
        "expectedOutput": "a\nb\nc\nc\nb\na\ncc\nbccb\nabccba"
      },
      {
        "id": 2,
        "inputData": "tapa\n",
        "expectedOutput": "t\na\np\na\napa"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2312,
    "subTopicId": 312,
    "title": "Substring Frequency",
    "questionType": "CODING",
    "difficulty": "MEDIUM",
    "marks": 10,
    "description": "Print each distinct substring with its frequency, shortest first then by first appearance.",
    "inputFormat": "A lowercase string.",
    "outputFormat": "Substring and count per line.",
    "constraints": "1 <= length <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Substrings",
    "testCases": [
      {
        "id": 1,
        "inputData": "aba\n",
        "expectedOutput": "a 2\nb 1\nab 1\nba 1\naba 1"
      },
      {
        "id": 2,
        "inputData": "aa\n",
        "expectedOutput": "a 2\naa 1"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2313,
    "subTopicId": 312,
    "title": "Print All Substrings",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print every substring, shortest first then by start index.",
    "inputFormat": "A lowercase string.",
    "outputFormat": "One substring per line.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Substrings",
    "testCases": [
      {
        "id": 1,
        "inputData": "abc\n",
        "expectedOutput": "a\nb\nc\nab\nbc\nabc"
      },
      {
        "id": 2,
        "inputData": "tap\n",
        "expectedOutput": "t\na\np\nta\nap\ntap"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2314,
    "subTopicId": 312,
    "title": "Check Characters in a String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Check whether characters of str2 appear in str1 in the same relative order (subsequence, case-sensitive).",
    "inputFormat": "str1, then str2 on separate lines.",
    "outputFormat": "Yes or No.",
    "constraints": "1 <= |str1|, |str2| <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Substrings",
    "testCases": [
      {
        "id": 1,
        "inputData": "Academy\nTap\n",
        "expectedOutput": "No"
      },
      {
        "id": 2,
        "inputData": "Programming\ngraming\n",
        "expectedOutput": "Yes"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2315,
    "subTopicId": 313,
    "title": "Smallest Word",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first shortest word in the line.",
    "inputFormat": "A line of words.",
    "outputFormat": "The shortest word.",
    "constraints": "1 <= length <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Word Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Work is Worship\n",
        "expectedOutput": "is"
      },
      {
        "id": 2,
        "inputData": "Hello World\n",
        "expectedOutput": "Hello"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2316,
    "subTopicId": 313,
    "title": "Largest Word",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print the first longest word in the line.",
    "inputFormat": "A line of words.",
    "outputFormat": "The longest word.",
    "constraints": "1 <= length <= 10^6",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Word Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Work is Worship\n",
        "expectedOutput": "Worship"
      },
      {
        "id": 2,
        "inputData": "Hello World\n",
        "expectedOutput": "Hello"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2317,
    "subTopicId": 313,
    "title": "Words by Odd and Even Indices",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print words at even indices on the first line, then words at odd indices on the second line (0-based).",
    "inputFormat": "A line of at least two words.",
    "outputFormat": "Two lines of words.",
    "constraints": "1 <= length <= 10^5",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Word Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Java is very easy\n",
        "expectedOutput": "Java very\nis easy"
      },
      {
        "id": 2,
        "inputData": "Tap Academy\n",
        "expectedOutput": "Tap\nAcademy"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2318,
    "subTopicId": 313,
    "title": "Count of Characters after Each Word",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Append each word's character length directly to the word. Handle extra spaces.",
    "inputFormat": "A line of words.",
    "outputFormat": "Transformed words separated by single spaces.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Word Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap academy\n",
        "expectedOutput": "Tap3 academy7"
      },
      {
        "id": 2,
        "inputData": "India is my country\n",
        "expectedOutput": "India5 is2 my2 country7"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2319,
    "subTopicId": 313,
    "title": "Reverse Words in a String",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Reverse the letters of each word while keeping original word order.",
    "inputFormat": "Words separated by single spaces.",
    "outputFormat": "Transformed line.",
    "constraints": "1 <= length <= 1000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Word Manipulation",
    "testCases": [
      {
        "id": 1,
        "inputData": "Tap academy\n",
        "expectedOutput": "paT ymedaca"
      },
      {
        "id": 2,
        "inputData": "India is my country\n",
        "expectedOutput": "aidnI si ym yrtnuoc"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2320,
    "subTopicId": 314,
    "title": "Remove Duplicates and Sort Characters",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Remove duplicate characters and print remaining characters in ASCII order separated by spaces. Spaces in input count as characters.",
    "inputFormat": "A string.",
    "outputFormat": "Sorted unique characters separated by spaces.",
    "constraints": "1 <= length <= 10000",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Additional Questions",
    "testCases": [
      {
        "id": 1,
        "inputData": "hello world\n",
        "expectedOutput": "  d e h l o r w"
      },
      {
        "id": 2,
        "inputData": "Programming is fun!\n",
        "expectedOutput": "  ! P a f g i m n o r s u"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2321,
    "subTopicId": 314,
    "title": "Remove Duplicate Integers",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Keep only the first occurrence of each integer while preserving original order.",
    "inputFormat": "n, then n integers.",
    "outputFormat": "Unique elements separated by spaces.",
    "constraints": "1 <= n <= 10000; -10^9 <= elements <= 10^9",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Additional Questions",
    "testCases": [
      {
        "id": 1,
        "inputData": "7\n1 2 3 2 4 3 5\n",
        "expectedOutput": "1 2 3 4 5"
      },
      {
        "id": 2,
        "inputData": "10\n4 5 9 11 9 4 8 15 8 6\n",
        "expectedOutput": "4 5 9 11 8 15 6"
      }
    ],
    "solved": false,
    "bookmarked": false
  },
  {
    "id": 2322,
    "subTopicId": 314,
    "title": "Remove Duplicate Names",
    "questionType": "CODING",
    "difficulty": "EASY",
    "marks": 10,
    "description": "Print unique names in order of their first appearance, one per line.",
    "inputFormat": "N, then N names on separate lines.",
    "outputFormat": "One unique name per line.",
    "constraints": "1 <= N <= 1000; name length <= 100",
    "starterCodeJava": "import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}",
    "starterCodePython": "import sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your Python 3 solution here\n\nif __name__ == \"__main__\":\n    solve()",
    "tags": "Programming,Java,Python,Additional Questions",
    "testCases": [
      {
        "id": 1,
        "inputData": "5\nAlice\nBob\nAlice\nCharlie\nBob\n",
        "expectedOutput": "Alice\nBob\nCharlie"
      },
      {
        "id": 2,
        "inputData": "4\nOpenAI\nGPT-4\nChatGPT\nOpenAI\n",
        "expectedOutput": "OpenAI\nGPT-4\nChatGPT"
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
