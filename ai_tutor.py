
import requests

from step_solver import StepSolver


class AITutor:

    def __init__(self):

        self.model = "qwen2.5:0.5b"

        self.url = (
            "http://127.0.0.1:11434/api/generate"
        )

        self.solver = StepSolver()

    def explain(self, expression):

        result = self.solver.solve(expression)

        if not result["success"]:

            return {
                "success": False,
                "error": result["error"]
            }

        steps = "\n".join(result["steps"])

        prompt = f"""
You are AirLearn AI, an educational mathematics tutor.

Explain the following mathematics problem
in simple English for a student.

Question: {expression}

Calculated answer: {result['answer']}

Calculated steps:
{steps}

Instructions:
1. Explain the mathematical concept.
2. Explain why each step is performed.
3. Use simple and clear English.
4. Do not change the calculated answer.
5. Do not invent additional calculations.
6. Keep the explanation under 150 words.
"""

        try:

            response = requests.post(
                self.url,
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.1,
                        "num_predict": 250,
                        "num_ctx": 2048
                    }
                },
                timeout=90
            )

            response.raise_for_status()

            explanation = response.json().get(
                "response", ""
            ).strip()

            if not explanation:
                raise ValueError("Empty AI response")

            return {
                "success": True,
                "question": expression,
                "answer": result["answer"],
                "steps": result["steps"],
                "explanation": explanation,
                "mode": "Local LLM",
                "model": self.model
            }

        except Exception as error:

            return {
                "success": True,
                "question": expression,
                "answer": result["answer"],
                "steps": result["steps"],
                "explanation": steps,
                "mode": "Rule-Based Fallback",
                "model": None,
                "warning": str(error)
            }
