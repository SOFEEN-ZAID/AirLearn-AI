
from math_engine import MathEngine
from step_solver import StepSolver


engine = MathEngine()
solver = StepSolver()

valid_questions = [
    ("10+5", "15"),
    ("12*4", "48"),
    ("20/4", "5"),
    ("2.5+1.5", "4"),
    ("1/2+1/2", "1"),
    ("3x-9=12", "x = 7"),
    ("2x+4=10", "x = 3"),
    ("2(x+3)=14", "x = 4"),
    ("5x-10=0", "x = 2"),
    ("2x+3x", "5*x"),
    ("x=x", "All values of x"),
    ("x=x+1", "No solution")
]

invalid_questions = [
    "10/0",
    "x/0",
    "1/x",
    "x*x=4",
    "2**100",
    "10//2",
    "hello",
    "2+",
    "2=3=4",
    "x.real",
    "print(123)",
    "9" * 150
]

passed = 0
failed = 0

print("=" * 55)
print("AIRLEARN AI - SECURE MATH ENGINE TEST")
print("=" * 55)

print("\nVALID MATHEMATICAL QUESTIONS\n")

for question, expected in valid_questions:

    result = engine.solve(question)

    if (
        result["success"]
        and result["answer"] == expected
    ):

        print(
            f"PASS: {question} -> {result['answer']}"
        )

        passed += 1

    else:

        print(f"FAIL: {question} -> {result}")

        failed += 1

print("\nINVALID INPUT TESTS\n")

for question in invalid_questions:

    result = engine.solve(question)

    if not result["success"]:

        print(
            f"PASS: Rejected {question[:30]}"
        )

        passed += 1

    else:

        print(f"FAIL: Accepted {question}")

        failed += 1

print("\nSTEP SOLVER COMPATIBILITY\n")

result = solver.solve("3x-9=12")

if result["success"] and result["answer"] == "x = 7":

    for step in result["steps"]:
        print(step)

    print("PASS: Step solver compatibility")

    passed += 1

else:

    print("FAIL:", result)

    failed += 1

print("\n" + "=" * 55)
print("Total tests:", passed + failed)
print("Passed:", passed)
print("Failed:", failed)
print("=" * 55)

if failed == 0:

    print("ALL SECURITY TESTS PASSED")

else:

    print("Some tests require correction.")
