import hashlib
import json
import os
# import shutil
import tempfile
import zipfile
from wsgiref.util import FileWrapper

from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.http import StreamingHttpResponse, FileResponse

from account.decorators import problem_permission_required, ensure_created_by, super_admin_required
from account.models_activity import AdminActivityLog
from contest.models import Contest, ContestStatus
from fps.parser import FPSHelper, FPSParser
from judge.dispatcher import SPJCompiler
from options.options import SysOptions
from submission.models import Submission, JudgeStatus
from utils.api import APIView, CSRFExemptAPIView, validate_serializer, APIError
from utils.constants import Difficulty
from utils.shortcuts import rand_str, natural_sort_key
from utils.tasks import delete_files
from ..models import Problem, ProblemRuleType, ProblemTag, ProblemType
from ..serializers import (CreateContestProblemSerializer, CompileSPJSerializer,
                           CreateProblemSerializer, EditProblemSerializer, EditContestProblemSerializer,
                           ProblemAdminSerializer, TestCaseUploadForm, ContestProblemMakePublicSerializer,
                           AddContestProblemSerializer, ExportProblemSerializer,
                           ExportProblemRequestSerialzier, UploadProblemForm, ImportProblemSerializer,
                           FPSProblemSerializer, TestCaseListSerializer)
from ..utils import TEMPLATE_BASE, build_problem_template


class TestCaseZipProcessor(object):
    def process_zip(self, uploaded_zip_file, spj, dir=""):
        try:
            zip_file = zipfile.ZipFile(uploaded_zip_file, "r")
        except zipfile.BadZipFile:
            raise APIError("Bad zip file")
            
        name_list = zip_file.namelist()
        test_case_mapping = self.filter_name_list(name_list, spj=spj, dir=dir)
        
        # Debugging: Print found test cases to console if nothing found
        if not test_case_mapping:
            print(f"DEBUG: No test case mapping found. ZIP names: {name_list}")
            raise APIError("Empty file or no valid test case pairs (.in, .out, .txt) found in zip.")

        test_case_id = rand_str()
        test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
        os.mkdir(test_case_dir)
        os.chmod(test_case_dir, 0o710)

        size_cache = {}
        md5_cache = {}
        info = []
        test_case_info = {"spj": spj, "test_cases": {}}

        if spj:
            for index, item in enumerate(test_case_mapping, start=1):
                src_in = item["src_in"]
                dest_in = item["dest_in"]
                
                with open(os.path.join(test_case_dir, dest_in), "wb") as f:
                    content = zip_file.read(src_in).replace(b"\r\n", b"\n")
                    size_cache[dest_in] = len(content)
                    f.write(content)
                    
                data = {"input_name": dest_in, "input_size": size_cache[dest_in]}
                info.append(data)
                test_case_info["test_cases"][str(index)] = data
        else:
            for index, item in enumerate(test_case_mapping, start=1):
                src_in = item["src_in"]
                dest_in = item["dest_in"]
                src_out = item["src_out"]
                dest_out = item["dest_out"]
                
                with open(os.path.join(test_case_dir, dest_in), "wb") as f:
                    content = zip_file.read(src_in).replace(b"\r\n", b"\n")
                    size_cache[dest_in] = len(content)
                    f.write(content)
                    
                with open(os.path.join(test_case_dir, dest_out), "wb") as f:
                    content = zip_file.read(src_out).replace(b"\r\n", b"\n")
                    size_cache[dest_out] = len(content)
                    md5_cache[dest_out] = hashlib.md5(content.rstrip()).hexdigest()
                    f.write(content)
                    
                data = {
                    "stripped_output_md5": md5_cache[dest_out],
                    "input_size": size_cache[dest_in],
                    "output_size": size_cache[dest_out],
                    "input_name": dest_in,
                    "output_name": dest_out
                }
                info.append(data)
                test_case_info["test_cases"][str(index)] = data

        with open(os.path.join(test_case_dir, "info"), "w", encoding="utf-8") as f:
            f.write(json.dumps(test_case_info, indent=4))

        for item in os.listdir(test_case_dir):
            os.chmod(os.path.join(test_case_dir, item), 0o640)

        return info, test_case_id

    def filter_name_list(self, name_list, spj, dir=""):
        in_files = []
        out_files = []
        # Support case-insensitive extensions and .txt files
        VALID_IN = ('.in', '.txt', '.inp')
        VALID_OUT = ('.out', '.ans', '.txt', '.sol')
        
        for name in name_list:
            if "__MACOSX" in name or name.endswith('/'):
                continue
            if dir and not name.startswith(dir):
                continue
            
            basename_lower = name.lower()
            if basename_lower.endswith(VALID_IN):
                in_files.append(name)
            elif basename_lower.endswith(VALID_OUT):
                out_files.append(name)

        in_files.sort(key=natural_sort_key)
        
        ret = []
        if spj:
            for i, in_file in enumerate(in_files, start=1):
                ret.append({"src_in": in_file, "dest_in": f"{i}.in"})
        else:
            out_files_set = set(out_files)
            # 1. Try exact name matching (ignoring case of extension)
            for i, in_file in enumerate(in_files, start=1):
                # Split by dot to get the base path
                base = in_file.rsplit('.', 1)[0]
                out_file = None
                
                # Check for same base name with any valid output extension
                for ext in VALID_OUT:
                    # We need to check both original case and lowercase extensions
                    # to be safe, but zip_file.namelist() is case-sensitive.
                    # Best to search name_list for a match.
                    candidate = base + ext
                    if candidate in out_files_set:
                        out_file = candidate
                        break
                    # Also try case-swapped extensions if needed
                    candidate_alt = base + ext.upper()
                    if candidate_alt in out_files_set:
                        out_file = candidate_alt
                        break
                
                if out_file:
                    ret.append({
                        "src_in": in_file, 
                        "dest_in": f"{i}.in",
                        "src_out": out_file,
                        "dest_out": f"{i}.out"
                    })
            
            # 2. Fallback: If no pairs found but exactly one IN and one OUT exist, pair them
            if not ret and len(in_files) == 1 and len(out_files) == 1:
                ret.append({
                    "src_in": in_files[0],
                    "dest_in": "1.in",
                    "src_out": out_files[0],
                    "dest_out": "1.out"
                })
                
        return ret



