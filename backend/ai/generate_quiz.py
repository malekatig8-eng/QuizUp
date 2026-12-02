import json
import sys

import truststore
from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator

truststore.inject_into_ssl()

from gemini import ask_raw


class Question(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")
    text: str = Field(min_length=1, max_length=300)
    options: list[str] = Field(min_length=4, max_length=4)
    correct: int = Field(ge=0, le=3)

    @field_validator("options")
    @classmethod
    def options_have_text(cls, value):
        cleaned = [item.strip() for item in value]
        if any(not item for item in cleaned):
            raise ValueError("Every option needs text.")
        if any(len(item) > 120 for item in cleaned):
            raise ValueError("An option is too long.")
        return cleaned


class GeneratedQuiz(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")
    title: str = Field(min_length=1, max_length=80)
    description: str = Field(default="", max_length=200)
    questions: list[Question] = Field(min_length=3, max_length=6)


def parse_quiz(raw):
    text = raw.strip()
    if text.startswith("```"):
        text = text.split("\n", 1)[-1]
        if text.endswith("```"):
            text = text[: text.rfind("```")]
        text = text.strip()
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end <= start:
        raise RuntimeError("Gemini did not return a quiz.")
    return GeneratedQuiz.model_validate_json(text[start : end + 1])


def instructions(prompt, category, note):
    lines = [
        "Write a multiple-choice quiz as JSON and nothing else.",
        f"Category: {category}",
        f"Request: {prompt}",
        "Use exactly 4 questions.",
        "Each question has text, exactly 4 options, and correct as the index 0, 1, 2, or 3 of the right option.",
        "The title is at most 80 characters. The description is at most 200 characters.",
        "One option is clearly correct. The other three are plausible and wrong.",
        "Do not wrap the JSON in markdown.",
    ]
    if note:
        lines.append("The previous JSON failed validation. Fix it and return only the JSON.")
        lines.append(note)
    return "\n".join(lines)


def ask_gateway(prompt, category, note):
    text, status, _retry_after = ask_raw(instructions(prompt, category, note))
    if status != 200:
        raise RuntimeError("The quiz could not be generated.")
    if not text or text.startswith("[ERROR") or text == "[No response]":
        raise RuntimeError("Gemini did not return a quiz.")
    return text


def generate(prompt, category):
    note = ""
    last_error = "The quiz could not be read."
    for _ in range(2):
        raw = ask_gateway(prompt, category, note)
        try:
            return parse_quiz(raw)
        except ValidationError as error:
            last_error = str(error.errors()[0].get("msg", last_error))
            note = last_error
        except RuntimeError as error:
            last_error = str(error)
            note = last_error
    raise RuntimeError(last_error)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    try:
        incoming = json.load(sys.stdin)
        prompt = str(incoming.get("prompt", "")).strip()
        category = str(incoming.get("category", "")).strip()
        if not prompt or not category:
            raise RuntimeError("A prompt and a category are required.")
        quiz = generate(prompt, category)
    except Exception as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
    print(quiz.model_dump_json())


if __name__ == "__main__":
    main()
