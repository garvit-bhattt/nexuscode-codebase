#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <sstream>
using namespace std;
int main() {
    string line = "nums = [-1,0,1,2,-1,-4]";
    vector<int> nums;
    size_t nums_start = line.find("nums");
    if (nums_start != string::npos) {
        size_t nums_v_start = line.find("[", nums_start);
        size_t nums_v_end = line.find("]", nums_v_start);
        if (nums_v_start != string::npos && nums_v_end != string::npos) {
            string content = line.substr(nums_v_start + 1, nums_v_end - nums_v_start - 1);
            for (char &c : content) if (c == ",") c = " ";
            stringstream ss(content);
            int n;
            while (ss >> n) nums.push_back(n);
        }
    }
    cout << "Size: " << nums.size() << endl;
    for (int x : nums) cout << x << " ";
    cout << endl;
    return 0;
}
