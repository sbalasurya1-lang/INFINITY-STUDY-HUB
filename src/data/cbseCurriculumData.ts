export interface CtTopic {
  id: string;
  title: string;
  category: 'data_structures' | 'algorithms' | 'python_oop' | 'machine_learning' | 'ai_ethics' | 'computer_vision' | 'nlp' | 'board_scenarios' | string;
  categoryLabel: string;
  grade: string;
  cbseCode: string; // e.g. 'CBSE AI Code 417', 'CBSE CS Code 083', 'CBSE IP Code 065', 'CBSE IT Code 402'
  syllabusReference?: string;
  summary: string;
  keyConcepts: string[];
  complexity?: {
    time: string;
    space: string;
    description: string;
  };
  explanationMarkdown: string;
  detailedExplanation?: string;
  boardExamTips?: string;
  realWorldApplication?: string;
  pythonCodeSnippet: string;
  codeSnippet?: string;
  defaultOutput: string;
  exercise: {
    question: string;
    hint: string;
    starterCode: string;
    solutionCode: string;
    testCases: { input: string; expected: string; description: string }[];
  };
  quizQuestions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    cbseTag: string;
  }[];
}

export interface CaseStudy {
  id: string;
  title: string;
  shortTitle: string;
  icon: string;
  category: string;
  description: string;
  realWorldApplication: string;
  comparativeAnalysis?: {
    itemA: string;
    itemB: string;
    prosA: string[];
    prosB: string[];
    complexityA: string;
    complexityB: string;
    bestUsedA: string;
    bestUsedB: string;
  };
  interactiveType: 'binary_vs_linear' | 'stack_call_history' | 'sorting_algorithms' | 'ai_project_cycle' | 'nlp_cv_pipeline';
  pythonCode: string;
  expectedOutput: string;
  examTips: string[];
  exerciseQuestion: string;
  exerciseStarterCode: string;
  exerciseSolution: string;
}

export const ALL_CBSE_GRADES = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
  'Class 11', 'Class 12'
];

