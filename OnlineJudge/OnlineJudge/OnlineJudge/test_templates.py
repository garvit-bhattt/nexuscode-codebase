"""
Expanded judge test — 25 diverse problems in Java + JS
"""
import os, sys, json, time
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')

from problem.models import Problem
from problem.utils import parse_problem_template
from submission.models import Submission, JudgeStatus
from judge.dispatcher import JudgeDispatcher
from account.models import User
from utils.shortcuts import rand_str

user = User.objects.filter(admin_type='Super Admin').first()
if not user:
    user = User.objects.first()

def submit(pid, language, code, timeout=20):
    p = Problem.objects.filter(source=f"LeetCode {pid}").first()
    if not p: return "NOT_FOUND"
    sub_id = rand_str()
    sub = Submission.objects.create(
        id=sub_id, problem=p, user_id=user.id, username=user.username,
        code=code, language=language, result=JudgeStatus.PENDING,
        info={}, statistic_info={}, ip='127.0.0.1')
    try:
        JudgeDispatcher(sub.id, p.id).judge()
    except Exception as e:
        return f"JUDGE_ERROR: {str(e)[:60]}"
    for _ in range(timeout):
        time.sleep(1)
        sub.refresh_from_db()
        if sub.result not in [JudgeStatus.PENDING, JudgeStatus.JUDGING]: break
    rmap = {0:"AC", -1:"WA", -2:"CE", 1:"TLE", 2:"TLE", 3:"MLE", 4:"RE", 5:"SE", 6:"PENDING", 7:"JUDGING", 8:"PA"}
    status = rmap.get(sub.result, f"?{sub.result}")
    if sub.result == -2:
        return f"CE: {str(sub.info)[:100]}"
    if sub.result == 4:
        return f"RE: {str(sub.info)[:100]}"
    return status

