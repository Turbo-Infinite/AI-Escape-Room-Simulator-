def is_valid(board, row, col, guess):
    # Check if the guess exists in the row
    if guess in board[row]:
        return False
        
    # Check if the guess exists in the column
    for r in range(9):
        if board[r][col] == guess:
            return False
            
    # Check if the guess exists in the 3x3 square
    start_row, start_col = 3 * (row // 3), 3 * (col // 3)
    for r in range(3):
        for c in range(3):
            if board[start_row + r][start_col + c] == guess:
                return False
                
    return True

def solve_sudoku_with_steps(board):
    steps = []
    step_counter = [0] # Keeps track of how many guesses we've made

    def solve():
        for row in range(9):
            for col in range(9):
                if board[row][col] == 0:
                    for guess in range(1, 10):
                        if is_valid(board, row, col, guess):
                            board[row][col] = guess
                            step_counter[0] += 1
                            
                            # FAST FORWARD: Only record every 100th guess!
                            if step_counter[0] % 100 == 0:
                                steps.append({
                                    "action": "guess",
                                    "row": row,
                                    "col": col,
                                    "value": guess
                                })

                            if solve():
                                return True

                            board[row][col] = 0
                            step_counter[0] += 1
                            
                            # FAST FORWARD: Only record every 100th backtrack!
                            if step_counter[0] % 100 == 0:
                                steps.append({
                                    "action": "backtrack",
                                    "row": row,
                                    "col": col,
                                    "value": 0
                                })
                            
                    return False
        return True

    solve()

    for r in range(9):
        for c in range(9):
            steps.append({
                "action": "guess",
                "row": r,
                "col": c,
                "value": board[r][c]
            })
            
    return steps, board

# --- TEST IT YOURSELF ---
if __name__ == "__main__":
    # 0 represents an empty cell
    test_board = [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ]

    animation_steps, solved_board = solve_sudoku_with_steps(test_board)
    
    print(f"Total steps taken to solve: {len(animation_steps)}")
    print("First 5 steps the AI took:")
    for step in animation_steps[:5]:
        print(step)