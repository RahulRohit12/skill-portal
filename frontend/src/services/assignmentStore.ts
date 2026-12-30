// Assignment & Question Store with Persistent Hierarchy (Topics, Sub-topics, Coding Questions, Test Cases)
import api from '../api/client';

export interface TestCase {
  id: number;
  inputData: string;
  expectedOutput: string;
  isHidden?: boolean;
  explanation?: string;
}

export interface AssignmentQuestion {
  id: number;
  subTopicId: number;
  title: string;
  questionType: 'CODING' | 'SINGLE_CHOICE' | 'MULTI_CHOICE';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  marks: number;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  starterCodeJava: string;
  starterCodeCss?: string;
  testCases: TestCase[];
  solved: boolean;
  bookmarked: boolean;
}

export interface Topic {
  id: number;
  assignmentId: number;
  title: string;
  description: string;
  orderIndex: number;
}

export interface SubTopic {
  id: number;
  topicId: number;
  assignmentId: number;
  sectionNumber: number;
  title: string;
  description: string;
  questionCount: number;
  solvedCount: number;
  totalMarks: number;
  marksObtained: number;
  locked: boolean;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
}

const STORAGE_KEY = 'sp_assignment_hierarchy_v6';
const SOLVED_KEY = 'sp_solved_questions_v3';

// Default Topics for "Programming" (Assignment 3) and Assignment 1
export const DEFAULT_TOPICS: Topic[] = [
  // For Assignment 3 ("Programming")
  {
    id: 1,
    assignmentId: 3,
    title: 'Data Types',
    description: 'Primitive types, Scanner input, type casting, arithmetic operators',
    orderIndex: 1,
  },
  {
    id: 2,
    assignmentId: 3,
    title: 'If Else & Conditionals',
    description: 'Branching decisions, logical conditions, comparison operators',
    orderIndex: 2,
  },
  {
    id: 3,
    assignmentId: 3,
    title: 'Loops & Iterations',
    description: 'For loops, while loops, accumulator logic, nested iteration patterns',
    orderIndex: 3,
  },
  {
    id: 4,
    assignmentId: 3,
    title: 'Array',
    description: 'Linear arrays, subarrays, multidimensional arrays, two pointers',
    orderIndex: 4,
  },

  // For Assignment 1
  {
    id: 11,
    assignmentId: 1,
    title: 'Data Types',
    description: 'Primitive types, Scanner input, type casting, arithmetic operators',
    orderIndex: 1,
  },
  {
    id: 12,
    assignmentId: 1,
    title: 'If Else & Conditionals',
    description: 'Branching decisions, logical conditions, comparison operators',
    orderIndex: 2,
  },
  {
    id: 13,
    assignmentId: 1,
    title: 'Loops & Iterations',
    description: 'For loops, while loops, accumulator logic, nested iteration patterns',
    orderIndex: 3,
  },
  {
    id: 14,
    assignmentId: 1,
    title: 'Array',
    description: 'Linear arrays, subarrays, multidimensional arrays, two pointers',
    orderIndex: 4,
  },

  // For Assignment 5 ("HTML")
  {
    id: 501,
    assignmentId: 5,
    title: 'HTML5 Structure',
    description: 'Semantic landmarks: header, nav, main, section, article, footer',
    orderIndex: 1,
  },
  {
    id: 502,
    assignmentId: 5,
    title: 'Forms & Tables',
    description: 'Accessible inputs, labels, dropdowns, and data tables',
    orderIndex: 2,
  },
  {
    id: 503,
    assignmentId: 5,
    title: 'Media & Links',
    description: 'Navigation bars, lists, images with alt text, and showcase cards',
    orderIndex: 3,
  },

  // For Assignment 6 ("CSS")
  {
    id: 601,
    assignmentId: 6,
    title: 'Box Model & Typography',
    description: 'Padding, margins, borders, gradients, shadows, and typography',
    orderIndex: 1,
  },
  {
    id: 602,
    assignmentId: 6,
    title: 'Flexbox Layout',
    description: 'Horizontal navbars, alignment, gap, and responsive card rows',
    orderIndex: 2,
  },
  {
    id: 603,
    assignmentId: 6,
    title: 'CSS Grid & Animations',
    description: 'Multi-column CSS Grid dashboards and hover transition effects',
    orderIndex: 3,
  },
];