// -------------------------------------------------------------
// OFFICIAL CBSE CLASS 10 & 9 CASE STUDIES (AI CODE 417 & CS FOUNDATIONS)
// -------------------------------------------------------------
export const CLASS_10_CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case_binary_vs_linear',
    title: '1. Binary Search versus Linear Search & Algorithmic Complexity',
    shortTitle: 'Binary vs Linear Search',
    icon: '⚡',
    category: 'Algorithms & Search Logic',
    description: 'Comparative study of sequential scanning versus divide-and-conquer logarithmic search on sorted datasets with step-by-step comparisons.',
    realWorldApplication: 'E-commerce product search, digital library catalog lookups, phone contact lists, and database index searching.',
    comparativeAnalysis: {
      itemA: 'Linear Search (Sequential)',
      itemB: 'Binary Search (Divide & Conquer)',
      prosA: [
        'Works on unsorted and sorted lists alike',
        'Simple to implement with a single loop',
        'Optimal for very small lists (less than 10 items)'
      ],
      prosB: [
        'Extremely fast for large datasets: halves search space each step',
        'Can search 1,000,000 items in just 20 comparisons',
        'Standard algorithmic basis for database search operations'
      ],
      complexityA: 'Time: O(n) linear | Space: O(1)',
      complexityB: 'Time: O(log n) logarithmic | Space: O(1)',
      bestUsedA: 'Unsorted lists, small datasets, streaming inputs',
      bestUsedB: 'Pre-sorted collections, large databases, word lookups'
    },
    interactiveType: 'binary_vs_linear',
    pythonCode: `# Binary Search vs Linear Search Implementation in Python
def linear_search(arr, target):
    comparisons = 0
    for i in range(len(arr)):
        comparisons += 1
        if arr[i] == target:
            return {"index": i, "comparisons": comparisons, "found": True}
    return {"index": -1, "comparisons": comparisons, "found": False}

def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    comparisons = 0
    
    while low <= high:
        comparisons += 1
        mid = (low + high) // 2
        if arr[mid] == target:
            return {"index": mid, "comparisons": comparisons, "found": True}
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
            
    return {"index": -1, "comparisons": comparisons, "found": False}

# Demonstration on Sorted Array of 16 Elements
dataset = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 93, 104, 115, 128, 140]
target = 104

lin_res = linear_search(dataset, target)
bin_res = binary_search(dataset, target)

print(f"Dataset Size: {len(dataset)} items")
print(f"Target Value: {target}")
print(f"-> Linear Search: Found at index {lin_res['index']} in {lin_res['comparisons']} steps")
print(f"-> Binary Search: Found at index {bin_res['index']} in {bin_res['comparisons']} steps (5x faster!)")
`,
    expectedOutput: `Dataset Size: 16 items
Target Value: 104
-> Linear Search: Found at index 12 in 13 steps
-> Binary Search: Found at index 12 in 3 steps (5x faster!)`,
    examTips: [
      'Mandatory Condition: Binary Search REQUIRES the list to be SORTED in ascending or descending order.',
      'Calculation of Mid: In Python use integer division mid = (low + high) // 2 to prevent float indices.',
      'Worst-Case Formula: For n elements, Binary Search takes at most ceil(log2(n + 1)) comparisons.',
      'CBSE Board Question: Write a Python function to search for an item in a sorted list using Binary search (3 Marks).'
    ],
    exerciseQuestion: 'Implement a Python function compare_searches(n, target) that creates a sorted list from 1 to n and calculates the saved steps when using Binary Search over Linear Search.',
    exerciseStarterCode: `def compare_searches(n, target):
    arr = list(range(1, n + 1))
    
    # 1. Calculate Linear Search steps
    linear_steps = 0
    # Your code here...
    
    # 2. Calculate Binary Search steps
    binary_steps = 0
    # Your code here...
    
    return {"linear": linear_steps, "binary": binary_steps, "saved_steps": linear_steps - binary_steps}

print(compare_searches(1000, 782))
`,
    exerciseSolution: `def compare_searches(n, target):
    arr = list(range(1, n + 1))
    
    # Linear Search
    lin_steps = 0
    for val in arr:
        lin_steps += 1
        if val == target:
            break
            
    # Binary Search
    low, high = 0, n - 1
    bin_steps = 0
    while low <= high:
        bin_steps += 1
        mid = (low + high) // 2
        if arr[mid] == target:
            break
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
            
    return {"linear": lin_steps, "binary": bin_steps, "saved_steps": lin_steps - bin_steps}
`
  },
  {
    id: 'case_stacks_and_call_history',
    title: '2. Stacks (LIFO Principle) & Real-World Call Stack / Undo Mechanisms',
    shortTitle: 'Stacks (LIFO Principle)',
    icon: '🥞',
    category: 'Linear Data Structures',
    description: 'Comprehensive study of the Last-In-First-Out (Stack) structure, push, pop, and peek operations, underflow/overflow safety, and real-world browser back-forward and undo loops.',
    realWorldApplication: 'Web browser Back button, Text editor Undo/Redo (Ctrl+Z), Function Call Stack in Python recursion, Parenthesis matching in code syntax parsers.',
    comparativeAnalysis: {
      itemA: 'Stack (LIFO - Last In First Out)',
      itemB: 'Queue (FIFO - First In First Out)',
      prosA: [
        'Instant O(1) top access for reversals and back-tracking',
        'Easy memory management for undo buffers and nested calls',
        'Standard implementation using Python list with append() and pop()'
      ],
      prosB: [
        'Fairness guarantee: first arrival is processed first',
        'Smooth buffer between fast producers and slow consumers',
        'Used in printer queues and customer service lines'
      ],
      complexityA: 'Push: O(1) | Pop: O(1) | Peek: O(1)',
      complexityB: 'Enqueue: O(1) | Dequeue: O(1) | Front: O(1)',
      bestUsedA: 'Recursion, Undo operations, Expression evaluation',
      bestUsedB: 'Print spoolers, Task scheduling, Ticket booking buffers'
    },
    interactiveType: 'stack_call_history',
    pythonCode: `# Stack Implementation in Python (LIFO)
class CBSEStack:
    def __init__(self, max_size=5):
        self.items = []
        self.max_size = max_size
        
    def push(self, item):
        if len(self.items) >= self.max_size:
            print(f"[OVERFLOW] Stack full! Cannot push '{item}'")
            return False
        self.items.append(item)
        print(f"[PUSH] + Added '{item}' on Top. Stack: {self.items}")
        return True
        
    def pop(self):
        if self.is_empty():
            print("[UNDERFLOW] Stack is empty! Cannot pop.")
            return None
        removed = self.items.pop()
        print(f"[POP]  - Removed '{removed}' from Top. Stack: {self.items}")
        return removed
        
    def peek(self):
        return self.items[-1] if not self.is_empty() else None
        
    def is_empty(self):
        return len(self.items) == 0

# Test Browser Navigation Stack
browser = CBSEStack(max_size=4)
browser.push("https://cbseacademic.nic.in")
browser.push("https://infinitystudy.hub")
browser.push("https://ncert.nic.in")
print(f"\nActive Webpage: {browser.peek()}")

# Click Back Button (POP)
browser.pop()
print(f"Webpage after Back Button: {browser.peek()}")
`,
    expectedOutput: `[PUSH] + Added 'https://cbseacademic.nic.in' on Top. Stack: ['https://cbseacademic.nic.in']
[PUSH] + Added 'https://infinitystudy.hub' on Top. Stack: ['https://cbseacademic.nic.in', 'https://infinitystudy.hub']
[PUSH] + Added 'https://ncert.nic.in' on Top. Stack: ['https://cbseacademic.nic.in', 'https://infinitystudy.hub', 'https://ncert.nic.in']

Active Webpage: https://ncert.nic.in
[POP]  - Removed 'https://ncert.nic.in' from Top. Stack: ['https://cbseacademic.nic.in', 'https://infinitystudy.hub']
Webpage after Back Button: https://infinitystudy.hub`,
    examTips: [
      'CBSE CS Question: Write PUSH(Arr, element) and POP(Arr) functions in Python (Mandatory 3 Marks in CBSE CS).',
      'Underflow Check: Always test if len(Stack) == 0 or if not Stack: before popping to avoid IndexError.',
      'Overflow Check: In fixed-capacity lists, verify len(Stack) == MAX_CAPACITY before pushing.'
    ],
    exerciseQuestion: 'Write a Python function is_balanced_parentheses(expr) that uses a Stack to check if round brackets () in an expression are properly matched.',
    exerciseStarterCode: `def is_balanced_parentheses(expr):
    stack = []
    
    # Iterate through characters and push for '(', pop for ')'
    # Your code here...
    
    return len(stack) == 0

print(is_balanced_parentheses("(a + (b * c))")) # Expected: True
print(is_balanced_parentheses("(a + b))"))       # Expected: False
`,
    exerciseSolution: `def is_balanced_parentheses(expr):
    stack = []
    for char in expr:
        if char == '(':
            stack.append(char)
        elif char == ')':
            if not stack:
                return False
            stack.pop()
    return len(stack) == 0
`
  },
  {
    id: 'case_sorting_algorithms',
    title: '3. Sorting Algorithms (Bubble Sort & Selection Sort Step-by-Step Trace)',
    shortTitle: 'Sorting Algorithms & Trace',
    icon: '📊',
    category: 'Algorithms & Complexity',
    description: 'Visual comparison of comparison-based sorting techniques. Explores Bubble Sort passes and Selection Sort minimum-element extraction with exact step-by-step traces.',
    realWorldApplication: 'Sorting student exam marks, ranking leaderboard scores, sorting product prices in online shopping, organizing contact directories.',
    comparativeAnalysis: {
      itemA: 'Bubble Sort (Adjacent Swaps)',
      itemB: 'Selection Sort (Min Element Selection)',
      prosA: [
        'Easy to understand and implement',
        'Can terminate early with a swapped flag if array is already sorted',
        'Stable sorting algorithm'
      ],
      prosB: [
        'Makes at most n - 1 swaps (minimal memory write operations)',
        'Performs consistently regardless of initial order',
        'Simple selection mechanism'
      ],
      complexityA: 'Time: O(n²) worst / O(n) best | Space: O(1)',
      complexityB: 'Time: O(n²) all cases | Space: O(1)',
      bestUsedA: 'Educational demonstrations, nearly sorted small lists',
      bestUsedB: 'Small lists where memory write operations are expensive'
    },
    interactiveType: 'sorting_algorithms',
    pythonCode: `# Bubble Sort with Optimization Flag in Python
def bubble_sort(arr):
    a = arr.copy()
    n = len(a)
    total_comparisons = 0
    total_swaps = 0
    
    print(f"Initial Array: {a}")
    for i in range(n):
        swapped = False
        print(f"--- PASS {i+1} ---")
        for j in range(0, n - i - 1):
            total_comparisons += 1
            if a[j] > a[j + 1]:
                # Swap elements
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
                total_swaps += 1
                print(f"  Swap: {a}")
        if not swapped:
            print("  Array already sorted! Early exit.")
            break
            
    return {"sorted": a, "comparisons": total_comparisons, "swaps": total_swaps}

raw_scores = [64, 34, 25, 12, 22, 11, 90]
result = bubble_sort(raw_scores)
print(f"\nFinal Sorted List: {result['sorted']}")
`,
    expectedOutput: `Initial Array: [64, 34, 25, 12, 22, 11, 90]
--- PASS 1 ---
  Swap: [34, 64, 25, 12, 22, 11, 90]
  Swap: [34, 25, 64, 12, 22, 11, 90]
  Swap: [34, 25, 12, 64, 22, 11, 90]
  Swap: [34, 25, 12, 22, 64, 11, 90]
  Swap: [34, 25, 12, 22, 11, 64, 90]
...
Final Sorted List: [11, 12, 22, 25, 34, 64, 90]`,
    examTips: [
      'Pass Rule: After Pass k of Bubble Sort, the k largest elements are guaranteed to be in their final sorted positions at the end.',
      'Optimization: A boolean swapped = False flag reduces best-case time to O(n) for already sorted inputs.',
      'CBSE Tracing: Show step-by-step array state after Pass 1 and Pass 2 for a given list (2 Marks).'
    ],
    exerciseQuestion: 'Implement Selection Sort in Python and return both the sorted array and the total number of minimum-swap operations.',
    exerciseStarterCode: `def selection_sort(arr):
    a = arr.copy()
    n = len(a)
    swaps = 0
    
    # For each index i, find min element in a[i...n-1] and swap with a[i]
    # Your code here...
    
    return {"sorted": a, "swaps": swaps}

print(selection_sort([29, 10, 14, 37, 13]))
`,
    exerciseSolution: `def selection_sort(arr):
    a = arr.copy()
    n = len(a)
    swaps = 0
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            if a[j] < a[min_idx]:
                min_idx = j
        if min_idx != i:
            a[i], a[min_idx] = a[min_idx], a[i]
            swaps += 1
    return {"sorted": a, "swaps": swaps}
`
  },
  {
    id: 'case_ai_project_cycle',
    title: '4. CBSE AI Project Cycle & 4Ws Problem Scoping Canvas',
    shortTitle: 'AI Project Cycle (4Ws Canvas)',
    icon: '🎯',
    category: 'CBSE AI Code 417 Curriculum',
    description: 'Official CBSE AI Code 417 framework covering the 5 stages: Problem Scoping (4Ws Canvas), Data Acquisition, Data Exploration, Modeling, and Evaluation metrics.',
    realWorldApplication: 'Developing an automated smart farming disease detector, school attendance facial recognizer, or student learning assistant.',
    comparativeAnalysis: {
      itemA: 'Rule-Based AI Model',
      itemB: 'Learning-Based AI Model',
      prosA: [
        '100% deterministic and explainable logic',
        'Requires no training data, built using IF-ELSE rules',
        'Easy to debug for standard school grading or calculators'
      ],
      prosB: [
        'Learns complex patterns automatically from data',
        'Adapts to new unseen inputs and noisy data',
        'Powers Computer Vision, Speech, and NLP models'
      ],
      complexityA: 'Development: Manual rule authoring | Flexibility: Fixed',
      complexityB: 'Development: Data driven | Flexibility: High adaptability',
      bestUsedA: 'Simple calculators, tax rules, explicit grammar checkers',
      bestUsedB: 'Face recognition, speech-to-text, medical image diagnosis'
    },
    interactiveType: 'ai_project_cycle',
    pythonCode: `# CBSE AI Code 417: Problem Scoping & 4Ws Canvas Generator
class AIProjectScope:
    def __init__(self, who, what, where, why):
        self.who = who      # Stakeholders facing the problem
        self.what = what    # The specific issue or bottleneck
        self.where = where  # Context, environment, or location
        self.why = why      # Value of the AI solution
        
    def generate_canvas(self):
        return {
            "Who Canvas": f"Stakeholders: {self.who}",
            "What Canvas": f"Problem Nature: {self.what}",
            "Where Canvas": f"Context: {self.where}",
            "Why Canvas": f"AI Value: {self.why}",
            "Problem Statement": (
                f"Our project addresses {self.who} who face {self.what} "
                f"in {self.where}. An AI-based solution is beneficial because {self.why}."
            )
        }

project = AIProjectScope(
    who="CBSE Class 10 Students preparing for board exams",
    what="lack of personalized step-by-step doubt resolution at home",
    where="home self-study environments without teacher presence",
    why="it provides instant 24/7 Socratic explanations without giving away answers directly"
)

result = project.generate_canvas()
print("CBSE AI Project Scoping 4Ws Canvas Report:")
for k, v in result.items():
    print(f"\n[{k}]\n  {v}")
`,
    expectedOutput: `CBSE AI Project Scoping 4Ws Canvas Report:

[Who Canvas]
  Stakeholders: CBSE Class 10 Students preparing for board exams

[What Canvas]
  Problem Nature: lack of personalized step-by-step doubt resolution at home

[Where Canvas]
  Context: home self-study environments without teacher presence

[Why Canvas]
  AI Value: it provides instant 24/7 Socratic explanations without giving away answers directly

[Problem Statement]
  Our project addresses CBSE Class 10 Students preparing for board exams who face lack of personalized step-by-step doubt resolution at home in home self-study environments without teacher presence. An AI-based solution is beneficial because it provides instant 24/7 Socratic explanations without giving away answers directly.`,
    examTips: [
      'The 4Ws of Problem Scoping: Who (Stakeholders), What (Problem), Where (Context), Why (Solution Value).',
      'The 5 Stages of AI Project Cycle: 1. Problem Scoping, 2. Data Acquisition, 3. Data Exploration, 4. Modelling, 5. Evaluation.',
      'CBSE AI Code 417 Exam Tip: Differentiate between Rule-based and Learning-based models with examples (2 Marks).'
    ],
    exerciseQuestion: 'Write a Python function calculate_ai_dataset_split(total_samples, train_ratio=0.8) that computes the training and testing sample counts for an AI model.',
    exerciseStarterCode: `def calculate_ai_dataset_split(total_samples, train_ratio=0.8):
    # Calculate train_count and test_count
    # Your code here...
    return {"train": 0, "test": 0}

print(calculate_ai_dataset_split(1000, 0.8)) # Expected: {'train': 800, 'test': 200}
`,
    exerciseSolution: `def calculate_ai_dataset_split(total_samples, train_ratio=0.8):
    train_count = int(total_samples * train_ratio)
    test_count = total_samples - train_count
    return {"train": train_count, "test": test_count}
`
  },
  {
    id: 'case_nlp_cv_pipeline',
    title: '5. Computer Vision, NLP Text Normalization & Confusion Matrix Evaluation',
    shortTitle: 'NLP, CV & Model Evaluation',
    icon: '👁️',
    category: 'CBSE AI Code 417 Curriculum',
    description: 'Natural Language Processing (Tokenization, Stopwords, Bag of Words), Computer Vision pixel grids, and Model Evaluation (Precision, Recall, F1 Score, Confusion Matrix).',
    realWorldApplication: 'Spam email filtering, sentiment analysis of student feedback, facial recognition attendance systems, autonomous obstacle detection.',
    comparativeAnalysis: {
      itemA: 'Precision (Quality of Positive Predictions)',
      itemB: 'Recall (Completeness of Positive Predictions)',
      prosA: [
        'Formula: Precision = True Positive / (True Positive + False Positive)',
        'Crucial when False Positives are costly (e.g. marking legitimate mail as Spam)',
        'Measures exactness of model predictions'
      ],
      prosB: [
        'Formula: Recall = True Positive / (True Positive + False Negative)',
        'Crucial when False Negatives are dangerous (e.g. missing a fire alarm or disease)',
        'Measures completeness of model predictions'
      ],
      complexityA: 'Formula: TP / (TP + FP)',
      complexityB: 'Formula: TP / (TP + FN)',
      bestUsedA: 'Spam filters, search result rankings, e-commerce recommendations',
      bestUsedB: 'Medical disease diagnosis, fire alarms, fraud detection'
    },
    interactiveType: 'nlp_cv_pipeline',
    pythonCode: `# CBSE AI Code 417: NLP Text Normalization Pipeline & Evaluation Metrics
def nlp_text_normalization(text):
    # 1. Lowercasing
    clean_text = text.lower()
    
    # 2. Tokenization
    for p in [".", ",", "!", "?", ":", ";"]:
        clean_text = clean_text.replace(p, "")
    tokens = clean_text.split()
    
    # 3. Stopwords Removal
    stopwords = {"is", "a", "an", "the", "in", "on", "and", "of", "to", "for", "it", "this", "our"}
    filtered_words = [w for w in tokens if w not in stopwords]
    
    # 4. Bag of Words Counter
    bow = {}
    for w in filtered_words:
        bow[w] = bow.get(w, 0) + 1
        
    return {"tokens": tokens, "filtered_words": filtered_words, "bow": bow}

def evaluate_confusion_matrix(tp, tn, fp, fn):
    accuracy = (tp + tn) / (tp + tn + fp + fn)
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0
    f1_score = (2 * precision * recall) / (precision + recall) if (precision + recall) > 0 else 0
    
    return {
        "Accuracy": f"{round(accuracy * 100, 2)}%",
        "Precision": f"{round(precision * 100, 2)}%",
        "Recall": f"{round(recall * 100, 2)}%",
        "F1 Score": round(f1_score, 4)
    }

# Test NLP Pipeline
sample_text = "Artificial Intelligence is transforming our school and our learning!"
nlp_res = nlp_text_normalization(sample_text)
print("=== NLP NORMALIZATION ===")
print(f"Filtered Tokens: {nlp_res['filtered_words']}")
print(f"Bag of Words: {nlp_res['bow']}")

# Test Confusion Matrix Evaluation (TP=85, TN=90, FP=10, FN=15)
print("\n=== MODEL EVALUATION METRICS ===")
metrics = evaluate_confusion_matrix(85, 90, 10, 15)
for k, v in metrics.items():
    print(f"  • {k}: {v}")
`,
    expectedOutput: `=== NLP NORMALIZATION ===
Filtered Tokens: ['artificial', 'intelligence', 'transforming', 'school', 'learning']
Bag of Words: {'artificial': 1, 'intelligence': 1, 'transforming': 1, 'school': 1, 'learning': 1}

=== MODEL EVALUATION METRICS ===
  • Accuracy: 87.5%
  • Precision: 89.47%
  • Recall: 85.0%
  • F1 Score: 0.8718`,
    examTips: [
      'NLP Text Normalization Steps: 1. Sentence Segmentation, 2. Tokenization, 3. Removing Stopwords, 4. Stemming / Lemmatization.',
      'Precision Formula: Precision = TP / (TP + FP).',
      'Recall Formula: Recall = TP / (TP + FN).',
      'F1 Score Formula: F1 = 2 * (Precision * Recall) / (Precision + Recall).'
    ],
    exerciseQuestion: 'Write a Python function compute_precision_recall(tp, fp, fn) that returns the precision and recall percentages rounded to 2 decimal places.',
    exerciseStarterCode: `def compute_precision_recall(tp, fp, fn):
    # Your code here
    return {"precision": 0.0, "recall": 0.0}

print(compute_precision_recall(80, 20, 10)) # Expected: {'precision': 80.0, 'recall': 88.89}
`,
    exerciseSolution: `def compute_precision_recall(tp, fp, fn):
    prec = (tp / (tp + fp)) * 100 if (tp + fp) > 0 else 0
    rec = (tp / (tp + fn)) * 100 if (tp + fn) > 0 else 0
    return {"precision": round(prec, 2), "recall": round(rec, 2)}
`
  }
];

