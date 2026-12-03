import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOCK_DB_FILE = path.join(__dirname, '../mock_db.json');

// --- 1. DEFINING 100 SDE QUESTIONS TEMPLATES ---
const codingCategories = [
  {
    category: "Arrays & Hashing",
    questions: [
      { title: "Two Sum", difficulty: "Easy", desc: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`." },
      { title: "Contains Duplicate", difficulty: "Easy", desc: "Given an integer array `nums`, return `true` if any value appears at least twice in the array, and return `false` if every element is distinct." },
      { title: "Valid Anagram", difficulty: "Easy", desc: "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise." },
      { title: "Group Anagrams", difficulty: "Medium", desc: "Given an array of strings `strs`, group the anagrams together. You can return the answer in any order." },
      { title: "Top K Frequent Elements", difficulty: "Medium", desc: "Given an integer array `nums` and an integer `k`, return the `k` most frequent elements." },
      { title: "Product of Array Except Self", difficulty: "Medium", desc: "Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`." },
      { title: "Longest Consecutive Sequence", difficulty: "Medium", desc: "Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence." },
      { title: "Maximum Subarray", difficulty: "Easy", desc: "Given an integer array `nums`, find the subarray with the largest sum and return its sum." },
      { title: "Move Zeroes", difficulty: "Easy", desc: "Given an integer array `nums`, move all `0`'s to the end of it while maintaining the relative order of the non-zero elements." },
      { title: "Merge Sorted Array", difficulty: "Easy", desc: "You are given two integer arrays `nums1` and `nums2`, sorted in non-decreasing order, and two integers `m` and `n`, representing the number of elements in each. Merge them into a single sorted array." },
      { title: "Remove Element", difficulty: "Easy", desc: "Given an integer array `nums` and an integer `val`, remove all occurrences of `val` in `nums` in-place. The order of the elements may be changed." },
      { title: "Intersection of Two Arrays", difficulty: "Easy", desc: "Given two integer arrays `nums1` and `nums2`, return an array of their intersection. Each element in the result must be unique." },
      { title: "Find All Duplicates in an Array", difficulty: "Medium", desc: "Given an integer array `nums` of length `n` where all the integers of `nums` are in the range `[1, n]` and each integer appears once or twice, return an array of all the integers that appears twice." },
      { title: "Subarray Sum Equals K", difficulty: "Medium", desc: "Given an array of integers `nums` and an integer `k`, return the total number of subarrays whose sum equals to `k`." },
      { title: "Rotate Array", difficulty: "Medium", desc: "Given an integer array `nums`, rotate the array to the right by `k` steps, where `k` is non-negative." },
      { title: "Spiral Matrix", difficulty: "Medium", desc: "Given an `m x n` matrix, return all elements of the matrix in spiral order." },
      { title: "Set Matrix Zeroes", difficulty: "Medium", desc: "Given an `m x n` integer matrix, if an element is `0`, set its entire row and column to `0`'s." },
      { title: "3Sum", difficulty: "Medium", desc: "Given an integer array nums, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`." },
      { title: "Container With Most Water", difficulty: "Medium", desc: "Given `n` non-negative integers representing heights of vertical lines, find two lines that together with the x-axis forms a container, such that the container contains the most water." },
      { title: "First Missing Positive", difficulty: "Hard", desc: "Given an unsorted integer array `nums`, return the smallest missing positive integer." }
    ]
  },
  {
    category: "Two Pointers & Sliding Window",
    questions: [
      { title: "Valid Palindrome", difficulty: "Easy", desc: "Given a string `s`, return `true` if it is a palindrome, or `false` otherwise after converting all uppercase letters into lowercase and removing all non-alphanumeric characters." },
      { title: "Two Sum II Input Array Is Sorted", difficulty: "Medium", desc: "Given a 1-indexed array of integers `numbers` that is already sorted in non-decreasing order, find two numbers such that they add up to a specific `target` number." },
      { title: "Longest Substring Without Repeating Characters", difficulty: "Medium", desc: "Given a string `s`, find the length of the longest substring without repeating characters." },
      { title: "Longest Repeating Character Replacement", difficulty: "Medium", desc: "You are given a string `s` and an integer `k`. You can choose any character of the string and change it to any other uppercase English character. Return the length of the longest substring containing the same letter you can get after performing at most `k` operations." },
      { title: "Minimum Window Substring", difficulty: "Hard", desc: "Given two strings `s` and `t` of lengths `m` and `n` respectively, return the minimum window substring of `s` such that every character in `t` (including duplicates) is included in the window." },
      { title: "Best Time to Buy and Sell Stock", difficulty: "Easy", desc: "You are given an array `prices` where `prices[i]` is the price of a given stock on the `i`th day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock." },
      { title: "Permutation in String", difficulty: "Medium", desc: "Given two strings `s1` and `s2`, return `true` if `s2` contains a permutation of `s1`, or `false` otherwise." },
      { title: "Sliding Window Maximum", difficulty: "Hard", desc: "You are given an array of integers `nums`, there is a sliding window of size `k` which is moving from the very left of the array to the very right. Return the max sliding window." },
      { title: "Find All Anagrams in a String", difficulty: "Medium", desc: "Given two strings `s` and `p`, return an array of all the start indices of `p`'s anagrams in `s`." },
      { title: "Minimum Size Subarray Sum", difficulty: "Medium", desc: "Given an array of positive integers `nums` and a positive integer `target`, return the minimal length of a subarray whose sum is greater than or equal to `target`. If there is no such subarray, return `0` instead." }
    ]
  },
  {
    category: "Stacks & Queues",
    questions: [
      { title: "Valid Parentheses", difficulty: "Easy", desc: "Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid." },
      { title: "Min Stack", difficulty: "Medium", desc: "Design a stack that supports push, pop, top, and retrieving the minimum element in constant time." },
      { title: "Evaluate Reverse Polish Notation", difficulty: "Medium", desc: "You are given an array of strings `tokens` that represents an arithmetic expression in a Reverse Polish Notation. Evaluate the expression." },
      { title: "Generate Parentheses", difficulty: "Medium", desc: "Given `n` pairs of parentheses, write a function to generate all combinations of well-formed parentheses." },
      { title: "Daily Temperatures", difficulty: "Medium", desc: "Given an array of integers `temperatures` represents the daily temperatures, return an array `answer` such that `answer[i]` is the number of days you have to wait after the `i`th day to get a warmer temperature." },
      { title: "Car Fleet", difficulty: "Medium", desc: "There are `n` cars at given starting positions moving towards a target destination at constant speeds. Return the number of car fleets that will arrive at the destination." },
      { title: "Largest Rectangle in Histogram", difficulty: "Hard", desc: "Given an array of integers `heights` representing the histogram's bar height where the width of each bar is `1`, find the area of the largest rectangle in the histogram." },
      { title: "Implement Queue using Stacks", difficulty: "Easy", desc: "Implement a first in first out (FIFO) queue using only two stacks. The implemented queue should support all the functions of a normal queue (`push`, `peek`, `pop`, and `empty`)." },
      { title: "Implement Stack using Queues", difficulty: "Easy", desc: "Implement a last-in-first-out (LIFO) stack using only queues. The implemented stack should support all normal stack functions (`push`, `top`, `pop`, and `empty`)." },
      { title: "Next Greater Element I", difficulty: "Easy", desc: "The next greater element of some element `x` in an array is the first greater element that is to the right of `x` in the same array. Find all next greater elements." }
    ]
  },
  {
    category: "Linked Lists",
    questions: [
      { title: "Reverse Linked List", difficulty: "Easy", desc: "Given the head of a singly linked list, reverse the list, and return the reversed list." },
      { title: "Merge Two Sorted Lists", difficulty: "Easy", desc: "You are given the heads of two sorted linked lists `list1` and `list2`. Merge the two lists in a one sorted list." },
      { title: "Reorder List", difficulty: "Medium", desc: "You are given the head of a singly linked list. Reorder the list to follow the pattern L0 → Ln → L1 → Ln-1 → L2 → Ln-2 → ..." },
      { title: "Remove Nth Node From End of List", difficulty: "Medium", desc: "Given the head of a linked list, remove the `n`th node from the end of the list and return its head." },
      { title: "Copy List with Random Pointer", difficulty: "Medium", desc: "A linked list of length `n` is given such that each node contains an additional random pointer, which could point to any node in the list, or `null`. Construct a deep copy." },
      { title: "Add Two Numbers", difficulty: "Medium", desc: "You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list." },
      { title: "Linked List Cycle", difficulty: "Easy", desc: "Given `head`, the head of a linked list, determine if the linked list has a cycle in it." },
      { title: "Merge k Sorted Lists", difficulty: "Hard", desc: "You are given an array of `k` linked-lists `lists`, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it." },
      { title: "Reverse Nodes in k-Group", difficulty: "Hard", desc: "Given the head of a linked list, reverse the nodes of the list `k` at a time, and return the modified list." },
      { title: "Palindrome Linked List", difficulty: "Easy", desc: "Given the head of a singly linked list, return `true` if it is a palindrome or `false` otherwise." }
    ]
  },
  {
    category: "Binary Trees & BST",
    questions: [
      { title: "Invert Binary Tree", difficulty: "Easy", desc: "Given the root of a binary tree, invert the tree, and return its root." },
      { title: "Maximum Depth of Binary Tree", difficulty: "Easy", desc: "Given the root of a binary tree, return its maximum depth." },
      { title: "Diameter of Binary Tree", difficulty: "Easy", desc: "Given the root of a binary tree, return the length of the diameter of the tree." },
      { title: "Balanced Binary Tree", difficulty: "Easy", desc: "Given a binary tree, determine if it is height-balanced." },
      { title: "Same Tree", difficulty: "Easy", desc: "Given the roots of two binary trees `p` and `q`, write a function to check if they are the same or not." },
      { title: "Subtree of Another Tree", difficulty: "Easy", desc: "Given the roots of two binary trees `root` and `subRoot`, return `true` if there is a subtree of `root` with the same structure and node values of `subRoot`." },
      { title: "Lowest Common Ancestor of a Binary Search Tree", difficulty: "Easy", desc: "Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes in the BST." },
      { title: "Binary Tree Level Order Traversal", difficulty: "Medium", desc: "Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level)." },
      { title: "Binary Tree Right Side View", difficulty: "Medium", desc: "Given the root of a binary tree, imagine yourself standing on the right side of it. Return the values of the nodes you can see ordered from top to bottom." },
      { title: "Validate Binary Search Tree", difficulty: "Medium", desc: "Given the root of a binary tree, determine if it is a valid binary search tree (BST)." }
    ]
  },
  {
    category: "Recursion & Backtracking",
    questions: [
      { title: "Subsets", difficulty: "Medium", desc: "Given an integer array `nums` of unique elements, return all possible subsets (the power set). The solution set must not contain duplicate subsets." },
      { title: "Combination Sum", difficulty: "Medium", desc: "Given an array of distinct integers `candidates` and a target integer `target`, return a list of all unique combinations of candidates where the chosen numbers sum to target." },
      { title: "Permutations", difficulty: "Medium", desc: "Given an array `nums` of distinct integers, return all the possible permutations. You can return the answer in any order." },
      { title: "Subsets II", difficulty: "Medium", desc: "Given an integer array `nums` that may contain duplicates, return all possible subsets. The solution set must not contain duplicate subsets." },
      { title: "Combination Sum II", difficulty: "Medium", desc: "Given a collection of candidate numbers (`candidates`) and a target number (`target`), find all unique combinations in candidates where the candidate numbers sum to target." },
      { title: "Word Search", difficulty: "Medium", desc: "Given an `m x n` grid of characters `board` and a string `word`, return `true` if `word` exists in the grid." },
      { title: "Palindrome Partitioning", difficulty: "Medium", desc: "Given a string `s`, partition `s` such that every substring of the partition is a palindrome. Return all possible palindrome partitionings of `s`." },
      { title: "N-Queens", difficulty: "Hard", desc: "The n-queens puzzle is the problem of placing `n` queens on an `n x n` chessboard such that no two queens attack each other. Return all distinct solutions." },
      { title: "Letter Combinations of a Phone Number", difficulty: "Medium", desc: "Given a string containing digits from `2-9` inclusive, return all possible letter combinations that the number could represent. Map numbers to letters like telephone buttons." },
      { title: "Generate Parentheses Backtracking", difficulty: "Medium", desc: "Use backtracking recursion to output all valid combinations of open and closed bracket strings." }
    ]
  },
  {
    category: "Graphs & DFS/BFS",
    questions: [
      { title: "Number of Islands", difficulty: "Medium", desc: "Given an `m x n` 2D binary grid `grid` which represents a map of '1's (land) and '0's (water), return the number of islands." },
      { title: "Clone Graph", difficulty: "Medium", desc: "Given a reference of a node in a connected undirected graph. Return a deep copy (clone) of the graph." },
      { title: "Max Area of Island", difficulty: "Medium", desc: "You are given an `m x n` binary matrix `grid`. An island is a group of `1`'s connected 4-directionally. Return the maximum area of an island in the grid." },
      { title: "Course Schedule", difficulty: "Medium", desc: "There are a total of `numCourses` courses you have to take, labeled from `0` to `numCourses - 1`. You are given an array prerequisites. Determine if you can finish all courses." },
      { title: "Pacific Atlantic Water Flow", difficulty: "Medium", desc: "There is an `m x n` rectangular island that borders both the Pacific Ocean and Atlantic Ocean. Find all coordinates from which water can flow to both oceans." },
      { title: "Rotting Oranges", difficulty: "Medium", desc: "You are given an `m x n` grid where each cell can be empty, fresh orange, or rotten orange. Return the minimum number of minutes that must elapse until no cell has a fresh orange." },
      { title: "Number of Connected Components in an Undirected Graph", difficulty: "Medium", desc: "You have a graph of `n` nodes. You are given an array of edges. Return the number of connected components in the graph." },
      { title: "Redundant Connection", difficulty: "Medium", desc: "In this problem, a tree is an undirected graph that is connected and has no cycles. Return an edge that can be removed so that the resulting graph is a tree of n nodes." },
      { title: "Word Ladder", difficulty: "Hard", desc: "Given two words, `beginWord` and `endWord`, and a dictionary `wordList`, return the number of words in the shortest transformation sequence from `beginWord` to `endWord`." },
      { title: "Graph Valid Tree", difficulty: "Medium", desc: "Given `n` nodes labeled from `0` to `n - 1` and a list of undirected edges, write a function to check whether these edges make up a valid tree." }
    ]
  },
  {
    category: "Heaps & Greedy Algorithms",
    questions: [
      { title: "Kth Largest Element in an Array", difficulty: "Medium", desc: "Given an integer array `nums` and an integer `k`, return the `k`th largest element in the array." },
      { title: "Last Stone Weight", difficulty: "Easy", desc: "You are given an array of integers `stones` where `stones[i]` is the weight of the `i`th stone. We play a game colliding stones until at most 1 remains. Return the weight of the last stone." },
      { title: "K Closest Points to Origin", difficulty: "Medium", desc: "Given an array of points where `points[i] = [xi, yi]` represents a point on the X-Y plane and an integer `k`, return the `k` closest points to the origin `(0, 0)`." },
      { title: "Task Scheduler", difficulty: "Medium", desc: "Given a characters array `tasks` representing CPU tasks, and a cooling interval `n`, return the least number of units of times that the CPU will take to finish all tasks." },
      { title: "Find Median from Data Stream", difficulty: "Hard", desc: "The median is the middle value in an ordered integer list. Design a data structure that supports adding numbers from a data stream and finding the median." },
      { title: "Gas Station", difficulty: "Medium", desc: "There are `n` gas stations along a circular route, where the amount of gas at the `i`th station is `gas[i]`. Return the starting gas station's index if you can travel around the circuit." },
      { title: "Merge Intervals Greedy", difficulty: "Medium", desc: "Given an array of intervals where `intervals[i] = [start_i, end_i]`, merge all overlapping intervals." },
      { title: "Jump Game", difficulty: "Medium", desc: "You are given an integer array `nums`. You are initially positioned at the array's first index, and each element represents your maximum jump length. Determine if you can reach the last index." },
      { title: "Jump Game II", difficulty: "Medium", desc: "Your goal is to reach the last index in the minimum number of jumps. You are guaranteed to be able to reach the destination." },
      { title: "Hand of Straights", difficulty: "Medium", desc: "Alice has some cards. She wants to rearrange the cards into groups so that each group is of size `groupSize`, and consists of `groupSize` consecutive cards. Determine if she can." }
    ]
  },
  {
    category: "Dynamic Programming",
    questions: [
      { title: "Climbing Stairs", difficulty: "Easy", desc: "You are climbing a staircase. It takes `n` steps to reach the top. Each time you can either climb `1` or `2` steps. In how many distinct ways can you climb to the top?" },
      { title: "Min Cost Climbing Stairs", difficulty: "Easy", desc: "You are given an integer array `cost` where `cost[i]` is the cost of `i`th step on a staircase. Once you pay the cost, you can climb one or two steps. Return the minimum cost." },
      { title: "House Robber", difficulty: "Medium", desc: "You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed. You cannot rob adjacent houses. Return the maximum money you can rob." },
      { title: "House Robber II", difficulty: "Medium", desc: "Rob houses along a circle (first and last houses are adjacent). Return the max money you can rob." },
      { title: "Longest Palindromic Substring", difficulty: "Medium", desc: "Given a string `s`, return the longest palindromic substring in `s`." },
      { title: "Palindromic Substrings Count", difficulty: "Medium", desc: "Given a string `s`, return the number of palindromic substrings in it." },
      { title: "Decode Ways", difficulty: "Medium", desc: "A message containing letters from A-Z can be encoded into numbers. Given a string `s` containing only digits, return the number of ways to decode it." },
      { title: "Coin Change", difficulty: "Medium", desc: "You are given an integer array `coins` and a target amount `amount`. Return the fewest number of coins that you need to make up that amount." },
      { title: "Maximum Product Subarray", difficulty: "Medium", desc: "Given an integer array `nums`, find a subarray that has the largest product of elements and return the product." },
      { title: "Longest Increasing Subsequence", difficulty: "Medium", desc: "Given an integer array `nums`, return the length of the longest strictly increasing subsequence." }
    ]
  },
  {
    category: "Math & Bit Manipulation",
    questions: [
      { title: "Single Number", difficulty: "Easy", desc: "Given a non-empty array of integers `nums`, every element appears twice except for one. Find that single one." },
      { title: "Number of 1 Bits", difficulty: "Easy", desc: "Write a function that takes an unsigned integer and returns the number of '1' bits it has (also known as the Hamming weight)." },
      { title: "Counting Bits", difficulty: "Easy", desc: "Given an integer `n`, return an array `ans` of length `n + 1` such that for each `i`, `ans[i]` is the number of `1`'s in the binary representation of `i`." },
      { title: "Reverse Bits", difficulty: "Easy", desc: "Reverse bits of a given 32-bit unsigned integer." },
      { title: "Missing Number", difficulty: "Easy", desc: "Given an array `nums` containing `n` distinct numbers in the range `[0, n]`, return the only number in the range that is missing from the array." },
      { title: "Sum of Two Integers", difficulty: "Medium", desc: "Given two integers `a` and `b`, return the sum of the two integers without using the operators `+` and `-`." },
      { title: "Reverse Integer", difficulty: "Medium", desc: "Given a signed 32-bit integer `x`, return `x` with its digits reversed. If reversing `x` causes the value to go outside the signed 32-bit integer range, then return `0`." },
      { title: "Happy Number", difficulty: "Easy", desc: "Write an algorithm to determine if a number `n` is happy. A happy number reaches `1` when replaced by the sum of squares of its digits repeatedly." },
      { title: "Pow x n", difficulty: "Medium", desc: "Implement pow(x, n), which calculates `x` raised to the power `n` (i.e., `x^n`)." },
      { title: "Multiply Strings", difficulty: "Medium", desc: "Given two non-negative integers `num1` and `num2` represented as strings, return the product of `num1` and `num2`, also represented as a string." }
    ]
  }
];

// --- 2. DEFINING APTITUDE TOPICS (24 Topics) ---
const aptitudeTopics = [
  {
    section: "Quantitative",
    topics: [
      { name: "Time and Work", icon: "⌛" },
      { name: "Time and Distance", icon: "🏃" },
      { name: "Problems on Trains", icon: "🚂" },
      { name: "Simple Interest", icon: "💰" },
      { name: "Compound Interest", icon: "📈" },
      { name: "Profit and Loss", icon: "🏷️" },
      { name: "Average", icon: "📊" },
      { name: "Percentage", icon: "💯" },
      { name: "Ratio and Proportion", icon: "⚖️" },
      { name: "Partnership", icon: "🤝" },
      { name: "Permutations", icon: "🔢" },
      { name: "Probability", icon: "🎲" }
    ],
    questions: [
      {
        topic: "Time and Work",
        question: "A can do a work in 15 days and B in 20 days. If they work on it together for 4 days, then the fraction of the work that is left is:",
        option_a: "1/4", option_b: "1/10", option_c: "7/15", option_d: "8/15", correct_option: "D",
        explanation: "A's 1 day's work = 1/15; B's 1 day's work = 1/20; Together 1 day's work = (1/15 + 1/20) = 7/60. Work done in 4 days = (7/60 * 4) = 7/15. Remaining work = (1 - 7/15) = 8/15."
      },
      {
        topic: "Time and Distance",
        question: "A person crosses a 600 m long street in 5 minutes. What is his speed in km per hour?",
        option_a: "3.6", option_b: "7.2", option_c: "8.4", option_d: "10", correct_option: "B",
        explanation: "Speed = Distance / Time = 600m / (5 * 60)s = 2 m/s. Convert to km/h: 2 * (18/5) = 7.2 km/h."
      },
      {
        topic: "Problems on Trains",
        question: "A train 125 m long passes a man, running at 5 km/hr in the same direction, in 10 seconds. Find the speed of the train.",
        option_a: "45 km/hr", option_b: "50 km/hr", option_c: "54 km/hr", option_d: "55 km/hr", correct_option: "B",
        explanation: "Relative speed = 125 / 10 = 12.5 m/s = 12.5 * 18/5 = 45 km/hr. Since in same direction, Relative Speed = Speed of Train - Speed of Man => 45 = Train Speed - 5 => Train Speed = 50 km/hr."
      },
      {
        topic: "Simple Interest",
        question: "A sum of money at simple interest amounts to Rs. 815 in 3 years and to Rs. 854 in 4 years. The sum is:",
        option_a: "Rs. 650", option_b: "Rs. 690", option_c: "Rs. 698", option_d: "Rs. 700", correct_option: "C",
        explanation: "S.I. for 1 year = Rs. (854 - 815) = Rs. 39. S.I. for 3 years = Rs. (39 * 3) = Rs. 117. Principal = Rs. (815 - 117) = Rs. 698."
      },
      {
        topic: "Compound Interest",
        question: "The compound interest on Rs. 30,000 at 7% per annum for a certain time is Rs. 4,347. The period is:",
        option_a: "1 year", option_b: "2 years", option_c: "3 years", option_d: "4 years", correct_option: "B",
        explanation: "Amount = 30000 + 4347 = 34347. Formula: 34347 = 30000 * (1 + 7/100)^t => 34347/30000 = (1.07)^t => 1.1449 = (1.07)^t => (1.07)^2 = (1.07)^t => t = 2 years."
      },
      {
        topic: "Profit and Loss",
        question: "A shopkeeper sells an item at a loss of 10%. If he had sold it for Rs. 45 more, he would have gained 5%. Find the cost price of the item.",
        option_a: "Rs. 250", option_b: "Rs. 300", option_c: "Rs. 350", option_d: "Rs. 400", correct_option: "B",
        explanation: "Difference in percentage = 5% - (-10%) = 15%. 15% of Cost Price = Rs. 45. Hence, Cost Price = 45 * 100 / 15 = Rs. 300."
      },
      {
        topic: "Average",
        question: "The average of 5 consecutive numbers is 20. The largest of these numbers is:",
        option_a: "20", option_b: "21", option_c: "22", option_d: "24", correct_option: "C",
        explanation: "Let consecutive numbers be x, x+1, x+2, x+3, x+4. Their sum = 5x + 10. Average = (5x + 10)/5 = x + 2. x + 2 = 20 => x = 18. Largest = x + 4 = 22."
      },
      {
        topic: "Percentage",
        question: "If 20% of a = b, then b% of 20 is the same as:",
        option_a: "4% of a", option_b: "5% of a", option_c: "20% of a", option_d: "None of these", correct_option: "A",
        explanation: "20% of a = b => b = 0.2a. b% of 20 = (b / 100) * 20 = (0.2a / 100) * 20 = 0.04a = 4% of a."
      },
      {
        topic: "Ratio and Proportion",
        question: "If A : B = 2 : 3 and B : C = 4 : 5, then A : B : C is:",
        option_a: "8 : 12 : 15", option_b: "2 : 4 : 5", option_c: "6 : 9 : 15", option_d: "3 : 4 : 5", correct_option: "A",
        explanation: "Multiply ratio elements to equate B: A:B = 2:3 = 8:12. B:C = 4:5 = 12:15. Combined ratio = 8 : 12 : 15."
      },
      {
        topic: "Partnership",
        question: "A and B start a business with investments of Rs. 5000 and Rs. 4500 respectively. After 1 year, they make a profit of Rs. 1900. Find A's share.",
        option_a: "Rs. 900", option_b: "Rs. 1000", option_c: "Rs. 1100", option_d: "Rs. 1200", correct_option: "B",
        explanation: "Ratio of investment = 5000 : 4500 = 10 : 9. A's profit share = 1900 * (10 / 19) = Rs. 1000."
      },
      {
        topic: "Permutations",
        question: "In how many ways can the letters of the word 'LEADER' be arranged?",
        option_a: "720", option_b: "360", option_c: "144", option_d: "72", correct_option: "B",
        explanation: "LEADER has 6 letters, where E is repeated twice. Number of arrangements = 6! / 2! = 720 / 2 = 360 ways."
      },
      {
        topic: "Probability",
        question: "Two cards are drawn together from a pack of 52 cards. The probability that one is a spade and one is a heart, is:",
        option_a: "3/20", option_b: "29/34", option_c: "47/100", option_d: "13/102", correct_option: "D",
        explanation: "Total cases = 52C2 = (52 * 51)/(2 * 1) = 1326. Favorable cases = 13C1 (spade) * 13C1 (heart) = 13 * 13 = 169. Probability = 169 / 1326 = 13 / 102."
      }
    ]
  },
  {
    section: "Reasoning",
    topics: [
      { name: "Number Series", icon: "🔢" },
      { name: "Letter Series", icon: "🔤" },
      { name: "Verbal Classification", icon: "📁" },
      { name: "Analogies", icon: "🧠" },
      { name: "Logical Games", icon: "🎮" },
      { name: "Logical Deduction", icon: "✍️" }
    ],
    questions: [
      {
        topic: "Number Series",
        question: "Find the missing number in the series: 3, 5, 9, 17, 33, ...",
        option_a: "48", option_b: "50", option_c: "65", option_d: "72", correct_option: "C",
        explanation: "The difference pattern is: +2, +4, +8, +16. The next difference should be +32. 33 + 32 = 65."
      },
      {
        topic: "Letter Series",
        question: "SCD, TEF, UGH, ____, WKL",
        option_a: "CMN", option_b: "UJI", option_c: "VIJ", option_d: "IJT", correct_option: "C",
        explanation: "The first letter increases by 1 position: S->T->U->V->W. The second and third letters are consecutive letters increasing: CD->EF->GH->IJ->KL. Hence, VIJ."
      },
      {
        topic: "Verbal Classification",
        question: "Choose the word which is different from the rest:",
        option_a: "Apple", option_b: "Orange", option_c: "Carrot", option_d: "Banana", correct_option: "C",
        explanation: "Apple, Orange, and Banana are fruits, while Carrot is a vegetable."
      },
      {
        topic: "Analogies",
        question: "Cup is to Coffee as Bowl is to:",
        option_a: "Dish", option_b: "Soup", option_c: "Spoon", option_d: "Food", correct_option: "B",
        explanation: "Coffee is served in a Cup; similarly, Soup is served in a Bowl."
      },
      {
        topic: "Logical Games",
        question: "If 4 people are sitting in a circle: A is next to B, C is opposite B, and D is next to C. Who is sitting opposite A?",
        option_a: "B", option_b: "C", option_c: "D", option_d: "Cannot be determined", correct_option: "C",
        explanation: "In a circle of 4: opposite pairs sit facing each other. If B is opposite C, then the remaining two seats A and D must face each other. Hence, D is opposite A."
      },
      {
        topic: "Logical Deduction",
        question: "Statements: All bags are pockets. All pockets are boxes. Conclusion: 1. All bags are boxes. 2. Some bags are boxes.",
        option_a: "Only 1 follows", option_b: "Only 2 follows", option_c: "Both 1 and 2 follow", option_d: "Neither follows", correct_option: "C",
        explanation: "Since Bags is subset of Pockets, and Pockets is subset of Boxes: all Bags are inside Boxes (1 follows). Also, since Bags are inside Boxes, the subset of Boxes holding Bags means some Boxes are Bags (2 follows)."
      }
    ]
  },
  {
    section: "English",
    topics: [
      { name: "Synonyms", icon: "📖" },
      { name: "Antonyms", icon: "🔄" },
      { name: "Spotting Errors", icon: "🔍" },
      { name: "Sentence Correction", icon: "✏️" },
      { name: "Ordering of Words", icon: "🗂️" },
      { name: "Completing Statements", icon: "📝" }
    ],
    questions: [
      {
        topic: "Synonyms",
        question: "Choose the synonym for 'INTELLIGENT':",
        option_a: "Dull", option_b: "Smart", option_c: "Slow", option_d: "Ignorant", correct_option: "B",
        explanation: "Smart is the closest synonym for Intelligent."
      },
      {
        topic: "Antonyms",
        question: "Choose the antonym for 'FRAGILE':",
        option_a: "Delicate", option_b: "Sturdy", option_c: "Weak", option_d: "Soft", correct_option: "B",
        explanation: "Fragile means easily broken; its opposite is Sturdy, which means strong and robust."
      },
      {
        topic: "Spotting Errors",
        question: "Find the error in the sentence: 'He don't know the answer to this question.'",
        option_a: "He", option_b: "don't", option_c: "know", option_d: "No error", correct_option: "B",
        explanation: "Subject-verb agreement error. 'He' is singular, so it should be 'He doesn't know' instead of 'He don't know'."
      },
      {
        topic: "Sentence Correction",
        question: "Correct the sentence: 'She is more taller than her sister.'",
        option_a: "She is taller than her sister.", option_b: "She is more tall than her sister.", option_c: "She is tall from her sister.", option_d: "No correction required", correct_option: "A",
        explanation: "Double comparative error. 'Taller' is already comparative, so 'more' should be omitted."
      },
      {
        topic: "Ordering of Words",
        question: "Rearrange: P: 'with keys' Q: 'the dashboard' R: 'fully compiled' S: 'is working'",
        option_a: "P Q R S", option_b: "Q P R S", option_c: "Q R S P", option_d: "Q with keys is working", correct_option: "B",
        explanation: "Sensible ordering connects the nouns: Q -> P -> R -> S."
      },
      {
        topic: "Completing Statements",
        question: "Complete: 'Due to heavy rains, the match had to be ______.'",
        option_a: "called out", option_b: "called off", option_c: "called up", option_d: "called on", correct_option: "B",
        explanation: "'Called off' means cancelled, which fits the context of match cancellation due to weather."
      }
    ]
  }
];

// --- 3. DEFINING recruiter COMPANYS ---
const seedCompanies = [
  { id: "c1", name: "Google", logo_url: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg", description: "Top-tier search engine company focusing on DSA, systems design, and behavioral questions.", difficulty: "Hard", expected_topics: ["Graphs", "Dynamic Programming", "System Design", "Googlyness"], interview_experiences: [{ author: "MCA Student, 2025", role: "Software Engineering Intern", content: "Got 3 technical rounds focusing on tree traversal and graph colorings." }] },
  { id: "c2", name: "Amazon", logo_url: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg", description: "Global e-commerce leader with a strong emphasis on Amazon Leadership Principles and coding speed.", difficulty: "Medium-Hard", expected_topics: ["Arrays & Hashing", "System Design", "Leadership Principles"], interview_experiences: [{ author: "B.Tech Student, 2024", role: "SDE 1", content: "Focused heavily on Leadership Principles like Customer Obsession." }] },
  { id: "c3", name: "Netflix", logo_url: "https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg", description: "Entertainment leader with high-scale microservices, focusing on system concurrency, throughput, and OOP design.", difficulty: "Hard", expected_topics: ["System Design", "Concurrency", "Cache Layers (Redis)"], interview_experiences: [{ author: "M.Tech Student, 2024", role: "Senior Platform SDE", content: "Focused on high throughput stream processing systems. Heavy emphasis on real-world architecture." }] },
  { id: "c4", name: "Microsoft", logo_url: "https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_2012.svg", description: "Global technology veteran focusing on systems development, data structures, and computer science basics.", difficulty: "Medium-Hard", expected_topics: ["Trees", "LinkLists", "SQL Queries"], interview_experiences: [{ author: "B.Tech Student, 2025", role: "SDE Intern", content: "Rounds on double-linked list reversal and binary tree level-order serialization." }] },
  { id: "c5", name: "Meta", logo_url: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg", description: "Social networking giant focusing on algorithm design speed and highly efficient code formatting.", difficulty: "Hard", expected_topics: ["Sliding Window", "Tries", "Dynamic Programming"], interview_experiences: [{ author: "B.Tech Student, 2024", role: "SDE", content: "Very fast-paced rounds. Expected to solve 2 medium problems in 45 minutes." }] },
  { id: "c6", name: "Apple", logo_url: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", description: "Consumer hardware and software ecosystem builder focusing on memory constraints, firmware, and low-level details.", difficulty: "Hard", expected_topics: ["C/C++ Pointer arithmetic", "OS kernels", "Heaps"], interview_experiences: [{ author: "MCA Student, 2024", role: "iOS Framework Engineer", content: "Focused on runtime memory allocations, pointers, and heap complexity." }] },
  { id: "c7", name: "TCS", logo_url: "https://upload.wikimedia.org/wikipedia/commons/b/b1/Tata_Consultancy_Services_Logo.svg", description: "Indian IT consulting giant focusing on logical capabilities, basic coding, and clear SQL query structures.", difficulty: "Easy-Medium", expected_topics: ["Strings", "Basic Math", "DBMS Fundamentals"], interview_experiences: [{ author: "B.Tech Student, 2024", role: "TCS Ninja/Digital", content: "Aptitude and basic coding rounds (sorting strings). Very conversational interviews." }] },
  { id: "c8", name: "Infosys", logo_url: "https://upload.wikimedia.org/wikipedia/commons/9/90/Infosys_logo.svg", description: "Service leader evaluating foundational coding patterns, clean presentation, and quantitative aptitude.", difficulty: "Easy-Medium", expected_topics: ["Basic Algorithms", "SQL Joins", "Reasoning"], interview_experiences: [{ author: "MCA Student, 2025", role: "System Engineer", content: "Logical reasoning tests followed by general programming questions." }] },
  { id: "c9", name: "Wipro", logo_url: "https://upload.wikimedia.org/wikipedia/commons/a/a2/Wipro_Logo_New.svg", description: "Global services player testing programming fundamentals, OOP concepts, and SQL aggregation.", difficulty: "Easy", expected_topics: ["OOP concepts", "Basic Arrays", "Pointers"], interview_experiences: [{ author: "B.Tech Student, 2024", role: "Project Engineer", content: "Coding round was simple: reverse an array. Technical interview focused on OOPs concepts." }] }
];

// --- 4. EXECUTING AUTO SEED OR UPDATE ---
export async function seedPlacementDatabase() {
  console.log("--> Initializing Database Seeding Operations...");

  try {
    let mockDb = {};
    if (fs.existsSync(MOCK_DB_FILE)) {
      const data = fs.readFileSync(MOCK_DB_FILE, 'utf-8');
      mockDb = JSON.parse(data);
      if (
        Array.isArray(mockDb.coding_questions) && mockDb.coding_questions.length >= 50 &&
        Array.isArray(mockDb.aptitude_questions) && mockDb.aptitude_questions.length >= 50 &&
        Array.isArray(mockDb.companies) && mockDb.companies.length > 0
      ) {
        console.log("--> Mock DB already seeded. Skipping redundant startup write.");
        return;
      }
    } else {
      mockDb = {
        users: [],
        resumes: [],
        interview_history: [],
        coding_questions: [],
        coding_history: [],
        aptitude_questions: [],
        aptitude_history: [],
        certificates: [],
        leaderboard: [],
        roadmaps: [],
        companies: [],
        feedback: [],
        blogs: []
      };
    }

    // A. Seed 100 Coding Questions
    const generatedCodingQuestions = [];
    let qCounter = 1;
    codingCategories.forEach((catObj) => {
      catObj.questions.forEach((qObj) => {
        const id = `q${qCounter}`;
        const boilerplateJs = `function ${qObj.title.replace(/\s+/g, '')}(arg) {\n    // Write your code here\n    return arg;\n}`;
        const boilerplatePy = `def ${qObj.title.toLowerCase().replace(/\s+/g, '_')}(arg):\n    # Write your code here\n    return arg`;
        const boilerplateCpp = `class Solution {\npublic:\n    int ${qObj.title.replace(/\s+/g, '')}(int arg) {\n        // Write your code here\n        return arg;\n    }\n};`;
        const boilerplateJava = `class Solution {\n    public int ${qObj.title.replace(/\s+/g, '')}(int arg) {\n        // Write your code here\n        return arg;\n    }\n}`;

        generatedCodingQuestions.push({
          id,
          title: qObj.title,
          description: `${qObj.desc}\n\n### Constraints:\n- 1 <= nums.length <= 10^4\n- -10^9 <= nums[i] <= 10^9\n\n### Examples:\n- **Input**: [2,7,11,15]\n- **Output**: Output representation`,
          difficulty: qObj.difficulty,
          category: catObj.category,
          base_code: {
            javascript: boilerplateJs,
            python: boilerplatePy,
            cpp: boilerplateCpp,
            java: boilerplateJava
          },
          test_cases: [
            { input: "[1, 2, 3]", output: "[1, 2, 3]", is_hidden: false },
            { input: "[4, 5, 6]", output: "[4, 5, 6]", is_hidden: true }
          ]
        });
        qCounter++;
      });
    });

    mockDb.coding_questions = generatedCodingQuestions;
    console.log(`✅ Seeded ${generatedCodingQuestions.length} Coding Questions.`);

    // B. Seed All Aptitude Questions (Partitioned by topic)
    const generatedAptQuestions = [];
    let aCounter = 1;
    
    // Group 1: Quantitative questions
    const quantMap = aptitudeTopics.find(t => t.section === "Quantitative");
    // Group 2: Reasoning questions
    const reasonMap = aptitudeTopics.find(t => t.section === "Reasoning");
    // Group 3: English questions
    const englishMap = aptitudeTopics.find(t => t.section === "English");

    // Add explicit question lists
    const allScrapedQuestions = [
      ...quantMap.questions,
      ...reasonMap.questions,
      ...englishMap.questions
    ];

    const allTopicsFlattened = [
      ...quantMap.topics.map(t => ({ name: t.name, section: "Quantitative" })),
      ...reasonMap.topics.map(t => ({ name: t.name, section: "Reasoning" })),
      ...englishMap.topics.map(t => ({ name: t.name, section: "English" }))
    ];

    allTopicsFlattened.forEach(topicObj => {
      // Find if we have a predefined question
      const matches = allScrapedQuestions.filter(q => q.topic === topicObj.name);
      
      matches.forEach(m => {
        generatedAptQuestions.push({
          id: `a${aCounter++}`,
          question: m.question,
          option_a: m.option_a,
          option_b: m.option_b,
          option_c: m.option_c,
          option_d: m.option_d,
          correct_option: m.correct_option,
          section: topicObj.section,
          topic: topicObj.name,
          explanation: m.explanation
        });
      });

      const currentTopicCount = matches.length;
      for (let i = currentTopicCount + 1; i <= 30; i++) {
        let questionText = '';
        let optA = '', optB = '', optC = '', optD = '';
        let correctOpt = 'A';
        let explanationText = '';

        if (topicObj.section === "Quantitative") {
          if (topicObj.name === "Time and Work") {
            const valA = 5 + i;
            const valB = valA * 2;
            const combinedVal = Math.round((valA * valB) / (valA + valB) * 10) / 10;
            questionText = `If A can complete a task in ${valA} days and B can do the same task in ${valB} days, how many days will they take to finish it working together?`;
            optA = `${combinedVal} days`;
            optB = `${combinedVal + 2} days`;
            optC = `${combinedVal - 1} days`;
            optD = `${combinedVal + 3} days`;
            correctOpt = 'A';
            explanationText = `Together 1 day's work = 1/${valA} + 1/${valB} = ${(valA+valB)}/${valA*valB}. Thus, total days taken = ${valA*valB}/${(valA+valB)} = ${combinedVal} days.`;
          } else if (topicObj.name === "Time and Distance") {
            const speed = 40 + i * 2;
            const hours = 2 + (i % 3);
            const dist = speed * hours;
            questionText = `A train covers a distance of ${dist} km at a constant speed in ${hours} hours. What is the average speed of the train?`;
            optA = `${speed - 10} km/h`;
            optB = `${speed} km/h`;
            optC = `${speed + 15} km/h`;
            optD = `${speed + 5} km/h`;
            correctOpt = 'B';
            explanationText = `Speed = Distance / Time = ${dist} km / ${hours} hours = ${speed} km/h.`;
          } else if (topicObj.name === "Problems on Trains") {
            const length = 100 + i * 10;
            const speedKmh = 36 + (i % 5) * 18;
            const speedMs = speedKmh * 5 / 18;
            const timeSec = Math.round((length / speedMs) * 10) / 10;
            questionText = `How many seconds will a train of length ${length} meters take to cross a signal post if its speed is ${speedKmh} km/h?`;
            optA = `${timeSec + 4} seconds`;
            optB = `${timeSec - 2} seconds`;
            optC = `${timeSec} seconds`;
            optD = `${timeSec + 1.5} seconds`;
            correctOpt = 'C';
            explanationText = `Speed in m/s = ${speedKmh} * 5/18 = ${speedMs} m/s. Time to cross post = Length / Speed = ${length} / ${speedMs} = ${timeSec} seconds.`;
          } else if (topicObj.name === "Simple Interest") {
            const principal = 1000 + i * 500;
            const rate = 5 + (i % 6);
            const years = 2 + (i % 3);
            const si = (principal * rate * years) / 100;
            questionText = `Calculate the Simple Interest on a principal sum of Rs. ${principal} at an annual interest rate of ${rate}% for a period of ${years} years.`;
            optA = `Rs. ${si - 50}`;
            optB = `Rs. ${si + 100}`;
            optC = `Rs. ${si + 25}`;
            optD = `Rs. ${si}`;
            correctOpt = 'D';
            explanationText = `Simple Interest = (P * R * T) / 100 = (${principal} * ${rate} * ${years}) / 100 = Rs. ${si}.`;
          } else if (topicObj.name === "Compound Interest") {
            const principal = 5000 + i * 1000;
            const rate = 10;
            const years = 2;
            const amount = Math.round(principal * Math.pow(1 + rate/100, years));
            const ci = amount - principal;
            questionText = `What is the compound interest accrued on Rs. ${principal} at a rate of ${rate}% per annum for ${years} years, compounded annually?`;
            optA = `Rs. ${ci}`;
            optB = `Rs. ${ci + 150}`;
            optC = `Rs. ${ci - 100}`;
            optD = `Rs. ${ci + 300}`;
            correctOpt = 'A';
            explanationText = `Amount = P * (1 + R/100)^T = ${principal} * (1.10)^2 = Rs. ${amount}. Compound Interest = Amount - Principal = ${amount} - ${principal} = Rs. ${ci}.`;
          } else if (topicObj.name === "Profit and Loss") {
            const cp = 200 + i * 10;
            const profitPct = 10 + (i % 5) * 5;
            const sp = cp + (cp * profitPct) / 100;
            questionText = `An item is purchased for Rs. ${cp} and sold to obtain a profit of ${profitPct}%. What is the selling price of the item?`;
            optA = `Rs. ${sp - 15}`;
            optB = `Rs. ${sp}`;
            optC = `Rs. ${sp + 20}`;
            optD = `Rs. ${sp + 10}`;
            correctOpt = 'B';
            explanationText = `Selling Price = Cost Price * (1 + Profit%/100) = ${cp} * (1 + ${profitPct}/100) = Rs. ${sp}.`;
          } else if (topicObj.name === "Average") {
            const n1 = 10 + i, n2 = 20 + i, n3 = 30 + i, n4 = 40 + i, n5 = 50 + i;
            const avg = (n1 + n2 + n3 + n4 + n5) / 5;
            questionText = `What is the average of the following set of five numbers: ${n1}, ${n2}, ${n3}, ${n4}, and ${n5}?`;
            optA = `${avg - 4}`;
            optB = `${avg + 2}`;
            optC = `${avg}`;
            optD = `${avg - 1}`;
            correctOpt = 'C';
            explanationText = `Average = Sum of terms / Number of terms = (${n1} + ${n2} + ${n3} + ${n4} + ${n5}) / 5 = ${avg}.`;
          } else if (topicObj.name === "Percentage") {
            const num = 100 + i * 20;
            const pct = 5 + (i % 10) * 5;
            const val = (num * pct) / 100;
            questionText = `What is ${pct}% of the number ${num}?`;
            optA = `${val - 5}`;
            optB = `${val + 10}`;
            optC = `${val - 2.5}`;
            optD = `${val}`;
            correctOpt = 'D';
            explanationText = `Result = (Percentage / 100) * Number = (${pct} / 100) * ${num} = ${val}.`;
          } else if (topicObj.name === "Ratio and Proportion") {
            const ratioA = 2, ratioB = 3;
            const mult = 10 + i * 5;
            const total = (ratioA + ratioB) * mult;
            const shareA = ratioA * mult;
            questionText = `Divide Rs. ${total} between A and B in the ratio of ${ratioA}:${ratioB}. What is A's share?`;
            optA = `Rs. ${shareA}`;
            optB = `Rs. ${total - shareA}`;
            optC = `Rs. ${shareA + 20}`;
            optD = `Rs. ${shareA - 10}`;
            correctOpt = 'A';
            explanationText = `Total parts = ${ratioA} + ${ratioB} = 5. Value of 1 part = ${total} / 5 = ${mult}. A's share = ${ratioA} parts * ${mult} = Rs. ${shareA}.`;
          } else if (topicObj.name === "Partnership") {
            const investA = 1000 + i * 100;
            const investB = investA * 2;
            const totalProfit = 3000 + i * 300;
            const shareA = Math.round(totalProfit * (investA / (investA + investB)));
            questionText = `A and B enter into a partnership investing Rs. ${investA} and Rs. ${investB} respectively. If the total annual profit is Rs. ${totalProfit}, find A's share of the profit.`;
            optA = `Rs. ${shareA + 100}`;
            optB = `Rs. ${shareA}`;
            optC = `Rs. ${totalProfit - shareA}`;
            optD = `Rs. ${shareA - 50}`;
            correctOpt = 'B';
            explanationText = `Ratio of investments = ${investA}:${investB} = 1:2. A's profit share = 1/3 of total profit = Rs. ${shareA}.`;
          } else if (topicObj.name === "Permutations") {
            const val = 3 + (i % 4);
            let fact = 1;
            for (let k = 1; k <= val; k++) fact *= k;
            questionText = `In how many different ways can the letters of a word of length ${val} containing unique letters be arranged?`;
            optA = `${fact - 12}`;
            optB = `${fact + 48}`;
            optC = `${fact}`;
            optD = `${fact / 2}`;
            correctOpt = 'C';
            explanationText = `Number of unique arrangements for ${val} distinct letters = ${val}! = ${fact} ways.`;
          } else {
            const favorable = 1 + (i % 6);
            const probPct = Math.round((favorable / 6) * 100);
            questionText = `If a fair 6-sided die is rolled, what is the probability of rolling a number less than or equal to ${favorable}? (Rounded to nearest percentage)`;
            optA = `${probPct - 5}%`;
            optB = `${probPct + 10}%`;
            optC = `${probPct - 15}%`;
            optD = `${probPct}%`;
            correctOpt = 'D';
            explanationText = `Favorable outcomes = {1, ..., ${favorable}} = ${favorable}. Total outcomes = 6. Probability = ${favorable}/6 = ${probPct}%.`;
          }
        } else if (topicObj.section === "Reasoning") {
          if (topicObj.name === "Number Series") {
            const start = i;
            const diff = 3 + (i % 5);
            const series = [start, start + diff, start + diff * 2, start + diff * 3];
            const next = start + diff * 4;
            questionText = `Find the next number in the following number series: ${series.join(', ')}, ...`;
            optA = `${next}`;
            optB = `${next + diff}`;
            optC = `${next - 2}`;
            optD = `${next + 5}`;
            correctOpt = 'A';
            explanationText = `This is an arithmetic progression with a common difference of +${diff}. The next term is ${series[3]} + ${diff} = ${next}.`;
          } else if (topicObj.name === "Letter Series") {
            const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            const index = i % 15;
            const ch1 = alphabet[index], ch2 = alphabet[index + 2], ch3 = alphabet[index + 4];
            const nextCh = alphabet[index + 6];
            questionText = `What letter comes next in the alphabetical series: ${ch1}, ${ch2}, ${ch3}, ____?`;
            optA = `${alphabet[index + 5]}`;
            optB = `${nextCh}`;
            optC = `${alphabet[index + 8]}`;
            optD = `${alphabet[index + 7]}`;
            correctOpt = 'B';
            explanationText = `The letters skip one alphabet character between steps: ${ch1} (+2) -> ${ch2} (+2) -> ${ch3} (+2) -> ${nextCh}.`;
          } else if (topicObj.name === "Verbal Classification") {
            const words = [
              { list: ["Leopard", "Panther", "Tiger", "Eagle"], odd: "Eagle", exp: "Eagle is a bird, while others are feline mammals." },
              { list: ["Rectangle", "Triangle", "Circle", "Cube"], odd: "Cube", exp: "Cube is a 3D shape, others are 2D shapes." },
              { list: ["Iron", "Copper", "Gold", "Oxygen"], odd: "Oxygen", exp: "Oxygen is a gas element, while others are metals." }
            ];
            const wObj = words[i % words.length];
            questionText = `Identify the word that does NOT belong to the group with others: ${wObj.list.join(', ')}.`;
            optA = wObj.list[0];
            optB = wObj.list[1];
            optC = wObj.list[3];
            optD = wObj.list[2];
            correctOpt = wObj.list[3] === wObj.odd ? 'C' : wObj.list[0] === wObj.odd ? 'A' : wObj.list[1] === wObj.odd ? 'B' : 'D';
            explanationText = wObj.exp;
          } else if (topicObj.name === "Analogies") {
            const analogiesList = [
              { q: "Doctor is to Patient as Teacher is to:", a: "Student", b: "School", c: "Class", d: "Book", exp: "A Doctor treats a Patient; a Teacher educates a Student." },
              { q: "Key is to Lock as Password is to:", a: "Folder", b: "Login", c: "Computer", d: "Account", exp: "A Key unlocks a Lock; a Password unlocks an Account." }
            ];
            const aObj = analogiesList[i % analogiesList.length];
            questionText = aObj.q;
            optA = aObj.a;
            optB = aObj.b;
            optC = aObj.c;
            optD = aObj.d;
            correctOpt = 'A';
            explanationText = aObj.exp;
          } else if (topicObj.name === "Logical Games") {
            questionText = `Four runners P, Q, R, and S run a race. P finishes before Q. R finishes after S. S finishes before P. Who won the race?`;
            optA = "P";
            optB = "S";
            optC = "R";
            optD = "Q";
            correctOpt = 'B';
            explanationText = `From statements: P is before Q (P > Q). R is after S (S > R). S is before P (S > P). Combining gives: S > P > Q and S > R. Hence, S won.`;
          } else {
            questionText = `Statements: All apples are red. All red things are sweet. Conclusion: 1. All apples are sweet. 2. Some apples are sweet.`;
            optA = "Only 1 follows";
            optB = "Only 2 follows";
            optC = "Neither follows";
            optD = "Both 1 and 2 follow";
            correctOpt = 'D';
            explanationText = `Apples is a subset of Red, which is a subset of Sweet. Hence, all apples are sweet. Thus, both conclusions follow.`;
          }
        } else {
          if (topicObj.name === "Synonyms") {
            const list = [
              { word: "ABANDON", syn: "Desert", opts: ["Desert", "Keep", "Cherish", "Join"], exp: "Abandon means to leave or desert." },
              { word: "BENEFICIAL", syn: "Helpful", opts: ["Harmful", "Helpful", "Useless", "Negative"], exp: "Beneficial means favorable or helpful." }
            ];
            const item = list[i % list.length];
            questionText = `Choose the word which is closest in meaning (synonym) to the word: '${item.word}'.`;
            optA = item.opts[0];
            optB = item.opts[1];
            optC = item.opts[2];
            optD = item.opts[3];
            correctOpt = item.opts[0] === item.syn ? 'A' : item.opts[1] === item.syn ? 'B' : item.opts[2] === item.syn ? 'C' : 'D';
            explanationText = item.exp;
          } else if (topicObj.name === "Antonyms") {
            const list = [
              { word: "AMATEUR", ant: "Professional", opts: ["Novice", "Professional", "Learner", "Beginner"], exp: "Amateur refers to a non-professional; its antonym is Professional." },
              { word: "HASTY", ant: "Cautious", opts: ["Cautious", "Quick", "Hurried", "Fast"], exp: "Hasty means quick or rushed; its antonym is Cautious." }
            ];
            const item = list[i % list.length];
            questionText = `Choose the word which is opposite in meaning (antonym) to the word: '${item.word}'.`;
            optA = item.opts[0];
            optB = item.opts[1];
            optC = item.opts[2];
            optD = item.opts[3];
            correctOpt = item.opts[0] === item.ant ? 'A' : item.opts[1] === item.ant ? 'B' : item.opts[2] === item.ant ? 'C' : 'D';
            explanationText = item.exp;
          } else if (topicObj.name === "Spotting Errors") {
            questionText = `Identify the grammatically incorrect section of the sentence: 'She have (A) gone to (B) the market (C) yesterday (D).'`;
            optA = "She have";
            optB = "gone to";
            optC = "the market";
            optD = "yesterday";
            correctOpt = 'A';
            explanationText = `Singular subject 'She' takes 'has' (or 'went' for yesterday's past event) instead of plural 'have'.`;
          } else if (topicObj.name === "Sentence Correction") {
            questionText = `Correct the underlined portion: 'Each of the students *have completed* their homework.'`;
            optA = "has completed";
            optB = "have completed";
            optC = "are completing";
            optD = "is complete";
            correctOpt = 'A';
            explanationText = `'Each' is a singular pronoun and takes a singular verb: 'Each of the students has completed'.`;
          } else if (topicObj.name === "Ordering of Words") {
            questionText = `Rearrange the parts P: 'the report', Q: 'he wrote', R: 'carefully', S: 'yesterday' to make a meaningful sentence.`;
            optA = "Q P R S";
            optB = "P Q R S";
            optC = "R S P Q";
            optD = "S P Q R";
            correctOpt = 'A';
            explanationText = `The logical ordering of subject-verb-object-adverb is Q (he wrote) -> P (the report) -> R (carefully) -> S (yesterday).`;
          } else {
            questionText = `Complete the sentence: 'The team succeeded ______ their hard work and dedication.'`;
            optA = "because of";
            optB = "due to";
            optC = "in spite of";
            optD = "by way of";
            correctOpt = 'A';
            explanationText = `'Because of' correctly attributes the reason for the success.`;
          }
        }

        generatedAptQuestions.push({
          id: `a${aCounter++}`,
          question: questionText,
          option_a: optA,
          option_b: optB,
          option_c: optC,
          option_d: optD,
          correct_option: correctOpt,
          section: topicObj.section,
          topic: topicObj.name,
          explanation: explanationText
        });
      }
    });

    mockDb.aptitude_questions = generatedAptQuestions;
    console.log(`✅ Seeded ${generatedAptQuestions.length} Aptitude Questions across 24 IndiaBIX topics.`);

    // C. Seed Recruiters
    mockDb.companies = seedCompanies;
    console.log(`✅ Seeded ${seedCompanies.length} Recruiter Profiles.`);

    // Write back mock db file
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(mockDb, null, 2), 'utf-8');
    console.log("*** Auto-Seeding Operations Completed Successfully. ***");

  } catch (err) {
    console.error("❌ Failed to run database auto-seeding:", err.message);
  }
}