class TestCaseAPI(CSRFExemptAPIView, TestCaseZipProcessor):
    request_parsers = ()

    def get(self, request):
        problem_id = request.GET.get("problem_id")
        if not problem_id:
            return self.error("Parameter error, problem_id is required")
        try:
            problem = Problem.objects.get(id=problem_id)
        except Problem.DoesNotExist:
            return self.error("Problem does not exists")

        if problem.contest:
            ensure_created_by(problem.contest, request.user)
        else:
            ensure_created_by(problem, request.user)

        test_case_dir = os.path.join(settings.TEST_CASE_DIR, problem.test_case_id)
        if not os.path.isdir(test_case_dir):
            return self.error("Test case does not exists")
            
        name_list = [f for f in os.listdir(test_case_dir) if f.endswith(".in") or f.endswith(".out")]
        name_list.append("info")
        
        file_name = os.path.join(test_case_dir, problem.test_case_id + ".zip")
        with zipfile.ZipFile(file_name, "w") as file:
            for test_case in name_list:
                file.write(f"{test_case_dir}/{test_case}", test_case)
        response = StreamingHttpResponse(FileWrapper(open(file_name, "rb")),
                                         content_type="application/octet-stream")

        response["Content-Disposition"] = f"attachment; filename=problem_{problem.id}_test_cases.zip"
        response["Content-Length"] = os.path.getsize(file_name)
        return response

    def post(self, request):
        form = TestCaseUploadForm(request.POST, request.FILES)
        if form.is_valid():
            spj = str(form.cleaned_data["spj"]).lower() == "true"
            file = form.cleaned_data["file"]
        else:
            return self.error("Upload failed")
        zip_file = f"/tmp/{rand_str()}.zip"
        with open(zip_file, "wb") as f:
            for chunk in file:
                f.write(chunk)
        info, test_case_id = self.process_zip(zip_file, spj=spj)
        os.remove(zip_file)
        return self.success({"id": test_case_id, "info": info, "spj": spj})