// Default Sub-topics grouped under Topics
export const DEFAULT_SUBTOPICS: SubTopic[] = [
  // Under Assignment 3 ("Programming")
  {
    id: 1,
    topicId: 1,
    assignmentId: 3,
    sectionNumber: 1,
    title: 'Primitive Types & Scanner',
    description: 'Variables, inputs, scanner reading, arithmetic expressions',
    questionCount: 6,
    solvedCount: 6,
    totalMarks: 60,
    marksObtained: 60,
    locked: false,
    status: 'COMPLETED',
  },
  {
    id: 2,
    topicId: 2,
    assignmentId: 3,
    sectionNumber: 2,
    title: 'Conditionals & Branching',
    description: 'If-else statements, relational operators, ternary logic',
    questionCount: 3,
    solvedCount: 1,
    totalMarks: 30,
    marksObtained: 10,
    locked: false,
    status: 'IN_PROGRESS',
  },
  {
    id: 3,
    topicId: 3,
    assignmentId: 3,
    sectionNumber: 3,
    title: 'Loops & Iterations',
    description: 'For loops, while loops, accumulator patterns',
    questionCount: 3,
    solvedCount: 0,
    totalMarks: 30,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 4,
    topicId: 4,
    assignmentId: 3,
    sectionNumber: 4,
    title: 'Array Traversal',
    description: '1D array manipulation, element searching, extrema finding',
    questionCount: 3,
    solvedCount: 0,
    totalMarks: 30,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 5,
    topicId: 4,
    assignmentId: 3,
    sectionNumber: 5,
    title: 'Sub-array',
    description: 'Sub-array slices, sliding windows, subarray sums',
    questionCount: 1,
    solvedCount: 0,
    totalMarks: 10,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 6,
    topicId: 4,
    assignmentId: 3,
    sectionNumber: 6,
    title: 'Multiple Array (2D Matrix)',
    description: 'Multi-dimensional arrays, rows, columns, and matrix traversal',
    questionCount: 1,
    solvedCount: 0,
    totalMarks: 10,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },

  // Under Assignment 1
  {
    id: 11,
    topicId: 11,
    assignmentId: 1,
    sectionNumber: 1,
    title: 'Primitive Types & Scanner',
    description: 'Variables, inputs, scanner reading, arithmetic expressions',
    questionCount: 6,
    solvedCount: 6,
    totalMarks: 60,
    marksObtained: 60,
    locked: false,
    status: 'COMPLETED',
  },
  {
    id: 12,
    topicId: 12,
    assignmentId: 1,
    sectionNumber: 2,
    title: 'Conditionals & Branching',
    description: 'If-else statements, relational operators, ternary logic',
    questionCount: 3,
    solvedCount: 1,
    totalMarks: 30,
    marksObtained: 10,
    locked: false,
    status: 'IN_PROGRESS',
  },
  {
    id: 13,
    topicId: 13,
    assignmentId: 1,
    sectionNumber: 3,
    title: 'Loops & Iterations',
    description: 'For loops, while loops, accumulator patterns',
    questionCount: 3,
    solvedCount: 0,
    totalMarks: 30,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 14,
    topicId: 14,
    assignmentId: 1,
    sectionNumber: 4,
    title: 'Array Traversal',
    description: '1D array manipulation, element searching, extrema finding',
    questionCount: 3,
    solvedCount: 0,
    totalMarks: 30,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 15,
    topicId: 14,
    assignmentId: 1,
    sectionNumber: 5,
    title: 'Sub-array',
    description: 'Sub-array slices, sliding windows, subarray sums',
    questionCount: 1,
    solvedCount: 0,
    totalMarks: 10,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 16,
    topicId: 14,
    assignmentId: 1,
    sectionNumber: 6,
    title: 'Multiple Array (2D Matrix)',
    description: 'Multi-dimensional arrays, rows, columns, and matrix traversal',
    questionCount: 1,
    solvedCount: 0,
    totalMarks: 10,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },

  // Under Assignment 5 ("HTML")
  {
    id: 51,
    topicId: 501,
    assignmentId: 5,
    sectionNumber: 1,
    title: 'Semantic Page Layout',
    description: 'Build clean semantic HTML5 pages using header, nav, main, section, and footer tags.',
    questionCount: 2,
    solvedCount: 0,
    totalMarks: 20,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 52,
    topicId: 502,
    assignmentId: 5,
    sectionNumber: 2,
    title: 'Forms, Inputs & Data Tables',
    description: 'Create accessible forms with validation attributes and structured data tables.',
    questionCount: 2,
    solvedCount: 0,
    totalMarks: 20,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 53,
    topicId: 503,
    assignmentId: 5,
    sectionNumber: 3,
    title: 'Navigation, Lists & Media Cards',
    description: 'Combine lists, hyperlinks, images with alt attributes, and call-to-action cards.',
    questionCount: 2,
    solvedCount: 0,
    totalMarks: 20,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },

  // Under Assignment 6 ("CSS")
  {
    id: 61,
    topicId: 601,
    assignmentId: 6,
    sectionNumber: 1,
    title: 'Styled Profile & Hero Cards',
    description: 'Master padding, margin, borders, border-radius, gradients, and font styling.',
    questionCount: 2,
    solvedCount: 0,
    totalMarks: 20,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 62,
    topicId: 602,
    assignmentId: 6,
    sectionNumber: 2,
    title: 'Navbar & Responsive Card Row',
    description: 'Align navigation menus and multi-card pricing layouts cleanly using CSS Flexbox.',
    questionCount: 2,
    solvedCount: 0,
    totalMarks: 20,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
  {
    id: 63,
    topicId: 603,
    assignmentId: 6,
    sectionNumber: 3,
    title: 'Dashboard Grid & Hover Effects',
    description: 'Build 2D dashboard grids with CSS Grid and smooth hover/transition states.',
    questionCount: 2,
    solvedCount: 0,
    totalMarks: 20,
    marksObtained: 0,
    locked: false,
    status: 'NOT_STARTED',
  },
];

// Built-in Questions with Realistic Problem Statements & Real Test Cases
export const DEFAULT_QUESTIONS: AssignmentQuestion[] = [
  // --- SUB-TOPIC 1: DATA TYPES ---
  {
    id: 101,
    subTopicId: 1,
    title: 'Add 2 Integers',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Write a Java program to read two integers m and n from standard input and print their sum.',
    inputFormat: 'First line contains integer m. Second line contains integer n.',
    outputFormat: 'Print the sum of m and n.',
    constraints: '-10^9 <= m, n <= 10^9',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int m = scanner.nextInt();
        int n = scanner.nextInt();
        
        // Write your solution below
        System.out.println(m + n);
    }
}`,
    testCases: [
      { id: 1, inputData: '5\n10\n', expectedOutput: '15', explanation: '5 + 10 = 15' },
      { id: 2, inputData: '20\n30\n', expectedOutput: '50', explanation: '20 + 30 = 50' },
      { id: 3, inputData: '-15\n35\n', expectedOutput: '20', isHidden: true },
      { id: 4, inputData: '0\n0\n', expectedOutput: '0', isHidden: true },
    ],
    solved: true,
    bookmarked: false,
  },
  {
    id: 102,
    subTopicId: 1,
    title: 'Adding Three Integers',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Write a program to read three integers a, b, and c and print their total sum.',
    inputFormat: 'Three space-separated or newline-separated integers a, b, c.',
    outputFormat: 'Print the sum of the three integers.',
    constraints: '-10^6 <= a, b, c <= 10^6',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        int c = scanner.nextInt();
        
        // Print the sum of a, b, and c
        System.out.println(a + b + c);
    }
}`,
    testCases: [
      { id: 1, inputData: '1\n2\n3\n', expectedOutput: '6' },
      { id: 2, inputData: '10\n20\n30\n', expectedOutput: '60' },
      { id: 3, inputData: '100\n-50\n25\n', expectedOutput: '75', isHidden: true },
    ],
    solved: true,
    bookmarked: false,
  },
  {
    id: 103,
    subTopicId: 1,
    title: 'Product of Three',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given three integers x, y, and z, compute and print their product.',
    inputFormat: 'Three integers x, y, and z.',
    outputFormat: 'Print (x * y * z).',
    constraints: '-1000 <= x, y, z <= 1000',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int x = scanner.nextInt();
        int y = scanner.nextInt();
        int z = scanner.nextInt();
        
        System.out.println(x * y * z);
    }
}`,
    testCases: [
      { id: 1, inputData: '2\n3\n4\n', expectedOutput: '24' },
      { id: 2, inputData: '5\n10\n2\n', expectedOutput: '100' },
      { id: 3, inputData: '-2\n3\n-4\n', expectedOutput: '24', isHidden: true },
    ],
    solved: true,
    bookmarked: false,
  },
  {
    id: 104,
    subTopicId: 1,
    title: 'Sum Combinations',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Read two numbers a and b. Print (a + b) on the first line and (a * b) on the second line.',
    inputFormat: 'Two integers a and b.',
    outputFormat: 'Line 1: Sum. Line 2: Product.',
    constraints: '-10^4 <= a, b <= 10^4',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        
        System.out.println(a + b);
        System.out.println(a * b);
    }
}`,
    testCases: [
      { id: 1, inputData: '3\n4\n', expectedOutput: '7\n12' },
      { id: 2, inputData: '10\n5\n', expectedOutput: '15\n50' },
    ],
    solved: true,
    bookmarked: false,
  },
  {
    id: 105,
    subTopicId: 1,
    title: 'Dollar to Rupee',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given an amount in USD (whole dollars), convert it to Indian Rupees (INR) using an exchange rate of 1 USD = 84 INR.',
    inputFormat: 'A single integer representing dollars.',
    outputFormat: 'Print the equivalent amount in INR.',
    constraints: '1 <= dollars <= 10^6',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int dollars = scanner.nextInt();
        
        // 1 USD = 84 INR
        System.out.println(dollars * 84);
    }
}`,
    testCases: [
      { id: 1, inputData: '10\n', expectedOutput: '840' },
      { id: 2, inputData: '100\n', expectedOutput: '8400' },
      { id: 3, inputData: '5\n', expectedOutput: '420', isHidden: true },
    ],
    solved: true,
    bookmarked: false,
  },
  {
    id: 106,
    subTopicId: 1,
    title: 'Rectangle Perimeter',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given length l and breadth b of a rectangle, compute its perimeter (2 * (l + b)).',
    inputFormat: 'Two integers l and b.',
    outputFormat: 'Print perimeter value.',
    constraints: '1 <= l, b <= 10^5',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int l = scanner.nextInt();
        int b = scanner.nextInt();
        
        System.out.println(2 * (l + b));
    }
}`,
    testCases: [
      { id: 1, inputData: '5\n10\n', expectedOutput: '30' },
      { id: 2, inputData: '7\n3\n', expectedOutput: '20' },
    ],
    solved: true,
    bookmarked: false,
  },

  // --- SUB-TOPIC 2: IF ELSE & CONDITIONALS ---
  {
    id: 201,
    subTopicId: 2,
    title: 'Check Even or Odd',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given an integer n, print "Even" if it is even, or "Odd" if it is odd.',
    inputFormat: 'Single integer n.',
    outputFormat: 'Print "Even" or "Odd".',
    constraints: '-10^9 <= n <= 10^9',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        
        if (n % 2 == 0) {
            System.out.println("Even");
        } else {
            System.out.println("Odd");
        }
    }
}`,
    testCases: [
      { id: 1, inputData: '4\n', expectedOutput: 'Even' },
      { id: 2, inputData: '7\n', expectedOutput: 'Odd' },
      { id: 3, inputData: '0\n', expectedOutput: 'Even', isHidden: true },
    ],
    solved: true,
    bookmarked: false,
  },
  {
    id: 202,
    subTopicId: 2,
    title: 'Max of Two Numbers',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given two distinct integers a and b, print the maximum of the two.',
    inputFormat: 'Two integers a and b.',
    outputFormat: 'Print the larger number.',
    constraints: '-10^6 <= a, b <= 10^6',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        
        System.out.println(a > b ? a : b);
    }
}`,
    testCases: [
      { id: 1, inputData: '15\n42\n', expectedOutput: '42' },
      { id: 2, inputData: '99\n-10\n', expectedOutput: '99' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 203,
    subTopicId: 2,
    title: 'Voting Eligibility',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given a person\'s age, print "Eligible" if age >= 18, otherwise print "Not Eligible".',
    inputFormat: 'An integer age.',
    outputFormat: '"Eligible" or "Not Eligible".',
    constraints: '1 <= age <= 120',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int age = scanner.nextInt();
        
        if (age >= 18) {
            System.out.println("Eligible");
        } else {
            System.out.println("Not Eligible");
        }
    }
}`,
    testCases: [
      { id: 1, inputData: '18\n', expectedOutput: 'Eligible' },
      { id: 2, inputData: '16\n', expectedOutput: 'Not Eligible' },
      { id: 3, inputData: '65\n', expectedOutput: 'Eligible', isHidden: true },
    ],
    solved: false,
    bookmarked: false,
  },

  // --- SUB-TOPIC 3: LOOPS ---
  {
    id: 301,
    subTopicId: 3,
    title: 'Print 1 to N',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given a positive integer N, print all numbers from 1 to N on separate lines.',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print 1 to N, each on a new line.',
    constraints: '1 <= N <= 100',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        
        for (int i = 1; i <= n; i++) {
            System.out.println(i);
        }
    }
}`,
    testCases: [
      { id: 1, inputData: '3\n', expectedOutput: '1\n2\n3' },
      { id: 2, inputData: '5\n', expectedOutput: '1\n2\n3\n4\n5' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 302,
    subTopicId: 3,
    title: 'Factorial of a Number',
    questionType: 'CODING',
    difficulty: 'MEDIUM',
    marks: 10,
    description: 'Given an integer n (0 <= n <= 12), calculate and print n! (factorial of n).',
    inputFormat: 'Integer n.',
    outputFormat: 'Factorial value.',
    constraints: '0 <= n <= 12',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        long fact = 1;
        for (int i = 1; i <= n; i++) {
            fact *= i;
        }
        System.out.println(fact);
    }
}`,
    testCases: [
      { id: 1, inputData: '5\n', expectedOutput: '120' },
      { id: 2, inputData: '0\n', expectedOutput: '1' },
      { id: 3, inputData: '4\n', expectedOutput: '24', isHidden: true },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 303,
    subTopicId: 3,
    title: 'Sum of First N Natural Numbers',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Calculate the sum of first N natural numbers (1 + 2 + ... + N).',
    inputFormat: 'Single integer N.',
    outputFormat: 'Sum of numbers.',
    constraints: '1 <= N <= 10^4',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        long n = scanner.nextLong();
        System.out.println((n * (n + 1)) / 2);
    }
}`,
    testCases: [
      { id: 1, inputData: '10\n', expectedOutput: '55' },
      { id: 2, inputData: '100\n', expectedOutput: '5050' },
    ],
    solved: false,
    bookmarked: false,
  },

  // --- SUB-TOPIC 4: ARRAY TRAVERSAL ---
  {
    id: 401,
    subTopicId: 4,
    title: 'Array Sum',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given an array of size n, compute the sum of all elements in the array.',
    inputFormat: 'First line contains n. Second line contains n space-separated integers.',
    outputFormat: 'Print total sum.',
    constraints: '1 <= n <= 1000',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int sum = 0;
        for (int i = 0; i < n; i++) {
            sum += scanner.nextInt();
        }
        System.out.println(sum);
    }
}`,
    testCases: [
      { id: 1, inputData: '4\n1 2 3 4\n', expectedOutput: '10' },
      { id: 2, inputData: '3\n10 20 30\n', expectedOutput: '60' },
      { id: 3, inputData: '5\n-5 5 -10 10 0\n', expectedOutput: '0', isHidden: true },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 402,
    subTopicId: 4,
    title: 'Find Maximum in Array',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Find and print the maximum integer in an array of size n.',
    inputFormat: 'First line: n. Second line: n integers.',
    outputFormat: 'Max integer.',
    constraints: '1 <= n <= 10^5',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int max = Integer.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            int val = scanner.nextInt();
            if (val > max) max = val;
        }
        System.out.println(max);
    }
}`,
    testCases: [
      { id: 1, inputData: '5\n3 1 9 4 7\n', expectedOutput: '9' },
      { id: 2, inputData: '3\n-10 -50 -5\n', expectedOutput: '-5' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 403,
    subTopicId: 4,
    title: 'Search Element in Array',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given an array of size n and a key k, print the 0-based index of k if found, else print -1.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target k.',
    outputFormat: 'Index of k or -1.',
    constraints: '1 <= n <= 1000',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = scanner.nextInt();
        int k = scanner.nextInt();
        
        int found = -1;
        for (int i = 0; i < n; i++) {
            if (arr[i] == k) {
                found = i;
                break;
            }
        }
        System.out.println(found);
    }
}`,
    testCases: [
      { id: 1, inputData: '5\n10 20 30 40 50\n30\n', expectedOutput: '2' },
      { id: 2, inputData: '4\n1 2 3 4\n99\n', expectedOutput: '-1' },
    ],
    solved: false,
    bookmarked: false,
  },

  // --- SUB-TOPIC 5: SUB-ARRAY ---
  {
    id: 501,
    subTopicId: 5,
    title: 'Maximum Subarray Sum',
    questionType: 'CODING',
    difficulty: 'MEDIUM',
    marks: 10,
    description: 'Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and print its sum (Kadane\'s Algorithm).',
    inputFormat: 'First line contains integer n. Second line contains n space-separated integers.',
    outputFormat: 'Print the maximum subarray sum.',
    constraints: '1 <= n <= 10^5, -10^4 <= nums[i] <= 10^4',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = scanner.nextInt();
        
        long maxSoFar = nums[0];
        long currMax = nums[0];
        for (int i = 1; i < n; i++) {
            currMax = Math.max((long)nums[i], currMax + nums[i]);
            maxSoFar = Math.max(maxSoFar, currMax);
        }
        System.out.println(maxSoFar);
    }
}`,
    testCases: [
      { id: 1, inputData: '5\n-2 1 -3 4 -1\n', expectedOutput: '4' },
      { id: 2, inputData: '4\n1 2 3 4\n', expectedOutput: '10' },
      { id: 3, inputData: '3\n-5 -2 -9\n', expectedOutput: '-2', isHidden: true },
    ],
    solved: false,
    bookmarked: false,
  },

  // --- SUB-TOPIC 6: MULTIPLE ARRAY (2D MATRIX) ---
  {
    id: 601,
    subTopicId: 6,
    title: 'Matrix Diagonal Sum',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given a square matrix of size N x N, calculate the sum of primary and secondary diagonal elements without counting the center element twice.',
    inputFormat: 'First line: N. Next N lines: N space-separated integers each.',
    outputFormat: 'Print total diagonal sum.',
    constraints: '1 <= N <= 100',
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int sum = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                int val = scanner.nextInt();
                if (i == j || i + j == n - 1) {
                    sum += val;
                }
            }
        }
        System.out.println(sum);
    }
}`,
    testCases: [
      { id: 1, inputData: '3\n1 2 3\n4 5 6\n7 8 9\n', expectedOutput: '25' },
      { id: 2, inputData: '2\n1 1\n1 1\n', expectedOutput: '4' },
    ],
    solved: false,
    bookmarked: false,
  },

  // --- ASSIGNMENT 5: HTML5 WEB LAB QUESTIONS (701..706) ---
  {
    id: 701,
    subTopicId: 51,
    title: 'HTML Lab 1: Semantic Developer Portfolio Skeleton',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description:
      'Build a clean semantic HTML5 page containing:\n1. A <header> with an <h1> displaying your portfolio name.\n2. A <nav> with at least two <a> navigation links.\n3. A <main> section containing a <section> or <article> with a short bio <p>.\n4. A <footer> with copyright text.',
    inputFormat: 'Write semantic HTML5 markup in index.html',
    outputFormat: 'Live rendered semantic portfolio layout',
    constraints: 'HTML5 Semantic Tags: header, nav, main, footer',
    starterCodeJava: `<header>
  <h1>Aarav Verma — Full Stack Developer</h1>
  <nav>
    <a href="#about">About</a>
    <a href="#projects">Projects</a>
  </nav>
