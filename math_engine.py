
import ast
import re
import sympy as sp


class MathEngine:

    def __init__(self):

        self.x = sp.Symbol("x")
        self.max_length = 100

    def normalize(self, expression):

        expression = str(expression).strip()

        expression = (
            expression
            .replace("×", "*")
            .replace("÷", "/")
            .replace("−", "-")
            .replace("X", "x")
        )

        expression = re.sub(r"\s+", "", expression)

        expression = re.sub(
            r"(\d)x", r"\1*x", expression
        )

        expression = re.sub(
            r"(\d)\(", r"\1*(", expression
        )

        expression = re.sub(
            r"x\(", "x*(", expression
        )

        expression = re.sub(
            r"\)(?=[0-9x(])", ")*", expression
        )

        if not expression:
            raise ValueError("Enter a mathematical question.")

        if len(expression) > self.max_length:
            raise ValueError("Expression is too long.")

        if not re.fullmatch(
            r"[0-9x+\-*/().=]+", expression
        ):
            raise ValueError(
                "Invalid mathematical characters."
            )

        if "**" in expression or "//" in expression:
            raise ValueError(
                "Unsupported mathematical operation."
            )

        return expression

    def evaluate_node(self, node):

        if isinstance(node, ast.Constant):

            if type(node.value) not in (int, float):
                raise ValueError("Invalid number.")

            if abs(node.value) > 1000000000:
                raise ValueError("Number is too large.")

            return sp.Rational(str(node.value))

        if isinstance(node, ast.Name):

            if node.id == "x":
                return self.x

            raise ValueError("Unsupported variable.")

        if isinstance(node, ast.UnaryOp):

            value = self.evaluate_node(node.operand)

            if isinstance(node.op, ast.UAdd):
                return value

            if isinstance(node.op, ast.USub):
                return -value

            raise ValueError("Invalid unary operation.")

        if isinstance(node, ast.BinOp):

            left = self.evaluate_node(node.left)
            right = self.evaluate_node(node.right)

            if isinstance(node.op, ast.Add):
                result = left + right

            elif isinstance(node.op, ast.Sub):
                result = left - right

            elif isinstance(node.op, ast.Mult):
                result = left * right

            elif isinstance(node.op, ast.Div):

                if right == 0:
                    raise ValueError(
                        "Division by zero is not allowed."
                    )

                if right.has(self.x):
                    raise ValueError(
                        "Variable denominators are not supported."
                    )

                result = left / right

            else:

                raise ValueError(
                    "Unsupported mathematical operator."
                )

            polynomial = sp.Poly(result, self.x)

            if polynomial.degree() > 1:
                raise ValueError(
                    "Only linear expressions are supported."
                )

            return result

        raise ValueError("Invalid mathematical expression.")

    def parse(self, expression):

        expression = self.normalize(expression)

        if "=" in expression:
            raise ValueError(
                "Parse one side of an equation at a time."
            )

        tree = ast.parse(
            expression,
            mode="eval"
        )

        if len(list(ast.walk(tree))) > 80:
            raise ValueError(
                "Expression is too complex."
            )

        return self.evaluate_node(tree.body)

    def solve(self, expression):

        try:

            expression = self.normalize(expression)

            if "=" in expression:

                if expression.count("=") != 1:
                    raise ValueError(
                        "Use exactly one equals sign."
                    )

                left, right = expression.split("=")

                lhs = self.parse(left)
                rhs = self.parse(right)

                combined = sp.expand(lhs - rhs)

                if combined == 0:

                    answer = "All values of x"

                elif not combined.has(self.x):

                    answer = "No solution"

                else:

                    polynomial = sp.Poly(
                        combined, self.x
                    )

                    if polynomial.degree() != 1:

                        raise ValueError(
                            "Only linear equations are supported."
                        )

                    a = polynomial.coeff_monomial(self.x)
                    b = polynomial.coeff_monomial(1)

                    solution = -b / a

                    answer = f"x = {solution}"

                return {
                    "success": True,
                    "type": "Equation",
                    "expression": expression,
                    "answer": answer
                }

            result = self.parse(expression)

            return {
                "success": True,
                "type": "Expression",
                "expression": expression,
                "answer": str(result)
            }

        except SyntaxError:

            return {
                "success": False,
                "error": "Invalid mathematical syntax."
            }

        except Exception as error:

            return {
                "success": False,
                "error": str(error)
            }
