import { SubjectSeed, makeTopic, PracticeProblemSeed } from './types.js';

function probs(...items: [string, 'easy' | 'medium' | 'hard', string?][]): PracticeProblemSeed[] {
  return items.map(([title, difficulty, pattern]) => ({ title, difficulty, pattern }));
}

export const dsaSubjects: SubjectSeed[] = [
  {
    slug: 'dsa',
    name: 'Data Structures & Algorithms',
    shortName: 'DSA',
    category: 'DSA & Problem Solving',
    description: 'Comprehensive 68-topic DSA roadmap covering complexity, patterns, trees, graphs, DP, advanced structures, and interview prep.',
    icon: 'GitBranch',
    color: '#22d3ee',
    order: 12,
    topics: [
      makeTopic('Programming Complexity', 'Analyzing algorithm growth rates and asymptotic behavior.', ['Growth Rates', 'Best/Average/Worst Case', 'Amortized Analysis'], 'beginner'),
      makeTopic('Time Complexity', 'Counting operations across loops, recursion, and nested calls.', ['Loop Analysis', 'Recurrence Relations', 'Master Theorem'], 'beginner'),
      makeTopic('Space Complexity', 'Measuring auxiliary memory and recursion call stack space.', ['Auxiliary vs Total Space', 'Call Stack Memory', 'In-Place Algorithms'], 'beginner'),
      makeTopic('Big O Notation', 'Upper, lower, and tight asymptotic bounds (O, Ω, Θ).', ['Big O, Omega, Theta', 'Common Classes (O(1) to O(n!))', 'Simplifying Expressions'], 'beginner'),
      makeTopic('Arrays', 'Dynamic arrays, in-place operations, rotations, and subarray techniques.', ['Traversal & Reversal', 'Kadane Algorithm', 'Rotation & Partitioning'], 'beginner', {
        practiceProblems: probs(['Two Sum', 'easy', 'Hashing'], ['Maximum Subarray', 'medium', 'Kadane'], ['Product of Array Except Self', 'medium', 'Prefix/Suffix'], ['Trapping Rain Water', 'hard', 'Two Pointers']),
      }),
      makeTopic('Strings', 'Pattern manipulation, anagrams, palindromes, and frequency arrays.', ['Frequency Counting', 'Palindrome Checks', 'String Compression', 'Atoi & Parsing'], 'beginner', {
        practiceProblems: probs(['Valid Anagram', 'easy', 'Frequency Map'], ['Longest Palindromic Substring', 'medium', 'Expand Center'], ['Minimum Window Substring', 'hard', 'Sliding Window']),
      }),
      makeTopic('Matrices', '2D grid traversal, rotation, spiral order, and search in sorted matrices.', ['Spiral Traversal', 'Rotate Image 90°', 'Set Matrix Zeroes', 'Staircase Search'], 'intermediate', {
        practiceProblems: probs(['Spiral Matrix', 'medium', 'Simulation'], ['Rotate Image', 'medium', 'Transpose+Reverse'], ['Search a 2D Matrix', 'medium', 'Binary Search']),
      }),
      makeTopic('Searching Algorithms', 'Linear search, binary search, jump search, and ternary search.', ['Linear Search', 'Binary Search', 'Lower/Upper Bound', 'Exponential Search'], 'beginner'),
      makeTopic('Sorting Algorithms', 'Comparison and non-comparison sorts with stability and complexity.', ['Bubble, Selection, Insertion', 'Merge Sort', 'Quick Sort & Lomuto/Hoare', 'Counting, Radix, Bucket Sort'], 'intermediate'),
      makeTopic('Two Pointers', 'Opposite-end and slow/fast pointers for linear-time array/string solutions.', ['Opposite Ends', 'Fast & Slow Pointers', '3Sum/4Sum Reduction', 'Partitioning'], 'intermediate', {
        practiceProblems: probs(['Valid Palindrome', 'easy', 'Two Pointers'], ['Container With Most Water', 'medium', 'Two Pointers'], ['3Sum', 'medium', 'Two Pointers']),
      }),
      makeTopic('Sliding Window', 'Fixed and variable windows for contiguous subarray/substring problems.', ['Fixed Size Window', 'Variable Size Expand/Shrink', 'At Most K Trick'], 'intermediate', {
        practiceProblems: probs(['Best Time to Buy and Sell Stock', 'easy', 'Window'], ['Longest Substring Without Repeating Characters', 'medium', 'Variable Window'], ['Sliding Window Maximum', 'hard', 'Deque']),
      }),
      makeTopic('Prefix Sum', 'Precomputed cumulative sums for O(1) range queries and subarray counting.', ['1D & 2D Prefix Sums', 'Prefix Sum + HashMap', 'Difference Arrays'], 'intermediate', {
        practiceProblems: probs(['Range Sum Query', 'easy', 'Prefix Sum'], ['Subarray Sum Equals K', 'medium', 'Prefix+HashMap']),
      }),
      makeTopic('Hashing', 'Hash functions, collision resolution, load factor, and resizing.', ['Separate Chaining', 'Open Addressing', 'Collision Attacks', 'Custom Hash Functions'], 'intermediate'),
      makeTopic('Hash Maps', 'Key-value frequency, grouping, caching, and index tracking.', ['Frequency Maps', 'Grouping Anagrams', 'Bijection Mapping'], 'beginner', {
        practiceProblems: probs(['Group Anagrams', 'medium', 'Hash Map'], ['LRU Cache', 'medium', 'HashMap+DLL']),
      }),
      makeTopic('Hash Sets', 'Unique element tracking, sequence detection, and cycle detection.', ['Duplicate Detection', 'Longest Consecutive Sequence', 'Set Intersection'], 'beginner', {
        practiceProblems: probs(['Contains Duplicate', 'easy', 'Hash Set'], ['Longest Consecutive Sequence', 'medium', 'Hash Set']),
      }),
      makeTopic('Recursion', 'Subproblem decomposition, recursion trees, and divide & conquer.', ['Base Cases', 'Recursion Tree Tracing', 'Divide & Conquer'], 'intermediate'),
      makeTopic('Backtracking', 'Exhaustive search with pruning for permutations, combinations, and constraints.', ['Choose-Explore-Unchoose', 'Subsets & Permutations', 'Constraint Pruning'], 'advanced', {
        practiceProblems: probs(['Subsets', 'medium', 'Backtracking'], ['Combination Sum', 'medium', 'Backtracking'], ['N-Queens', 'hard', 'Backtracking']),
      }),
      makeTopic('Linked Lists', 'Singly, doubly, circular lists, reversal, cycle detection, and merging.', ['In-Place Reversal', 'Floyd Cycle Detection', 'Merge K Lists', 'Dummy Head Pattern'], 'intermediate', {
        practiceProblems: probs(['Reverse Linked List', 'easy', 'Pointer'], ['Linked List Cycle II', 'medium', 'Fast/Slow'], ['Merge k Sorted Lists', 'hard', 'Heap']),
      }),
      makeTopic('Stacks', 'LIFO structures, bracket matching, expression evaluation, and undo stacks.', ['Array vs Linked Stack', 'Valid Parentheses', 'Infix/Postfix Evaluation', 'Min Stack'], 'beginner', {
        practiceProblems: probs(['Valid Parentheses', 'easy', 'Stack'], ['Min Stack', 'medium', 'Aux Stack']),
      }),
      makeTopic('Queues', 'FIFO queues, circular queues, queue using stacks, and level-order processing.', ['Circular Buffer', 'BFS Usage', 'Queue via Two Stacks'], 'beginner'),
      makeTopic('Deques', 'Double-ended queues for O(1) push/pop at both ends.', ['Array Ring Buffer', 'Palindrome Check', 'Window Maximum'], 'intermediate'),
      makeTopic('Monotonic Stack', 'Maintaining increasing/decreasing stacks for next greater/smaller elements.', ['Next Greater Element', 'Largest Rectangle in Histogram', 'Daily Temperatures'], 'advanced', {
        practiceProblems: probs(['Daily Temperatures', 'medium', 'Monotonic Stack'], ['Largest Rectangle in Histogram', 'hard', 'Monotonic Stack']),
      }),
      makeTopic('Monotonic Queue', 'Sliding window extrema in O(n) using monotonic deques.', ['Decreasing Deque Pattern', 'Window Min/Max', 'Jump Game VI'], 'advanced'),
      makeTopic('Binary Search', 'Halving sorted search spaces cleanly without off-by-one bugs.', ['Standard Template', 'Rotated Sorted Array', 'Peak Element', 'First/Last Occurrence'], 'intermediate', {
        practiceProblems: probs(['Binary Search', 'easy', 'BS'], ['Search in Rotated Sorted Array', 'medium', 'BS'], ['Median of Two Sorted Arrays', 'hard', 'BS']),
      }),
      makeTopic('Binary Search on Answer', 'Searching over monotonic answer spaces with feasibility predicates.', ['Monotonic Predicate check(x)', 'Koko Eating Bananas', 'Ship Capacity', 'Aggressive Cows'], 'advanced', {
        practiceProblems: probs(['Koko Eating Bananas', 'medium', 'BS on Answer'], ['Split Array Largest Sum', 'hard', 'BS on Answer']),
      }),
      makeTopic('Trees', 'Hierarchical structures, roots, leaves, height, depth, and N-ary trees.', ['Tree Terminology', 'N-ary Trees', 'Diameter & Height'], 'intermediate'),
      makeTopic('Binary Trees', 'Binary tree properties, construction, LCA, and path sum problems.', ['Invert Tree', 'Lowest Common Ancestor', 'Max Path Sum', 'Serialize/Deserialize'], 'intermediate', {
        practiceProblems: probs(['Invert Binary Tree', 'easy', 'DFS'], ['Lowest Common Ancestor', 'medium', 'DFS'], ['Binary Tree Maximum Path Sum', 'hard', 'Postorder']),
      }),
      makeTopic('Binary Search Trees', 'Ordered binary trees, search, insert, delete, validation, and kth smallest.', ['BST Property', 'Validation with Bounds', 'Inorder Successor', 'Delete Node'], 'intermediate'),
      makeTopic('Tree Traversals', 'Recursive and iterative DFS/BFS traversals plus Morris traversal.', ['Preorder, Inorder, Postorder', 'Level Order (BFS)', 'Zigzag & Vertical Order', 'Morris Traversal O(1) Space'], 'intermediate'),
      makeTopic('AVL Trees', 'Height-balanced BSTs using LL, RR, LR, RL rotations.', ['Balance Factor', 'Single & Double Rotations', 'Guaranteed O(log n)'], 'advanced'),
      makeTopic('Red-Black Trees', 'Self-balancing BSTs used in std::map and Java TreeMap.', ['Color Properties', 'Recoloring & Rotations', 'AVL vs Red-Black Trade-offs'], 'industry'),
      makeTopic('Heaps', 'Binary min/max heaps, heapify, push/pop, and heap sort.', ['Complete Binary Tree Array Layout', 'Sift Up / Sift Down', 'O(n) Heapify'], 'intermediate'),
      makeTopic('Priority Queues', 'Top-K, streaming median, task scheduling, and K-way merging.', ['Top K Frequent', 'Two Heaps Median Pattern', 'Meeting Rooms II'], 'intermediate', {
        practiceProblems: probs(['Kth Largest Element in an Array', 'medium', 'Heap'], ['Find Median from Data Stream', 'hard', 'Two Heaps']),
      }),
      makeTopic('Tries', 'Prefix trees for autocomplete, spellcheck, and word search.', ['Insert/Search/StartsWith', 'Word Search II', 'XOR Trie for Bitwise Max'], 'advanced', {
        practiceProblems: probs(['Implement Trie', 'medium', 'Trie'], ['Word Search II', 'hard', 'Trie+Backtracking']),
      }),
      makeTopic('Graphs', 'Vertices, edges, directed/undirected, weighted/unweighted, cycles, and components.', ['Graph Taxonomy', 'Connected Components', 'Bipartite Graphs', 'Cycle Detection'], 'intermediate'),
      makeTopic('Graph Representations', 'Adjacency matrix, adjacency list, edge list, and space trade-offs.', ['Adjacency List', 'Adjacency Matrix', 'Edge List', 'Sparse vs Dense'], 'intermediate'),
      makeTopic('BFS', 'Breadth-first traversal for unweighted shortest path and multi-source spread.', ['Queue Template', 'Shortest Path Unweighted', 'Multi-Source BFS (Rotting Oranges)'], 'intermediate', {
        practiceProblems: probs(['Number of Islands', 'medium', 'BFS/DFS'], ['Rotting Oranges', 'medium', 'Multi-source BFS'], ['Word Ladder', 'hard', 'BFS']),
      }),
      makeTopic('DFS', 'Depth-first traversal for connectivity, cycle detection, and backtracking.', ['Recursive & Iterative DFS', '3-Color Cycle Detection', 'Flood Fill'], 'intermediate'),
      makeTopic('Topological Sorting', 'Linear ordering of DAG nodes using Kahn BFS and DFS postorder.', ['Kahn Algorithm (Indegree)', 'DFS Postorder Reverse', 'Course Schedule Cycle Check'], 'advanced', {
        practiceProblems: probs(['Course Schedule', 'medium', 'Topo Sort'], ['Course Schedule II', 'medium', 'Kahn BFS']),
      }),
      makeTopic('Shortest Path Algorithms', 'Overview of BFS, 0-1 BFS, Dijkstra, Bellman-Ford, and Floyd-Warshall.', ['Choosing the Right Algorithm', 'Negative Weights & Cycles', '0-1 BFS with Deque'], 'advanced'),
      makeTopic('Dijkstra', 'Single-source shortest path for non-negative weighted graphs.', ['Priority Queue Implementation', 'Lazy Deletion', 'Time Complexity O((V+E) log V)'], 'advanced', {
        practiceProblems: probs(['Network Delay Time', 'medium', 'Dijkstra'], ['Cheapest Flights Within K Stops', 'medium', 'Modified Dijkstra']),
      }),
      makeTopic('Bellman-Ford', 'Single-source shortest path supporting negative weights and cycle detection.', ['V-1 Edge Relaxations', 'Negative Cycle Detection', 'SPFA Variant'], 'advanced'),
      makeTopic('Floyd-Warshall', 'All-pairs shortest paths via dynamic programming in O(V³).', ['Triple Loop DP', 'Path Reconstruction', 'Transitive Closure'], 'advanced'),
      makeTopic('Minimum Spanning Trees', 'Connecting all vertices with minimum total edge weight.', ['Cut Property', 'Cycle Property', 'Applications in Networks'], 'advanced'),
      makeTopic('Kruskal', 'Edge-sorting greedy MST algorithm backed by Disjoint Set Union.', ['Sort Edges by Weight', 'DSU Cycle Check', 'Complexity O(E log E)'], 'advanced'),
      makeTopic('Prim', 'Vertex-growing greedy MST algorithm using a min-heap.', ['Priority Queue Prim', 'Dense vs Sparse vs Kruskal'], 'advanced'),
      makeTopic('Disjoint Set Union', 'Union-Find with path compression and union by rank/size.', ['Find with Path Compression', 'Union by Rank/Size', 'Amortized O(α(n))', 'Redundant Connection'], 'advanced', {
        practiceProblems: probs(['Number of Provinces', 'medium', 'DSU'], ['Redundant Connection', 'medium', 'DSU']),
      }),
      makeTopic('Greedy Algorithms', 'Locally optimal choices proving global optimality via exchange arguments.', ['Interval Scheduling', 'Huffman Coding', 'Jump Game', 'Gas Station'], 'intermediate', {
        practiceProblems: probs(['Jump Game', 'medium', 'Greedy'], ['Non-overlapping Intervals', 'medium', 'Greedy']),
      }),
      makeTopic('Dynamic Programming', 'Identifying optimal substructure, overlapping subproblems, and state transitions.', ['State Definition', 'Transition Equations', '1D/2D/Interval/Tree/Digit DP'], 'advanced'),
      makeTopic('Memoization', 'Top-down recursive DP with caching subproblem results.', ['Recursion + Cache', 'State Hashing', 'Pruning Unreachable States'], 'advanced'),
      makeTopic('Tabulation', 'Bottom-up iterative DP and space optimization to rolling arrays.', ['Iteration Order', 'Base Cases', 'Rolling Array Optimization'], 'advanced'),
      makeTopic('Knapsack Problems', '0/1, unbounded, bounded knapsack, subset sum, and partition problems.', ['0/1 Knapsack', 'Unbounded Knapsack', 'Partition Equal Subset Sum', 'Coin Change'], 'advanced', {
        practiceProblems: probs(['Coin Change', 'medium', 'Unbounded Knapsack'], ['Partition Equal Subset Sum', 'medium', '0/1 Knapsack']),
      }),
      makeTopic('Longest Common Subsequence', '2D string DP for LCS, edit distance, and diff algorithms.', ['LCS Table & Reconstruction', 'Edit Distance', 'Longest Palindromic Subsequence'], 'advanced', {
        practiceProblems: probs(['Longest Common Subsequence', 'medium', '2D DP'], ['Edit Distance', 'medium', '2D DP']),
      }),
      makeTopic('Longest Increasing Subsequence', 'O(n²) DP and O(n log n) patience sorting binary search.', ['Standard DP', 'Patience Sorting (bisect_left)', 'Russian Doll Envelopes'], 'advanced', {
        practiceProblems: probs(['Longest Increasing Subsequence', 'medium', 'DP/BS'], ['Russian Doll Envelopes', 'hard', 'LIS']),
      }),
      makeTopic('Bit Manipulation', 'Bit tricks, XOR cancellation, power-of-two checks, and bit counting.', ['Single Number XOR', 'Kernighan Set Bit Count', 'Isolate Lowest Set Bit (x & -x)'], 'intermediate'),
      makeTopic('Bitmasking', 'Representing subsets as integers for DP and combinatorial optimization.', ['Subset Enumeration', 'TSP Bitmask DP', 'Assignment Problem'], 'advanced'),
      makeTopic('Number Theory', 'GCD, Euclidean algorithm, modular arithmetic, and prime sieves.', ['GCD/LCM & Extended Euclid', 'Sieve of Eratosthenes', 'Fast Modular Exponentiation', 'Modular Inverse'], 'intermediate'),
      makeTopic('Mathematics for DSA', 'Combinatorics, pigeonhole principle, probability, and geometry basics.', ['nCr Modulo Prime', 'Inclusion-Exclusion', 'Fast Matrix Exponentiation'], 'advanced'),
      makeTopic('Segment Trees', 'Range queries and point/range updates in O(log n).', ['Build/Query/Update', 'Lazy Propagation', 'Merge Sort Tree'], 'industry'),
      makeTopic('Fenwick Trees', 'Binary Indexed Trees for compact prefix sums and point updates.', ['LSB Jumping (i & -i)', 'Range Sum + Point Update', 'Inversion Count'], 'industry'),
      makeTopic('Sparse Tables', 'O(1) static idempotent range queries (RMQ, GCD).', ['Precomputation O(n log n)', 'O(1) Query Overlap', 'Limitations on Updates'], 'industry'),
      makeTopic('Advanced Graph Algorithms', 'Tarjan SCC, bridges, articulation points, max flow, and Eulerian paths.', ['Bridges & Articulation Points', 'Kosaraju & Tarjan SCC', 'Max Flow (Edmonds-Karp/Dinic)', 'Hierholzer Eulerian Path'], 'industry'),
      makeTopic('String Algorithms', 'Overview of linear-time pattern matching and rolling hashes.', ['Naive vs Linear Matching', 'Suffix Arrays Intro', 'Aho-Corasick Overview'], 'industry'),
      makeTopic('KMP', 'Knuth-Morris-Pratt linear string search using LPS prefix array.', ['LPS Array Construction', 'No-Backtracking Match Loop', 'Time O(n + m)'], 'advanced'),
      makeTopic('Rabin-Karp', 'Rolling hash pattern matching and duplicate substring detection.', ['Polynomial Rolling Hash', 'Double Hashing', 'Spurious Hits'], 'advanced'),
      makeTopic('Z Algorithm', 'Computing longest common prefix with pattern in O(n).', ['Z-Box Maintenance', 'Pattern$Text Concatenation'], 'advanced'),
      makeTopic('Competitive Programming', 'Speed, templates, stress testing, and contest strategy.', ['Fast I/O Templates', 'Brute Force Stress Testing', 'Reading Constraints'], 'industry'),
      makeTopic('Interview Problem Patterns', 'Meta-framework for recognizing patterns under interview pressure.', ['Pattern Recognition Cheat Sheet', 'Clarifying Edge Cases', 'Dry-Running & Complexity Communication'], 'industry'),
    ],
  },
];