class TestCaseDetailAPI(APIView):
    def get(self, request):
        problem_id = request.GET.get("problem_id")
        if not problem_id:
            return self.error("Parameter error, problem_id is required")
        try:
            problem = Problem.objects.get(id=problem_id)
        except Problem.DoesNotExist:
            return self.error("Problem does not exists")

        if problem.contest:
            ensure_created_by(problem.contest, request.user)
        else:
            ensure_created_by(problem, request.user)

        test_case_dir = os.path.join(settings.TEST_CASE_DIR, problem.test_case_id)
        if not os.path.isdir(test_case_dir):
            return self.success([])

        try:
            with open(os.path.join(test_case_dir, "info"), "r") as f:
                info = json.load(f)

            test_cases = []
            for index, tc_info in info["test_cases"].items():
                data = {"id": index}
                # Read input file
                with open(os.path.join(test_case_dir, tc_info["input_name"]), "r") as f:
                    data["input"] = f.read()

                # Read output file if it exists
                if "output_name" in tc_info:
                    with open(os.path.join(test_case_dir, tc_info["output_name"]), "r") as f:
                        data["output"] = f.read()

                # Get score from problem.test_case_score
                try:
                    data["score"] = problem.test_case_score[int(index) - 1]["score"]
                except (IndexError, KeyError, TypeError):
                    data["score"] = 0

                test_cases.append(data)

            return self.success(test_cases)
        except Exception as e:
            return self.error(f"Failed to read test cases: {str(e)}")

    def post(self, request):
        data = request.data
        problem_id = data.get("problem_id")
        test_cases = data.get("test_cases")
        if not problem_id or test_cases is None:
            return self.error("problem_id and test_cases are required")

        try:
            problem = Problem.objects.get(id=problem_id)
        except Problem.DoesNotExist:
            return self.error("Problem does not exists")

        if problem.contest:
            ensure_created_by(problem.contest, request.user)
        else:
            ensure_created_by(problem, request.user)

        test_case_id = rand_str()
        test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
        os.mkdir(test_case_dir)
        os.chmod(test_case_dir, 0o710)

        size_cache = {}
        md5_cache = {}
        test_case_info = {"spj": problem.spj, "test_cases": {}}
        new_test_case_score = []

        for index, tc in enumerate(test_cases):
            index_str = str(index + 1)
            in_name = f"{index_str}.in"
            out_name = f"{index_str}.out"

            # Write .in file
            in_content = tc.get("input", "").replace("\r\n", "\n").encode("utf-8")
            with open(os.path.join(test_case_dir, in_name), "wb") as f:
                f.write(in_content)
            size_cache[in_name] = len(in_content)

            tc_data = {"input_name": in_name, "input_size": size_cache[in_name]}

            if not problem.spj:
                # Write .out file
                out_content = tc.get("output", "").replace("\r\n", "\n").encode("utf-8")
                with open(os.path.join(test_case_dir, out_name), "wb") as f:
                    f.write(out_content)
                size_cache[out_name] = len(out_content)
                md5_cache[out_name] = hashlib.md5(out_content.rstrip()).hexdigest()

                tc_data.update({
                    "output_name": out_name,
                    "output_size": size_cache[out_name],
                    "stripped_output_md5": md5_cache[out_name]
                })

            test_case_info["test_cases"][index_str] = tc_data
            new_test_case_score.append({
                "input_name": in_name,
                "output_name": out_name if not problem.spj else None,
                "score": int(tc.get("score", 0))
            })

        # Write info file
        with open(os.path.join(test_case_dir, "info"), "w", encoding="utf-8") as f:
            f.write(json.dumps(test_case_info, indent=4))

        # Permissions
        for item in os.listdir(test_case_dir):
            os.chmod(os.path.join(test_case_dir, item), 0o640)

        # Update problem
        old_test_case_id = problem.test_case_id
        problem.test_case_id = test_case_id
        problem.test_case_score = new_test_case_score
        problem.save()

        # Delete old test cases
        if old_test_case_id:
            delete_files.send(os.path.join(settings.TEST_CASE_DIR, old_test_case_id))

        return self.success({"id": test_case_id, "info": test_case_info, "test_case_score": new_test_case_score})



class CompileSPJAPI(APIView):
    @validate_serializer(CompileSPJSerializer)
    def post(self, request):
        data = request.data
        spj_version = rand_str(8)
        error = SPJCompiler(data["spj_code"], spj_version, data["spj_language"]).compile_spj()
        if error:
            return self.error(error)
        else:
            return self.success()