// -------------------------------------------------------------
// CORE CURRICULUM TOPICS BY CLASS (CLASSES 6 TO 12)
// -------------------------------------------------------------
export const CBSE_CT_TOPICS: CtTopic[] = [
  // ================= CLASS 6 =================
  {
    id: 'c6_flowcharts_ipo',
    title: 'Flowcharts, IPO Model & Decomposition Basics',
    category: 'algorithms',
    categoryLabel: 'Flowcharts & Logic',
    grade: 'Class 6',
    cbseCode: 'CBSE IT / CT Foundations',
    summary: 'The Input-Process-Output (IPO) model, standard flowchart symbols, and decomposing everyday problems into sequential instructions.',
    keyConcepts: ['Input-Process-Output (IPO) Model', 'Flowchart Symbols (Terminal, Process, Decision, IO)', 'Decomposition of Daily Tasks', 'Sequential Logic'],
    explanationMarkdown: `
**FLOWCHARTS & THE IPO MODEL (CLASS 6)**

Every computer program and problem-solving algorithm follows the **IPO Model**:
1. **Input:** The data or values provided by the user (e.g., two numbers).
2. **Process:** The calculations or logical decisions performed (e.g., adding the numbers).
3. **Output:** The final result displayed to the user (e.g., the sum).

**STANDARD FLOWCHART SYMBOLS:**
- **Oval (Terminal):** Represents START or STOP.
- **Parallelogram:** Represents INPUT (e.g., Read A, B) or OUTPUT (e.g., Display Sum).
- **Rectangle:** Represents a PROCESS or calculation (e.g., Sum = A + B).
- **Diamond:** Represents a DECISION or condition with True/False branches.
`,
    pythonCodeSnippet: `# Class 6: Input-Process-Output (IPO) Calculator
def ipo_calculator(num1, num2, operation):
    # INPUT
    a = float(num1)
    b = float(num2)
    
    # PROCESS
    if operation == "add":
        result = a + b
    elif operation == "subtract":
        result = a - b
    elif operation == "multiply":
        result = a * b
    else:
        result = "Unknown operation"
        
    # OUTPUT
    return f"Input: ({a}, {b}) | Operation: {operation} -> Result: {result}"

print(ipo_calculator(15, 25, "add"))
print(ipo_calculator(50, 18, "subtract"))
`,
    defaultOutput: `Input: (15.0, 25.0) | Operation: add -> Result: 40.0
Input: (50.0, 18.0) | Operation: subtract -> Result: 32.0`,
    exercise: {
      question: 'Write a Python function calculate_rectangle_area(length, width) that follows the IPO model and returns the area.',
      hint: 'Multiply length by width and return the result.',
      starterCode: `def calculate_rectangle_area(length, width):
    # Your code here
    return 0

print(calculate_rectangle_area(10, 5)) # Expected: 50
`,
      solutionCode: `def calculate_rectangle_area(length, width):
    return length * width
`,
      testCases: [
        { input: '10, 5', expected: '50', description: '10 * 5 = 50' },
        { input: '7, 4', expected: '28', description: '7 * 4 = 28' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c6_1',
        question: 'Which flowchart symbol is used to represent a decision condition with True or False branches?',
        options: ['Rectangle', 'Diamond', 'Parallelogram', 'Oval'],
        correctIndex: 1,
        explanation: 'A diamond represents a decision step where the flowchart branches based on a condition (Yes/No).',
        cbseTag: 'Class 6 Flowcharts'
      },
      {
        id: 'q_c6_2',
        question: 'What does IPO stand for in computer science?',
        options: ['Internet Protocol Operation', 'Input Process Output', 'Internal Program Optimization', 'Instruction Processing Order'],
        correctIndex: 1,
        explanation: 'IPO stands for Input-Process-Output, the fundamental model for computing systems.',
        cbseTag: 'Class 6 CT Foundations'
      }
    ]
  },

  // ================= CLASS 7 =================
  {
    id: 'c7_conditionals_loops',
    title: 'Decision Logic, Loops & Pattern Recognition',
    category: 'algorithms',
    categoryLabel: 'Conditionals & Loops',
    grade: 'Class 7',
    cbseCode: 'CBSE IT / CT Foundations',
    summary: 'Branching logic (IF-ELSE), repeating statements (Loops), and recognizing patterns in mathematical sequences.',
    keyConcepts: ['IF-ELSE Decision Trees', 'FOR Loops & Repetition', 'WHILE Loop Conditions', 'Arithmetic Pattern Recognition'],
    explanationMarkdown: `
**CONDITIONALS & LOOPS (CLASS 7)**

Computational Thinking allows us to automate repetitive tasks and make smart decisions.

**1. DECISION LOGIC (IF-ELSE):**
Allows the computer to take different actions based on conditions (e.g., if marks >= 40: Pass, else: Needs Practice).

**2. LOOPS (REPETITION):**
- **Count-controlled loops (FOR):** Repeats a set number of times (e.g., for i in range(1, 11)).
- **Condition-controlled loops (WHILE):** Repeats until a specific condition becomes False.

**3. PATTERN RECOGNITION:**
Identifying the common rule in a sequence (e.g., 2, 4, 6, 8... Rule: Add 2).
`,
    pythonCodeSnippet: `# Class 7: Pattern Generator & Number Classifier
def classify_numbers_and_patterns(start, end):
    evens = []
    odds = []
    
    for num in range(start, end + 1):
        if num % 2 == 0:
            evens.append(num)
        else:
            odds.append(num)
            
    return {
        "Range": f"{start} to {end}",
        "Even Numbers (Step +2)": evens,
        "Odd Numbers (Step +2)": odds,
        "Total Evens": len(evens),
        "Total Odds": len(odds)
    }

report = classify_numbers_and_patterns(1, 10)
for k, v in report.items():
    print(f"{k}: {v}")
`,
    defaultOutput: `Range: 1 to 10
Even Numbers (Step +2): [2, 4, 6, 8, 10]
Odd Numbers (Step +2): [1, 3, 5, 7, 9]
Total Evens: 5
Total Odds: 5`,
    exercise: {
      question: 'Write a Python function count_multiples_of_five(limit) that counts how many multiples of 5 exist from 1 up to limit.',
      hint: 'Use a loop and check if num % 5 == 0.',
      starterCode: `def count_multiples_of_five(limit):
    count = 0
    # Your code here
    return count

print(count_multiples_of_five(25)) # Expected: 5 (5, 10, 15, 20, 25)
`,
      solutionCode: `def count_multiples_of_five(limit):
    return limit // 5
`,
      testCases: [
        { input: '25', expected: '5', description: '5 multiples: 5, 10, 15, 20, 25' },
        { input: '12', expected: '2', description: '2 multiples: 5, 10' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c7_1',
        question: 'In Python, what is the output of range(1, 5)?',
        options: ['[1, 2, 3, 4, 5]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]', '[2, 3, 4, 5]'],
        correctIndex: 1,
        explanation: 'range(start, stop) generates numbers starting from start up to stop - 1. So range(1, 5) generates 1, 2, 3, 4.',
        cbseTag: 'Class 7 Python Loops'
      }
    ]
  },

  // ================= CLASS 8 =================
  {
    id: 'c8_python_basics',
    title: 'Python Fundamentals & Function Decomposition',
    category: 'python_oop',
    categoryLabel: 'Python Programming',
    grade: 'Class 8',
    cbseCode: 'CBSE CS Code 165',
    summary: 'Variables, dynamic data types, conditional branching, modular functions, and decomposing problems into reusable building blocks.',
    keyConcepts: ['Variables & Data Types', 'Conditionals (if/elif/else)', 'Loops (for/while)', 'Function Decomposition (def)', 'Lists and Indexing'],
    explanationMarkdown: `
**PYTHON PROGRAMMING & FUNCTION DECOMPOSITION (CLASS 8)**

Computational thinking begins by converting problem statements into modular Python code.

**1. MODULAR DECOMPOSITION (FUNCTIONS):**
- Breaking a large problem into smaller reusable functions using \`def function_name():\`.
- Functions accept parameters (inputs) and return results.

**2. LIST DATA STRUCTURE:**
- Ordered, mutable sequence enclosed in square brackets: \`scores = [88, 92, 75]\`.
- Access items using 0-based indexing: \`scores[0]\`.
`,
    pythonCodeSnippet: `# Class 8: Student Performance Analyzer
def calculate_grade(average):
    if average >= 90:
        return "A+ (Outstanding)"
    elif average >= 75:
        return "A (Distinction)"
    elif average >= 60:
        return "B (First Class)"
    else:
        return "C (Needs Practice)"

def analyze_student_marks(marks_list):
    total = sum(marks_list)
    average = total / len(marks_list)
    grade = calculate_grade(average)
    
    return {
        "Total Marks": total,
        "Average": round(average, 2),
        "Final Grade": grade
    }

scores = [88, 92, 79, 95, 84]
result = analyze_student_marks(scores)
for k, v in result.items():
    print(f"  • {k}: {v}")
`,
    defaultOutput: `  • Total Marks: 438
  • Average: 87.6
  • Final Grade: A (Distinction)`,
    exercise: {
      question: 'Write a function sum_of_evens(numbers) that takes a list of integers and returns the sum of only the even numbers.',
      hint: 'Use a loop with if num % 2 == 0: to check for even numbers.',
      starterCode: `def sum_of_evens(numbers):
    total = 0
    # Your code here
    return total

print(sum_of_evens([1, 2, 3, 4, 5, 6, 7, 8])) # Expected: 20
`,
      solutionCode: `def sum_of_evens(numbers):
    return sum(n for n in numbers if n % 2 == 0)
`,
      testCases: [
        { input: '[1, 2, 3, 4, 5, 6]', expected: '12', description: '2 + 4 + 6 = 12' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c8_1',
        question: 'In Python, what is the output of 17 // 3?',
        options: ['5.66', '5', '2', '6'],
        correctIndex: 1,
        explanation: '// is the floor division operator in Python. 17 // 3 results in 5.',
        cbseTag: 'Class 8 Python Operators'
      }
    ]
  },
  {
    id: 'c8_ai_ethics',
    title: 'AI Project Cycle & Ethics in Artificial Intelligence',
    category: 'machine_learning',
    categoryLabel: 'Machine Learning & AI',
    grade: 'Class 8',
    cbseCode: 'CBSE AI Code 417',
    summary: 'The 5 stages of the AI Project Cycle, 4Ws Problem Scoping canvas, data privacy, algorithmic bias, and ethical AI principles.',
    keyConcepts: ['5 Stages of AI Project Cycle', 'Problem Scoping 4Ws Canvas', 'Data Acquisition & Cleansing', 'Algorithmic Bias', 'AI Ethics & Privacy'],
    explanationMarkdown: `
**AI PROJECT CYCLE & ETHICS (CLASS 8 AI CODE 417)**

CBSE introduces Artificial Intelligence through a systematic 5-stage pipeline:

**THE 5 STAGES OF AI PROJECT CYCLE:**
1. **Problem Scoping:** Identify the problem using the **4Ws Canvas** (Who, What, Where, Why).
2. **Data Acquisition:** Collect structured training data from authentic sources.
3. **Data Exploration:** Clean and visualize data patterns.
4. **Modelling:** Build rule-based or learning-based AI models.
5. **Evaluation:** Measure model performance on unseen test data.

**AI ETHICS & BIAS:**
- AI models inherit the biases present in training data.
- Ethical AI must be fair, transparent, privacy-preserving, and inclusive.
`,
    pythonCodeSnippet: `# Class 8 AI: 4Ws Problem Scoping Canvas Validator
class ProblemScopingCanvas:
    def __init__(self, who, what, where, why):
        self.who = who      # Stakeholders
        self.what = what    # Nature of problem
        self.where = where  # Context & Location
        self.why = why      # Benefit of AI solution
        
    def generate_problem_statement(self):
        return (
            f"Our project addresses the needs of {self.who} who face challenges with {self.what} "
            f"in the context of {self.where}. An AI-based solution is valuable because {self.why}."
        )

canvas = ProblemScopingCanvas(
    who="Secondary school students and teachers",
    what="manual grading of handwritten mathematics assignments",
    where="rural Indian classrooms with limited teacher availability",
    why="it provides instant step-by-step feedback to every student 24/7"
)

print(canvas.generate_problem_statement())
`,
    defaultOutput: `Our project addresses the needs of Secondary school students and teachers who face challenges with manual grading of handwritten mathematics assignments in the context of rural Indian classrooms with limited teacher availability. An AI-based solution is valuable because it provides instant step-by-step feedback to every student 24/7.`,
    exercise: {
      question: 'Write a Python function check_ai_bias(labels) that returns "Biased" if the majority class represents more than 80% of data, else "Balanced".',
      hint: 'Count the frequency of each label and divide by total length.',
      starterCode: `def check_ai_bias(labels):
    # Your code here
    return "Balanced"

print(check_ai_bias(["cat", "cat", "cat", "cat", "dog"])) # Expected: "Biased"
`,
      solutionCode: `def check_ai_bias(labels):
    if not labels: return "Balanced"
    from collections import Counter
    counts = Counter(labels)
    max_prop = max(counts.values()) / len(labels)
    return "Biased" if max_prop > 0.8 else "Balanced"
`,
      testCases: [
        { input: '["cat", "cat", "cat", "cat", "dog"]', expected: '"Biased"', description: '80% cat proportion' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c8_ai_1',
        question: 'What are the 4 components of the Problem Scoping Canvas in CBSE AI Code 417?',
        options: ['Who, What, Where, Why', 'When, Where, Which, Why', 'Who, Whom, Whose, Which', 'Input, Process, Output, Storage'],
        correctIndex: 0,
        explanation: 'The 4Ws canvas consists of Who (stakeholders), What (problem), Where (context/location), and Why (value).',
        cbseTag: 'CBSE AI Code 417'
      }
    ]
  },

  // ================= CLASS 9 =================
  {
    id: 'c9_algorithms_linear_search',
    title: 'Algorithm Design, Flowcharts & Linear Search',
    category: 'algorithms',
    categoryLabel: 'Algorithms & Search Logic',
    grade: 'Class 9',
    cbseCode: 'CBSE IT Code 402 / CS Foundation',
    summary: 'Constructing algorithms, flowchart trace tables, sequential search mechanics, and best/worst-case time complexity.',
    keyConcepts: ['Flowchart Trace Tables', 'Linear Search Mechanics', 'Best Case O(1) vs Worst Case O(n)', 'Trace Log Verification'],
    explanationMarkdown: `
**ALGORITHMS & LINEAR SEARCH (CLASS 9)**

An algorithm is a finite, unambiguous, step-by-step procedure to solve a problem.

**LINEAR SEARCH ALGORITHM:**
1. Start from the first index (index 0).
2. Compare the current item with the target value.
3. If matched, return the index.
4. If end of array is reached without matching, return -1.

**COMPLEXITY:**
- **Best Case:** O(1) when the target is at index 0.
- **Worst Case:** O(n) when the target is at the end or not present.
`,
    pythonCodeSnippet: `# Class 9: Linear Search with Trace Table Log
def linear_search_with_trace(arr, target):
    print(f"Searching for target: {target} in array: {arr}\n")
    print(f"{'Step':<6} | {'Index':<6} | {'Current Value':<14} | {'Match?':<8}")
    print("-" * 42)
    
    for i, val in enumerate(arr):
        is_match = (val == target)
        print(f"{i+1:<6} | {i:<6} | {val:<14} | {str(is_match):<8}")
        if is_match:
            print(f"\nSUCCESS: Found {target} at index {i} in {i+1} comparisons.")
            return i
            
    print(f"\nFAILURE: {target} is not in the array.")
    return -1

grades = [45, 78, 92, 63, 85, 99]
linear_search_with_trace(grades, 85)
`,
    defaultOutput: `Searching for target: 85 in array: [45, 78, 92, 63, 85, 99]

Step   | Index  | Current Value  | Match?  
------------------------------------------
1      | 0      | 45             | False   
2      | 1      | 78             | False   
3      | 2      | 92             | False   
4      | 3      | 63             | False   
5      | 4      | 85             | True    

SUCCESS: Found 85 at index 4 in 5 comparisons.`,
    exercise: {
      question: 'Write a Python function find_max_and_min(numbers) that finds the maximum and minimum elements in a list in a single pass.',
      hint: 'Initialize max_val and min_val to numbers[0], then iterate through the list.',
      starterCode: `def find_max_and_min(numbers):
    if not numbers: return None
    # Your code here
    return {"max": None, "min": None}

print(find_max_and_min([34, 12, 89, 5, 67])) # Expected: {'max': 89, 'min': 5}
`,
      solutionCode: `def find_max_and_min(numbers):
    if not numbers: return None
    max_val = min_val = numbers[0]
    for n in numbers[1:]:
        if n > max_val: max_val = n
        if n < min_val: min_val = n
    return {"max": max_val, "min": min_val}
`,
      testCases: [
        { input: '[34, 12, 89, 5, 67]', expected: '{"max": 89, "min": 5}', description: 'Min 5, Max 89' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c9_1',
        question: 'What is the best-case time complexity of Linear Search when the target is at index 0?',
        options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'],
        correctIndex: 1,
        explanation: 'If the target is at the very first element, Linear Search takes only 1 comparison, which is O(1) constant time.',
        cbseTag: 'Class 9 Time Complexity'
      }
    ]
  },

  // ================= CLASS 10 =================
  {
    id: 'c10_binary_search_sorting',
    title: 'Binary Search, Bubble Sort & Selection Sort',
    category: 'algorithms',
    categoryLabel: 'Algorithms & Search Logic',
    grade: 'Class 10',
    cbseCode: 'CBSE AI Code 417 / CS Foundation',
    summary: 'Divide-and-conquer Binary Search, step-by-step Bubble Sort and Selection Sort algorithms, pass tracing, and complexity analysis.',
    keyConcepts: ['Binary Search Divide-and-Conquer', 'O(log n) Logarithmic Time', 'Bubble Sort Pass Tracing', 'Selection Sort Min-Swaps'],
    explanationMarkdown: `
**BINARY SEARCH & SORTING (CLASS 10)**

**1. BINARY SEARCH (DIVIDE & CONQUER):**
- Operates strictly on pre-sorted lists.
- Cuts the remaining search range in half each step: mid = (low + high) // 2.
- Takes at most ceil(log2(n + 1)) comparisons (e.g. 10 comparisons for 1000 items).

**2. BUBBLE SORT:**
- Compares adjacent pairs and swaps them if out of order.
- After Pass k, the k largest elements are in their final positions.
`,
    pythonCodeSnippet: `# Class 10: Binary Search Demonstration
def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    steps = 0
    
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        print(f"Step {steps}: low={low}, high={high}, mid={mid} (value={arr[mid]})")
        
        if arr[mid] == target:
            return {"index": mid, "steps": steps, "found": True}
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
            
    return {"index": -1, "steps": steps, "found": False}

numbers = [10, 25, 38, 44, 56, 72, 89, 94, 105, 120]
res = binary_search(numbers, 89)
print(f"\nResult: Found at index {res['index']} in {res['steps']} comparisons.")
`,
    defaultOutput: `Step 1: low=0, high=9, mid=4 (value=56)
Step 2: low=5, high=9, mid=7 (value=94)
Step 3: low=5, high=6, mid=5 (value=72)
Step 4: low=6, high=6, mid=6 (value=89)

Result: Found at index 6 in 4 comparisons.`,
    exercise: {
      question: 'Write a Python function count_binary_search_steps(arr, target) that returns the exact number of comparisons needed to find target.',
      hint: 'Maintain a step counter inside the while low <= high: loop.',
      starterCode: `def count_binary_search_steps(arr, target):
    low, high = 0, len(arr) - 1
    steps = 0
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        if arr[mid] == target:
            return steps
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return steps

print(count_binary_search_steps([1, 3, 5, 7, 9, 11, 13, 15], 11)) # Expected: 3
`,
      solutionCode: `def count_binary_search_steps(arr, target):
    low, high = 0, len(arr) - 1
    steps = 0
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        if arr[mid] == target:
            return steps
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return steps
`,
      testCases: [
        { input: '[1, 3, 5, 7, 9, 11, 13, 15], 11', expected: '3', description: 'Found in 3 steps' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c10_1',
        question: 'What is the worst-case number of comparisons for Binary Search on a sorted list of 1024 elements?',
        options: ['1024', '512', '10 or 11', '100'],
        correctIndex: 2,
        explanation: 'log2(1024) = 10 comparisons. In the worst case, at most 11 comparisons are required.',
        cbseTag: 'Class 10 Search Algorithms'
      }
    ]
  },
  {
    id: 'c10_machine_learning_nlp_cv',
    title: 'Computer Vision, NLP & Model Evaluation (Confusion Matrix)',
    category: 'machine_learning',
    categoryLabel: 'Machine Learning & AI',
    grade: 'Class 10',
    cbseCode: 'CBSE AI Code 417',
    summary: 'Computer Vision pixel grids, Natural Language Processing tokenization and stopwords removal, and model evaluation metrics (Accuracy, Precision, Recall, F1 Score).',
    keyConcepts: ['Computer Vision (CV) & RGB Pixel Arrays', 'NLP Tokenization, Stopwords & Bag of Words', 'Rule-Based vs Learning Models', 'Evaluation: Precision, Recall, F1 Score'],
    explanationMarkdown: `
**AI DOMAINS & MODEL EVALUATION (CLASS 10 AI CODE 417)**

CBSE Class 10 AI covers the three primary domains of Artificial Intelligence:
1. **Data Science:** Statistical analysis, pattern mining in tabular numbers.
2. **Computer Vision (CV):** Processing visual inputs as matrices of pixel values (0 to 255 RGB channels).
3. **Natural Language Processing (NLP):** Processing human languages using text normalization (Tokenization, Lowercasing, Stopword removal, Stemming, and Bag of Words).

**MODEL EVALUATION & CONFUSION MATRIX:**
- **True Positive (TP):** Reality is YES, Prediction is YES.
- **True Negative (TN):** Reality is NO, Prediction is NO.
- **Precision:** Precision = TP / (TP + FP) (Accuracy of positive predictions).
- **Recall:** Recall = TP / (TP + FN) (Ability to capture all actual positive cases).
`,
    pythonCodeSnippet: `# Class 10: NLP Text Normalization Pipeline Simulator
def nlp_pipeline(text):
    # 1. Lowercasing
    clean_text = text.lower()
    
    # 2. Tokenization
    tokens = clean_text.replace('.', '').replace(',', '').replace('!', '').split()
    
    # 3. Stopwords Removal
    stopwords = {"is", "a", "an", "the", "in", "on", "and", "of", "to", "for", "it", "this"}
    filtered_tokens = [w for w in tokens if w not in stopwords]
    
    # 4. Bag of Words Frequency Counter
    bow = {}
    for word in filtered_tokens:
        bow[word] = bow.get(word, 0) + 1
        
    return {
        "Original Text": text,
        "Clean Tokens": filtered_tokens,
        "Bag of Words": bow
    }

res = nlp_pipeline("Artificial Intelligence is transforming our school and our learning!")
print(f"Tokens after Stopword Removal: {res['Clean Tokens']}")
print(f"Bag of Words: {res['Bag of Words']}")
`,
    defaultOutput: `Tokens after Stopword Removal: ['artificial', 'intelligence', 'transforming', 'our', 'school', 'our', 'learning']
Bag of Words: {'artificial': 1, 'intelligence': 1, 'transforming': 1, 'our': 2, 'school': 1, 'learning': 1}`,
    exercise: {
      question: 'Write a Python function calculate_precision(tp, fp) that computes the precision percentage rounded to 2 decimal places.',
      hint: 'Formula: (tp / (tp + fp)) * 100.',
      starterCode: `def calculate_precision(tp, fp):
    # Your code here
    return 0.0

print(calculate_precision(85, 15)) # Expected: 85.0
`,
      solutionCode: `def calculate_precision(tp, fp):
    if tp + fp == 0: return 0.0
    return round((tp / (tp + fp)) * 100, 2)
`,
      testCases: [
        { input: '85, 15', expected: '85.0', description: '85 / 100 = 85.0%' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c10_ai_1',
        question: 'What is the formula for Precision in CBSE AI Code 417 Model Evaluation?',
        options: ['TP / (TP + FP)', 'TP / (TP + FN)', '(TP + TN) / Total', '2 * Precision * Recall'],
        correctIndex: 0,
        explanation: 'Precision measures the proportion of predicted positive cases that were actually correct: TP / (TP + FP).',
        cbseTag: 'CBSE AI Code 417 Evaluation'
      }
    ]
  },

  // ================= CLASS 11 =================
  {
    id: 'c11_python_functions_scope',
    title: 'Python Functions, Scope & Recursion',
    category: 'python_oop',
    categoryLabel: 'Python CS Code 083',
    grade: 'Class 11',
    cbseCode: 'CBSE CS Code 083',
    summary: 'Positional vs default arguments, local vs global scope (global keyword), recursive functions, and the call stack.',
    keyConcepts: ['Default & Keyword Arguments', 'Local vs Global Scope', 'LEGB Rule', 'Recursion & Base Case', 'Call Stack Frames'],
    explanationMarkdown: `
**FUNCTIONS, SCOPE & RECURSION (CLASS 11 CS CODE 083)**

**1. SCOPE RESOLUTION (LEGB RULE):**
Python resolves variable references using the LEGB order:
- **L:** Local (inside current function)
- **E:** Enclosing (enclosing functions)
- **G:** Global (module-level definitions)
- **B:** Built-in (predefined Python functions like len, sum)

**2. RECURSION:**
A function that calls itself with a **Base Case** to stop infinite execution.
`,
    pythonCodeSnippet: `# Class 11: Recursive Factorial with Call Stack Trace
def factorial_with_trace(n, depth=0):
    indent = "  " * depth
    print(f"{indent}-> factorial({n}) called")
    
    # Base Case
    if n == 0 or n == 1:
        print(f"{indent}<- Base case reached! Returning 1")
        return 1
        
    # Recursive Step
    result = n * factorial_with_trace(n - 1, depth + 1)
    print(f"{indent}<- factorial({n}) returns {result}")
    return result

print("Calculating Factorial of 4:")
final_val = factorial_with_trace(4)
print(f"\nFinal Result: 4! = {final_val}")
`,
    defaultOutput: `Calculating Factorial of 4:
-> factorial(4) called
  -> factorial(3) called
    -> factorial(2) called
      -> factorial(1) called
      <- Base case reached! Returning 1
    <- factorial(2) returns 2
  <- factorial(3) returns 6
<- factorial(4) returns 24

Final Result: 4! = 24`,
    exercise: {
      question: 'Write a recursive Python function sum_digits(n) that returns the sum of all digits of a positive integer.',
      hint: 'Base case: if n == 0 return 0, else return (n % 10) + sum_digits(n // 10).',
      starterCode: `def sum_digits(n):
    if n == 0:
        return 0
    # Your recursive code here
    return 0

print(sum_digits(1234)) # Expected: 10 (1+2+3+4)
`,
      solutionCode: `def sum_digits(n):
    if n == 0:
        return 0
    return (n % 10) + sum_digits(n // 10)
`,
      testCases: [
        { input: '1234', expected: '10', description: '1 + 2 + 3 + 4 = 10' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c11_1',
        question: 'What is the correct order of variable scope resolution in Python?',
        options: ['Local -> Enclosing -> Global -> Built-in (LEGB)', 'Global -> Local -> Enclosing -> Built-in', 'Built-in -> Global -> Local -> Enclosing', 'Local -> Global -> Enclosing -> Built-in'],
        correctIndex: 0,
        explanation: 'Python searches scopes in LEGB order: Local, Enclosing, Global, and Built-in.',
        cbseTag: 'Class 11 Scope Resolution'
      }
    ]
  },

  // ================= CLASS 12 =================
  {
    id: 'c12_stack_lists_file_handling',
    title: 'Data Structures (Stack using Lists) & File Handling',
    category: 'data_structures',
    categoryLabel: 'CBSE CS Code 083 Board Exam',
    grade: 'Class 12',
    cbseCode: 'CBSE CS Code 083',
    summary: 'Linear data structures (Stack operations PUSH, POP, PEEK, Display), underflow conditions, and File Handling (Text files, Binary files via pickle, CSV files).',
    keyConcepts: ['Stack Implementation with Lists', 'PUSH and POP Functions (3-Mark Board Pattern)', 'Underflow & Overflow Checks', 'Binary Files via pickle module', 'CSV File reader/writer'],
    explanationMarkdown: `
**STACK IMPLEMENTATION & FILE HANDLING (CLASS 12 CS CODE 083)**

**1. STACK USING PYTHON LISTS (3-MARK BOARD PATTERN):**
- Elements inserted at Top using \`list.append(item)\`.
- Elements deleted from Top using \`list.pop()\`.
- **Underflow Check:** \`if len(Stack) == 0:\` or \`if not Stack:\` to prevent runtime error.

**2. FILE HANDLING MODULES:**
- **Text Files:** \`open("file.txt", "r")\`, \`.readline()\`, \`.readlines()\`.
- **Binary Files:** \`import pickle\`, \`pickle.dump(obj, f)\`, \`pickle.load(f)\`.
- **CSV Files:** \`import csv\`, \`csv.reader(f)\`, \`csv.writer(f)\`.
`,
    pythonCodeSnippet: `# Class 12 CBSE Board Exam 3-Mark Question: Stack of Student Dictionaries
def PUSH(StudentStack, student_record):
    # Only push students scoring 75 or above
    if student_record.get("marks", 0) >= 75:
        StudentStack.append(student_record)
        print(f"[PUSH] Added: {student_record['name']} ({student_record['marks']}%)")
    else:
        print(f"[SKIPPED] {student_record['name']} scored under 75%")

def POP(StudentStack):
    if not StudentStack:
        print("[UNDERFLOW] Stack is empty!")
        return None
    removed = StudentStack.pop()
    print(f"[POP] Removed: {removed['name']}")
    return removed

# Test Board Exam Pattern
stack = []
PUSH(stack, {"name": "Aarav", "marks": 88})
PUSH(stack, {"name": "Diya", "marks": 72}) # Skipped
PUSH(stack, {"name": "Rohan", "marks": 94})

print(f"\nCurrent Stack: {stack}")
POP(stack)
print(f"Stack after POP: {stack}")
`,
    defaultOutput: `[PUSH] Added: Aarav (88%)
[SKIPPED] Diya scored under 75%
[PUSH] Added: Rohan (94%)

Current Stack: [{'name': 'Aarav', 'marks': 88}, {'name': 'Rohan', 'marks': 94}]
[POP] Removed: Rohan
Stack after POP: [{'name': 'Aarav', 'marks': 88}]`,
    exercise: {
      question: 'Write a Python function PUSH_EVEN(Stack, number_list) that pushes only even numbers from number_list onto Stack.',
      hint: 'Loop through number_list and if n % 2 == 0: Stack.append(n).',
      starterCode: `def PUSH_EVEN(Stack, number_list):
    # Your code here
    pass

s = []
PUSH_EVEN(s, [11, 22, 33, 44, 55, 66])
print(s) # Expected: [22, 44, 66]
`,
      solutionCode: `def PUSH_EVEN(Stack, number_list):
    for n in number_list:
        if n % 2 == 0:
            Stack.append(n)
`,
      testCases: [
        { input: '[], [11, 22, 33, 44, 55, 66]', expected: '[22, 44, 66]', description: 'Pushes 22, 44, 66' }
      ]
    },
    quizQuestions: [
      {
        id: 'q_c12_1',
        question: 'Which Python standard library module is used to read and write binary files using dump() and load()?',
        options: ['pickle', 'binaryio', 'sys', 'os'],
        correctIndex: 0,
        explanation: 'The pickle module is used for serializing (dump) and de-serializing (load) Python object structures in binary files.',
        cbseTag: 'Class 12 File Handling'
      }
    ]
  }
];
