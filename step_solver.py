
import ast
import sympy as sp

from math_engine import MathEngine


class StepSolver:

    def __init__(self):

        self.engine = MathEngine()
        self.x = sp.Symbol("x")

    def calculate(self, node, steps):

        if isinstance(node, ast.Constant):

            if type(node.value) not in (int, float):
                raise ValueError("Unsupported value")

            return sp.Rational(str(node.value))

        if isinstance(node, ast.UnaryOp):

            value = self.calculate(node.operand, steps)

            if isinstance(node.op, ast.USub):
                return -value

            if isinstance(node.op, ast.UAdd):
                return value

        if isinstance(node, ast.BinOp):

            left = self.calculate(node.left, steps)
            right = self.calculate(node.right, steps)

            if isinstance(node.op, ast.Add):

                result = left + right
                symbol = "+"

            elif isinstance(node.op, ast.Sub):

                result = left - right
                symbol = "-"

            elif isinstance(node.op, ast.Mult):

                result = left * right
                symbol = "*"

            elif isinstance(node.op, ast.Div):

                if right == 0:
                    raise ValueError("Cannot divide by zero")

                result = left / right
                symbol = "/"

            else:
                raise ValueError("Unsupported operation")

            steps.append(
                f"Calculate: ({left}) {symbol} "
                f"({right}) = {result}"
            )

            return result

        raise ValueError("Unsupported expression")

    def solve_arithmetic(self, expression):

        tree = ast.parse(expression, mode="eval")

        steps = [
            f"Original expression: {expression}"
        ]

        answer = self.calculate(tree.body, steps)

        steps.append(f"Final answer: {answer}")

        return {
            "success": True,
            "type": "Arithmetic",
            "expression": expression,
            "steps": steps,
            "answer": str(answer)
        }

    def solve_equation(self, expression):

        left, right = expression.split("=")

        lhs = self.engine.parse(left)
        rhs = self.engine.parse(right)

        combined = sp.expand(lhs - rhs)

        if combined == 0:

            return {
                "success": True,
                "type": "Equation",
                "expression": expression,
                "steps": [
                    "Both sides are identical.",
                    "Every value of x is a solution."
                ],
                "answer": "All values of x"
            }

        if not combined.has(self.x):

            return {
                "success": True,
                "type": "Equation",
                "expression": expression,
                "steps": [
                    f"Simplifying gives {combined} = 0",
                    "This statement is false."
                ],
                "answer": "No solution"
            }

        polynomial = sp.Poly(combined, self.x)

        if polynomial.degree() != 1:

            raise ValueError(
                "Only linear equations are supported"
            )

        a = polynomial.coeff_monomial(self.x)
        b = polynomial.coeff_monomial(1)

        answer = sp.simplify(-b / a)

        steps = [
            f"Original equation: {expression}",

            "Move all terms to the left side.",

            f"{combined} = 0",

            "Move the constant to the right side.",

            f"{a * self.x} = {-b}",

            f"Divide both sides by {a}.",

            f"x = ({-b}) / ({a})",

            f"Final answer: x = {answer}"
        ]

        return {
            "success": True,
            "type": "Linear Equation",
            "expression": expression,
            "steps": steps,
            "answer": f"x = {answer}"
        }

    def solve(self, expression):

        try:

            expression = self.engine.normalize(expression)

            if not expression or len(expression) > 100:

                raise ValueError("Invalid expression length")

            if "**" in expression:

                raise ValueError(
                    "Powers are not supported yet"
                )

            if "=" in expression:

                return self.solve_equation(expression)

            if "x" in expression:

                simplified = sp.simplify(
                    self.engine.parse(expression)
                )

                return {
                    "success": True,
                    "type": "Algebra",
                    "expression": expression,
                    "steps": [
                        f"Original expression: {expression}",
                        "Simplify and combine like terms.",
                        f"Result: {simplified}"
                    ],
                    "answer": str(simplified)
                }

            return self.solve_arithmetic(expression)

        except Exception as error:

            return {
                "success": False,
                "error": str(error)
            }