class ProblemBase(APIView):
    def common_checks(self, request):
        data = request.data
        if data.get("spj"):
            if not data.get("spj_language") or not data.get("spj_code"):
                return "Invalid spj"
            if not data.get("spj_compile_ok"):
                return "SPJ code must be compiled successfully"
            data["spj_version"] = hashlib.md5(
                (data["spj_language"] + ":" + data["spj_code"]).encode("utf-8")).hexdigest()
        else:
            data["spj_language"] = None
            data["spj_code"] = None
            
        if data.get("rule_type") == ProblemRuleType.OI:
            total_score = 0
            for item in data.get("test_case_score", []):
                if item.get("score", 0) <= 0:
                    return "Invalid score"
                else:
                    total_score += item.get("score", 0)
                    
            if data.get("problem_type") == ProblemType.project and not data.get("test_case_score"):
                data["total_score"] = 100
            else:
                data["total_score"] = total_score

        if data.get("problem_type") == ProblemType.project:
            judge_suite = data.get("judge_suite") or {}
            template_files = data.get("template_files") or {}

            if not isinstance(judge_suite, dict):
                return "Invalid judge suite"
            if not isinstance(template_files, dict):
                return "Invalid template files"
            if "test.js" not in judge_suite:
                return "Node.js problems must include judge_suite/test.js"
                
        data["languages"] = list(data.get("languages", []))


class ProblemAPI(ProblemBase):
    @problem_permission_required
    @validate_serializer(CreateProblemSerializer)
    def post(self, request):
        data = request.data
        _id = data["_id"]
        if not _id:
            return self.error("Display ID is required")
        if Problem.objects.filter(_id=_id, contest_id__isnull=True).exists():
            return self.error("Display ID already exists")

        error_info = self.common_checks(request)
        if error_info:
            return self.error(error_info)

        # todo check filename and score info
        tags = data.pop("tags")
        data["created_by"] = request.user
        problem = Problem.objects.create(**data)

        for item in tags:
            try:
                tag = ProblemTag.objects.get(name=item)
            except ProblemTag.DoesNotExist:
                tag = ProblemTag.objects.create(name=item)
            problem.tags.add(tag)
        
        # Log problem creation
        AdminActivityLog.log(
            request=request,
            action='CREATE',
            resource_type='Problem',
            resource_id=problem.id,
            resource_name=problem.title,
            details={'_id': problem._id, 'difficulty': problem.difficulty}
        )
        
        return self.success(ProblemAdminSerializer(problem).data)

    @problem_permission_required
    def get(self, request):
        problem_id = request.GET.get("id")
        rule_type = request.GET.get("rule_type")
        user = request.user
        if problem_id:
            try:
                problem = Problem.objects.get(id=problem_id)
                ensure_created_by(problem, request.user)
                return self.success(ProblemAdminSerializer(problem).data)
            except Problem.DoesNotExist:
                return self.error("Problem does not exist")

        problems = Problem.objects.filter(contest_id__isnull=True).order_by("-create_time")
        if rule_type:
            if rule_type not in ProblemRuleType.choices():
                return self.error("Invalid rule_type")
            else:
                problems = problems.filter(rule_type=rule_type)

        keyword = request.GET.get("keyword", "").strip()
        if keyword:
            problems = problems.filter(Q(title__icontains=keyword) | Q(_id__icontains=keyword))
        # Allow all Admins to see all problems in the list
        if False:
            problems = problems.filter(created_by=user)
        return self.success(self.paginate_data(request, problems, ProblemAdminSerializer))

    @problem_permission_required
    @validate_serializer(EditProblemSerializer)
    def put(self, request):
        data = request.data
        problem_id = data.pop("id")

        try:
            problem = Problem.objects.get(id=problem_id)
            ensure_created_by(problem, request.user)
        except Problem.DoesNotExist:
            return self.error("Problem does not exist")

        _id = data["_id"]
        if not _id:
            return self.error("Display ID is required")
        if Problem.objects.exclude(id=problem_id).filter(_id=_id, contest_id__isnull=True).exists():
            return self.error("Display ID already exists")

        error_info = self.common_checks(request)
        if error_info:
            return self.error(error_info)
        # todo check filename and score info
        tags = data.pop("tags")
        data["languages"] = list(data["languages"])

        for k, v in data.items():
            setattr(problem, k, v)
        problem.save()

        problem.tags.remove(*problem.tags.all())
        for tag in tags:
            try:
                tag = ProblemTag.objects.get(name=tag)
            except ProblemTag.DoesNotExist:
                tag = ProblemTag.objects.create(name=tag)
            problem.tags.add(tag)
        
        # Log problem update
        AdminActivityLog.log(
            request=request,
            action='UPDATE',
            resource_type='Problem',
            resource_id=problem.id,
            resource_name=problem.title,
            details={'_id': problem._id}
        )

        return self.success()

    @problem_permission_required
    def delete(self, request):
        id = request.GET.get("id")
        if not id:
            return self.error("Invalid parameter, id is required")
        try:
            problem = Problem.objects.get(id=id, contest_id__isnull=True)
        except Problem.DoesNotExist:
            return self.error("Problem does not exists")
        ensure_created_by(problem, request.user)
        
        # Capture details before deletion
        problem_title = problem.title
        problem_display_id = problem._id
        
        # d = os.path.join(settings.TEST_CASE_DIR, problem.test_case_id)
        # if os.path.isdir(d):
        #     shutil.rmtree(d, ignore_errors=True)
        problem.delete()
        
        # Log problem deletion
        AdminActivityLog.log(
            request=request,
            action='DELETE',
            resource_type='Problem',
            resource_id=id,
            resource_name=problem_title,
            details={'_id': problem_display_id}
        )
        
        return self.success()