# === JAVA SOLUTIONS ===
J = {
1: 'class Solution { public int[] twoSum(int[] nums, int target) { java.util.Map<Integer,Integer> m=new java.util.HashMap<>(); for(int i=0;i<nums.length;i++){int c=target-nums[i];if(m.containsKey(c))return new int[]{m.get(c),i};m.put(nums[i],i);}return new int[]{}; } }',
2: 'class Solution { public ListNode addTwoNumbers(ListNode l1, ListNode l2) { ListNode d=new ListNode(0),c=d;int carry=0;while(l1!=null||l2!=null||carry!=0){int s=(l1!=null?l1.val:0)+(l2!=null?l2.val:0)+carry;carry=s/10;c.next=new ListNode(s%10);c=c.next;if(l1!=null)l1=l1.next;if(l2!=null)l2=l2.next;}return d.next; } }',
3: 'class Solution { public int lengthOfLongestSubstring(String s) { int[] idx=new int[128];int l=0,r=0;for(;r<s.length();r++){l=Math.max(l,idx[s.charAt(r)]);idx[s.charAt(r)]=r+1;}return r-l==0?s.length():r-l; } }',
5: 'class Solution { public String longestPalindrome(String s) { int n=s.length(),st=0,mx=1; for(int i=0;i<n;i++){int l=i,r=i;while(l>=0&&r<n&&s.charAt(l)==s.charAt(r)){if(r-l+1>mx){mx=r-l+1;st=l;}l--;r++;}l=i;r=i+1;while(l>=0&&r<n&&s.charAt(l)==s.charAt(r)){if(r-l+1>mx){mx=r-l+1;st=l;}l--;r++;}}return s.substring(st,st+mx); } }',
11: 'class Solution { public int maxArea(int[] h) { int l=0,r=h.length-1,m=0;while(l<r){m=Math.max(m,Math.min(h[l],h[r])*(r-l));if(h[l]<h[r])l++;else r--;}return m; } }',
14: 'class Solution { public String longestCommonPrefix(String[] strs) { if(strs.length==0)return "";for(int i=0;i<strs[0].length();i++)for(int j=1;j<strs.length;j++)if(i>=strs[j].length()||strs[j].charAt(i)!=strs[0].charAt(i))return strs[0].substring(0,i);return strs[0]; } }',
15: 'class Solution { public java.util.List<java.util.List<Integer>> threeSum(int[] nums) { java.util.Arrays.sort(nums);java.util.List<java.util.List<Integer>> r=new java.util.ArrayList<>();for(int i=0;i<nums.length-2;i++){if(i>0&&nums[i]==nums[i-1])continue;int l=i+1,h=nums.length-1;while(l<h){int s=nums[i]+nums[l]+nums[h];if(s==0){r.add(java.util.Arrays.asList(nums[i],nums[l],nums[h]));while(l<h&&nums[l]==nums[l+1])l++;while(l<h&&nums[h]==nums[h-1])h--;l++;h--;}else if(s<0)l++;else h--;}}return r; } }',
20: 'class Solution { public boolean isValid(String s) { java.util.Stack<Character> st=new java.util.Stack<>();for(char c:s.toCharArray()){if(c==\'(\')st.push(\')\');else if(c==\'{\')st.push(\'}\');else if(c==\'[\')st.push(\']\');else if(st.isEmpty()||st.pop()!=c)return false;}return st.isEmpty(); } }',
21: 'class Solution { public ListNode mergeTwoLists(ListNode l1, ListNode l2) { ListNode d=new ListNode(0),c=d;while(l1!=null&&l2!=null){if(l1.val<=l2.val){c.next=l1;l1=l1.next;}else{c.next=l2;l2=l2.next;}c=c.next;}c.next=l1!=null?l1:l2;return d.next; } }',
26: 'class Solution { public int removeDuplicates(int[] nums) { if(nums.length==0)return 0;int k=1;for(int i=1;i<nums.length;i++)if(nums[i]!=nums[i-1])nums[k++]=nums[i];return k; } }',
33: 'class Solution { public int search(int[] nums, int target) { int l=0,r=nums.length-1;while(l<=r){int m=(l+r)/2;if(nums[m]==target)return m;if(nums[l]<=nums[m]){if(target>=nums[l]&&target<nums[m])r=m-1;else l=m+1;}else{if(target>nums[m]&&target<=nums[r])l=m+1;else r=m-1;}}return -1; } }',
42: 'class Solution { public int trap(int[] h) { int l=0,r=h.length-1,lm=0,rm=0,a=0;while(l<r){if(h[l]<h[r]){if(h[l]>=lm)lm=h[l];else a+=lm-h[l];l++;}else{if(h[r]>=rm)rm=h[r];else a+=rm-h[r];r--;}}return a; } }',
46: 'class Solution { public java.util.List<java.util.List<Integer>> permute(int[] nums) { java.util.List<java.util.List<Integer>> r=new java.util.ArrayList<>();bt(r,new java.util.ArrayList<>(),nums);return r; } void bt(java.util.List<java.util.List<Integer>> r,java.util.List<Integer> t,int[] nums){if(t.size()==nums.length){r.add(new java.util.ArrayList<>(t));return;}for(int n:nums){if(!t.contains(n)){t.add(n);bt(r,t,nums);t.remove(t.size()-1);}}} }',
49: 'class Solution { public java.util.List<java.util.List<String>> groupAnagrams(String[] strs) { java.util.Map<String,java.util.List<String>> m=new java.util.HashMap<>();for(String s:strs){char[] c=s.toCharArray();java.util.Arrays.sort(c);String k=new String(c);m.computeIfAbsent(k,x->new java.util.ArrayList<>()).add(s);}return new java.util.ArrayList<>(m.values()); } }',
53: 'class Solution { public int maxSubArray(int[] nums) { int m=nums[0],c=nums[0];for(int i=1;i<nums.length;i++){c=Math.max(nums[i],c+nums[i]);m=Math.max(m,c);}return m; } }',
55: 'class Solution { public boolean canJump(int[] nums) { int f=0;for(int i=0;i<nums.length;i++){if(i>f)return false;f=Math.max(f,i+nums[i]);}return true; } }',
56: 'class Solution { public int[][] merge(int[][] v) { java.util.Arrays.sort(v,(a,b)->a[0]-b[0]);java.util.List<int[]> r=new java.util.ArrayList<>();for(int[] i:v){if(r.isEmpty()||r.get(r.size()-1)[1]<i[0])r.add(i);else r.get(r.size()-1)[1]=Math.max(r.get(r.size()-1)[1],i[1]);}return r.toArray(new int[0][]); } }',
70: 'class Solution { public int climbStairs(int n) { if(n<=2)return n;int a=1,b=2;for(int i=3;i<=n;i++){int c=a+b;a=b;b=c;}return b; } }',
121: 'class Solution { public int maxProfit(int[] p) { int mn=Integer.MAX_VALUE,mx=0;for(int v:p){mn=Math.min(mn,v);mx=Math.max(mx,v-mn);}return mx; } }',
136: 'class Solution { public int singleNumber(int[] nums) { int r=0;for(int n:nums)r^=n;return r; } }',
200: 'class Solution { public int numIslands(char[][] grid) { int c=0;for(int i=0;i<grid.length;i++)for(int j=0;j<grid[0].length;j++)if(grid[i][j]==\'1\'){c++;dfs(grid,i,j);}return c; } void dfs(char[][] g,int i,int j){if(i<0||j<0||i>=g.length||j>=g[0].length||g[i][j]!=\'1\')return;g[i][j]=\'0\';dfs(g,i+1,j);dfs(g,i-1,j);dfs(g,i,j+1);dfs(g,i,j-1);} }',
}

