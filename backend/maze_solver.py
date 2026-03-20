from collections import deque

def solve_maze_bfs(maze):
    rows = len(maze)
    cols = len(maze[0])
    
    # Assuming start is top-left (0,0) and exit is bottom-right
    start = (0, 0)
    end = (rows - 1, cols - 1)

    # Queue stores the current path we are exploring
    queue = deque([[start]])
    visited = set([start])
    
    # This stores every single cell the AI looks at for the animation
    animation_steps = []

    while queue:
        path = queue.popleft()
        current_node = path[-1]
        r, c = current_node

        # Record this step! React expects a list like [row, col]
        animation_steps.append([r, c])

        # If we reached the exit star, stop searching!
        if current_node == end:
            return animation_steps

        # Check neighbors: Down, Up, Right, Left
        neighbors = [(r+1, c), (r-1, c), (r, c+1), (r, c-1)]
        
        for nr, nc in neighbors:
            # Check if it's inside the grid
            if 0 <= nr < rows and 0 <= nc < cols:
                # Assuming 1 is a wall and 0 is an open path
                if maze[nr][nc] != 1 and (nr, nc) not in visited:
                    visited.add((nr, nc))
                    queue.append(path + [(nr, nc)])

    # Return whatever steps we took even if we couldn't find the end
    return animation_steps