class ContestProblemAPI(ProblemBase):
    @validate_serializer(CreateContestProblemSerializer)
    def post(self, request):
        data = request.data
        try:
            contest = Contest.objects.get(id=data.pop("contest_id"))
            ensure_created_by(contest, request.user)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")

        if data["rule_type"] != contest.rule_type:
            return self.error("Invalid rule type")

        _id = data["_id"]
        if not _id:
            return self.error("Display ID is required")

        if Problem.objects.filter(_id=_id, contest=contest).exists():
            return self.error("Duplicate Display id")

        error_info = self.common_checks(request)
        if error_info:
            return self.error(error_info)

        # todo check filename and score info
        data["contest"] = contest
        tags = data.pop("tags")
        data["created_by"] = request.user
        problem = Problem.objects.create(**data)

        for item in tags:
            try:
                tag = ProblemTag.objects.get(name=item)
            except ProblemTag.DoesNotExist:
                tag = ProblemTag.objects.create(name=item)
            problem.tags.add(tag)
        return self.success(ProblemAdminSerializer(problem).data)

    def get(self, request):
        problem_id = request.GET.get("id")
        contest_id = request.GET.get("contest_id")
        user = request.user
        if problem_id:
            try:
                problem = Problem.objects.get(id=problem_id)
                ensure_created_by(problem.contest, user)
            except Problem.DoesNotExist:
                return self.error("Problem does not exist")
            return self.success(ProblemAdminSerializer(problem).data)

        if not contest_id:
            return self.error("Contest id is required")
        try:
            contest = Contest.objects.get(id=contest_id)
            ensure_created_by(contest, user)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")
        problems = Problem.objects.filter(contest=contest).order_by("-create_time")
        if user.is_admin():
            problems = problems.filter(contest__created_by=user)
        keyword = request.GET.get("keyword")
        if keyword:
            problems = problems.filter(title__contains=keyword)
        return self.success(self.paginate_data(request, problems, ProblemAdminSerializer))

    @validate_serializer(EditContestProblemSerializer)
    def put(self, request):
        data = request.data
        user = request.user

        try:
            contest = Contest.objects.get(id=data.pop("contest_id"))
            ensure_created_by(contest, user)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")

        if data["rule_type"] != contest.rule_type:
            return self.error("Invalid rule type")

        problem_id = data.pop("id")

        try:
            problem = Problem.objects.get(id=problem_id, contest=contest)
        except Problem.DoesNotExist:
            return self.error("Problem does not exist")

        _id = data["_id"]
        if not _id:
            return self.error("Display ID is required")
        if Problem.objects.exclude(id=problem_id).filter(_id=_id, contest=contest).exists():
            return self.error("Display ID already exists")

        error_info = self.common_checks(request)
        if error_info:
            return self.error(error_info)
        # todo check filename and score info
        tags = data.pop("tags")
        data["languages"] = list(data["languages"])

        for k, v in data.items():
            setattr(problem, k, v)
        problem.save()

        problem.tags.remove(*problem.tags.all())
        for tag in tags:
            try:
                tag = ProblemTag.objects.get(name=tag)
            except ProblemTag.DoesNotExist:
                tag = ProblemTag.objects.create(name=tag)
            problem.tags.add(tag)
        return self.success()

    def delete(self, request):
        id = request.GET.get("id")
        if not id:
            return self.error("Invalid parameter, id is required")
        try:
            problem = Problem.objects.get(id=id, contest_id__isnull=False)
        except Problem.DoesNotExist:
            return self.error("Problem does not exists")
        ensure_created_by(problem.contest, request.user)
        if Submission.objects.filter(problem=problem).exists():
            return self.error("Can't delete the problem as it has submissions")
        # d = os.path.join(settings.TEST_CASE_DIR, problem.test_case_id)
        # if os.path.isdir(d):
        #    shutil.rmtree(d, ignore_errors=True)
        problem.delete()
        return self.success()