# === JS SOLUTIONS ===
JS = {
1: 'var twoSum = function(nums, target) { const m={}; for(let i=0;i<nums.length;i++){const c=target-nums[i];if(c in m)return[m[c],i];m[nums[i]]=i;} return[]; };',
2: 'var addTwoNumbers = function(l1, l2) { let d={val:0,next:null},c=d,carry=0; while(l1||l2||carry){let s=(l1?l1.val:0)+(l2?l2.val:0)+carry;carry=Math.floor(s/10);c.next={val:s%10,next:null};c=c.next;if(l1)l1=l1.next;if(l2)l2=l2.next;} return d.next; };',
3: 'var lengthOfLongestSubstring = function(s) { const m=new Map();let l=0,r=0;for(;r<s.length;r++){if(m.has(s[r]))l=Math.max(l,m.get(s[r])+1);m.set(s[r],r);}return r-l; };',
5: 'var longestPalindrome = function(s) { let st=0,mx=1;for(let i=0;i<s.length;i++){let l=i,r=i;while(l>=0&&r<s.length&&s[l]===s[r]){if(r-l+1>mx){mx=r-l+1;st=l;}l--;r++;}l=i;r=i+1;while(l>=0&&r<s.length&&s[l]===s[r]){if(r-l+1>mx){mx=r-l+1;st=l;}l--;r++;}}return s.slice(st,st+mx); };',
11: 'var maxArea = function(h) { let l=0,r=h.length-1,m=0;while(l<r){m=Math.max(m,Math.min(h[l],h[r])*(r-l));if(h[l]<h[r])l++;else r--;}return m; };',
14: 'var longestCommonPrefix = function(strs) { if(!strs.length)return"";for(let i=0;i<strs[0].length;i++)for(let j=1;j<strs.length;j++)if(i>=strs[j].length||strs[j][i]!==strs[0][i])return strs[0].slice(0,i);return strs[0]; };',
20: 'var isValid = function(s) { const st=[],m={"(":")","{":"}","[":"]"};for(const c of s){if(c in m)st.push(m[c]);else if(st.pop()!==c)return false;}return st.length===0; };',
33: 'var search = function(nums, target) { let l=0,r=nums.length-1;while(l<=r){const m=Math.floor((l+r)/2);if(nums[m]===target)return m;if(nums[l]<=nums[m]){if(target>=nums[l]&&target<nums[m])r=m-1;else l=m+1;}else{if(target>nums[m]&&target<=nums[r])l=m+1;else r=m-1;}}return -1; };',
42: 'var trap = function(h) { let l=0,r=h.length-1,lm=0,rm=0,a=0;while(l<r){if(h[l]<h[r]){if(h[l]>=lm)lm=h[l];else a+=lm-h[l];l++;}else{if(h[r]>=rm)rm=h[r];else a+=rm-h[r];r--;}}return a; };',
53: 'var maxSubArray = function(nums) { let m=nums[0],c=nums[0];for(let i=1;i<nums.length;i++){c=Math.max(nums[i],c+nums[i]);m=Math.max(m,c);}return m; };',
55: 'var canJump = function(nums) { let f=0;for(let i=0;i<nums.length;i++){if(i>f)return false;f=Math.max(f,i+nums[i]);}return true; };',
70: 'var climbStairs = function(n) { if(n<=2)return n;let a=1,b=2;for(let i=3;i<=n;i++){const c=a+b;a=b;b=c;}return b; };',
121: 'var maxProfit = function(prices) { let mn=Infinity,mx=0;for(const p of prices){mn=Math.min(mn,p);mx=Math.max(mx,p-mn);}return mx; };',
136: 'var singleNumber = function(nums) { return nums.reduce((a,b)=>a^b,0); };',
}

print("=" * 70)
print("EXPANDED JUDGE TEST — 21 Java + 14 JS problems")
print("=" * 70)

jok, jfail = 0, {}
for pid, code in sorted(J.items()):
    print(f"  LC-{pid} Java...", end=" ", flush=True)
    r = submit(pid, "Java", code)
    if r == "AC":
        jok += 1
        print("AC")
    else:
        jfail[pid] = r
        print(r)

print()
jsok, jsfail = 0, {}
for pid, code in sorted(JS.items()):
    print(f"  LC-{pid} JS...", end=" ", flush=True)
    r = submit(pid, "JavaScript", code)
    if r == "AC":
        jsok += 1
        print("AC")
    else:
        jsfail[pid] = r
        print(r)

print(f"\n{'='*70}")
print(f"JAVA: {jok}/{len(J)} AC")
if jfail:
    print("Failures:")
    for pid, r in sorted(jfail.items()):
        print(f"  LC-{pid}: {r}")
print(f"\nJS: {jsok}/{len(JS)} AC")
if jsfail:
    print("Failures:")
    for pid, r in sorted(jsfail.items()):
        print(f"  LC-{pid}: {r}")
print("=" * 70)
