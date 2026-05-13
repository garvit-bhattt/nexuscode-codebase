class JudgeServerException(Exception):
    def __init__(self, message="Internal Server Error"):
        super().__init__(message)
        self.message = message


class CompileError(JudgeServerException):
    pass


class SPJCompileError(JudgeServerException):
    pass


class TokenVerificationFailed(JudgeServerException):
    pass


class JudgeClientError(JudgeServerException):
    pass


class JudgeServiceError(JudgeServerException):
    pass