class MakeContestProblemPublicAPIView(APIView):
    @validate_serializer(ContestProblemMakePublicSerializer)
    @problem_permission_required
    def post(self, request):
        data = request.data
        display_id = data.get("display_id")
        if Problem.objects.filter(_id=display_id, contest_id__isnull=True).exists():
            return self.error("Duplicate display ID")

        try:
            problem = Problem.objects.get(id=data["id"])
        except Problem.DoesNotExist:
            return self.error("Problem does not exist")

        if not problem.contest or problem.is_public:
            return self.error("Already be a public problem")
        problem.is_public = True
        problem.save()
        # https://docs.djangoproject.com/en/1.11/topics/db/queries/#copying-model-instances
        tags = problem.tags.all()
        problem.pk = None
        problem.contest = None
        problem._id = display_id
        problem.visible = False
        problem.submission_number = problem.accepted_number = 0
        problem.statistic_info = {}
        problem.save()
        problem.tags.set(tags)
        return self.success()


class AddContestProblemAPI(APIView):
    @validate_serializer(AddContestProblemSerializer)
    def post(self, request):
        data = request.data
        try:
            contest = Contest.objects.get(id=data["contest_id"])
            problem = Problem.objects.get(id=data["problem_id"])
        except (Contest.DoesNotExist, Problem.DoesNotExist):
            return self.error("Contest or Problem does not exist")

        if contest.status == ContestStatus.CONTEST_ENDED:
            return self.error("Contest has ended")
        if Problem.objects.filter(contest=contest, _id=data["display_id"]).exists():
            return self.error("Duplicate display id in this contest")

        tags = problem.tags.all()
        problem.pk = None
        problem.contest = contest
        problem.is_public = True
        problem.visible = True
        problem._id = request.data["display_id"]
        problem.submission_number = problem.accepted_number = 0
        problem.statistic_info = {}
        problem.save()
        problem.tags.set(tags)
        return self.success()


