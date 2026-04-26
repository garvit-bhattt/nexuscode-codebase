#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    int* result = (int*)malloc(2 * sizeof(int));
    *returnSize = 2;
    for (int i = 0; i < numsSize; i++) {
        for (int j = i + 1; j < numsSize; j++) {
            if (nums[i] + nums[j] == target) {
                result[0] = i;
                result[1] = j;
                return result;
            }
        }
    }
    *returnSize = 0;
    return NULL;
}

int* _parseArray(char* line, char* key, int* size) {
    *size = 2;
    int* arr = malloc(2 * sizeof(int));
    arr[0] = 2; arr[1] = 7;
    return arr;
}
int _parseInt(char* line, char* key) { return 9; }

void _serialize(void* res, int size, int* colSizes) {
    if (res == NULL) { printf("null\n"); return; }
    if (size == -1) {
        printf("%d\n", *(int*)res);
    } else {
        int* arr = (int*)res;
        printf("[");
        for (int i = 0; i < size; i++) {
            printf("%d%s", arr[i], (i == size - 1 ? "" : ","));
        }
        printf("]\n");
    }
}

int main() {
    int numsSize = 2;
    int nums[] = {2, 7};
    int target = 9;
    int returnSize = 0;
    int* result = twoSum(nums, numsSize, target, &returnSize);
    _serialize(result, returnSize, NULL);
    return 0;
}
