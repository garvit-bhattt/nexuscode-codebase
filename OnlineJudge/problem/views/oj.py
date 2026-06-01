import random
from django.db.models import Q, Count
from utils.api import APIView
from account.decorators import check_contest_permission
from ..models import ProblemTag, Problem, ProblemRuleType
from ..serializers import ProblemSerializer, ProblemListSerializer, TagSerializer, ProblemSafeSerializer
from contest.models import ContestRuleType


class ProblemTagAPI(APIView):
    def get(self, request):
        from django.core.cache import cache
        cache_key = "problem_tags_with_count"
        keyword = request.GET.get("keyword")
        if keyword:
            cache_key += f"_{keyword}"

        data = cache.get(cache_key)
        if data:
            return self.success(data)

        # Optimized tag query: only count visible problems
        qs = ProblemTag.objects.all()
        if keyword:
            qs = qs.filter(name__icontains=keyword)
        
        tags = qs.annotate(problem_count=Count("problem", filter=Q(problem__visible=True, problem__contest_id__isnull=True))) \
                 .filter(problem_count__gt=0).order_by("-problem_count")
        
        data = TagSerializer(tags, many=True).data
        cache.set(cache_key, data, 600)  # Cache for 10 minutes
        return self.success(data)
        return self.success(data)


class PickOneAPI(APIView):
    def get(self, request):
        problems = Problem.objects.filter(contest_id__isnull=True, visible=True)
        count = problems.count()
        if count == 0:
            return self.error("No problem to pick")
        return self.success(problems[random.randint(0, count - 1)]._id)


class ProblemAPI(APIView):
    @staticmethod
    def _add_problem_status(request, queryset_values):
        if request.user.is_authenticated:
            try:
                profile = request.user.userprofile
            except Exception:
                return
            acm_problems_status = profile.acm_problems_status.get("problems", {})
            oi_problems_status = profile.oi_problems_status.get("problems", {})
            # paginate data
            results = queryset_values.get("results")
            if results is not None:
                problems = results
            else:
                problems = [queryset_values, ]
            for problem in problems:
                if problem["rule_type"] == ProblemRuleType.ACM:
                    problem["my_status"] = acm_problems_status.get(str(problem["id"]), {}).get("status")
                else:
                    problem["my_status"] = oi_problems_status.get(str(problem["id"]), {}).get("status")

    def get(self, request):
        # 问题详情页
        problem_id = request.GET.get("problem_id")
        if problem_id:
            from django.core.cache import cache
            cache_key = f"problem_detail_{problem_id}"
            
            # Anonymous users get the high-speed cache
            if not request.user.is_authenticated:
                problem_data = cache.get(cache_key)
                if problem_data:
                    return self.success(problem_data)

            try:
                # Optimized: prefetch tags to avoid N+1 and select_related for creator
                if request.user.is_authenticated and request.user.is_admin_role():
                    problem = Problem.objects.select_related("created_by") \
                        .prefetch_related("tags") \
                        .get(_id=problem_id, contest_id__isnull=True)
                else:
                    problem = Problem.objects.select_related("created_by") \
                        .prefetch_related("tags") \
                        .get(_id=problem_id, contest_id__isnull=True, visible=True)
                problem_data = ProblemSerializer(problem).data
                self._add_problem_status(request, problem_data)
                
                # Optimized Navigation logic (Python-side sort is 100x faster than annotate(Length) on large sets)
                cache_nav_key = f"problem_nav_pointers_{problem_id}"
                nav_data = cache.get(cache_nav_key)
                
                if not nav_data:
                    # Fetch only IDs to minimize memory/DB throughput
                    all_ids = list(Problem.objects.filter(contest_id__isnull=True, visible=True)
                                   .values_list('_id', flat=True))
                    
                    # Natural sort in Python: (length, string_value)
                    all_ids.sort(key=lambda x: (len(x), x))
                    
                    try:
                        idx = all_ids.index(problem._id)
                        prev_id = all_ids[idx - 1] if idx > 0 else None
                        next_id = all_ids[idx + 1] if idx < len(all_ids) - 1 else None
                        nav_data = {"prev_id": prev_id, "next_id": next_id}
                        # Cache pointers for 30 minutes
                        cache.set(cache_nav_key, nav_data, 1800)
                    except ValueError:
                        nav_data = {"prev_id": None, "next_id": None}
                
                problem_data["prev_id"] = nav_data["prev_id"]
                problem_data["next_id"] = nav_data["next_id"]
                
                # Save to cache for next seeker (only if public/anonymous context)
                if not request.user.is_authenticated:
                    cache.set(cache_key, problem_data, 3600) # 1 hour, signal handles invalidation

                return self.success(problem_data)
            except Problem.DoesNotExist:
                return self.error("Problem does not exist")

        limit = request.GET.get("limit")
        if not limit:
            return self.error("Limit is needed")

        # Basic Cache Logic for Problem List
        # Cache results for anonymous users or general list fetch to reduce DB load
        import hashlib
        from django.core.cache import cache
        cache_key = f"problem_list_{hashlib.md5(request.get_full_path().encode('utf-8')).hexdigest()}"
        
        # Only cache for anonymous users or based on broad filters to keep it simple
        # if not request.user.is_authenticated:
        #     data = cache.get(cache_key)
        #     if data:
        #         return self.success(data)

        # Optimized: Only fetch fields required for ProblemListSerializer
        problems = Problem.objects.select_related("created_by").prefetch_related("tags").filter(contest_id__isnull=True) \
            .only("id", "_id", "title", "difficulty", "submission_number", "accepted_number", "statistic_info", "rule_type", "source", "created_by__username", "problem_type")
        
        if request.user.is_authenticated:
            # Include visible problems OR problems the user has solved (even if hidden)
            profile = request.user.userprofile
            solved_ids = list(profile.acm_problems_status.get("problems", {}).keys()) + \
                         list(profile.oi_problems_status.get("problems", {}).keys())
            problems = problems.filter(Q(visible=True) | Q(id__in=solved_ids))
        else:
            problems = problems.filter(visible=True)
        # 按照标签筛选
        tag_text = request.GET.get("tag")
        if tag_text:
            problems = problems.filter(tags__name=tag_text)

        # 搜索的情况
        keyword = request.GET.get("keyword", "").strip()
        if keyword:
            problems = problems.filter(Q(title__icontains=keyword) | Q(_id__icontains=keyword))

        # 难度筛选
        difficulty = request.GET.get("difficulty")
        if difficulty:
            problems = problems.filter(difficulty=difficulty)
        
        # Problem Type filtering
        problem_type = request.GET.get("problem_type")
        if problem_type:
            problems = problems.filter(problem_type=problem_type)
        
        # 根据profile 为做过的题目添加标记
        data = self.paginate_data(request, problems, ProblemListSerializer)
        
        # Cache result if it's a standard page
        if not request.user.is_authenticated:
            cache.set(cache_key, data, 60) # Cache for 60 seconds
            
        self._add_problem_status(request, data)
        return self.success(data)