class ExportProblemAPI(APIView):
    def choose_answers(self, user, problem):
        ret = []
        for item in problem.languages:
            submission = Submission.objects.filter(problem=problem,
                                                   user_id=user.id,
                                                   language=item,
                                                   result=JudgeStatus.ACCEPTED).order_by("-create_time").first()
            if submission:
                ret.append({"language": submission.language, "code": submission.code})
        return ret

    def process_one_problem(self, zip_file, user, problem, index):
        info = ExportProblemSerializer(problem).data
        info["answers"] = self.choose_answers(user, problem=problem)
        compression = zipfile.ZIP_DEFLATED
        zip_file.writestr(zinfo_or_arcname=f"{index}/problem.json",
                          data=json.dumps(info, indent=4),
                          compress_type=compression)
        if problem.test_case_id:
            problem_test_case_dir = os.path.join(settings.TEST_CASE_DIR, problem.test_case_id)
            try:
                with open(os.path.join(problem_test_case_dir, "info")) as f:
                    info = json.load(f)
                for k, v in info["test_cases"].items():
                    zip_file.write(filename=os.path.join(problem_test_case_dir, v["input_name"]),
                                   arcname=f"{index}/testcase/{v['input_name']}",
                                   compress_type=compression)
                    if not info["spj"]:
                        zip_file.write(filename=os.path.join(problem_test_case_dir, v["output_name"]),
                                       arcname=f"{index}/testcase/{v['output_name']}",
                                       compress_type=compression)
            except Exception:
                pass

    @validate_serializer(ExportProblemRequestSerialzier)
    @super_admin_required
    def get(self, request):
        problems = Problem.objects.filter(id__in=request.data["problem_id"])
        for problem in problems:
            if problem.contest:
                ensure_created_by(problem.contest, request.user)
            else:
                ensure_created_by(problem, request.user)
            for index, problem in enumerate(problems):
                self.process_one_problem(zip_file=zip_file, user=request.user, problem=problem, index=index + 1)
        delete_files.send_with_options(args=(path,), delay=300_000)

        # Log problem export
        AdminActivityLog.log(
            request=request,
            action='EXPORT',
            resource_type='Problem',
            details={'count': len(problems), 'problem_ids': [p.id for p in problems]}
        )

        resp = FileResponse(open(path, "rb"))
        resp["Content-Type"] = "application/zip"
        resp["Content-Disposition"] = "attachment;filename=problem-export.zip"
        return resp


class ImportProblemAPI(CSRFExemptAPIView, TestCaseZipProcessor):
    request_parsers = ()

    @super_admin_required
    def post(self, request):
        form = UploadProblemForm(request.POST, request.FILES)
        if form.is_valid():
            file = form.cleaned_data["file"]
            tmp_file = f"/tmp/{rand_str()}.zip"
            with open(tmp_file, "wb") as f:
                for chunk in file:
                    f.write(chunk)
        else:
            return self.error("Upload failed")

        count = 0
        with zipfile.ZipFile(tmp_file, "r") as zip_file:
            name_list = zip_file.namelist()
            for item in name_list:
                if "/problem.json" in item:
                    count += 1
            with transaction.atomic():
                for i in range(1, count + 1):
                    with zip_file.open(f"{i}/problem.json") as f:
                        problem_info = json.load(f)
                        serializer = ImportProblemSerializer(data=problem_info)
                        if not serializer.is_valid():
                            return self.error(f"Invalid problem format, error is {serializer.errors}")
                        else:
                            problem_info = serializer.data
                            for item in problem_info["template"].keys():
                                if item not in SysOptions.language_names:
                                    return self.error(f"Unsupported language {item}")

                        problem_info["display_id"] = problem_info["display_id"][:24]
                        for k, v in problem_info["template"].items():
                            problem_info["template"][k] = build_problem_template(v["prepend"], v["template"],
                                                                                 v["append"])

                        spj = problem_info["spj"] is not None
                        rule_type = problem_info["rule_type"]
                        test_case_score = problem_info["test_case_score"]

                        # process test case
                        _, test_case_id = self.process_zip(tmp_file, spj=spj, dir=f"{i}/testcase/")

                        problem_obj = Problem.objects.create(_id=problem_info["display_id"],
                                                             title=problem_info["title"],
                                                             description=problem_info["description"]["value"],
                                                             input_description=problem_info["input_description"][
                                                                 "value"],
                                                             output_description=problem_info["output_description"][
                                                                 "value"],
                                                             hint=problem_info["hint"]["value"],
                                                             test_case_score=test_case_score if test_case_score else [],
                                                             time_limit=problem_info["time_limit"],
                                                             memory_limit=problem_info["memory_limit"],
                                                             samples=problem_info["samples"],
                                                             template=problem_info["template"],
                                                             rule_type=problem_info["rule_type"],
                                                             source=problem_info["source"],
                                                             spj=spj,
                                                             spj_code=problem_info["spj"]["code"] if spj else None,
                                                             spj_language=problem_info["spj"][
                                                                 "language"] if spj else None,
                                                             spj_version=rand_str(8) if spj else "",
                                                             languages=SysOptions.language_names,
                                                             created_by=request.user,
                                                             visible=False,
                                                             difficulty=Difficulty.MID,
                                                             total_score=sum(item["score"] for item in test_case_score)
                                                             if rule_type == ProblemRuleType.OI else 0,
                                                             test_case_id=test_case_id
                                                             )
                        for tag_name in problem_info["tags"]:
                            tag_obj, _ = ProblemTag.objects.get_or_create(name=tag_name)
                            problem_obj.tags.add(tag_obj)

        # Log problem import
        AdminActivityLog.log(
            request=request,
            action='IMPORT',
            resource_type='Problem',
            details={'import_count': count}
        )

        return self.success({"import_count": count})


