
from ai_tutor import AITutor


tutor = AITutor()

print("=" * 50)
print("AirLearn AI - Intelligent Mathematics Tutor")
print("=" * 50)

while True:

    question = input(
        "\nEnter mathematics question (or exit): "
    ).strip()

    if question.lower() == "exit":
        break

    if not question:
        continue

    print("\nGenerating explanation...\n")

    result = tutor.explain(question)

    if not result["success"]:

        print("Error:", result["error"])
        continue

    print("Question:", result["question"])
    print("Answer:", result["answer"])
    print("Mode:", result["mode"])
    print("Model:", result["model"])

    print("\nCALCULATED STEPS:")

    for index, step in enumerate(
        result["steps"], start=1
    ):

        print(f"{index}. {step}")

    print("\nTUTOR EXPLANATION:")
    print(result["explanation"])

    if result["mode"] == "Local LLM":
        print(
            "\nNote: AI explanations may contain errors."
        )

    if "warning" in result:
        print("\nWarning:", result["warning"])

    print("-" * 50)

print("AI TUTOR SESSION COMPLETED")
