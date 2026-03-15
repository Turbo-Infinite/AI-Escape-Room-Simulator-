from flask import Flask, request, jsonify
from flask_cors import CORS
from sudoku_solver import solve_sudoku_with_steps # Importing your work!

app = Flask(__name__)
CORS(app) # Allows React to communicate with this API

# This is the route the frontend will call
@app.route('/api/solve-sudoku', methods=['POST'])
def solve_sudoku_api():
    # 1. Get the unsolved board sent by the React frontend
    data = request.get_json()
    unsolved_board = data.get('board')

    if not unsolved_board:
        return jsonify({"error": "No board provided"}), 400

    # 2. Run your algorithm
    animation_steps, solved_board = solve_sudoku_with_steps(unsolved_board)

    # 3. Package the results exactly how the Integration Engineer expects
    response = {
        "puzzle_type": "sudoku",
        "status": "success",
        "total_steps": len(animation_steps),
        "solving_steps": animation_steps,
        "solved_board": solved_board
    }

    # 4. Send the JSON back to the frontend
    return jsonify(response)

if __name__ == '__main__':
    # Runs the server on port 5000
    app.run(debug=True, port=5000)