class FPSProblemImport(CSRFExemptAPIView):
    request_parsers = ()

    def _create_problem(self, problem_data, creator):
        if problem_data["time_limit"]["unit"] == "ms":
            time_limit = problem_data["time_limit"]["value"]
        else:
            time_limit = problem_data["time_limit"]["value"] * 1000
        template = {}
        prepend = {}
        append = {}
        for t in problem_data["prepend"]:
            prepend[t["language"]] = t["code"]
        for t in problem_data["append"]:
            append[t["language"]] = t["code"]
        for t in problem_data["template"]:
            our_lang = lang = t["language"]
            if lang == "Python":
                our_lang = "Python3"
            template[our_lang] = TEMPLATE_BASE.format(prepend.get(lang, ""), t["code"], append.get(lang, ""))
        spj = problem_data["spj"] is not None
        Problem.objects.create(_id=f"fps-{rand_str(4)}",
                               title=problem_data["title"],
                               description=problem_data["description"],
                               input_description=problem_data["input"],
                               output_description=problem_data["output"],
                               hint=problem_data["hint"],
                               test_case_score=problem_data["test_case_score"],
                               time_limit=time_limit,
                               memory_limit=problem_data["memory_limit"]["value"],
                               samples=problem_data["samples"],
                               template=template,
                               rule_type=ProblemRuleType.ACM,
                               source=problem_data.get("source", ""),
                               spj=spj,
                               spj_code=problem_data["spj"]["code"] if spj else None,
                               spj_language=problem_data["spj"]["language"] if spj else None,
                               spj_version=rand_str(8) if spj else "",
                               visible=False,
                               languages=SysOptions.language_names,
                               created_by=creator,
                               difficulty=Difficulty.MID,
                               test_case_id=problem_data["test_case_id"])

    @super_admin_required
    def post(self, request):
        form = UploadProblemForm(request.POST, request.FILES)
        if form.is_valid():
            file = form.cleaned_data["file"]
            with tempfile.NamedTemporaryFile("wb") as tf:
                for chunk in file.chunks(4096):
                    tf.file.write(chunk)

                tf.file.flush()
                os.fsync(tf.file)

                problems = FPSParser(tf.name).parse()
        else:
            return self.error("Parse upload file error")

        helper = FPSHelper()
        with transaction.atomic():
            for _problem in problems:
                test_case_id = rand_str()
                test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
                os.mkdir(test_case_dir)
                score = []
                for item in helper.save_test_case(_problem, test_case_dir)["test_cases"].values():
                    score.append({"score": 0, "input_name": item["input_name"],
                                  "output_name": item.get("output_name")})
                problem_data = helper.save_image(_problem, settings.UPLOAD_DIR, settings.UPLOAD_PREFIX)
                s = FPSProblemSerializer(data=problem_data)
                if not s.is_valid():
                    return self.error(f"Parse FPS file error: {s.errors}")
                problem_data = s.data
                problem_data["test_case_id"] = test_case_id
                problem_data["test_case_score"] = score
                self._create_problem(problem_data, request.user)
        return self.success({"import_count": len(problems)})

class ProjectFilesToJsonAPI(CSRFExemptAPIView):
    @super_admin_required
    def post(self, request):
        if not request.FILES.get("file"):
            return self.error("No file uploaded")
        
        file = request.FILES["file"]
        try:
            zip_file = zipfile.ZipFile(file, "r")
        except zipfile.BadZipFile:
            return self.error("Bad zip file")
        
        result = {}
        for name in zip_file.namelist():
            # Skip directories and metadata
            if name.endswith("/") or "__MACOSX" in name or ".DS_Store" in name:
                continue
            try:
                # Use str(name) to ensure the path is consistent
                # Read content as string
                content = zip_file.read(name).decode("utf-8")
                # Normalize line endings to LF
                result[name] = content.replace("\r\n", "\n")
            except UnicodeDecodeError:
                # Skip binary files for now
                continue
        
        return self.success(result)
