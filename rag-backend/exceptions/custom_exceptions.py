class APIError(Exception):

    status_code = 500

    def __init__(self, message):
        self.message = message
        super().__init__(message)


class ValidationError(APIError):

    status_code = 400


class RetrievalError(APIError):

    status_code = 503


class LLMError(APIError):

    status_code = 502