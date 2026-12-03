
from step_solver import StepSolver


solver = StepSolver()

examples = [
    "25+15",
    "25-9",
    "12*8",
    "144/12",
    "(5+3)*4",
    "5+3*2",
    "2x+6=16",
    "3x-9=12",
    "5x=25",
    "2x+3x",
    "10/0"
]

print("=" * 50)
print("AirLearn AI - Step-by-Step Mathematics")
print("=" * 50)

for expression in examples:

    result = solver.solve(expression)

    print("\nQuestion:", expression)

    if result["success"]:

        for index, step in enumerate(
            result["steps"], start=1
        ):

            print(f"Step {index}: {step}")

        print("Answer:", result["answer"])

    else:

        print("Error:", result["error"])

    print("-" * 50)

print("STEP SOLVER TEST COMPLETED")