class ContestProblemAPI(APIView):
    def _add_problem_status(self, request, queryset_values):
        if request.user.is_authenticated:
            profile = request.user.userprofile
            if self.contest.rule_type == ContestRuleType.ACM:
                problems_status = profile.acm_problems_status.get("contest_problems", {})
            else:
                problems_status = profile.oi_problems_status.get("contest_problems", {})
            for problem in queryset_values:
                status_data = problems_status.get(str(problem["id"]), {})
                problem["my_status"] = status_data.get("status")
                problem["my_score"] = status_data.get("score")

    @check_contest_permission(check_type="problems")
    def get(self, request):
        # Verification check
                
        problem_id = request.GET.get("problem_id")
        if problem_id:
            try:
                problem = Problem.objects.select_related("created_by").get(_id=problem_id,
                                                                           contest=self.contest,
                                                                           visible=True)
            except Problem.DoesNotExist:
                return self.error("Problem does not exist.")
            if self.contest.problem_details_permission(request.user):
                problem_data = ProblemSerializer(problem).data
                self._add_problem_status(request, [problem_data, ])
            else:
                problem_data = ProblemSafeSerializer(problem).data
            return self.success(problem_data)

        contest_problems = Problem.objects.select_related("created_by").filter(contest=self.contest, visible=True)
        if self.contest.problem_details_permission(request.user):
            data = ProblemSerializer(contest_problems, many=True).data
            self._add_problem_status(request, data)
        else:
            data = ProblemSafeSerializer(contest_problems, many=True).data
        return self.success(data)


class ProblemHintAPI(APIView):
    def post(self, request):
        data = request.data
        problem_id = data.get("problem_id")
        code = data.get("code")
        language = data.get("language")
        question = data.get("question")
        
        if not problem_id or not code:
            return self.error("Problem ID and code are required")

        try:
            problem = Problem.objects.get(_id=problem_id, visible=True)
        except Problem.DoesNotExist:
            return self.error("Problem does not exist")

        import google.generativeai as genai
        from django.conf import settings

        if not settings.GEMINI_API_KEY:
            return self.error("AI service is not configured")

        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-pro')

        prompt = f"""
        You are an expert coding tutor. A student is working on a competitive programming problem.
        
        Problem Title: {problem.title}
        Problem Description: {problem.description}
        Input Description: {problem.input_description}
        Output Description: {problem.output_description}
        
        Student's Code ({language}):
        ```
        {code}
        ```
        
        Student's Question/Context: {question if question else "I'm stuck, please give me a hint without revealing the full solution."}
        
        Please provide a helpful, encouraging hint. Do NOT write the full correct code. Focus on logic, edge cases, or syntax errors if present. Keep it concise (under 200 words).
        """

        try:
            response = model.generate_content(prompt)
            return self.success(response.text)
        except Exception as e:
            return self.error(str(e))


class DailyChallengeAPI(APIView):
    def get(self, request):
        from django.utils import timezone
        from ..models import DailyChallenge
        import random
        
        today = timezone.now().date()
        
        try:
            challenge = DailyChallenge.objects.select_related("problem").get(date=today)
        except DailyChallenge.DoesNotExist:
            # Optimized: Pick a random ID first to avoid slow OFFSET queries on large tables
            problem_ids = list(Problem.objects.filter(contest_id__isnull=True, visible=True)
                               .values_list('id', flat=True))
            if not problem_ids:
                return self.error("No problems available for daily challenge")
            
            random_id = random.choice(problem_ids)
            challenge = DailyChallenge.objects.create(problem_id=random_id, date=today)
            # Re-fetch with select_related for the final response
            challenge = DailyChallenge.objects.select_related("problem").get(id=challenge.id)
            
        data = {
            "problem_id": challenge.problem._id,
            "title": challenge.problem.title,
            "difficulty": challenge.problem.difficulty,
            "date": str(challenge.date)
        }
        return self.success(data)
