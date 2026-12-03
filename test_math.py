
from math_engine import MathEngine

engine = MathEngine()

examples = [
    "5+7",
    "25-9",
    "12*8",
    "144/12",
    "(5+3)*4",
    "2x+6=16",
    "3x-9=12",
    "5x=25",
    "2x+3x",
    "100/4+15"
]

print("=" * 50)
print("AirLearn AI - Mathematics Engine")
print("=" * 50)

for expression in examples:

    result = engine.solve(expression)

    if result["success"]:

        print(
            f"{expression}  -->  "
            f"{result['answer']}"
        )

    else:

        print("Error:", result["error"])

print("=" * 50)
print("MATHEMATICS ENGINE TEST COMPLETED")
print("=" * 50)
