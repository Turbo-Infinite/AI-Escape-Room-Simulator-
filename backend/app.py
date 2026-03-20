from flask import Flask, request, jsonify
from flask_cors import CORS
from sudoku_solver import solve_sudoku_with_steps # Importing your work!
from maze_solver import solve_maze_bfs
from math_generator import generate_linear_equation

app = Flask(__name__)
CORS(app) # Allows React to communicate with this API

# This is the route the frontend will call
@app.route('/api/solve-sudoku', methods=['POST'])
def solve_sudoku_api():
    data = request.get_json()
    unsolved_board = data.get('board')

    if not unsolved_board:
        return jsonify({"error": "No board provided"}), 400

    # 1. Run the algorithm
    animation_steps, solved_board = solve_sudoku_with_steps(unsolved_board)

    # 2. Package it EXACTLY how React wants it
    response = {
        "puzzle_type": "sudoku",
        "status": "success",
        "total_steps": len(animation_steps),
        "steps": animation_steps,  # <--- THIS IS THE MAGIC WORD!
        "solved_board": solved_board
    }

    return jsonify(response)

@app.route('/api/solve-maze', methods=['POST'])
def solve_maze_api():
    data = request.get_json()
    maze_grid = data.get('maze')

    if not maze_grid:
        return jsonify({"error": "No maze provided"}), 400

    # 1. Run the BFS algorithm
    animation_steps = solve_maze_bfs(maze_grid)

    # 2. Package it exactly how React wants it
    response = {
        "status": "success",
        "steps": animation_steps
    }

    # 4. Send the JSON back to the frontend
    return jsonify(response)

current_math_solution = {"answer": None}

@app.route('/api/get-math-puzzle', methods=['GET'])
def get_math_puzzle():
    puzzle = generate_linear_equation()
    current_math_solution["answer"] = puzzle["answer"]
    
    # Notice we ONLY send the question, NOT the answer!
    return jsonify({"question": puzzle["question"]})

@app.route('/api/verify-math', methods=['POST'])
def verify_math():
    data = request.get_json()
    user_guess = data.get('answer')
    
    if user_guess == current_math_solution["answer"]:
        return jsonify({"success": True, "message": "Correct!"})
    else:
        return jsonify({"success": False, "message": "Incorrect."})

if __name__ == '__main__':
    # Runs the server on port 5000
    app.run(debug=True, port=5000)