</header>

<main>
  <section id="about">
    <h2>About Me</h2>
    <p>Passionate Java and React developer building scalable web apps.</p>
  </section>
</main>

<footer>
  <p>&copy; 2026 SkillX Academy</p>
</footer>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #f8fafc; color: #0f172a; }
header { background: #0f172a; color: white; padding: 18px 24px; border-radius: 12px; }
nav a { color: #38bdf8; margin-right: 16px; text-decoration: none; font-weight: 600; }
main { margin: 20px 0; background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
footer { font-size: 13px; color: #64748b; }`,
    testCases: [
      { id: 1701, inputData: 'tags:header,nav,main,footer,h1', expectedOutput: 'Semantic landmarks present' },
      { id: 1702, inputData: 'minCount:a=2', expectedOutput: 'At least 2 navigation links' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 702,
    subTopicId: 51,
    title: 'HTML Lab 2: Course Overview Article Page',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description:
      'Create an informative HTML5 article page for "Java Full Stack":\n1. Include a <main> wrapper and an <article> element.\n2. Add an <h1> title and at least two <h2> subheadings.\n3. Add an unordered list (<ul> with >= 3 <li> items) listing core topics.',
    inputFormat: 'Write semantic HTML5 article markup',
    outputFormat: 'Structured article layout with headings and list',
    constraints: 'HTML5 Tags: main, article, h1, h2 (x2), ul > li (x3)',
    starterCodeJava: `<main>
  <article>
    <h1>Mastering Java Full Stack</h1>
    <p>Learn backend microservices and modern frontend development.</p>

    <h2>Core Curriculum</h2>
    <ul>
      <li>Core Java & Collections</li>
      <li>Spring Boot & REST APIs</li>
      <li>MySQL & React</li>
    </ul>

    <h2>Career Outcomes</h2>
    <p>Build production full-stack projects ready for technical interviews.</p>
  </article>
</main>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; padding: 24px; background: #f1f5f9; color: #1e293b; }
article { max-width: 680px; background: #fff; padding: 24px; border-radius: 14px; box-shadow: 0 6px 20px rgba(15,23,42,0.08); }
h1 { color: #0284c7; margin-top: 0; }`,
    testCases: [
      { id: 1703, inputData: 'tags:main,article,h1,ul', expectedOutput: 'Article and list tags present' },
      { id: 1704, inputData: 'minCount:h2=2,li=3', expectedOutput: 'Two h2 headings & 3 list items' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 703,
    subTopicId: 52,
    title: 'HTML Lab 3: Student Registration Form',
    questionType: 'CODING',
    difficulty: 'MEDIUM',
    marks: 10,
    description:
      'Create an accessible Student Registration <form>:\n1. Include a <label> and <input type="text" required> for Full Name.\n2. Include an <input type="email" required> for Email Address.\n3. Include a <select> dropdown with at least 2 <option> domain choices.\n4. Add a <button type="submit">Register Now</button>.',
    inputFormat: 'Write accessible HTML5 form controls',
    outputFormat: 'Interactive registration form in live preview',
    constraints: 'HTML5 Forms: form, label, input[required], select, option, button',
    starterCodeJava: `<main class="card">
  <h2>Student Enrollment Form</h2>
  <form>
    <label for="name">Full Name</label>
    <input id="name" type="text" placeholder="Enter your name" required />

    <label for="email">Email Address</label>
    <input id="email" type="email" placeholder="student@example.com" required />

    <label for="domain">Select Domain</label>
    <select id="domain">
      <option value="java">Java Full Stack</option>
      <option value="python">Python Full Stack</option>
      <option value="ds">Data Science & AI</option>
    </select>

    <button type="submit">Register Now</button>
  </form>
</main>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 24px; }
.card { max-width: 420px; background: white; padding: 24px; border-radius: 14px; border: 1px solid #e2e8f0; }
label { display: block; font-size: 13px; font-weight: 700; margin: 12px 0 4px; }
input, select { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; box-sizing: border-box; }
button { margin-top: 16px; width: 100%; padding: 11px; background: #0284c7; color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }`,
    testCases: [
      { id: 1705, inputData: 'tags:form,label,input,select,option,button', expectedOutput: 'All form controls present' },
      { id: 1706, inputData: 'contains:required', expectedOutput: 'Required validation enabled' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 704,
    subTopicId: 52,
    title: 'HTML Lab 4: Student Marks Comparison Table',
    questionType: 'CODING',
    difficulty: 'MEDIUM',
    marks: 10,
    description:
      'Build a structured HTML <table> displaying student marks:\n1. Include a <caption> describing the table.\n2. Include a <thead> row with <th> headers (Name, Subject, Score).\n3. Include a <tbody> with at least 2 <tr> data rows using <td> cells.',
    inputFormat: 'Write HTML5 table structure',
    outputFormat: 'Formatted data table in live preview',
    constraints: 'HTML5 Tables: table, caption, thead, tbody, th, td',
    starterCodeJava: `<main>
  <table>
    <caption>Term Assessment Scoreboard</caption>
    <thead>
      <tr>
        <th>Student Name</th>
        <th>Track</th>
        <th>Score</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Rahul Kumar</td>
        <td>Java Full Stack</td>
        <td>94 / 100</td>
      </tr>
      <tr>
        <td>Meera Nair</td>
        <td>Python Full Stack</td>
        <td>91 / 100</td>
      </tr>
    </tbody>
  </table>
</main>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; padding: 24px; background: #f8fafc; }
table { width: 100%; border-collapse: collapse; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }
caption { font-weight: 800; margin-bottom: 10px; font-size: 16px; text-align: left; }
th, td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; text-align: left; }
th { background: #0f172a; color: white; font-size: 13px; }`,
    testCases: [
      { id: 1707, inputData: 'tags:table,caption,thead,tbody,th,td', expectedOutput: 'Complete semantic table tags' },
      { id: 1708, inputData: 'minCount:tr=3', expectedOutput: 'Header + at least 2 body rows' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 705,
    subTopicId: 53,
    title: 'HTML Lab 5: Structured Navigation Bar & Roadmap',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description:
      'Build a Learning Roadmap page:\n1. Create a <nav> containing an unordered list <ul> with 3 navigation links (<a>).\n2. Add an ordered list <ol> with at least 3 sequential learning steps.',
    inputFormat: 'Write HTML5 navigation and ordered lists',
    outputFormat: 'Rendered navbar + numbered roadmap',
    constraints: 'HTML5 Lists: nav, ul, a, ol, li',
    starterCodeJava: `<nav>
  <ul>
    <li><a href="#html">HTML5</a></li>
    <li><a href="#css">CSS3</a></li>
    <li><a href="#react">React</a></li>
  </ul>
</nav>

<section>
  <h2>Frontend Roadmap</h2>
  <ol>
    <li>Build Semantic HTML Layouts</li>
    <li>Style with Flexbox and CSS Grid</li>
    <li>Add JavaScript Interactivity</li>
  </ol>
</section>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; padding: 24px; background: #f8fafc; }
nav ul { display: flex; gap: 18px; list-style: none; padding: 14px 20px; background: #0f172a; border-radius: 10px; }
nav a { color: #38bdf8; text-decoration: none; font-weight: 700; }`,
    testCases: [
      { id: 1709, inputData: 'tags:nav,ul,a,ol,li', expectedOutput: 'Navigation & ordered roadmap present' },
      { id: 1710, inputData: 'minCount:li=4', expectedOutput: 'Links and roadmap steps included' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 706,
    subTopicId: 53,
    title: 'HTML Lab 6: Accessible Feature Card with Media',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description:
      'Create a clean feature showcase card:\n1. Wrap content inside a <section> or <figure>.\n2. Include an <img> tag with non-empty src and descriptive alt attribute.\n3. Add a heading (<h2> or <h3>), description (<p>), and action link (<a href="...">).',
    inputFormat: 'Write accessible HTML5 media card markup',
    outputFormat: 'Rendered image showcase card',
    constraints: 'HTML5 Media: img[alt], p, a',
    starterCodeJava: `<section class="showcase">
  <img src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600" alt="Developer coding laptop workstation" />
  <div class="info">
    <h2>Full Stack Engineering Lab</h2>
    <p>Build responsive websites with HTML5 semantics, modern CSS layouts, and Java backends.</p>
    <a href="#start">Start Learning</a>
  </div>
</section>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; padding: 24px; background: #f1f5f9; }
.showcase { max-width: 360px; background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 8px 24px rgba(15,23,42,0.1); }
img { width: 100%; height: 180px; object-fit: cover; display: block; }
.info { padding: 18px; }
a { display: inline-block; margin-top: 8px; padding: 8px 16px; background: #0284c7; color: white; border-radius: 8px; text-decoration: none; font-weight: 700; }`,
    testCases: [
      { id: 1711, inputData: 'tags:img,p,a', expectedOutput: 'Image, text & CTA link present' },
      { id: 1712, inputData: 'contains:alt=', expectedOutput: 'Image alt attribute present' },
    ],
    solved: false,
    bookmarked: false,
  },

  // --- ASSIGNMENT 6: CSS3 WEB LAB QUESTIONS (711..716) ---
  {
    id: 711,
    subTopicId: 61,
    title: 'CSS Lab 1: Styled Profile Card (Box Model)',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description:
      'Design a clean Profile Card using CSS Box Model rules:\n1. Style `.profile-card` with `padding`, `border-radius`, and a `background` or `background-color`.\n2. Add a subtle `box-shadow` and `max-width` or `width`.\n3. Center or space headings neatly inside the card.',
    inputFormat: 'Edit styles.css to style the profile card',
    outputFormat: 'Clean elevated profile card in live preview',
    constraints: 'CSS Box Model: padding, border-radius, box-shadow',
    starterCodeJava: `<div class="profile-card">
  <div class="avatar">SK</div>
  <h2>Shiva Kumar</h2>
  <p class="role">Java Full Stack Trainee</p>
  <p>Building Spring Boot APIs and clean React interfaces.</p>
</div>`,
    starterCodeCss: `body {
  font-family: system-ui, sans-serif;
  background: #f1f5f9;
  padding: 32px;
}

.profile-card {
  max-width: 340px;
  margin: 0 auto;
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.1);
  text-align: center;
}

.avatar {
  width: 60px;
  height: 60px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background: #0284c7;
  color: white;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.role {
  color: #0284c7;
  font-weight: 700;
  margin: 4px 0 10px;
}`,
    testCases: [
      { id: 1713, inputData: 'css:padding,border-radius,box-shadow', expectedOutput: 'Box model & elevation rules present' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 712,
    subTopicId: 61,
    title: 'CSS Lab 2: Gradient Hero Banner & Typography',
    questionType: 'CODING',
    difficulty: 'EASY',
    marks: 10,
    description:
      'Create a vibrant Hero Banner:\n1. Apply a `linear-gradient(...)` background on `.hero`.\n2. Set crisp `color`, `padding`, and `text-align: center`.\n3. Style `.hero h1` with custom `font-size` and `letter-spacing` or `margin-bottom`.',
    inputFormat: 'Write gradient and typography CSS in styles.css',
    outputFormat: 'Centered gradient hero banner',
    constraints: 'CSS Typography & Gradients: linear-gradient, padding, text-align',
    starterCodeJava: `<section class="hero">
  <h1>Launch Your Tech Career</h1>
  <p>Master Java, Spring Boot, SQL, HTML5 & CSS3 with hands-on labs.</p>
  <button class="btn">Explore Track</button>
</section>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }

.hero {
  background: linear-gradient(135deg, #0f172a, #0284c7);
  color: #ffffff;
  padding: 48px 28px;
  border-radius: 18px;
  text-align: center;
}

.hero h1 {
  font-size: 28px;
  margin: 0 0 10px;
  letter-spacing: -0.02em;
}

.btn {
  margin-top: 14px;
  padding: 10px 22px;
  border-radius: 999px;
  border: none;
  background: #38bdf8;
  color: #0f172a;
  font-weight: 800;
}`,
    testCases: [
      { id: 1714, inputData: 'css:linear-gradient,padding,text-align', expectedOutput: 'Gradient banner & typography rules present' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 713,
    subTopicId: 62,
    title: 'CSS Lab 3: Responsive Flexbox Navbar',
    questionType: 'CODING',
    difficulty: 'MEDIUM',
    marks: 10,
    description:
      'Build a modern horizontal navigation bar using Flexbox:\n1. Set `display: flex` on `.navbar`.\n2. Align items cleanly with `justify-content: space-between` and `align-items: center`.\n3. Give `.nav-links` `display: flex` and a `gap`.',
    inputFormat: 'Style the navbar using Flexbox in styles.css',
    outputFormat: 'Single-row responsive Flexbox navigation bar',
    constraints: 'CSS Flexbox: display: flex, justify-content, align-items',
    starterCodeJava: `<header class="navbar">
  <div class="brand">SkillX</div>
  <nav class="nav-links">
    <a href="#courses">Courses</a>
    <a href="#labs">Labs</a>
    <a href="#jobs">Jobs</a>
  </nav>
</header>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #0f172a;
  color: white;
  padding: 14px 24px;
  border-radius: 12px;
}

.brand { font-weight: 900; font-size: 18px; color: #38bdf8; }

.nav-links {
  display: flex;
  gap: 20px;
}

.nav-links a {
  color: #e2e8f0;
  text-decoration: none;
  font-weight: 600;
}`,
    testCases: [
      { id: 1715, inputData: 'css:display: flex,justify-content,align-items', expectedOutput: 'Flexbox navbar alignment rules present' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 714,
    subTopicId: 62,
    title: 'CSS Lab 4: 3-Column Flexbox Pricing Cards',
    questionType: 'CODING',
    difficulty: 'MEDIUM',
    marks: 10,
    description:
      'Build a 3-card row using Flexbox:\n1. Set `.pricing-row` to `display: flex`, `gap`, and `flex-wrap: wrap`.\n2. Style `.card` children with `flex: 1` (or min-width), `padding`, and `border-radius`.',
    inputFormat: 'Style `.pricing-row` and `.card` in styles.css',
    outputFormat: 'Aligned 3-column pricing card row',
    constraints: 'CSS Flexbox Cards: display: flex, gap, flex-wrap',
    starterCodeJava: `<section class="pricing-row">
  <div class="card"><h3>Starter</h3><p class="price">Free</p><p>Core HTML & CSS</p></div>
  <div class="card featured"><h3>Pro Track</h3><p class="price">Java + React</p><p>Full Stack Labs</p></div>
  <div class="card"><h3>Placement</h3><p class="price">100% Prep</p><p>DSA + Mock Tests</p></div>
</section>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; padding: 24px; background: #f1f5f9; }

.pricing-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.card {
  flex: 1;
  min-width: 180px;
  background: white;
  padding: 20px;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
}

.featured {
  border: 2px solid #0284c7;
  background: #f0f9ff;
}

.price { font-size: 18px; font-weight: 800; color: #0284c7; }`,
    testCases: [
      { id: 1716, inputData: 'css:display: flex,gap,flex-wrap', expectedOutput: 'Flexbox responsive card row rules present' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 715,
    subTopicId: 63,
    title: 'CSS Lab 5: Responsive CSS Grid Dashboard',
    questionType: 'CODING',
    difficulty: 'HARD',
    marks: 10,
    description:
      'Build a multi-card Dashboard layout using CSS Grid:\n1. Set `.grid-board` to `display: grid`.\n2. Define columns using `grid-template-columns` and spacing with `gap`.\n3. Style `.tile` cards with `padding` and `border-radius`.',
    inputFormat: 'Configure CSS Grid layout in styles.css',
    outputFormat: 'Responsive multi-column CSS Grid dashboard',
    constraints: 'CSS Grid: display: grid, grid-template-columns, gap',
    starterCodeJava: `<div class="grid-board">
  <div class="tile"><h4>Courses</h4><p>10 Active</p></div>
  <div class="tile"><h4>Attendance</h4><p>92%</p></div>
  <div class="tile"><h4>Solved</h4><p>48 Labs</p></div>
  <div class="tile"><h4>Rank</h4><p>#4 Batch</p></div>
</div>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; padding: 24px; background: #0f172a; color: white; }

.grid-board {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.tile {
  background: #1e293b;
  padding: 20px;
  border-radius: 14px;
  border: 1px solid #334155;
}

.tile p { font-size: 20px; font-weight: 800; color: #38bdf8; margin: 6px 0 0; }`,
    testCases: [
      { id: 1717, inputData: 'css:display: grid,grid-template-columns,gap', expectedOutput: 'CSS Grid layout rules present' },
    ],
    solved: false,
    bookmarked: false,
  },
  {
    id: 716,
    subTopicId: 63,
    title: 'CSS Lab 6: Interactive Hover Button & Badge',
    questionType: 'CODING',
    difficulty: 'MEDIUM',
    marks: 10,
    description:
      'Create an interactive CTA Button & Status Pill:\n1. Style `.cta-btn` with `padding`, `border-radius`, `cursor: pointer`, and `transition`.\n2. Add a `.cta-btn:hover` rule that changes background color or applies `transform`.',
    inputFormat: 'Write button hover & transition styles in styles.css',
    outputFormat: 'Interactive button with hover animation',
    constraints: 'CSS Transitions: transition, :hover, border-radius',
    starterCodeJava: `<div class="center">
  <button class="cta-btn">Submit Assignment</button>
</div>`,
    starterCodeCss: `body { font-family: system-ui, sans-serif; padding: 48px; background: #f8fafc; }
.center { text-align: center; }

.cta-btn {
  padding: 14px 28px;
  border: none;
  border-radius: 12px;
  background: #0284c7;
  color: white;
  font-weight: 800;
  font-size: 15px;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s ease;
}

.cta-btn:hover {
  background: #0369a1;
  transform: translateY(-2px);
}`,
    testCases: [
      { id: 1718, inputData: 'css:transition,:hover,border-radius', expectedOutput: 'Hover animation & transition present' },
    ],
    solved: false,
    bookmarked: false,
  },
];

class AssignmentStore {
  private topics: Topic[] = [];
  private subTopics: SubTopic[] = [];
  private questions: AssignmentQuestion[] = [];
  private solvedIds: Set<number> = new Set();

  constructor() {
    this.init();
  }

  private init() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.topics = parsed.topics || DEFAULT_TOPICS;
        this.subTopics = parsed.subTopics || DEFAULT_SUBTOPICS;
        this.questions = parsed.questions || DEFAULT_QUESTIONS;
      } else {
        const oldStored = localStorage.getItem('sp_assignment_hierarchy_v5') || localStorage.getItem('sp_assignment_hierarchy_v3');
        if (oldStored) {
          try {
            const oldParsed = JSON.parse(oldStored);
            const customSubTopics = (oldParsed.subTopics || []).filter(
              (st: any) => !DEFAULT_SUBTOPICS.some((dst) => dst.id === st.id || dst.title.toLowerCase().trim() === st.title.toLowerCase().trim())
            );
            const customQuestions = (oldParsed.questions || []).filter(
              (q: any) => !DEFAULT_QUESTIONS.some((dq) => dq.id === q.id || dq.title.toLowerCase().trim() === q.title.toLowerCase().trim())
            );
            const customTopics = (oldParsed.topics || []).filter(
              (t: any) => !DEFAULT_TOPICS.some((dt) => dt.id === t.id || dt.title.toLowerCase().trim() === t.title.toLowerCase().trim())
            );

            this.topics = [...DEFAULT_TOPICS, ...customTopics];
            this.subTopics = [...DEFAULT_SUBTOPICS, ...customSubTopics];
            this.questions = [...DEFAULT_QUESTIONS, ...customQuestions];
          } catch {
            this.topics = [...DEFAULT_TOPICS];
            this.subTopics = [...DEFAULT_SUBTOPICS];
            this.questions = [...DEFAULT_QUESTIONS];
          }
        } else {
          this.topics = [...DEFAULT_TOPICS];
          this.subTopics = [...DEFAULT_SUBTOPICS];
          this.questions = [...DEFAULT_QUESTIONS];
        }
        this.save();
      }

      const solved = localStorage.getItem(SOLVED_KEY);
      if (solved) {
        this.solvedIds = new Set(JSON.parse(solved));
      } else {
        // Default pre-solved questions
        this.solvedIds = new Set([101, 102, 103, 104, 105, 106, 201]);
      }
    } catch {
      this.topics = [...DEFAULT_TOPICS];
      this.subTopics = [...DEFAULT_SUBTOPICS];
      this.questions = [...DEFAULT_QUESTIONS];
      this.solvedIds = new Set([101, 102, 103, 104, 105, 106, 201]);
    }
    this.recalculateCounts();
  }

  public save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          topics: this.topics,
          subTopics: this.subTopics,
          questions: this.questions,
        })
      );
      localStorage.setItem(SOLVED_KEY, JSON.stringify(Array.from(this.solvedIds)));
    } catch {}
  }

  private recalculateCounts() {
    this.subTopics = this.subTopics.map((st) => {
      const stQuestions = this.questions.filter((q) => q.subTopicId === st.id);
      const solved = stQuestions.filter((q) => this.solvedIds.has(q.id)).length;
      const totalMarks = stQuestions.reduce((acc, q) => acc + (q.marks || 10), 0);
      const marksObtained = stQuestions
        .filter((q) => this.solvedIds.has(q.id))
        .reduce((acc, q) => acc + (q.marks || 10), 0);

      const isCompleted = stQuestions.length > 0 && solved === stQuestions.length;
      const isInProgress = solved > 0 && !isCompleted;

      return {
        ...st,
        questionCount: stQuestions.length,
        solvedCount: solved,
        totalMarks: totalMarks > 0 ? totalMarks : 10,
        marksObtained: marksObtained,
        status: isCompleted ? 'COMPLETED' : isInProgress ? 'IN_PROGRESS' : 'NOT_STARTED',
      };
    });
  }

  public getTopics(assignmentId: number = 1): Topic[] {
    return this.topics.filter((t) => t.assignmentId === assignmentId);
  }

  public getSubTopics(assignmentId: number = 1): SubTopic[] {
    return this.subTopics.filter((st) => st.assignmentId === assignmentId);
  }

  public getSubTopicsByTopic(topicId: number): SubTopic[] {
    return this.subTopics.filter((st) => st.topicId === topicId);
  }

  public getQuestionsBySubTopic(subTopicId: number): AssignmentQuestion[] {
    return this.questions
      .filter((q) => q.subTopicId === subTopicId)
      .map((q) => ({
        ...q,
        solved: this.solvedIds.has(q.id),
      }));
  }

  public getQuestionById(questionId: number): AssignmentQuestion | undefined {
    const q = this.questions.find((x) => x.id === questionId);
    if (!q) return undefined;
    return {
      ...q,
      solved: this.solvedIds.has(q.id),
    };
  }

  public addTopic(title: string, description: string = '', assignmentId: number = 1): Topic {
    const newId = Date.now();
    const newTopic: Topic = {
      id: newId,
      assignmentId,
      title: title.trim(),
      description: description.trim() || `Topic covering ${title}`,
      orderIndex: this.topics.length + 1,
    };
    this.topics.push(newTopic);
    this.save();
    return newTopic;
  }

  public addSubTopic(
    title: string,
    description: string = '',
    assignmentId: number = 1,
    topicId?: number
  ): SubTopic {
    const newId = Date.now();
    const nextNumber = this.subTopics.length + 1;
    const targetTopicId = topicId || (this.topics[0]?.id || 1);

    const newSubTopic: SubTopic = {
      id: newId,
      topicId: targetTopicId,
      assignmentId,
      sectionNumber: nextNumber,
      title: title.trim(),
      description: description.trim() || `Exercises on ${title}`,
      questionCount: 0,
      solvedCount: 0,
      totalMarks: 0,
      marksObtained: 0,
      locked: false,
      status: 'NOT_STARTED',
    };

    this.subTopics.push(newSubTopic);
    this.recalculateCounts();
    this.save();
    return newSubTopic;
  }

  public addQuestion(payload: {
    subTopicId: number;
    title: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    marks: number;
    description: string;
    inputFormat?: string;
    outputFormat?: string;
    constraints?: string;
    starterCodeJava?: string;
    testCases: TestCase[];
  }): AssignmentQuestion {
    const newId = Date.now() + Math.floor(Math.random() * 1000);
    const parentSubTopic = this.subTopics.find((s) => s.id === payload.subTopicId);
    const isWebParent =
      parentSubTopic?.assignmentId === 5 ||
      parentSubTopic?.assignmentId === 6 ||
      /\b(html|css|flexbox|grid|navbar|form|table|card)\b/i.test(payload.title || '');
    const defaultStarter = isWebParent
      ? `<section class="lab-card">\n  <h1>${payload.title.trim()}</h1>\n  <p>Build your HTML & CSS solution here.</p>\n</section>`
      : `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write your solution here
        
    }
}`;
    const defaultCss = isWebParent
      ? `body { font-family: system-ui, sans-serif; padding: 24px; background: #f8fafc; color: #0f172a; }\n.lab-card { background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }`
      : undefined;

    const newQuestion: AssignmentQuestion = {
      id: newId,
      subTopicId: payload.subTopicId,
      title: payload.title.trim(),
      questionType: 'CODING',
      difficulty: payload.difficulty,
      marks: payload.marks || 10,
      description: payload.description.trim(),
      inputFormat: payload.inputFormat?.trim() || (isWebParent ? 'Write semantic HTML5/CSS3 code' : 'Standard input integers/strings'),
      outputFormat: payload.outputFormat?.trim() || (isWebParent ? 'Live rendered page preview' : 'Standard output result'),
      constraints: payload.constraints?.trim() || (isWebParent ? 'HTML5 & CSS3 Live Web Lab' : '1 <= n <= 10^5'),
      starterCodeJava: payload.starterCodeJava?.trim() || defaultStarter,
      starterCodeCss: defaultCss,
      testCases:
        payload.testCases && payload.testCases.length > 0
          ? payload.testCases
          : isWebParent
          ? [{ id: 1, inputData: 'tags:h1,p', expectedOutput: 'HTML elements rendered' }]
          : [{ id: 1, inputData: '5\n', expectedOutput: '5' }],
      solved: false,
      bookmarked: false,
    };

    this.questions.push(newQuestion);
    this.recalculateCounts();
    this.save();
    return newQuestion;
  }

  public addMultipleQuestions(questions: Array<{
    subTopicId: number;
    title: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    marks: number;
    description: string;
    inputFormat?: string;
    outputFormat?: string;
    constraints?: string;
    starterCodeJava?: string;
    testCases: TestCase[];
  }>): AssignmentQuestion[] {
    const created: AssignmentQuestion[] = [];
    for (const q of questions) {
      created.push(this.addQuestion(q));
    }
    return created;
  }

  public markSolved(questionId: number) {
    this.solvedIds.add(questionId);
    this.recalculateCounts();
    this.save();
  }

  public toggleBookmark(questionId: number): boolean {
    const q = this.questions.find((x) => x.id === questionId);
    if (q) {
      q.bookmarked = !q.bookmarked;
      this.save();
      return q.bookmarked;
    }
    return false;
  }

  public syncWithBackend(assignmentId: number, backendData?: any) {
    if (!backendData || !Array.isArray(backendData.sections)) return;

    const sections = backendData.sections;
    if (sections.length === 0) return;

    const existingTopicsByTitle = new Map<string, Topic>();
    this.topics
      .filter((t) => t.assignmentId === assignmentId)
      .forEach((t) => existingTopicsByTitle.set(t.title.toLowerCase().trim(), t));

    sections.forEach((sec: any) => {
      const topicName = (sec.topicName || 'Programming').trim();
      let topic = existingTopicsByTitle.get(topicName.toLowerCase());

      if (!topic) {
        const newTopicId = Date.now() + Math.floor(Math.random() * 1000);
        topic = {
          id: newTopicId,
          assignmentId: assignmentId,
          title: topicName,
          description: `Topic covering ${topicName}`,
          orderIndex: this.topics.filter((t) => t.assignmentId === assignmentId).length + 1,
        };
        this.topics.push(topic);
        existingTopicsByTitle.set(topicName.toLowerCase(), topic);
      }

      // Match subtopic under this assignment by title first
      let subTopic = this.subTopics.find(
        (st) => st.assignmentId === assignmentId && st.title.trim().toLowerCase() === sec.title.trim().toLowerCase()
      );

      // Or match by ID if this subtopic was already assigned sec.id
      if (!subTopic) {
        subTopic = this.subTopics.find((st) => st.id === sec.id);
      }

      if (!subTopic) {
        subTopic = {
          id: sec.id,
          topicId: topic.id,
          assignmentId: assignmentId,
          sectionNumber: sec.sectionNumber || this.subTopics.filter((s) => s.assignmentId === assignmentId).length + 1,
          title: sec.title,
          description: sec.description || '',
          questionCount: sec.questionCount || 0,
          solvedCount: sec.solvedCount || 0,
          totalMarks: sec.totalMarks || 0,
          marksObtained: sec.marksObtained || 0,
          locked: sec.locked || false,
          status: sec.status === 'COMPLETED' ? 'COMPLETED' : sec.status === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'NOT_STARTED',
        };
        this.subTopics.push(subTopic);
      } else {
        const oldId = subTopic.id;
        subTopic.id = sec.id;
        subTopic.assignmentId = assignmentId;
        subTopic.topicId = topic.id;
        if (sec.title) subTopic.title = sec.title;
        if (sec.description) subTopic.description = sec.description;

        // If subTopic id changed, remap all existing local questions pointing to oldId
        if (oldId !== sec.id) {
          this.questions.forEach((q) => {
            if (q.subTopicId === oldId) {
              q.subTopicId = sec.id;
            }
          });
        }
      }

      if (Array.isArray(sec.questions)) {
        sec.questions.forEach((q: any) => {
          let existingQ = this.questions.find(
            (x) => x.id === q.id || (x.title.trim().toLowerCase() === q.title.trim().toLowerCase() && x.subTopicId === subTopic!.id)
          );

          const rawTestCases = Array.isArray(q.testCases) && q.testCases.length > 0 ? q.testCases : null;
          const formattedTestCases: TestCase[] = rawTestCases
            ? rawTestCases.map((tc: any, idx: number) => ({
                id: tc.id || idx + 1,
                inputData: tc.inputData || '',
                expectedOutput: (tc.expectedOutput || '').trim(),
                isHidden: !!tc.hidden || !!tc.isHidden,
                explanation: tc.explanation || '',
              }))
            : [
                { id: 1, inputData: '1', expectedOutput: '1' }
              ];

          if (!existingQ) {
            this.questions.push({
              id: q.id,
              subTopicId: subTopic!.id,
              title: q.title,
              questionType: q.questionType || 'CODING',
              difficulty: q.difficulty || 'EASY',
              marks: q.marks || 10,
              description: q.description || q.title,
              inputFormat: q.inputFormat || 'Standard input',
              outputFormat: q.outputFormat || 'Standard output',
              constraints: q.constraints || '1 <= n <= 10^5',
              starterCodeJava: q.starterCodeJava || `import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Write solution here\n    }\n}`,
              starterCodeCss: q.starterCodeJs || '',
              testCases: formattedTestCases,
              solved: q.status === 'SOLVED',
              bookmarked: !!q.bookmarked,
            });
          } else {
            existingQ.id = q.id;
            existingQ.subTopicId = subTopic!.id;
            if (q.title) existingQ.title = q.title;
            if (q.difficulty) existingQ.difficulty = q.difficulty;
            if (q.marks) existingQ.marks = q.marks;
            if (q.description) existingQ.description = q.description;
            if (q.inputFormat) existingQ.inputFormat = q.inputFormat;
            if (q.outputFormat) existingQ.outputFormat = q.outputFormat;
            if (q.constraints) existingQ.constraints = q.constraints;
            if (q.starterCodeJava) existingQ.starterCodeJava = q.starterCodeJava;
            if (q.starterCodeJs !== undefined) existingQ.starterCodeCss = q.starterCodeJs;
            if (rawTestCases) existingQ.testCases = formattedTestCases;
            if (q.status === 'SOLVED') existingQ.solved = true;
          }

          if (q.status === 'SOLVED') {
            this.solvedIds.add(q.id);
          }
        });
      }
    });

    this.recalculateCounts();
    this.save();
  }

  public deleteQuestion(questionId: number): void {
    this.questions = this.questions.filter((q) => q.id !== questionId);
    this.recalculateCounts();
    this.save();
  }

  public async fetchFromBackend(assignmentId: number = 1): Promise<void> {
    try {
      const res = await api.get(`/assignments/${assignmentId}`, { skipCache: true } as any);
      if (res.data?.data) {
        this.syncWithBackend(assignmentId, res.data.data);
      }
    } catch (err) {
      console.warn('Backend sync fetch notice:', err);
    }
  }
}

export const assignmentStore = new AssignmentStore();
