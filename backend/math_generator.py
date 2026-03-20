import random

def generate_linear_equation():
    # We want x to be a nice whole number for the user
    x = random.randint(1, 20)
    a = random.randint(2, 10)
    b = random.randint(1, 20)
    
    # Decide if it's an addition or subtraction problem
    operation = random.choice(['+', '-'])
    
    if operation == '+':
        # ax + b = c  => c = (a * x) + b
        c = (a * x) + b
        question = f"{a}x + {b} = {c}"
    else:
        # ax - b = c  => c = (a * x) - b
        c = (a * x) - b
        question = f"{a}x - {b} = {c}"
        
    return {
        "question": question,
        "answer": x
    }