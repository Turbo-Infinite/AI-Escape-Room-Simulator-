import requests

# 1. The URL where your Flask server is listening
url = 'http://127.0.0.1:5000/api/solve-sudoku'

# 2. The "React Frontend" payload (the unsolved board)
payload = {
    "board": [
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
}

print("Sending board to API...")

# 3. Fire the POST request to the server
response = requests.post(url, json=payload)

# 4. Check if it worked (Status code 200 means OK)
if response.status_code == 200:
    data = response.json()
    print("✅ API Request Successful!")
    print(f"Puzzle Type: {data['puzzle_type']}")
    print(f"Total Steps Generated: {data['total_steps']}")
    print("\nFirst 3 steps received from the server:")
    for step in data['solving_steps'][:3]:
        print(step)
else:
    print(f"❌ Error: {response.status_code}")
    print(response.text)